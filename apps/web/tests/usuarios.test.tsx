import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useNavigate } from "react-router-dom";
import { App } from "../src/App";
import { USER_KEY, getUserId, apiFetch } from "../src/api/client";
import { ESTACIONES, BICIS_ST01 } from "./helpers/api";

const USUARIOS = [
  { id: "u1", nombre: "Laia Ferrer", rol: "USUARIO" },
  { id: "u2", nombre: "Marc Soler", rol: "USUARIO" },
  { id: "u3", nombre: "Nerea Climent", rol: "USUARIO" },
  { id: "u4", nombre: "Pau Gisbert", rol: "OPERARIO" },
  { id: "u5", nombre: "Joan Martí", rol: "GESTOR" },
];

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function stubFetch(usuarios: () => Response | Promise<Response>) {
  const fn = vi.fn(async (input: RequestInfo | URL, _init?: RequestInit) => {
    const url = typeof input === "string" ? input : input instanceof URL ? input.pathname : input.url;
    const ruta = url.split("?")[0];
    if (ruta.startsWith("/api/usuarios")) return usuarios();
    if (ruta === "/api/estaciones") return json(ESTACIONES);
    const ficha = /^\/api\/estaciones\/([^/]+)$/.exec(ruta);
    if (ficha) {
      const e = ESTACIONES.find((x) => x.id === ficha[1]);
      return e ? json({ ...e, vehiculos: ficha[1] === "ST-01" ? BICIS_ST01 : [] }) : json({ code: "ESTACION_NO_ENCONTRADA", message: "Estación no encontrada" }, 404);
    }
    if (ruta === "/api/vehiculos") return json([]);
    return json([]);
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

function headerDe(init?: RequestInit, nombre = "X-User-Id"): string | null {
  return new Headers(init?.headers).get(nombre);
}

function Navegador({ a }: { a: string }) {
  const navigate = useNavigate();
  return (
    <button type="button" onClick={() => navigate(a)}>
      ir-test
    </button>
  );
}

function renderApp(ruta = "/", extra?: string) {
  return render(
    <MemoryRouter initialEntries={[ruta]}>
      <App />
      {extra ? <Navegador a={extra} /> : null}
    </MemoryRouter>,
  );
}

async function selector(): Promise<HTMLSelectElement> {
  const el = await screen.findByRole("combobox", { name: "Usuario" });
  await waitFor(() => expect(within(el).getAllByRole("option").length).toBeGreaterThan(0));
  return el as HTMLSelectElement;
}

function mostrado(el: HTMLSelectElement): string {
  return el.selectedOptions[0]?.textContent ?? "";
}

describe("HU-007 Selector de usuario demo en la cabecera", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("[HU-007] CA1 Selector visible", async () => {
    stubFetch(() => json(USUARIOS));
    renderApp("/");
    expect(await screen.findByLabelText("Usuario")).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "Usuario" })).toBeInTheDocument();
    expect(screen.getByRole("banner")).toContainElement(screen.getByLabelText("Usuario"));
  });

  it("[HU-007] CA1 [borde] visible también en una ruta de ficha", async () => {
    stubFetch(() => json(USUARIOS));
    renderApp("/estaciones/ST-01");
    expect(await screen.findByRole("combobox", { name: "Usuario" })).toBeInTheDocument();
  });

  it("[HU-007] CA2 Opciones del selector", async () => {
    stubFetch(() => json(USUARIOS));
    renderApp();
    const el = await selector();
    const opciones = within(el).getAllByRole("option");
    expect(opciones.map((o) => o.textContent)).toEqual([
      "Laia Ferrer",
      "Marc Soler",
      "Nerea Climent",
      "Pau Gisbert",
      "Joan Martí",
    ]);
    expect(opciones.map((o) => (o as HTMLOptionElement).value)).toEqual(["u1", "u2", "u3", "u4", "u5"]);
  });

  it("[HU-007] CA3 Usuario por defecto", async () => {
    stubFetch(() => json(USUARIOS));
    renderApp();
    const el = await selector();
    expect(el.value).toBe("u1");
    expect(mostrado(el)).toBe("Laia Ferrer");
  });

  it("[HU-007] CA3 [borde] getUserId devuelve u1 sin nada guardado", () => {
    expect(localStorage.getItem(USER_KEY)).toBeNull();
    expect(getUserId()).toBe("u1");
  });

  it("[HU-007] CA4 Cambio de usuario", async () => {
    stubFetch(() => json(USUARIOS));
    const user = userEvent.setup();
    renderApp("/", "/estaciones/ST-01");
    const el = await selector();
    expect(mostrado(el)).toBe("Laia Ferrer");

    await user.selectOptions(el, "u2");
    expect(el.value).toBe("u2");
    expect(mostrado(el)).toBe("Marc Soler");

    await user.click(screen.getByRole("button", { name: "ir-test" }));
    const tras = await selector();
    expect(tras.value).toBe("u2");
    expect(mostrado(tras)).toBe("Marc Soler");
  });

  it("[HU-007] CA5 Sin autenticación", async () => {
    stubFetch(() => json(USUARIOS));
    const user = userEvent.setup();
    const { container } = renderApp();
    const el = await selector();
    await user.selectOptions(el, "u2");

    expect(container.querySelector('input[type="password"]')).toBeNull();
    expect(screen.queryByLabelText(/contraseña/i)).toBeNull();
    expect(Object.keys(localStorage)).toEqual([USER_KEY]);
    expect(sessionStorage.length).toBe(0);
  });

  it("[HU-007] CA6 Error al cargar usuarios", async () => {
    stubFetch(() => json({ code: "ERROR_INTERNO", message: "fallo" }, 500));
    renderApp();
    expect(await screen.findByText("Usuarios no disponibles")).toBeInTheDocument();
    expect(screen.queryByRole("combobox", { name: "Usuario" })).toBeNull();
    expect(screen.getByRole("heading", { name: "BiciCampus" })).toBeInTheDocument();
  });

  it("[HU-007] CA6 [borde] fallo de red también muestra Usuarios no disponibles", async () => {
    stubFetch(() => Promise.reject(new TypeError("Failed to fetch")));
    renderApp();
    expect(await screen.findByText("Usuarios no disponibles")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "BiciCampus" })).toBeInTheDocument();
  });

  it("[HU-007] CA7 Carga de usuarios desde la API", async () => {
    const fetchMock = stubFetch(() => json(USUARIOS));
    renderApp();
    await selector();
    const llamadas = fetchMock.mock.calls.filter(([u]) => String(u).startsWith("/api/usuarios"));
    expect(llamadas.length).toBeGreaterThanOrEqual(1);
    const [, init] = llamadas[0];
    expect((init?.method ?? "GET").toUpperCase()).toBe("GET");
  });

  it("[HU-007] CA8 Persistencia en localStorage", async () => {
    stubFetch(() => json(USUARIOS));
    const user = userEvent.setup();
    const primera = renderApp();
    await user.selectOptions(await selector(), "u2");
    expect(localStorage.getItem(USER_KEY)).toBe("u2");
    expect(USER_KEY).toBe("bicicampus.userId");

    primera.unmount();
    renderApp();
    const el = await selector();
    expect(el.value).toBe("u2");
    expect(mostrado(el)).toBe("Marc Soler");
  });

  it("[HU-007] CA9 Cabecera X-User-Id", async () => {
    const fetchMock = stubFetch(() => json(USUARIOS));
    const user = userEvent.setup();
    renderApp();
    await user.selectOptions(await selector(), "u2");

    fetchMock.mockClear();
    await apiFetch("/api/estaciones");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toBe("/api/estaciones");
    expect(headerDe(init)).toBe("u2");
  });

  it("[HU-007] CA9 [borde] sin selección previa la cabecera es u1", async () => {
    const fetchMock = stubFetch(() => json(USUARIOS));
    await apiFetch("/api/estaciones");
    expect(headerDe(fetchMock.mock.calls[0][1])).toBe("u1");
  });

  it("[HU-007] CA9 [borde] la cabecera se lee en cada llamada, no se cachea", async () => {
    const fetchMock = stubFetch(() => json(USUARIOS));
    localStorage.setItem(USER_KEY, "u2");
    await apiFetch("/api/estaciones");
    localStorage.setItem(USER_KEY, "u4");
    await apiFetch("/api/estaciones");
    expect(headerDe(fetchMock.mock.calls[0][1])).toBe("u2");
    expect(headerDe(fetchMock.mock.calls[1][1])).toBe("u4");
  });

  it("[HU-007] CA9 [borde] conserva las cabeceras que pasa el llamante", async () => {
    const fetchMock = stubFetch(() => json(USUARIOS));
    localStorage.setItem(USER_KEY, "u3");
    await apiFetch("/api/estaciones", { headers: { "X-Otra": "valor" } });
    const init = fetchMock.mock.calls[0][1];
    expect(headerDe(init)).toBe("u3");
    expect(headerDe(init, "X-Otra")).toBe("valor");
  });

  it("[HU-007] CA10 Usuario guardado inexistente", async () => {
    stubFetch(() => json(USUARIOS));
    localStorage.setItem(USER_KEY, "u99");
    renderApp();
    const el = await selector();
    await waitFor(() => expect(el.value).toBe("u1"));
    expect(mostrado(el)).toBe("Laia Ferrer");
    await waitFor(() => expect(localStorage.getItem(USER_KEY)).toBe("u1"));
  });
});
