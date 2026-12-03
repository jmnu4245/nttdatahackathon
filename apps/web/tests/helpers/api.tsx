import { vi } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { App } from "../../src/App";

export const USUARIOS = [
  { id: "u1", nombre: "Laia Ferrer", rol: "USUARIO" },
  { id: "u2", nombre: "Marc Soler", rol: "USUARIO" },
  { id: "u3", nombre: "Nerea Climent", rol: "USUARIO" },
  { id: "u4", nombre: "Pau Gisbert", rol: "OPERARIO" },
  { id: "u5", nombre: "Joan Martí", rol: "GESTOR" },
];

type Sem = "VACIA" | "NORMAL" | "LLENA";

function est(id: string, nombre: string, b: number, p: number, d: number, semaforo: Sem) {
  return {
    id,
    nombre,
    capacidad: b + p + d + 1,
    bicisDisponibles: b,
    patinetesDisponibles: p,
    docksLibres: d,
    semaforo,
  };
}

// 8 estaciones activas, ordenadas por nombre como devuelve la API.
export const ESTACIONES = [
  est("ST-02", "Acceso Camino de Vera", 4, 2, 5, "NORMAL"),
  est("ST-03", "Ágora", 0, 0, 9, "VACIA"),
  est("ST-04", "Área Deportiva", 6, 3, 0, "LLENA"),
  est("ST-05", "Biblioteca General", 7, 1, 3, "NORMAL"),
  est("ST-06", "CPI", 2, 2, 6, "NORMAL"),
  est("ST-01", "ETSA", 10, 0, 4, "NORMAL"),
  est("ST-08", "ETSID", 1, 5, 2, "NORMAL"),
  est("ST-07", "ETSINF", 3, 3, 1, "NORMAL"),
];

export type VehiculoMock = {
  id: string;
  tipo: "BICI" | "PATINETE";
  estacionId: string | null;
  estado: "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO";
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
};

const pad = (n: number) => String(n).padStart(3, "0");

export const BICIS_ST01: VehiculoMock[] = Array.from({ length: 10 }, (_, i) => ({
  id: `B-${pad(i + 1)}`,
  tipo: "BICI" as const,
  estacionId: "ST-01",
  estado: "DISPONIBLE" as const,
  bateria: null,
  reservable: true,
  bateriaBaja: false,
}));

export const PATINETES_OK: VehiculoMock[] = Array.from({ length: 17 }, (_, i) => ({
  id: `P-${pad(i + 1)}`,
  tipo: "PATINETE" as const,
  estacionId: "ST-07",
  estado: "DISPONIBLE" as const,
  bateria: 50 + i,
  reservable: true,
  bateriaBaja: false,
}));

export const PATINETES_BAJA: VehiculoMock[] = [10, 5, 0].map((bat, i) => ({
  id: `P-${pad(18 + i)}`,
  tipo: "PATINETE" as const,
  estacionId: "ST-07",
  estado: "DISPONIBLE" as const,
  bateria: bat,
  reservable: false,
  bateriaBaja: true,
}));

export const TODOS_PATINETES = [...PATINETES_OK, ...PATINETES_BAJA];

export function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export type Handler = (url: URL) => Response | Promise<Response> | undefined;

/** Simula fetch: /api/usuarios responde siempre; el resto lo decide `handler`; sin respuesta -> 404. */
export function stubApi(handler: Handler) {
  const fn = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
    const raw = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const url = new URL(raw, "http://localhost");
    if (url.pathname === "/api/usuarios") return json(USUARIOS);
    const r = handler(url);
    if (r) return r;
    return json({ code: "RUTA_NO_ENCONTRADA", message: "Ruta no encontrada" }, 404);
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

export function llamadasA(fn: ReturnType<typeof vi.fn>, pathname: string): URL[] {
  return fn.mock.calls
    .map(([u]) => new URL(String(u), "http://localhost"))
    .filter((u) => u.pathname === pathname);
}

export function renderApp(ruta = "/") {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
    </MemoryRouter>,
  );
}

export const pendiente = () => new Promise<Response>(() => {});
