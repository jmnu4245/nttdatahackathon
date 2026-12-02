import { describe, it, expect } from "vitest";
import { formatEuros } from "../src/lib/formatEuros";

const TABLA: ReadonlyArray<readonly [number, string]> = [
  [0, "0,00 €"],
  [5, "0,05 €"],
  [100, "1,00 €"],
  [150, "1,50 €"],
  [1999, "19,99 €"],
  [99900, "999,00 €"],
  [100000, "1.000,00 €"],
  [123456, "1.234,56 €"],
];

describe("HU-104 Importes en céntimos y formato en euros", () => {
  it("[HU-104] CA1 Formato de importes", () => {
    for (const [centimos, texto] of TABLA) {
      expect(formatEuros(centimos)).toBe(texto);
    }
  });

  it("[HU-104] CA1 [borde] 99999 céntimos (justo bajo 1.000) sin punto de millar", () => {
    expect(formatEuros(99999)).toBe("999,99 €");
  });

  it("[HU-104] CA1 [borde] 100001 céntimos (justo sobre 1.000) con punto de millar", () => {
    expect(formatEuros(100001)).toBe("1.000,01 €");
  });

  it("[HU-104] CA1 [borde] 1 céntimo", () => {
    expect(formatEuros(1)).toBe("0,01 €");
  });

  it("[HU-104] CA1 [borde] millones agrupan cada tres cifras", () => {
    expect(formatEuros(123456789)).toBe("1.234.567,89 €");
  });

  it("[HU-104] CA5 Formato español sin NBSP", () => {
    for (const [centimos] of TABLA) {
      const texto = formatEuros(centimos);
      expect(texto).not.toContain(" ");
      expect(texto).not.toContain(" ");
      expect(texto.endsWith(" €")).toBe(true);
      expect(texto.charAt(texto.length - 2)).toBe(" ");
    }
  });

  it("[HU-104] CA5 [borde] un único espacio, solo U+0020, antes de €", () => {
    const texto = formatEuros(123456);
    expect(texto).toBe("1.234,56 €");
    expect(texto.match(/\s/g)).toEqual([" "]);
  });
});
