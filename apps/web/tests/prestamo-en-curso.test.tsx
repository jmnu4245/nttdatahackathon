import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { PrestamoEnCurso } from "../src/components/PrestamoEnCurso";
import { mensajeError } from "../src/lib/mensajesError";
import { stubFetch, ok, error } from "./helpers/fetchStub";

const INICIO = "2026-12-02T10:00:00.000Z";
const MIN = 60_000;

const prestamo = (extra: Record<string, unknown> = {}) => ({
  id: "p1",
  codigo: "BC-7K2Q",
  vehiculoId: "B-001",
  usuarioId: "u1",
  estacionOrigenId: "ST-01",
  estacionDestinoId: null,
  inicio: INICIO,
  fin: null,
  minutos: null,
  estado: "EN_CURSO",
  excedido: false,
  ...extra,
});

const est = (id: string, nombre: string, docksLibres: number, semaforo = "NORMAL") => ({
  id,
  nombre,
  capacidad: 16,
  bicisDisponibles: 5,
  patinetesDisponibles: 1,
  docksLibres,
  semaforo,
});
const ESTACIONES = [est("ST-01", "ETSINF", 3), est("ST-07", "Biblioteca General", 0, "LLENA"), est("ST-02", "Ágora", 4)];

function rutasBase(p: unknown, extra: Record<string, ReturnType<typeof ok>> = {}) {
  return { "GET /api/prestamos/en-curso": ok(p), "GET /api/estaciones": ok(ESTACIONES), ...extra };
}

function ahora(offsetMs: number) {
  vi.setSystemTime(new Date(Date.parse(INICIO) + offsetMs));
}

beforeEach(() => {
  // Solo se controla Date: los temporizadores reales siguen sirviendo a waitFor
  vi.useFakeTimers({ toFake: ["Date"] });
});
afterEach(() => {
  vi.useRealTimers();
});

describe("HU-208 Interfaz del préstamo en curso y devolución", () => {
  it("[HU-208] CA1 Préstamo en curso", async () => {
    ahora(12 * MIN);
    stubFetch(rutasBase(prestamo()));
    const { container } = render(<PrestamoEnCurso />);
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
    expect(container.textContent).toContain("B-001");
    // estación de origen: nombre de la semilla de los stubs o su id
    expect(container.textContent).toMatch(/ETSINF|ST-01/);
    expect(container.textContent).toMatch(/12 min|0?0:12(:00)?|12:00/);
  });

  it("[HU-208] CA1 [borde] pide el préstamo en curso en nombre del usuario por defecto u1", async () => {
    ahora(MIN);
    const { llamadas } = stubFetch(rutasBase(prestamo()));
    const { container } = render(<PrestamoEnCurso />);
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
    expect(llamadas.find((l) => l.ruta === "/api/prestamos/en-curso")?.usuario).toBe("u1");
  });

  it("[HU-208] CA2 Selector de estación", async () => {
    ahora(5 * MIN);
    stubFetch(rutasBase(prestamo()));
    render(<PrestamoEnCurso />);
    const select = (await screen.findByLabelText(/estaci[oó]n/i)) as HTMLSelectElement;
    expect(select.tagName).toBe("SELECT");
    await waitFor(() => expect(select.options.length).toBeGreaterThanOrEqual(3));
    expect(screen.getByRole("button", { name: /devolver/i })).toBeEnabled();
  });

  it("[HU-208] CA3 Devolución correcta", async () => {
    ahora(42 * MIN - 10_000);
    const { llamadas } = stubFetch(
      rutasBase(prestamo(), {
        "POST /api/prestamos/p1/devolver": ok(
          prestamo({ estado: "FINALIZADO", minutos: 42, fin: "2026-12-02T10:42:00.000Z", estacionDestinoId: "ST-02" }),
        ),
      }),
    );
    const { container } = render(<PrestamoEnCurso />);
    const select = (await screen.findByLabelText(/estaci[oó]n/i)) as HTMLSelectElement;
    await waitFor(() => expect(select.options.length).toBeGreaterThanOrEqual(3));
    fireEvent.change(select, { target: { value: "ST-02" } });
    fireEvent.click(screen.getByRole("button", { name: /devolver/i }));
    await waitFor(() => expect(container.textContent).toContain("42"));
    expect(screen.queryByRole("button", { name: /devolver/i })).toBeNull();
    const post = llamadas.find((l) => l.metodo === "POST" && l.ruta === "/api/prestamos/p1/devolver");
    expect(post?.cuerpo).toEqual({ estacionId: "ST-02" });
    expect(post?.usuario).toBe("u1");
  });

  it.each(["NO_ES_TITULAR", "ESTACION_NO_OPERATIVA", "ESTACION_LLENA"])(
    "[HU-208] CA4 Mensajes de error: %s",
    async (code) => {
      ahora(5 * MIN);
      stubFetch(rutasBase(prestamo(), { "POST /api/prestamos/p1/devolver": error(code === "NO_ES_TITULAR" ? 403 : 409, code) }));
      const { container } = render(<PrestamoEnCurso />);
      const select = (await screen.findByLabelText(/estaci[oó]n/i)) as HTMLSelectElement;
      await waitFor(() => expect(select.options.length).toBeGreaterThanOrEqual(3));
      fireEvent.click(screen.getByRole("button", { name: /devolver/i }));
      const esperado = mensajeError(code);
      await waitFor(() => expect(container.textContent).toContain(esperado));
      expect(esperado).not.toBe("No se pudo completar la acción.");
      // el panel sigue visible tras el error
      expect(screen.getByRole("button", { name: /devolver/i })).toBeInTheDocument();
    },
  );

  it("[HU-208] CA5 Sin préstamo", async () => {
    const { llamadas } = stubFetch(rutasBase(null));
    const { container } = render(<PrestamoEnCurso />);
    await waitFor(() => expect(llamadas.some((l) => l.ruta === "/api/prestamos/en-curso")).toBe(true));
    await new Promise((r) => setTimeout(r, 20));
    expect(container.textContent).toBe("");
    expect(screen.queryByRole("button", { name: /devolver/i })).toBeNull();
  });

  it("[HU-208] CA6 Estaciones llenas o inactivas", async () => {
    ahora(5 * MIN);
    stubFetch(rutasBase(prestamo()));
    render(<PrestamoEnCurso />);
    const select = (await screen.findByLabelText(/estaci[oó]n/i)) as HTMLSelectElement;
    await waitFor(() => expect(select.options.length).toBeGreaterThanOrEqual(3));
    const llena = Array.from(select.options).find((o) => o.value === "ST-07")!;
    expect(llena.textContent).toMatch(/llena/i);
    expect(llena.disabled).toBe(false);
    const normal = Array.from(select.options).find((o) => o.value === "ST-01")!;
    expect(normal.textContent).not.toMatch(/llena|inactiva/i);
  });

  it("[HU-208] CA6 [borde] se puede enviar la devolución a una estación llena", async () => {
    ahora(5 * MIN);
    const { llamadas } = stubFetch(rutasBase(prestamo(), { "POST /api/prestamos/p1/devolver": error(409, "ESTACION_LLENA") }));
    render(<PrestamoEnCurso />);
    const select = (await screen.findByLabelText(/estaci[oó]n/i)) as HTMLSelectElement;
    await waitFor(() => expect(select.options.length).toBeGreaterThanOrEqual(3));
    fireEvent.change(select, { target: { value: "ST-07" } });
    fireEvent.click(screen.getByRole("button", { name: /devolver/i }));
    await waitFor(() => expect(llamadas.some((l) => l.metodo === "POST")).toBe(true));
    expect(llamadas.find((l) => l.metodo === "POST")?.cuerpo).toEqual({ estacionId: "ST-07" });
  });

  it.todo("[HU-208] CA6 [borde] estación inactiva marcada como inactiva (el contrato de GET /api/estaciones no define cómo se señala una inactiva)");

  it("[HU-208] CA7 Aviso de exceso", async () => {
    ahora(4 * 60 * MIN + MIN);
    stubFetch(rutasBase(prestamo()));
    const { container } = render(<PrestamoEnCurso />);
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
    expect(container.textContent).toMatch(/excedid/i);
  });

  it("[HU-208] CA7 [borde] 4 h exactas no está excedido", async () => {
    ahora(4 * 60 * MIN);
    stubFetch(rutasBase(prestamo()));
    const { container } = render(<PrestamoEnCurso />);
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
    expect(container.textContent).not.toMatch(/excedid/i);
  });

  it("[HU-208] CA7 [borde] 4 h y 1 s está excedido", async () => {
    ahora(4 * 60 * MIN + 1000);
    stubFetch(rutasBase(prestamo()));
    const { container } = render(<PrestamoEnCurso />);
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
    expect(container.textContent).toMatch(/excedid/i);
  });

  it("[HU-208] CA7 [borde] excedido=true de la API muestra el aviso aunque el reloj local marque menos", async () => {
    ahora(60 * MIN);
    stubFetch(rutasBase(prestamo({ excedido: true })));
    const { container } = render(<PrestamoEnCurso />);
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
    expect(container.textContent).toMatch(/excedid/i);
  });

  it("[HU-208] CA8 Accesibilidad", async () => {
    ahora(5 * MIN);
    stubFetch(rutasBase(prestamo()));
    render(<PrestamoEnCurso />);
    const select = await screen.findByLabelText(/estaci[oó]n/i);
    expect(select.tagName).toBe("SELECT");
    expect(screen.getByRole("combobox", { name: /estaci[oó]n/i })).toBe(select);
    expect(screen.getByRole("button", { name: /devolver/i })).toHaveAccessibleName();
  });
});
