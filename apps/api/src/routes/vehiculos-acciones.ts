import { randomUUID } from "node:crypto";
import { Router, type Request } from "express";
import type { Database } from "better-sqlite3";
import { AppError } from "../errors";
import { requireUser } from "../middleware/usuario";
import { estaBloqueado } from "../repo/bloqueos";
import {
  cargarVehiculo,
  crearPrestamo,
  crearReserva,
  prestamoEnCursoDeUsuario,
  reservaActivaDeUsuario,
  reservaDeVehiculo,
  type VehiculoCargado,
} from "../repo/prestamos";
import { validarAcceso } from "../domain/prestamos";

type Accion = "reservar" | "desbloquear";

/**
 * Pasos comunes de reservar y desbloquear: carga el vehículo (404), arma el
 * contexto con el reloj inyectable y valida las reglas R1-R6 (409).
 * No escribe nada.
 */
function validarPeticion(
  db: Database,
  req: Request,
  vehiculoId: string,
  accion: Accion,
): { vehiculo: VehiculoCargado; now: Date } {
  const usuarioId = req.usuario!.id;

  const vehiculo = cargarVehiculo(db, vehiculoId);
  if (!vehiculo) {
    throw new AppError("VEHICULO_NO_ENCONTRADO", "El vehículo indicado no existe.");
  }

  const now: Date = req.app.locals.clock.now();
  // La reserva ACTIVA del propio usuario sobre este mismo vehículo no cuenta como
  // "otra" reserva activa al desbloquearlo: la gestiona R2 y R6 (HU-201, HU-202).
  const reservaActiva = reservaActivaDeUsuario(db, usuarioId);
  const reservaActivaOtra =
    reservaActiva !== null &&
    !(accion === "desbloquear" && reservaActiva.vehiculoId === vehiculoId)
      ? reservaActiva
      : null;
  const tieneActivo =
    prestamoEnCursoDeUsuario(db, usuarioId) !== null ||
    (reservaActivaOtra !== null && now.getTime() <= Date.parse(reservaActivaOtra.expiraEn));

  validarAcceso({
    now,
    vehiculo,
    usuarioId,
    bloqueado: estaBloqueado(db, usuarioId, now),
    tieneActivo,
    reservaPropia: reservaDeVehiculo(db, vehiculoId, usuarioId),
    accion,
  });

  return { vehiculo, now };
}

export function vehiculosAccionesRouter(db: Database): Router {
  const router = Router();

  router.post("/vehiculos/:id/reservar", requireUser, (req, res) => {
    const vehiculoId = req.params.id as string;
    const { now } = validarPeticion(db, req, vehiculoId, "reservar");

    const reserva = crearReserva(db, {
      id: randomUUID(),
      vehiculoId,
      usuarioId: req.usuario!.id,
      now,
    });

    res.status(201).json({
      id: reserva.id,
      vehiculoId: reserva.vehiculoId,
      usuarioId: reserva.usuarioId,
      creadaEn: reserva.creadaEn,
      expiraEn: reserva.expiraEn,
      estado: reserva.estado,
    });
  });

  router.post("/vehiculos/:id/desbloquear", requireUser, (req, res) => {
    const vehiculoId = req.params.id as string;
    const { now } = validarPeticion(db, req, vehiculoId, "desbloquear");

    const prestamo = crearPrestamo(db, {
      id: randomUUID(),
      vehiculoId,
      usuarioId: req.usuario!.id,
      now,
      rnd: Math.random,
    });

    res.status(201).json({
      id: prestamo.id,
      codigo: prestamo.codigo,
      vehiculoId: prestamo.vehiculoId,
      estacionOrigenId: prestamo.estacionOrigenId,
      inicio: prestamo.inicio,
      estado: prestamo.estado,
    });
  });

  return router;
}
