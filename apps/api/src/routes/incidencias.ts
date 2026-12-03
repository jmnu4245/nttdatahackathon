import { randomUUID } from "node:crypto";
import { Router } from "express";
import type { Database } from "better-sqlite3";
import { z } from "zod";
import { AppError } from "../errors";
import { parse } from "../validate";
import { requireRole, requireUser } from "../middleware/usuario";
import {
  esDuplicada,
  gravedadDeTipo,
  ordenarCola,
  esTransicionValida,
  superaLimiteDiario,
  validarDescripcion,
  validarTipoAplicable,
  type EstadoIncidencia,
  type TipoIncidencia,
} from "../domain/incidencias";
import { cargarVehiculo } from "../repo/prestamos";
import {
  contarCreadasHoy,
  cambiarEstadoIncidencia,
  incidenciaPorId,
  incidenciasDe,
  listarIncidencias,
  reportarIncidencia,
} from "../repo/incidencias";

const TIPOS = ["FRENOS", "PINCHAZO", "BATERIA", "LUCES", "CADENA", "OTRO"] as const;

const esquemaReporte = z.object({
  tipo: z.enum(TIPOS),
  descripcion: z.unknown().optional(),
});

const esquemaEstado = z.object({
  estado: z.enum(["ABIERTA", "EN_REPARACION", "RESUELTA"]),
});

const esquemaCola = z.object({
  estado: z.enum(["ABIERTA", "EN_REPARACION", "RESUELTA"]).optional(),
});

export function incidenciasRouter(db: Database): Router {
  const router = Router();

  // Reportar incidencia (HU-401, HU-402).
  // Orden: USUARIO_NO_ENCONTRADO (middleware) -> 404 vehículo -> 422 tipo -> R1 -> R2 -> R3 -> R4.
  router.post("/vehiculos/:id/incidencias", requireUser, (req, res) => {
    const vehiculoId = req.params.id as string;
    const usuario = req.usuario!;
    const now: Date = req.app.locals.clock.now();

    const vehiculo = cargarVehiculo(db, vehiculoId);
    if (!vehiculo) {
      throw new AppError("VEHICULO_NO_ENCONTRADO", "El vehículo indicado no existe");
    }

    const cuerpo = parse(esquemaReporte, req.body ?? {});
    const tipo = cuerpo.tipo as TipoIncidencia;
    const descripcion = validarDescripcion(cuerpo.descripcion);
    validarTipoAplicable(tipo, vehiculo.tipo);

    const incidencia = db.transaction(() => {
      const existentes = incidenciasDe(db, { usuarioId: usuario.id, vehiculoId });
      if (esDuplicada(existentes, tipo)) {
        throw new AppError("INCIDENCIA_DUPLICADA", "Ya tienes una incidencia de este tipo sin resolver en este vehículo");
      }
      if (superaLimiteDiario(contarCreadasHoy(db, usuario.id, now))) {
        throw new AppError("LIMITE_INCIDENCIAS", "Has alcanzado el límite diario de incidencias");
      }
      return reportarIncidencia(db, {
        id: randomUUID(),
        vehiculoId,
        usuarioId: usuario.id,
        tipo,
        gravedad: gravedadDeTipo(tipo),
        descripcion,
        now,
      });
    })();

    res.status(201).json({
      id: incidencia.id,
      vehiculoId: incidencia.vehiculoId,
      usuarioId: incidencia.usuarioId,
      tipo: incidencia.tipo,
      gravedad: incidencia.gravedad,
      descripcion: incidencia.descripcion,
      estado: incidencia.estado,
      creadaEn: incidencia.creadaEn,
      resueltaEn: incidencia.resueltaEn,
    });
  });

  // Cola del operario (HU-405): solo OPERARIO; filtro opcional por estado; orden de dominio.
  router.get("/incidencias", requireRole("OPERARIO"), (req, res) => {
    const consulta = parse(esquemaCola, req.query);
    const estado = consulta.estado as EstadoIncidencia | undefined;
    const cola = ordenarCola(listarIncidencias(db, estado));
    res.status(200).json(
      cola.map((i) => ({
        id: i.id,
        vehiculoId: i.vehiculoId,
        usuarioId: i.usuarioId,
        tipo: i.tipo,
        gravedad: i.gravedad,
        descripcion: i.descripcion,
        estado: i.estado,
        creadaEn: i.creadaEn,
        resueltaEn: i.resueltaEn,
      })),
    );
  });

  // Ciclo de vida (HU-406): solo OPERARIO. Orden: 403 rol -> 404 incidencia -> 422 estado -> 409 transición.
  router.patch("/incidencias/:id", requireRole("OPERARIO"), (req, res) => {
    const id = req.params.id as string;
    const now: Date = req.app.locals.clock.now();

    const actual = incidenciaPorId(db, id);
    if (!actual) {
      throw new AppError("INCIDENCIA_NO_ENCONTRADA", "La incidencia no existe");
    }

    const cuerpo = parse(esquemaEstado, req.body ?? {});
    const destino = cuerpo.estado as EstadoIncidencia;
    if (!esTransicionValida(actual.estado, destino)) {
      throw new AppError("TRANSICION_INVALIDA", "La transición de estado no está permitida");
    }

    const incidencia = cambiarEstadoIncidencia(db, id, destino, now);
    res.status(200).json({
      id: incidencia.id,
      vehiculoId: incidencia.vehiculoId,
      usuarioId: incidencia.usuarioId,
      tipo: incidencia.tipo,
      gravedad: incidencia.gravedad,
      descripcion: incidencia.descripcion,
      estado: incidencia.estado,
      creadaEn: incidencia.creadaEn,
      resueltaEn: incidencia.resueltaEn,
    });
  });

  return router;
}
