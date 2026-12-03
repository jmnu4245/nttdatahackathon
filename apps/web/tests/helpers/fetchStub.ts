import { vi } from "vitest";

export type Respuesta = { status: number; body: unknown };
export type Rutas = Record<string, Respuesta | ((init?: RequestInit) => Respuesta)>;

export type Llamada = { metodo: string; ruta: string; init?: RequestInit; usuario: string | null; cuerpo: unknown };

export function ok(body: unknown, status = 200): Respuesta {
  return { status, body };
}

export function error(status: number, code: string): Respuesta {
  return { status, body: { code, message: `mensaje-api-${code}` } };
}

/** Sustituye fetch global (sin red). Las claves son "METODO /ruta" (sin query). */
export function stubFetch(rutas: Rutas) {
  const llamadas: Llamada[] = [];
  const fn = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
    const ruta = url.replace(/^https?:\/\/[^/]+/, "").split("?")[0];
    const metodo = (init?.method ?? (typeof input === "object" && "method" in input ? input.method : "GET")).toUpperCase();
    const cabeceras = new Headers(init?.headers);
    let cuerpo: unknown = undefined;
    if (typeof init?.body === "string") {
      try {
        cuerpo = JSON.parse(init.body);
      } catch {
        cuerpo = init.body;
      }
    }
    llamadas.push({ metodo, ruta, init, usuario: cabeceras.get("X-User-Id"), cuerpo });
    const def = rutas[`${metodo} ${ruta}`];
    const r = def === undefined ? { status: 404, body: { code: "RUTA_NO_ENCONTRADA", message: "no" } } : typeof def === "function" ? def(init) : def;
    return new Response(JSON.stringify(r.body), { status: r.status, headers: { "Content-Type": "application/json" } });
  });
  vi.stubGlobal("fetch", fn);
  return { fn, llamadas };
}
