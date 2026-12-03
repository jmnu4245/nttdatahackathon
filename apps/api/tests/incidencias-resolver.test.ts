import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { at, crearEntorno, devolver, iniciarPrestamo, vehiculo, type Entorno } from "./helpers/e2";

describe("HU-407 Resolver incidencia: rehabilitar vehículo y recargar batería", () => {
  let env: Entorno;

  const inc = (
    id: string,
    vehiculoId: string,
    tipo: string,
    estado: string,
    usuarioId = "u2",
  ) => {
    const gravedad = tipo === "FRENOS" || tipo === "PINCHAZO" ? "GRAVE" : "LEVE";
    env.db
      .prepare(
        "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES (?, ?, ?, ?, ?, 'Descripcion valida', ?, '2026-11-29T09:00:00.000Z', NULL)",
      )
      .run(id, vehiculoId, usuarioId, tipo, gravedad, estado);
  };

  const patch = (id: string, estado: string, uid = "u4") =>
    request(env.app).patch(`/api/incidencias/${id}`).set("X-User-Id", uid).send({ estado });

  const resolver = async (id: string) => {
    const r = await patch(id, "RESUELTA");
    expect(r.status).toBe(200);
  };

  const estadoInc = (id: string) =>
    (env.db.prepare("SELECT estado FROM incidencias WHERE id = ?").get(id) as { estado: string }).estado;

  beforeEach(() => {
    env = crearEntorno(at(9, 10));
    env.db.prepare("INSERT INTO estaciones (id, nombre, capacidad, activa) VALUES ('ST-08', 'Estación 08', 12, 1)").run();
    env.db.prepare("UPDATE vehiculos SET estacion_id = 'ST-08' WHERE id = 'B-060'").run();
    const v = env.db.prepare("INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, 'ST-01', ?, ?)");
    v.run("P-005", "PATINETE", "AVERIADO", 92);
    v.run("P-019", "PATINETE", "DISPONIBLE", 10);
    v.run("B-006", "BICI", "DISPONIBLE", null);
  });

  it("[HU-407] CA1 Resolver la última grave rehabilita el vehículo", async () => {
    inc("INC-001", "B-060", "FRENOS", "ABIERTA");
    expect((await patch("INC-001", "EN_REPARACION")).status).toBe(200);
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
    await resolver("INC-001");
    expect(vehiculo(env.db, "B-060")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-08" });
  });

  it("[HU-407] CA2 Con otra grave sin resolver sigue averiado", async () => {
    inc("INC-001", "B-060", "FRENOS", "EN_REPARACION");
    inc("INC-002", "B-060", "PINCHAZO", "EN_REPARACION", "u1");
    await resolver("INC-001");
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
    await resolver("INC-002");
    expect(vehiculo(env.db, "B-060")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-08" });
  });

  it("[HU-407] CA3 Una grave en EN_REPARACION cuenta como sin resolver", async () => {
    inc("INC-001", "B-060", "FRENOS", "EN_REPARACION");
    inc("INC-002", "B-060", "PINCHAZO", "EN_REPARACION", "u1");
    await resolver("INC-001");
    expect(estadoInc("INC-001")).toBe("RESUELTA");
    expect(estadoInc("INC-002")).toBe("EN_REPARACION");
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
  });

  it("[HU-407] CA3 [borde] una grave ABIERTA de otro usuario también cuenta como sin resolver", async () => {
    inc("INC-001", "B-060", "FRENOS", "EN_REPARACION", "u2");
    inc("INC-002", "B-060", "PINCHAZO", "ABIERTA", "u3");
    await resolver("INC-001");
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
  });

  it("[HU-407] CA4 Resolver leve con grave pendiente", async () => {
    inc("INC-001", "B-060", "FRENOS", "ABIERTA");
    inc("INC-002", "B-060", "LUCES", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
  });

  it("[HU-407] CA5 Resolver leve en vehículo disponible", async () => {
    inc("INC-002", "B-004", "LUCES", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "B-004")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-01" });
  });

  it("[HU-407] CA6 Leve pendiente no impide rehabilitar", async () => {
    inc("INC-001", "B-060", "FRENOS", "EN_REPARACION");
    inc("INC-002", "B-060", "LUCES", "ABIERTA", "u1");
    await resolver("INC-001");
    expect(vehiculo(env.db, "B-060")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-08" });
    expect(estadoInc("INC-002")).toBe("ABIERTA");
  });

  it("[HU-407] CA7 Batería a 100 % al resolver BATERIA", async () => {
    inc("INC-002", "P-017", "BATERIA", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "P-017")).toMatchObject({ bateria: 100, estado: "DISPONIBLE", estacionId: "ST-02" });
  });

  it("[HU-407] CA7 [borde] BATERIA sobre patinete AVERIADO con otra grave pendiente recarga pero sigue averiado", async () => {
    inc("INC-001", "P-005", "FRENOS", "ABIERTA");
    inc("INC-002", "P-005", "BATERIA", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "P-005")).toMatchObject({ bateria: 100, estado: "AVERIADO" });
  });

  it("[HU-407] CA7 [borde] BATERIA con batería ya al 100 % es válida", async () => {
    env.db.prepare("UPDATE vehiculos SET bateria = 100 WHERE id = 'P-017'").run();
    inc("INC-002", "P-017", "BATERIA", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "P-017")).toMatchObject({ bateria: 100, estado: "DISPONIBLE" });
  });

  it("[HU-407] CA8 Batería no cambia antes de resolver", async () => {
    inc("INC-002", "P-017", "BATERIA", "ABIERTA", "u1");
    expect((await patch("INC-002", "EN_REPARACION")).status).toBe(200);
    expect(vehiculo(env.db, "P-017")).toMatchObject({ bateria: 20, estado: "DISPONIBLE" });
  });

  it("[HU-407] CA9 Resolver otro tipo no toca la batería", async () => {
    inc("INC-002", "P-019", "LUCES", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "P-019")).toMatchObject({ bateria: 10, estado: "DISPONIBLE" });
  });

  it("[HU-407] CA10 Patinete averiado por grave con batería baja", async () => {
    inc("INC-001", "P-005", "PINCHAZO", "EN_REPARACION");
    await resolver("INC-001");
    expect(vehiculo(env.db, "P-005")).toMatchObject({ estado: "DISPONIBLE", bateria: 92, estacionId: "ST-01" });
  });

  it("[HU-407] CA11 Vehículo rehabilitado vuelve a ser reservable", async () => {
    inc("INC-001", "B-060", "FRENOS", "EN_REPARACION");
    await resolver("INC-001");
    const res = await request(env.app).get("/api/vehiculos?soloDisponibles=true").set("X-User-Id", "u1");
    expect(res.status).toBe(200);
    const b = (res.body as { id: string; estacionId: string | null }[]).find((x) => x.id === "B-060");
    expect(b?.estacionId).toBe("ST-08");
  });

  it("[HU-407] CA11 [borde] tras rehabilitar se puede reservar", async () => {
    inc("INC-001", "B-060", "FRENOS", "EN_REPARACION");
    await resolver("INC-001");
    const res = await request(env.app).post("/api/vehiculos/B-060/reservar").set("X-User-Id", "u1");
    expect(res.status).toBe(201);
  });

  it("[HU-407] CA12 Vehículo que no está AVERIADO no se modifica", async () => {
    const p = await iniciarPrestamo(env, "B-006", "u1");
    inc("INC-002", "B-006", "FRENOS", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "B-006")).toMatchObject({ estado: "EN_USO" });
    const dev = await devolver(env.app, p.id, "ST-05", "u1");
    expect(dev.status).toBe(200);
    expect(vehiculo(env.db, "B-006")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-05" });
  });

  it("[HU-407] CA12 [borde] al devolver con otra grave sin resolver queda AVERIADO", async () => {
    const p = await iniciarPrestamo(env, "B-006", "u1");
    inc("INC-002", "B-006", "FRENOS", "EN_REPARACION", "u1");
    inc("INC-003", "B-006", "PINCHAZO", "ABIERTA", "u2");
    await resolver("INC-002");
    expect(vehiculo(env.db, "B-006").estado).toBe("EN_USO");
    const dev = await devolver(env.app, p.id, "ST-05", "u1");
    expect(dev.status).toBe(200);
    expect(vehiculo(env.db, "B-006")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-05" });
  });

  it("[HU-407] CA12 [borde] resolver BATERIA no toca el estado de un vehículo RESERVADO", async () => {
    env.db.prepare("UPDATE vehiculos SET estado = 'RESERVADO' WHERE id = 'P-017'").run();
    inc("INC-002", "P-017", "BATERIA", "EN_REPARACION", "u1");
    await resolver("INC-002");
    expect(vehiculo(env.db, "P-017")).toMatchObject({ estado: "RESERVADO", bateria: 100 });
  });

  it("[HU-407] CA1 [borde] EN_REPARACION no rehabilita ni recarga", async () => {
    inc("INC-001", "P-005", "PINCHAZO", "ABIERTA");
    expect((await patch("INC-001", "EN_REPARACION")).status).toBe(200);
    expect(vehiculo(env.db, "P-005")).toMatchObject({ estado: "AVERIADO", bateria: 92 });
  });

  it("[HU-407] CA1 [borde] una transición inválida no rehabilita el vehículo", async () => {
    inc("INC-001", "B-060", "FRENOS", "ABIERTA");
    const r = await patch("INC-001", "RESUELTA");
    expect(r.status).toBe(409);
    expect(r.body.code).toBe("TRANSICION_INVALIDA");
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
  });
});

describe("HU-406 Ciclo de vida de la incidencia (efecto sobre el vehículo)", () => {
  let env: Entorno;

  beforeEach(() => {
    env = crearEntorno(at(9, 10));
    env.db
      .prepare(
        "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES ('INC-010', 'B-004', 'u1', 'LUCES', 'LEVE', 'Luz trasera no enciende', 'ABIERTA', '2026-12-01T08:00:00.000Z', NULL)",
      )
      .run();
  });

  it("[HU-406] CA9 Tomar una leve no cambia el vehículo", async () => {
    const res = await request(env.app).patch("/api/incidencias/INC-010").set("X-User-Id", "u4").send({ estado: "EN_REPARACION" });
    expect(res.status).toBe(200);
    expect(res.body.estado).toBe("EN_REPARACION");
    expect(vehiculo(env.db, "B-004")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-01" });
  });
});
