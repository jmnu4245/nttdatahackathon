import { describe, it, expect, beforeEach } from "vitest";
import {
  at,
  crearEntorno,
  reservar,
  desbloquear,
  iniciarPrestamo,
  iniciarReserva,
  vehiculo,
  nFilas,
  filaReserva,
  bloquear,
  post,
  type Entorno,
} from "./helpers/e2";

describe("HU-200 Reservar un vehículo durante 10 minutos", () => {
  let env: Entorno;
  beforeEach(() => {
    env = crearEntorno();
  });

  const conflicto = (res: { status: number; body: { code: string } }, code: string) => {
    expect(res.status).toBe(409);
    expect(res.body.code).toBe(code);
  };

  it("[HU-200] CA1 Reserva feliz", async () => {
    const res = await reservar(env.app, "P-002");
    expect(res.status).toBe(201);
    expect(res.body.vehiculoId).toBe("P-002");
    expect(res.body.usuarioId).toBe("u1");
    expect(res.body.estado).toBe("ACTIVA");
    expect(res.body.creadaEn).toBe(at(9, 10).toISOString());
    expect(res.body.expiraEn).toBe(at(9, 20).toISOString());
    const fila = filaReserva(env.db, res.body.id);
    expect(fila.estado).toBe("ACTIVA");
    expect(fila.expiraEn).toBe(at(9, 20).toISOString());
    expect(vehiculo(env.db, "P-002").estado).toBe("RESERVADO");
  });

  it("[HU-200] CA2 Reserva de una bici", async () => {
    const res = await reservar(env.app, "B-002");
    expect(res.status).toBe(201);
    expect(vehiculo(env.db, "B-002").estado).toBe("RESERVADO");
  });

  it("[HU-200] CA3 Fuera de horario (después de cierre)", async () => {
    env.clock.set(at(22, 5));
    conflicto(await reservar(env.app, "B-003"), "FUERA_DE_SERVICIO");
    expect(vehiculo(env.db, "B-003").estado).toBe("DISPONIBLE");
  });

  it("[HU-200] CA4 Fuera de horario (antes de apertura)", async () => {
    env.clock.set(at(6, 59));
    conflicto(await reservar(env.app, "B-003"), "FUERA_DE_SERVICIO");
  });

  it("[HU-200] CA5 Frontera de apertura", async () => {
    env.clock.set(at(7, 0));
    expect((await reservar(env.app, "B-003")).status).toBe(201);
  });

  it("[HU-200] CA6 Dentro de horario justo antes del cierre", async () => {
    env.clock.set(at(21, 59));
    expect((await reservar(env.app, "B-003")).status).toBe(201);
  });

  it("[HU-200] CA7 Horario en cualquier día de la semana", async () => {
    env.clock.set(at(10, 0, 0, "2026-12-06"));
    expect((await reservar(env.app, "B-003")).status).toBe(201);
  });

  it("[HU-200] CA8 Vehículo averiado", async () => {
    conflicto(await reservar(env.app, "B-060", "u2"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-200] CA9 Vehículo ya reservado por otro usuario", async () => {
    await iniciarReserva(env, "P-003", "u1");
    conflicto(await reservar(env.app, "P-003", "u2"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-200] CA10 Vehículo ya reservado por el mismo usuario", async () => {
    await iniciarReserva(env, "P-003", "u1");
    conflicto(await reservar(env.app, "P-003", "u1"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-200] CA11 Vehículo en uso", async () => {
    await iniciarPrestamo(env, "B-001", "u2");
    conflicto(await reservar(env.app, "B-001", "u1"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-200] CA12 Vehículo inexistente", async () => {
    const res = await reservar(env.app, "B-999");
    expect(res.status).toBe(404);
    expect(res.body.code).toBe("VEHICULO_NO_ENCONTRADO");
  });

  it("[HU-200] CA13 Usuario bloqueado", async () => {
    bloquear(env.db, "u3", at(23, 0, 0, "2026-12-10"));
    conflicto(await reservar(env.app, "B-004", "u3"), "USUARIO_BLOQUEADO");
  });

  it("[HU-200] CA13 [borde] bloqueo que vence en este mismo instante no bloquea", async () => {
    bloquear(env.db, "u3", at(9, 10));
    expect((await reservar(env.app, "B-004", "u3")).status).toBe(201);
  });

  it("[HU-200] CA20 Usuario inexistente", async () => {
    const res = await reservar(env.app, "B-002", "u99");
    expect(res.status).toBe(422);
    expect(res.body.code).toBe("USUARIO_NO_ENCONTRADO");
  });

  it("[HU-200] CA14 Ya tiene un préstamo en curso", async () => {
    await iniciarPrestamo(env, "B-001", "u1");
    conflicto(await reservar(env.app, "B-002", "u1"), "PRESTAMO_ACTIVO");
  });

  it("[HU-200] CA15 Ya tiene una reserva activa", async () => {
    await iniciarReserva(env, "P-002", "u1");
    conflicto(await reservar(env.app, "B-002", "u1"), "PRESTAMO_ACTIVO");
  });

  it("[HU-200] CA16 Batería insuficiente", async () => {
    conflicto(await reservar(env.app, "P-018"), "BATERIA_INSUFICIENTE");
  });

  it("[HU-200] CA17 Batería en el umbral exacto", async () => {
    expect((await reservar(env.app, "P-017")).status).toBe(201);
  });

  it("[HU-200] CA18 La bici no tiene restricción de batería", async () => {
    expect(vehiculo(env.db, "B-001").bateria).toBeNull();
    expect((await reservar(env.app, "B-001")).status).toBe(201);
  });

  it("[HU-200] CA19 Un error no altera el estado", async () => {
    bloquear(env.db, "u3", at(23, 0, 0, "2026-12-10"));
    const intentos: Array<[string, string, string, Date | null]> = [
      ["u1", "B-003", "FUERA_DE_SERVICIO", at(22, 5)],
      ["u2", "B-060", "VEHICULO_NO_DISPONIBLE", null],
      ["u3", "B-004", "USUARIO_BLOQUEADO", null],
      ["u1", "P-018", "BATERIA_INSUFICIENTE", null],
    ];
    for (const [uid, vid, code, hora] of intentos) {
      env.clock.set(hora ?? at(9, 10));
      conflicto(await reservar(env.app, vid, uid), code);
    }
    env.clock.set(at(9, 10));
    await iniciarPrestamo(env, "B-001", "u2");
    conflicto(await reservar(env.app, "B-002", "u2"), "PRESTAMO_ACTIVO");
    expect(nFilas(env.db, "reservas")).toBe(0);
    expect(vehiculo(env.db, "B-003").estado).toBe("DISPONIBLE");
    expect(vehiculo(env.db, "B-060").estado).toBe("AVERIADO");
    expect(vehiculo(env.db, "B-004").estado).toBe("DISPONIBLE");
    expect(vehiculo(env.db, "P-018").estado).toBe("DISPONIBLE");
    expect(vehiculo(env.db, "B-002").estado).toBe("DISPONIBLE");
  });

  it("[HU-200] CA20 Cierre inclusivo 22:00:00", async () => {
    env.clock.set(at(22, 0, 0));
    expect((await reservar(env.app, "B-003")).status).toBe(201);
  });

  it("[HU-200] CA21 Después del cierre", async () => {
    env.clock.set(at(22, 0, 1));
    conflicto(await reservar(env.app, "B-003"), "FUERA_DE_SERVICIO");
  });

  it("[HU-200] CA10 [borde] el rechazo no destruye la reserva propia, que sigue pudiendo desbloquearse", async () => {
    await iniciarReserva(env, "P-003", "u1");
    const res = await post(env.app, "/api/vehiculos/P-003/reservar", "u1");
    expect(res.status).toBe(409);
    expect(nFilas(env.db, "reservas")).toBe(1);
    expect((await desbloquear(env.app, "P-003", "u1")).status).toBe(201);
  });
});
