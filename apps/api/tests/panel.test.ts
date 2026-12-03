import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";

/** Hora de Madrid (diciembre = UTC+1). */
const madrid = (dia: string, h: number, m: number): Date =>
  new Date(`${dia}T${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:00+01:00`);

const T0 = madrid("2026-12-01", 9, 10);

const USUARIOS = [
  ["u1", "Laia Ferrer", "USUARIO"],
  ["u2", "Marc Soler", "USUARIO"],
  ["u3", "Nerea Climent", "USUARIO"],
  ["u4", "Pau Gisbert", "OPERARIO"],
  ["u5", "Joan Martí", "GESTOR"],
] as const;

describe("HU-408 API del panel de indicadores de flota", () => {
  let db: Database;
  let clock: ReturnType<typeof createFakeClock>;
  let app: Express;
  let nPrestamo = 0;

  const panel = (uid = "u5") => request(app).get("/api/panel").set("X-User-Id", uid);

  /** Inserta un préstamo directamente en BD con fechas ISO. */
  function prestamo(p: {
    inicio: Date;
    fin?: Date | null;
    estado?: "EN_CURSO" | "FINALIZADO";
    origen?: string;
    importe?: number;
    recargo?: number;
  }) {
    nPrestamo++;
    const estado = p.estado ?? (p.fin ? "FINALIZADO" : "EN_CURSO");
    db.prepare(
      "INSERT INTO prestamos (id, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id, inicio, fin, estado, importe_cent, recargo_cent, codigo) VALUES (?, 'B-001', 'u1', ?, ?, ?, ?, ?, ?, ?, ?)",
    ).run(
      `PR-${nPrestamo}`,
      p.origen ?? "ST-01",
      estado === "FINALIZADO" ? "ST-01" : null,
      p.inicio.toISOString(),
      p.fin ? p.fin.toISOString() : null,
      estado,
      estado === "FINALIZADO" ? (p.importe ?? 0) : null,
      estado === "FINALIZADO" ? (p.recargo ?? 0) : null,
      `C${nPrestamo}`,
    );
  }

  const salidas = (origen: string, n: number, inicio: Date = madrid("2026-12-01", 8, 0)) => {
    for (let i = 0; i < n; i++) prestamo({ inicio, origen });
  };

  const setEstados = (estado: string, desde: number, hasta: number) => {
    db.prepare("UPDATE vehiculos SET estado = ? WHERE CAST(substr(id, 3) AS INTEGER) BETWEEN ? AND ?").run(
      estado,
      desde,
      hasta,
    );
  };

  beforeEach(() => {
    nPrestamo = 0;
    db = openDb(":memory:");
    const u = db.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)");
    for (const x of USUARIOS) u.run(...x);
    const e = db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES (?, ?, 100, 1)");
    for (const n of ["01", "02", "03", "04", "05", "06"]) e.run(`ST-${n}`, `Estación ${n}`);
    // 80 vehículos: B-001..B-080; B-060 AVERIADO (semilla)
    const v = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', 'ST-01', ?, NULL)");
    for (let i = 1; i <= 80; i++) v.run(`B-${String(i).padStart(3, "0")}`, i === 60 ? "AVERIADO" : "DISPONIBLE");
    db.prepare(
      "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES ('INC-001', 'B-060', 'u2', 'FRENOS', 'GRAVE', 'Freno trasero sin respuesta', 'ABIERTA', '2026-11-29T09:00:00.000Z', NULL)",
    ).run();
    clock = createFakeClock(T0);
    app = createApp({ clock, db });
  });

  it("[HU-408] CA1 Panel con datos semilla", async () => {
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      disponibilidadPct: 100,
      viajesHoy: 0,
      ingresosHoyCent: 0,
      incidenciasAbiertas: { total: 1, grave: 1, leve: 0 },
      topEstaciones: [],
    });
  });

  it("[HU-408] CA2 Panel con un viaje", async () => {
    const d = await request(app).post("/api/vehiculos/B-001/desbloquear").set("X-User-Id", "u1");
    expect(d.status).toBe(201);
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.disponibilidadPct).toBe(98.7);
    expect(res.body.viajesHoy).toBe(1);
  });

  it("[HU-408] CA3 Acceso denegado a no gestores", async () => {
    for (const uid of ["u1", "u2", "u3", "u4"]) {
      const res = await panel(uid);
      expect(res.status).toBe(403);
      expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
    }
  });

  it("[HU-408] CA3 [borde] sin cabecera X-User-Id es 403", async () => {
    const res = await request(app).get("/api/panel");
    expect(res.status).toBe(403);
    expect(res.body.code).toBe("ROL_NO_AUTORIZADO");
  });

  it("[HU-408] CA4 Los averiados salen del denominador", async () => {
    // 80 vehículos: 2 AVERIADO, 70 DISPONIBLE, 5 RESERVADO, 3 EN_USO
    setEstados("DISPONIBLE", 1, 80);
    setEstados("AVERIADO", 1, 2);
    setEstados("RESERVADO", 3, 7);
    setEstados("EN_USO", 8, 10);
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.disponibilidadPct).toBe(89.7);
  });

  it("[HU-408] CA5 Redondeo a 1 decimal", async () => {
    db.prepare("DELETE FROM incidencias").run();
    db.prepare("DELETE FROM vehiculos WHERE id NOT IN ('B-001','B-002','B-003')").run();
    db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE'").run();
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-003'").run();
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.disponibilidadPct).toBe(66.7);
  });

  it("[HU-408] CA6 Ningún vehículo disponible", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE estado = 'DISPONIBLE'").run();
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.disponibilidadPct).toBe(0);
  });

  it("[HU-408] CA7 Todos averiados", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'AVERIADO'").run();
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.disponibilidadPct).toBe(0);
  });

  it.each([
    ["2026-11-30", 23, 59, 0],
    ["2026-12-01", 0, 0, 1],
    ["2026-12-01", 11, 59, 1],
  ])("[HU-408] CA8 Viajes de hoy: frontera del día natural (%s %i:%i)", async (dia, h, m, cuenta) => {
    clock.set(madrid("2026-12-01", 12, 0));
    prestamo({ inicio: madrid(dia, h, m), estado: "EN_CURSO" });
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.viajesHoy).toBe(cuenta);
  });

  it("[HU-408] CA9 Viajes de hoy incluye en curso y finalizados", async () => {
    prestamo({ inicio: madrid("2026-12-01", 8, 0), estado: "EN_CURSO" });
    prestamo({ inicio: madrid("2026-12-01", 7, 30), fin: madrid("2026-12-01", 7, 50) });
    prestamo({ inicio: madrid("2026-12-01", 8, 10), fin: madrid("2026-12-01", 8, 40) });
    const res = await panel();
    expect(res.body.viajesHoy).toBe(3);
  });

  it("[HU-408] CA10 Ingresos de hoy suman importe y recargo", async () => {
    prestamo({ inicio: madrid("2026-12-01", 7, 30), fin: madrid("2026-12-01", 8, 50), importe: 100, recargo: 50 });
    prestamo({ inicio: madrid("2026-12-01", 8, 0), fin: madrid("2026-12-01", 8, 20), importe: 0, recargo: 0 });
    prestamo({ inicio: madrid("2026-12-01", 9, 0), estado: "EN_CURSO" });
    db.prepare("UPDATE prestamos SET importe_cent = 999 WHERE estado = 'EN_CURSO'").run();
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.ingresosHoyCent).toBe(150);
  });

  it("[HU-408] CA11 Ingresos por fecha de fin, no de inicio", async () => {
    prestamo({ inicio: madrid("2026-11-30", 23, 50), fin: madrid("2026-12-01", 0, 10), importe: 100 });
    const res = await panel();
    expect(res.body.ingresosHoyCent).toBe(100);
    expect(res.body.viajesHoy).toBe(0);
  });

  it("[HU-408] CA12 Incidencias abiertas con desglose", async () => {
    db.prepare("DELETE FROM incidencias").run();
    const ins = db.prepare(
      "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES (?, 'B-002', 'u1', ?, ?, 'Descripcion valida', ?, '2026-11-29T09:00:00.000Z', NULL)",
    );
    ins.run("I1", "FRENOS", "GRAVE", "ABIERTA");
    ins.run("I2", "PINCHAZO", "GRAVE", "EN_REPARACION");
    ins.run("I3", "LUCES", "LEVE", "ABIERTA");
    ins.run("I4", "CADENA", "LEVE", "ABIERTA");
    ins.run("I5", "OTRO", "LEVE", "EN_REPARACION");
    for (let i = 6; i <= 9; i++) ins.run(`I${i}`, "LUCES", "LEVE", "RESUELTA");
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.incidenciasAbiertas).toEqual({ total: 5, grave: 2, leve: 3 });
  });

  it("[HU-408] CA13 Top 3 estaciones por salidas en 7 días", async () => {
    salidas("ST-01", 5);
    salidas("ST-06", 4);
    salidas("ST-03", 3);
    salidas("ST-02", 1);
    const res = await panel();
    expect(res.body.topEstaciones).toEqual([
      { id: "ST-01", nombre: "Estación 01", salidas: 5 },
      { id: "ST-06", nombre: "Estación 06", salidas: 4 },
      { id: "ST-03", nombre: "Estación 03", salidas: 3 },
    ]);
  });

  it("[HU-408] CA14 Menos de 3 estaciones con salidas", async () => {
    salidas("ST-01", 2);
    salidas("ST-02", 1);
    const res = await panel();
    expect(res.body.topEstaciones.map((t: { id: string }) => t.id)).toEqual(["ST-01", "ST-02"]);
  });

  it.each([
    ["2026-11-24", 9, 9, 0],
    ["2026-11-24", 9, 10, 1],
    ["2026-12-01", 9, 10, 1],
  ])("[HU-408] CA15 Frontera de la ventana de 7 días (%s %i:%i)", async (dia, h, m, n) => {
    prestamo({ inicio: madrid(dia, h, m), fin: madrid(dia, h, m + 5), origen: "ST-02" });
    const res = await panel();
    expect(res.status).toBe(200);
    expect(res.body.topEstaciones.length).toBe(n);
    if (n) expect(res.body.topEstaciones[0]).toMatchObject({ id: "ST-02", salidas: 1 });
  });

  it("[HU-408] CA16 Empate en el top 3", async () => {
    salidas("ST-01", 5);
    salidas("ST-03", 4);
    salidas("ST-04", 2);
    salidas("ST-02", 2);
    const res = await panel();
    expect(res.body.topEstaciones.map((t: { id: string }) => t.id)).toEqual(["ST-01", "ST-03", "ST-02"]);
  });

  it("[HU-408] CA16 [borde] empate con ST-02 y ST-04 solos: ST-02 primero", async () => {
    salidas("ST-04", 2);
    salidas("ST-02", 2);
    const res = await panel();
    expect(res.body.topEstaciones.map((t: { id: string }) => t.id)).toEqual(["ST-02", "ST-04"]);
  });

  it("[HU-408] CA17 Cada elemento del top identifica la estación", async () => {
    salidas("ST-05", 2);
    const res = await panel();
    expect(res.body.topEstaciones).toEqual([{ id: "ST-05", nombre: "Estación 05", salidas: 2 }]);
  });
});
