import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { render, screen, waitFor, cleanup, fireEvent } from "@testing-library/react";
import { ContratarBono } from "../src/components/ContratarBono";

type Llamada = { url: string; method: string; body: unknown };

function simularPost(status: number, cuerpo: unknown) {
  const llamadas: Llamada[] = [];
  const fetchMock = vi.fn(async (input: unknown, init?: { method?: string; body?: unknown }) => {
    const url = typeof input === "string" ? input : String((input as { url?: string }).url ?? input);
    llamadas.push({
      url,
      method: (init?.method ?? "GET").toUpperCase(),
      body: typeof init?.body === "string" ? JSON.parse(init.body) : init?.body,
    });
    return new Response(JSON.stringify(cuerpo), {
      status,
      headers: { "Content-Type": "application/json" },
    });
  });
  vi.stubGlobal("fetch", fetchMock);
  return llamadas;
}

function texto(): string {
  return (document.body.textContent ?? "").replace(/ | /g, " ").replace(/\s+/g, " ");
}

function abrirFormulario(onContratado = vi.fn()) {
  render(<ContratarBono onContratado={onContratado} />);
  fireEvent.click(screen.getByRole("button", { name: /Contratar bono/ }));
  return onContratado;
}

function campoFecha(): HTMLInputElement {
  return screen.getByLabelText(/fecha|inicio|desde/i) as HTMLInputElement;
}

function campoTipo(): HTMLSelectElement {
  return screen.getByLabelText(/tipo/i) as HTMLSelectElement;
}

function confirmar() {
  const botones = screen.getAllByRole("button", { name: /Contratar|Confirmar/ });
  fireEvent.click(botones[botones.length - 1]);
}

describe("HU-309 Contratar bono desde la interfaz", () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-01T10:00:00Z"));
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it("[HU-309] CA1 Formulario", () => {
    abrirFormulario();
    const tipo = campoTipo();
    expect(tipo.tagName).toBe("SELECT");
    const opciones = Array.from(tipo.options).map((o) => o.value);
    expect(opciones).toEqual(expect.arrayContaining(["BASICO", "PLUS"]));
    const t = texto();
    expect(t).toMatch(/5\s?€\s?\/\s?30 días/);
    expect(t).toMatch(/9\s?€\s?\/\s?30 días/);
    const fecha = campoFecha();
    expect(fecha.tagName).toBe("INPUT");
    expect(fecha.type).toBe("date");
  });

  it("[HU-309] CA2 Contratación correcta", async () => {
    const llamadas = simularPost(201, {
      id: "b1",
      usuarioId: "u1",
      tipo: "PLUS",
      desde: "2026-12-01",
      hasta: "2026-12-30",
    });
    const onContratado = abrirFormulario();
    fireEvent.change(campoTipo(), { target: { value: "PLUS" } });
    fireEvent.change(campoFecha(), { target: { value: "2026-12-01" } });
    confirmar();
    await waitFor(() => expect(onContratado).toHaveBeenCalledTimes(1));
    expect(llamadas).toHaveLength(1);
    expect(llamadas[0].method).toBe("POST");
    expect(llamadas[0].url).toMatch(/\/api\/usuarios\/u1\/bonos$/);
    expect(llamadas[0].body).toEqual({ tipo: "PLUS", desde: "2026-12-01" });
    await waitFor(() => expect(screen.queryByLabelText(/tipo/i)).toBeNull());
    expect(screen.getByRole("button", { name: /Contratar bono/ })).toBeTruthy();
  });

  it("[HU-309] CA3 Fecha pasada", async () => {
    simularPost(422, { code: "FECHA_NO_PERMITIDA", message: "La fecha de inicio no puede ser anterior a hoy." });
    const onContratado = abrirFormulario();
    fireEvent.change(campoFecha(), { target: { value: "2026-11-30" } });
    confirmar();
    await waitFor(() => expect(texto()).toContain("La fecha de inicio no puede ser anterior a hoy."));
    expect(onContratado).not.toHaveBeenCalled();
  });

  it("[HU-309] CA4 Bono ya activo", async () => {
    simularPost(409, { code: "BONO_YA_ACTIVO", message: "Ya tienes un bono activo en esas fechas." });
    const onContratado = abrirFormulario();
    confirmar();
    await waitFor(() => expect(texto()).toContain("Ya tienes un bono activo en esas fechas."));
    expect(onContratado).not.toHaveBeenCalled();
    expect(screen.getByRole("button", { name: /Contratar bono/ })).toBeTruthy();
  });

  it("[HU-309] CA5 Fecha por defecto", () => {
    abrirFormulario();
    const fecha = campoFecha();
    expect(fecha.value).toBe("2026-12-01");
    expect(fecha.min).toBe("2026-12-01");
  });

  it("[HU-309] CA5 [borde] hoy se calcula en Europe/Madrid (23:30 UTC ya es el día siguiente)", () => {
    vi.setSystemTime(new Date("2026-12-01T23:30:00Z"));
    abrirFormulario();
    const fecha = campoFecha();
    expect(fecha.value).toBe("2026-12-02");
    expect(fecha.min).toBe("2026-12-02");
  });
});
