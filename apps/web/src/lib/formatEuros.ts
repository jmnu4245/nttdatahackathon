// `useGrouping: 'always'` existe en runtime (fuerza el agrupado desde 1.000) pero no está tipado en TS: se castea el objeto de opciones.
const opcionesMiles: Record<string, unknown> = { useGrouping: 'always' };
const formatoMiles = new Intl.NumberFormat('es-ES', opcionesMiles as Intl.NumberFormatOptions);

// Intl genera NBSP (U+00A0) y NNBSP (U+202F) según la versión de ICU; se normalizan a espacio normal (U+0020).
function normalizarEspacios(texto: string): string {
  return texto.replace(/[  ]/g, ' ');
}

/**
 * Formatea un importe en céntimos enteros como texto en euros español:
 * coma decimal, punto de millar desde 1.000 y espacio normal antes de `€`.
 * Ejemplo: 123456 -> "1.234,56 €".
 */
export function formatEuros(centimos: number): string {
  const signo = centimos < 0 ? '-' : '';
  const absolutos = Math.abs(Math.trunc(centimos));
  const euros = Math.trunc(absolutos / 100);
  const restoCentimos = absolutos % 100;
  const parteCentimos = restoCentimos.toString().padStart(2, '0');
  const texto = `${signo}${formatoMiles.format(euros)},${parteCentimos} €`;
  return normalizarEspacios(texto);
}
