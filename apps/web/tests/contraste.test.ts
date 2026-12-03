import { describe, expect, it } from "vitest";

function luminancia(hex: string): number {
  const c = [1, 3, 5].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
}

export function contraste(a: string, b: string): number {
  const [l1, l2] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (l1 + 0.05) / (l2 + 0.05);
}

describe("contraste WCAG >= 4,5:1", () => {
  it.each([
    ["blanco sobre verde", "#ffffff", "#15803d"],
    ["blanco sobre ámbar", "#ffffff", "#b45309"],
    ["blanco sobre rojo", "#ffffff", "#b91c1c"],
    ["blanco sobre azul NTT", "#ffffff", "#0072bc"],
    ["blanco sobre azul NTT hover", "#ffffff", "#005a94"],
    ["blanco sobre marino", "#ffffff", "#070f26"],
    ["marino sobre superficie", "#070f26", "#f6f8fa"],
  ])("%s", (_n, fg, bg) => {
    expect(contraste(fg, bg)).toBeGreaterThanOrEqual(4.5);
  });
});
