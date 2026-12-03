/**
 * Reglas de contratación de bonos (HU-306). Funciones puras: sin BD ni `new Date()` sin argumento.
 * `desde` y `hasta` son días de calendario `YYYY-MM-DD` (Europe/Madrid), comparados como texto.
 */

import { AppError } from "../errors";
import type { Bono, TipoBono } from "./tarifas";

/** Duración de un bono: `hasta = desde + 29 días` (30 días inclusivos). */
const DIAS_DURACION_BONO = 29;

const FORMATO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIPOS_BONO: readonly TipoBono[] = ["BASICO", "PLUS"];

/** Parsea `YYYY-MM-DD` validando que exista en el calendario; devuelve `null` si no es válida. */
function parsearDia(dia: unknown): Date | null {
  if (typeof dia !== "string") return null;
  const m = FORMATO_FECHA.exec(dia);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const d = new Date(Date.UTC(year, month - 1, day));
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    return null;
  }
  return d;
}

/** Fecha de fin de un bono: `desde` + 29 días de calendario (aritmética UTC). */
export function calcularHasta(desde: string): string {
  const d = parsearDia(desde);
  if (!d) throw new Error(`Fecha de bono inválida: ${desde}`);
  d.setUTCDate(d.getUTCDate() + DIAS_DURACION_BONO);
  return d.toISOString().slice(0, 10);
}

/** Dos intervalos de días inclusivos se solapan si `a.desde <= b.hasta && a.hasta >= b.desde`. */
export function solapa(
  a: { desde: string; hasta: string },
  b: { desde: string; hasta: string },
): boolean {
  return a.desde <= b.hasta && a.hasta >= b.desde;
}

/**
 * Valida una contratación de bono (HU-306) y devuelve sus datos normalizados.
 * Orden de errores: PARAMETRO_INVALIDO (tipo o fecha con formato inválido),
 * FECHA_NO_PERMITIDA (`desde` anterior a hoy), BONO_YA_ACTIVO (solape con cualquier bono existente).
 */
export function validarContratacion(ctx: {
  hoy: string;
  tipo: unknown;
  desde: unknown;
  existentes: Bono[];
}): { tipo: TipoBono; desde: string; hasta: string } {
  if (typeof ctx.tipo !== "string" || !TIPOS_BONO.includes(ctx.tipo as TipoBono)) {
    throw new AppError("PARAMETRO_INVALIDO", "El tipo de bono debe ser BASICO o PLUS");
  }
  if (!parsearDia(ctx.desde)) {
    throw new AppError("PARAMETRO_INVALIDO", "La fecha de inicio debe tener formato AAAA-MM-DD");
  }
  const desde = ctx.desde as string;
  if (desde < ctx.hoy) {
    throw new AppError("FECHA_NO_PERMITIDA", "El bono no puede empezar antes de hoy");
  }
  const hasta = calcularHasta(desde);
  const nuevo = { desde, hasta };
  if (ctx.existentes.some((e) => solapa(nuevo, e))) {
    throw new AppError("BONO_YA_ACTIVO", "Ya tienes un bono activo o contratado que se solapa con esas fechas");
  }
  return { tipo: ctx.tipo as TipoBono, desde, hasta };
}
