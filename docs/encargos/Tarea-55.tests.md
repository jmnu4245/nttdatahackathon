# Tarea-55 · mapa de tests
Encargo: docs/encargos/Tarea-55.md · Fichero: apps/api/tests/incidencias-estado.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-406 CA1 | [HU-406] CA1 Tomar una incidencia | design.md · decisión 11 · PATCH 200, resueltaEn null |
| HU-406 CA2 | [HU-406] CA2 Resolver una incidencia en reparación | decisión 11 · resueltaEn = reloj |
| HU-406 CA3 | [HU-406] CA3 Salto de ABIERTA a RESUELTA | 409 TRANSICION_INVALIDA |
| HU-406 CA4 | [HU-406] CA4 Matriz de transiciones (9 filas) | 200 / 409 TRANSICION_INVALIDA |
| HU-406 CA5 | [HU-406] CA5 Usuario sin rol de operario | 403 ROL_NO_AUTORIZADO |
| HU-406 CA6 | [HU-406] CA6 Gestor tampoco puede cambiar estados | 403 ROL_NO_AUTORIZADO |
| HU-406 CA7 | [HU-406] CA7 Rol antes que transición | 403 antes que 409 |
| HU-406 CA7 | [HU-406] CA7 [borde] sin cabecera | 403 ROL_NO_AUTORIZADO |
| HU-406 CA8 | [HU-406] CA8 Incidencia inexistente | 404 INCIDENCIA_NO_ENCONTRADA |
| HU-406 CA8 | [HU-406] CA8 [borde] rol antes que existencia | orden de errores, decisión 11 |
| HU-406 CA10 | [HU-406] CA10 Estado fuera del enum | 422 PARAMETRO_INVALIDO |
| HU-406 CA10 | [HU-406] CA10 [borde] estado ausente | 422 PARAMETRO_INVALIDO |
| HU-406 CA10 | [HU-406] CA10 [borde] 404 antes que 422 | orden de errores, decisión 11 |
| HU-406 CA10 | [HU-406] CA10 Transición al mismo estado | 409 TRANSICION_INVALIDA |

## Huecos de la spec
- La historia HU-406 tiene dos escenarios "CA10" (enum/ausente y mismo estado); ambos se nombran CA10.
