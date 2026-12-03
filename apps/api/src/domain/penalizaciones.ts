/**
 * Reglas de penalizaciones por excesos de uso (HU-305). Funciones puras:
 * el reloj entra como `now: Date`; sin BD ni `new Date()` sin argumento.
 * Fechas de exceso = instante de devolución (`fin`) o de detección por mantenimiento.
 */

const MS_DIA = 24 * 60 * 60 * 1000;

/** Ventana de excesos: 30 días inclusivos (30 × 24 h). */
const VENTANA_EXCESOS_MS = 30 * MS_DIA;

/** Bloqueo tras el segundo exceso en la ventana: 7 días desde el último exceso. */
const DURACION_BLOQUEO_MS = 7 * MS_DIA;

/** Número mínimo de excesos en la ventana para bloquear. */
const EXCESOS_PARA_BLOQUEO = 2;

/**
 * Fecha de bloqueo a partir de las fechas de exceso (HU-305 CA1, CA4-CA8).
 * `ultimo` = exceso más reciente; `n` = excesos con fecha `>= ultimo - 30 días`.
 * Si `n >= 2` devuelve `ultimo + 7 días`; si no, `null` (también con lista vacía).
 */
export function calcularBloqueo(excesos: Date[]): Date | null {
  if (excesos.length === 0) return null;
  const ultimo = Math.max(...excesos.map((d) => d.getTime()));
  const inicioVentana = ultimo - VENTANA_EXCESOS_MS;
  const n = excesos.filter((d) => d.getTime() >= inicioVentana).length;
  if (n < EXCESOS_PARA_BLOQUEO) return null;
  return new Date(ultimo + DURACION_BLOQUEO_MS);
}

/** Número de excesos con fecha `>= now - 30 días` (HU-305, aviso en "Mi cuenta"). */
export function contarExcesos30d(excesos: Date[], now: Date): number {
  const inicioVentana = now.getTime() - VENTANA_EXCESOS_MS;
  return excesos.filter((d) => d.getTime() >= inicioVentana).length;
}
