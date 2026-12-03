import { describe, it, expect } from "vitest";
import { ordenarCola, calcularDisponibilidad, ventana7d } from "../../src/domain/incidencias";

type Item = { id: string; gravedad: "GRAVE" | "LEVE"; creadaEn: string };

describe("HU-405 Cola de incidencias del operario (dominio)", () => {
  it("[HU-405] CA4 Grave antes que leve aunque sea más reciente", () => {
    const items: Item[] = [
      { id: "L1", gravedad: "LEVE", creadaEn: "2026-11-30T09:00:00.000Z" },
      { id: "INC-001", gravedad: "GRAVE", creadaEn: "2026-11-29T09:00:00.000Z" },
      { id: "G2", gravedad: "GRAVE", creadaEn: "2026-12-01T09:00:00.000Z" },
    ];
    expect(ordenarCola(items).map((i) => i.id)).toEqual(["INC-001", "G2", "L1"]);
  });

  it("[HU-405] CA5 Misma gravedad ordenada por antigüedad", () => {
    const items: Item[] = [
      { id: "B-004", gravedad: "LEVE", creadaEn: "2026-12-01T09:30:00.000Z" },
      { id: "B-012", gravedad: "LEVE", creadaEn: "2026-12-01T09:10:00.000Z" },
    ];
    expect(ordenarCola(items).map((i) => i.id)).toEqual(["B-012", "B-004"]);
  });

  it("[HU-405] CA5 [borde] compara por instante y no por texto", () => {
    const items: Item[] = [
      { id: "A", gravedad: "LEVE", creadaEn: "2026-12-01T09:00:00.000Z" },
      { id: "B", gravedad: "LEVE", creadaEn: "2026-12-01T08:59:59.999Z" },
    ];
    expect(ordenarCola(items).map((i) => i.id)).toEqual(["B", "A"]);
  });

  it("[HU-405] CA6 Empate exacto de creadaEn", () => {
    const f = "2026-12-01T09:00:00.000Z";
    const a: Item[] = [
      { id: "Z", gravedad: "LEVE", creadaEn: f },
      { id: "A", gravedad: "LEVE", creadaEn: f },
      { id: "M", gravedad: "LEVE", creadaEn: f },
    ];
    const r1 = ordenarCola(a).map((i) => i.id);
    const r2 = ordenarCola([...a].reverse()).map((i) => i.id);
    expect(r1).toEqual(["A", "M", "Z"]);
    expect(r2).toEqual(r1);
  });

  it("[HU-405] CA6 [borde] no muta la entrada", () => {
    const items: Item[] = [
      { id: "L1", gravedad: "LEVE", creadaEn: "2026-12-01T09:00:00.000Z" },
      { id: "G1", gravedad: "GRAVE", creadaEn: "2026-12-01T10:00:00.000Z" },
    ];
    const copia = structuredClone(items);
    ordenarCola(items);
    expect(items).toEqual(copia);
  });
});

describe("HU-408 API del panel de indicadores de flota (dominio)", () => {
  it("[HU-408] CA4 Los averiados salen del denominador", () => {
    expect(calcularDisponibilidad(70, 80, 2)).toBe(89.7);
  });

  it("[HU-408] CA5 Redondeo a 1 decimal", () => {
    expect(calcularDisponibilidad(2, 3, 0)).toBe(66.7);
  });

  it("[HU-408] CA5 [borde] 100 % y 79 de 79", () => {
    expect(calcularDisponibilidad(79, 80, 1)).toBe(100);
    expect(calcularDisponibilidad(78, 80, 1)).toBe(98.7);
  });

  it("[HU-408] CA6 Ningún vehículo disponible", () => {
    expect(calcularDisponibilidad(0, 5, 1)).toBe(0);
  });

  it("[HU-408] CA7 Todos averiados", () => {
    expect(calcularDisponibilidad(0, 4, 4)).toBe(0);
  });

  it("[HU-408] CA7 [borde] flota vacía no lanza ni da NaN", () => {
    expect(calcularDisponibilidad(0, 0, 0)).toBe(0);
  });

  it("[HU-408] CA15 Frontera de la ventana de 7 días", () => {
    const now = new Date("2026-12-01T08:10:00.000Z");
    const { desde, hasta } = ventana7d(now);
    expect(desde.toISOString()).toBe("2026-11-24T08:10:00.000Z");
    expect(hasta.toISOString()).toBe("2026-12-01T08:10:00.000Z");
  });

  it("[HU-408] CA15 [borde] extremos inclusivos: 09:09 fuera, 09:10 dentro", () => {
    const now = new Date("2026-12-01T08:10:00.000Z");
    const { desde, hasta } = ventana7d(now);
    const dentro = (iso: string) => {
      const t = Date.parse(iso);
      return t >= desde.getTime() && t <= hasta.getTime();
    };
    expect(dentro("2026-11-24T08:09:00.000Z")).toBe(false);
    expect(dentro("2026-11-24T08:10:00.000Z")).toBe(true);
    expect(dentro("2026-12-01T08:10:00.000Z")).toBe(true);
  });

  it("[HU-408] CA15 [borde] es 7x24h exactas aunque cambie el huso horario", () => {
    const now = new Date("2026-10-28T12:00:00.000Z");
    expect(ventana7d(now).desde.getTime()).toBe(now.getTime() - 7 * 24 * 3600_000);
  });
});
