# Tarea-16 · mapa de tests
Encargo: docs/encargos/Tarea-16.md · Ficheros: apps/web/tests/estaciones-page.test.tsx, estacion-page.test.tsx, filtros-vehiculos.test.tsx (helper: apps/web/tests/helpers/api.tsx)

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-002 CA8 | [HU-002] CA8 Interfaz de listado | ui-catalogo · Pantalla de listado · nombre, bicis, patinetes, docks, semáforo, "Ver" |
| HU-002 CA9 | [HU-002] CA9 Estado de carga | ui-catalogo · "Cargando estaciones..." |
| HU-002 CA10 | [HU-002] CA10 Estado de error | ui-catalogo · error + "Reintentar", sin listado |
| HU-002 CA10 | [HU-002] CA10 [borde] Reintentar repite la petición… | tasks 4.3 · Reintentar repite la petición |
| HU-003 CA9 | [HU-003] CA9 Semáforo en el listado de la UI | ui-catalogo · texto VACIA/NORMAL/LLENA visible |
| HU-003 CA9 | [HU-003] CA9 [borde] colores del semáforo… | tasks 4.3 · `SEMAFORO_COLORES`, contraste >= 4,5:1 |
| HU-004 CA6 | [HU-004] CA6 Navegar desde el listado | ui-catalogo · "Ver" -> `/estaciones/:id` |
| HU-004 CA7 | [HU-004] CA7 Volver al listado | ui-catalogo · enlace "Volver al listado" |
| HU-004 CA7 | [HU-004] CA7 [borde] la ficha muestra… | tasks 4.5 · ficha con nombre, semáforo, vehículos |
| HU-004 CA8 | [HU-004] CA8 URL inexistente o inactiva (ST-09, ST-99) | 404 ESTACION_NO_ENCONTRADA -> "Estación no encontrada" |
| HU-004 CA9 | [HU-004] CA9 Carga y error de la ficha | "Cargando estación..." |
| HU-004 CA9 | [HU-004] CA9 [borde] error distinto de 404… | "No se ha podido cargar la estación" + Reintentar |
| HU-006 CA8 | [HU-006] CA8 Aviso en la ficha | "Batería baja" + "No reservable" (P-018) |
| HU-006 CA8 | [HU-006] CA8 [borde] el aviso depende de bateriaBaja… | design.md · bateriaBaja no derivada de bateria |
| HU-006 CA9 | [HU-006] CA9 Sin aviso en bicis | B-001..B-010 sin aviso |
| HU-005 CA15 | [HU-005] CA15 Interfaz de filtros | 4 controles con label; 8 estaciones activas |
| HU-005 CA16 | [HU-005] CA16 Tabla de resultados | tabla "Vehículos", 17 filas, posición |
| HU-005 CA16 | [HU-005] CA16 [borde] batería null… / filtro por Estación… | tasks 4.4 · `—`/`N%`, query solo con filtros presentes |
| HU-005 CA17 | [HU-005] CA17 Sin filtros no hay tabla (+ borde) | sin filtros no se renderiza ni se llama a /api/vehiculos |
| HU-005 CA18 | [HU-005] CA18 Resultados vacíos | "No hay vehículos que cumplan los filtros" |
| HU-005 CA19 | [HU-005] CA19 Carga y error de la búsqueda (+ 2 bordes) | "Buscando vehículos...", message del 422, texto genérico |
| HU-006 CA7 | [HU-006] CA7 Aviso en la búsqueda (+ borde) | P-018..P-020 con aviso, P-001..P-017 sin |

## Huecos de la spec
- Nombre accesible de la tabla de la ficha y valores de `value` de las opciones del select Tipo no están fijados: los tests usan el texto visible ("Patinete", "Bici").
- Nombre/ids de las 8 estaciones simuladas son inventados (la semilla no se ha leído); solo se usan ST-01 (10 bicis), ST-07 (P-018) y ST-09/ST-99 (404).
