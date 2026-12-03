import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { PanelPage } from "../src/pages/PanelPage";

const USUARIOS = [
  { id: "u1", nombre: "Laia Ferrer", rol: "USUARIO" },
  { id: "u2", nombre: "Marc Soler", rol: "USUARIO" },
  { id: "u3", nombre: "Nerea Climent", rol: "USUARIO" },
  { id: "u4", nombre: "Pau Gisbert", rol: "OPERARIO" },
  { id: "u5", nombre: "Joan Martí", rol: "GESTOR" },
];

type Inc = {
  id: string;
  vehiculoId: string;
  usuarioId: string;
  tipo: string;
  gravedad: "GRAVE" | "LEVE";
  descripcion: string;
  estado: "ABIERTA" | "EN_REPARACION" | "RESUELTA";
  creadaEn: string;
  resueltaEn: string | null;
};

const INC_SEMILLA: Inc = {
  id: "INC-001",
  vehiculoId: "B-060",
  usuarioId: "u2",
  tipo: "FRENOS",
  gravedad: "GRAVE",
  descripcion: "Freno trasero sin respuesta",
  estado: "ABIERTA",
  creadaEn: "2026-11-29T09:00:00.000Z",
  resueltaEn: null,
};

const INC_LEVE: Inc = {
  id: "INC-002",
  vehiculoId: "B-004",
  usuarioId: "u1",
  tipo: "LUCES",
  gravedad: "LEVE",
  descripcion: "Luz trasera fundida",
  estado: "ABIERTA",
  creadaEn: "2026-11-28T09:00:00.000Z",
  resueltaEn: null,
};

type Panel = {
  disponibilidadPct: number;
  viajesHoy: number;
  ingresosHoyCent: number;
  incidenciasAbiertas: { total: number; grave: number; leve: number };
  topEstaciones: { id: string; nombre: string; salidas: number }[];
};

const PANEL_SEMILLA: Panel = {
  disponibilidadPct: 100,
  viajesHoy: 0,
  ingresosHoyCent: 0,
  incidenciasAbiertas: { total: 1, grave: 1, leve: 0 },
  topEstaciones: [],
};

type Llamada = { url: string; method: string; body: unknown };

function json(status: number, body: unknown) {
  return new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });
}

function simularApi(opts: { panel?: Panel; incidencias?: Inc[] }) {
  const llamadas: Llamada[] = [];
  const incidencias = (opts.incidencias ?? []).map((i) => ({ ...i }));
  const fetchMock = vi.fn(async (input: unknown, init?: { method?: string; body?: unknown; headers?: unknown }) => {
    const url = typeof input === "string" ? input : String((input as { url?: string }).url ?? input);
    const method = (init?.method ?? "GET").toUpperCase();
    llamadas.push({ url, method, body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body });
    if (/\/api\/usuarios(\?|$)/.test(url)) return json(200, USUARIOS);
    if (/\/api\/panel/.test(url)) {
      return opts.panel ? json(200, opts.panel) : json(403, { code: "ROL_NO_AUTORIZADO", message: "no" });
    }
    const patch = url.match(/\/api\/incidencias\/([^/?]+)/);
    if (patch && method === "PATCH") {
      const inc = incidencias.find((i) => i.id === patch[1]);
      if (!inc) return json(404, { code: "INCIDENCIA_NO_ENCONTRADA", message: "no" });
      const { estado } = JSON.parse(String(init?.body)) as { estado: Inc["estado"] };
      inc.estado = estado;
      if (estado === "RESUELTA") inc.resueltaEn = "2026-12-01T09:10:00.000Z";
      return json(200, inc);
    }
    if (/\/api\/incidencias/.test(url) && method === "GET") {
      if (!opts.incidencias) return json(403, { code: "ROL_NO_AUTORIZADO", message: "no" });
      const m = url.match(/estado=([A-Z_]+)/);
      const lista = m ? incidencias.filter((i) => i.estado === m[1]) : incidencias;
      const orden = [...lista].sort(
        (a, b) =>
          Number(b.gravedad === "GRAVE") - Number(a.gravedad === "GRAVE") ||
          Date.parse(a.creadaEn) - Date.parse(b.creadaEn),
      );
      return json(200, orden);
    }
    return json(404, { code: "RUTA_NO_ENCONTRADA", message: "no" });
  });
  vi.stubGlobal("fetch", fetchMock);
  return llamadas;
}

// La clave exacta de localStorage la fija el cliente (HU-007); se rellenan las candidatas habituales.
function fijarUsuario(id: string) {
  for (const k of ["userId", "X-User-Id", "usuarioId", "usuario", "user-id", "bicicampus.userId", "bicicampus:userId", "bicicampus-user-id", "bicicampus.usuario", "bicicampus_user_id", "bicicampus.userid"]) {
    localStorage.setItem(k, id);
  }
}

async function abrir(usuario: string) {
  fijarUsuario(usuario);
  render(
    <MemoryRouter initialEntries={["/panel"]}>
      <PanelPage />
    </MemoryRouter>,
  );
}

function texto(): string {
  return (document.body.textContent ?? "").replace(/ | /g, " ").replace(/\s+/g, " ");
}

function compacto(): string {
  return texto().replace(/\s/g, "");
}

async function esperarCompacto(sub: string) {
  const s = sub.replace(/\s/g, "");
  await waitFor(() => expect(compacto()).toContain(s));
}

describe("HU-410 Interfaz del panel de flota y cola del operario", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("[HU-410] CA1 Panel del gestor", async () => {
    simularApi({ panel: PANEL_SEMILLA });
    await abrir("u5");
    await esperarCompacto("Disponibilidad 100,0 %");
    expect(compacto()).toContain("Viajes hoy 0".replace(/\s/g, ""));
    expect(compacto()).toContain("Ingresos 0,00 €".replace(/\s/g, ""));
    expect(compacto()).toContain("Incidencias 1 (1 grave)".replace(/\s/g, ""));
    // top vacío: texto informativo (no solo vacío)
    expect(texto()).toMatch(/sin (salidas|datos|viajes)|no hay|ninguna|todav[ií]a no|sin actividad/i);
  });

  it("[HU-410] CA2 Formato en castellano", async () => {
    simularApi({
      panel: {
        disponibilidadPct: 98.7,
        viajesHoy: 1,
        ingresosHoyCent: 150,
        incidenciasAbiertas: { total: 1, grave: 1, leve: 0 },
        topEstaciones: [{ id: "ST-01", nombre: "Plaza Mayor", salidas: 1 }],
      },
    });
    await abrir("u5");
    await esperarCompacto("98,7 %");
    expect(compacto()).toContain("1,50€");
    expect(compacto()).not.toContain("98.7");
    expect(compacto()).toContain("Viajeshoy1");
  });

  it("[HU-410] CA3 Cola del operario", async () => {
    simularApi({ incidencias: [INC_SEMILLA] });
    await abrir("u4");
    await screen.findByText(/Freno trasero sin respuesta/);
    const t = texto();
    expect(t).toContain("B-060");
    expect(t).toMatch(/Frenos/i);
    expect(t).toContain("GRAVE");
    expect(t).toContain("ABIERTA");
    expect(screen.getByRole("button", { name: /Tomar/ })).toBeTruthy();
  });

  it("[HU-410] CA4 Orden de la cola", async () => {
    simularApi({ incidencias: [INC_LEVE, INC_SEMILLA] });
    await abrir("u4");
    await screen.findByText(/Freno trasero sin respuesta/);
    await screen.findByText(/Luz trasera fundida/);
    const t = texto();
    expect(t.indexOf("B-060")).toBeGreaterThanOrEqual(0);
    expect(t.indexOf("B-004")).toBeGreaterThanOrEqual(0);
    expect(t.indexOf("B-060")).toBeLessThan(t.indexOf("B-004"));
  });

  it("[HU-410] CA5 Tomar una incidencia", async () => {
    const llamadas = simularApi({ incidencias: [INC_SEMILLA] });
    await abrir("u4");
    fireEvent.click(await screen.findByRole("button", { name: /Tomar/ }));
    await screen.findByRole("button", { name: /Resolver/ });
    expect(texto()).toContain("EN_REPARACION");
    const patch = llamadas.find((l) => l.method === "PATCH");
    expect(patch?.url).toContain("/api/incidencias/INC-001");
    expect(patch?.body).toEqual({ estado: "EN_REPARACION" });
    expect(screen.queryByRole("button", { name: /Tomar/ })).toBeNull();
  });

  it("[HU-410] CA6 Resolver desde la cola", async () => {
    const llamadas = simularApi({ incidencias: [{ ...INC_SEMILLA, estado: "EN_REPARACION" }] });
    await abrir("u4");
    fireEvent.click(await screen.findByRole("button", { name: /Resolver/ }));
    await waitFor(() => expect(llamadas.some((l) => l.method === "PATCH")).toBe(true));
    const patch = llamadas.find((l) => l.method === "PATCH");
    expect(patch?.url).toContain("/api/incidencias/INC-001");
    expect(patch?.body).toEqual({ estado: "RESUELTA" });
    await waitFor(() => expect(screen.queryByRole("button", { name: /Resolver/ })).toBeNull());
    expect(screen.queryByRole("button", { name: /Tomar/ })).toBeNull();
    expect(texto()).not.toContain("EN_REPARACION");
  });

  it("[HU-410] CA7 Usuario sin permiso", async () => {
    simularApi({});
    await abrir("u1");
    await waitFor(() => expect(texto()).toMatch(/no autorizado|sin permiso|no tienes permiso|acceso denegado/i));
    expect(screen.queryByRole("button", { name: /Tomar|Resolver/ })).toBeNull();
    expect(compacto()).not.toContain("Disponibilidad");
  });

  it("[HU-410] CA7 [borde] 403 ROL_NO_AUTORIZADO del servidor muestra acceso no autorizado", async () => {
    simularApi({});
    await abrir("u4");
    await waitFor(() => expect(texto()).toMatch(/no autorizado|sin permiso|no tienes permiso|acceso denegado/i));
    expect(screen.queryByRole("button", { name: /Tomar|Resolver/ })).toBeNull();
  });

  it("[HU-410] CA8 Gestor no ve las acciones del operario", async () => {
    simularApi({ panel: PANEL_SEMILLA, incidencias: [INC_SEMILLA] });
    await abrir("u5");
    await esperarCompacto("Disponibilidad 100,0 %");
    expect(screen.queryByRole("button", { name: /Tomar/ })).toBeNull();
    expect(screen.queryByRole("button", { name: /Resolver/ })).toBeNull();
  });

  it("[HU-410] CA8 [borde] el operario no ve los indicadores del gestor", async () => {
    simularApi({ panel: PANEL_SEMILLA, incidencias: [INC_SEMILLA] });
    await abrir("u4");
    await screen.findByRole("button", { name: /Tomar/ });
    expect(compacto()).not.toContain("Disponibilidad");
  });

  it("[HU-410] CA9 Accesibilidad y responsive", async () => {
    simularApi({ incidencias: [INC_LEVE, INC_SEMILLA] });
    await abrir("u4");
    await screen.findByText(/Freno trasero sin respuesta/);
    // la gravedad se expresa con texto, no solo con color
    expect(texto()).toContain("GRAVE");
    expect(texto()).toContain("LEVE");
    // los botones tienen nombre accesible y hay un encabezado de pantalla
    for (const b of screen.getAllByRole("button")) {
      expect((b.textContent ?? "").trim().length > 0 || b.getAttribute("aria-label")).toBeTruthy();
    }
    expect(screen.getAllByRole("heading").length).toBeGreaterThan(0);
  });

  it("[HU-410] CA9 [borde] gravedad con texto también en el panel del gestor", async () => {
    simularApi({ panel: PANEL_SEMILLA });
    await abrir("u5");
    await esperarCompacto("Incidencias 1 (1 grave)");
    expect(screen.getAllByRole("heading").length).toBeGreaterThan(0);
  });
});
