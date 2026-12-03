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

/** Instante de `bloqueado_hasta` (ISO 8601 UTC) del usuario, o null si no tiene bloqueo o no existe. */
export function bloqueadoHasta(db: Database, usuarioId: string): string | null {
  const fila = db
    .prepare<[string], { bloqueado_hasta: string | null }>(
      "SELECT bloqueado_hasta FROM usuarios WHERE id = ?",
    )
    .get(usuarioId);
  return fila?.bloqueado_hasta ?? null;
}

/**
 * Guarda el bloqueo del usuario como `max(bloqueado_hasta actual, hasta)`: nunca recorta
 * un bloqueo vigente. Escribe `hasta` en ISO 8601 UTC.
 */
export function guardarBloqueo(db: Database, usuarioId: string, hasta: Date): void {
  db.transaction(() => {
    const actual = bloqueadoHasta(db, usuarioId);
    if (actual !== null && Date.parse(actual) >= hasta.getTime()) return;
    db.prepare<[string, string]>("UPDATE usuarios SET bloqueado_hasta = ? WHERE id = ?").run(
      hasta.toISOString(),
      usuarioId,
    );
  })();
}
