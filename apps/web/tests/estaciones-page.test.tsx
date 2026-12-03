import { describe, it, expect } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { SEMAFORO_COLORES } from "../src/components/SemaforoBadge";
import { ESTACIONES, BICIS_ST01, json, stubApi, llamadasA, renderApp, pendiente } from "./helpers/api";

function luminancia(hex: string): number {
  const n = parseInt(hex.replace("#", ""), 16);
  const canales = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * canales[0] + 0.7152 * canales[1] + 0.0722 * canales[2];
}

function contraste(a: string, b: string): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

const ok = () =>
  stubApi((url) => {
    if (url.pathname === "/api/estaciones") return json(ESTACIONES);
    if (url.pathname === "/api/estaciones/ST-03")
      return json({ ...ESTACIONES[1], vehiculos: BICIS_ST01 });
    return undefined;
  });

describe("HU-002 / HU-003 / HU-004 Listado de estaciones en la web", () => {
  it("[HU-002] CA8 Interfaz de listado", async () => {
    ok();
    renderApp("/");
    for (const e of ESTACIONES) {
      const ver = await screen.findByRole("link", { name: `Ver ${e.nombre}` });
      expect(ver).toHaveTextContent("Ver");
      expect(ver).toHaveAttribute("href", `/estaciones/${e.id}`);
      const fila = ver.closest("li, tr") as HTMLElement;
      expect(fila).not.toBeNull();
      expect(within(fila).getByText(e.nombre)).toBeInTheDocument();
      expect(fila).toHaveTextContent(String(e.bicisDisponibles));
      expect(fila).toHaveTextContent(String(e.patinetesDisponibles));
      expect(fila).toHaveTextContent(String(e.docksLibres));
      expect(within(fila).getByText(e.semaforo)).toBeInTheDocument();
    }
    expect(screen.getAllByRole("link", { name: /^Ver / })).toHaveLength(8);
  });

  it("[HU-002] CA9 Estado de carga", async () => {
    stubApi((url) => (url.pathname === "/api/estaciones" ? pendiente() : undefined));
    renderApp("/");
    expect(await screen.findByText("Cargando estaciones...")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Ver / })).toBeNull();
  });

  it("[HU-002] CA10 Estado de error", async () => {
    stubApi((url) =>
      url.pathname === "/api/estaciones" ? json({ code: "ERROR_INTERNO", message: "fallo" }, 500) : undefined,
    );
    renderApp("/");
    expect(await screen.findByText("No se han podido cargar las estaciones")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Reintentar" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Ver / })).toBeNull();
    expect(screen.queryByText("Cargando estaciones...")).toBeNull();
  });

  it("[HU-002] CA10 [borde] Reintentar repite la petición y muestra el listado", async () => {
    let intento = 0;
    const fn = stubApi((url) => {
      if (url.pathname !== "/api/estaciones") return undefined;
      intento += 1;
      return intento === 1 ? json({ code: "ERROR_INTERNO", message: "fallo" }, 500) : json(ESTACIONES);
    });
    const user = userEvent.setup();
    renderApp("/");
    await user.click(await screen.findByRole("button", { name: "Reintentar" }));
    expect(await screen.findByRole("link", { name: "Ver Ágora" })).toBeInTheDocument();
    expect(llamadasA(fn, "/api/estaciones")).toHaveLength(2);
    expect(screen.queryByText("No se han podido cargar las estaciones")).toBeNull();
  });

  it("[HU-003] CA9 Semáforo en el listado de la UI", async () => {
    ok();
    renderApp("/");
    for (const e of ESTACIONES) {
      const ver = await screen.findByRole("link", { name: `Ver ${e.nombre}` });
      const fila = ver.closest("li, tr") as HTMLElement;
      expect(within(fila).getByText(e.semaforo)).toBeVisible();
    }
    expect(screen.getByText("VACIA")).toBeVisible();
    expect(screen.getByText("LLENA")).toBeVisible();
  });

  it("[HU-003] CA9 [borde] colores del semáforo con contraste >= 4,5:1", () => {
    expect(SEMAFORO_COLORES.VACIA).toEqual({ fondo: "#b91c1c", texto: "#ffffff" });
    expect(SEMAFORO_COLORES.NORMAL).toEqual({ fondo: "#15803d", texto: "#ffffff" });
    expect(SEMAFORO_COLORES.LLENA).toEqual({ fondo: "#b45309", texto: "#ffffff" });
    for (const s of ["VACIA", "NORMAL", "LLENA"] as const) {
      const { fondo, texto } = SEMAFORO_COLORES[s];
      expect(contraste(fondo, texto)).toBeGreaterThanOrEqual(4.5);
    }
  });

  it("[HU-004] CA6 Navegar desde el listado", async () => {
    ok();
    const user = userEvent.setup();
    renderApp("/");
    await user.click(await screen.findByRole("link", { name: "Ver Ágora" }));
    expect(await screen.findByRole("link", { name: "Volver al listado" })).toBeInTheDocument();
    expect(await screen.findByText("B-001")).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: /^Ver / })).toBeNull();
  });
});
