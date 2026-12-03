# Registro de puertas humanas

Todas las aprobaciones humanas del flujo SDD se registran en esta tabla.
El hook `.claude/hooks/guard-puertas.js` lee este fichero de forma determinista:

- **P1 (Puerta 1 · Historias y plan):** requerida antes de escribir en `openspec/changes/<id>/` para una `HU-XXX`.
- **P2 (Puerta 2 · Spec OpenSpec):** requerida antes de escribir código en `apps/*/src/` o `packages/*/src/`.
- **P3 (Puerta 3 · Veredicto QA):** aprobar la PR (el change ya archivado dentro de ella) con CI en verde.
- **PC (Puerta de cambio):** aprobación ante un cambio de requisitos (`CAMBIO-NN`).

Formato obligatorio de fila aprobada:
`| <P1|P2|P3|PC> | <HU-XXX o change-id> | APROBADA | YYYY-MM-DD | <notas> |`

| Puerta | Artefacto / ID | Estado | Fecha | Notas |
|---|---|---|---|---|
| P1 | HU-100 | APROBADA | 2026-12-02 | E0 · Arranque local y scripts del monorepo |
| P1 | HU-101 | APROBADA | 2026-12-02 | E0 · Usuarios demo y roles (sin autenticación) |
| P1 | HU-102 | APROBADA | 2026-12-02 | E0 · Contrato de errores de negocio y validación |
| P1 | HU-103 | APROBADA | 2026-12-02 | E0 · Reloj simulable en Europe/Madrid |
| P1 | HU-104 | APROBADA | 2026-12-02 | E0 · Importes en céntimos y formato en euros |
| P1 | HU-105 | APROBADA | 2026-12-02 | E0 · Interfaz en castellano, responsive y accesible |
| P1 | HU-001 | APROBADA | 2026-12-02 | E1 · Datos semilla (estaciones, flota y usuarios demo) |
| P1 | HU-002 | APROBADA | 2026-12-02 | E1 · Listado de estaciones con disponibilidad |
| P1 | HU-003 | APROBADA | 2026-12-02 | E1 · Semáforo de estación |
| P1 | HU-004 | APROBADA | 2026-12-02 | E1 · Ficha de estación con sus vehículos |
| P1 | HU-005 | APROBADA | 2026-12-02 | E1 · Búsqueda de vehículos con filtros combinables |
| P1 | HU-006 | APROBADA | 2026-12-02 | E1 · Aviso de batería baja y vehículo no reservable |
| P1 | HU-007 | APROBADA | 2026-12-02 | E1 · Selector de usuario demo en la cabecera |
| P1 | HU-200 | APROBADA | 2026-12-02 | E2 · Reservar un vehículo durante 10 minutos |
| P1 | HU-201 | APROBADA | 2026-12-02 | E2 · Desbloquear un vehículo e iniciar el préstamo |
| P1 | HU-202 | APROBADA | 2026-12-02 | E2 · Precedencia de reglas al reservar y desbloquear |
| P1 | HU-203 | APROBADA | 2026-12-02 | E2 · Mantenimiento: caducidad de reservas con reloj inyectable |
| P1 | HU-204 | APROBADA | 2026-12-02 | E2 · Devolver un vehículo en una estación |
| P1 | HU-205 | APROBADA | 2026-12-02 | E2 · Consumo de batería del patinete al devolver |
| P1 | HU-206 | APROBADA | 2026-12-02 | E2 · Marcar préstamos excedidos (más de 4 horas) |
| P1 | HU-207 | APROBADA | 2026-12-02 | E2 · Interfaz para reservar y desbloquear |
| P1 | HU-208 | APROBADA | 2026-12-02 | E2 · Interfaz del préstamo en curso y devolución |
| P1 | HU-300 | APROBADA | 2026-12-02 | E3 · Datos semilla de E3 (bonos y excesos de usuarios demo) |
| P1 | HU-301 | APROBADA | 2026-12-02 | E3 · Cálculo de la tarifa estándar al devolver |
| P1 | HU-302 | APROBADA | 2026-12-02 | E3 · Ventajas de tarifa por bono |
| P1 | HU-303 | APROBADA | 2026-12-02 | E3 · Tope diario de tarifas |
| P1 | HU-304 | APROBADA | 2026-12-02 | E3 · Recargo por exceso de uso (más de 4 h) |
| P1 | HU-305 | APROBADA | 2026-12-02 | E3 · Penalización: bloqueo por excesos repetidos |
| P1 | HU-306 | APROBADA | 2026-12-02 | E3 · Contratar un bono (API) |
| P1 | HU-307 | APROBADA | 2026-12-02 | E3 · Consulta de "Mi cuenta" (API) |
| P1 | HU-308 | APROBADA | 2026-12-02 | E3 · Vista "Mi cuenta" (interfaz) |
| P1 | HU-309 | APROBADA | 2026-12-02 | E3 · Contratar bono desde la interfaz |
| P1 | HU-400 | APROBADA | 2026-12-02 | E4 · Dato semilla de incidencia (B-060) |
| P1 | HU-401 | APROBADA | 2026-12-02 | E4 · Reportar una incidencia (validación y gravedad) |
| P1 | HU-402 | APROBADA | 2026-12-02 | E4 · Control de duplicados y límite diario de incidencias |
| P1 | HU-403 | APROBADA | 2026-12-02 | E4 · Efecto de la incidencia sobre el estado del vehículo |
| P1 | HU-404 | APROBADA | 2026-12-02 | E4 · Incidencia durante un viaje en curso |
| P1 | HU-405 | APROBADA | 2026-12-02 | E4 · Cola de incidencias del operario |
| P1 | HU-406 | APROBADA | 2026-12-02 | E4 · Ciclo de vida de la incidencia (cambio de estado) |
| P1 | HU-407 | APROBADA | 2026-12-02 | E4 · Resolver incidencia: rehabilitar vehículo y recargar batería |
| P1 | HU-408 | APROBADA | 2026-12-02 | E4 · API del panel de indicadores de flota |
| P1 | HU-409 | APROBADA | 2026-12-02 | E4 · Interfaz para reportar una incidencia |
| P1 | HU-410 | APROBADA | 2026-12-02 | E4 · Interfaz del panel de flota y cola del operario |
| P2 | e0-base | APROBADA | 2026-12-02 | Spec y contrato técnico de E0 aprobados |
| P2 | e1-estaciones-flota | APROBADA | 2026-12-02 | Spec y contrato técnico de E1 aprobados |
| P2 | e2-reservas-prestamos | APROBADA | 2026-12-02 | Spec y contrato técnico de E2 aprobados (usuarios.bloqueado_hasta TEXT NULL confirmado) |
| P2 | e3-tarifas-bonos-penalizaciones | APROBADA | 2026-12-02 | Spec y contrato técnico de E3 aprobados (sin_cobro, bono futuro null, bloqueo.hasta UTC) |
| P2 | e4-incidencias-mantenimiento-panel | APROBADA | 2026-12-02 | Spec y contrato técnico de E4 aprobados (PATCH 403→404→422→409, sin_cobro confirmado) |
| P2 | e0-base | APROBADA | 2026-12-02 | fe64f02 · solo rutas test/→tests/ en tasks.md, sin cambio de contrato |
| P2 | e1-estaciones-flota | APROBADA | 2026-12-02 | fe64f02 · solo rutas test/→tests/ en tasks.md, sin cambio de contrato |
| P2 | e2-reservas-prestamos | APROBADA | 2026-12-02 | fe64f02 · solo rutas test/→tests/ en tasks.md, sin cambio de contrato |
| P2 | e3-tarifas-bonos-penalizaciones | APROBADA | 2026-12-02 | fe64f02 · solo rutas test/→tests/ en tasks.md, sin cambio de contrato |
| P2 | e4-incidencias-mantenimiento-panel | APROBADA | 2026-12-02 | fe64f02 · solo rutas test/→tests/ en tasks.md, sin cambio de contrato |
| P3 | e0-base | APROBADA | 2026-12-03 | 73b8986 · APTO · CI verde · PR #48 |
| P2 | e1-estaciones-flota | RECHAZADA | 2026-12-03 | 85069ac · tarea 4.0 crea apps/web/tests/setup.ts y el guard no-tests del implementador lo bloquea: mover a apps/web/vitest.setup.ts |
| P2 | e1-estaciones-flota | APROBADA | 2026-12-03 | 05a1707 · tarea 4.0 de infraestructura web (deps y vitest.setup.ts) y sección 4 reescrita · HU-002..HU-007 |
| P2 | e1-estaciones-flota | APROBADA | 2026-12-03 | baf822c · opción sin filtro de Tipo y Estación fijada en tasks.md 4.4 (value vacío, Todos/Todas) · HU-005 CA15 |
| P3 | e1-estaciones-flota | APROBADA | 2026-12-03 | c73c70f · APTO · CI verde · PR #49 |
| P2 | e2-reservas-prestamos | APROBADA | 2026-12-03 | 4d6ba36 · firmas del repo, fechas string ISO, tareas 1.5 y 2.3, secciones 3-4 completadas y reserva CADUCADA sin ventana aceptada · HU-200..HU-208 |
| P3 | e2-reservas-prestamos | APROBADA | 2026-12-03 | d3bd03a · APTO · CI verde · PR #51 |
| P2 | e3-tarifas-bonos-penalizaciones | APROBADA | 2026-12-03 | 5a5970a · spec alineada con el código real de E2 (cobro en finalizarPrestamo, fechas string ISO, GET prestamos/:id con titularidad, botón Contratar bono siempre visible) · HU-300..HU-309 |
| P2 | e3-tarifas-bonos-penalizaciones | APROBADA | 2026-12-03 | 06c2a66 · bono fijado al desbloquear (tarea 3.0 nueva, 3.1 reabierta, HU-302 CA10) · HU-300..HU-309 |
| P2 | e4-incidencias-mantenimiento-panel | APROBADA | 2026-12-03 | 6cf9e57 · spec alineada con el código real de main (soloDisponibles, finalizarPrestamo en repo, fechas string ISO, sin_cobro existente, semilla en seed-data, web con apiFetch y /panel) · HU-400..HU-410 |
| P3 | e4-incidencias-mantenimiento-panel | APROBADA | 2026-12-03 | f2fdaed · APTO · CI verde · PR #55 (código ya en main por PR #54) |
| P3 | e3-tarifas-bonos-penalizaciones | APROBADA | 2026-12-03 | 7fe42d0 · APTO · CI verde · PR #52 mergeada |
