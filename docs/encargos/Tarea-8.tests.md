# Tarea-8 · mapa de tests
Encargo: docs/encargos/Tarea-8.md · Fichero: apps/web/tests/formatEuros.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-104 CA1 | [HU-104] CA1 Formato de importes | specs/importes · Formato de importes en euros (tabla completa) |
| HU-104 CA1 | [HU-104] CA1 [borde] 99999 céntimos (justo bajo 1.000) sin punto de millar | millar desde 1.000 |
| HU-104 CA1 | [HU-104] CA1 [borde] 100001 céntimos (justo sobre 1.000) con punto de millar | millar desde 1.000 |
| HU-104 CA1 | [HU-104] CA1 [borde] 1 céntimo | coma decimal, 2 decimales |
| HU-104 CA1 | [HU-104] CA1 [borde] millones agrupan cada tres cifras | punto de millar |
| HU-104 CA5 | [HU-104] CA5 Formato español sin NBSP | sin U+00A0/U+202F, espacio U+0020 |
| HU-104 CA5 | [HU-104] CA5 [borde] un único espacio, solo U+0020, antes de € | normalización de NBSP |

## Huecos de la spec
- Importes negativos y no enteros en `formatEuros` no están especificados; sin tests.
