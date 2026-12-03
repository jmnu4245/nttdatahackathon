import request from "supertest";
import { expect } from "vitest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../../src/app";
import { createFakeClock } from "../../src/clock";
import { openDb } from "../../src/db/index";

/** Hora de Madrid (diciembre = UTC+1) del día indicado. */
export const at = (h: number, m: number, s = 0, dia = "2026-12-01"): Date =>
  new Date(`${dia}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}+01:00`);

export type Entorno = {
  db: Database;
  clock: ReturnType<typeof createFakeClock>;
  app: Express;
};

const USUARIOS = [
  ["u1", "Laia Ferrer", "USUARIO"],
  ["u2", "Marc Soler", "USUARIO"],
  ["u3", "Nerea Climent", "USUARIO"],
  ["u4", "Pau Gisbert", "OPERARIO"],
  ["u5", "Joan Martí", "GESTOR"],
] as const;

const ESTACIONES = [
  ["ST-01", "Estación 01", 12, 1],
  ["ST-02", "Estación 02", 12, 1],
  ["ST-05", "Estación 05", 12, 1],
  ["ST-07", "Estación 07", 12, 1],
  ["ST-09", "Estación 09 en obras", 12, 0],
] as const;

const VEHICULOS: ReadonlyArray<readonly [string, string, string, string, number | null]> = [
  ["B-001", "BICI", "ST-01", "DISPONIBLE", null],
  ["B-002", "BICI", "ST-01", "DISPONIBLE", null],
  ["B-003", "BICI", "ST-01", "DISPONIBLE", null],
  ["B-004", "BICI", "ST-01", "DISPONIBLE", null],
  ["B-060", "BICI", "ST-01", "AVERIADO", null],
  ["P-002", "PATINETE", "ST-02", "DISPONIBLE", 80],
  ["P-003", "PATINETE", "ST-02", "DISPONIBLE", 70],
  ["P-017", "PATINETE", "ST-02", "DISPONIBLE", 20],
  ["P-018", "PATINETE", "ST-02", "DISPONIBLE", 19],
  ["P-020", "PATINETE", "ST-02", "DISPONIBLE", 5],
];

export function crearEntorno(inicio: Date = at(9, 10)): Entorno {
  const db = openDb(":memory:");
  const u = db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
  for (const x of USUARIOS) u.run(...x);
  const e = db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES (?, ?, ?, ?)");
  for (const x of ESTACIONES) e.run(...x);
  const v = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, ?)");
  for (const x of VEHICULOS) v.run(...x);
  const clock = createFakeClock(inicio);
  const app = createApp({ clock, db });
  return { db, clock, app };
}

export const post = (app: Express, url: string, uid = "u1", body?: unknown) => {
  const r = request(app).post(url).set("X-User-Id", uid);
  return body === undefined ? r : r.send(body as object);
};
export const reservar = (app: Express, vid: string, uid = "u1") => post(app, `/api/vehiculos/${vid}/reservar`, uid);
export const desbloquear = (app: Express, vid: string, uid = "u1") =>
  post(app, `/api/vehiculos/${vid}/desbloquear`, uid);
export const devolver = (app: Express, prestamoId: string, estacionId: string | undefined, uid = "u1") =>
  post(app, `/api/prestamos/${prestamoId}/devolver`, uid, estacionId === undefined ? {} : { estacionId });
export const mantenimiento = (app: Express, uid = "u5") => post(app, "/api/mantenimiento/ejecutar", uid);

export async function iniciarPrestamo(env: Entorno, vid: string, uid = "u1"): Promise<{ id: string; codigo: string }> {
  const r = await desbloquear(env.app, vid, uid);
  expect(r.status).toBe(201);
  return r.body;
}

export async function iniciarReserva(env: Entorno, vid: string, uid = "u1"): Promise<{ id: string; expiraEn: string }> {
  const r = await reservar(env.app, vid, uid);
  expect(r.status).toBe(201);
  return r.body;
}

export const vehiculo = (db: Database, id: string) =>
  db.prepare("SELECT estado, estacion_id AS estacionId, bateria FROM vehiculos WHERE id = ?").get(id) as {
    estado: string;
    estacionId: string | null;
    bateria: number | null;
  };

export const nFilas = (db: Database, tabla: "reservas" | "prestamos") =>
  (db.prepare(`SELECT COUNT(*) AS n FROM ${tabla}`).get() as { n: number }).n;

export const filaReserva = (db: Database, id: string) =>
  db.prepare("SELECT estado, creada_en AS creadaEn, expira_en AS expiraEn FROM reservas WHERE id = ?").get(id) as {
    estado: string;
    creadaEn: string;
    expiraEn: string;
  };

export const filaPrestamo = (db: Database, id: string) =>
  db
    .prepare(
      "SELECT estado, inicio, fin, minutos, excedido, estacion_origen_id AS origen, estacion_destino_id AS destino FROM prestamos WHERE id = ?",
    )
    .get(id) as {
    estado: string;
    inicio: string;
    fin: string | null;
    minutos: number | null;
    excedido: number;
    origen: string;
    destino: string | null;
  };

export function bloquear(db: Database, uid: string, hasta: Date) {
  db.prepare("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = ?").run(hasta.toISOString(), uid);
}

export function llenarEstacion(db: Database, estacionId: string, n: number) {
  const v = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', ?, 'DISPONIBLE', NULL)");
  for (let i = 0; i < n; i++) v.run(`F-${estacionId}-${i}`, estacionId);
}

export function insertarReserva(db: Database, id: string, vid: string, uid: string, creada: Date, expira: Date, estado: string) {
  db.prepare(
    "INSERT INTO reservas (id, vehiculo_id, usuario_id, creada_en, expira_en, estado) VALUES (?, ?, ?, ?, ?, ?)",
  ).run(id, vid, uid, creada.toISOString(), expira.toISOString(), estado);
}
