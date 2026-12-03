# Tarea-47 · mapa de tests
Encargo: docs/encargos/Tarea-47.md · Fichero: apps/api/tests/domain/incidencias-panel.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-405 CA4 | [HU-405] CA4 Grave antes que leve aunque sea más reciente | design.md decisión 12 · `ordenarCola` |
| HU-405 CA5 | [HU-405] CA5 Misma gravedad ordenada por antigüedad | tasks 2.3 · `creadaEn` ASC |
| HU-405 CA5 | [HU-405] CA5 [borde] compara por instante y no por texto | tasks 2.3 · `Date.parse` |
| HU-405 CA6 | [HU-405] CA6 Empate exacto de creadaEn | decisión 12 · `id` ASC determinista |
| HU-405 CA6 | [HU-405] CA6 [borde] no muta la entrada | tasks 2.3 · no muta |
| HU-408 CA4 | [HU-408] CA4 Los averiados salen del denominador | decisión 13 · `calcularDisponibilidad` |
| HU-408 CA5 | [HU-408] CA5 Redondeo a 1 decimal | decisión 13 |
| HU-408 CA5 | [HU-408] CA5 [borde] 100 % y 79 de 79 | decisión 13 (CA1/CA2 de la historia) |
| HU-408 CA6 | [HU-408] CA6 Ningún vehículo disponible | decisión 13 |
| HU-408 CA7 | [HU-408] CA7 Todos averiados | decisión 13 · denominador 0 -> 0 |
| HU-408 CA7 | [HU-408] CA7 [borde] flota vacía no lanza ni da NaN | tasks 2.3 · `0` si denominador 0 |
| HU-408 CA15 | [HU-408] CA15 Frontera de la ventana de 7 días | tasks 2.3 · `ventana7d` |
| HU-408 CA15 | [HU-408] CA15 [borde] extremos inclusivos … | decisión 13 · inclusivo |
| HU-408 CA15 | [HU-408] CA15 [borde] es 7x24h exactas … | notas HU-408 · 7×24 h |

## Huecos de la spec
- `ordenarCola` no especifica explícitamente que devuelve un array nuevo ordenado; se asume.
