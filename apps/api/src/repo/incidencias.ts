/**
 * Repositorio SQLite de incidencias (HU-401 a HU-408). Síncrono (better-sqlite3).
 * Fechas en ISO 8601 UTC (string). Las escrituras van en `db.transaction`: si
 * lanzan, no queda ningún efecto. No importa `repo/prestamos` (evita ciclos).
 */

import type { Database } from "better-sqlite3";
import { AppError } from "../errors";
import {
  type EstadoIncidencia,
  type Gravedad,
  type TipoIncidencia,
} from "../domain/incidencias";
import { diaMadrid } from "../domain/tarifas";

export interface Incidencia {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: TipoIncidencia;
  gravedad: Gravedad;
  descripcion: string;
  estado: EstadoIncidencia;
  creadaEn: string;
  resueltaEn: string | null;
}

interface FilaIncidencia {
  id: string;
  vehiculo_id: string;
  usuario_id: string;
  tipo: TipoIncidencia;
  gravedad: Gravedad;
  descripcion: string;
  estado: EstadoIncidencia;
  creada_en: string;
  resuelta_en: string | null;
}

const COLUMNAS = `id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en`;

function aIncidencia(f: FilaIncidencia): Incidencia {
  return {
    id: f.id,
    vehiculoId: f.vehiculo_id,
    usuarioId: f.usuario_id,
    tipo: f.tipo,
    gravedad: f.gravedad,
    descripcion: f.descripcion,
    estado: f.estado,
    creadaEn: f.creada_en,
    resueltaEn: f.resuelta_en,
  };
}

/** Tipo y estado de las incidencias de un usuario sobre un vehículo (para R3). */
export function incidenciasDe(
  db: Database,
  filtro: { usuarioId: string; vehiculoId: string },
): { tipo: TipoIncidencia; estado: EstadoIncidencia }[] {
  const filas = db
    .prepare("SELECT tipo, estado FROM incidencias WHERE usuario_id = ? AND vehiculo_id = ?")
    .all(filtro.usuarioId, filtro.vehiculoId) as { tipo: TipoIncidencia; estado: EstadoIncidencia }[];
  return filas.map((f) => ({ tipo: f.tipo, estado: f.estado }));
}

/** Número de incidencias creadas por el usuario en el día natural Madrid de `now` (R4). */
export function contarCreadasHoy(db: Database, usuarioId: string, now: Date): number {
  const filas = db
    .prepare("SELECT creada_en FROM incidencias WHERE usuario_id = ?")
    .all(usuarioId) as { creada_en: string }[];
  const dia = diaMadrid(now);
  return filas.filter((f) => diaMadrid(new Date(f.creada_en)) === dia).length;
}

export function incidenciaPorId(db: Database, id: string): Incidencia | null {
  const fila = db
    .prepare(`SELECT ${COLUMNAS} FROM incidencias WHERE id = ?`)
    .get(id) as FilaIncidencia | undefined;
  return fila ? aIncidencia(fila) : null;
}

/** Lista incidencias, opcionalmente filtradas por estado. El orden de la cola lo aplica el dominio. */
export function listarIncidencias(db: Database, estado?: EstadoIncidencia): Incidencia[] {
  const filas = estado
    ? (db
        .prepare(`SELECT ${COLUMNAS} FROM incidencias WHERE estado = ? ORDER BY creada_en, id`)
        .all(estado) as FilaIncidencia[])
    : (db
        .prepare(`SELECT ${COLUMNAS} FROM incidencias ORDER BY creada_en, id`)
        .all() as FilaIncidencia[]);
  return filas.map(aIncidencia);
}

/** True si el vehículo tiene alguna incidencia GRAVE no RESUELTA (de cualquier usuario). */
export function hayGravesSinResolver(db: Database, vehiculoId: string): boolean {
  const fila = db
    .prepare(
      "SELECT 1 AS hay FROM incidencias WHERE vehiculo_id = ? AND gravedad = 'GRAVE' AND estado != 'RESUELTA' LIMIT 1",
    )
    .get(vehiculoId);
  return fila !== undefined;
}

export interface ReportarIncidenciaParams {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: TipoIncidencia;
  gravedad: Gravedad;
  descripcion: string;
  now: Date;
}

/**
 * Efecto de una incidencia GRAVE sobre el vehículo (R5, R7):
 * - DISPONIBLE -> AVERIADO (conserva estación).
 * - RESERVADO -> reserva ACTIVA pasa a CADUCADA y vehículo AVERIADO.
 * - EN_USO -> sin cambio de estado; si el reportante es el titular del préstamo EN_CURSO, sin_cobro = 1.
 * - AVERIADO -> sin cambios. Préstamos FINALIZADO nunca se modifican.
 */
function aplicarEfectoGrave(db: Database, vehiculoId: string, usuarioId: string): void {
  const vehiculo = db
    .prepare("SELECT estado FROM vehiculos WHERE id = ?")
    .get(vehiculoId) as { estado: string } | undefined;
  if (!vehiculo) return;
  switch (vehiculo.estado) {
    case "DISPONIBLE":
      db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = ?").run(vehiculoId);
      break;
    case "RESERVADO":
      db.prepare(
        "UPDATE reservas SET estado = 'CADUCADA' WHERE vehiculo_id = ? AND estado = 'ACTIVA'",
      ).run(vehiculoId);
      db.prepare("UPDATE vehiculos SET estado = 'AVERIADO' WHERE id = ?").run(vehiculoId);
      break;
    case "EN_USO":
      db.prepare(
        "UPDATE prestamos SET sin_cobro = 1 WHERE vehiculo_id = ? AND usuario_id = ? AND estado = 'EN_CURSO'",
      ).run(vehiculoId, usuarioId);
      break;
    default:
      break;
  }
}

/** Inserta una incidencia ABIERTA y, si es GRAVE, aplica su efecto sobre vehículo/reserva/préstamo (misma transacción). */
export function reportarIncidencia(db: Database, p: ReportarIncidenciaParams): Incidencia {
  return db.transaction((): Incidencia => {
    const creadaEn = p.now.toISOString();
    db.prepare(
      `INSERT INTO incidencias (id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en)
       VALUES (?, ?, ?, ?, ?, ?, 'ABIERTA', ?, NULL)`,
    ).run(p.id, p.vehiculoId, p.usuarioId, p.tipo, p.gravedad, p.descripcion, creadaEn);
    if (p.gravedad === "GRAVE") {
      aplicarEfectoGrave(db, p.vehiculoId, p.usuarioId);
    }
    return {
      id: p.id,
      vehiculoId: p.vehiculoId,
      usuarioId: p.usuarioId,
      tipo: p.tipo,
      gravedad: p.gravedad,
      descripcion: p.descripcion,
      estado: "ABIERTA",
      creadaEn,
      resueltaEn: null,
    };
  })();
}

/**
 * Efecto al resolver (R11), tras marcar la incidencia RESUELTA (misma transacción):
 * - Si el vehículo está AVERIADO y no quedan GRAVE sin resolver -> DISPONIBLE (conserva estación).
 * - Si el tipo es BATERIA y el vehículo tiene batería -> batería 100 (estado intacto).
 */
function aplicarEfectoResolver(db: Database, incidencia: Incidencia): void {
  const vehiculo = db
    .prepare("SELECT estado, bateria FROM vehiculos WHERE id = ?")
    .get(incidencia.vehiculoId) as { estado: string; bateria: number | null } | undefined;
  if (!vehiculo) return;
  if (incidencia.tipo === "BATERIA" && vehiculo.bateria !== null) {
    db.prepare("UPDATE vehiculos SET bateria = 100 WHERE id = ?").run(incidencia.vehiculoId);
  }
  if (vehiculo.estado === "AVERIADO" && !hayGravesSinResolver(db, incidencia.vehiculoId)) {
    db.prepare("UPDATE vehiculos SET estado = 'DISPONIBLE' WHERE id = ?").run(incidencia.vehiculoId);
  }
}

/** Cambia el estado de una incidencia; al pasar a RESUELTA fija `resuelta_en` con `now` y aplica el efecto sobre el vehículo. */
export function cambiarEstadoIncidencia(
  db: Database,
  id: string,
  estado: EstadoIncidencia,
  now: Date,
): Incidencia {
  return db.transaction((): Incidencia => {
    const actual = incidenciaPorId(db, id);
    if (!actual) {
      throw new AppError("INCIDENCIA_NO_ENCONTRADA", "La incidencia no existe");
    }
    if (estado === "RESUELTA") {
      db.prepare("UPDATE incidencias SET estado = ?, resuelta_en = ? WHERE id = ?").run(
        estado,
        now.toISOString(),
        id,
      );
      const tras = incidenciaPorId(db, id) as Incidencia;
      aplicarEfectoResolver(db, tras);
      return tras;
    }
    db.prepare("UPDATE incidencias SET estado = ? WHERE id = ?").run(estado, id);
    return incidenciaPorId(db, id) as Incidencia;
  })();
}
