# Plan E4 · Incidencias, mantenimiento y panel de flota

Estado de las historias: todas en `borrador` (pendientes de aprobación humana).

| Orden | Historia | Título | Prioridad | Estimación | Dependencias |
|---|---|---|---|---|---|
| 1 | [HU-400](../historias/HU-400.md) | Dato semilla de incidencia (B-060) | Must | S | HU-001 (E1) |
| 2 | [HU-401](../historias/HU-401.md) | Reportar incidencia (validación y gravedad) | Must | M | HU-001 (E1), HU-400 |
| 3 | [HU-402](../historias/HU-402.md) | Duplicados y límite diario | Must | S | HU-401 |
| 4 | [HU-403](../historias/HU-403.md) | Efecto sobre el estado del vehículo | Must | M | HU-401, E2 (reservas/desbloqueo) |
| 5 | [HU-404](../historias/HU-404.md) | Incidencia durante un viaje en curso | Must | M | HU-403, E2 (devolución), E3 (cobro) |
| 6 | [HU-405](../historias/HU-405.md) | Cola de incidencias del operario | Must | M | HU-400, HU-401 |
| 7 | [HU-406](../historias/HU-406.md) | Ciclo de vida (cambio de estado) | Must | S | HU-405 |
| 8 | [HU-407](../historias/HU-407.md) | Resolver: rehabilitar vehículo y batería | Must | M | HU-403, HU-406 |
| 9 | [HU-408](../historias/HU-408.md) | API del panel de flota | Must | L | HU-400, HU-401, HU-403, E2 (préstamos) |
| 10 | [HU-409](../historias/HU-409.md) | UI para reportar incidencia | Should | S | HU-401, HU-402, HU-007 (E1) |
| 11 | [HU-410](../historias/HU-410.md) | UI de panel y cola del operario | Should | M | HU-405, HU-406, HU-407, HU-408, HU-007 (E1) |

Notas de coherencia:
- Todas las historias Must dependen solo de historias Must anteriores en el orden, de E1 (HU-001) y de E2/E3. Las UI (HU-409, HU-410) son Should y ninguna Must depende de ellas.
- HU-404 depende de los préstamos de E2 y de la tarifa de E3. HU-408 depende de préstamos (E2). Deben estar implementados antes (orden E1 -> E2 -> E3 -> E4).
- HU-400 usa los usuarios semilla de E0 cargados en HU-001 y no los duplica.
- E4 R7 (averiado no reservable ni desbloqueable) se ejecuta en los endpoints de E2; HU-403 solo verifica el efecto.
- Decisiones de `docs/decisiones.md` aplicadas: `ROL_NO_AUTORIZADO` es 403, cambio de estado por `PATCH /api/incidencias/:id` con `{ estado }`, panel con disponibilidad `0.0` si denominador 0 y desempate del top 3 por `estacionId` ascendente, viaje con GRAVE del titular ni se cobra ni cuenta como `excedido`, y rutas/códigos de E2 alineados (`POST /api/vehiculos/:id/reservar`, `POST /api/vehiculos/:id/desbloquear`, `POST /api/prestamos/:id/devolver`, `VEHICULO_NO_DISPONIBLE`).
- Siguen abiertas [PREGUNTA] menores en HU-400, HU-401, HU-402, HU-403, HU-404, HU-405, HU-406, HU-407, HU-408, HU-409 y HU-410 (no cubiertas por decisiones.md); resolver antes de aprobar.
- Dependencia transversal: las historias con selector de usuario demo dependen de HU-007 (Must).
