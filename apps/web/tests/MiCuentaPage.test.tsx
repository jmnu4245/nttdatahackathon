import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, waitFor, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { MiCuentaPage } from "../src/pages/MiCuentaPage";

const USUARIOS = [
  { id: "u1", nombre: "Laia", rol: "USUARIO" },
  { id: "u2", nombre: "Marc", rol: "USUARIO" },
  { id: "u3", nombre: "Nerea", rol: "USUARIO" },
  { id: "u4", nombre: "Pau", rol: "OPERARIO" },
  { id: "u5", nombre: "Joan", rol: "GESTOR" },
];

type Cuenta = {
  bono: { tipo: string; desde: string; hasta: string } | null;
  viajeEnCurso: { id: string; codigo: string; vehiculoId: string; inicio: string } | null;
  bloqueo: { hasta: string } | null;
  pagadoHoyCent: number;
  topeDiarioCent: number;
  excesos30dias: number;
  historial: Array<{
    id: string;
    codigo: string;
    vehiculoId: string;
    estacionOrigenId: string;
    estacionDestinoId: string;
    inicio: string;
    fin: string;
    minutos: number;
    importeCent: number;
    recargoCent: number;
    totalCent: number;
    bonoAplicado: string | null;
  }>;
};

function cuentaBase(parcial: Partial<Cuenta> = {}): Cuenta {
  return {
    bono: null,
    viajeEnCurso: null,
    bloqueo: null,
    pagadoHoyCent: 0,
    topeDiarioCent: 600,
    excesos30dias: 0,
    historial: [],
    ...parcial,
  };
}

function prestamo(p: Partial<Cuenta["historial"][number]>): Cuenta["historial"][number] {
  return {
    id: "p-x",
    codigo: "BC-0000",
    vehiculoId: "B-001",
    estacionOrigenId: "ST-01",
    estacionDestinoId: "ST-02",
    inicio: "2026-12-01T09:00:00.000Z",
    fin: "2026-12-01T09:47:00.000Z",
    minutos: 47,
    importeCent: 100,
    recargoCent: 0,
    totalCent: 100,
    bonoAplicado: null,
    ...p,
  };
}

function simularApi(cuenta: Cuenta) {
  const fetchMock = vi.fn(async (input: unknown) => {
    const url = typeof input === "string" ? input : String((input as { url?: string }).url ?? input);
    const json = (body: unknown) =>
      new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json" } });
    if (/\/api\/usuarios\/[^/]+\/cuenta/.test(url)) return json(cuenta);
    if (/\/api\/usuarios(\?|$)/.test(url)) return json(USUARIOS);
    return new Response(JSON.stringify({ code: "RUTA_NO_ENCONTRADA", message: "no" }), {
      status: 404,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

async function abrir(cuenta: Cuenta) {
  simularApi(cuenta);
  render(
    <MemoryRouter initialEntries={["/cuenta"]}>
      <MiCuentaPage />
    </MemoryRouter>,
  );
  await screen.findByRole("heading", { name: /Mi cuenta/ });
}

function texto(): string {
  return (document.body.textContent ?? "").replace(/ | /g, " ").replace(/\s+/g, " ");
}

async function esperarTexto(sub: string) {
  await waitFor(() => expect(texto()).toContain(sub));
}

function fechaRe(y: number, m: number, d: number): RegExp {
  const dd = String(d).padStart(2, "0");
  const mm = String(m).padStart(2, "0");
  const meses = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre"];
  return new RegExp(
    `${y}-${mm}-${dd}|\\b0?${d}/0?${m}/${y}\\b|\\b0?${d} de ${meses[m - 1]}( de ${y})?|${d}\\.${m}\\.${y}`,
    "i",
  );
}

describe("HU-308 Vista «Mi cuenta» (interfaz)", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("[HU-308] CA1 Cabecera con el usuario", async () => {
    await abrir(cuentaBase());
    await screen.findByRole("heading", { name: /Mi cuenta · Laia/ });
  });

  it("[HU-308] CA2 Sin bono", async () => {
    await abrir(cuentaBase({ bono: null }));
    await esperarTexto("Bono: ninguno");
  });

  it("[HU-308] CA2 [borde] con bono no se muestra «Bono: ninguno»", async () => {
    await abrir(cuentaBase({ bono: { tipo: "PLUS", desde: "2026-11-15", hasta: "2026-12-14" } }));
    await esperarTexto("PLUS");
    expect(texto()).not.toContain("Bono: ninguno");
  });

  it("[HU-308] CA3 Con bono", async () => {
    await abrir(cuentaBase({ bono: { tipo: "PLUS", desde: "2026-11-15", hasta: "2026-12-14" } }));
    await esperarTexto("PLUS");
    expect(texto()).toMatch(fechaRe(2026, 11, 15));
    expect(texto()).toMatch(fechaRe(2026, 12, 14));
  });

  it("[HU-308] CA4 Pagado hoy", async () => {
    await abrir(cuentaBase({ pagadoHoyCent: 500 }));
    await esperarTexto("Hoy has pagado 5,00 € de 6,00 € (tope diario)");
  });

  it("[HU-308] CA4 [borde] tope alcanzado (600 céntimos)", async () => {
    await abrir(cuentaBase({ pagadoHoyCent: 600 }));
    await esperarTexto("Hoy has pagado 6,00 € de 6,00 € (tope diario)");
  });

  it("[HU-308] CA4 [borde] nada pagado hoy (0 céntimos)", async () => {
    await abrir(cuentaBase({ pagadoHoyCent: 0 }));
    await esperarTexto("Hoy has pagado 0,00 € de 6,00 € (tope diario)");
  });

  it("[HU-308] CA5 Aviso de un exceso", async () => {
    await abrir(cuentaBase({ excesos30dias: 1 }));
    await esperarTexto("Llevas 1 exceso de uso en los últimos 30 días. Al segundo: 7 días bloqueada.");
  });

  it("[HU-308] CA12 Varios excesos sin bloqueo activo", async () => {
    vi.setSystemTime(new Date("2026-12-10T10:00:00Z"));
    await abrir(cuentaBase({ excesos30dias: 2, bloqueo: null }));
    await esperarTexto("Llevas 2 excesos de uso en los últimos 30 días.");
    expect(texto()).not.toContain("Al segundo");
  });

  it("[HU-308] CA12 [borde] tres excesos usan plural con N", async () => {
    await abrir(cuentaBase({ excesos30dias: 3, bloqueo: null }));
    await esperarTexto("Llevas 3 excesos de uso en los últimos 30 días.");
  });

  it("[HU-308] CA6 Sin excesos no hay aviso", async () => {
    await abrir(cuentaBase({ excesos30dias: 0 }));
    await esperarTexto("Bono: ninguno");
    expect(texto()).not.toMatch(/Llevas \d+ excesos? de uso/);
  });

  it("[HU-308] CA7 Bloqueo activo", async () => {
    vi.setSystemTime(new Date("2026-11-25T10:00:00Z"));
    await abrir(cuentaBase({ excesos30dias: 2, bloqueo: { hasta: "2026-11-27T13:30:00.000Z" } }));
    await waitFor(() => expect(texto()).toMatch(/bloquead/i));
    expect(texto()).toMatch(fechaRe(2026, 11, 27));
  });

  it("[HU-308] CA7 [borde] con bloqueo activo el aviso de excesos se sustituye", async () => {
    vi.setSystemTime(new Date("2026-11-25T10:00:00Z"));
    await abrir(cuentaBase({ excesos30dias: 2, bloqueo: { hasta: "2026-11-27T13:30:00.000Z" } }));
    await waitFor(() => expect(texto()).toMatch(/bloquead/i));
    expect(texto()).not.toContain("Llevas 2 excesos de uso en los últimos 30 días.");
  });

  it("[HU-308] CA8 Historial", async () => {
    const antiguo = prestamo({
      id: "p1",
      codigo: "BC-0001",
      vehiculoId: "B-001",
      estacionOrigenId: "ST-01",
      estacionDestinoId: "ST-02",
      inicio: "2026-11-30T09:00:00.000Z",
      fin: "2026-11-30T10:05:00.000Z",
      minutos: 65,
      totalCent: 150,
      importeCent: 150,
    });
    const reciente = prestamo({
      id: "p2",
      codigo: "BC-0002",
      vehiculoId: "S-002",
      estacionOrigenId: "ST-03",
      estacionDestinoId: "ST-04",
      inicio: "2026-12-01T09:00:00.000Z",
      fin: "2026-12-01T09:47:00.000Z",
      minutos: 47,
      totalCent: 250,
      importeCent: 250,
    });
    // la API entrega el más reciente primero
    await abrir(cuentaBase({ historial: [reciente, antiguo] }));
    await esperarTexto("BC-0002");
    const t = texto();
    for (const s of ["BC-0001", "S-002", "B-001", "ST-03", "ST-04", "ST-01", "ST-02", "47", "65", "2,50 €", "1,50 €"]) {
      expect(t).toContain(s);
    }
    expect(t).toMatch(fechaRe(2026, 12, 1));
    expect(t).toMatch(fechaRe(2026, 11, 30));
    expect(t.indexOf("BC-0002")).toBeLessThan(t.indexOf("BC-0001"));
  });

  it("[HU-308] CA8 [borde] el importe del historial es el total con recargo", async () => {
    const p = prestamo({ codigo: "BC-0003", importeCent: 0, recargoCent: 500, totalCent: 500 });
    await abrir(cuentaBase({ historial: [p] }));
    await esperarTexto("BC-0003");
    expect(texto()).toContain("5,00 €");
  });

  it("[HU-308] CA9 Historial vacío", async () => {
    await abrir(cuentaBase({ historial: [] }));
    await waitFor(() =>
      expect(texto()).toMatch(/(no (has|hay|tienes)|sin|aún no|todavía no|ningún)[^.]*(viajes?|préstamos?|historial)/i),
    );
  });

  it("[HU-308] CA10 Viaje en curso", async () => {
    await abrir(
      cuentaBase({
        viajeEnCurso: { id: "p9", codigo: "BC-0099", vehiculoId: "B-007", inicio: "2026-12-01T09:30:00.000Z" },
      }),
    );
    await esperarTexto("BC-0099");
    expect(texto()).toContain("B-007");
  });

  it("[HU-308] CA10 [borde] sin viaje en curso no se muestra ningún código de viaje", async () => {
    await abrir(cuentaBase({ viajeEnCurso: null }));
    await esperarTexto("Bono: ninguno");
    expect(texto()).not.toMatch(/BC-\d+/);
  });

  it("[HU-308] CA11 Importes y accesibilidad", async () => {
    await abrir(
      cuentaBase({
        pagadoHoyCent: 100,
        historial: [prestamo({ codigo: "BC-0005", totalCent: 100 })],
      }),
    );
    await esperarTexto("BC-0005");
    const t = texto();
    expect(t).toContain("1,00 €");
    expect(t).toContain("Hoy has pagado 1,00 € de 6,00 € (tope diario)");
    // castellano: sin importes con punto decimal
    expect(t).not.toMatch(/\d\.\d{2} ?€/);
    // todos los controles de formulario tienen etiqueta accesible
    const controles = document.body.querySelectorAll("input, select, textarea");
    controles.forEach((c) => {
      const id = c.getAttribute("id");
      const conLabel =
        c.getAttribute("aria-label") ||
        c.getAttribute("aria-labelledby") ||
        c.closest("label") ||
        (id && document.body.querySelector(`label[for="${id}"]`));
      expect(conLabel).toBeTruthy();
    });
  });
});
