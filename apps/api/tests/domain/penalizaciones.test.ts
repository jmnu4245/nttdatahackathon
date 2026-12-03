import { describe, it, expect } from "vitest";
import { calcularBloqueo, contarExcesos30d } from "../../src/domain/penalizaciones";

const iso = (s: string) => new Date(s);

describe("HU-305 Penalización: bloqueo por excesos repetidos", () => {
  it("[HU-305] CA1 Bloqueo de u3", () => {
    const r = calcularBloqueo([iso("2026-11-02T13:30:00.000Z"), iso("2026-11-20T13:30:00.000Z")]);
    expect(r?.toISOString()).toBe("2026-11-27T13:30:00.000Z");
  });

  it("[HU-305] CA1 [borde] lista vacía no bloquea", () => {
    expect(calcularBloqueo([])).toBeNull();
  });

  it("[HU-305] CA4 Un solo exceso no bloquea", () => {
    expect(calcularBloqueo([iso("2026-11-26T10:00:00.000Z")])).toBeNull();
  });

  it("[HU-305] CA5 Dos excesos fuera de la ventana de 30 días", () => {
    expect(calcularBloqueo([iso("2026-09-01T10:00:00.000Z"), iso("2026-11-20T10:00:00.000Z")])).toBeNull();
  });

  it("[HU-305] CA5 [borde] 30 días y 1 ms de diferencia no cuenta", () => {
    const ultimo = iso("2026-12-01T10:00:00.000Z");
    const previo = new Date(ultimo.getTime() - 30 * 24 * 3600_000 - 1);
    expect(calcularBloqueo([previo, ultimo])).toBeNull();
  });

  it("[HU-305] CA6 El segundo exceso activa el bloqueo al devolver", () => {
    const r = calcularBloqueo([iso("2026-11-20T10:00:00.000Z"), iso("2026-12-01T10:00:00.000Z")]);
    expect(r?.toISOString()).toBe("2026-12-08T10:00:00.000Z");
  });

  it("[HU-305] CA6 [borde] el orden de la lista no importa", () => {
    const r = calcularBloqueo([iso("2026-12-01T10:00:00.000Z"), iso("2026-11-20T10:00:00.000Z")]);
    expect(r?.toISOString()).toBe("2026-12-08T10:00:00.000Z");
  });

  it("[HU-305] CA7 Frontera de 30 días", () => {
    const r = calcularBloqueo([iso("2026-11-01T10:00:00.000Z"), iso("2026-12-01T10:00:00.000Z")]);
    expect(r?.toISOString()).toBe("2026-12-08T10:00:00.000Z");
  });

  it("[HU-305] CA8 Tres excesos", () => {
    const ultimo = iso("2026-12-01T10:00:00.000Z");
    const r = calcularBloqueo([iso("2026-11-10T10:00:00.000Z"), iso("2026-11-20T10:00:00.000Z"), ultimo]);
    expect(r?.toISOString()).toBe("2026-12-08T10:00:00.000Z");
  });

  it("[HU-305] CA8 [borde] dos excesos antiguos y uno reciente fuera de ventana de los otros no bloquea", () => {
    const r = calcularBloqueo([
      iso("2026-08-01T10:00:00.000Z"),
      iso("2026-09-01T10:00:00.000Z"),
      iso("2026-12-01T10:00:00.000Z"),
    ]);
    expect(r).toBeNull();
  });

  it("[HU-305] CA9 Los excesos se identifican por la hora de devolución", () => {
    // Préstamo iniciado 2026-11-19T21:00Z, devuelto 2026-11-20T11:00Z (fin = fecha del exceso)
    const fin = iso("2026-11-20T11:00:00.000Z");
    const r = calcularBloqueo([iso("2026-11-05T10:00:00.000Z"), fin]);
    expect(r?.toISOString()).toBe("2026-11-27T11:00:00.000Z");
  });

  it("[HU-305] CA9 [borde] contarExcesos30d cuenta con ventana inclusiva respecto a now", () => {
    const now = iso("2026-12-01T10:00:00.000Z");
    expect(contarExcesos30d([iso("2026-11-01T10:00:00.000Z")], now)).toBe(1);
    expect(contarExcesos30d([iso("2026-11-01T09:59:59.999Z")], now)).toBe(0);
    expect(contarExcesos30d([], now)).toBe(0);
    expect(
      contarExcesos30d(
        [iso("2026-09-01T10:00:00.000Z"), iso("2026-11-20T10:00:00.000Z"), iso("2026-11-30T10:00:00.000Z")],
        now,
      ),
    ).toBe(2);
  });
});
