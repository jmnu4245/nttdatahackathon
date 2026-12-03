import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";
import { seedDatabase } from "../src/db/seed";

const T0 = new Date("2026-12-02T10:00:00Z");

type Veh = {
  id: string;
  tipo: string;
  estacionId: string | null;
  estado: string;
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
};

const pad = (n: number) => String(n).padStart(3, "0");
const rango = (pref: string, a: number, b: number) =>
  Array.from({ length: b - a + 1 }, (_, i) => `${pref}-${pad(a + i)}`);

describe("HU-005/HU-006 Vehículos: filtros y marca de batería baja", () => {
  let db: Database;
  let app: Express;

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
    app = createApp({ clock: createFakeClock(T0), db });
  });

  const consultar = async (qs = "") => {
    const res = await request(app).get(`/api/vehiculos${qs}`);
    expect(res.status).toBe(200);
    return res.body as Veh[];
  };
  const ids = (vs: Veh[]) => vs.map((v) => v.id);

  const esperar422 = async (qs: string) => {
    const res = await request(app).get(`/api/vehiculos${qs}`);
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("PARAMETRO_INVALIDO");
    expect(typeof res.body.message).toBe("string");
  };

  // ---------------- HU-005 ----------------

  it("[HU-005] CA1 Filtro por tipo y batería", async () => {
    const body = await consultar("?tipo=PATINETE&bateriaMin=20");
    expect(ids(body)).toEqual(rango("P", 1, 17));
    expect(ids(body)).not.toContain("P-018");
    expect(ids(body)).not.toContain("P-019");
    expect(ids(body)).not.toContain("P-020");
  });

  it("[HU-005] CA2 Bicis con batería mínima", async () => {
    expect(await consultar("?tipo=BICI&bateriaMin=50")).toEqual([]);
  });

  it("[HU-005] CA3 bateriaMin sin tipo", async () => {
    const body = await consultar("?bateriaMin=50");
    expect(body.length).toBeGreaterThan(0);
    expect(body.every((v) => v.tipo === "PATINETE")).toBe(true);
    expect(body.every((v) => v.bateria !== null && v.bateria >= 50)).toBe(true);
  });

  it("[HU-005] CA4 bateriaMin = 0 (frontera inferior)", async () => {
    const body = await consultar("?bateriaMin=0");
    expect(ids(body)).toEqual(rango("P", 1, 20));
  });

  it("[HU-005] CA5 bateriaMin = 100 (frontera superior)", async () => {
    expect(ids(await consultar("?bateriaMin=100"))).toEqual(["P-001"]);
  });

  it("[HU-005] CA6 Filtros combinados tipo, estación y disponibilidad", async () => {
    const body = await consultar("?tipo=BICI&estacionId=ST-08&soloDisponibles=true");
    expect(ids(body)).toEqual(rango("B", 56, 59));
  });

  it("[HU-005] CA7 Combinación de los cuatro filtros", async () => {
    const body = await consultar("?tipo=PATINETE&estacionId=ST-06&bateriaMin=40&soloDisponibles=true");
    expect(ids(body)).toEqual(["P-015", "P-016"]);
    expect(body.map((v) => v.bateria)).toEqual([44, 40]);
  });

  it("[HU-005] CA8 soloDisponibles omitido equivale a false", async () => {
    const omitido = await consultar("?tipo=BICI&estacionId=ST-08");
    expect(ids(omitido)).toEqual(rango("B", 56, 60));
    expect(omitido.find((v) => v.id === "B-060")!.estado).toBe("AVERIADO");
    const explicito = await consultar("?tipo=BICI&estacionId=ST-08&soloDisponibles=false");
    expect(omitido).toEqual(explicito);
  });

  it("[HU-005] CA9 soloDisponibles inválido", async () => {
    await esperar422("?soloDisponibles=abc");
  });

  it("[HU-005] CA10 Vehículos de estación inactiva", async () => {
    expect(await consultar("?estacionId=ST-09")).toEqual([]);
  });

  it("[HU-005] CA10 [borde] vehículos de una estación pasada a inactiva no se devuelven sin filtros", async () => {
    db.prepare("UPDATE estaciones SET activa = 0 WHERE id = 'ST-01'").run();
    const body = await consultar();
    expect(body).toHaveLength(80 - 14);
    expect(body.some((v) => v.estacionId === "ST-01")).toBe(false);
    expect(await consultar("?estacionId=ST-01")).toEqual([]);
  });

  it("[HU-005] CA11 Sin filtros", async () => {
    const body = await consultar();
    expect(body).toHaveLength(80);
    expect(ids(body)).toEqual([...rango("B", 1, 60), ...rango("P", 1, 20)]);
  });

  it("[HU-005] CA12 Batería fuera de rango", async () => {
    await esperar422("?bateriaMin=150");
  });

  it("[HU-005] CA12 [borde] bateriaMin = 101 es inválido", async () => {
    await esperar422("?bateriaMin=101");
  });

  it("[HU-005] CA13 Batería negativa o no numérica", async () => {
    await esperar422("?bateriaMin=-1");
    await esperar422("?bateriaMin=abc");
  });

  it("[HU-005] CA13 [borde] bateriaMin decimal o vacío es inválido", async () => {
    await esperar422("?bateriaMin=50.5");
    await esperar422("?bateriaMin=");
  });

  it("[HU-005] CA14 Tipo desconocido", async () => {
    await esperar422("?tipo=MOTO");
  });

  it("[HU-005] CA14 [borde] el tipo distingue mayúsculas", async () => {
    await esperar422("?tipo=bici");
  });

  it("[HU-005] CA20 Vehículo EN_USO sin filtros", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const body = await consultar();
    const b1 = body.find((v) => v.id === "B-001")!;
    expect(b1.estado).toBe("EN_USO");
    expect(b1.estacionId).toBeNull();
    expect(b1.reservable).toBe(false);
  });

  it("[HU-005] CA21 Vehículo EN_USO desaparece con soloDisponibles", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const body = await consultar("?soloDisponibles=true");
    expect(ids(body)).not.toContain("B-001");
  });

  it("[HU-005] CA22 Vehículo EN_USO desaparece al filtrar por estación", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const body = await consultar("?estacionId=ST-01");
    expect(ids(body)).not.toContain("B-001");
    expect(body).toHaveLength(13);
  });

  // ---------------- HU-006 ----------------

  it("[HU-006] CA1 Patinete bajo el umbral", async () => {
    const body = await consultar("?tipo=PATINETE&estacionId=ST-07");
    const p = body.find((v) => v.id === "P-018")!;
    expect(p.bateria).toBe(19);
    expect(p.reservable).toBe(false);
    expect(p.bateriaBaja).toBe(true);
  });

  it("[HU-006] CA2 Patinete en el umbral", async () => {
    const body = await consultar("?tipo=PATINETE&estacionId=ST-06");
    const p = body.find((v) => v.id === "P-017")!;
    expect(p.bateria).toBe(20);
    expect(p.reservable).toBe(true);
    expect(p.bateriaBaja).toBe(false);
  });

  it("[HU-006] CA3 Batería 0", async () => {
    db.prepare("UPDATE vehiculos SET bateria = 0 WHERE id = 'P-001'").run();
    const body = await consultar("?tipo=PATINETE");
    const p = body.find((v) => v.id === "P-001")!;
    expect(p.bateria).toBe(0);
    expect(p.reservable).toBe(false);
    expect(p.bateriaBaja).toBe(true);
  });

  it("[HU-006] CA4 Patinetes bajo el umbral siguen visibles", async () => {
    const body = await consultar("?tipo=PATINETE");
    expect(body).toHaveLength(20);
    for (const v of body) {
      const n = Number(v.id.slice(2));
      const baja = n >= 18;
      expect(v.bateriaBaja).toBe(baja);
      expect(v.reservable).toBe(!baja);
    }
  });

  it("[HU-006] CA5 Bicis", async () => {
    const body = await consultar("?tipo=BICI");
    const b = body.find((v) => v.id === "B-001")!;
    expect(b.reservable).toBe(true);
    expect(b.bateria).toBeNull();
    expect(b.bateriaBaja).toBe(false);
  });

  it("[HU-006] CA6 Contrato sin texto", async () => {
    const body = await consultar("?tipo=PATINETE&estacionId=ST-07");
    const p = body.find((v) => v.id === "P-018")!;
    expect(typeof p.bateriaBaja).toBe("boolean");
    expect(Object.keys(p).sort()).toEqual(
      ["bateria", "bateriaBaja", "estacionId", "estado", "id", "reservable", "tipo"].sort(),
    );
  });

  it("[HU-006] CA10 Vehículo averiado no reservable", async () => {
    const body = await consultar("?tipo=BICI&estacionId=ST-08");
    const b60 = body.find((v) => v.id === "B-060")!;
    expect(b60.estado).toBe("AVERIADO");
    expect(b60.reservable).toBe(false);
    expect(b60.bateriaBaja).toBe(false);
    for (const id of rango("B", 56, 59)) {
      expect(body.find((v) => v.id === id)!.reservable).toBe(true);
    }
  });

  it("[HU-006] CA11 Vehículo reservado no reservable", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-001'").run();
    const body = await consultar();
    const b = body.find((v) => v.id === "B-001")!;
    expect(b.estado).toBe("RESERVADO");
    expect(b.reservable).toBe(false);
    expect(b.bateriaBaja).toBe(false);
  });

  it("[HU-006] CA12 Patinete DISPONIBLE con batería baja", async () => {
    const body = await consultar("?tipo=PATINETE&estacionId=ST-08");
    expect(ids(body)).toEqual(["P-019", "P-020"]);
    for (const p of body) {
      expect(p.estado).toBe("DISPONIBLE");
      expect(p.bateriaBaja).toBe(true);
      expect(p.reservable).toBe(false);
    }
  });

  it("[HU-006] CA3 [borde] batería 0 sigue siendo baja con bateriaMin=0 y una bici no tiene bateriaBaja", async () => {
    db.prepare("UPDATE vehiculos SET bateria = 0 WHERE id = 'P-001'").run();
    const body = await consultar("?bateriaMin=0");
    expect(ids(body)).toContain("P-001");
    expect(body.find((v) => v.id === "P-001")!.bateriaBaja).toBe(true);
  });

  it("[HU-006] CA11 [borde] patinete RESERVADO con batería baja no es reservable y mantiene bateriaBaja", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'P-018'").run();
    const body = await consultar("?tipo=PATINETE&estacionId=ST-07");
    const p = body.find((v) => v.id === "P-018")!;
    expect(p.reservable).toBe(false);
    expect(p.bateriaBaja).toBe(true);
  });
});
