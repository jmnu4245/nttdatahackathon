import { describe, it, expect, afterEach, vi } from "vitest";
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { FormularioIncidencia } from "../src/components/FormularioIncidencia";

type Llamada = { url: string; method: string; body: unknown; headers: Record<string, string> };

function simularPost(status: number, cuerpo: unknown) {
  const llamadas: Llamada[] = [];
  const fetchMock = vi.fn(async (input: unknown, init?: { method?: string; body?: unknown; headers?: unknown }) => {
    const url = typeof input === "string" ? input : String((input as { url?: string }).url ?? input);
    const h = new Headers((init?.headers ?? {}) as Record<string, string>);
    const headers: Record<string, string> = {};
    h.forEach((v, k) => {
      headers[k.toLowerCase()] = v;
    });
    llamadas.push({
      url,
      method: (init?.method ?? "GET").toUpperCase(),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
      headers,
    });
    return new Response(JSON.stringify(cuerpo), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return llamadas;
}

function incidenciaCreada(tipo: string, gravedad: "GRAVE" | "LEVE", descripcion: string) {
  return {
    id: "11111111-1111-4111-8111-111111111111",
    vehiculoId: "B-004",
    usuarioId: "u1",
    tipo,
    gravedad,
    descripcion,
    estado: "ABIERTA",
    creadaEn: "2026-12-01T09:10:00.000Z",
    resueltaEn: null,
  };
}

function texto(): string {
  return (document.body.textContent ?? "").replace(/ | /g, " ").replace(/\s+/g, " ");
}

function campoTipo(): HTMLSelectElement {
  return screen.getByLabelText(/tipo/i) as HTMLSelectElement;
}

function campoDescripcion(): HTMLTextAreaElement {
  return screen.getByLabelText(/descripci/i) as HTMLTextAreaElement;
}

function enviar() {
  fireEvent.click(screen.getByRole("button", { name: /enviar/i }));
}

function rellenar(tipo: string, descripcion: string) {
  fireEvent.change(campoTipo(), { target: { value: tipo } });
  fireEvent.change(campoDescripcion(), { target: { value: descripcion } });
}

function mensajeError(code: string, status = 422) {
  return { status, cuerpo: { code, message: "Error de prueba" } };
}

describe("HU-409 Interfaz para reportar una incidencia", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("[HU-409] CA1 Formulario accesible", () => {
    render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    const tipo = campoTipo();
    expect(tipo.tagName).toBe("SELECT");
    const desc = campoDescripcion();
    expect(desc.tagName).toBe("TEXTAREA");
    expect(screen.getByRole("button", { name: /enviar/i })).toBeTruthy();
    const valores = Array.from(tipo.options).map((o) => o.value);
    expect(valores).toEqual(expect.arrayContaining(["FRENOS", "PINCHAZO", "LUCES", "CADENA", "OTRO"]));
  });

  it("[HU-409] CA2 Envío correcto", async () => {
    const llamadas = simularPost(201, incidenciaCreada("LUCES", "LEVE", "Luz trasera no enciende"));
    render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    rellenar("LUCES", "Luz trasera no enciende");
    enviar();
    await waitFor(() => expect(llamadas.length).toBe(1));
    expect(llamadas[0].url).toContain("/api/vehiculos/B-004/incidencias");
    expect(llamadas[0].method).toBe("POST");
    expect(llamadas[0].headers["content-type"]).toContain("application/json");
    expect(llamadas[0].body).toEqual({ tipo: "LUCES", descripcion: "Luz trasera no enciende" });
    await waitFor(() => expect(texto()).toMatch(/registrad|enviad|gracias|recibid|reportad/i));
    await waitFor(() => expect(campoDescripcion().value).toBe(""));
  });

  it("[HU-409] CA3 Batería solo en patinetes", () => {
    const { unmount } = render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    expect(Array.from(campoTipo().options).map((o) => o.value)).not.toContain("BATERIA");
    unmount();
    render(<FormularioIncidencia vehiculo={{ id: "P-001", tipo: "PATINETE" }} />);
    expect(Array.from(campoTipo().options).map((o) => o.value)).toContain("BATERIA");
  });

  it("[HU-409] CA3 [borde] sin tipo de vehículo no se ofrece BATERIA", () => {
    render(<FormularioIncidencia vehiculo={{ id: "B-004" }} />);
    expect(Array.from(campoTipo().options).map((o) => o.value)).not.toContain("BATERIA");
  });

  const CODIGOS = ["DESCRIPCION_INVALIDA", "TIPO_NO_APLICABLE", "INCIDENCIA_DUPLICADA", "LIMITE_INCIDENCIAS"];

  it("[HU-409] CA4 Errores de negocio legibles", async () => {
    const mensajes: string[] = [];
    for (const code of CODIGOS) {
      const e = mensajeError(code, code.startsWith("INCIDENCIA_D") || code.startsWith("LIMITE") ? 409 : 422);
      simularPost(e.status, e.cuerpo);
      const { unmount } = render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
      rellenar("LUCES", "Luz trasera no enciende");
      enviar();
      await waitFor(() => expect(screen.queryByRole("alert") ?? screen.queryByText(/\S/, { selector: "[role=alert]" })).toBeTruthy());
      const alerta = screen.getByRole("alert").textContent ?? "";
      expect(alerta.trim().length).toBeGreaterThan(0);
      expect(alerta).not.toContain(code);
      expect(alerta).not.toContain("Error de prueba");
      mensajes.push(alerta.trim());
      unmount();
      vi.unstubAllGlobals();
    }
    expect(new Set(mensajes).size).toBe(CODIGOS.length);
  });

  it("[HU-409] CA4 [borde] un error de negocio no limpia la descripción ni muestra confirmación", async () => {
    simularPost(409, { code: "INCIDENCIA_DUPLICADA", message: "x" });
    render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    rellenar("LUCES", "Luz trasera no enciende");
    enviar();
    await waitFor(() => expect(screen.getByRole("alert")).toBeTruthy());
    expect(campoDescripcion().value).toBe("Luz trasera no enciende");
  });

  it("[HU-409] CA5 Contador de caracteres", () => {
    render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    expect(texto()).toContain("0/200");
    fireEvent.change(campoDescripcion(), { target: { value: "a".repeat(201) } });
    expect(texto()).toContain("201/200");
  });

  it("[HU-409] CA5 [borde] 200 caracteres exactos muestran 200/200", () => {
    render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    fireEvent.change(campoDescripcion(), { target: { value: "a".repeat(200) } });
    expect(texto()).toContain("200/200");
  });

  it("[HU-409] CA6 Aviso de vehículo averiado tras grave", async () => {
    simularPost(201, incidenciaCreada("FRENOS", "GRAVE", "Freno trasero sin respuesta"));
    render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    rellenar("FRENOS", "Freno trasero sin respuesta");
    enviar();
    await waitFor(() => expect(texto()).toMatch(/fuera de servicio/i));
  });

  it("[HU-409] CA6 [borde] una incidencia LEVE no avisa de fuera de servicio", async () => {
    const llamadas = simularPost(201, incidenciaCreada("LUCES", "LEVE", "Luz trasera no enciende"));
    render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    rellenar("LUCES", "Luz trasera no enciende");
    enviar();
    await waitFor(() => expect(llamadas.length).toBe(1));
    await waitFor(() => expect(campoDescripcion().value).toBe(""));
    expect(texto()).not.toMatch(/fuera de servicio/i);
  });

  it("[HU-409] CA7 Responsive", () => {
    const { container } = render(<FormularioIncidencia vehiculo={{ id: "B-004", tipo: "BICI" }} />);
    // jsdom no calcula layout: se comprueba que ningún elemento fija un ancho en px superior a una pantalla móvil.
    const elementos = Array.from(container.querySelectorAll<HTMLElement>("*"));
    for (const el of elementos) {
      const w = el.style.width;
      const m = /^(\d+(?:\.\d+)?)px$/.exec(w);
      if (m) expect(Number(m[1])).toBeLessThanOrEqual(320);
      const mw = /^(\d+(?:\.\d+)?)px$/.exec(el.style.minWidth);
      if (mw) expect(Number(mw[1])).toBeLessThanOrEqual(320);
    }
  });
});
