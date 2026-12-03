/**
 * Repositorio SQLite del panel de indicadores (HU-408). Síncrono (better-sqlite3).
 * Fechas en ISO 8601 UTC (string). El día natural se filtra en JS con
 * `diaMadrid` (Europe/Madrid) de `domain/tarifas`. Importes en céntimos enteros.
 * Solo lectura: no hay escrituras ni transacciones.
 */

import type { Database } from "better-sqlite3";
import { diaMadrid } from "../domain/tarifas";

export interface ContadorVehiculos {
  total: number;
  disponibles: number;
  averiados: number;
}

export interface ContadorAbiertas {
  total: number;
  grave: number;
  leve: number;
}

export interface TopSalida {
  id: string;
  nombre: string;
  salidas: number;
}

/** Totales de vehículos por estado: total, DISPONIBLE y AVERIADO. */
export function contarVehiculos(db: Database): ContadorVehiculos {
  const f = db
    .prepare<[], { total: number; disponibles: number | null; averiados: number | null }>(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN estado = 'DISPONIBLE' THEN 1 ELSE 0 END) AS disponibles,
              SUM(CASE WHEN estado = 'AVERIADO' THEN 1 ELSE 0 END) AS averiados
         FROM vehiculos`,
    )
    .get()!;
  return {
    total: f.total,
    disponibles: f.disponibles ?? 0,
    averiados: f.averiados ?? 0,
  };
}

/** Préstamos EN_CURSO o FINALIZADO cuyo `inicio` cae en el día natural Madrid de `now`. */
export function viajesDelDia(db: Database, now: Date): number {
  const dia = diaMadrid(now);
  const filas = db
    .prepare<[], { inicio: string }>(
      `SELECT inicio FROM prestamos WHERE estado IN ('EN_CURSO', 'FINALIZADO')`,
    )
    .all();
  return filas.filter((f) => diaMadrid(new Date(f.inicio)) === dia).length;
}

/**
 * Suma de `importe_cent + recargo_cent` de préstamos FINALIZADO cuyo `fin` cae en
 * el día natural Madrid de `now`. Nulos cuentan como 0.
 */
export function ingresosDelDia(db: Database, now: Date): number {
  const dia = diaMadrid(now);
  const filas = db
    .prepare<[], { fin: string | null; importe_cent: number | null; recargo_cent: number | null }>(
      `SELECT fin, importe_cent, recargo_cent FROM prestamos WHERE estado = 'FINALIZADO' AND fin IS NOT NULL`,
    )
    .all();
  return filas
    .filter((f) => f.fin !== null && diaMadrid(new Date(f.fin)) === dia)
    .reduce((suma, f) => suma + (f.importe_cent ?? 0) + (f.recargo_cent ?? 0), 0);
}

/** Incidencias abiertas: estados ABIERTA y EN_REPARACION, desglosadas por gravedad. */
export function contarAbiertas(db: Database): ContadorAbiertas {
  const f = db
    .prepare<[], { total: number; grave: number | null; leve: number | null }>(
      `SELECT COUNT(*) AS total,
              SUM(CASE WHEN gravedad = 'GRAVE' THEN 1 ELSE 0 END) AS grave,
              SUM(CASE WHEN gravedad = 'LEVE' THEN 1 ELSE 0 END) AS leve
         FROM incidencias
        WHERE estado IN ('ABIERTA', 'EN_REPARACION')`,
    )
    .get()!;
  return {
    total: f.total,
    grave: f.grave ?? 0,
    leve: f.leve ?? 0,
  };
}

/**
 * Hasta `limite` estaciones con más salidas (préstamos por `estacion_origen_id`)
 * cuyo `inicio` está entre `desde` y `hasta` inclusive. Orden: salidas DESC, id ASC.
 */
export function topSalidas(
  db: Database,
  desde: Date,
  hasta: Date,
  limite = 3,
): TopSalida[] {
  const inicioMin = desde.getTime();
  const inicioMax = hasta.getTime();
  const filas = db
    .prepare<[], { id: string; nombre: string; inicio: string }>(
      `SELECT p.estacion_origen_id AS id, e.nombre AS nombre, p.inicio AS inicio
         FROM prestamos p
         JOIN estaciones e ON e.id = p.estacion_origen_id`,
    )
    .all();

  const conteo = new Map<string, { id: string; nombre: string; salidas: number }>();
  for (const f of filas) {
    const t = Date.parse(f.inicio);
    if (!(t >= inicioMin && t <= inicioMax)) continue;
    const previo = conteo.get(f.id);
    if (previo) {
      previo.salidas++;
    } else {
      conteo.set(f.id, { id: f.id, nombre: f.nombre, salidas: 1 });
    }
  }

  return [...conteo.values()]
    .sort((a, b) => b.salidas - a.salidas || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0))
    .slice(0, limite);
}
