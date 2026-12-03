import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { App } from "../src/App";
import { StylebookPage } from "../src/pages/StylebookPage";

describe("StylebookPage", () => {
  it.each(["#070F26", "#0072BC", "#005A94", "#F6F8FA", "#FFFFFF", "#15803D", "#B45309", "#B91C1C"])(
    "muestra el color %s",
    (hex) => {
      render(<StylebookPage />);
      expect(screen.getByText(hex)).toBeInTheDocument();
    },
  );

  it("muestra la escala de espaciado y la tipografía", () => {
    render(<StylebookPage />);
    [4, 8, 12, 16, 24, 32, 48].forEach((px) => expect(screen.getByText(`${px} px`, { selector: "code" })).toBeInTheDocument());
    expect(screen.getByRole("heading", { name: "Tipografía" })).toBeInTheDocument();
  });

  it("muestra cada componente en sus variantes", () => {
    render(<StylebookPage />);
    for (const n of ["Primario", "Secundario", "Peligro", "Deshabilitado"]) {
      expect(screen.getByRole("button", { name: n })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Deshabilitado" })).toBeDisabled();
    expect(screen.getByLabelText("Nombre de ejemplo")).toBeInTheDocument();
    expect(screen.getByLabelText("Campo con error")).toBeInvalid();
    expect(screen.getAllByText("Disponible").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Mantenimiento").length).toBeGreaterThan(0);
    expect(screen.getByText("Incidencia")).toBeInTheDocument();
    expect(screen.getByText("Mensaje informativo")).toBeInTheDocument();
    expect(screen.getByText("Operación realizada")).toBeInTheDocument();
    expect(screen.getByText("Se ha producido un error")).toBeInTheDocument();
    expect(screen.getByRole("table")).toBeInTheDocument();
  });
});

describe("ruta /stylebook", () => {
  it("carga sin ninguna petición a la API y sin enlace en la navegación", () => {
    const fetchMock = vi.fn(() => Promise.reject(new Error("sin red")));
    vi.stubGlobal("fetch", fetchMock);
    render(
      <MemoryRouter initialEntries={["/stylebook"]}>
        <App />
      </MemoryRouter>,
    );
    expect(screen.getByRole("heading", { name: "Stylebook" })).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
    expect(screen.queryByRole("link", { name: /stylebook/i })).toBeNull();
  });
});
