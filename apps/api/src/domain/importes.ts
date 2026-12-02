import { AppError } from "../errors";

/**
 * Valida que un importe sea un entero de céntimos.
 * Lanza 422 PARAMETRO_INVALIDO si no es entero (HU-104 CA4).
 */
export function assertCentimos(n: number): number {
  if (!Number.isInteger(n)) {
    throw new AppError("PARAMETRO_INVALIDO", "El importe debe ser un número entero de céntimos");
  }
  return n;
}

/**
 * Suma importes expresados en céntimos enteros (HU-104 CA3).
 */
export function sumarCentimos(...n: number[]): number {
  return n.reduce((total, actual) => total + actual, 0);
}
