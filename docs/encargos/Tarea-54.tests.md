# Tarea-54 · mapa de tests
Encargo: docs/encargos/Tarea-54.md · Fichero: apps/api/tests/incidencias-cola.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-405 CA1 | [HU-405] CA1 Cola con datos semilla | design.md dec. 12 · `GET /api/incidencias?estado=` |
| HU-405 CA2 | [HU-405] CA2 Usuario sin permiso | 403 ROL_NO_AUTORIZADO |
| HU-405 CA2 | [HU-405] CA2 [borde] sin cabecera X-User-Id también es 403 | tasks 5.1 · 403 sin cabecera |
| HU-405 CA3 | [HU-405] CA3 Gestor tampoco ve la cola | 403 ROL_NO_AUTORIZADO |
| HU-405 CA4 | [HU-405] CA4 Grave antes que leve aunque sea más reciente | dec. 12 · orden GRAVE primero |
| HU-405 CA5 | [HU-405] CA5 Misma gravedad ordenada por antigüedad | dec. 12 · creada_en ASC |
| HU-405 CA5 | [HU-405] CA5 [borde] la antigüedad se compara como instante, no como texto | 1 ms de diferencia |
| HU-405 CA6 | [HU-405] CA6 Empate exacto de creadaEn | dec. 12 · desempate id ASC |
| HU-405 CA7 | [HU-405] CA7 Filtro por estado | dec. 12 · filtro + orden |
| HU-405 CA8 | [HU-405] CA8 Filtro sin resultados | 200 [] |
| HU-405 CA9 | [HU-405] CA9 Sin filtro de estado | dec. 12 · todas, ordenadas |
| HU-405 CA10 | [HU-405] CA10 Datos de cada elemento | tasks 5.1 · forma del elemento |
| HU-405 CA11 | [HU-405] CA11 Estado fuera del enum | 422 PARAMETRO_INVALIDO |
| HU-405 CA11 | [HU-405] CA11 [borde] el enum distingue mayúsculas | 422 PARAMETRO_INVALIDO |

## Huecos de la spec
- Ninguno.
