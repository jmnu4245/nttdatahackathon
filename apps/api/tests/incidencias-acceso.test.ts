import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import { at, crearEntorno, desbloquear, nFilas, reservar, vehiculo, type Entorno } from "./helpers/e2";

describe("HU-403 Efecto de la incidencia sobre el estado del vehículo (acceso)", () => {
  let env: Entorno;

  beforeEach(() => {
    // 09:10 Madrid: dentro de 07:00-22:00, no hay FUERA_DE_SERVICIO.
    env = crearEntorno(at(9, 10));
  });

  const averiar = async (vid: string, tipo = "PINCHAZO", uid = "u1") => {
    const r = await request(env.app)
      .post(`/api/vehiculos/${vid}/incidencias`)
      .set("X-User-Id", uid)
      .send({ tipo, descripcion: "Rueda delantera pinchada" });
    expect(r.status).toBe(201);
  };

  const ids = (body: unknown): string[] => (body as Array<{ id: string }>).map((v) => v.id);

  it("[HU-403] CA5 Averiado no se puede reservar", async () => {
    await averiar("B-003");
    expect(vehiculo(env.db, "B-003").estado).toBe("AVERIADO");
    const res = await reservar(env.app, "B-003", "u1");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-403] CA5 [borde] el rechazo no crea reserva y vale para otro usuario", async () => {
    await averiar("B-003");
    const res = await reservar(env.app, "B-003", "u2");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("VEHICULO_NO_DISPONIBLE");
    expect(nFilas(env.db, "reservas")).toBe(0);
    expect(vehiculo(env.db, "B-003").estado).toBe("AVERIADO");
  });

  it("[HU-403] CA5 [borde] vehículo semilla B-060 AVERIADO tampoco se reserva", async () => {
    const res = await reservar(env.app, "B-060", "u1");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-403] CA6 Averiado no se puede desbloquear", async () => {
    await averiar("B-003");
    const res = await desbloquear(env.app, "B-003", "u1");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("VEHICULO_NO_DISPONIBLE");
    expect(nFilas(env.db, "prestamos")).toBe(0);
  });

  it("[HU-403] CA6 [borde] B-060 AVERIADO semilla no crea préstamo", async () => {
    const res = await desbloquear(env.app, "B-060", "u1");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("VEHICULO_NO_DISPONIBLE");
    expect(nFilas(env.db, "prestamos")).toBe(0);
  });

  it("[HU-403] CA7 Averiado desaparece de los disponibles", async () => {
    await averiar("B-003");
    const res = await request(env.app).get("/api/vehiculos?soloDisponibles=true").set("X-User-Id", "u1");
    expect(res.status).toBe(200);
    expect(ids(res.body)).not.toContain("B-003");
  });

  it("[HU-403] CA7 [borde] los demás disponibles siguen apareciendo y B-060 no", async () => {
    await averiar("B-003");
    const res = await request(env.app).get("/api/vehiculos?soloDisponibles=true").set("X-User-Id", "u1");
    expect(res.status).toBe(200);
    const lista = ids(res.body);
    expect(lista).toContain("B-004");
    expect(lista).not.toContain("B-060");
  });
});
