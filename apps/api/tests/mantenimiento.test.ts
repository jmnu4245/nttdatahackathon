import { describe, it, expect, beforeEach } from "vitest";
import {
  at,
  crearEntorno,
  reservar,
  desbloquear,
  mantenimiento,
  iniciarPrestamo,
  iniciarReserva,
  vehiculo,
  filaReserva,
  type Entorno,
} from "./helpers/e2";

describe("HU-203 Mantenimiento: caducidad de reservas con reloj inyectable", () => {
  let env: Entorno;
  let rid: string;

  beforeEach(async () => {
    env = crearEntorno(at(9, 10));
    rid = (await iniciarReserva(env, "P-002", "u1")).id; // expira 09:20
  });

  it("[HU-203] CA1 Caducidad tras 10 minutos", async () => {
    env.clock.set(at(9, 21));
    const res = await mantenimiento(env.app);
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(1);
    expect(filaReserva(env.db, rid).estado).toBe("CADUCADA");
    expect(vehiculo(env.db, "P-002").estado).toBe("DISPONIBLE");
  });

  it("[HU-203] CA2 Aún no caduca", async () => {
    env.clock.set(at(9, 19));
    const res = await mantenimiento(env.app);
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(0);
    expect(filaReserva(env.db, rid).estado).toBe("ACTIVA");
    expect(vehiculo(env.db, "P-002").estado).toBe("RESERVADO");
  });

  it("[HU-203] CA3 Frontera exacta", async () => {
    env.clock.set(at(9, 20));
    const res = await mantenimiento(env.app);
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(0);
    expect(filaReserva(env.db, rid).estado).toBe("ACTIVA");
  });

  it("[HU-203] CA4 Desbloquear tras la caducidad", async () => {
    env.clock.set(at(9, 21));
    await mantenimiento(env.app);
    env.clock.set(at(9, 22));
    const res = await desbloquear(env.app, "P-002", "u1");
    expect(res.status).toBe(409);
    expect(res.body.code).toBe("RESERVA_CADUCADA");
  });

  it("[HU-203] CA5 Otro usuario puede reservar tras la caducidad", async () => {
    env.clock.set(at(9, 21));
    await mantenimiento(env.app);
    expect((await reservar(env.app, "P-002", "u2")).status).toBe(201);
  });

  it("[HU-203] CA6 El usuario queda libre tras caducar", async () => {
    env.clock.set(at(9, 21));
    await mantenimiento(env.app);
    expect((await reservar(env.app, "B-002", "u1")).status).toBe(201);
  });

  it("[HU-203] CA6 [borde] reserva vencida sin mantenimiento tampoco bloquea al usuario", async () => {
    env.clock.set(at(9, 21));
    expect((await reservar(env.app, "B-002", "u1")).status).toBe(201);
  });

  it("[HU-203] CA7 Reserva consumida no caduca", async () => {
    env.clock.set(at(9, 15));
    expect((await desbloquear(env.app, "P-002", "u1")).status).toBe(201);
    env.clock.set(at(9, 30));
    const res = await mantenimiento(env.app);
    expect(res.status).toBe(200);
    expect(res.body.reservasCaducadas).toBe(0);
    expect(filaReserva(env.db, rid).estado).toBe("CONSUMIDA");
    expect(vehiculo(env.db, "P-002").estado).toBe("EN_USO");
  });

  it("[HU-203] CA8 Idempotencia", async () => {
    env.clock.set(at(9, 21));
    const a = await mantenimiento(env.app);
    expect(a.body).toEqual({ reservasCaducadas: 1, prestamosExcedidos: 0 });
    const b = await mantenimiento(env.app);
    expect(b.status).toBe(200);
    expect(b.body).toEqual({ reservasCaducadas: 0, prestamosExcedidos: 0 });
    expect(filaReserva(env.db, rid).estado).toBe("CADUCADA");
    expect(vehiculo(env.db, "P-002").estado).toBe("DISPONIBLE");
  });

  it("[HU-203] CA9 Varias reservas", async () => {
    const r2 = await iniciarReserva(env, "P-003", "u2"); // expira 09:20
    env.clock.set(at(9, 15));
    const r3 = await iniciarReserva(env, "B-002", "u3"); // expira 09:25
    env.clock.set(at(9, 21));
    const res = await mantenimiento(env.app);
    expect(res.body.reservasCaducadas).toBe(2);
    expect(filaReserva(env.db, rid).estado).toBe("CADUCADA");
    expect(filaReserva(env.db, r2.id).estado).toBe("CADUCADA");
    expect(filaReserva(env.db, r3.id).estado).toBe("ACTIVA");
    expect(vehiculo(env.db, "B-002").estado).toBe("RESERVADO");
  });

  it("[HU-203] CA10 Reloj inyectable", async () => {
    // con el reloj simulado a las 09:19 la reserva sigue vigente; con la hora real ya estaría vencida
    env.clock.set(at(9, 19));
    const res = await mantenimiento(env.app);
    expect(res.body.reservasCaducadas).toBe(0);
    expect(filaReserva(env.db, rid).estado).toBe("ACTIVA");
    env.clock.set(at(9, 21));
    expect((await mantenimiento(env.app)).body.reservasCaducadas).toBe(1);
  });

  it("[HU-203] CA10 [borde] el mantenimiento no exige rol y responde 200 sin datos que procesar", async () => {
    env.clock.set(at(9, 12));
    const res = await mantenimiento(env.app, "u1");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ reservasCaducadas: 0, prestamosExcedidos: 0 });
    await iniciarPrestamo(env, "B-001", "u2");
  });
});
