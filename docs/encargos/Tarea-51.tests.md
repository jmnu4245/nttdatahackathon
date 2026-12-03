# Tarea-51 · mapa de tests
Encargo: docs/encargos/Tarea-51.md · Fichero: apps/api/tests/incidencias-efecto.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-403 CA1 | [HU-403] CA1 Grave pone el vehículo en AVERIADO | design.md · decisión 7 · DISPONIBLE -> AVERIADO conservando estación |
| HU-403 CA1 | [HU-403] CA1 [borde] tras la grave el vehículo ya no se puede reservar ni desbloquear | decisión 14 · 409 VEHICULO_NO_DISPONIBLE |
| HU-403 CA2 | [HU-403] CA2 Leve no cambia el estado | decisión 7 · LEVE nunca cambia el estado |
| HU-403 CA3 | [HU-403] CA3 Leve sobre vehículo reservado | decisión 7 · reserva sigue ACTIVA |
| HU-403 CA4 | [HU-403] CA4 Grave sobre vehículo reservado anula la reserva | decisión 7 · reserva CADUCADA, cupo liberado |
| HU-403 CA4 | [HU-403] CA4 [borde] la reserva de otro vehículo del mismo usuario no se toca | decisión 7 |
| HU-403 CA8 | [HU-403] CA8 Segunda grave sobre un vehículo ya averiado | decisión 7 · AVERIADO sin cambios |
| HU-403 CA9 | [HU-403] CA9 Leve sobre vehículo averiado no lo cambia | decisión 7 |
| HU-404 CA1 | [HU-404] CA1 Grave del titular con viaje en curso no se cobra | decisión 7/8 · sin_cobro = 1, EN_USO |
| HU-404 CA1 | [HU-404] CA1 [borde] leve del titular no marca sin_cobro | decisión 8 |
| HU-404 CA5 | [HU-404] CA5 Grave de otro usuario sobre un vehículo en uso | decisión 7 · sin_cobro solo del titular |
| HU-404 CA6 | [HU-404] CA6 Grave del titular tras finalizar el viaje | decisión 7 · cobro FINALIZADO intacto, AVERIADO |

## Huecos de la spec
- La parte de devolución de HU-404 CA5 (AVERIADO al devolver) y CA2/CA3 pertenece a la tarea 4.3 y no se cubre aquí.
- Se leen columnas `prestamos.sin_cobro`, `importe_cent`, `recargo_cent` y `GET /api/vehiculos/:id` con `estado`/`estacionId`, por design.md y la historia.
