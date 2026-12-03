import { describe, it, expect, beforeEach } from "vitest";
import type { Database } from "better-sqlite3";
import { openDb } from "../src/db/index";
import { seedDatabase } from "../src/db/seed";

type Bono = { id: string; usuario_id: string; tipo: string; desde: string; hasta: string };
type Pres = Record<string, unknown> & {
  id: string;
  usuario_id: string;
  vehiculo_id: string;
  estado: string;
  inicio: string;
  fin: string;
  excedido: number;
  recargo_cent: number;
  importe_cent: number;
  bono_aplicado: string;
  minutos: number;
};

describe("HU-300 Datos semilla de E3 (bonos y excesos de usuarios demo)", () => {
  let db: Database;
  const bonos = (u: string) =>
    db.prepare("SELECT * FROM bonos WHERE usuario_id = ? ORDER BY desde").all(u) as Bono[];
  const excedidos = (u: string) =>
    db
      .prepare("SELECT * FROM prestamos WHERE usuario_id = ? AND excedido = 1 ORDER BY inicio")
      .all(u) as Pres[];
  const count = (t: string) => (db.prepare(`SELECT COUNT(*) AS n FROM ${t}`).get() as { n: number }).n;
  const bloqueo = (u: string) =>
    (db.prepare("SELECT bloqueado_hasta AS b FROM usuarios WHERE id = ?").get(u) as { b: string | null }).b;

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
  });

  it("[HU-300] CA1 Bono de u2", () => {
    const b = bonos("u2");
    expect(b).toHaveLength(1);
    expect(b[0]).toMatchObject({ tipo: "PLUS", desde: "2026-11-15", hasta: "2026-12-14" });
  });

  it("[HU-300] CA2 Bono caducado de u3", () => {
    const b = bonos("u3");
    expect(b).toHaveLength(1);
    expect(b[0]).toMatchObject({ tipo: "BASICO", desde: "2026-11-01", hasta: "2026-11-30" });
  });

  it("[HU-300] CA3 u1 sin bono", () => {
    expect(bonos("u1")).toEqual([]);
  });

  it("[HU-300] CA4 Excesos de u3", () => {
    const p = excedidos("u3");
    expect(p).toHaveLength(2);
    expect(p[0]).toMatchObject({
      vehiculo_id: "B-001",
      estado: "FINALIZADO",
      inicio: "2026-11-02T09:00:00.000Z",
      fin: "2026-11-02T13:30:00.000Z",
      recargo_cent: 500,
      bono_aplicado: "BASICO",
    });
    expect(p[1]).toMatchObject({
      vehiculo_id: "B-002",
      estado: "FINALIZADO",
      inicio: "2026-11-20T09:00:00.000Z",
      fin: "2026-11-20T13:30:00.000Z",
      recargo_cent: 500,
      bono_aplicado: "BASICO",
    });
    expect(bloqueo("u3")).toBe("2026-11-27T13:30:00.000Z");
  });

  it("[HU-300] CA4 [borde] préstamos semilla: 270 minutos, importe 0, sin cobro, vehículos no cambian de estado", () => {
    const p = excedidos("u3");
    expect(p).toHaveLength(2);
    for (const x of p) {
      expect(x.minutos).toBe(270);
      expect(x.importe_cent).toBe(0);
      expect(x.sin_cobro).toBe(0);
    }
    const v = db.prepare("SELECT estado FROM vehiculos WHERE id IN ('B-001','B-002')").all() as { estado: string }[];
    expect(v.map((x) => x.estado)).toEqual(["DISPONIBLE", "DISPONIBLE"]);
  });

  it("[HU-300] CA5 Resto de usuarios sin excesos", () => {
    for (const u of ["u1", "u2", "u4", "u5"]) expect(excedidos(u)).toEqual([]);
  });

  it("[HU-300] CA5 [borde] u1, u4 y u5 sin bonos y sin bloqueo; u2 sin bloqueo", () => {
    for (const u of ["u1", "u4", "u5"]) expect(bonos(u)).toEqual([]);
    for (const u of ["u1", "u2", "u4", "u5"]) expect(bloqueo(u)).toBeNull();
  });

  it("[HU-300] CA6 Idempotencia", () => {
    const antes = { bonos: count("bonos"), prestamos: count("prestamos") };
    expect(() => seedDatabase(db)).not.toThrow();
    expect(bonos("u2")).toHaveLength(1);
    expect(bonos("u3")).toHaveLength(1);
    expect(excedidos("u3")).toHaveLength(2);
    expect(count("bonos")).toBe(antes.bonos);
    expect(count("prestamos")).toBe(antes.prestamos);
  });

  it("[HU-300] CA6 [borde] el bloqueo de u3 no se sobrescribe al repetir la semilla", () => {
    expect(bloqueo("u3")).toBe("2026-11-27T13:30:00.000Z");
    db.prepare("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = 'u3'").run("2026-12-31T00:00:00.000Z");
    seedDatabase(db);
    expect(bloqueo("u3")).toBe("2026-12-31T00:00:00.000Z");
  });
});
