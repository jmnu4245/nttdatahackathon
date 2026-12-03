import { describe, it, expect, afterEach, vi } from "vitest";
import request from "supertest";
import express from "express";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { createApp } from "../src/app";
import { createFakeClock, systemClock, diaMadrid } from "../src/clock";
import { openDb } from "../src/db/index";

// 2026-11-15T10:00 Europe/Madrid (CET, UTC+1) = 09:00Z
const T_NOV15_10 = new Date("2026-11-15T09:00:00Z");
// 2026-11-30T23:30 Europe/Madrid = 22:30Z
const T_NOV30_2330 = new Date("2026-11-30T22:30:00Z");

describe("HU-103 Reloj simulable en Europe/Madrid", () => {
  const tzOriginal = process.env.TZ;
  afterEach(() => {
    vi.useRealTimers();
    if (tzOriginal === undefined) delete process.env.TZ;
    else process.env.TZ = tzOriginal;
  });

  it("[HU-103] CA1 Reloj real por defecto", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-05-05T05:05:05Z"));
    expect(systemClock.now().toISOString()).toBe("2026-05-05T05:05:05.000Z");
    vi.setSystemTime(new Date("2026-05-05T05:06:05Z"));
    expect(systemClock.now().toISOString()).toBe("2026-05-05T05:06:05.000Z");
  });

  it("[HU-103] CA1 [borde] createApp sin reloj usa systemClock", () => {
    const app = createApp({ db: openDb(":memory:") });
    expect(app.locals.clock).toBe(systemClock);
  });

  it("[HU-103] CA2 Reloj inyectado", () => {
    const clock = createFakeClock(T_NOV15_10);
    expect(clock.now().toISOString()).toBe("2026-11-15T09:00:00.000Z");
    expect(clock.now().toISOString()).toBe("2026-11-15T09:00:00.000Z");
  });

  it("[HU-103] CA2 [borde] set fija un nuevo instante", () => {
    const clock = createFakeClock(T_NOV15_10);
    clock.set(new Date("2026-12-02T22:00:01Z"));
    expect(clock.now().toISOString()).toBe("2026-12-02T22:00:01.000Z");
  });

  it("[HU-103] CA3 Avance del reloj simulado", () => {
    const clock = createFakeClock(T_NOV15_10);
    clock.advance(10 * 60_000);
    expect(clock.now().toISOString()).toBe("2026-11-15T09:10:00.000Z");
  });

  it("[HU-103] CA3 [borde] advance acumula y 1 ms cuenta", () => {
    const clock = createFakeClock(T_NOV15_10);
    clock.advance(10 * 60_000);
    clock.advance(1);
    expect(clock.now().toISOString()).toBe("2026-11-15T09:10:00.001Z");
  });

  it("[HU-103] CA4 Interpretación en Europe/Madrid", () => {
    for (const tz of ["UTC", "America/Los_Angeles", "Pacific/Auckland", "Europe/Madrid"]) {
      process.env.TZ = tz;
      expect(diaMadrid(T_NOV30_2330)).toBe("2026-11-30");
    }
  });

  it("[HU-103] CA4 [borde] pasada la medianoche de Madrid es el día siguiente", () => {
    process.env.TZ = "America/Los_Angeles";
    expect(diaMadrid(new Date("2026-11-30T22:59:59Z"))).toBe("2026-11-30");
    expect(diaMadrid(new Date("2026-11-30T23:00:00Z"))).toBe("2026-12-01");
  });

  it("[HU-103] CA5 Funciones puras", () => {
    // diaMadrid depende solo de su parámetro now, no del reloj del sistema
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2020-01-01T00:00:00Z"));
    const a = diaMadrid(T_NOV30_2330);
    vi.setSystemTime(new Date("2030-06-06T12:00:00Z"));
    const b = diaMadrid(T_NOV30_2330);
    expect(a).toBe("2026-11-30");
    expect(b).toBe("2026-11-30");
  });

  it("[HU-103] CA5 [borde] ningún .ts de domain/ lee el reloj del sistema", () => {
    const dir = fileURLToPath(new URL("../src/domain/", import.meta.url));
    const ficheros: string[] = [];
    const recorrer = (d: string) => {
      for (const e of readdirSync(d, { withFileTypes: true })) {
        const p = join(d, e.name);
        if (e.isDirectory()) recorrer(p);
        else if (e.name.endsWith(".ts")) ficheros.push(p);
      }
    };
    recorrer(dir);
    const infractores = ficheros.filter((f) => {
      // Ver docs/decisiones.md §6 E3 (Guarda de reloj en domain/): se ignoran
      // comentarios y solo es infracción `new Date()` sin argumento o `Date.now(`.
      const src = readFileSync(f, "utf8")
        .replace(/\/\*[\s\S]*?\*\//g, "")
        .replace(/\/\/.*$/gm, "");
      return /new Date\(\s*\)/.test(src) || src.includes("Date.now(");
    });
    expect(infractores).toEqual([]);
  });

  it("[HU-103] CA6 [borde] un endpoint devuelve la hora del reloj simulado y cambia tras advance", async () => {
    const clock = createFakeClock(T_NOV15_10);
    const app = express();
    app.locals.clock = clock;
    app.get("/hora", (req, res) => {
      res.json({ now: req.app.locals.clock.now().toISOString() });
    });
    const r1 = await request(app).get("/hora");
    expect(r1.body.now).toBe("2026-11-15T09:00:00.000Z");
    clock.advance(10 * 60_000);
    const r2 = await request(app).get("/hora");
    expect(r2.body.now).toBe("2026-11-15T09:10:00.000Z");
  });

  it("[HU-103] CA6 Inyección en la API", () => {
    const clock = createFakeClock(T_NOV15_10);
    const app = createApp({ clock, db: openDb(":memory:") });
    expect(app.locals.clock).toBe(clock);
    clock.advance(60_000);
    expect(app.locals.clock.now().toISOString()).toBe("2026-11-15T09:01:00.000Z");
  });

  it("[HU-103] CA6 [borde] ruta desconocida /api responde 404 RUTA_NO_ENCONTRADA", async () => {
    const app = createApp({ clock: createFakeClock(T_NOV15_10), db: openDb(":memory:") });
    const res = await request(app).get("/api/no-existe");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("RUTA_NO_ENCONTRADA");
  });
});
