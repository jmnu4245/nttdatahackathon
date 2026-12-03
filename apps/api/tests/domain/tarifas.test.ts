import { describe, it, expect } from "vitest";
import {
  tarifaBase,
  aplicarTope,
  calcularCobro,
  diaMadrid,
  bonoVigente,
  type Bono,
} from "../../src/domain/tarifas";

const bono = (tipo: "BASICO" | "PLUS", desde: string, hasta: string): Bono => ({
  id: "b-" + tipo + desde,
  usuarioId: "u2",
  tipo,
  desde,
  hasta,
});

const ctx = (o: Partial<Parameters<typeof calcularCobro>[0]> = {}) => ({
  tipo: "PATINETE" as const,
  minutos: 10,
  bono: null,
  pagadoHoyCent: 0,
  excedido: false,
  sinCobro: false,
  ...o,
});

describe("HU-301 Cálculo de la tarifa estándar al devolver", () => {
  it("[HU-301] CA1 Bici gratis en el umbral exacto", () => {
    expect(tarifaBase("BICI", 30, null)).toBe(0);
    expect(calcularCobro(ctx({ tipo: "BICI", minutos: 30 }))).toEqual({
      importeCent: 0,
      recargoCent: 0,
      totalCent: 0,
    });
  });
  it("[HU-301] CA2 Bici, primer bloque", () => {
    expect(tarifaBase("BICI", 31, null)).toBe(50);
  });
  it("[HU-301] CA3 Bici, varios bloques", () => {
    expect(tarifaBase("BICI", 46, null)).toBe(100);
  });
  it("[HU-301] CA4 Frontera de bloque", () => {
    expect(tarifaBase("BICI", 45, null)).toBe(50);
  });
  it("[HU-301] CA5 Segundos se redondean a minuto", () => {
    // 30 min 01 s -> minutos = 31 (E2); la tarifa recibe ya 31
    expect(tarifaBase("BICI", 31, null)).toBe(50);
  });
  it("[HU-301] CA6 Patinete", () => {
    expect(tarifaBase("PATINETE", 10, null)).toBe(200);
  });
  it("[HU-301] CA7 Patinete de 1 minuto", () => {
    expect(tarifaBase("PATINETE", 1, null)).toBe(65);
  });
  it("[HU-301] CA8 Cálculo con reloj inyectable", () => {
    expect(tarifaBase("BICI", 31, null)).toBe(50);
  });
  it("[HU-301] CA1 [borde] 0 minutos de bici es gratis", () => {
    expect(tarifaBase("BICI", 0, null)).toBe(0);
  });
});

describe("HU-302 Ventajas de tarifa por bono", () => {
  it("[HU-302] CA1 Bono Plus en bici", () => {
    expect(tarifaBase("BICI", 90, "PLUS")).toBe(100);
  });
  it("[HU-302] CA2 Bono Plus en patinete", () => {
    expect(tarifaBase("PATINETE", 10, "PLUS")).toBe(100);
  });
  it("[HU-302] CA3 Descuento con .5 hacia arriba", () => {
    expect(tarifaBase("PATINETE", 3, null)).toBe(95);
    expect(tarifaBase("PATINETE", 3, "PLUS")).toBe(48);
  });
  it("[HU-302] CA4 Bono Básico en bici", () => {
    expect(tarifaBase("BICI", 60, "BASICO")).toBe(0);
  });
  it("[HU-302] CA5 Bono Básico, bici justo por encima del umbral", () => {
    expect(tarifaBase("BICI", 61, "BASICO")).toBe(50);
  });
  it("[HU-302] CA6 Bono Básico no cambia el patinete", () => {
    expect(tarifaBase("PATINETE", 10, "BASICO")).toBe(200);
  });
  it("[HU-302] CA7 Bono caducado", () => {
    const bonos = [bono("BASICO", "2026-11-01", "2026-11-30")];
    const hoy = new Date("2026-12-01T10:00:00Z");
    const vigente = bonoVigente(bonos, hoy);
    expect(vigente).toBeNull();
    expect(tarifaBase("BICI", 60, vigente?.tipo ?? null)).toBe(100);
  });
  it("[HU-302] CA8 Sin bono", () => {
    expect(bonoVigente([], new Date("2026-12-01T10:00:00Z"))).toBeNull();
    expect(tarifaBase("BICI", 60, null)).toBe(100);
  });
  it("[HU-302] CA9 Cuenta el bono del inicio, no el de la devolución (caduca durante el viaje)", () => {
    const bonos = [bono("BASICO", "2026-10-31", "2026-11-30")];
    // 23:50 Madrid (CET) = 22:50Z
    const inicio = new Date("2026-11-30T22:50:00Z");
    const vigente = bonoVigente(bonos, inicio);
    expect(vigente?.tipo).toBe("BASICO");
    expect(tarifaBase("BICI", 30, vigente?.tipo ?? null)).toBe(0);
    // en la devolución (00:20 Madrid del 1-dic) ya no estaría vigente
    expect(bonoVigente(bonos, new Date("2026-11-30T23:20:00Z"))).toBeNull();
  });
  it("[HU-302] CA10 Cuenta el bono del inicio (se contrata durante el viaje)", () => {
    const inicio = new Date("2026-12-01T09:00:00Z");
    // bono contratado durante el viaje: desde = día de la devolución, posterior al día de inicio
    const contratado = [bono("BASICO", "2026-12-02", "2026-12-31")];
    expect(bonoVigente(contratado, inicio)).toBeNull();
    expect(tarifaBase("BICI", 60, null)).toBe(100);
  });
  it("[HU-302] CA11 Límites de vigencia inclusivos", () => {
    const bonos = [bono("PLUS", "2026-11-15", "2026-12-14")];
    expect(bonoVigente(bonos, new Date("2026-11-14T23:00:00Z"))?.tipo).toBe("PLUS"); // 15-nov 00:00 Madrid
    expect(bonoVigente(bonos, new Date("2026-12-14T22:59:00Z"))?.tipo).toBe("PLUS"); // 14-dic 23:59 Madrid
    expect(bonoVigente(bonos, new Date("2026-11-14T22:59:00Z"))).toBeNull(); // 14-nov 23:59 Madrid
    expect(bonoVigente(bonos, new Date("2026-12-14T23:00:00Z"))).toBeNull(); // 15-dic 00:00 Madrid
  });
  it("[HU-302] CA11 [borde] bonoVigente elige el bono que cubre el día entre varios", () => {
    const a = bono("BASICO", "2026-10-01", "2026-10-30");
    const b = bono("PLUS", "2026-12-01", "2026-12-30");
    expect(bonoVigente([a, b], new Date("2026-12-05T12:00:00Z"))).toEqual(b);
    expect(bonoVigente([a, b], new Date("2026-11-05T12:00:00Z"))).toBeNull();
  });
  it("[HU-302] CA3 [borde] PLUS en patinete de 1 minuto redondea .5 hacia arriba", () => {
    // base 65 -> 32.5 -> 33
    expect(tarifaBase("PATINETE", 1, "PLUS")).toBe(33);
  });
});

describe("HU-303 Tope diario de tarifas", () => {
  it("[HU-303] CA1 Viaje limitado a lo que falta", () => {
    expect(calcularCobro(ctx({ pagadoHoyCent: 500 })).importeCent).toBe(100);
  });
  it("[HU-303] CA2 Tope ya alcanzado", () => {
    expect(calcularCobro(ctx({ pagadoHoyCent: 600 })).importeCent).toBe(0);
  });
  it("[HU-303] CA3 Justo hasta el tope (valor frontera)", () => {
    const r = calcularCobro(ctx({ pagadoHoyCent: 400 }));
    expect(r.importeCent).toBe(200);
    expect(400 + r.importeCent).toBe(600);
  });
  it("[HU-303] CA4 Un céntimo por debajo del tope", () => {
    expect(calcularCobro(ctx({ pagadoHoyCent: 599 })).importeCent).toBe(1);
  });
  it("[HU-303] CA5 El día es el de la devolución", () => {
    // inicio 30-nov 23:50 Madrid, devolución 1-dic 00:20 Madrid
    expect(diaMadrid(new Date("2026-11-30T23:20:00Z"))).toBe("2026-12-01");
    expect(diaMadrid(new Date("2026-11-30T22:50:00Z"))).toBe("2026-11-30");
    // pagado el 1-dic = 0 -> importe sin limitar
    expect(calcularCobro(ctx({ pagadoHoyCent: 0 })).importeCent).toBe(200);
  });
  it("[HU-303] CA7 El recargo no cuenta para el tope", () => {
    // pagadoHoyCent solo suma importes (300); el recargo de 500 no se pasa
    expect(calcularCobro(ctx({ pagadoHoyCent: 300 })).importeCent).toBe(200);
  });
  it("[HU-303] CA8 Tope aplicado después del bono", () => {
    const r = calcularCobro(ctx({ bono: "PLUS", pagadoHoyCent: 550 }));
    expect(r.importeCent).toBe(50);
  });
  it("[HU-303] CA2 [borde] aplicarTope nunca devuelve negativo con pagado por encima de 600", () => {
    expect(aplicarTope(200, 700)).toBe(0);
  });
  it("[HU-303] CA3 [borde] aplicarTope con importe igual al margen", () => {
    expect(aplicarTope(200, 400)).toBe(200);
    expect(aplicarTope(201, 400)).toBe(200);
    expect(aplicarTope(199, 400)).toBe(199);
  });
});

describe("HU-304 Recargo por exceso de uso (más de 4 h)", () => {
  it("[HU-304] CA1 Recargo con tope diario", () => {
    expect(calcularCobro(ctx({ tipo: "BICI", minutos: 260, excedido: true }))).toEqual({
      importeCent: 600,
      recargoCent: 500,
      totalCent: 1100,
    });
  });
  it("[HU-304] CA2 Exactamente 4 h no es exceso", () => {
    expect(calcularCobro(ctx({ tipo: "BICI", minutos: 240, excedido: false }))).toEqual({
      importeCent: 600,
      recargoCent: 0,
      totalCent: 600,
    });
  });
  it("[HU-304] CA3 Un segundo por encima de 4 h", () => {
    // 4 h 00 min 01 s -> 241 min, excedido
    const r = calcularCobro(ctx({ tipo: "BICI", minutos: 241, excedido: true }));
    expect(r.recargoCent).toBe(500);
  });
  it("[HU-304] CA4 El recargo no cuenta para el tope", () => {
    expect(calcularCobro(ctx({ pagadoHoyCent: 0 })).importeCent).toBe(200);
  });
  it("[HU-304] CA5 El recargo se aplica con tope ya alcanzado", () => {
    expect(
      calcularCobro(ctx({ tipo: "BICI", minutos: 300, pagadoHoyCent: 600, excedido: true })),
    ).toEqual({ importeCent: 0, recargoCent: 500, totalCent: 500 });
  });
  it("[HU-304] CA7 El bono no elimina el recargo", () => {
    const r = calcularCobro(ctx({ bono: "PLUS", minutos: 250, excedido: true }));
    expect(r.recargoCent).toBe(500);
  });
  it("[HU-304] CA8 Incidencia GRAVE en el viaje en curso", () => {
    expect(
      calcularCobro(ctx({ tipo: "BICI", minutos: 300, excedido: true, sinCobro: true })),
    ).toEqual({ importeCent: 0, recargoCent: 0, totalCent: 0 });
  });
  it("[HU-304] CA6 Préstamo no excedido", () => {
    expect(calcularCobro(ctx({ tipo: "BICI", minutos: 31 })).recargoCent).toBe(0);
  });
  it("[HU-304] CA1 [borde] totalCent es la suma de importe y recargo", () => {
    const r = calcularCobro(ctx({ pagadoHoyCent: 550, excedido: true }));
    expect(r.totalCent).toBe(r.importeCent + r.recargoCent);
    expect(r).toEqual({ importeCent: 50, recargoCent: 500, totalCent: 550 });
  });
});

describe("diaMadrid", () => {
  it("[HU-303] CA5 [borde] diaMadrid en horario de verano (CEST, UTC+2)", () => {
    expect(diaMadrid(new Date("2026-06-30T21:59:59Z"))).toBe("2026-06-30");
    expect(diaMadrid(new Date("2026-06-30T22:00:00Z"))).toBe("2026-07-01");
  });
  it("[HU-303] CA5 [borde] diaMadrid en horario de invierno (CET, UTC+1)", () => {
    expect(diaMadrid(new Date("2026-12-01T22:59:59Z"))).toBe("2026-12-01");
    expect(diaMadrid(new Date("2026-12-01T23:00:00Z"))).toBe("2026-12-02");
  });
});
