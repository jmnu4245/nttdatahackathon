/**
 * Repositorio SQLite de bonos (HU-306). Síncrono (better-sqlite3), `db` primero.
 * `desde` y `hasta` son días de calendario `YYYY-MM-DD` (Europe/Madrid), no instantes.
 */

import type { Database } from "better-sqlite3";
import type { Bono, TipoBono } from "../domain/tarifas";

interface FilaBono {
  id: string;
  usuario_id: string;
  tipo: TipoBono;
  desde: string;
  hasta: string;
}

function aBono(f: FilaBono): Bono {
  return {
    id: f.id,
    usuarioId: f.usuario_id,
    tipo: f.tipo,
    desde: f.desde,
    hasta: f.hasta,
  };
}

/** Bonos del usuario ordenados por `desde` ascendente. */
export function bonosDeUsuario(db: Database, usuarioId: string): Bono[] {
  return db
    .prepare<[string], FilaBono>(
      "SELECT id, usuario_id, tipo, desde, hasta FROM bonos WHERE usuario_id = ? ORDER BY desde ASC",
    )
    .all(usuarioId)
    .map(aBono);
}

/** Inserta un bono ya validado y devuelve el bono creado. */
export function crearBono(
  db: Database,
  p: { id: string; usuarioId: string; tipo: TipoBono; desde: string; hasta: string },
): Bono {
  db.prepare<[string, string, TipoBono, string, string]>(
    "INSERT INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)",
  ).run(p.id, p.usuarioId, p.tipo, p.desde, p.hasta);
  return {
    id: p.id,
    usuarioId: p.usuarioId,
    tipo: p.tipo,
    desde: p.desde,
    hasta: p.hasta,
  };
}
