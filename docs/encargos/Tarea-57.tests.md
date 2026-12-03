# Tarea-57 · mapa de tests
Encargo: docs/encargos/Tarea-57.md · Fichero: apps/api/tests/panel.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-408 CA1 | [HU-408] CA1 Panel con datos semilla | design.md dec. 13 · forma de la respuesta |
| HU-408 CA2 | [HU-408] CA2 Panel con un viaje | dec. 13 · disponibilidad 98,7 y viajesHoy |
| HU-408 CA3 | [HU-408] CA3 Acceso denegado a no gestores | 403 ROL_NO_AUTORIZADO |
| HU-408 CA3 | [HU-408] CA3 [borde] sin cabecera X-User-Id es 403 | design.md dec. 14 · requireRole |
| HU-408 CA4 | [HU-408] CA4 Los averiados salen del denominador | dec. 13 · disponibilidadPct |
| HU-408 CA5 | [HU-408] CA5 Redondeo a 1 decimal | dec. 13 · redondeo |
| HU-408 CA6 | [HU-408] CA6 Ningún vehículo disponible | dec. 13 |
| HU-408 CA7 | [HU-408] CA7 Todos averiados | dec. 13 · denominador 0 -> 0 |
| HU-408 CA8 | [HU-408] CA8 Viajes de hoy: frontera del día natural (x3) | dec. 13 · viajesHoy, Europe/Madrid |
| HU-408 CA9 | [HU-408] CA9 Viajes de hoy incluye en curso y finalizados | dec. 13 |
| HU-408 CA10 | [HU-408] CA10 Ingresos de hoy suman importe y recargo | dec. 13 · ingresosHoyCent |
| HU-408 CA11 | [HU-408] CA11 Ingresos por fecha de fin, no de inicio | dec. 13 |
| HU-408 CA12 | [HU-408] CA12 Incidencias abiertas con desglose | dec. 13 · incidenciasAbiertas |
| HU-408 CA13 | [HU-408] CA13 Top 3 estaciones por salidas en 7 días | dec. 13 · topEstaciones |
| HU-408 CA14 | [HU-408] CA14 Menos de 3 estaciones con salidas | dec. 13 |
| HU-408 CA15 | [HU-408] CA15 Frontera de la ventana de 7 días (x3) | dec. 13 · ventana inclusiva |
| HU-408 CA16 | [HU-408] CA16 Empate en el top 3 / [borde] ST-02 y ST-04 solos | dec. 13 · desempate id ASC |
| HU-408 CA17 | [HU-408] CA17 Cada elemento del top identifica la estación | dec. 13 · { id, nombre, salidas } |

## Huecos de la spec
- La spec no fija columnas de `prestamos`; el test inserta `codigo` además de las listadas, asumiendo el esquema real.
