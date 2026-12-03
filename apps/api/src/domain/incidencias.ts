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
