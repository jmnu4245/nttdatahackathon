/** Mapa único de códigos de error de la API a mensajes en castellano (HU-207, HU-208). */
const MENSAJES: Readonly<Record<string, string>> = {
  FUERA_DE_SERVICIO: "El servicio no está disponible a esta hora (de 07:00 a 22:00).",
  VEHICULO_NO_DISPONIBLE: "El vehículo no está disponible en este momento.",
  USUARIO_BLOQUEADO: "Tu usuario está bloqueado temporalmente y no puede realizar esta acción.",
  PRESTAMO_ACTIVO: "Ya tienes un préstamo o una reserva activa.",
  BATERIA_INSUFICIENTE: "La batería del patinete es insuficiente (mínimo 20 %).",
  RESERVA_CADUCADA: "Tu reserva ha caducado.",
  NO_ES_TITULAR: "Solo el titular del préstamo puede devolverlo.",
  ESTACION_NO_OPERATIVA: "La estación seleccionada no está operativa.",
  ESTACION_LLENA: "La estación seleccionada no tiene docks libres.",
  FECHA_NO_PERMITIDA: "La fecha de inicio no está permitida (no puede ser anterior a hoy).",
  BONO_YA_ACTIVO: "Ya tienes un bono vigente o programado en esas fechas.",
  DESCRIPCION_INVALIDA: "La descripción debe tener entre 5 y 200 caracteres.",
  TIPO_NO_APLICABLE: "La batería solo se puede reportar en patinetes.",
  INCIDENCIA_DUPLICADA: "Ya tienes una incidencia sin resolver de ese tipo en este vehículo.",
  LIMITE_INCIDENCIAS: "Has alcanzado el límite de incidencias reportadas por hoy.",
  TRANSICION_INVALIDA: "La incidencia no puede pasar a ese estado en este momento.",
};

const FALLBACK_POR_DEFECTO = "No se pudo completar la acción.";

/** Devuelve el mensaje en castellano para un código de error; si no existe, el fallback. */
export function mensajeError(code: string, fallback?: string): string {
  if (Object.prototype.hasOwnProperty.call(MENSAJES, code)) {
    return MENSAJES[code]!;
  }
  return fallback ?? FALLBACK_POR_DEFECTO;
}
