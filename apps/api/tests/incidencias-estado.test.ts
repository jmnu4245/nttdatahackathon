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

type Estado = "ABIERTA" | "EN_REPARACION" | "RESUELTA";

describe("HU-406 Ciclo de vida de la incidencia (cambio de estado)", () => {
  let db: Database;
  let app: Express;

  const insertar = (id: string, estado: Estado) =>
    db
      .prepare(
        "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES (?, 'B-003', 'u2', 'LUCES', 'LEVE', 'Luz delantera fundida', ?, '2026-11-30T10:00:00.000Z', ?)",
      )
      .run(id, estado, estado === "RESUELTA" ? "2026-11-30T12:00:00.000Z" : null);

  const estadoBd = (id: string) =>
    (db.prepare("SELECT estado FROM incidencias WHERE id = ?").get(id) as { estado: string }).estado;

  const patch = (usuario: string, id: string, body: unknown) =>
    request(app).patch(`/api/incidencias/${id}`).set("X-User-Id", usuario).send(body as object);

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
    app = createApp({ clock: createFakeClock(T0), db });
  });

  it("[HU-406] CA1 Tomar una incidencia", async () => {
    const res = await patch("u4", "INC-001", { estado: "EN_REPARACION" });
    expect(res.status).toBe(200);
    expect(res.body.id).toBe("INC-001");
    expect(res.body.estado).toBe("EN_REPARACION");
    expect(res.body.resueltaEn).toBeNull();
    expect(estadoBd("INC-001")).toBe("EN_REPARACION");
  });

  it("[HU-406] CA2 Resolver una incidencia en reparación", async () => {
    insertar("INC-X", "EN_REPARACION");
    const res = await patch("u4", "INC-X", { estado: "RESUELTA" });
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe("RESUELTA");
    expect(res.body.resueltaEn).toBe(T0.toISOString());
  });

  it("[HU-406] CA3 Salto de ABIERTA a RESUELTA", async () => {
    const res = await patch("u4", "INC-001", { estado: "RESUELTA" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("TRANSICION_INVALIDA");
    expect(estadoBd("INC-001")).toBe("ABIERTA");
  });

  const matriz: Array<[Estado, Estado, 200 | "TRANSICION_INVALIDA"]> = [
    ["ABIERTA", "EN_REPARACION", 200],
    ["ABIERTA", "RESUELTA", "TRANSICION_INVALIDA"],
    ["ABIERTA", "ABIERTA", "TRANSICION_INVALIDA"],
    ["EN_REPARACION", "RESUELTA", 200],
    ["EN_REPARACION", "ABIERTA", "TRANSICION_INVALIDA"],
    ["EN_REPARACION", "EN_REPARACION", "TRANSICION_INVALIDA"],
    ["RESUELTA", "ABIERTA", "TRANSICION_INVALIDA"],
    ["RESUELTA", "EN_REPARACION", "TRANSICION_INVALIDA"],
    ["RESUELTA", "RESUELTA", "TRANSICION_INVALIDA"],
  ];

  for (const [origen, destino, resultado] of matriz) {
    it(`[HU-406] CA4 Matriz de transiciones ${origen} -> ${destino} = ${resultado}`, async () => {
      insertar("INC-M", origen);
      const res = await patch("u4", "INC-M", { estado: destino });
      if (resultado === 200) {
        expect(res.status).toBe(200);
        expect(res.body.estado).toBe(destino);
      } else {
        expect(res.status).toBe(409);
        expect(res.body.code).toBe("TRANSICION_INVALIDA");
        expect(estadoBd("INC-M")).toBe(origen);
      }
    });
  }

  it("[HU-406] CA5 Usuario sin rol de operario", async () => {
    const res = await patch("u1", "INC-001", { estado: "EN_REPARACION" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
    expect(estadoBd("INC-001")).toBe("ABIERTA");
  });

  it("[HU-406] CA6 Gestor tampoco puede cambiar estados", async () => {
    const res = await patch("u5", "INC-001", { estado: "EN_REPARACION" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-406] CA7 Rol antes que transición", async () => {
    insertar("INC-R", "RESUELTA");
    const res = await patch("u1", "INC-R", { estado: "ABIERTA" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-406] CA7 [borde] sin cabecera X-User-Id es 403", async () => {
    const res = await request(app).patch("/api/incidencias/INC-001").send({ estado: "EN_REPARACION" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-406] CA8 Incidencia inexistente", async () => {
    const res = await patch("u4", "inexistente", { estado: "EN_REPARACION" });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("INCIDENCIA_NO_ENCONTRADA");
  });

  it("[HU-406] CA8 [borde] rol antes que existencia: usuario sobre inexistente es 403", async () => {
    const res = await patch("u1", "inexistente", { estado: "EN_REPARACION" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-406] CA10 Estado fuera del enum", async () => {
    const res = await patch("u4", "INC-001", { estado: "CERRADA" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
    expect(estadoBd("INC-001")).toBe("ABIERTA");
  });

  it("[HU-406] CA10 [borde] estado ausente", async () => {
    const res = await patch("u4", "INC-001", {});
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
  });

  it("[HU-406] CA10 [borde] 404 antes que 422 con estado inválido sobre inexistente", async () => {
    const res = await patch("u4", "inexistente", { estado: "CERRADA" });
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("INCIDENCIA_NO_ENCONTRADA");
  });

  it("[HU-406] CA10 Transición al mismo estado", async () => {
    const res = await patch("u4", "INC-001", { estado: "ABIERTA" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("TRANSICION_INVALIDA");
  });
});
