import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";
import { seedDatabase } from "../src/db/seed";

// Martes 1-dic-2026 09:10 Madrid
const T0 = new Date("2026-12-01T08:10:00Z");

type Fila = {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: string;
  gravedad: string;
  estado?: string;
  creadaEn: string;
  resueltaEn?: string | null;
  descripcion?: string;
};

describe("HU-405 Cola de incidencias del operario", () => {
  let db: Database;
  let app: Express;

  const insertar = (f: Fila) =>
    db
      .prepare(
        "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)",
      )
      .run(
        f.id,
        f.vehiculoId,
        f.usuarioId,
        f.tipo,
        f.gravedad,
        f.descripcion ?? "Descripción de prueba",
        f.estado ?? "ABIERTA",
        f.creadaEn,
        f.resueltaEn ?? null,
      );

  const cola = (usuario: string, query = "") =>
    request(app).get(`/api/incidencias${query}`).set("X-User-Id", usuario);

  const ids = (body: Array<{ id: string }>) => body.map((i) => i.id);

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
    app = createApp({ clock: createFakeClock(T0), db });
  });

  it("[HU-405] CA1 Cola con datos semilla", async () => {
    const res = await cola("u4", "?estado=ABIERTA");
    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0]).toMatchObject({
      vehiculoId: "B-060",
      tipo: "FRENOS",
      gravedad: "GRAVE",
      descripcion: "Freno trasero sin respuesta",
      estado: "ABIERTA",
    });
  });

  it("[HU-405] CA2 Usuario sin permiso", async () => {
    const res = await cola("u1");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-405] CA2 [borde] sin cabecera X-User-Id también es 403", async () => {
    const res = await request(app).get("/api/incidencias");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-405] CA3 Gestor tampoco ve la cola", async () => {
    const res = await cola("u5", "?estado=ABIERTA");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-405] CA4 Grave antes que leve aunque sea más reciente", async () => {
    insertar({ id: "INC-L", vehiculoId: "B-004", usuarioId: "u2", tipo: "LUCES", gravedad: "LEVE", creadaEn: "2026-11-30T10:00:00.000Z" });
    insertar({ id: "INC-G", vehiculoId: "B-003", usuarioId: "u3", tipo: "FRENOS", gravedad: "GRAVE", creadaEn: "2026-12-01T07:00:00.000Z" });
    const res = await cola("u4", "?estado=ABIERTA");
    expect(res.status).toBe(200);
    expect(ids(res.body)).toEqual(["INC-001", "INC-G", "INC-L"]);
  });

  it("[HU-405] CA5 Misma gravedad ordenada por antigüedad", async () => {
    // Insertada primero la más reciente para que el orden no dependa de la inserción
    insertar({ id: "INC-A", vehiculoId: "B-004", usuarioId: "u2", tipo: "LUCES", gravedad: "LEVE", creadaEn: "2026-12-01T08:30:00.000Z" });
    insertar({ id: "INC-B", vehiculoId: "B-012", usuarioId: "u3", tipo: "CADENA", gravedad: "LEVE", creadaEn: "2026-12-01T08:10:00.000Z" });
    const res = await cola("u4", "?estado=ABIERTA");
    const orden = ids(res.body);
    expect(orden.indexOf("INC-B")).toBeLessThan(orden.indexOf("INC-A"));
    expect(orden).toEqual(["INC-001", "INC-B", "INC-A"]);
  });

  it("[HU-405] CA5 [borde] la antigüedad se compara como instante, no como texto", async () => {
    insertar({ id: "INC-A", vehiculoId: "B-004", usuarioId: "u2", tipo: "LUCES", gravedad: "LEVE", creadaEn: "2026-12-01T08:30:00.000Z" });
    insertar({ id: "INC-B", vehiculoId: "B-012", usuarioId: "u3", tipo: "CADENA", gravedad: "LEVE", creadaEn: "2026-12-01T08:29:59.999Z" });
    const res = await cola("u4", "?estado=ABIERTA");
    expect(ids(res.body)).toEqual(["INC-001", "INC-B", "INC-A"]);
  });

  it("[HU-405] CA6 Empate exacto de creadaEn", async () => {
    const t = "2026-12-01T08:00:00.000Z";
    insertar({ id: "INC-Z", vehiculoId: "B-004", usuarioId: "u2", tipo: "LUCES", gravedad: "LEVE", creadaEn: t });
    insertar({ id: "INC-M", vehiculoId: "B-012", usuarioId: "u3", tipo: "CADENA", gravedad: "LEVE", creadaEn: t });
    const r1 = await cola("u4", "?estado=ABIERTA");
    const r2 = await cola("u4", "?estado=ABIERTA");
    expect(ids(r1.body)).toEqual(["INC-001", "INC-M", "INC-Z"]);
    expect(ids(r2.body)).toEqual(ids(r1.body));
  });

  it("[HU-405] CA7 Filtro por estado", async () => {
    insertar({ id: "INC-R2", vehiculoId: "B-004", usuarioId: "u2", tipo: "LUCES", gravedad: "LEVE", estado: "EN_REPARACION", creadaEn: "2026-11-30T09:00:00.000Z" });
    insertar({ id: "INC-R1", vehiculoId: "B-003", usuarioId: "u3", tipo: "FRENOS", gravedad: "GRAVE", estado: "EN_REPARACION", creadaEn: "2026-12-01T07:00:00.000Z" });
    insertar({ id: "INC-RES", vehiculoId: "B-012", usuarioId: "u3", tipo: "CADENA", gravedad: "LEVE", estado: "RESUELTA", creadaEn: "2026-11-28T09:00:00.000Z", resueltaEn: "2026-11-29T09:00:00.000Z" });
    const res = await cola("u4", "?estado=EN_REPARACION");
    expect(res.status).toBe(200);
    expect(ids(res.body)).toEqual(["INC-R1", "INC-R2"]);
    expect(res.body.every((i: { estado: string }) => i.estado === "EN_REPARACION")).toBe(true);
  });

  it("[HU-405] CA8 Filtro sin resultados", async () => {
    const res = await cola("u4", "?estado=RESUELTA");
    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it("[HU-405] CA9 Sin filtro de estado", async () => {
    insertar({ id: "INC-R", vehiculoId: "B-004", usuarioId: "u2", tipo: "LUCES", gravedad: "LEVE", estado: "EN_REPARACION", creadaEn: "2026-11-30T09:00:00.000Z" });
    insertar({ id: "INC-RES", vehiculoId: "B-012", usuarioId: "u3", tipo: "CADENA", gravedad: "LEVE", estado: "RESUELTA", creadaEn: "2026-11-28T09:00:00.000Z", resueltaEn: "2026-11-29T09:00:00.000Z" });
    insertar({ id: "INC-AB", vehiculoId: "B-003", usuarioId: "u3", tipo: "BATERIA", gravedad: "LEVE", creadaEn: "2026-12-01T07:00:00.000Z" });
    const res = await cola("u4");
    expect(res.status).toBe(200);
    // GRAVE primero; después LEVE por antigüedad (INC-RES 28-nov, INC-R 30-nov, INC-AB 1-dic)
    expect(ids(res.body)).toEqual(["INC-001", "INC-RES", "INC-R", "INC-AB"]);
  });

  it("[HU-405] CA10 Datos de cada elemento", async () => {
    insertar({ id: "INC-RES", vehiculoId: "B-012", usuarioId: "u3", tipo: "CADENA", gravedad: "LEVE", estado: "RESUELTA", creadaEn: "2026-11-28T09:00:00.000Z", resueltaEn: "2026-11-29T09:00:00.000Z" });
    const res = await cola("u4");
    expect(res.status).toBe(200);
    expect(res.body).toContainEqual({
      id: "INC-001",
      vehiculoId: "B-060",
      usuarioId: "u2",
      tipo: "FRENOS",
      gravedad: "GRAVE",
      descripcion: "Freno trasero sin respuesta",
      estado: "ABIERTA",
      creadaEn: "2026-11-29T09:00:00.000Z",
      resueltaEn: null,
    });
    expect(res.body).toContainEqual({
      id: "INC-RES",
      vehiculoId: "B-012",
      usuarioId: "u3",
      tipo: "CADENA",
      gravedad: "LEVE",
      descripcion: "Descripción de prueba",
      estado: "RESUELTA",
      creadaEn: "2026-11-28T09:00:00.000Z",
      resueltaEn: "2026-11-29T09:00:00.000Z",
    });
  });

  it("[HU-405] CA11 Estado fuera del enum", async () => {
    const res = await cola("u4", "?estado=CERRADA");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
  });

  it("[HU-405] CA11 [borde] el enum distingue mayúsculas", async () => {
    const res = await cola("u4", "?estado=abierta");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
  });
});
