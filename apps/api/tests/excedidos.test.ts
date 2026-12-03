import { describe, it, expect, beforeEach } from "vitest";
import {
  at,
  crearEntorno,
  devolver,
  mantenimiento,
  iniciarPrestamo,
  filaPrestamo,
  vehiculo,
  type Entorno,
} from "./helpers/e2";

describe("HU-206 Marcar préstamos excedidos (más de 4 horas)", () => {
  let env: Entorno;
  let pid: string;

  beforeEach(async () => {
    env = crearEntorno(at(9, 10));
    pid = (await iniciarPrestamo(env, "B-001", "u1")).id;
  });

  const devolverEn = async (fin: Date) => {
    env.clock.set(fin);
    const res = await devolver(env.app, pid, "ST-05");
    expect(res.status).toBe(200);
    return res.body as { excedido: boolean; minutos: number; estado: string };
  };

  it("[HU-206] CA1 Exceso al devolver", async () => {
    const b = await devolverEn(at(13, 30));
    expect(b.excedido).toBe(true);
    expect(b.estado).toBe("FINALIZADO");
    expect(b.minutos).toBe(260);
    expect(filaPrestamo(env.db, pid).excedido).toBe(1);
  });

  it("[HU-206] CA2 Exactamente 4 horas no excede", async () => {
    const b = await devolverEn(at(13, 10));
    expect(b.excedido).toBe(false);
    expect(b.minutos).toBe(240);
  });

  it("[HU-206] CA3 Un minuto por encima", async () => {
    expect((await devolverEn(at(13, 11))).excedido).toBe(true);
  });

  it("[HU-206] CA4 Un segundo por encima de 4 h", async () => {
    expect((await devolverEn(at(13, 10, 1))).excedido).toBe(true);
  });

  it("[HU-206] CA5 Por debajo de 4 h", async () => {
    expect((await devolverEn(at(12, 0))).excedido).toBe(false);
  });

  it("[HU-206] CA6 Mantenimiento marca el préstamo en curso", async () => {
    env.clock.set(at(13, 30));
    const res = await mantenimiento(env.app);
    expect(res.status).toBe(200);
    expect(res.body.prestamosExcedidos).toBe(1);
    const p = filaPrestamo(env.db, pid);
    expect(p.excedido).toBe(1);
    expect(p.estado).toBe("EN_CURSO");
    expect(vehiculo(env.db, "B-001").estado).toBe("EN_USO");
  });

  it("[HU-206] CA7 Mantenimiento no marca antes de 4 h", async () => {
    env.clock.set(at(13, 10));
    const res = await mantenimiento(env.app);
    expect(res.body.prestamosExcedidos).toBe(0);
    expect(filaPrestamo(env.db, pid).excedido).toBe(0);
  });

  it("[HU-206] CA7 [borde] un segundo por encima de 4 h el mantenimiento sí marca", async () => {
    env.clock.set(at(13, 10, 1));
    expect((await mantenimiento(env.app)).body.prestamosExcedidos).toBe(1);
  });

  it("[HU-206] CA8 Idempotencia", async () => {
    env.clock.set(at(13, 30));
    await mantenimiento(env.app);
    const res = await mantenimiento(env.app);
    expect(res.status).toBe(200);
    expect(res.body.prestamosExcedidos).toBe(0);
    expect(filaPrestamo(env.db, pid).excedido).toBe(1);
  });

  it("[HU-206] CA9 El exceso se conserva al devolver", async () => {
    env.clock.set(at(13, 30));
    await mantenimiento(env.app);
    const b = await devolverEn(at(13, 35));
    expect(b.excedido).toBe(true);
  });

  it("[HU-206] CA10 Los finalizados no se modifican", async () => {
    await devolverEn(at(10, 0));
    env.clock.set(at(23, 0, 0, "2026-12-05"));
    const res = await mantenimiento(env.app);
    expect(res.body.prestamosExcedidos).toBe(0);
    expect(filaPrestamo(env.db, pid).excedido).toBe(0);
  });

  it("[HU-206] CA11 Devolver tras las 22:00 un préstamo excedido", async () => {
    const env2 = crearEntorno(at(18, 0));
    const p = await iniciarPrestamo(env2, "B-002", "u2");
    env2.clock.set(at(23, 0));
    const res = await devolver(env2.app, p.id, "ST-05", "u2");
    expect(res.status).toBe(200);
    expect(res.body.excedido).toBe(true);
    expect(res.body.minutos).toBe(300);
  });
});
