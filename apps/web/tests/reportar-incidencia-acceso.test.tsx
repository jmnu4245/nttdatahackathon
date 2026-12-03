import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AccionesVehiculo } from "../src/components/AccionesVehiculo";
import { PrestamoEnCurso } from "../src/components/PrestamoEnCurso";
import { stubFetch, ok } from "./helpers/fetchStub";

type Veh = { id: string; estado: "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO"; reservable: boolean; bateriaBaja: boolean; tipo?: "BICI" | "PATINETE" };
const DISPONIBLE: Veh = { id: "B-001", estado: "DISPONIBLE", reservable: true, bateriaBaja: false };

const prestamo = (vehiculoId: string) => ({
  id: "p1",
  codigo: "BC-7K2Q",
  vehiculoId,
  usuarioId: "u1",
  estacionOrigenId: "ST-01",
  estacionDestinoId: null,
  inicio: "2026-12-02T10:00:00.000Z",
  fin: null,
  minutos: null,
  estado: "EN_CURSO",
  excedido: false,
});
const ESTACIONES = [
  { id: "ST-01", nombre: "ETSINF", capacidad: 16, bicisDisponibles: 5, patinetesDisponibles: 1, docksLibres: 3, semaforo: "NORMAL" },
];
const vehiculoApi = (id: string, tipo: "BICI" | "PATINETE") => ({
  id,
  tipo,
  estado: "EN_USO",
  bateria: tipo === "PATINETE" ? 80 : null,
  estacionId: null,
  reservable: false,
  bateriaBaja: false,
});

const botonReportar = () => screen.getByRole("button", { name: /reportar incidencia/i });
const abrirYVer = async () => {
  fireEvent.click(botonReportar());
  return screen.findByLabelText(/descripci[oó]n/i);
};

describe("HU-409 Interfaz para reportar una incidencia", () => {
  it("[HU-409] CA8 Punto de acceso al formulario (ficha de vehículo)", async () => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    expect(screen.queryByLabelText(/descripci[oó]n/i)).toBeNull();
    const desc = await abrirYVer();
    expect(desc).toBeInTheDocument();
    expect(screen.getByLabelText(/tipo/i).tagName).toBe("SELECT");
  });

  it("[HU-409] CA8 [borde] el botón existe también con el vehículo averiado o en uso", () => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={{ ...DISPONIBLE, estado: "AVERIADO", reservable: false }} />);
    expect(botonReportar()).toBeEnabled();
  });

  it("[HU-409] CA8 [borde] la ficha pasa el vehículo: envía al POST de ese vehículo", async () => {
    const { llamadas } = stubFetch({
      "POST /api/vehiculos/B-001/incidencias": ok(
        { id: "i1", vehiculoId: "B-001", usuarioId: "u1", tipo: "LUCES", gravedad: "LEVE", descripcion: "Luz trasera no enciende", estado: "ABIERTA", creadaEn: "2026-12-02T10:00:00.000Z", resueltaEn: null },
        201,
      ),
    });
    render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    const desc = await abrirYVer();
    fireEvent.change(screen.getByLabelText(/tipo/i), { target: { value: "LUCES" } });
    fireEvent.change(desc, { target: { value: "Luz trasera no enciende" } });
    fireEvent.click(screen.getByRole("button", { name: /enviar/i }));
    await waitFor(() => expect(llamadas.some((l) => l.metodo === "POST" && l.ruta === "/api/vehiculos/B-001/incidencias")).toBe(true));
  });

  it("[HU-409] CA8 [borde] con tipo PATINETE en la ficha se ofrece BATERIA", async () => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={{ id: "P-001", estado: "DISPONIBLE", reservable: true, bateriaBaja: false, tipo: "PATINETE" }} />);
    await abrirYVer();
    const sel = screen.getByLabelText(/tipo/i) as HTMLSelectElement;
    expect(Array.from(sel.options).some((o) => o.value === "BATERIA")).toBe(true);
  });

  it("[HU-409] CA8 [borde] con tipo BICI en la ficha no se ofrece BATERIA", async () => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={{ ...DISPONIBLE, tipo: "BICI" }} />);
    await abrirYVer();
    const sel = screen.getByLabelText(/tipo/i) as HTMLSelectElement;
    expect(Array.from(sel.options).some((o) => o.value === "BATERIA")).toBe(false);
  });

  it("[HU-409] CA8 Punto de acceso al formulario (préstamo en curso)", async () => {
    stubFetch({
      "GET /api/prestamos/en-curso": ok(prestamo("B-001")),
      "GET /api/estaciones": ok(ESTACIONES),
      "GET /api/vehiculos": ok([vehiculoApi("B-001", "BICI")]),
    });
    render(<PrestamoEnCurso />);
    await screen.findByLabelText(/estaci[oó]n/i);
    expect(screen.queryByLabelText(/descripci[oó]n/i)).toBeNull();
    fireEvent.click(botonReportar());
    expect(await screen.findByLabelText(/descripci[oó]n/i)).toBeInTheDocument();
  });

  it("[HU-409] CA8 [borde] en el préstamo el tipo se pide solo al abrir el formulario", async () => {
    const { llamadas } = stubFetch({
      "GET /api/prestamos/en-curso": ok(prestamo("B-001")),
      "GET /api/estaciones": ok(ESTACIONES),
      "GET /api/vehiculos": ok([vehiculoApi("B-001", "BICI")]),
    });
    render(<PrestamoEnCurso />);
    await screen.findByLabelText(/estaci[oó]n/i);
    expect(llamadas.some((l) => l.ruta.startsWith("/api/vehiculos"))).toBe(false);
    fireEvent.click(botonReportar());
    await waitFor(() => expect(llamadas.some((l) => l.metodo === "GET" && l.ruta.startsWith("/api/vehiculos"))).toBe(true));
  });

  it("[HU-409] CA8 [borde] en el préstamo de un patinete se ofrece BATERIA", async () => {
    stubFetch({
      "GET /api/prestamos/en-curso": ok(prestamo("P-001")),
      "GET /api/estaciones": ok(ESTACIONES),
      "GET /api/vehiculos": ok([vehiculoApi("B-001", "BICI"), vehiculoApi("P-001", "PATINETE")]),
    });
    render(<PrestamoEnCurso />);
    await screen.findByLabelText(/estaci[oó]n/i);
    fireEvent.click(botonReportar());
    await screen.findByLabelText(/descripci[oó]n/i);
    const sel = screen.getByLabelText(/tipo/i) as HTMLSelectElement;
    await waitFor(() => expect(Array.from(sel.options).some((o) => o.value === "BATERIA")).toBe(true));
  });

  it("[HU-409] CA8 [borde] en el préstamo de una bici no se ofrece BATERIA", async () => {
    const { llamadas } = stubFetch({
      "GET /api/prestamos/en-curso": ok(prestamo("B-001")),
      "GET /api/estaciones": ok(ESTACIONES),
      "GET /api/vehiculos": ok([vehiculoApi("B-001", "BICI"), vehiculoApi("P-001", "PATINETE")]),
    });
    render(<PrestamoEnCurso />);
    await screen.findByLabelText(/estaci[oó]n/i);
    fireEvent.click(botonReportar());
    await screen.findByLabelText(/descripci[oó]n/i);
    await waitFor(() => expect(llamadas.some((l) => l.ruta.startsWith("/api/vehiculos"))).toBe(true));
    await new Promise((r) => setTimeout(r, 20));
    const sel = screen.getByLabelText(/tipo/i) as HTMLSelectElement;
    expect(Array.from(sel.options).some((o) => o.value === "BATERIA")).toBe(false);
  });

  it("[HU-409] CA8 [borde] sin préstamo en curso no hay botón de reportar", async () => {
    const { llamadas } = stubFetch({ "GET /api/prestamos/en-curso": ok(null), "GET /api/estaciones": ok(ESTACIONES) });
    render(<PrestamoEnCurso />);
    await waitFor(() => expect(llamadas.some((l) => l.ruta === "/api/prestamos/en-curso")).toBe(true));
    await new Promise((r) => setTimeout(r, 20));
    expect(screen.queryByRole("button", { name: /reportar incidencia/i })).toBeNull();
    void vi;
  });
});
