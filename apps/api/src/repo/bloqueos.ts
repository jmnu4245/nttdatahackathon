/**
 * Consulta de bloqueo de usuario (contrato E2↔E3: `usuarios.bloqueado_hasta`,
 * ISO 8601 UTC). Bloqueado si `bloqueado_hasta > now`.
 */

import type { Database } from "better-sqlite3";

/** true si el usuario tiene `bloqueado_hasta` posterior a `now`. Usuario inexistente o sin bloqueo: false. */
export function estaBloqueado(db: Database, usuarioId: string, now: Date): boolean {
  const fila = db
    .prepare<[string], { bloqueado_hasta: string | null }>(
      "SELECT bloqueado_hasta FROM usuarios WHERE id = ?",
    )
    .get(usuarioId);
  if (!fila || fila.bloqueado_hasta === null) return false;
  return Date.parse(fila.bloqueado_hasta) > now.getTime();
}
