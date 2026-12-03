/**
 * Filtros de búsqueda de vehículos (HU-005, R5). Funciones puras, sin BD ni reloj.
 */
import type { TipoVehiculo, VehiculoDto } from "./vehiculos";

export interface FiltrosVehiculos {
  tipo?: TipoVehiculo;
  estacionId?: string;
  soloDisponibles: boolean;
  bateriaMin?: number;
}

/**
 * Aplica los filtros combinados con Y y devuelve los vehículos ordenados por id.
 * - tipo: coincidencia exacta.
 * - estacionId: coincidencia exacta; excluye EN_USO.
 * - soloDisponibles: solo estado DISPONIBLE.
 * - bateriaMin: solo patinetes con batería >= bateriaMin (las bicis, sin batería, se excluyen).
 * No conoce el estado de las estaciones: los vehículos de estaciones inactivas
 * deben excluirse antes de llamar a esta función.
 */
export function filtrarVehiculos(
  vehiculos: ReadonlyArray<VehiculoDto>,
  filtros: FiltrosVehiculos,
): VehiculoDto[] {
  const resultado = vehiculos.filter((v) => {
    if (filtros.tipo !== undefined && v.tipo !== filtros.tipo) return false;
    if (filtros.estacionId !== undefined) {
      if (v.estado === "EN_USO") return false;
      if (v.estacionId !== filtros.estacionId) return false;
    }
    if (filtros.soloDisponibles && v.estado !== "DISPONIBLE") return false;
    if (filtros.bateriaMin !== undefined) {
      if (v.tipo !== "PATINETE") return false;
      if (v.bateria === null || v.bateria < filtros.bateriaMin) return false;
    }
    return true;
  });

  return resultado.sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}
