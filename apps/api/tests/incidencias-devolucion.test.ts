import { describe, it, expect, beforeEach } from "vitest";
import request from "supertest";
import {
  at,
  crearEntorno,
  devolver,
  iniciarPrestamo,
  llenarEstacion,
  mantenimiento,
  vehiculo,
  type Entorno,
} from "./helpers/e2";

describe("HU-404 / HU-407 Devolución con incidencias GRAVE sin resolver", () => {
  let env: Entorno;

  beforeEach(() => {
    env = crearEntorno(at(9, 10));
    const v = env.db.prepare(
      "INSERT INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, 'BICI', 'ST-01', 'DISPONIBLE', NULL)",
    );
    for (const id of ["B-006", "B-007", "B-008", "B-009"]) v.run(id);
  });

  const reportar = (vid: string, tipo: string, uid = "u1") =>
    request(env.app)
      .post(`/api/vehiculos/${vid}/incidencias`)
      .set("X-User-Id", uid)
      .send({ tipo, descripcion: "Descripcion valida" });

  const avanzar = (min: number) => env.clock.set(new Date(env.clock.now().getTime() + min * 60_000));

  const prestamo = (pid: string) =>
    env.db
      .prepare(
        "SELECT estado, importe_cent AS importe, recargo_cent AS recargo, excedido, sin_cobro AS sinCobro FROM prestamos WHERE id = ?",
      )
      .get(pid) as { estado: string; importe: number; recargo: number; excedido: number; sinCobro: number };

  describe("HU-404", () => {
    it("[HU-404] CA2 Devolución tras la grave del titular", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      expect((await reportar("B-006", "FRENOS")).status).toBe(201);
      avanzar(12);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      expect(prestamo(p.id)).toMatchObject({ estado: "FINALIZADO", importe: 0, recargo: 0 });
      expect(vehiculo(env.db, "B-006")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-05" });
    });

    it("[HU-404] CA3 Sin cobro aunque el viaje exceda el tiempo incluido", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      await reportar("B-006", "FRENOS");
      avanzar(90);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      expect(prestamo(p.id)).toMatchObject({ importe: 0, recargo: 0 });
    });

    it("[HU-404] CA3 [borde] más de 4 h tampoco genera recargo ni exceso", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      await reportar("B-006", "FRENOS");
      avanzar(260);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      expect(prestamo(p.id)).toMatchObject({ importe: 0, recargo: 0, excedido: 0 });
    });

    it("[HU-404] CA4 Leve del titular sí se cobra", async () => {
      const p = await iniciarPrestamo(env, "B-007", "u1");
      expect((await reportar("B-007", "LUCES")).status).toBe(201);
      avanzar(90);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      // bici sin bono: 30 min gratis + 60 min extra = 4 bloques x 50 c
      expect(prestamo(p.id)).toMatchObject({ estado: "FINALIZADO", importe: 200, recargo: 0 });
      expect(vehiculo(env.db, "B-007")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-05" });
    });

    it("[HU-404] CA5 Grave de otro usuario sobre un vehículo en uso", async () => {
      const p = await iniciarPrestamo(env, "B-008", "u1");
      expect((await reportar("B-008", "PINCHAZO", "u2")).status).toBe(201);
      expect(prestamo(p.id).estado).toBe("EN_CURSO");
      avanzar(90);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      expect(prestamo(p.id)).toMatchObject({ estado: "FINALIZADO", importe: 200, recargo: 0 });
      expect(vehiculo(env.db, "B-008")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-05" });
    });

    it("[HU-404] CA7 El no cobro no consume bono ni cuenta como exceso", async () => {
      const bono = await request(env.app)
        .post("/api/usuarios/u2/bonos")
        .set("X-User-Id", "u2")
        .send({ tipo: "PLUS", desde: "2026-12-01" });
      expect(bono.status).toBe(201);
      const p = await iniciarPrestamo(env, "B-009", "u2");
      expect((await reportar("B-009", "PINCHAZO", "u2")).status).toBe(201);
      avanzar(90);
      const dev = await devolver(env.app, p.id, "ST-05", "u2");
      expect(dev.status).toBe(200);
      expect(prestamo(p.id)).toMatchObject({ importe: 0, recargo: 0, excedido: 0 });
      const cuenta = await request(env.app).get("/api/usuarios/u2/cuenta").set("X-User-Id", "u2");
      expect(cuenta.status).toBe(200);
      expect(cuenta.body.bono).not.toBeNull();
    });

    it("[HU-404] CA7 [borde] el mantenimiento no marca excedido un viaje sin cobro", async () => {
      const p = await iniciarPrestamo(env, "B-009", "u2");
      await reportar("B-009", "PINCHAZO", "u2");
      avanzar(300);
      const m = await mantenimiento(env.app, "u5");
      expect(m.status).toBe(200);
      expect(prestamo(p.id)).toMatchObject({ estado: "EN_CURSO", excedido: 0 });
    });

    it("[HU-404] CA8 Devolución con estación completa", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      await reportar("B-006", "FRENOS");
      llenarEstacion(env.db, "ST-07", 12);
      avanzar(12);
      const dev = await devolver(env.app, p.id, "ST-07", "u1");
      expect(dev.status).toBe(409);
      expect(dev.body.code).toBe("ESTACION_LLENA");
      expect(vehiculo(env.db, "B-006").estado).toBe("EN_USO");
      expect(prestamo(p.id).estado).toBe("EN_CURSO");
    });

    it("[HU-404] CA8 Devolución con estación inactiva", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      await reportar("B-006", "FRENOS");
      avanzar(12);
      const dev = await devolver(env.app, p.id, "ST-09", "u1");
      expect(dev.status).toBe(409);
      expect(dev.body.code).toBe("ESTACION_NO_OPERATIVA");
      expect(vehiculo(env.db, "B-006").estado).toBe("EN_USO");
      expect(prestamo(p.id).estado).toBe("EN_CURSO");
    });
  });

  describe("HU-407", () => {
    it("[HU-407] CA12 Vehículo que no está AVERIADO no se modifica", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      const inc = await reportar("B-006", "FRENOS");
      expect(inc.status).toBe(201);
      // grave del titular en EN_REPARACION: sigue sin resolver al devolver
      env.db.prepare("UPDATE incidencias SET estado = 'EN_REPARACION' WHERE id = ?").run(inc.body.id);
      expect(vehiculo(env.db, "B-006").estado).toBe("EN_USO");
      avanzar(12);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      expect(vehiculo(env.db, "B-006")).toMatchObject({ estado: "AVERIADO", estacionId: "ST-05" });
    });

    it("[HU-407] CA12 [borde] grave resuelta antes de devolver: queda DISPONIBLE", async () => {
      const p = await iniciarPrestamo(env, "B-006", "u1");
      const inc = await reportar("B-006", "FRENOS");
      env.db
        .prepare("UPDATE incidencias SET estado = 'RESUELTA', resuelta_en = ? WHERE id = ?")
        .run(env.clock.now().toISOString(), inc.body.id);
      expect(vehiculo(env.db, "B-006").estado).toBe("EN_USO");
      avanzar(12);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      expect(vehiculo(env.db, "B-006")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-05" });
    });

    it("[HU-407] CA12 [borde] solo una leve pendiente: queda DISPONIBLE", async () => {
      const p = await iniciarPrestamo(env, "B-007", "u1");
      await reportar("B-007", "LUCES");
      avanzar(12);
      const dev = await devolver(env.app, p.id, "ST-05", "u1");
      expect(dev.status).toBe(200);
      expect(vehiculo(env.db, "B-007")).toMatchObject({ estado: "DISPONIBLE", estacionId: "ST-05" });
    });
  });
});
