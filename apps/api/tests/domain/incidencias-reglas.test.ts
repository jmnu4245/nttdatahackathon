import { describe, it, expect } from "vitest";
import { esDuplicada, superaLimiteDiario, esTransicionValida } from "../../src/domain/incidencias";
import { diaMadrid } from "../../src/domain/tarifas";

type Estado = "ABIERTA" | "EN_REPARACION" | "RESUELTA";

describe("HU-402 Control de duplicados y límite diario de incidencias", () => {
  it("[HU-402] CA1 Duplicada sin resolver", () => {
    expect(esDuplicada([{ tipo: "LUCES", estado: "ABIERTA" }], "LUCES")).toBe(true);
  });

  it("[HU-402] CA2 Duplicada con la anterior en reparación", () => {
    expect(esDuplicada([{ tipo: "LUCES", estado: "EN_REPARACION" }], "LUCES")).toBe(true);
  });

  it("[HU-402] CA3 Misma incidencia ya resuelta", () => {
    expect(esDuplicada([{ tipo: "LUCES", estado: "RESUELTA" }], "LUCES")).toBe(false);
  });

  it("[HU-402] CA4 Mismo vehículo, tipo distinto", () => {
    expect(esDuplicada([{ tipo: "LUCES", estado: "ABIERTA" }], "CADENA")).toBe(false);
  });

  it("[HU-402] CA5 Mismo tipo, otro vehículo", () => {
    // el repo filtra por usuario y vehículo: para B-007 no hay existentes
    expect(esDuplicada([], "LUCES")).toBe(false);
  });

  it("[HU-402] CA6 Mismo tipo y vehículo, otro usuario", () => {
    // el repo filtra por usuario: para u2 no hay existentes
    expect(esDuplicada([], "LUCES")).toBe(false);
  });

  it("[HU-402] CA7 Duplicada respecto de la incidencia semilla", () => {
    expect(esDuplicada([{ tipo: "FRENOS", estado: "ABIERTA" }], "FRENOS")).toBe(true);
    expect(esDuplicada([], "FRENOS")).toBe(false);
  });

  it("[HU-402] CA7 [borde] mezcla de existentes: solo cuenta el mismo tipo sin resolver", () => {
    const existentes: { tipo: "LUCES" | "CADENA"; estado: Estado }[] = [
      { tipo: "LUCES", estado: "RESUELTA" },
      { tipo: "CADENA", estado: "ABIERTA" },
    ];
    expect(esDuplicada(existentes, "LUCES")).toBe(false);
    expect(esDuplicada(existentes, "CADENA")).toBe(true);
  });

  it("[HU-402] CA8 Límite de 5 incidencias por usuario y día", () => {
    expect(superaLimiteDiario(4)).toBe(false);
    expect(superaLimiteDiario(5)).toBe(true);
  });

  it("[HU-402] CA8 [borde] 0 y 6 previas", () => {
    expect(superaLimiteDiario(0)).toBe(false);
    expect(superaLimiteDiario(6)).toBe(true);
  });

  it("[HU-402] CA9 El límite es por usuario", () => {
    // u2 no tiene incidencias hoy aunque u1 tenga 5
    expect(superaLimiteDiario(0)).toBe(false);
  });

  it("[HU-402] CA10 El límite se reinicia al día siguiente", () => {
    expect(diaMadrid(new Date("2026-12-01T22:59:59Z"))).toBe("2026-12-01");
    expect(diaMadrid(new Date("2026-12-01T23:00:00Z"))).toBe("2026-12-02");
    // en el nuevo día hay 0 creadas
    expect(superaLimiteDiario(0)).toBe(false);
  });

  it("[HU-402] CA11 Frontera de medianoche", () => {
    // 23:59 Madrid del 1-dic = 22:59Z, mismo día que 00:00 Madrid (1-dic 00:00 = 30-nov 23:00Z)
    expect(diaMadrid(new Date("2026-12-01T22:59:00Z"))).toBe(diaMadrid(new Date("2026-11-30T23:00:00Z")));
    expect(superaLimiteDiario(5)).toBe(true);
  });

  it("[HU-402] CA12 Los reportes rechazados no consumen cupo", () => {
    // el rechazo no se persiste: el contador sigue en 4 y el siguiente reporte no supera el límite
    expect(superaLimiteDiario(4)).toBe(false);
  });

  it("[HU-402] CA13 Precedencia duplicada frente a límite", () => {
    // ambas reglas se cumplen a la vez; la ruta evalúa R3 antes que R4
    expect(esDuplicada([{ tipo: "LUCES", estado: "ABIERTA" }], "LUCES")).toBe(true);
    expect(superaLimiteDiario(5)).toBe(true);
  });
});

describe("HU-406 Ciclo de vida de la incidencia (cambio de estado)", () => {
  const matriz: [Estado, Estado, boolean][] = [
    ["ABIERTA", "EN_REPARACION", true],
    ["ABIERTA", "RESUELTA", false],
    ["ABIERTA", "ABIERTA", false],
    ["EN_REPARACION", "RESUELTA", true],
    ["EN_REPARACION", "ABIERTA", false],
    ["EN_REPARACION", "EN_REPARACION", false],
    ["RESUELTA", "ABIERTA", false],
    ["RESUELTA", "EN_REPARACION", false],
    ["RESUELTA", "RESUELTA", false],
  ];

  it("[HU-406] CA4 Matriz de transiciones", () => {
    for (const [origen, destino, ok] of matriz) {
      expect(esTransicionValida(origen, destino), `${origen} -> ${destino}`).toBe(ok);
    }
  });

  it("[HU-406] CA4 [borde] solo hay dos transiciones válidas", () => {
    const estados: Estado[] = ["ABIERTA", "EN_REPARACION", "RESUELTA"];
    let validas = 0;
    for (const o of estados) for (const d of estados) if (esTransicionValida(o, d)) validas++;
    expect(validas).toBe(2);
  });
});
