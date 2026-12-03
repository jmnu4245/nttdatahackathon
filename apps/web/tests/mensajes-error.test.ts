import { describe, it, expect } from "vitest";
import { mensajeError } from "../src/lib/mensajesError";

const GENERICO = "No se pudo completar la acción.";
const CODIGOS_207 = [
  "FUERA_DE_SERVICIO",
  "VEHICULO_NO_DISPONIBLE",
  "USUARIO_BLOQUEADO",
  "PRESTAMO_ACTIVO",
  "BATERIA_INSUFICIENTE",
  "RESERVA_CADUCADA",
];
const CODIGOS_208 = ["NO_ES_TITULAR", "ESTACION_NO_OPERATIVA", "ESTACION_LLENA"];

describe("HU-207 Interfaz para reservar y desbloquear", () => {
  it.each(CODIGOS_207)("[HU-207] CA4 Mensajes de error en castellano: %s", (code) => {
    const m = mensajeError(code);
    expect(m.length).toBeGreaterThan(10);
    expect(m).not.toBe(GENERICO);
    expect(m).not.toBe(code);
  });

  it("[HU-207] CA4 [borde] cada código tiene un mensaje distinto", () => {
    const todos = [...CODIGOS_207, ...CODIGOS_208].map((c) => mensajeError(c));
    expect(new Set(todos).size).toBe(todos.length);
  });

  it("[HU-207] CA4 [borde] código desconocido usa el texto genérico", () => {
    expect(mensajeError("CODIGO_RARO")).toBe(GENERICO);
  });

  it("[HU-207] CA4 [borde] código desconocido usa el fallback si se da", () => {
    expect(mensajeError("CODIGO_RARO", "Otro texto")).toBe("Otro texto");
  });

  it("[HU-207] CA4 [borde] código vacío con fallback genérico", () => {
    expect(mensajeError("", GENERICO)).toBe(GENERICO);
  });
});

describe("HU-208 Interfaz del préstamo en curso y devolución", () => {
  it.each(CODIGOS_208)("[HU-208] CA4 Mensajes de error: %s", (code) => {
    const m = mensajeError(code);
    expect(m.length).toBeGreaterThan(10);
    expect(m).not.toBe(GENERICO);
    expect(m).not.toBe(code);
  });
});
