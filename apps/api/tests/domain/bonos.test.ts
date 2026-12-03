import { describe, it, expect } from "vitest";
import { calcularHasta, solapa, validarContratacion } from "../../src/domain/bonos";

type BonoT = { id: string; usuarioId: string; tipo: "BASICO" | "PLUS"; desde: string; hasta: string };

const bono = (tipo: "BASICO" | "PLUS", desde: string, hasta: string, usuarioId = "u2"): BonoT => ({
  id: `b-${desde}`,
  usuarioId,
  tipo,
  desde,
  hasta,
});

function capturar(fn: () => unknown): { code?: string } | null {
  try {
    fn();
    return null;
  } catch (e) {
    return e as { code?: string };
  }
}

describe("HU-306 Contratar un bono (dominio)", () => {
  it("[HU-306] CA1 Contratación correcta", () => {
    const r = validarContratacion({ hoy: "2026-12-01", tipo: "PLUS", desde: "2026-12-01", existentes: [] });
    expect(r).toEqual({ tipo: "PLUS", desde: "2026-12-01", hasta: "2026-12-30" });
    expect(calcularHasta("2026-12-01")).toBe("2026-12-30");
  });

  it("[HU-306] CA2 Bono con inicio futuro", () => {
    const r = validarContratacion({ hoy: "2026-12-01", tipo: "BASICO", desde: "2026-12-10", existentes: [] });
    expect(r).toEqual({ tipo: "BASICO", desde: "2026-12-10", hasta: "2027-01-08" });
  });

  it("[HU-306] CA3 Fecha pasada", () => {
    const e = capturar(() =>
      validarContratacion({ hoy: "2026-12-01", tipo: "PLUS", desde: "2026-11-30", existentes: [] }),
    );
    expect(e?.code).toBe("FECHA_NO_PERMITIDA");
  });

  it("[HU-306] CA4 Bono solapado con uno vigente", () => {
    const e = capturar(() =>
      validarContratacion({
        hoy: "2026-12-01",
        tipo: "BASICO",
        desde: "2026-12-10",
        existentes: [bono("PLUS", "2026-11-15", "2026-12-14")],
      }),
    );
    expect(e?.code).toBe("BONO_YA_ACTIVO");
  });

  it("[HU-306] CA5 Mismo día de fin del bono vigente", () => {
    const e = capturar(() =>
      validarContratacion({
        hoy: "2026-12-01",
        tipo: "PLUS",
        desde: "2026-12-14",
        existentes: [bono("PLUS", "2026-11-15", "2026-12-14")],
      }),
    );
    expect(e?.code).toBe("BONO_YA_ACTIVO");
  });

  it("[HU-306] CA6 Día siguiente al fin del bono vigente", () => {
    const r = validarContratacion({
      hoy: "2026-12-01",
      tipo: "PLUS",
      desde: "2026-12-15",
      existentes: [bono("PLUS", "2026-11-15", "2026-12-14")],
    });
    expect(r.hasta).toBe("2027-01-13");
  });

  it("[HU-306] CA7 Solapamiento con un bono futuro", () => {
    const e = capturar(() =>
      validarContratacion({
        hoy: "2026-12-01",
        tipo: "PLUS",
        desde: "2026-12-01",
        existentes: [bono("BASICO", "2026-12-20", "2027-01-18", "u1")],
      }),
    );
    expect(e?.code).toBe("BONO_YA_ACTIVO");
  });

  it("[HU-306] CA8 Un bono caducado no bloquea", () => {
    const r = validarContratacion({
      hoy: "2026-12-01",
      tipo: "PLUS",
      desde: "2026-12-01",
      existentes: [bono("BASICO", "2026-11-01", "2026-11-30", "u3")],
    });
    expect(r).toEqual({ tipo: "PLUS", desde: "2026-12-01", hasta: "2026-12-30" });
  });

  it("[HU-306] CA11 Bono cuenta desde hoy (fin de mes)", () => {
    expect(calcularHasta("2027-01-31")).toBe("2027-03-01");
    const r = validarContratacion({ hoy: "2027-01-31", tipo: "BASICO", desde: "2027-01-31", existentes: [] });
    expect(r.hasta).toBe("2027-03-01");
  });

  it("[HU-306] CA12 Tipo inválido", () => {
    for (const tipo of ["BONO_PLUS", "plus", "", null, undefined, 5]) {
      const e = capturar(() =>
        validarContratacion({ hoy: "2026-12-01", tipo, desde: "2026-12-01", existentes: [] }),
      );
      expect(e?.code).toBe("PARAMETRO_INVALIDO");
    }
  });

  it("[HU-306] CA13 Fecha inválida", () => {
    for (const desde of ["01/12/2026", "2026-13-01", "2026-12-1", "", null, undefined, 20261201]) {
      const e = capturar(() =>
        validarContratacion({ hoy: "2026-12-01", tipo: "PLUS", desde, existentes: [] }),
      );
      expect(e?.code).toBe("PARAMETRO_INVALIDO");
    }
  });

  it("[HU-306] CA13 [borde] fecha inexistente de calendario", () => {
    const e = capturar(() =>
      validarContratacion({ hoy: "2026-12-01", tipo: "PLUS", desde: "2026-02-30", existentes: [] }),
    );
    expect(e?.code).toBe("PARAMETRO_INVALIDO");
  });

  it("[HU-306] CA3 [borde] desde = hoy no es pasado", () => {
    const r = validarContratacion({ hoy: "2026-12-01", tipo: "BASICO", desde: "2026-12-01", existentes: [] });
    expect(r.desde).toBe("2026-12-01");
  });

  it("[HU-306] CA12 [borde] PARAMETRO_INVALIDO antes que FECHA_NO_PERMITIDA", () => {
    const e = capturar(() =>
      validarContratacion({ hoy: "2026-12-01", tipo: "XX", desde: "2026-11-30", existentes: [] }),
    );
    expect(e?.code).toBe("PARAMETRO_INVALIDO");
  });

  it("[HU-306] CA3 [borde] FECHA_NO_PERMITIDA antes que BONO_YA_ACTIVO", () => {
    const e = capturar(() =>
      validarContratacion({
        hoy: "2026-12-01",
        tipo: "PLUS",
        desde: "2026-11-30",
        existentes: [bono("PLUS", "2026-11-15", "2026-12-14")],
      }),
    );
    expect(e?.code).toBe("FECHA_NO_PERMITIDA");
  });

  it("[HU-306] CA4 [borde] solapa con cualquiera de varios existentes", () => {
    const e = capturar(() =>
      validarContratacion({
        hoy: "2026-12-01",
        tipo: "PLUS",
        desde: "2026-12-01",
        existentes: [bono("BASICO", "2026-10-01", "2026-10-30"), bono("PLUS", "2026-12-30", "2027-01-28")],
      }),
    );
    expect(e?.code).toBe("BONO_YA_ACTIVO");
  });

  it("[HU-306] CA7 [borde] solapa: extremos inclusivos y adyacencia", () => {
    const a = { desde: "2026-12-01", hasta: "2026-12-30" };
    expect(solapa(a, { desde: "2026-12-30", hasta: "2027-01-28" })).toBe(true);
    expect(solapa(a, { desde: "2026-12-31", hasta: "2027-01-29" })).toBe(false);
    expect(solapa(a, { desde: "2026-11-02", hasta: "2026-12-01" })).toBe(true);
    expect(solapa(a, { desde: "2026-11-01", hasta: "2026-11-30" })).toBe(false);
    expect(solapa(a, { desde: "2026-12-10", hasta: "2026-12-12" })).toBe(true);
    expect(solapa({ desde: "2026-12-10", hasta: "2026-12-12" }, a)).toBe(true);
  });

  it("[HU-306] CA11 [borde] calcularHasta cruza año y febrero", () => {
    expect(calcularHasta("2026-12-03")).toBe("2027-01-01");
    expect(calcularHasta("2027-02-01")).toBe("2027-03-02");
    expect(calcularHasta("2028-02-01")).toBe("2028-03-01");
  });
});
