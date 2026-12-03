/**
 * Cliente HTTP de la web (HU-007). Envía `X-User-Id` en cada llamada a /api.
 * Sin login ni token: el usuario demo se guarda en localStorage.
 */

export const USER_KEY = "bicicampus.userId";

const USUARIO_POR_DEFECTO = "u1";

/** Id del usuario demo seleccionado (por defecto u1). Se lee en cada llamada. */
export function getUserId(): string {
  return window.localStorage.getItem(USER_KEY) ?? USUARIO_POR_DEFECTO;
}

function aRegistro(headers: HeadersInit | undefined): Record<string, string> {
  if (!headers) return {};
  const salida: Record<string, string> = {};
  new Headers(headers).forEach((valor, clave) => {
    salida[clave] = valor;
  });
  return salida;
}

/** fetch con la cabecera `X-User-Id` del usuario seleccionado. */
export async function apiFetch(path: string, init?: RequestInit): Promise<Response> {
  const headers = { ...aRegistro(init?.headers), "X-User-Id": getUserId() };
  return fetch(path, { ...init, headers });
}

/** Error de la API con el cuerpo `{ code, message }` cuando lo hay. */
export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(status: number, message: string, code?: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
  }
}

/** GET a la API que devuelve JSON; lanza `ApiError` si la respuesta no es ok. */
export async function apiJson<T>(path: string): Promise<T> {
  const res = await apiFetch(path);
  if (!res.ok) {
    let code: string | undefined;
    let message = "Error de la API";
    try {
      const cuerpo = (await res.json()) as { code?: unknown; message?: unknown };
      if (typeof cuerpo.code === "string") code = cuerpo.code;
      if (typeof cuerpo.message === "string") message = cuerpo.message;
    } catch {
      // cuerpo no JSON: se usa el mensaje genérico
    }
    throw new ApiError(res.status, message, code);
  }
  return (await res.json()) as T;
}

export type Semaforo = "VACIA" | "NORMAL" | "LLENA";

export interface Estacion {
  id: string;
  nombre: string;
  capacidad: number;
  bicisDisponibles: number;
  patinetesDisponibles: number;
  docksLibres: number;
  semaforo: Semaforo;
}

export interface Vehiculo {
  id: string;
  tipo: "BICI" | "PATINETE";
  estacionId: string | null;
  estado: "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO";
  bateria: number | null;
  reservable: boolean;
  bateriaBaja: boolean;
}

export type EstacionDetalle = Estacion & { vehiculos: Vehiculo[] };

export interface Usuario {
  id: string;
  nombre: string;
  rol: string;
}
