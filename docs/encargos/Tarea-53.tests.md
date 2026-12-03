# Tarea-53 · mapa de tests
Encargo: docs/encargos/Tarea-53.md · Fichero: apps/api/tests/incidencias-acceso.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-403 CA5 | [HU-403] CA5 Averiado no se puede reservar | design.md dec. 7 y 14 · 409 VEHICULO_NO_DISPONIBLE |
| HU-403 CA5 | [HU-403] CA5 [borde] el rechazo no crea reserva y vale para otro usuario | 409 VEHICULO_NO_DISPONIBLE, sin fila en reservas |
| HU-403 CA5 | [HU-403] CA5 [borde] vehículo semilla B-060 AVERIADO tampoco se reserva | 409 VEHICULO_NO_DISPONIBLE |
| HU-403 CA6 | [HU-403] CA6 Averiado no se puede desbloquear | 409 VEHICULO_NO_DISPONIBLE, sin préstamo |
| HU-403 CA6 | [HU-403] CA6 [borde] B-060 AVERIADO semilla no crea préstamo | 409 VEHICULO_NO_DISPONIBLE |
| HU-403 CA7 | [HU-403] CA7 Averiado desaparece de los disponibles | dec. 14 · GET /api/vehiculos?soloDisponibles=true |
| HU-403 CA7 | [HU-403] CA7 [borde] los demás disponibles siguen apareciendo y B-060 no | filtro correcto, no vacío |

## Huecos de la spec
- CA7 de la historia usa `?estado=DISPONIBLE`, que no existe; se usa `soloDisponibles=true` (brief y dec. 14).
- Forma de la respuesta de `GET /api/vehiculos`: se asume array de objetos con `id`.
