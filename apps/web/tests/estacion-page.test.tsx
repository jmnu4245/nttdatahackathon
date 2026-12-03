import { describe, it, expect } from "vitest";
import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ESTACIONES,
  BICIS_ST01,
  PATINETES_BAJA,
  json,
  stubApi,
  llamadasA,
  renderApp,
  pendiente,
} from "./helpers/api";

const ST01 = ESTACIONES.find((e) => e.id === "ST-01")!;
const ST07 = ESTACIONES.find((e) => e.id === "ST-07")!;

const NO_ENCONTRADA = () =>
  json({ code: "ESTACION_NO_ENCONTRADA", message: "Estación no encontrada" }, 404);

function api() {
  return stubApi((url) => {
    if (url.pathname === "/api/estaciones") return json(ESTACIONES);
    if (url.pathname === "/api/estaciones/ST-01") return json({ ...ST01, vehiculos: BICIS_ST01 });
    if (url.pathname === "/api/estaciones/ST-07") return json({ ...ST07, vehiculos: PATINETES_BAJA });
    if (url.pathname === "/api/estaciones/ST-09" || url.pathname === "/api/estaciones/ST-99")
      return NO_ENCONTRADA();
    return undefined;
  });
}

describe("HU-004 / HU-006 Ficha de estación en la web", () => {
  it("[HU-004] CA7 Volver al listado", async () => {
    api();
    const user = userEvent.setup();
    renderApp("/estaciones/ST-01");
    await user.click(await screen.findByRole("link", { name: "Volver al listado" }));
    expect(await screen.findByRole("link", { name: "Ver Ágora" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Volver al listado" })).toBeNull();
  });

  it("[HU-004] CA7 [borde] la ficha muestra nombre, semáforo y 10 vehículos", async () => {
    const fn = api();
    renderApp("/estaciones/ST-01");
    expect(await screen.findByText("B-001")).toBeInTheDocument();
    expect(screen.getByText("B-010")).toBeInTheDocument();
    expect(screen.getByText("ETSA")).toBeInTheDocument();
    expect(screen.getByText("NORMAL")).toBeInTheDocument();
    expect(llamadasA(fn, "/api/estaciones/ST-01")).toHaveLength(1);
  });

  it.each(["ST-09", "ST-99"])("[HU-004] CA8 URL inexistente o inactiva (%s)", async (id) => {
    api();
    renderApp(`/estaciones/${id}`);
    expect(await screen.findByText("Estación no encontrada")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toBeInTheDocument();
    expect(screen.queryByRole("table")).toBeNull();
    expect(screen.queryByText(/^(VACIA|NORMAL|LLENA)$/)).toBeNull();
    expect(screen.queryByText("No se ha podido cargar la estación")).toBeNull();
  });

  it("[HU-004] CA9 Carga y error de la ficha", async () => {
    stubApi((url) => (url.pathname === "/api/estaciones/ST-01" ? pendiente() : undefined));
    renderApp("/estaciones/ST-01");
    expect(await screen.findByText("Cargando estación...")).toBeInTheDocument();
  });

  it("[HU-004] CA9 [borde] error distinto de 404 muestra error y Reintentar, no 'no encontrada'", async () => {
    let intento = 0;
    const fn = stubApi((url) => {
      if (url.pathname !== "/api/estaciones/ST-01") return undefined;
      intento += 1;
      return intento === 1
        ? json({ code: "ERROR_INTERNO", message: "fallo" }, 500)
        : json({ ...ST01, vehiculos: BICIS_ST01 });
    });
    const user = userEvent.setup();
    renderApp("/estaciones/ST-01");
    expect(await screen.findByText("No se ha podido cargar la estación")).toBeInTheDocument();
    expect(screen.queryByText("Estación no encontrada")).toBeNull();
    expect(screen.getByRole("link", { name: "Volver al listado" })).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Reintentar" }));
    expect(await screen.findByText("B-001")).toBeInTheDocument();
    expect(llamadasA(fn, "/api/estaciones/ST-01")).toHaveLength(2);
  });

  it("[HU-006] CA8 Aviso en la ficha", async () => {
    api();
    renderApp("/estaciones/ST-07");
    const fila = (await screen.findByText("P-018")).closest("tr") as HTMLElement;
    expect(fila).not.toBeNull();
    expect(within(fila).getByText("Batería baja")).toBeInTheDocument();
    expect(within(fila).getByText("No reservable")).toBeInTheDocument();
    expect(within(fila).queryByText("Reservable")).toBeNull();
  });

  it("[HU-006] CA9 Sin aviso en bicis", async () => {
    api();
    renderApp("/estaciones/ST-01");
    await screen.findByText("B-001");
    for (let i = 1; i <= 10; i++) {
      const fila = screen.getByText(`B-${String(i).padStart(3, "0")}`).closest("tr") as HTMLElement;
      expect(within(fila).queryByText("Batería baja")).toBeNull();
      expect(within(fila).getByText("Reservable")).toBeInTheDocument();
    }
    expect(screen.queryByText("Batería baja")).toBeNull();
  });

  it("[HU-006] CA8 [borde] el aviso depende de bateriaBaja, no de bateria", async () => {
    stubApi((url) =>
      url.pathname === "/api/estaciones/ST-07"
        ? json({
            ...ST07,
            vehiculos: [
              { ...PATINETES_BAJA[0], id: "P-101", bateria: 10, bateriaBaja: false, reservable: true },
              { ...PATINETES_BAJA[0], id: "P-102", bateria: 90, bateriaBaja: true, reservable: false },
            ],
          })
        : undefined,
    );
    renderApp("/estaciones/ST-07");
    const f1 = (await screen.findByText("P-101")).closest("tr") as HTMLElement;
    const f2 = screen.getByText("P-102").closest("tr") as HTMLElement;
    expect(within(f1).queryByText("Batería baja")).toBeNull();
    expect(within(f2).getByText("Batería baja")).toBeInTheDocument();
  });
});
