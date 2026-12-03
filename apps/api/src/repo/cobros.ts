/**
 * Consultas de cobros y excesos de un usuario (HU-303, HU-305). Síncrono
 * (better-sqlite3), `db` primero. Los instantes se devuelven como ISO 8601 UTC;
 * el día de calendario se calcula en JS con `diaMadrid` (SQLite no maneja husos).
 */

import type { Database } from "better-sqlite3";
import { diaMadrid } from "../domain/tarifas";

interface FilaFinalizadoCobro {
  fin: string;
  importe_cent: number | null;
}

interface FilaFin {
  fin: string;
}

/**
 * Suma de `importe_cent` (sin recargo) de los préstamos finalizados del usuario
 * cuyo `fin` cae en el día natural de `now` en Europe/Madrid.
 */
export function pagadoHoyCent(db: Database, usuarioId: string, now: Date): number {
  const dia = diaMadrid(now);
  return db
    .prepare<[string], FilaFinalizadoCobro>(
      "SELECT fin, importe_cent FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND fin IS NOT NULL",
    )
    .all(usuarioId)
    .filter((f) => diaMadrid(new Date(f.fin)) === dia)
    .reduce((suma, f) => suma + (f.importe_cent ?? 0), 0);
}

/**
 * Instantes (`fin`, ISO 8601 UTC) de los préstamos finalizados y marcados como excedidos
 * del usuario. Los `EN_CURSO` marcados por mantenimiento no tienen `fin`; su instante
 * lo aporta `marcarExcedidos` con su propio `now`.
 */
export function excesosDeUsuario(db: Database, usuarioId: string): string[] {
  return db
    .prepare<[string], FilaFin>(
      "SELECT fin FROM prestamos WHERE usuario_id = ? AND estado = 'FINALIZADO' AND excedido = 1 AND fin IS NOT NULL ORDER BY fin ASC",
    )
    .all(usuarioId)
    .map((f) => f.fin);
}
