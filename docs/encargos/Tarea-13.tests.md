# Tarea-13 · mapa de tests
Encargo: docs/encargos/Tarea-13.md · Ficheros: apps/api/tests/estaciones.test.ts, apps/api/tests/vehiculos.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-002 CA1 | [HU-002] CA1 Solo estaciones activas | specs/estaciones · GET /api/estaciones solo activas |
| HU-002 CA2 | [HU-002] CA2 Contrato de resumen | design.md · EstacionResumen sin `vehiculos` |
| HU-002 CA3 | [HU-002] CA3 Cifras por estación (8 filas, it.each) | R2, R3 · cifras semilla |
| HU-002 CA4 | [HU-002] CA4 Orden alfabético en castellano | design.md decisión 4 · Intl.Collator('es') |
| HU-002 CA5 | [HU-002] CA5 Docks libres con vehículo averiado | R2 |
| HU-002 CA6 | [HU-002] CA6 Vehículo en uso (cifras antes y después) | R2, EN_USO sin estación |
| HU-002 CA7 | [HU-002] CA7 Vehículo reservado | R2, R3 |
| HU-003 CA1-CA8 | [HU-003] CA1 ... CA8 (datos ad-hoc) | R4 · semáforo VACIA/NORMAL/LLENA |
| HU-003 CA2 | [HU-003] CA2 [borde] la estación inactiva sin vehículos no aparece aunque esté vacía | R1 |
| HU-004 CA1-CA3 | [HU-004] CA1 ... CA3 | GET /api/estaciones/:id, orden por id |
| HU-004 CA4 | [HU-004] CA4 Estación inactiva | 404 ESTACION_NO_ENCONTRADA |
| HU-004 CA5 | [HU-004] CA5 Estación inexistente | 404 ESTACION_NO_ENCONTRADA |
| HU-004 CA1 | [HU-004] CA1 [borde] la ficha excluye vehículos EN_USO y ya sin estación | R2 |
| HU-004 CA4 | [HU-004] CA4 [borde] estación activa que pasa a inactiva devuelve 404 | 404 ESTACION_NO_ENCONTRADA |
| HU-005 CA1-CA8 | [HU-005] CA1 ... CA8 | R5 filtros combinables |
| HU-005 CA9, CA12-CA14 | [HU-005] CA9, CA12, CA13, CA14 (+ bordes 101, decimal/vacío, minúsculas) | 422 PARAMETRO_INVALIDO |
| HU-005 CA10, CA11 | [HU-005] CA10, CA10 [borde], CA11 | estaciones inactivas excluidas; 80 vehículos |
| HU-005 CA20-CA22 | [HU-005] CA20, CA21, CA22 | EN_USO |
| HU-006 CA1-CA6 | [HU-006] CA1 ... CA6 | R6 bateriaBaja/reservable; sin texto |
| HU-006 CA10-CA12 | [HU-006] CA10, CA11, CA12 | reservable = DISPONIBLE && !bateriaBaja |
| HU-006 CA3, CA11 | [borde] batería 0 con bateriaMin=0; patinete RESERVADO con batería baja | R6 |

## Huecos de la spec
- `bateriaMin=` (vacío) y `bateriaMin=50.5`: spec dice entero estricto `/^\d+$/`; asumido 422 (design.md). `tipo=bici` en minúsculas asumido 422 (enum estricto).
- Las columnas SQL (`estaciones(id,nombre,capacidad,activa)`, `vehiculos(id,tipo,estacion_id,estado,bateria)`) se toman de design.md y seed.test.ts.
