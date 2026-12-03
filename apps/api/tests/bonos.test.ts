import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";

const T0 = new Date("2026-12-01T10:00:00Z");

const USUARIOS_SEMILLA = [
  ["u1", "Laia Ferrer", "USUARIO"],
  ["u2", "Marc Soler", "USUARIO"],
  ["u3", "Nerea Climent", "USUARIO"],
  ["u4", "Pau Gisbert", "OPERARIO"],
  ["u5", "Joan Martí", "GESTOR"],
] as const;

describe("HU-306 Contratar un bono (API)", () => {
  let db: Database;
  let clock: ReturnType<typeof createFakeClock>;
  let app: Express;

  function insertarBono(id: string, usuarioId: string, tipo: string, desde: string, hasta: string) {
    db.prepare("INSERT INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)").run(
      id,
      usuarioId,
      tipo,
      desde,
      hasta,
    );
  }

  function contarBonos(usuarioId: string): number {
    const r = db.prepare("SELECT COUNT(*) AS n FROM bonos WHERE usuario_id = ?").get(usuarioId) as { n: number };
    return r.n;
  }

  function contratar(actual: string, objetivo: string, body: unknown) {
    return request(app).post(`/api/usuarios/${objetivo}/bonos`).set("X-User-Id", actual).send(body as object);
  }

  beforeEach(() => {
    db = openDb(":memory:");
    const insert = db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
    for (const u of USUARIOS_SEMILLA) insert.run(...u);
    clock = createFakeClock(T0);
    app = createApp({ clock, db });
  });

  it("[HU-306] CA1 Contratación correcta", async () => {
    const res = await contratar("u1", "u1", { tipo: "PLUS", desde: "2026-12-01" });
    expect(res.status).toBe(201);
    expect(res.body.tipo).toBe("PLUS");
    expect(res.body.desde).toBe("2026-12-01");
    expect(res.body.hasta).toBe("2026-12-30");
    expect(res.body.usuarioId).toBe("u1");
    expect(typeof res.body.id).toBe("string");
    expect(contarBonos("u1")).toBe(1);
  });

  it("[HU-306] CA2 Bono con inicio futuro", async () => {
    const res = await contratar("u1", "u1", { tipo: "BASICO", desde: "2026-12-10" });
    expect(res.status).toBe(201);
    expect(res.body.hasta).toBe("2027-01-08");
  });

  it("[HU-306] CA3 Fecha pasada", async () => {
    const res = await contratar("u1", "u1", { tipo: "PLUS", desde: "2026-11-30" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("FECHA_NO_PERMITIDA");
    expect(contarBonos("u1")).toBe(0);
  });

  it("[HU-306] CA3 [borde] desde = hoy no es fecha pasada", async () => {
    const res = await contratar("u1", "u1", { tipo: "BASICO", desde: "2026-12-01" });
    expect(res.status).toBe(201);
  });

  it("[HU-306] CA4 Bono solapado con uno vigente", async () => {
    insertarBono("b-u2", "u2", "PLUS", "2026-11-15", "2026-12-14");
    const res = await contratar("u2", "u2", { tipo: "BASICO", desde: "2026-12-10" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("BONO_YA_ACTIVO");
    expect(contarBonos("u2")).toBe(1);
  });

  it("[HU-306] CA5 Mismo día de fin del bono vigente", async () => {
    insertarBono("b-u2", "u2", "PLUS", "2026-11-15", "2026-12-14");
    const res = await contratar("u2", "u2", { tipo: "BASICO", desde: "2026-12-14" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("BONO_YA_ACTIVO");
  });

  it("[HU-306] CA6 Día siguiente al fin del bono vigente", async () => {
    insertarBono("b-u2", "u2", "PLUS", "2026-11-15", "2026-12-14");
    const res = await contratar("u2", "u2", { tipo: "BASICO", desde: "2026-12-15" });
    expect(res.status).toBe(201);
    expect(res.body.hasta).toBe("2027-01-13");
  });

  it("[HU-306] CA7 Solapamiento con un bono futuro", async () => {
    insertarBono("b-u1", "u1", "BASICO", "2026-12-20", "2027-01-18");
    const res = await contratar("u1", "u1", { tipo: "PLUS", desde: "2026-12-01" });
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("BONO_YA_ACTIVO");
    expect(contarBonos("u1")).toBe(1);
  });

  it("[HU-306] CA7 [borde] termina el día antes de un bono futuro: no solapa", async () => {
    insertarBono("b-u1", "u1", "BASICO", "2026-12-31", "2027-01-29");
    const res = await contratar("u1", "u1", { tipo: "PLUS", desde: "2026-12-01" });
    expect(res.status).toBe(201);
    expect(res.body.hasta).toBe("2026-12-30");
  });

  it("[HU-306] CA8 Un bono caducado no bloquea", async () => {
    insertarBono("b-u3", "u3", "BASICO", "2026-11-01", "2026-11-30");
    const res = await contratar("u3", "u3", { tipo: "PLUS", desde: "2026-12-01" });
    expect(res.status).toBe(201);
  });

  it("[HU-306] CA9 Contratar el bono de otro usuario", async () => {
    const res = await contratar("u1", "u2", { tipo: "BASICO", desde: "2026-12-01" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("NO_ES_TITULAR");
    expect(contarBonos("u2")).toBe(0);
  });

  it("[HU-306] CA10 Prioridad de errores", async () => {
    const res = await contratar("u1", "u2", { tipo: "BASICO", desde: "2026-11-30" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("NO_ES_TITULAR");
  });

  it("[HU-306] CA10 [borde] NO_ES_TITULAR antes que PARAMETRO_INVALIDO", async () => {
    const res = await contratar("u1", "u2", { tipo: "BONO_PLUS", desde: "01/12/2026" });
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("NO_ES_TITULAR");
  });

  it("[HU-306] CA11 Bono cuenta desde hoy (fin de mes)", async () => {
    clock.set(new Date("2027-01-31T10:00:00Z"));
    const res = await contratar("u1", "u1", { tipo: "PLUS", desde: "2027-01-31" });
    expect(res.status).toBe(201);
    expect(res.body.hasta).toBe("2027-03-01");
  });

  it("[HU-306] CA12 Tipo inválido", async () => {
    const res = await contratar("u1", "u1", { tipo: "BONO_PLUS", desde: "2026-12-01" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
    expect(contarBonos("u1")).toBe(0);
  });

  it("[HU-306] CA12 [borde] tipo ausente", async () => {
    const res = await contratar("u1", "u1", { desde: "2026-12-01" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
  });

  it("[HU-306] CA13 Fecha inválida", async () => {
    const res = await contratar("u1", "u1", { tipo: "PLUS", desde: "01/12/2026" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
    expect(contarBonos("u1")).toBe(0);
  });

  it("[HU-306] CA13 [borde] día de calendario inexistente", async () => {
    const res = await contratar("u1", "u1", { tipo: "PLUS", desde: "2026-02-30" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
  });

  it("[HU-306] CA14 Usuario actual inexistente", async () => {
    const res = await contratar("u99", "u1", { tipo: "PLUS", desde: "2026-12-01" });
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
    expect(contarBonos("u1")).toBe(0);
  });
});
