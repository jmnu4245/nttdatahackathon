import { describe, it, expect } from "vitest";
import { screen, within, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import {
  ESTACIONES,
  TODOS_PATINETES,
  PATINETES_OK,
  json,
  stubApi,
  llamadasA,
  renderApp,
  pendiente,
  type Handler,
} from "./helpers/api";

function api(vehiculos: Handler) {
  return stubApi((url) => {
    if (url.pathname === "/api/estaciones") return json(ESTACIONES);
    if (url.pathname === "/api/vehiculos") return vehiculos(url);
    return undefined;
  });
}

async function listo() {
  await screen.findByRole("link", { name: "Ver Ágora" });
}

describe("HU-005 / HU-006 Filtros y tabla de vehículos", () => {
  it("[HU-005] CA15 Interfaz de filtros", async () => {
    api(() => json([]));
    renderApp("/");
    await listo();
    expect(screen.getByLabelText("Tipo")).toBeInTheDocument();
    expect(screen.getByLabelText("Batería ≥")).toBeInTheDocument();
    expect(screen.getByRole("checkbox", { name: "Solo disponibles" })).toBeInTheDocument();
    const estacion = screen.getByLabelText("Estación");
    const opciones = within(estacion).getAllByRole("option") as HTMLOptionElement[];
    expect(opciones).toHaveLength(9);
    expect(opciones[0].textContent).toBe("Todas");
    expect(opciones[0].value).toBe("");
    expect(opciones.slice(1).map((o) => o.textContent)).toEqual(ESTACIONES.map((e) => e.nombre));
    const tipos = within(screen.getByLabelText("Tipo")).getAllByRole("option") as HTMLOptionElement[];
    expect(tipos.map((o) => o.textContent)).toEqual(["Todos", "Bici", "Patinete"]);
    expect(tipos[0].value).toBe("");
  });

  it("[HU-005] CA16 Tabla de resultados", async () => {
    const fn = api((url) =>
      url.searchParams.get("tipo") === "PATINETE" && url.searchParams.get("bateriaMin") === "20"
        ? json(PATINETES_OK)
        : json([]),
    );
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Tipo"), "Patinete");
    await user.type(screen.getByLabelText("Batería ≥"), "20");

    const tabla = await screen.findByRole("table", { name: "Vehículos" });
    await waitFor(() => expect(within(tabla).getAllByRole("row")).toHaveLength(18)); // cabecera + 17
    for (const h of ["Id", "Tipo", "Estación", "Estado", "Batería"]) {
      expect(within(tabla).getByRole("columnheader", { name: h })).toBeInTheDocument();
    }
    const ultima = llamadasA(fn, "/api/vehiculos").pop()!;
    expect(ultima.searchParams.get("tipo")).toBe("PATINETE");
    expect(ultima.searchParams.get("bateriaMin")).toBe("20");
    expect(ultima.searchParams.has("estacionId")).toBe(false);
    expect(ultima.searchParams.has("soloDisponibles")).toBe(false);

    // bajo los filtros y sobre el listado
    const filtros = screen.getByLabelText("Batería ≥");
    const ver = screen.getByRole("link", { name: "Ver Ágora" });
    expect(filtros.compareDocumentPosition(tabla) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(tabla.compareDocumentPosition(ver) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });

  it("[HU-005] CA16 [borde] batería null se muestra como — y con valor como N%", async () => {
    api(() =>
      json([
        { id: "B-001", tipo: "BICI", estacionId: "ST-01", estado: "DISPONIBLE", bateria: null, reservable: true, bateriaBaja: false },
        { id: "P-001", tipo: "PATINETE", estacionId: "ST-07", estado: "DISPONIBLE", bateria: 55, reservable: true, bateriaBaja: false },
      ]),
    );
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.click(screen.getByRole("checkbox", { name: "Solo disponibles" }));
    const tabla = await screen.findByRole("table", { name: "Vehículos" });
    const fb = (await within(tabla).findByText("B-001")).closest("tr") as HTMLElement;
    const fp = within(tabla).getByText("P-001").closest("tr") as HTMLElement;
    expect(within(fb).getByText("—")).toBeInTheDocument();
    expect(within(fp).getByText("55%")).toBeInTheDocument();
  });

  it("[HU-005] CA16 [borde] filtro por Estación y Solo disponibles envía solo esos parámetros", async () => {
    const fn = api(() => json([]));
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Estación"), "ETSA");
    await user.click(screen.getByRole("checkbox", { name: "Solo disponibles" }));
    await screen.findByRole("table", { name: "Vehículos" }).catch(() => undefined);
    await waitFor(() => {
      const u = llamadasA(fn, "/api/vehiculos").pop();
      expect(u).toBeDefined();
      expect(u!.searchParams.get("estacionId")).toBe("ST-01");
      expect(u!.searchParams.get("soloDisponibles")).toBe("true");
      expect(u!.searchParams.has("tipo")).toBe(false);
      expect(u!.searchParams.has("bateriaMin")).toBe(false);
    });
  });

  it("[HU-005] CA17 Sin filtros no hay tabla", async () => {
    const fn = api(() => json([]));
    renderApp("/");
    await listo();
    expect(screen.queryByRole("table", { name: "Vehículos" })).toBeNull();
    expect(llamadasA(fn, "/api/vehiculos")).toHaveLength(0);
  });

  it("[HU-005] CA17 [borde] al quitar el filtro la tabla desaparece", async () => {
    api(() => json(PATINETES_OK));
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Tipo"), "Patinete");
    expect(await screen.findByRole("table", { name: "Vehículos" })).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText("Tipo"), "");
    await waitFor(() => expect(screen.queryByRole("table", { name: "Vehículos" })).toBeNull());
  });

  it("[HU-005] CA18 Resultados vacíos", async () => {
    api(() => json([]));
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Tipo"), "Bici");
    await user.type(screen.getByLabelText("Batería ≥"), "50");
    expect(await screen.findByText("No hay vehículos que cumplan los filtros")).toBeInTheDocument();
    expect(screen.queryByText("Buscando vehículos...")).toBeNull();
  });

  it("[HU-005] CA19 Carga y error de la búsqueda", async () => {
    api(() => pendiente());
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Tipo"), "Patinete");
    expect(await screen.findByText("Buscando vehículos...")).toBeInTheDocument();
  });

  it("[HU-005] CA19 [borde] 422 muestra el message recibido", async () => {
    api(() =>
      json({ code: "PARAMETRO_INVALIDO", message: "El parámetro bateriaMin debe estar entre 0 y 100" }, 422),
    );
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.type(screen.getByLabelText("Batería ≥"), "150");
    expect(
      await screen.findByText("El parámetro bateriaMin debe estar entre 0 y 100"),
    ).toBeInTheDocument();
    expect(screen.queryByRole("table", { name: "Vehículos" })).toBeNull();
  });

  it("[HU-005] CA19 [borde] fallo sin message muestra el texto genérico", async () => {
    api(() => new Response("", { status: 500 }));
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Tipo"), "Bici");
    expect(await screen.findByText("No se ha podido realizar la búsqueda")).toBeInTheDocument();
  });

  it("[HU-006] CA7 Aviso en la búsqueda", async () => {
    api((url) => (url.searchParams.get("tipo") === "PATINETE" ? json(TODOS_PATINETES) : json([])));
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Tipo"), "Patinete");
    const tabla = await screen.findByRole("table", { name: "Vehículos" });
    await within(tabla).findByText("P-020");
    for (let i = 1; i <= 20; i++) {
      const id = `P-${String(i).padStart(3, "0")}`;
      const fila = within(tabla).getByText(id).closest("tr") as HTMLElement;
      if (i >= 18) expect(within(fila).getByText("Batería baja")).toBeInTheDocument();
      else expect(within(fila).queryByText("Batería baja")).toBeNull();
    }
    expect(within(tabla).getAllByText("Batería baja")).toHaveLength(3);
  });

  it("[HU-006] CA7 [borde] el aviso depende de bateriaBaja, no de bateria", async () => {
    api(() =>
      json([
        { ...TODOS_PATINETES[17], id: "P-101", bateria: 10, bateriaBaja: false },
        { ...TODOS_PATINETES[0], id: "P-102", bateria: 90, bateriaBaja: true },
      ]),
    );
    const user = userEvent.setup();
    renderApp("/");
    await listo();
    await user.selectOptions(screen.getByLabelText("Tipo"), "Patinete");
    const tabla = await screen.findByRole("table", { name: "Vehículos" });
    const f1 = (await within(tabla).findByText("P-101")).closest("tr") as HTMLElement;
    const f2 = within(tabla).getByText("P-102").closest("tr") as HTMLElement;
    expect(within(f1).queryByText("Batería baja")).toBeNull();
    expect(within(f2).getByText("Batería baja")).toBeInTheDocument();
  });
});
