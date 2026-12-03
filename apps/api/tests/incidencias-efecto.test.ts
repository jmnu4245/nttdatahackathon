import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import {
  at,
  crearEntorno,
  devolver,
  filaReserva,
  iniciarPrestamo,
  iniciarReserva,
  reservar,
  desbloquear,
  vehiculo,
  nFilas,
  type Entorno,
} from "./helpers/e2";

describe("HU-403 / HU-404 Efecto de la incidencia sobre vehículo, reserva y préstamo", () => {
  let env: Entorno;

  beforeEach(() => {
    env = crearEntorno(at(9, 10));
    const v = env.db.prepare(
      "INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', 'ST-01', 'DISPONIBLE', NULL)",
    );
    for (const id of ["B-006", "B-007", "B-008", "B-009", "B-020", "B-021"]) v.run(id);
    env.db
      .prepare(
        "INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en) VALUES ('INC-001', 'B-060', 'u2', 'FRENOS', 'GRAVE', 'Freno trasero sin respuesta', 'ABIERTA', '2026-11-29T09:00:00.000Z', NULL)",
      )
      .run();
  });

  const reportar = (vid: string, tipo: string, uid = "u1", descripcion = "Descripcion valida") =>
    request(env.app).post(`/api/vehiculos/${vid}/incidencias`).set("X-User-Id", uid).send({ tipo, descripcion });

  const sinCobro = (pid: string) =>
    (env.db.prepare("SELECT sin_cobro AS s FROM prestamos WHERE id = ?").get(pid) as { s: number }).s;

  const cobro = (pid: string) =>
    env.db
      .prepare("SELECT estado, importe_cent AS importe, recargo_cent AS recargo, excedido FROM prestamos WHERE id = ?")
      .get(pid) as { estado: string; importe: number; recargo: number; excedido: number };

  const estadoPrestamo = (pid: string) => cobro(pid).estado;

  describe("HU-403", () => {
    it("[HU-403] CA1 Grave pone el vehículo en AVERIADO", async () => {
      const res = await reportar("B-003", "PINCHAZO", "u1", "Rueda delantera pinchada");
      expect(res.status).toBe(201);
      const get = await request(env.app).get("/api/vehiculos").set("X-User-Id", "u1");
      expect(get.status).toBe(200);
      const b003 = (get.body as { id: string; estado: string; estacionId: string | null }[]).find(
        (v) => v.id === "B-003",
      );
      expect(b003?.estado).toBe("AVERIADO");
      expect(b003?.estacionId).toBe("ST-01");
      expect(vehiculo(env.db, "B-003")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-01" });
    });

    it("[HU-403] CA2 Leve no cambia el estado", async () => {
      const res = await reportar("B-004", "LUCES", "u1", "Luz trasera no enciende");
      expect(res.status).toBe(201);
      expect(vehiculo(env.db, "B-004")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-01" });
    });

    it("[HU-403] CA3 Leve sobre vehículo reservado", async () => {
      const r = await iniciarReserva(env, "B-020", "u2");
      const res = await reportar("B-020", "CADENA", "u1");
      expect(res.status).toBe(201);
      expect(vehiculo(env.db, "B-020").estado).toBe("RESERVADO");
      expect(filaReserva(env.db, r.id).estado).toBe("ACTIVA");
    });

    it("[HU-403] CA4 Grave sobre vehículo reservado anula la reserva", async () => {
      const r = await iniciarReserva(env, "B-021", "u2");
      const res = await reportar("B-021", "FRENOS", "u1");
      expect(res.status).toBe(201);
      expect(vehiculo(env.db, "B-021").estado).toBe("AVERIADO");
      expect(filaReserva(env.db, r.id).estado).toBe("CADUCADA");
      // u2 recupera su cupo de reserva activa
      const otra = await reservar(env.app, "B-007", "u2");
      expect(otra.status).toBe(201);
    });

    it("[HU-403] CA4 [borde] la reserva de otro vehículo del mismo usuario no se toca", async () => {
      const r1 = await iniciarReserva(env, "B-021", "u2");
      const res = await reportar("B-021", "FRENOS", "u1");
      expect(res.status).toBe(201);
      expect(filaReserva(env.db, r1.id).estado).toBe("CADUCADA");
      expect(vehiculo(env.db, "B-007").estado).toBe("DISPONIBLE");
    });

    it("[HU-403] CA8 Segunda grave sobre un vehículo ya averiado", async () => {
      const res = await reportar("B-060", "PINCHAZO", "u1");
      expect(res.status).toBe(201);
      expect(vehiculo(env.db, "B-060")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-01" });
    });

    it("[HU-403] CA9 Leve sobre vehículo averiado no lo cambia", async () => {
      const res = await reportar("B-060", "LUCES", "u1");
      expect(res.status).toBe(201);
      expect(vehiculo(env.db, "B-060")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-01" });
    });

    it("[HU-403] CA1 [borde] tras la grave el vehículo ya no se puede reservar ni desbloquear", async () => {
      await reportar("B-003", "PINCHAZO", "u1", "Rueda delantera pinchada");
      const r = await reservar(env.app, "B-003", "u1");
      expect(r.status).toBe(409);
      expect(r.body.code).toBe("VEHICULO_NO_DISPONIBLE");
      const d = await desbloquear(env.app, "B-003", "u1");
      expect(d.status).toBe(409);
      expect(d.body.code).toBe("VEHICULO_NO_DISPONIBLE");
      expect(nFilas(env.db, "prestamos")).toBe(0);
    });
  });

  describe("HU-404", () => {
    it("[HU-404] CA1 Grave del titular con viaje en curso no se cobra", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      const res = await reportar("B-006", "FRENOS", "u1");
      expect(res.status).toBe(201);
      expect(estadoPrestamo(p.id)).toBe("EN_CURSO");
      expect(vehiculo(env.db, "B-006").estado).toBe("EN_USO");
      expect(sinCobro(p.id)).toBe(1);
    });

    it("[HU-404] CA1 [borde] leve del titular no marca sin_cobro", async () => {
      const p = await iniciarPrestamo(env, "B-007", "u1");
      const res = await reportar("B-007", "LUCES", "u1");
      expect(res.status).toBe(201);
      expect(vehiculo(env.db, "B-007").estado).toBe("EN_USO");
      expect(sinCobro(p.id)).toBe(0);
    });

    it("[HU-404] CA5 Grave de otro usuario sobre un vehículo en uso", async () => {
      const p = await iniciarPrestamo(env, "B-008", "u1");
      const res = await reportar("B-008", "PINCHAZO", "u2");
      expect(res.status).toBe(201);
      expect(estadoPrestamo(p.id)).toBe("EN_CURSO");
      expect(vehiculo(env.db, "B-008").estado).toBe("EN_USO");
      expect(sinCobro(p.id)).toBe(0);
    });

    it("[HU-404] CA6 Grave del titular tras finalizar el viaje", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      env.clock.set(new Date(at(9, 10).getTime() + 90 * 60_000));
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      const antes = cobro(p.id);
      expect(antes.estado).toBe("FINALIZADO");
      expect(antes.importe).toBeGreaterThan(0);
      const res = await reportar("B-006", "FRENOS", "u1");
      expect(res.status).toBe(201);
      expect(cobro(p.id)).toEqual(antes);
      expect(sinCobro(p.id)).toBe(0);
      expect(vehiculo(env.db, "B-006")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-05" });
    });
  });
});
