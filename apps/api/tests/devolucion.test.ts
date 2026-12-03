import { describe, it, expect, beforeEach } from "vitest";
import {
  at,
  crearEntorno,
  desbloquear,
  devolver,
  iniciarPrestamo,
  vehiculo,
  filaPrestamo,
  llenarEstacion,
  post,
  type Entorno,
} from "./helpers/e2";

describe("HU-204 Devolver un vehículo en una estación", () => {
  let env: Entorno;
  let pid: string;

  beforeEach(async () => {
    env = crearEntorno(at(9, 10));
    pid = (await iniciarPrestamo(env, "B-001", "u1")).id;
  });

  const err = (res: { status: number; body: { code: string } }, status: number, code: string) => {
    expect(res.status).toBe(status);
    expect(res.body.code).toBe(code);
  };

  const minutosTras = async (ms: number) => {
    env.clock.set(new Date(at(9, 10).getTime() + ms));
    const res = await devolver(env.app, pid, "ST-05");
    expect(res.status).toBe(200);
    return res.body.minutos as number;
  };

  it("[HU-204] CA1 Devolución feliz", async () => {
    env.clock.set(at(9, 50));
    const res = await devolver(env.app, pid, "ST-05");
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe("FINALIZADO");
    expect(res.body.fin).toBe(at(9, 50).toISOString());
    expect(res.body.minutos).toBe(40);
    expect(res.body.estacionDestinoId).toBe("ST-05");
    const p = filaPrestamo(env.db, pid);
    expect(p.estado).toBe("FINALIZADO");
    expect(p.minutos).toBe(40);
    expect(p.destino).toBe("ST-05");
    const v = vehiculo(env.db, "B-001");
    expect(v.estado).toBe("DISPONIBLE");
    expect(v.estacionId).toBe("ST-05");
  });

  it("[HU-204] CA2 Redondeo hacia arriba", async () => {
    expect(await minutosTras(30_000)).toBe(1);
  });

  it("[HU-204] CA3 Duración exacta en minutos", async () => {
    expect(await minutosTras(10 * 60_000)).toBe(10);
  });

  it("[HU-204] CA4 Un segundo por encima de un minuto exacto", async () => {
    expect(await minutosTras(10 * 60_000 + 1000)).toBe(11);
  });

  it("[HU-204] CA5 Otro usuario no puede devolver", async () => {
    env.clock.set(at(9, 50));
    err(await devolver(env.app, pid, "ST-05", "u2"), 403, "NO_ES_TITULAR");
    expect(filaPrestamo(env.db, pid).estado).toBe("EN_CURSO");
  });

  it("[HU-204] CA6 Estación en obras", async () => {
    err(await devolver(env.app, pid, "ST-09"), 409, "ESTACION_NO_OPERATIVA");
  });

  it("[HU-204] CA7 Estación inexistente", async () => {
    err(await devolver(env.app, pid, "ST-99"), 409, "ESTACION_NO_OPERATIVA");
  });

  it("[HU-204] CA8 Estación llena", async () => {
    llenarEstacion(env.db, "ST-07", 12);
    err(await devolver(env.app, pid, "ST-07"), 409, "ESTACION_LLENA");
  });

  it("[HU-204] CA9 Último dock libre (frontera)", async () => {
    llenarEstacion(env.db, "ST-07", 11);
    expect((await devolver(env.app, pid, "ST-07")).status).toBe(200);
  });

  it("[HU-204] CA10 Devolver en la estación de origen", async () => {
    // B-001 salió de ST-01 y su dock quedó libre
    expect((await devolver(env.app, pid, "ST-01")).status).toBe(200);
    expect(vehiculo(env.db, "B-001").estacionId).toBe("ST-01");
  });

  it("[HU-204] CA11 Devolución tras el cierre", async () => {
    env.clock.set(at(23, 30));
    expect((await devolver(env.app, pid, "ST-05")).status).toBe(200);
  });

  it("[HU-204] CA12 Préstamo ya finalizado", async () => {
    env.clock.set(at(9, 50));
    expect((await devolver(env.app, pid, "ST-05")).status).toBe(200);
    const antes = filaPrestamo(env.db, pid);
    env.clock.set(at(10, 30));
    err(await devolver(env.app, pid, "ST-02"), 409, "PRESTAMO_YA_FINALIZADO");
    expect(filaPrestamo(env.db, pid)).toEqual(antes);
    expect(vehiculo(env.db, "B-001").estacionId).toBe("ST-05");
  });

  it("[HU-204] CA12 [borde] finalizado y devuelto por otro usuario sigue siendo PRESTAMO_YA_FINALIZADO", async () => {
    expect((await devolver(env.app, pid, "ST-05")).status).toBe(200);
    err(await devolver(env.app, pid, "ST-05", "u2"), 409, "PRESTAMO_YA_FINALIZADO");
  });

  it("[HU-204] CA13 Préstamo inexistente", async () => {
    err(await devolver(env.app, "no-existe", "ST-05"), 404, "PRESTAMO_NO_ENCONTRADO");
  });

  it("[HU-204] CA14 Precedencia de errores", async () => {
    err(await devolver(env.app, pid, "ST-09", "u2"), 403, "NO_ES_TITULAR");
  });

  it("[HU-204] CA14 [borde] no titular con cuerpo inválido recibe NO_ES_TITULAR antes que 422", async () => {
    err(await devolver(env.app, pid, undefined, "u2"), 403, "NO_ES_TITULAR");
  });

  it("[HU-204] CA15 Estación inactiva antes que llena", async () => {
    llenarEstacion(env.db, "ST-09", 12);
    err(await devolver(env.app, pid, "ST-09"), 409, "ESTACION_NO_OPERATIVA");
  });

  it("[HU-204] CA16 Liberar al usuario", async () => {
    expect((await devolver(env.app, pid, "ST-05")).status).toBe(200);
    expect((await desbloquear(env.app, "B-002", "u1")).status).toBe(201);
  });

  it("[HU-204] CA17 Error sin efectos", async () => {
    llenarEstacion(env.db, "ST-07", 12);
    err(await devolver(env.app, pid, "ST-05", "u2"), 403, "NO_ES_TITULAR");
    err(await devolver(env.app, pid, "ST-09"), 409, "ESTACION_NO_OPERATIVA");
    err(await devolver(env.app, pid, "ST-07"), 409, "ESTACION_LLENA");
    const v = vehiculo(env.db, "B-001");
    expect(v.estado).toBe("EN_USO");
    expect(v.estacionId).toBeNull();
    const p = filaPrestamo(env.db, pid);
    expect(p.estado).toBe("EN_CURSO");
    expect(p.fin).toBeNull();
    expect(p.minutos).toBeNull();
    expect(p.destino).toBeNull();
  });

  it("[HU-204] CA18 Cuerpo inválido", async () => {
    err(await devolver(env.app, pid, undefined), 422, "PARAMETRO_INVALIDO");
    expect(filaPrestamo(env.db, pid).estado).toBe("EN_CURSO");
  });

  it("[HU-204] CA18 [borde] estacionId vacío es inválido", async () => {
    err(await post(env.app, `/api/prestamos/${pid}/devolver`, "u1", { estacionId: "" }), 422, "PARAMETRO_INVALIDO");
  });

  it("[HU-204] CA19 Usuario inexistente", async () => {
    err(await devolver(env.app, pid, "ST-05", "u99"), 422, "USUARIO_NO_ENCONTRADO");
  });
});
