import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import express from "express";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";
import { identificarUsuario } from "../src/middleware/usuario";
import { errorHandler } from "../src/middleware/errorHandler";

const T0 = new Date("2026-12-02T10:00:00Z");

const USUARIOS_SEMILLA = [
  ["u1", "Laia Ferrer", "USUARIO"],
  ["u2", "Marc Soler", "USUARIO"],
  ["u3", "Nerea Climent", "USUARIO"],
  ["u4", "Pau Gisbert", "OPERARIO"],
  ["u5", "Joan Martí", "GESTOR"],
] as const;

describe("HU-101 Usuarios demo y roles (sin autenticación)", () => {
  let db: Database;
  let clock: ReturnType<typeof createFakeClock>;
  let app: Express;

  beforeEach(() => {
    db = openDb(":memory:");
    const insert = db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
    for (const u of USUARIOS_SEMILLA) insert.run(...u);
    clock = createFakeClock(T0);
    app = createApp({ clock, db });
  });

  it("[HU-101] CA1 Listado de usuarios demo", async () => {
    const res = await request(app).get("/api/usuarios");
    expect(res.status).toBe(200);
    expect(res.body).toEqual(USUARIOS_SEMILLA.map(([id, nombre, rol]) => ({ id, nombre, rol })));
  });

  it("[HU-101] CA1 [borde] el listado se ordena por id", async () => {
    const db2 = openDb(":memory:");
    const insert = db2.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
    for (const u of [...USUARIOS_SEMILLA].reverse()) insert.run(...u);
    const res = await request(createApp({ clock, db: db2 })).get("/api/usuarios");
    expect(res.status).toBe(200);
    expect(res.body.map((u: { id: string }) => u.id)).toEqual(["u1", "u2", "u3", "u4", "u5"]);
  });

  it("[HU-101] CA2 Roles válidos", async () => {
    const res = await request(app).get("/api/usuarios");
    expect(res.body).toHaveLength(5);
    for (const u of res.body) {
      expect(["USUARIO", "OPERARIO", "GESTOR"]).toContain(u.rol);
    }
  });

  it("[HU-101] CA2 [borde] el esquema rechaza un rol fuera del catálogo", () => {
    expect(() =>
      db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)").run("u9", "X", "ADMIN"),
    ).toThrow();
  });

  it("[HU-101] CA3 Identificación sin credenciales", async () => {
    const mini = express();
    mini.use(identificarUsuario(db));
    mini.get("/api/yo", (req, res) => {
      res.json((req as unknown as { usuario: unknown }).usuario);
    });
    mini.use(errorHandler);
    const res = await request(mini).get("/api/yo").set("X-User-Id", "u4");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ id: "u4", nombre: "Pau Gisbert", rol: "OPERARIO" });
  });

  it("[HU-101] CA3 [borde] sin cabecera la petición se atiende como anónima", async () => {
    const mini = express();
    mini.use(identificarUsuario(db));
    mini.get("/api/yo", (req, res) => {
      res.json({ usuario: (req as unknown as { usuario: unknown }).usuario });
    });
    mini.use(errorHandler);
    const res = await request(mini).get("/api/yo");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ usuario: null });
  });

  it("[HU-101] CA3 [borde] con X-User-Id válido la app atiende sin token ni contraseña", async () => {
    const res = await request(app).get("/api/usuarios").set("X-User-Id", "u4");
    expect(res.status).toBe(200);
  });

  it("[HU-101] CA4 Usuario inexistente", async () => {
    const res = await request(app).get("/api/usuarios").set("X-User-Id", "u99");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
    expect(typeof res.body.message).toBe("string");
    expect(res.body.message.length).toBeGreaterThan(0);
  });

  it("[HU-101] CA4 [borde] X-User-Id inexistente falla también en rutas desconocidas de /api", async () => {
    const res = await request(app).get("/api/no-existe").set("X-User-Id", "u99");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });

  it("[HU-101] CA5 Sin login, JWT ni OAuth", async () => {
    const rutas: Array<["get" | "post", string]> = [
      ["post", "/api/login"],
      ["post", "/api/auth/login"],
      ["post", "/api/registro"],
      ["post", "/api/register"],
      ["post", "/api/token"],
      ["post", "/api/auth/token"],
      ["get", "/api/oauth/authorize"],
    ];
    for (const [metodo, ruta] of rutas) {
      const res = await request(app)[metodo](ruta);
      expect(res.status, `${metodo} ${ruta}`).toBe(404);
      expect(res.body.code, `${metodo} ${ruta}`).toBe("RUTA_NO_ENCONTRADA");
    }
  });
});
