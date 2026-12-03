/**
 * Reglas de vehículos (HU-006). Funciones puras, sin BD ni reloj.
 */

export type TipoVehiculo = "BICI" | "PATINETE";
export type EstadoVehiculo = "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO";

/** Umbral de batería baja en patinetes (HU-006): por debajo de 20 %. */
export const UMBRAL_BATERIA_BAJA = 20;

/** Vehículo tal como se devuelve en la API (contrato de E1). */
export interface VehiculoDto {
  id: string;
  tipo: TipoVehiculo;
  estacionId: string | null;
  estado: EstadoVehiculo;
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
}

/**
 * Batería baja: solo patinetes con batería conocida por debajo de 20 (0 incluido).
 */
export function esBateriaBaja(v: { tipo: TipoVehiculo; bateria: number | null }): boolean {
  return v.tipo === "PATINETE" && v.bateria !== null && v.bateria < UMBRAL_BATERIA_BAJA;
}

/**
 * Reservable: disponible y sin batería baja (decisión HU-006).
 */
export function esReservable(v: {
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
  bateria: number | null;
}): boolean {
  return v.estado === "DISPONIBLE" && !esBateriaBaja(v);
}
