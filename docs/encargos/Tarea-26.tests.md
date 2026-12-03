# Tarea-26 · mapa de tests
Encargo: docs/encargos/Tarea-26.md · Fichero: apps/api/tests/domain/tarifas.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-301 CA1-CA8 | [HU-301] CA1 … CA8 (+ CA1 [borde] 0 min) | tasks.md 1.2 · `tarifaBase` / `calcularCobro` |
| HU-302 CA1-CA6 | [HU-302] CA1 … CA6 (+ CA3 [borde] PLUS 1 min = 33) | tasks.md 1.2 · `tarifaBase` con bono |
| HU-302 CA7-CA11 | [HU-302] CA7 … CA11 (+ CA11 [borde] varios bonos) | tasks.md 1.4 · `bonoVigente`, `diaMadrid` (inclusivo, Europe/Madrid) |
| HU-303 CA1-CA5, CA7, CA8 | [HU-303] CA1 … CA8 (+ CA2/CA3 [borde] `aplicarTope`, CA5 [borde] `diaMadrid` verano/invierno) | tasks.md 1.3 · `aplicarTope`, `calcularCobro` |
| HU-304 CA1-CA5, CA7, CA8 | [HU-304] CA1 … CA8 (+ CA1 [borde] suma total) | tasks.md 1.3 · recargo 500 tras tope, `sinCobro` |

## Huecos de la spec
- HU-302 CA10 y HU-304 CA2/CA3 (determinar `excedido`, bono contratado en viaje) dependen de repo/API (3.7); aquí solo se prueba la parte pura.
- HU-301 CA9 y HU-303 CA6 son de API/repo (3.7).
- design.md decisión 2 dice "Sin bono: `null`", ambiguo; se interpreta como el parámetro `bono = null`.
