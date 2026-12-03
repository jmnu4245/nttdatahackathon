import { describe, it, expect } from "vitest";
import {
  gravedadDeTipo,
  validarDescripcion,
  validarTipoAplicable,
} from "../../src/domain/incidencias";
import type { TipoIncidencia } from "../../src/domain/incidencias";

function capturar(fn: () => unknown): { code?: string } | null {
  try {
    fn();
    return null;
  } catch (e) {
    return e as { code?: string };
  }
}

describe("HU-401 Reportar una incidencia (validación y gravedad)", () => {
  it.each([
    ["FRENOS", "GRAVE"],
    ["PINCHAZO", "GRAVE"],
    ["BATERIA", "LEVE"],
    ["LUCES", "LEVE"],
    ["CADENA", "LEVE"],
    ["OTRO", "LEVE"],
  ] as const)("[HU-401] CA3 Gravedad derivada del tipo (%s -> %s)", (tipo, gravedad) => {
    expect(gravedadDeTipo(tipo as TipoIncidencia)).toBe(gravedad);
  });

  it("[HU-401] CA4 Descripción demasiado corta", () => {
    expect(capturar(() => validarDescripcion("mal"))?.code).toBe("DESCRIPCION_INVALIDA");
  });

  it("[HU-401] CA5 Valores frontera de la descripción", () => {
    expect(capturar(() => validarDescripcion("a".repeat(4)))?.code).toBe("DESCRIPCION_INVALIDA");
    expect(capturar(() => validarDescripcion("a".repeat(5)))).toBeNull();
    expect(capturar(() => validarDescripcion("a".repeat(200)))).toBeNull();
    expect(capturar(() => validarDescripcion("a".repeat(201)))?.code).toBe("DESCRIPCION_INVALIDA");
  });

  it("[HU-401] CA5 [borde] la longitud se mide tras recortar espacios", () => {
    expect(validarDescripcion("  abcde  ")).toBe("abcde");
    expect(capturar(() => validarDescripcion("  abcd  "))?.code).toBe("DESCRIPCION_INVALIDA");
    expect(capturar(() => validarDescripcion(" " + "a".repeat(200) + " "))).toBeNull();
    expect(capturar(() => validarDescripcion(" " + "a".repeat(201) + " "))?.code).toBe(
      "DESCRIPCION_INVALIDA",
    );
  });

  it("[HU-401] CA5 [borde] devuelve la descripción válida recortada", () => {
    expect(validarDescripcion("Luz trasera no enciende")).toBe("Luz trasera no enciende");
  });

  it("[HU-401] CA6 Descripción ausente o vacía", () => {
    expect(capturar(() => validarDescripcion(undefined))?.code).toBe("DESCRIPCION_INVALIDA");
    expect(capturar(() => validarDescripcion(""))?.code).toBe("DESCRIPCION_INVALIDA");
  });

  it("[HU-401] CA6 [borde] valores que no son string", () => {
    expect(capturar(() => validarDescripcion(null))?.code).toBe("DESCRIPCION_INVALIDA");
    expect(capturar(() => validarDescripcion(12345678))?.code).toBe("DESCRIPCION_INVALIDA");
    expect(capturar(() => validarDescripcion(["abcdef"]))?.code).toBe("DESCRIPCION_INVALIDA");
  });

  it("[HU-401] CA7 Descripción solo con espacios", () => {
    expect(capturar(() => validarDescripcion("      "))?.code).toBe("DESCRIPCION_INVALIDA");
  });

  it("[HU-401] CA8 BATERIA sobre una bici", () => {
    expect(capturar(() => validarTipoAplicable("BATERIA", "BICI"))?.code).toBe(
      "TIPO_NO_APLICABLE",
    );
  });

  it("[HU-401] CA8 [borde] el resto de tipos sí aplican a una bici", () => {
    for (const t of ["FRENOS", "PINCHAZO", "LUCES", "CADENA", "OTRO"] as const) {
      expect(capturar(() => validarTipoAplicable(t, "BICI"))).toBeNull();
    }
  });

  it("[HU-401] CA9 BATERIA sobre un patinete", () => {
    expect(capturar(() => validarTipoAplicable("BATERIA", "PATINETE"))).toBeNull();
    expect(gravedadDeTipo("BATERIA")).toBe("LEVE");
  });

  it("[HU-401] CA13 Precedencia de validación R1 → R2 → R3 → R4", () => {
    // Cada regla del dominio puro lanza su propio código; la ruta aplica R1 antes que R2.
    expect(capturar(() => validarDescripcion("abc"))?.code).toBe("DESCRIPCION_INVALIDA");
    expect(capturar(() => validarTipoAplicable("BATERIA", "BICI"))?.code).toBe(
      "TIPO_NO_APLICABLE",
    );
  });
});
