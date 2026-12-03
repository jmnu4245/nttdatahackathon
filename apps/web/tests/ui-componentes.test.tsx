import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Link } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { Alerta } from "../src/ui/Alerta";
import { Boton } from "../src/ui/Boton";
import { CabeceraApp } from "../src/ui/CabeceraApp";
import { Campo } from "../src/ui/Campo";
import { Insignia } from "../src/ui/Insignia";
import { Tabla } from "../src/ui/Tabla";
import { Tarjeta } from "../src/ui/Tarjeta";

describe("Boton", () => {
  it("renderiza un botón con rol y variante", () => {
    render(<Boton variante="peligro">Borrar</Boton>);
    const b = screen.getByRole("button", { name: "Borrar" });
    expect(b).toHaveClass("ui-boton-peligro");
  });
  it("usa la variante primaria por defecto", () => {
    render(<Boton>Ok</Boton>);
    expect(screen.getByRole("button")).toHaveClass("ui-boton-primario");
  });
  it("deshabilitado no responde a clics", async () => {
    const alClic = vi.fn();
    render(<Boton disabled onClick={alClic}>Ok</Boton>);
    const b = screen.getByRole("button", { name: "Ok" });
    expect(b).toBeDisabled();
    await userEvent.click(b);
    expect(alClic).not.toHaveBeenCalled();
  });
});

describe("Campo", () => {
  it("asocia la etiqueta al control", () => {
    render(<Campo etiqueta="Motivo">{(p) => <input {...p} />}</Campo>);
    expect(screen.getByLabelText("Motivo")).toBeInTheDocument();
  });
  it("muestra el error asociado al control", () => {
    render(<Campo etiqueta="Motivo" error="Obligatorio">{(p) => <input {...p} />}</Campo>);
    expect(screen.getByText("Obligatorio")).toHaveClass("ui-campo-error");
    expect(screen.getByLabelText("Motivo")).toHaveAccessibleDescription("Obligatorio");
    expect(screen.getByLabelText("Motivo")).toBeInvalid();
  });
});

describe("Tarjeta, Alerta, Tabla", () => {
  it("Tarjeta renderiza su contenido", () => {
    render(<Tarjeta aria-label="Resumen">Hola</Tarjeta>);
    expect(screen.getByRole("region", { name: "Resumen" })).toHaveTextContent("Hola");
  });
  it.each([["info", "status"], ["exito", "status"], ["error", "alert"]] as const)("Alerta %s usa rol %s", (tipo, rol) => {
    render(<Alerta tipo={tipo}>Mensaje</Alerta>);
    expect(screen.getByRole(rol)).toHaveClass(`ui-alerta-${tipo}`);
  });
  it("Tabla renderiza una tabla accesible", () => {
    render(<Tabla><thead><tr><th>A</th></tr></thead><tbody><tr><td>1</td></tr></tbody></Tabla>);
    expect(screen.getByRole("table")).toBeInTheDocument();
    expect(screen.getByRole("columnheader", { name: "A" })).toBeInTheDocument();
  });
});

describe("Insignia", () => {
  it.each(["verde", "ambar", "rojo"] as const)("muestra texto y clase del tono %s", (tono) => {
    render(<Insignia tono={tono}>Estado</Insignia>);
    const i = screen.getByText("Estado");
    expect(i).toHaveClass(`ui-insignia-${tono}`);
  });
});

describe("CabeceraApp", () => {
  it("muestra título y navegación", () => {
    render(
      <MemoryRouter>
        <CabeceraApp titulo="BiciCampus" navegacion={<Link to="/cuenta">Mi cuenta</Link>} />
      </MemoryRouter>,
    );
    expect(screen.getByRole("banner")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "BiciCampus" })).toBeInTheDocument();
    expect(screen.getByRole("navigation")).toContainElement(screen.getByRole("link", { name: "Mi cuenta" }));
  });
});
