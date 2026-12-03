# Tarea-59 · mapa de tests
Encargo: docs/encargos/Tarea-59.md · Fichero: apps/web/tests/reportar-incidencia-acceso.test.tsx

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-409 CA8 | [HU-409] CA8 Punto de acceso al formulario (ficha de vehículo) | tasks.md 7.2 · AccionesVehiculo abre FormularioIncidencia |
| HU-409 CA8 | [HU-409] CA8 Punto de acceso al formulario (préstamo en curso) | tasks.md 7.2 · PrestamoEnCurso abre FormularioIncidencia |
| HU-409 CA8 | [HU-409] CA8 [borde] botón con vehículo averiado | 7.2 · botón siempre disponible |
| HU-409 CA8 | [HU-409] CA8 [borde] la ficha pasa el vehículo: envía al POST de ese vehículo | POST /api/vehiculos/:id/incidencias |
| HU-409 CA8 | [HU-409] CA8 [borde] con tipo PATINETE / BICI en la ficha | prop `tipo?` pasada al formulario |
| HU-409 CA8 | [HU-409] CA8 [borde] en el préstamo el tipo se pide solo al abrir | 7.2 · sin llamadas extra en carga inicial |
| HU-409 CA8 | [HU-409] CA8 [borde] préstamo de patinete / bici | 7.2 · tipo vía GET /api/vehiculos |
| HU-409 CA8 | [HU-409] CA8 [borde] sin préstamo no hay botón | HU-208 CA5 |

## Huecos de la spec
- Forma exacta de GET /api/vehiculos asumida con `id` y `tipo`.
- Nombre accesible del selector (/tipo/i) y del campo (/descripción/i) asumidos de HU-409 CA1.
