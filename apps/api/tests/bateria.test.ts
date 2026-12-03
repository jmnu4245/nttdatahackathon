import { describe, it, expect, beforeEach } from "vitest";
import { at, crearEntorno, devolver, iniciarPrestamo, reservar, vehiculo, type Entorno } from "./helpers/e2";

describe("HU-205 Consumo de batería del patinete al devolver", () => {
  let env: Entorno;
  beforeEach(() => {
    env = crearEntorno(at(9, 10));
  });

  /** Desbloquea `vid` a las 09:10 y lo devuelve `ms` después; devuelve la batería final. */
  const viaje = async (vid: string, ms: number, bateriaEnCurso?: number) => {
    const p = await iniciarPrestamo(env, vid);
    // R5 exige >= 20 % para desbloquear: se baja la batería con el préstamo ya en curso.
    if (bateriaEnCurso !== undefined) {
      env.db.prepare("UPDATE vehiculos SET bateria = ? WHERE id = ?").run(bateriaEnCurso, vid);
    }
    env.clock.set(new Date(at(9, 10).getTime() + ms));
    const res = await devolver(env.app, p.id, "ST-05");
    expect(res.status).toBe(200);
    return vehiculo(env.db, vid).bateria;
  };

  it("[HU-205] CA1 Descuento estándar", async () => {
    expect(await viaje("P-017", 10 * 60_000)).toBe(17);
  });

  it("[HU-205] CA2 Por debajo de 3 minutos no baja", async () => {
    env.db.prepare("UPDATE vehiculos SET bateria = 50 WHERE id = 'P-002'").run();
    expect(await viaje("P-002", 2 * 60_000)).toBe(50);
  });

  it("[HU-205] CA3 Frontera exacta de 3 minutos", async () => {
    expect(await viaje("P-017", 3 * 60_000)).toBe(19);
  });

  it("[HU-205] CA4 Frontera 5 minutos", async () => {
    expect(await viaje("P-017", 5 * 60_000)).toBe(19);
  });

  it("[HU-205] CA5 Mínimo 0", async () => {
    env.db.prepare("UPDATE vehiculos SET bateria = 80 WHERE id = 'P-020'").run();
    expect(await viaje("P-020", 60 * 60_000, 5)).toBe(0);
  });

  it("[HU-205] CA6 Usa los minutos redondeados hacia arriba", async () => {
    expect(await viaje("P-017", 2 * 60_000 + 10_000)).toBe(19);
  });

  it("[HU-205] CA7 La bici no cambia", async () => {
    expect(await viaje("B-001", 30 * 60_000)).toBeNull();
  });

  it("[HU-205] CA8 Patinete con batería 0 tras devolver no es reservable", async () => {
    env.db.prepare("UPDATE vehiculos SET bateria = 80 WHERE id = 'P-020'").run();
    expect(await viaje("P-020", 60 * 60_000, 5)).toBe(0);
    const res = await reservar(env.app, "P-020", "u1");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("BATERIA_INSUFICIENTE");
  });

  it("[HU-205] CA2 [borde] 2 min 59 s se redondea a 3 min y baja 1 punto", async () => {
    expect(await viaje("P-017", 2 * 60_000 + 59_000)).toBe(19);
  });
});
