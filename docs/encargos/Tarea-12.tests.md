# Tarea-12 · mapa de tests
Encargo: docs/encargos/Tarea-12.md · Fichero: apps/api/tests/domain/catalogo.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-006 CA1 | [HU-006] CA1 Patinete bajo el umbral | specs/vehiculos · Batería baja y reservable · `esBateriaBaja`/`esReservable` |
| HU-006 CA1 | [HU-006] CA1 [borde] batería 19 baja, 20 no, 21 no | umbral < 20 |
| HU-006 CA2 | [HU-006] CA2 Patinete en el umbral | batería 20 no es baja |
| HU-006 CA3 | [HU-006] CA3 Batería 0 | 0 es baja |
| HU-006 CA3 | [HU-006] CA3 [borde] patinete con batería null no es batería baja | design.md · `bateria !== null` |
| HU-006 CA4 | [HU-006] CA4 Patinetes bajo el umbral siguen visibles | semilla P-001..P-020 |
| HU-006 CA5 | [HU-006] CA5 Bicis | bici DISPONIBLE reservable, sin batería baja |
| HU-006 CA10 | [HU-006] CA10 Vehículo averiado no reservable | `reservable` requiere DISPONIBLE |
| HU-006 CA11 | [HU-006] CA11 Vehículo reservado no reservable | idem |
| HU-006 CA11 | [HU-006] CA11 [borde] vehículo EN_USO no es reservable | idem |
| HU-006 CA12 | [HU-006] CA12 Patinete DISPONIBLE con batería baja | P-019, P-020 |
| HU-006 CA12 | [HU-006] CA12 [borde] patinete RESERVADO con batería baja… | bateriaBaja independiente del estado |
| HU-003 CA1 | [HU-003] CA1 Estación normal | specs/estaciones · Semáforo · `calcularSemaforo` |
| HU-003 CA2 | [HU-003] CA2 Vacía sin ningún vehículo físico | semáforo VACIA |
| HU-003 CA3 | [HU-003] CA3 Vacía con vehículos no disponibles | VACIA con averiados/reservados |
| HU-003 CA4 | [HU-003] CA4 Estación llena | LLENA |
| HU-003 CA4 | [HU-003] CA4 [borde] llena con docksLibres 0 y vacía con docksLibres 1 sin disponibles | prioridad LLENA |
| HU-003 CA5 | [HU-003] CA5 Vacía y llena a la vez | LLENA prevalece |
| HU-003 CA6 | [HU-003] CA6 Un solo disponible no es vacía (frontera) | NORMAL |
| HU-003 CA7 | [HU-003] CA7 Último dock libre (frontera) | NORMAL |
| HU-003 CA8 | [HU-003] CA8 Solo patinetes de batería baja disponibles | semáforo mira estado, no reservable |
| HU-002 CA3 | [HU-002] CA3 Cifras por estación | specs/estaciones · Cálculo de disponibilidad · `calcularResumen` |
| HU-002 CA3 | [HU-002] CA3 [borde] el resumen tiene exactamente los siete campos | contrato EstacionResumen |
| HU-002 CA5 | [HU-002] CA5 Docks libres con vehículo averiado | R2/R3 |
| HU-002 CA6 | [HU-002] CA6 Vehículo en uso (cifras antes y después) | EN_USO no cuenta |
| HU-002 CA7 | [HU-002] CA7 Vehículo reservado | RESERVADO presente, no disponible |
| HU-005 CA1 | [HU-005] CA1 Filtro por tipo y batería | specs/vehiculos · `filtrarVehiculos` |
| HU-005 CA2 | [HU-005] CA2 Bicis con batería mínima | bateriaMin excluye bicis |
| HU-005 CA3 | [HU-005] CA3 bateriaMin sin tipo | idem |
| HU-005 CA4 | [HU-005] CA4 bateriaMin = 0 (frontera inferior) | idem |
| HU-005 CA4 | [HU-005] CA4 [borde] patinete con batería 0 cumple bateriaMin = 0 | idem |
| HU-005 CA5 | [HU-005] CA5 bateriaMin = 100 (frontera superior) | idem |
| HU-005 CA6 | [HU-005] CA6 Filtros combinados tipo, estación y disponibilidad | AND |
| HU-005 CA6 | [HU-005] CA6 [borde] no muta la lista de entrada | pureza |
| HU-005 CA7 | [HU-005] CA7 Combinación de los cuatro filtros | AND |
| HU-005 CA7 | [HU-005] CA7 [borde] bateriaMin igual a la batería incluye el vehículo | `>=` |
| HU-005 CA8 | [HU-005] CA8 soloDisponibles omitido equivale a false | soloDisponibles false |
| HU-005 CA11 | [HU-005] CA11 Sin filtros | 80 vehículos ordenados por id |
| HU-005 CA11 | [HU-005] CA11 [borde] ordena por id con comparación de cadena | design.md decisión 4 |
| HU-005 CA11 | [HU-005] CA11 [borde] filtrar por una estación sin vehículos devuelve lista vacía | estacionId |
| HU-005 CA20 | [HU-005] CA20 Vehículo EN_USO sin filtros | EN_USO visible |
| HU-005 CA21 | [HU-005] CA21 Vehículo EN_USO desaparece con soloDisponibles | R5 |
| HU-005 CA22 | [HU-005] CA22 Vehículo EN_USO desaparece al filtrar por estación | R5 |

## Huecos de la spec
- Los tipos `VehiculoDto` y `EstacionResumen` no están definidos campo a campo en design.md/tasks.md. Los tests asumen `VehiculoDto = {id, tipo, estacionId, estado, bateria, reservable, bateriaBaja}` y `EstacionResumen` con los 7 campos de HU-002.
- Forma exacta del argumento `estacion` de `calcularResumen` y si `vehiculosPresentes` se filtra internamente (EN_USO) no está especificada; los tests pasan solo vehículos presentes y `{id, nombre, capacidad, activa}`.
- Los criterios de endpoint (422, 404, estación inactiva, orden Intl.Collator, contrato sin texto) y de UI quedan para 3.5 y 4.6. HU-005 CA9, CA10, CA12-CA19, HU-002 CA1/CA2/CA4/CA8-CA10, HU-003 CA9 y HU-006 CA6-CA9 no se cubren aquí.
