import { describe, it, expect } from "vitest";
import { assertCentimos, sumarCentimos } from "../src/domain/importes";
import { AppError } from "../src/errors";

function capturar(fn: () => unknown): unknown {
  try {
    fn();
  } catch (e) {
    return e;
  }
  return undefined;
}

describe("HU-104 Importes en céntimos y formato en euros", () => {
  it("[HU-104] CA2 Almacenamiento y API en céntimos enteros", () => {
    for (const n of [0, 5, 100, 1999, 123456]) {
      const r = assertCentimos(n);
      expect(r).toBe(n);
      expect(Number.isInteger(r)).toBe(true);
    }
  });

  it("[HU-104] CA2 [borde] un entero escrito con decimales (2.0) es entero válido", () => {
    expect(assertCentimos(2.0)).toBe(2);
  });

  it("[HU-104] CA3 Sin errores de coma flotante", () => {
    // 0.1 + 0.2 en euros daría 0.30000000000000004; en céntimos es exacto
    expect(sumarCentimos(10, 20)).toBe(30);
    expect(Number.isInteger(sumarCentimos(10, 20))).toBe(true);
    expect(sumarCentimos(1999, 1, 99900)).toBe(101900);
  });

  it("[HU-104] CA3 [borde] suma sin argumentos es 0 y con uno devuelve el mismo", () => {
    expect(sumarCentimos()).toBe(0);
    expect(sumarCentimos(7)).toBe(7);
  });

  it("[HU-104] CA4 Importe no entero rechazado", () => {
    const err = capturar(() => assertCentimos(1.5));
    expect(err).toBeInstanceOf(AppError);
    expect((err as AppError).code).toBe("PARAMETRO_INVALIDO");
    expect((err as AppError).status).toBe(422);
  });

  it("[HU-104] CA4 [borde] 1.0000001, NaN e Infinity se rechazan", () => {
    for (const n of [1.0000001, NaN, Infinity, -Infinity, -0.5]) {
      const err = capturar(() => assertCentimos(n));
      expect(err).toBeInstanceOf(AppError);
      expect((err as AppError).code).toBe("PARAMETRO_INVALIDO");
    }
  });
});
