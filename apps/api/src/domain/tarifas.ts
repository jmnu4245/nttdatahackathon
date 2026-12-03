/**
 * Reglas de tarifas, bonos y tope diario (HU-301 a HU-304). Funciones puras:
 * el reloj entra como `now: Date` o `instante: Date`; sin BD ni `new Date()` sin argumento.
 * Importes en céntimos enteros.
 */

import type { TipoVehiculo } from "./vehiculos";

export type TipoBono = "BASICO" | "PLUS";

/** Bono contratado. `desde`/`hasta` son días de calendario `YYYY-MM-DD` (Europe/Madrid). */
export interface Bono {
  id: string;
  usuarioId: string;
  tipo: TipoBono;
  desde: string;
  hasta: string;
}

/** Tope diario de tarifas por usuario y día natural: 6,00 € (HU-303). */
const TOPE_DIARIO_CENT = 600;

/** Recargo por exceso de uso: 5,00 € (HU-304). */
const RECARGO_EXCESO_CENT = 500;

/** Minutos gratis en bici: 30 sin bono, 60 con bono BASICO o PLUS (HU-301, HU-302). */
const GRATIS_BICI_MIN = 30;
const GRATIS_BICI_BONO_MIN = 60;

/** Bloque de cobro en bici: 15 min o fracción, 50 céntimos (HU-301). */
const BLOQUE_BICI_MIN = 15;
const BLOQUE_BICI_CENT = 50;

/** Patinete: 50 céntimos de desbloqueo más 15 céntimos por minuto (HU-301). */
const DESBLOQUEO_PATINETE_CENT = 50;
const MINUTO_PATINETE_CENT = 15;

const formatoMadrid = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Europe/Madrid",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

/**
 * Tarifa base de un viaje en céntimos, antes del tope diario (HU-301, HU-302).
 * BICI: gratis los primeros 30 min (60 con bono), después 50 céntimos por bloque de 15 min o fracción.
 * PATINETE: 50 + 15 por minuto; con PLUS, 50 % con redondeo .5 hacia arriba. BASICO no cambia el patinete.
 */
export function tarifaBase(
  tipo: TipoVehiculo,
  minutos: number,
  bono: TipoBono | null,
): number {
  if (tipo === "BICI") {
    const gratis = bono ? GRATIS_BICI_BONO_MIN : GRATIS_BICI_MIN;
    const extra = Math.max(0, minutos - gratis);
    return Math.ceil(extra / BLOQUE_BICI_MIN) * BLOQUE_BICI_CENT;
  }
  const base = DESBLOQUEO_PATINETE_CENT + MINUTO_PATINETE_CENT * minutos;
  if (bono === "PLUS") {
    return Math.floor(base / 2 + 0.5);
  }
  return base;
}

/** Limita el importe a lo que falte hasta el tope diario (HU-303). */
export function aplicarTope(importe: number, pagadoHoyCent: number): number {
  return Math.min(importe, Math.max(0, TOPE_DIARIO_CENT - pagadoHoyCent));
}

export interface ContextoCobro {
  tipo: TipoVehiculo;
  minutos: number;
  bono: TipoBono | null;
  pagadoHoyCent: number;
  excedido: boolean;
  sinCobro: boolean;
}

export interface Cobro {
  importeCent: number;
  recargoCent: number;
  totalCent: number;
}

/**
 * Cobro de una devolución (HU-303, HU-304). Un viaje sin cobro (incidencia GRAVE, E4 R7)
 * no genera importe ni recargo. El recargo se suma después del tope y no lo consume.
 */
export function calcularCobro(ctx: ContextoCobro): Cobro {
  if (ctx.sinCobro) {
    return { importeCent: 0, recargoCent: 0, totalCent: 0 };
  }
  const importeCent = aplicarTope(
    tarifaBase(ctx.tipo, ctx.minutos, ctx.bono),
    ctx.pagadoHoyCent,
  );
  const recargoCent = ctx.excedido ? RECARGO_EXCESO_CENT : 0;
  return { importeCent, recargoCent, totalCent: importeCent + recargoCent };
}

/** Día de calendario `YYYY-MM-DD` en Europe/Madrid para un instante (HU-302). */
export function diaMadrid(d: Date): string {
  const partes = formatoMadrid.formatToParts(d);
  const valor = (tipo: "year" | "month" | "day"): string =>
    partes.find((p) => p.type === tipo)?.value ?? "";
  return `${valor("year")}-${valor("month")}-${valor("day")}`;
}

/**
 * Bono vigente en `instante`: `desde <= día <= hasta` con día en Europe/Madrid, ambos inclusivos.
 * Devuelve null si no hay ninguno.
 */
export function bonoVigente(bonos: Bono[], instante: Date): Bono | null {
  const dia = diaMadrid(instante);
  return bonos.find((b) => b.desde <= dia && dia <= b.hasta) ?? null;
}
