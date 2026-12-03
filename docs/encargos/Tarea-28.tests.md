# Tarea-28 · mapa de tests
Encargo: docs/encargos/Tarea-28.md · Fichero: apps/api/tests/domain/bonos.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-306 CA1 | [HU-306] CA1 Contratación correcta | tasks.md 1.6 · calcularHasta, validarContratacion |
| HU-306 CA2 | [HU-306] CA2 Bono con inicio futuro | 1.6 · hasta 2027-01-08 |
| HU-306 CA3 | [HU-306] CA3 Fecha pasada | 1.6 · FECHA_NO_PERMITIDA |
| HU-306 CA3 | [HU-306] CA3 [borde] desde = hoy no es pasado | 1.6 · `desde < hoy` |
| HU-306 CA3 | [HU-306] CA3 [borde] FECHA_NO_PERMITIDA antes que BONO_YA_ACTIVO | 1.6 · orden de errores |
| HU-306 CA4 | [HU-306] CA4 Bono solapado con uno vigente | 1.6 · BONO_YA_ACTIVO |
| HU-306 CA4 | [HU-306] CA4 [borde] solapa con cualquiera de varios existentes | 1.6 · BONO_YA_ACTIVO |
| HU-306 CA5 | [HU-306] CA5 Mismo día de fin del bono vigente | 1.6 · solapa inclusivo |
| HU-306 CA6 | [HU-306] CA6 Día siguiente al fin del bono vigente | 1.6 · hasta 2027-01-13 |
| HU-306 CA7 | [HU-306] CA7 Solapamiento con un bono futuro | 1.6 · BONO_YA_ACTIVO |
| HU-306 CA7 | [HU-306] CA7 [borde] solapa: extremos inclusivos y adyacencia | 1.6 · solapa |
| HU-306 CA8 | [HU-306] CA8 Un bono caducado no bloquea | 1.6 · caducados no solapan |
| HU-306 CA11 | [HU-306] CA11 Bono cuenta desde hoy (fin de mes) | 1.6 · 2027-01-31 -> 2027-03-01 |
| HU-306 CA11 | [HU-306] CA11 [borde] calcularHasta cruza año y febrero | 1.6 · aritmética UTC |
| HU-306 CA12 | [HU-306] CA12 Tipo inválido | 1.6 · PARAMETRO_INVALIDO |
| HU-306 CA12 | [HU-306] CA12 [borde] PARAMETRO_INVALIDO antes que FECHA_NO_PERMITIDA | 1.6 · orden de errores |
| HU-306 CA13 | [HU-306] CA13 Fecha inválida | 1.6 · PARAMETRO_INVALIDO |
| HU-306 CA13 | [HU-306] CA13 [borde] fecha inexistente de calendario | 1.6 · YYYY-MM-DD válido |

## Huecos de la spec
- Los tests comprueban `e.code` del error lanzado; no se asume la clase `AppError` ni el status.
