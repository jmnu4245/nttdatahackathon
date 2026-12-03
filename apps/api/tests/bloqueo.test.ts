import { describe, it, expect } from "vitest";
import type { Database } from "better-sqlite3";
import {
  at,
  bloquear,
  crearEntorno,
  desbloquear,
  devolver,
  filaPrestamo,
  iniciarPrestamo,
  mantenimiento,
  type Entorno,
} from "./helpers/e2";

let seq = 0;
const min = (n: number) => n * 60_000;
/** 22:00 Madrid del 30-nov: inicio de viaje que a las 10:00 del 1-dic ya es excedido. */
const NOCHE = () => at(22, 0, 0, "2026-11-30");

/** Préstamo FINALIZADO previo con exceso (240 < minutos) cuyo `fin` es el instante dado. */
function exceso(db: Database, uid: string, fin: Date) {
  const n = ++seq;
  const inicio = new Date(fin.getTime() - min(270));
  db.prepare(
    `INSERT INTO prestamos (id, codigo, usuario_id, vehiculo_id, estado, inicio, fin, minutos, excedido,
       estacion_origen_id, estacion_destino_id, importe_cent, recargo_cent, bono_aplicado, sin_cobro)
     VALUES (?, ?, ?, 'B-004', 'FINALIZADO', ?, ?, 270, 1, 'ST-01', 'ST-01', 0, 500, NULL, 0)`,
  ).run(`b-prev-${n}`, `BC-B${String(n).padStart(3, "0")}`, uid, inicio.toISOString(), fin.toISOString());
}

const bloqueadoHasta = (db: Database, uid: string): string | null =>
  (db.prepare("SELECT bloqueado_hasta AS b FROM usuarios WHERE id = ?").get(uid) as { b: string | null }).b;

/** Inicia un viaje en `inicio` y lo devuelve en `fin` (reloj fake). */
async function viaje(env: Entorno, vid: string, uid: string, inicio: Date, fin: Date) {
  env.clock.set(inicio);
  const p = await iniciarPrestamo(env, vid, uid);
  env.clock.set(fin);
  const res = await devolver(env.app, p.id, "ST-05", uid);
  expect(res.status).toBe(200);
  return p.id;
}

describe("HU-305 Penalización: bloqueo por excesos repetidos", () => {
  it("[HU-305] CA1 Bloqueo de u3", async () => {
    const env = crearEntorno(at(9, 0, 0, "2026-11-02"));
    exceso(env.db, "u3", at(14, 30, 0, "2026-11-02"));
    await viaje(env, "B-001", "u3", at(10, 0, 0, "2026-11-20"), at(14, 30, 0, "2026-11-20"));
    expect(bloqueadoHasta(env.db, "u3")).toBe(at(14, 30, 0, "2026-11-27").toISOString());
  });

  it("[HU-305] CA2 Desbloquear estando bloqueada", async () => {
    const env = crearEntorno(at(14, 31, 0, "2026-11-20"));
    exceso(env.db, "u3", at(14, 30, 0, "2026-11-02"));
    exceso(env.db, "u3", at(14, 30, 0, "2026-11-20"));
    bloquear(env.db, "u3", at(14, 30, 0, "2026-11-27"));
    env.clock.set(at(9, 0, 0, "2026-11-25"));
    const res = await desbloquear(env.app, "B-001", "u3");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("USUARIO_BLOQUEADO");
  });

  it("[HU-305] CA3 Bloqueo terminado", async () => {
    const env = crearEntorno(at(14, 31, 0, "2026-11-27"));
    exceso(env.db, "u3", at(14, 30, 0, "2026-11-02"));
    exceso(env.db, "u3", at(14, 30, 0, "2026-11-20"));
    bloquear(env.db, "u3", at(14, 30, 0, "2026-11-27"));
    const res = await desbloquear(env.app, "B-001", "u3");
    expect(res.status).toBe(201);
  });

  it("[HU-305] CA3 [borde] en el instante exacto de fin ya no está bloqueada", async () => {
    const env = crearEntorno(at(14, 30, 0, "2026-11-27"));
    bloquear(env.db, "u3", at(14, 30, 0, "2026-11-27"));
    const res = await desbloquear(env.app, "B-001", "u3");
    expect(res.status).toBe(201);
  });

  it("[HU-305] CA3 [borde] un segundo antes del fin sigue bloqueada", async () => {
    const env = crearEntorno(at(14, 29, 59, "2026-11-27"));
    bloquear(env.db, "u3", at(14, 30, 0, "2026-11-27"));
    const res = await desbloquear(env.app, "B-001", "u3");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("USUARIO_BLOQUEADO");
  });

  it("[HU-305] CA4 Un solo exceso no bloquea", async () => {
    const env = crearEntorno(at(10, 0));
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-26"));
    const res = await desbloquear(env.app, "B-001", "u1");
    expect(res.status).toBe(201);
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
  });

  it("[HU-305] CA4 [borde] un único exceso al devolver no bloquea", async () => {
    const env = crearEntorno(NOCHE());
    await viaje(env, "B-001", "u1", NOCHE(), at(10, 0));
    expect(filaPrestamo(env.db, (env.db.prepare("SELECT id FROM prestamos").get() as { id: string }).id).excedido).toBe(1);
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
  });

  it("[HU-305] CA5 Dos excesos fuera de la ventana de 30 días", async () => {
    const env = crearEntorno(at(22, 0, 0, "2026-11-19"));
    exceso(env.db, "u1", at(10, 0, 0, "2026-09-01"));
    await viaje(env, "B-001", "u1", at(22, 0, 0, "2026-11-19"), at(10, 0, 0, "2026-11-20"));
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
    const res = await desbloquear(env.app, "B-002", "u1");
    expect(res.status).toBe(201);
  });

  it("[HU-305] CA6 El segundo exceso activa el bloqueo al devolver", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    await viaje(env, "B-001", "u1", NOCHE(), at(10, 0));
    expect(bloqueadoHasta(env.db, "u1")).toBe(at(10, 0, 0, "2026-12-08").toISOString());
    const res = await desbloquear(env.app, "B-002", "u1");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("USUARIO_BLOQUEADO");
  });

  it("[HU-305] CA7 Frontera de 30 días", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-01"));
    await viaje(env, "B-001", "u1", NOCHE(), at(10, 0));
    expect(bloqueadoHasta(env.db, "u1")).toBe(at(10, 0, 0, "2026-12-08").toISOString());
  });

  it("[HU-305] CA7 [borde] 30 días y un segundo no cuenta", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-01"));
    await viaje(env, "B-001", "u1", NOCHE(), at(10, 0, 1));
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
  });

  it("[HU-305] CA8 Tres excesos", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-10"));
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    await viaje(env, "B-001", "u1", NOCHE(), at(10, 0));
    expect(bloqueadoHasta(env.db, "u1")).toBe(at(10, 0, 0, "2026-12-08").toISOString());
  });

  it("[HU-305] CA8 [borde] nunca se recorta un bloqueo vigente", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    env.clock.set(NOCHE());
    const p = await iniciarPrestamo(env, "B-001", "u1");
    const largo = at(10, 0, 0, "2026-12-20");
    bloquear(env.db, "u1", largo);
    env.clock.set(at(10, 0));
    const res = await devolver(env.app, p.id, "ST-05", "u1");
    expect(res.status).toBe(200);
    expect(bloqueadoHasta(env.db, "u1")).toBe(largo.toISOString());
  });

  it("[HU-305] CA9 Los excesos se identifican por la hora de devolución", async () => {
    const env = crearEntorno(at(22, 0, 0, "2026-11-19"));
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-10"));
    const id = await viaje(env, "B-001", "u1", at(22, 0, 0, "2026-11-19"), at(12, 0, 0, "2026-11-20"));
    expect(filaPrestamo(env.db, id).fin).toBe(at(12, 0, 0, "2026-11-20").toISOString());
    expect(bloqueadoHasta(env.db, "u1")).toBe(at(12, 0, 0, "2026-11-27").toISOString());
  });

  it("[HU-305] CA9 mantenimiento marca el exceso en curso y bloquea con su instante de detección", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    env.clock.set(at(10, 0));
    const res = await mantenimiento(env.app);
    expect(res.status).toBe(200);
    expect(filaPrestamo(env.db, p.id).excedido).toBe(1);
    expect(bloqueadoHasta(env.db, "u1")).toBe(at(10, 0, 0, "2026-12-08").toISOString());
  });

  it("[HU-305] CA9 [borde] mantenimiento con un solo exceso no bloquea", async () => {
    const env = crearEntorno(NOCHE());
    const p = await iniciarPrestamo(env, "B-001", "u1");
    env.clock.set(at(10, 0));
    expect((await mantenimiento(env.app)).status).toBe(200);
    expect(filaPrestamo(env.db, p.id).excedido).toBe(1);
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
  });

  it("[HU-305] CA9 [borde] mantenimiento no marca exactamente 240 minutos", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    env.clock.set(new Date(NOCHE().getTime() + min(240)));
    await mantenimiento(env.app);
    expect(filaPrestamo(env.db, p.id).excedido).toBe(0);
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
  });

  it("[HU-305] CA9 [borde] tras la detección, devolver usa la hora de devolución y alarga el bloqueo", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    env.clock.set(at(10, 0));
    await mantenimiento(env.app);
    env.clock.set(at(11, 0));
    const res = await devolver(env.app, p.id, "ST-05", "u1");
    expect(res.status).toBe(200);
    expect(bloqueadoHasta(env.db, "u1")).toBe(at(11, 0, 0, "2026-12-08").toISOString());
  });

  it("[HU-305] CA10 Viaje con incidencia GRAVE no cuenta como exceso", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    env.db.prepare("UPDATE prestamos SET sin_cobro = 1 WHERE id = ?").run(p.id);
    env.clock.set(at(10, 0));
    const res = await devolver(env.app, p.id, "ST-05", "u1");
    expect(res.status).toBe(200);
    expect(filaPrestamo(env.db, p.id).excedido).toBe(0);
    expect(res.body.recargoCent).toBe(0);
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
  });

  it("[HU-305] CA10 [borde] mantenimiento no marca excedido un viaje sin cobro", async () => {
    const env = crearEntorno(NOCHE());
    exceso(env.db, "u1", at(10, 0, 0, "2026-11-20"));
    const p = await iniciarPrestamo(env, "B-001", "u1");
    env.db.prepare("UPDATE prestamos SET sin_cobro = 1 WHERE id = ?").run(p.id);
    env.clock.set(at(10, 0));
    await mantenimiento(env.app);
    expect(filaPrestamo(env.db, p.id).excedido).toBe(0);
    expect(bloqueadoHasta(env.db, "u1")).toBeNull();
  });
});
