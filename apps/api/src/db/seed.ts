import type Database from "better-sqlite3";
import {
  BLOQUEOS_SEMILLA,
  BONOS_SEMILLA,
  ESTACIONES,
  INCIDENCIAS_SEMILLA,
  PRESTAMOS_SEMILLA,
  USUARIOS,
  VEHICULOS,
} from "./seed-data";

/**
 * Carga los datos semilla canónicos (estaciones, flota, usuarios demo, bonos,
 * préstamos finalizados excedidos y bloqueo de u3).
 * Idempotente: INSERT OR IGNORE no duplica ni sobrescribe filas existentes (estados incluidos);
 * el bloqueo solo se escribe si el usuario no tiene bloqueo previo.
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
  const insBono = db.prepare(
    "INSERT OR IGNORE INTO bonos (id, usuario_id, tipo, desde, hasta) VALUES (?, ?, ?, ?, ?)",
  );
  const insPrestamo = db.prepare(
    `INSERT OR IGNORE INTO prestamos (
       id, codigo, vehiculo_id, usuario_id, estacion_origen_id, estacion_destino_id,
       inicio, fin, minutos, estado, excedido, importe_cent, recargo_cent, bono_aplicado, sin_cobro
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const insIncidencia = db.prepare(
    `INSERT OR IGNORE INTO incidencias (
       id, vehiculo_id, usuario_id, tipo, gravedad, descripcion, estado, creada_en, resuelta_en
     ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
  );
  const updBloqueo = db.prepare(
    "UPDATE usuarios SET bloqueado_hasta = ? WHERE id = ? AND bloqueado_hasta IS NULL",
  );

  db.transaction(() => {
    for (const e of ESTACIONES) insEstacion.run(e.id, e.nombre, e.capacidad, e.activa);
    for (const v of VEHICULOS) insVehiculo.run(v.id, v.tipo, v.estacionId, v.estado, v.bateria);
    for (const u of USUARIOS) insUsuario.run(u.id, u.nombre, u.rol);
    for (const b of BONOS_SEMILLA) insBono.run(b.id, b.usuarioId, b.tipo, b.desde, b.hasta);
    for (const p of PRESTAMOS_SEMILLA) {
      insPrestamo.run(
        p.id,
        p.codigo,
        p.vehiculoId,
        p.usuarioId,
        p.estacionOrigenId,
        p.estacionDestinoId,
        p.inicio,
        p.fin,
        p.minutos,
        p.estado,
        p.excedido,
        p.importeCent,
        p.recargoCent,
        p.bonoAplicado,
        p.sinCobro,
      );
    }
    for (const i of INCIDENCIAS_SEMILLA) {
      insIncidencia.run(
        i.id,
        i.vehiculoId,
        i.usuarioId,
        i.tipo,
        i.gravedad,
        i.descripcion,
        i.estado,
        i.creadaEn,
        i.resueltaEn,
      );
    }
    for (const b of BLOQUEOS_SEMILLA) updBloqueo.run(b.hasta, b.usuarioId);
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
