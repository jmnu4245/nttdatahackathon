import { describe, it, expect, beforeEach } from "vitest";
import type { Database } from "better-sqlite3";
import { openDb } from "../src/db/index";
import { seedDatabase, isDatabaseEmpty } from "../src/db/seed";

type Veh = { id: string; tipo: string; estacion_id: string | null; estado: string; bateria: number | null };

const pad = (n: number) => String(n).padStart(3, "0");
const rango = (pref: string, a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => `${pref}-${pad(a + i)}`);

const REPARTO = [
  ["ST-01", 10, [1, 10], 4, [1, 4]],
  ["ST-02", 8, [11, 18], 3, [5, 7]],
  ["ST-03", 9, [19, 27], 3, [8, 10]],
  ["ST-04", 7, [28, 34], 2, [11, 12]],
  ["ST-05", 6, [35, 40], 2, [13, 14]],
  ["ST-06", 10, [41, 50], 3, [15, 17]],
  ["ST-07", 5, [51, 55], 1, [18, 18]],
  ["ST-08", 5, [56, 60], 2, [19, 20]],
] as const;

describe("HU-001 Datos semilla de estaciones, flota y usuarios demo", () => {
  let db: Database;
  const vehiculos = () => db.prepare("SELECT * FROM vehiculos").all() as Veh[];
  const veh = (id: string) => db.prepare("SELECT * FROM vehiculos WHERE id = ?").get(id) as Veh;
  const count = (t: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as { n: number }).n;

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
  });

  it("[HU-001] CA1 Carga de estaciones", () => {
    const est = db.prepare("SELECT * FROM estaciones").all() as { id: string; capacidad: number; activa: number }[];
    expect(est).toHaveLength(9);
    expect(est.filter((e) => e.activa === 1)).toHaveLength(8);
    expect(est.find((e) => e.id === "ST-09")!.activa).toBe(0);
    expect(est.filter((e) => e.activa === 1).reduce((s, e) => s + e.capacidad, 0)).toBe(112);
  });

  it("[HU-001] CA2 Carga de flota", () => {
    const v = vehiculos();
    const bicis = v.filter((x) => x.tipo === "BICI").map((x) => x.id).sort();
    const pats = v.filter((x) => x.tipo === "PATINETE").map((x) => x.id).sort();
    expect(bicis).toEqual(rango("B", 1, 60));
    expect(pats).toEqual(rango("P", 1, 20));
    expect(v.filter((x) => x.estado !== "DISPONIBLE").map((x) => `${x.id}:${x.estado}`)).toEqual(["B-060:AVERIADO"]);
  });

  it("[HU-001] CA3 Batería de patinetes (progresión y extremos)", () => {
    for (let n = 1; n <= 16; n++) expect(veh(`P-${pad(n)}`).bateria).toBe(100 - 4 * (n - 1));
    expect(veh("P-001").bateria).toBe(100);
    expect(veh("P-002").bateria).toBe(96);
    expect(veh("P-008").bateria).toBe(72);
    expect(veh("P-016").bateria).toBe(40);
    expect(veh("P-017").bateria).toBe(20);
    expect(veh("P-018").bateria).toBe(19);
    expect(veh("P-019").bateria).toBe(10);
    expect(veh("P-020").bateria).toBe(5);
    for (const b of vehiculos().filter((x) => x.tipo === "BICI")) expect(b.bateria).toBeNull();
  });

  it.each(REPARTO)("[HU-001] CA4 Reparto por estación %s", (id, nb, rb, np, rp) => {
    const v = vehiculos().filter((x) => x.estacion_id === id);
    expect(v.filter((x) => x.tipo === "BICI").map((x) => x.id).sort()).toEqual(rango("B", rb[0], rb[1]));
    expect(v.filter((x) => x.tipo === "PATINETE").map((x) => x.id).sort()).toEqual(rango("P", rp[0], rp[1]));
    expect(v.filter((x) => x.tipo === "BICI")).toHaveLength(nb);
    expect(v.filter((x) => x.tipo === "PATINETE")).toHaveLength(np);
  });

  it("[HU-001] CA5 Estación inactiva sin vehículos", () => {
    expect(vehiculos().filter((x) => x.estacion_id === "ST-09")).toHaveLength(0);
  });

  it("[HU-001] CA6 Ubicación del vehículo averiado", () => {
    const b = veh("B-060");
    expect(b.estado).toBe("AVERIADO");
    expect(b.estacion_id).toBe("ST-08");
  });

  it("[HU-001] CA7 Usuarios demo de E0", () => {
    const u = db.prepare("SELECT id, nombre, rol FROM usuarios ORDER BY id").all();
    expect(u).toEqual([
      { id: "u1", nombre: "Laia Ferrer", rol: "USUARIO" },
      { id: "u2", nombre: "Marc Soler", rol: "USUARIO" },
      { id: "u3", nombre: "Nerea Climent", rol: "USUARIO" },
      { id: "u4", nombre: "Pau Gisbert", rol: "OPERARIO" },
      { id: "u5", nombre: "Joan Martí", rol: "GESTOR" },
    ]);
  });

  it("[HU-001] CA7 [borde] no se cargan bonos ni préstamos fuera de los de HU-300", () => {
    const existe = (t: string) =>
      db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name = ?").get(t);
    if (existe("bonos")) {
      const ajenos = db.prepare("SELECT id FROM bonos WHERE usuario_id NOT IN ('u2','u3')").all();
      expect(ajenos).toEqual([]);
      const sinBonos = db.prepare("SELECT id FROM bonos WHERE usuario_id IN ('u1','u4','u5')").all();
      expect(sinBonos).toEqual([]);
    }
    if (existe("prestamos")) {
      const ajenos = db
        .prepare(
          "SELECT id FROM prestamos WHERE usuario_id <> 'u3' OR id NOT IN ('seed-prestamo-u3-1','seed-prestamo-u3-2')",
        )
        .all();
      expect(ajenos).toEqual([]);
      const sinPrestamos = db.prepare("SELECT id FROM prestamos WHERE usuario_id IN ('u1','u4','u5')").all();
      expect(sinPrestamos).toEqual([]);
    }
  });

  it("[HU-001] CA8 Idempotencia del seed", () => {
    expect(() => seedDatabase(db)).not.toThrow();
    expect(count("estaciones")).toBe(9);
    expect(count("vehiculos")).toBe(80);
    expect(count("usuarios")).toBe(5);
  });

  it("[HU-001] CA8 [borde] segunda ejecución no pisa estados existentes", () => {
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    seedDatabase(db);
    expect(veh("B-001").estado).toBe("EN_USO");
  });

  it("[HU-001] CA9 Seed automático en dev con BD vacía", () => {
    const vacia = openDb(":memory:");
    expect(isDatabaseEmpty(vacia)).toBe(true);
    if (isDatabaseEmpty(vacia)) seedDatabase(vacia);
    expect(isDatabaseEmpty(vacia)).toBe(false);
    expect((vacia.prepare("SELECT COUNT(*) AS n FROM vehiculos").get() as { n: number }).n).toBe(80);
  });

  it("[HU-001] CA9 [borde] BD con solo usuarios no se considera vacía", () => {
    const parcial = openDb(":memory:");
    parcial.prepare("INSERT INTO usuarios (id, nombre, rol) VALUES ('u1', 'Laia Ferrer', 'USUARIO')").run();
    expect(isDatabaseEmpty(parcial)).toBe(false);
  });

  it("[HU-001] CA10 Dev no recarga una BD con datos", () => {
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    expect(isDatabaseEmpty(db)).toBe(false);
    if (isDatabaseEmpty(db)) seedDatabase(db);
    expect(veh("B-001").estado).toBe("EN_USO");
  });
});
