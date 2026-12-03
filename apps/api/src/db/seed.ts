import type Database from "better-sqlite3";
import { ESTACIONES, USUARIOS, VEHICULOS } from "./seed-data";

/**
 * Carga los datos semilla canónicos (estaciones, flota y usuarios demo).
 * Idempotente: INSERT OR IGNORE no duplica ni sobrescribe filas existentes (estados incluidos).
 */
export function seedDatabase(db: Database.Database): void {
  const insEstacion = db.prepare(
    "INSERT OR IGNORE INTO estaciones (id, nombre, capacidad, activa) VALUES (?, ?, ?, ?)",
  );
  const insVehiculo = db.prepare(
    "INSERT OR IGNORE INTO vehiculos (id, tipo, estacion_id, estado, bateria) VALUES (?, ?, ?, ?, ?)",
  );
  const insUsuario = db.prepare(
    "INSERT OR IGNORE INTO usuarios (id, nombre, rol) VALUES (?, ?, ?)",
  );

  db.transaction(() => {
    for (const e of ESTACIONES) insEstacion.run(e.id, e.nombre, e.capacidad, e.activa);
    for (const v of VEHICULOS) insVehiculo.run(v.id, v.tipo, v.estacionId, v.estado, v.bateria);
    for (const u of USUARIOS) insUsuario.run(u.id, u.nombre, u.rol);
  })();
}

/** True si no hay estaciones, vehículos ni usuarios (decide el autoseed en dev). */
export function isDatabaseEmpty(db: Database.Database): boolean {
  const row = db
    .prepare(
      "SELECT (SELECT COUNT(*) FROM estaciones) + (SELECT COUNT(*) FROM vehiculos) + (SELECT COUNT(*) FROM usuarios) AS total",
    )
    .get() as { total: number };
  return row.total === 0;
}
