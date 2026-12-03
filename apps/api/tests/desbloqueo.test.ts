import { describe, it, expect, beforeEach } from "vitest";
import {
  at,
  crearEntorno,
  reservar,
  desbloquear,
  devolver,
  iniciarPrestamo,
  iniciarReserva,
  vehiculo,
  nFilas,
  filaReserva,
  filaPrestamo,
  bloquear,
  type Entorno,
} from "./helpers/e2";

describe("HU-201 Desbloquear un vehículo e iniciar el préstamo", () => {
  let env: Entorno;
  beforeEach(() => {
    env = crearEntorno();
  });

  const conflicto = (res: { status: number; body: { code: string } }, code: string) => {
    expect(res.status).toBe(409);
    expect(res.body.code).toBe(code);
  };

  it("[HU-201] CA1 Desbloqueo directo desde DISPONIBLE", async () => {
    const res = await desbloquear(env.app, "B-001");
    expect(res.status).toBe(201);
    expect(res.body.codigo).toMatch(/^BC-[A-Z0-9]{4}$/);
    expect(res.body.vehiculoId).toBe("B-001");
    expect(res.body.estado).toBe("EN_CURSO");
    expect(res.body.estacionOrigenId).toBe("ST-01");
    expect(res.body.inicio).toBe(at(9, 10).toISOString());
    const v = vehiculo(env.db, "B-001");
    expect(v.estado).toBe("EN_USO");
    expect(v.estacionId).toBeNull();
    const p = filaPrestamo(env.db, res.body.id);
    expect(p.estado).toBe("EN_CURSO");
    expect(p.inicio).toBe(at(9, 10).toISOString());
    expect(p.fin).toBeNull();
    expect(p.destino).toBeNull();
    expect(p.minutos).toBeNull();
    expect(p.excedido).toBe(0);
    expect(p.origen).toBe("ST-01");
  });

  it("[HU-201] CA2 Formato del código", async () => {
    const p = await iniciarPrestamo(env, "B-001");
    expect(p.codigo).toMatch(/^BC-[A-Z0-9]{4}$/);
  });

  it("[HU-201] CA3 Unicidad del código", async () => {
    const a = await iniciarPrestamo(env, "B-001", "u1");
    const b = await iniciarPrestamo(env, "B-002", "u2");
    const c = await iniciarPrestamo(env, "B-003", "u3");
    expect(new Set([a.codigo, b.codigo, c.codigo]).size).toBe(3);
  });

  it("[HU-201] CA4 Desbloqueo desde una reserva propia", async () => {
    const r = await iniciarReserva(env, "P-002");
    env.clock.set(at(9, 15));
    const res = await desbloquear(env.app, "P-002");
    expect(res.status).toBe(201);
    expect(vehiculo(env.db, "P-002").estado).toBe("EN_USO");
    expect(filaReserva(env.db, r.id).estado).toBe("CONSUMIDA");
    expect(res.body.estacionOrigenId).toBe("ST-02");
    expect(filaPrestamo(env.db, res.body.id).origen).toBe("ST-02");
  });

  it("[HU-201] CA5 Reserva propia justo antes de expirar", async () => {
    await iniciarReserva(env, "P-002");
    env.clock.set(at(9, 19));
    expect((await desbloquear(env.app, "P-002")).status).toBe(201);
  });

  it("[HU-201] CA6 Reserva en el instante de expiración (frontera)", async () => {
    await iniciarReserva(env, "P-002");
    env.clock.set(at(9, 20));
    expect((await desbloquear(env.app, "P-002")).status).toBe(201);
  });

  it("[HU-201] CA6 [borde] un milisegundo después de expirar ya es RESERVA_CADUCADA", async () => {
    await iniciarReserva(env, "P-002");
    env.clock.set(new Date(at(9, 20).getTime() + 1));
    conflicto(await desbloquear(env.app, "P-002"), "RESERVA_CADUCADA");
  });

  it("[HU-201] CA7 Reserva caducada sin haber corrido mantenimiento", async () => {
    const r = await iniciarReserva(env, "P-002");
    env.clock.set(at(9, 21));
    conflicto(await desbloquear(env.app, "P-002"), "RESERVA_CADUCADA");
    expect(nFilas(env.db, "prestamos")).toBe(0);
    expect(vehiculo(env.db, "P-002").estado).toBe("RESERVADO");
    expect(filaReserva(env.db, r.id).estado).toBe("ACTIVA");
  });

  it("[HU-201] CA8 Reservado por otro usuario", async () => {
    await iniciarReserva(env, "P-003", "u1");
    conflicto(await desbloquear(env.app, "P-003", "u2"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-201] CA9 Vehículo averiado", async () => {
    conflicto(await desbloquear(env.app, "B-060", "u2"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-201] CA10 Vehículo en uso", async () => {
    await iniciarPrestamo(env, "B-001", "u2");
    conflicto(await desbloquear(env.app, "B-001", "u1"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-201] CA11 Fuera de horario", async () => {
    env.clock.set(at(22, 5));
    conflicto(await desbloquear(env.app, "B-003"), "FUERA_DE_SERVICIO");
  });

  it("[HU-201] CA12 Frontera de apertura", async () => {
    env.clock.set(at(7, 0));
    expect((await desbloquear(env.app, "B-003")).status).toBe(201);
  });

  it("[HU-201] CA13 Antes de apertura", async () => {
    env.clock.set(at(6, 59));
    conflicto(await desbloquear(env.app, "B-003"), "FUERA_DE_SERVICIO");
  });

  it("[HU-201] CA14 Usuario bloqueado", async () => {
    bloquear(env.db, "u3", at(23, 0, 0, "2026-12-10"));
    conflicto(await desbloquear(env.app, "B-004", "u3"), "USUARIO_BLOQUEADO");
  });

  it("[HU-201] CA15 Segundo vehículo con préstamo en curso", async () => {
    await iniciarPrestamo(env, "B-001");
    conflicto(await desbloquear(env.app, "B-002"), "PRESTAMO_ACTIVO");
  });

  it("[HU-201] CA16 Desbloquear otro vehículo teniendo una reserva activa", async () => {
    await iniciarReserva(env, "P-002");
    conflicto(await desbloquear(env.app, "B-002"), "PRESTAMO_ACTIVO");
  });

  it("[HU-201] CA17 Batería insuficiente", async () => {
    conflicto(await desbloquear(env.app, "P-018"), "BATERIA_INSUFICIENTE");
  });

  it("[HU-201] CA18 Batería en el límite", async () => {
    expect((await desbloquear(env.app, "P-017")).status).toBe(201);
  });

  it("[HU-201] CA19 Reserva propia de un patinete cuya batería es válida al reservar", async () => {
    await iniciarReserva(env, "P-017");
    env.clock.set(at(9, 15));
    expect((await desbloquear(env.app, "P-017")).status).toBe(201);
  });

  it("[HU-201] CA20 Error sin efectos", async () => {
    bloquear(env.db, "u3", at(23, 0, 0, "2026-12-10"));
    const casos: Array<[string, string, string, Date]> = [
      ["u2", "B-060", "VEHICULO_NO_DISPONIBLE", at(9, 10)],
      ["u1", "B-003", "FUERA_DE_SERVICIO", at(22, 5)],
      ["u3", "B-004", "USUARIO_BLOQUEADO", at(9, 10)],
      ["u1", "P-018", "BATERIA_INSUFICIENTE", at(9, 10)],
    ];
    for (const [uid, vid, code, hora] of casos) {
      env.clock.set(hora);
      conflicto(await desbloquear(env.app, vid, uid), code);
    }
    expect(nFilas(env.db, "prestamos")).toBe(0);
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
    expect(vehiculo(env.db, "B-003").estado).toBe("DISPONIBLE");
    expect(vehiculo(env.db, "B-004").estado).toBe("DISPONIBLE");
    expect(vehiculo(env.db, "P-018").estado).toBe("DISPONIBLE");
  });

  it("[HU-201] CA21 Vehículo inexistente", async () => {
    const res = await desbloquear(env.app, "B-999");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("VEHICULO_NO_ENCONTRADO");
  });

  it("[HU-201] CA22 Usuario inexistente", async () => {
    const res = await desbloquear(env.app, "B-001", "u99");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });

  it("[HU-201] CA16 [borde] tras devolver, el usuario queda libre y puede reservar", async () => {
    const p = await iniciarPrestamo(env, "B-001");
    env.clock.set(at(9, 20));
    expect((await devolver(env.app, p.id, "ST-05")).status).toBe(200);
    expect((await reservar(env.app, "B-002")).status).toBe(201);
  });
});
