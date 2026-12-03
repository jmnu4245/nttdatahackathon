import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import type { Express } from "express";
import type { Database } from "better-sqlite3";
import { createApp } from "../src/app";
import { createFakeClock } from "../src/clock";
import { openDb } from "../src/db/index";
import { seedDatabase } from "../src/db/seed";

const T0 = new Date("2026-12-02T10:00:00Z");

type Resumen = {
  id: string;
  nombre: string;
  capacidad: number;
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: string;
  vehiculos?: unknown;
};

type VehFila = [id: string, tipo: "BICI" | "PATINETE", estado: string, bateria: number | null];

describe("HU-002/HU-003/HU-004 Estaciones: listado, semáforo y ficha", () => {
  let db: Database;
  let app: Express;

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
    app = createApp({ clock: createFakeClock(T0), db });
  });

  const listado = async () => {
    const res = await request(app).get("/api/estaciones");
    expect(res.status).toBe(200);
    return res.body as Resumen[];
  };

  const crearEstacion = (id: string, nombre: string, capacidad: number, vehiculos: VehFila[]) => {
    db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES (?, ?, ?, 1)").run(id, nombre, capacidad);
    const ins = db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, ?)");
    for (const [vid, tipo, estado, bateria] of vehiculos) ins.run(vid, tipo, id, estado, bateria);
  };

  const semaforoDe = async (id: string) => (await listado()).find((e) => e.id === id)!.semaforo;

  // ---------------- HU-002 ----------------

  it("[HU-002] CA1 Solo estaciones activas", async () => {
    const body = await listado();
    expect(body).toHaveLength(8);
    expect(body.map((e) => e.id)).not.toContain("ST-09");
  });

  it("[HU-002] CA2 Contrato de resumen", async () => {
    const body = await listado();
    for (const e of body) {
      expect(Object.keys(e).sort()).toEqual(
        ["bicisDisponibles", "capacidad", "docksLibres", "id", "nombre", "patinetesDisponibles", "semaforo"].sort(),
      );
      expect(e).not.toHaveProperty("vehiculos");
      expect(["VACIA", "NORMAL", "LLENA"]).toContain(e.semaforo);
    }
  });

  it.each([
    ["ST-01", 10, 4, 2],
    ["ST-02", 8, 3, 3],
    ["ST-03", 9, 3, 2],
    ["ST-04", 7, 2, 3],
    ["ST-05", 6, 2, 4],
    ["ST-06", 10, 3, 3],
    ["ST-07", 5, 1, 6],
    ["ST-08", 4, 2, 9],
  ])("[HU-002] CA3 Cifras por estación %s", async (id, bicis, patinetes, docks) => {
    const e = (await listado()).find((x) => x.id === id)!;
    expect(e.bicisDisponibles).toBe(bicis);
    expect(e.patinetesDisponibles).toBe(patinetes);
    expect(e.docksLibres).toBe(docks);
  });

  it("[HU-002] CA4 Orden alfabético en castellano", async () => {
    const body = await listado();
    expect(body.map((e) => e.nombre)).toEqual([
      "Acceso Camino de Vera",
      "Ágora",
      "Área Deportiva",
      "Biblioteca General",
      "CPI",
      "ETSA",
      "ETSID",
      "ETSINF",
    ]);
  });

  it("[HU-002] CA5 Docks libres con vehículo averiado", async () => {
    const e = (await listado()).find((x) => x.id === "ST-08")!;
    expect(e.docksLibres).toBe(9);
    expect(e.bicisDisponibles).toBe(4);
  });

  it("[HU-002] CA6 Vehículo en uso (cifras antes y después)", async () => {
    const antes = (await listado()).find((x) => x.id === "ST-01")!;
    expect([antes.bicisDisponibles, antes.patinetesDisponibles, antes.docksLibres]).toEqual([10, 4, 2]);

    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();

    const body = await listado();
    const despues = body.find((x) => x.id === "ST-01")!;
    expect([despues.bicisDisponibles, despues.patinetesDisponibles, despues.docksLibres]).toEqual([9, 4, 3]);
    // B-001 no cuenta en ninguna otra estación
    const resto = body.filter((x) => x.id !== "ST-01");
    const porId = resto
      .map((x) => [x.id, x.bicisDisponibles, x.docksLibres] as const)
      .sort((a, b) => a[0].localeCompare(b[0]));
    expect(porId).toEqual([
      ["ST-02", 8, 3],
      ["ST-03", 9, 2],
      ["ST-04", 7, 3],
      ["ST-05", 6, 4],
      ["ST-06", 10, 3],
      ["ST-07", 5, 6],
      ["ST-08", 4, 9],
    ]);
  });

  it("[HU-002] CA7 Vehículo reservado", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'B-001'").run();
    const e = (await listado()).find((x) => x.id === "ST-01")!;
    expect(e.bicisDisponibles).toBe(9);
    expect(e.docksLibres).toBe(2);
  });

  // ---------------- HU-003 ----------------

  it("[HU-003] CA1 Estación normal", async () => {
    expect(await semaforoDe("ST-01")).toBe("NORMAL");
  });

  it("[HU-003] CA2 Vacía sin ningún vehículo físico", async () => {
    crearEstacion("ST-90", "Zona Vacía", 8, []);
    const e = (await listado()).find((x) => x.id === "ST-90")!;
    expect(e.docksLibres).toBe(8);
    expect(e.semaforo).toBe("VACIA");
  });

  it("[HU-003] CA3 Vacía con vehículos no disponibles", async () => {
    crearEstacion("ST-91", "Zona Averías", 16, [
      ["B-901", "BICI", "AVERIADO", null],
      ["B-902", "BICI", "RESERVADO", null],
    ]);
    const e = (await listado()).find((x) => x.id === "ST-91")!;
    expect(e.docksLibres).toBe(14);
    expect(e.bicisDisponibles).toBe(0);
    expect(e.semaforo).toBe("VACIA");
  });

  it("[HU-003] CA4 Estación llena", async () => {
    crearEstacion("ST-92", "Zona Llena", 2, [
      ["B-903", "BICI", "DISPONIBLE", null],
      ["B-904", "BICI", "DISPONIBLE", null],
    ]);
    const e = (await listado()).find((x) => x.id === "ST-92")!;
    expect(e.docksLibres).toBe(0);
    expect(e.semaforo).toBe("LLENA");
  });

  it("[HU-003] CA5 Vacía y llena a la vez", async () => {
    crearEstacion("ST-93", "Zona Bloqueada", 2, [
      ["B-905", "BICI", "RESERVADO", null],
      ["B-906", "BICI", "AVERIADO", null],
    ]);
    const e = (await listado()).find((x) => x.id === "ST-93")!;
    expect(e.docksLibres).toBe(0);
    expect(e.semaforo).toBe("LLENA");
  });

  it("[HU-003] CA6 Un solo disponible no es vacía (frontera)", async () => {
    crearEstacion("ST-94", "Zona Uno", 5, [["B-907", "BICI", "DISPONIBLE", null]]);
    expect(await semaforoDe("ST-94")).toBe("NORMAL");
  });

  it("[HU-003] CA7 Último dock libre (frontera)", async () => {
    crearEstacion("ST-95", "Zona Casi Llena", 3, [
      ["B-908", "BICI", "DISPONIBLE", null],
      ["B-909", "BICI", "DISPONIBLE", null],
    ]);
    const e = (await listado()).find((x) => x.id === "ST-95")!;
    expect(e.docksLibres).toBe(1);
    expect(e.semaforo).toBe("NORMAL");
  });

  it("[HU-003] CA8 Solo patinetes de batería baja disponibles", async () => {
    crearEstacion("ST-96", "Zona Patinetes", 5, [
      ["P-901", "PATINETE", "DISPONIBLE", 10],
      ["P-902", "PATINETE", "DISPONIBLE", 0],
    ]);
    const e = (await listado()).find((x) => x.id === "ST-96")!;
    expect(e.docksLibres).toBe(3);
    expect(e.semaforo).toBe("NORMAL");
  });

  it("[HU-003] CA2 [borde] la estación inactiva sin vehículos no aparece aunque esté vacía", async () => {
    const ids = (await listado()).map((x) => x.id);
    expect(ids).not.toContain("ST-09");
  });

  // ---------------- HU-004 ----------------

  it("[HU-004] CA1 Ficha con avería", async () => {
    const res = await request(app).get("/api/estaciones/ST-08");
    expect(res.status).toBe(200);
    expect(res.body.bicisDisponibles).toBe(4);
    expect(res.body.patinetesDisponibles).toBe(2);
    expect(res.body.docksLibres).toBe(9);
    expect(res.body.vehiculos).toHaveLength(7);
    const b60 = res.body.vehiculos.find((v: { id: string }) => v.id === "B-060");
    expect(b60.estado).toBe("AVERIADO");
  });

  it("[HU-004] CA2 Forma de la respuesta", async () => {
    const res = await request(app).get("/api/estaciones/ST-01");
    expect(res.status).toBe(200);
    for (const k of ["id", "nombre", "capacidad", "bicisDisponibles", "patinetesDisponibles", "docksLibres", "semaforo", "vehiculos"]) {
      expect(res.body).toHaveProperty(k);
    }
    expect(res.body.id).toBe("ST-01");
    expect(res.body.capacidad).toBe(16);
    expect(res.body.vehiculos.length).toBeGreaterThan(0);
    for (const v of res.body.vehiculos) {
      for (const k of ["id", "tipo", "estado", "bateria", "reservable", "bateriaBaja"]) {
        expect(v).toHaveProperty(k);
      }
      expect(typeof v.reservable).toBe("boolean");
      expect(typeof v.bateriaBaja).toBe("boolean");
    }
  });

  it("[HU-004] CA3 Orden por id con bicis y patinetes mezclados", async () => {
    const res = await request(app).get("/api/estaciones/ST-01");
    expect(res.status).toBe(200);
    const ids = res.body.vehiculos.map((v: { id: string }) => v.id);
    expect(ids).toEqual([
      "B-001", "B-002", "B-003", "B-004", "B-005", "B-006", "B-007", "B-008", "B-009", "B-010",
      "P-001", "P-002", "P-003", "P-004",
    ]);
  });

  it("[HU-004] CA4 Estación inactiva", async () => {
    const res = await request(app).get("/api/estaciones/ST-09");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("ESTACION_NO_ENCONTRADA");
    expect(typeof res.body.message).toBe("string");
  });

  it("[HU-004] CA5 Estación inexistente", async () => {
    const res = await request(app).get("/api/estaciones/ST-99");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("ESTACION_NO_ENCONTRADA");
    expect(typeof res.body.message).toBe("string");
  });

  it("[HU-004] CA1 [borde] la ficha excluye vehículos EN_USO y ya sin estación", async () => {
    db.prepare("UPDATE vehiculos SET estado = 'EN_USO', estacion_id = NULL WHERE id = 'B-001'").run();
    const res = await request(app).get("/api/estaciones/ST-01");
    expect(res.status).toBe(200);
    expect(res.body.vehiculos).toHaveLength(13);
    expect(res.body.vehiculos.map((v: { id: string }) => v.id)).not.toContain("B-001");
    expect(res.body.docksLibres).toBe(3);
  });

  it("[HU-004] CA4 [borde] estación activa que pasa a inactiva devuelve 404", async () => {
    db.prepare("UPDATE estaciones SET activa = 0 WHERE id = 'ST-01'").run();
    const res = await request(app).get("/api/estaciones/ST-01");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("ESTACION_NO_ENCONTRADA");
  });
});
