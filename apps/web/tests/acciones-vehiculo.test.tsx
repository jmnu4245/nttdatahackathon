import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent, waitFor } from "@testing-library/react";
import { AccionesVehiculo } from "../src/components/AccionesVehiculo";
import { mensajeError } from "../src/lib/mensajesError";
import { stubFetch, ok, error } from "./helpers/fetchStub";

type Veh = { id: string; estado: "DISPONIBLE" | "RESERVADO" | "EN_USO" | "AVERIADO"; reservable: boolean; bateriaBaja: boolean };
const DISPONIBLE: Veh = { id: "B-001", estado: "DISPONIBLE", reservable: true, bateriaBaja: false };

const reserva = (creadaEn: string, expiraEn: string) => ({
  id: "r1",
  vehiculoId: "B-001",
  usuarioId: "u1",
  creadaEn,
  expiraEn,
  estado: "ACTIVA",
});
const prestamo = {
  id: "p1",
  codigo: "BC-7K2Q",
  vehiculoId: "B-001",
  estacionOrigenId: "ST-01",
  inicio: "2026-12-02T10:00:00.000Z",
  estado: "EN_CURSO",
};

const botonReservar = () => screen.getByRole("button", { name: /reservar 10 min/i });
const botonDesbloquear = () => screen.getByRole("button", { name: /desbloquear/i });

describe("HU-207 Interfaz para reservar y desbloquear", () => {
  it("[HU-207] CA1 Vehículo disponible", () => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    expect(botonReservar()).toBeEnabled();
    expect(botonDesbloquear()).toBeEnabled();
  });

  it("[HU-207] CA2 Reserva correcta", async () => {
    const onCambio = vi.fn();
    const { llamadas } = stubFetch({
      "POST /api/vehiculos/B-001/reservar": ok(reserva("2026-12-02T10:00:00.000Z", "2026-12-02T10:10:00.000Z"), 201),
    });
    const { container } = render(<AccionesVehiculo vehiculo={DISPONIBLE} onCambio={onCambio} />);
    fireEvent.click(botonReservar());
    await waitFor(() => expect(container.textContent).toMatch(/reservad/i));
    // 10:10Z en invierno = 11:10 en Europe/Madrid
    expect(container.textContent).toContain("11:10");
    expect(llamadas.filter((l) => l.metodo === "POST" && l.ruta === "/api/vehiculos/B-001/reservar")).toHaveLength(1);
    expect(onCambio).toHaveBeenCalled();
  });

  it("[HU-207] CA2 [borde] la expiración se muestra en hora de verano de Madrid", async () => {
    stubFetch({
      "POST /api/vehiculos/B-001/reservar": ok(reserva("2026-07-01T10:00:00.000Z", "2026-07-01T10:10:00.000Z"), 201),
    });
    const { container } = render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    fireEvent.click(botonReservar());
    await waitFor(() => expect(container.textContent).toMatch(/reservad/i));
    expect(container.textContent).toContain("12:10");
  });

  it("[HU-207] CA3 Desbloqueo correcto", async () => {
    const onCambio = vi.fn();
    const { llamadas } = stubFetch({ "POST /api/vehiculos/B-001/desbloquear": ok(prestamo, 201) });
    const { container } = render(<AccionesVehiculo vehiculo={DISPONIBLE} onCambio={onCambio} />);
    fireEvent.click(botonDesbloquear());
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
    expect(llamadas.filter((l) => l.ruta === "/api/vehiculos/B-001/desbloquear")).toHaveLength(1);
    expect(onCambio).toHaveBeenCalled();
  });

  it.each([
    ["reservar", "FUERA_DE_SERVICIO"],
    ["reservar", "VEHICULO_NO_DISPONIBLE"],
    ["reservar", "USUARIO_BLOQUEADO"],
    ["desbloquear", "PRESTAMO_ACTIVO"],
    ["desbloquear", "BATERIA_INSUFICIENTE"],
    ["desbloquear", "RESERVA_CADUCADA"],
  ])("[HU-207] CA4 Mensajes de error en castellano: %s con %s", async (accion, code) => {
    stubFetch({ [`POST /api/vehiculos/B-001/${accion}`]: error(409, code) });
    const { container } = render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    fireEvent.click(accion === "reservar" ? botonReservar() : botonDesbloquear());
    const esperado = mensajeError(code);
    await waitFor(() => expect(container.textContent).toContain(esperado));
    expect(esperado).not.toBe("No se pudo completar la acción.");
  });

  it("[HU-207] CA4 [borde] un fallo sin code muestra el texto genérico", async () => {
    stubFetch({ "POST /api/vehiculos/B-001/reservar": { status: 500, body: {} } });
    const { container } = render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    fireEvent.click(botonReservar());
    await waitFor(() => expect(container.textContent).toContain("No se pudo completar la acción."));
  });

  it("[HU-207] CA5 Patinete con batería baja", () => {
    stubFetch({});
    const { container } = render(
      <AccionesVehiculo vehiculo={{ id: "P-001", estado: "DISPONIBLE", reservable: false, bateriaBaja: true }} />,
    );
    expect(container.textContent).toMatch(/bater[ií]a/i);
    expect(botonReservar()).toBeDisabled();
    expect(botonDesbloquear()).toBeDisabled();
  });

  it("[HU-207] CA5 [borde] sin batería baja no hay aviso de batería", () => {
    stubFetch({});
    const { container } = render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    expect(container.textContent).not.toMatch(/bater[ií]a/i);
  });

  it.each(["AVERIADO", "EN_USO"] as const)("[HU-207] CA6 Vehículo averiado o en uso: %s", (estado) => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={{ id: "B-060", estado, reservable: false, bateriaBaja: false }} />);
    expect(botonReservar()).toBeDisabled();
    expect(botonDesbloquear()).toBeDisabled();
  });

  it("[HU-207] CA7 Reserva propia", async () => {
    stubFetch({
      "POST /api/vehiculos/B-001/reservar": ok(reserva("2026-12-02T10:00:00.000Z", "2026-12-02T10:10:00.000Z"), 201),
      "POST /api/vehiculos/B-001/desbloquear": ok(prestamo, 201),
    });
    const { container, rerender } = render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    fireEvent.click(botonReservar());
    await waitFor(() => expect(container.textContent).toMatch(/reservad/i));
    // la ficha se refresca: el vehículo llega ya RESERVADO (no reservable)
    rerender(<AccionesVehiculo vehiculo={{ id: "B-001", estado: "RESERVADO", reservable: false, bateriaBaja: false }} />);
    expect(botonDesbloquear()).toBeEnabled();
    fireEvent.click(botonDesbloquear());
    await waitFor(() => expect(container.textContent).toContain("BC-7K2Q"));
  });

  it("[HU-207] CA7 [borde] RESERVADO sin reserva propia en la interfaz no permite desbloquear", () => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={{ id: "B-001", estado: "RESERVADO", reservable: false, bateriaBaja: false }} />);
    expect(botonDesbloquear()).toBeDisabled();
  });

  it("[HU-207] CA8 Accesibilidad", () => {
    stubFetch({});
    render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    // getByRole con name exige nombre accesible
    expect(botonReservar()).toHaveAccessibleName();
    expect(botonDesbloquear()).toHaveAccessibleName();
  });

  it("[HU-207] CA9 Usuario demo seleccionado", async () => {
    const { llamadas } = stubFetch({ "POST /api/vehiculos/B-001/reservar": ok(reserva("2026-12-02T10:00:00.000Z", "2026-12-02T10:10:00.000Z"), 201) });
    const { container } = render(<AccionesVehiculo vehiculo={DISPONIBLE} />);
    fireEvent.click(botonReservar());
    await waitFor(() => expect(container.textContent).toMatch(/reservad/i));
    // por defecto el usuario demo es u1 (docs/decisiones.md, HU-007)
    expect(llamadas.find((l) => l.ruta === "/api/vehiculos/B-001/reservar")?.usuario).toBe("u1");
  });

  it.todo("[HU-207] CA9 [borde] con otro usuario en localStorage la cabecera X-User-Id lo refleja (clave de localStorage no fijada en la spec)");
});
