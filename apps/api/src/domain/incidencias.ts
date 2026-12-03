/**
 * Reglas de incidencias (HU-401). Funciones puras, sin BD ni reloj.
 */

import { AppError } from "../errors";
import type { TipoVehiculo } from "./vehiculos";

export type TipoIncidencia = "FRENOS" | "PINCHAZO" | "BATERIA" | "LUCES" | "CADENA" | "OTRO";
export type Gravedad = "GRAVE" | "LEVE";
export type EstadoIncidencia = "ABIERTA" | "EN_REPARACION" | "RESUELTA";

const DESCRIPCION_MIN = 5;
const DESCRIPCION_MAX = 200;

/** Gravedad derivada del tipo: FRENOS y PINCHAZO son GRAVE; el resto, LEVE. */
export function gravedadDeTipo(tipo: TipoIncidencia): Gravedad {
  return tipo === "FRENOS" || tipo === "PINCHAZO" ? "GRAVE" : "LEVE";
}

/**
 * R1: la descripción debe ser texto de 5 a 200 caracteres tras recortar espacios.
 * Devuelve la descripción recortada.
 */
export function validarDescripcion(descripcion: unknown): string {
  if (typeof descripcion !== "string") {
    throw new AppError("DESCRIPCION_INVALIDA", "La descripción es obligatoria");
  }
  const recortada = descripcion.trim();
  if (recortada.length < DESCRIPCION_MIN || recortada.length > DESCRIPCION_MAX) {
    throw new AppError(
      "DESCRIPCION_INVALIDA",
      `La descripción debe tener entre ${DESCRIPCION_MIN} y ${DESCRIPCION_MAX} caracteres`,
    );
  }
  return recortada;
}

/** R2: BATERIA solo se puede reportar sobre un patinete. */
export function validarTipoAplicable(tipo: TipoIncidencia, vehiculoTipo: TipoVehiculo): void {
  if (tipo === "BATERIA" && vehiculoTipo !== "PATINETE") {
    throw new AppError("TIPO_NO_APLICABLE", "La incidencia de batería solo aplica a patinetes");
  }
}

/**
 * R3: hay duplicado si existe una incidencia del mismo tipo que no esté RESUELTA.
 * El usuario y el vehículo se filtran antes, en el repositorio.
 */
export function esDuplicada(
  existentes: ReadonlyArray<{ tipo: TipoIncidencia; estado: EstadoIncidencia }>,
  tipo: TipoIncidencia,
): boolean {
  return existentes.some((i) => i.estado !== "RESUELTA" && i.tipo === tipo);
}

/** R4: máximo 5 incidencias creadas por el usuario en el día natural; la sexta se rechaza. */
export function superaLimiteDiario(creadasHoy: number): boolean {
  return creadasHoy >= 5;
}

/** Ciclo de vida: ABIERTA -> EN_REPARACION -> RESUELTA. Cualquier otra combinación es inválida. */
export function esTransicionValida(origen: EstadoIncidencia, destino: EstadoIncidencia): boolean {
  return (
    (origen === "ABIERTA" && destino === "EN_REPARACION") ||
    (origen === "EN_REPARACION" && destino === "RESUELTA")
  );
}

const MS_DIA = 24 * 60 * 60 * 1000;
const VENTANA_DIAS = 7;

/**
 * Cola del operario: GRAVE primero, luego antigüedad (`creadaEn` ASC por Date.parse)
 * y después `id` ASC para desempate determinista. No muta la entrada.
 */
export function ordenarCola<T extends { gravedad: Gravedad; creadaEn: string; id: string }>(
  items: ReadonlyArray<T>,
): T[] {
  const rangoGravedad = (g: Gravedad): number => (g === "GRAVE" ? 0 : 1);
  return [...items].sort((a, b) => {
    const porGravedad = rangoGravedad(a.gravedad) - rangoGravedad(b.gravedad);
    if (porGravedad !== 0) return porGravedad;
    const porAntiguedad = Date.parse(a.creadaEn) - Date.parse(b.creadaEn);
    if (porAntiguedad !== 0) return porAntiguedad;
    return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
  });
}

/**
 * Disponibilidad de flota: DISPONIBLE / (total - AVERIADO) * 100, con 1 decimal.
 * Devuelve 0 si el denominador es 0.
 */
export function calcularDisponibilidad(disponibles: number, total: number, averiados: number): number {
  const denominador = total - averiados;
  if (denominador === 0) return 0;
  return Math.round((disponibles / denominador) * 100 * 10) / 10;
}

/**
 * Ventana de "últimos 7 días": desde `now - 7 × 24 h` hasta `now`, extremos inclusivos.
 */
export function ventana7d(now: Date): { desde: Date; hasta: Date } {
  return {
    desde: new Date(now.getTime() - VENTANA_DIAS * MS_DIA),
    hasta: new Date(now.getTime()),
  };
}
