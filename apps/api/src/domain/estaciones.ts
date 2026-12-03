/**
 * Reglas de estaciones (HU-002, HU-003). Funciones puras, sin BD ni reloj.
 */
import type { EstadoVehiculo, TipoVehiculo } from "./vehiculos";

export type SemaforoEstacion = "VACIA" | "NORMAL" | "LLENA";

/** Resumen de estación tal como se devuelve en `GET /api/estaciones` (contrato de E1). */
export interface EstacionResumen {
  id: string;
  nombre: string;
  capacidad: number;
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: SemaforoEstacion;
}

/** Vehículo mínimo necesario para calcular disponibilidad de una estación. */
export interface VehiculoEnEstacion {
  tipo: TipoVehiculo;
  estado: EstadoVehiculo;
}

/** Estados que ocupan dock (R2). EN_USO no ocupa estación. */
const ESTADOS_PRESENTES: ReadonlyArray<EstadoVehiculo> = ["DISPONIBLE", "RESERVADO", "AVERIADO"];

/**
 * Calcula el resumen de una estación (R2, R3).
 * - Presentes: DISPONIBLE, RESERVADO, AVERIADO (se ignoran los demás estados).
 * - docksLibres = capacidad - presentes.
 * - bicisDisponibles / patinetesDisponibles: solo estado DISPONIBLE.
 */
export function calcularResumen(
  estacion: { id: string; nombre: string; capacidad: number },
  vehiculosPresentes: ReadonlyArray<VehiculoEnEstacion>,
): EstacionResumen {
  const presentes = vehiculosPresentes.filter((v) => ESTADOS_PRESENTES.includes(v.estado));
  const disponibles = presentes.filter((v) => v.estado === "DISPONIBLE");
  const bicisDisponibles = disponibles.filter((v) => v.tipo === "BICI").length;
  const patinetesDisponibles = disponibles.filter((v) => v.tipo === "PATINETE").length;
  const docksLibres = estacion.capacidad - presentes.length;

  return {
    id: estacion.id,
    nombre: estacion.nombre,
    capacidad: estacion.capacidad,
    bicisDisponibles,
    patinetesDisponibles,
    docksLibres,
    semaforo: calcularSemaforo(docksLibres, disponibles.length),
  };
}

/**
 * Semáforo de estación (R4): LLENA si no hay docks libres; si no,
 * VACIA si no hay vehículos DISPONIBLE; si no, NORMAL.
 */
export function calcularSemaforo(docksLibres: number, disponibles: number): SemaforoEstacion {
  if (docksLibres === 0) return "LLENA";
  if (disponibles === 0) return "VACIA";
  return "NORMAL";
}
