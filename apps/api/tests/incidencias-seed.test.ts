import { describe, it, expect, beforeEach } from "vitest";
import type { Database } from "better-sqlite3";
import { openDb } from "../src/db/index";
import { seedDatabase } from "../src/db/seed";
import { diaMadrid } from "../src/clock";

type Inc = {
  id: string;
  vehiculo_id: string;
  usuario_id: string;
  tipo: string;
  gravedad: string;
  descripcion: string;
  estado: string;
  creada_en: string;
  resuelta_en: string | null;
};

describe("HU-400 Dato semilla de incidencia (B-060)", () => {
  let db: Database;
  const incidencias = () => db.prepare("SELECT * FROM incidencias ORDER BY id").all() as Inc[];

  beforeEach(() => {
    db = openDb(":memory:");
    seedDatabase(db);
  });

  it("[HU-400] CA1 Carga de la incidencia semilla", () => {
    const inc = incidencias();
    expect(inc).toHaveLength(1);
    expect(inc[0]).toMatchObject({
      vehiculo_id: "B-060",
      usuario_id: "u2",
      tipo: "FRENOS",
      gravedad: "GRAVE",
      estado: "ABIERTA",
      descripcion: "Freno trasero sin respuesta",
      resuelta_en: null,
    });
    expect(diaMadrid(new Date(inc[0].creada_en))).toBe("2026-11-29");
  });

  it("[HU-400] CA1 [borde] id INC-001 y creada_en fijada en ISO UTC", () => {
    const inc = incidencias()[0];
    expect(inc.id).toBe("INC-001");
    expect(inc.creada_en).toBe("2026-11-29T09:00:00.000Z");
  });

  it("[HU-400] CA2 Coherencia con la flota semilla", () => {
    const v = db.prepare("SELECT estado, estacion_id FROM vehiculos WHERE id = 'B-060'").get() as {
      estado: string;
      estacion_id: string;
    };
    expect(v).toEqual({ estado: "AVERIADO", estacion_id: "ST-08" });
    const graves = db
      .prepare("SELECT COUNT(*) AS n FROM incidencias WHERE vehiculo_id = 'B-060' AND gravedad = 'GRAVE' AND estado != 'RESUELTA'")
      .get() as { n: number };
    expect(graves.n).toBe(1);
    expect(db.prepare("SELECT COUNT(*) AS n FROM incidencias WHERE id != 'INC-001'").get()).toEqual({ n: 0 });
  });

  it("[HU-400] CA3 Idempotencia", () => {
    seedDatabase(db);
    expect(incidencias()).toHaveLength(1);
    expect(incidencias()[0].estado).toBe("ABIERTA");
  });

  it("[HU-400] CA4 Seed no pisa el estado atendido", () => {
    db.prepare("UPDATE incidencias SET estado = 'EN_REPARACION' WHERE id = 'INC-001'").run();
    seedDatabase(db);
    const inc = incidencias();
    expect(inc).toHaveLength(1);
    expect(inc[0].estado).toBe("EN_REPARACION");
  });

  it("[HU-400] CA4 [borde] una incidencia RESUELTA tampoco se reabre", () => {
    db.prepare("UPDATE incidencias SET estado = 'RESUELTA', resuelta_en = '2026-11-30T09:00:00.000Z' WHERE id = 'INC-001'").run();
    seedDatabase(db);
    const inc = incidencias();
    expect(inc).toHaveLength(1);
    expect(inc[0].estado).toBe("RESUELTA");
    expect(inc[0].resuelta_en).toBe("2026-11-30T09:00:00.000Z");
  });
});
