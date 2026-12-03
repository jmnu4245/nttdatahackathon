import { describe, it, expect, beforeEach } from "vitest";
import {
  at,
  crearEntorno,
  reservar,
  desbloquear,
  iniciarPrestamo,
  bloquear,
  insertarReserva,
  type Entorno,
} from "./helpers/e2";

describe("HU-202 Precedencia de reglas al reservar y desbloquear", () => {
  let env: Entorno;
  beforeEach(() => {
    env = crearEntorno();
  });

  const conflicto = (res: { status: number; body: { code: string } }, code: string) => {
    expect(res.status).toBe(409);
    expect(res.body.code).toBe(code);
  };

  it("[HU-202] CA1 Horario antes que disponibilidad", async () => {
    env.clock.set(at(22, 5));
    conflicto(await desbloquear(env.app, "B-060", "u1"), "FUERA_DE_SERVICIO");
  });

  it("[HU-202] CA2 Disponibilidad antes que usuario bloqueado", async () => {
    bloquear(env.db, "u3", at(23, 0, 0, "2026-12-10"));
    conflicto(await reservar(env.app, "B-060", "u3"), "VEHICULO_NO_DISPONIBLE");
  });

  it("[HU-202] CA3 Usuario bloqueado antes que préstamo activo", async () => {
    await iniciarPrestamo(env, "B-001", "u3");
    bloquear(env.db, "u3", at(23, 0, 0, "2026-12-10"));
    conflicto(await reservar(env.app, "B-004", "u3"), "USUARIO_BLOQUEADO");
  });

  it("[HU-202] CA4 Préstamo activo antes que batería", async () => {
    await iniciarPrestamo(env, "B-001", "u1");
    conflicto(await reservar(env.app, "P-018", "u1"), "PRESTAMO_ACTIVO");
  });

  it("[HU-202] CA5 Batería antes que reserva caducada", async () => {
    insertarReserva(env.db, "r-cad", "P-018", "u1", at(8, 0), at(8, 10), "CADUCADA");
    conflicto(await desbloquear(env.app, "P-018", "u1"), "BATERIA_INSUFICIENTE");
  });

  it("[HU-202] CA6 Todas las reglas fallan a la vez", async () => {
    await iniciarPrestamo(env, "B-001", "u3");
    bloquear(env.db, "u3", at(23, 0, 0, "2026-12-10"));
    env.db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = 'P-018'").run();
    env.clock.set(at(22, 5));
    conflicto(await desbloquear(env.app, "P-018", "u3"), "FUERA_DE_SERVICIO");
  });
});
