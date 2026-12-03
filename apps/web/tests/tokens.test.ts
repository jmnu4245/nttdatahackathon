import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

const leer = (f: string) => readFileSync(resolve(__dirname, "../src/styles", f), "utf8");

describe("tokens de diseño", () => {
  const tokens = leer("tokens.css");
  const base = leer("base.css");

  it.each([
    ["--color-marino", "#070f26"],
    ["--color-accion", "#0072bc"],
    ["--color-accion-hover", "#005a94"],
    ["--color-superficie", "#f6f8fa"],
  ])("define %s con %s", (nombre, hex) => {
    expect(tokens.toLowerCase()).toMatch(new RegExp(`${nombre}:\\s*${hex}`));
  });

  it("define la escala de espaciado de 4 a 48 px", () => {
    [4, 8, 12, 16, 24, 32, 48].forEach((px, i) =>
      expect(tokens).toMatch(new RegExp(`--espacio-${i + 1}:\\s*${px}px`)),
    );
  });

  it("base.css fija fondo, texto y foco visible de 2 px", () => {
    expect(base).toContain("var(--color-superficie)");
    expect(base).toContain("var(--color-texto)");
    expect(base).toMatch(/:focus-visible\s*{[^}]*outline:\s*2px solid var\(--color-accion\)/);
  });
});
