# Changelog

## 2026-12-03 · E4 · HU-400, HU-401, HU-402, HU-403, HU-404, HU-405, HU-406, HU-407, HU-408, HU-409, HU-410

- Change `e4-incidencias-mantenimiento-panel` archivado en `openspec/changes/archive/2026-12-03-e4-incidencias-mantenimiento-panel/` tras QA APTO (vuelta 1).
- Incidencias y mantenimiento: `POST /api/vehiculos/:id/incidencias` con gravedad derivada del tipo, duplicados y límite diario de 5 por usuario (Europe/Madrid), efecto GRAVE sobre el vehículo (AVERIADO, reserva caducada, sin cobro del viaje del titular), cola del operario `GET /api/incidencias`, ciclo de vida `PATCH /api/incidencias/:id` y rehabilitación al resolver; panel del gestor `GET /api/panel` (disponibilidad, viajes e ingresos de hoy, incidencias abiertas y top 3 estaciones); interfaz de reporte y panel con cola del operario. Semilla de la incidencia de B-060.
- Specs afectadas (creadas): `incidencias`, `efecto-vehiculo`, `panel`, `ui-incidencias`.
- Deuda no bloqueante (hallazgos QA): documentación desfasada en HU-403 CA7 y HU-407 CA11 (`?estado=DISPONIBLE` frente a `soloDisponibles=true`), e `decisiones.md` frente a `design.md` sobre la estación inactiva al devolver (404 frente a 409). Detalle en `docs/evidencias/trazabilidad.md`.

## 2026-12-03 · E3 · HU-300, HU-301, HU-302, HU-303, HU-304, HU-305, HU-306, HU-307, HU-308, HU-309

- Change `e3-tarifas-bonos-penalizaciones` archivado en `openspec/changes/archive/2026-12-03-e3-tarifas-bonos-penalizaciones/` tras QA APTO (vuelta 1).
- Tarifas, bonos y penalizaciones: cálculo de tarifa al devolver (bici y patinete) con tope diario de 6,00 € y recargo de 5,00 € por exceso de más de 4 h, bono BASICO o PLUS fijado al desbloquear, bloqueo de 7 días por dos excesos en 30 días, contratación de bono (`POST /api/usuarios/:id/bonos`), consulta de «Mi cuenta» (`GET /api/usuarios/:id/cuenta`) y pantallas «Mi cuenta» y contratación de bono; semilla de bonos y excesos de u2 y u3.
- Specs afectadas (creadas): `tarifas`, `bonos`, `penalizaciones`, `cuenta`, `ui-cuenta`.
- Deuda no bloqueante: HU-309 CA2 sin test a nivel de página y validación manual en lugar de zod. Detalle en `docs/evidencias/trazabilidad.md`.

## 2026-12-03 · E2 · HU-200, HU-201, HU-202, HU-203, HU-204, HU-205, HU-206, HU-207, HU-208

- Change `e2-reservas-prestamos` archivado en `openspec/changes/archive/2026-12-03-e2-reservas-prestamos/` tras QA APTO (vuelta 1).
- Reservas y préstamos: `POST /api/vehiculos/:id/reservar` (10 minutos), `POST /api/vehiculos/:id/desbloquear` con precedencia R1-R6, `POST /api/prestamos/:id/devolver` con minutos redondeados hacia arriba, batería de patinetes y marca de préstamos excedidos (más de 4 h), `GET /api/prestamos/en-curso` y `POST /api/mantenimiento/ejecutar` con reloj inyectable; UI de reservar/desbloquear y del préstamo en curso con devolución.
- Specs afectadas (creadas): `reservas`, `prestamos`, `mantenimiento`, `ui-prestamos`.
- Desviación: SPEC-DESVIADA en la Tarea-19 (firmas del repositorio), corregida con P2 `4d6ba36`. Huecos de spec abiertos (decisión humana): HU-208 CA6 y HU-207 CA9. Detalle en `docs/evidencias/trazabilidad.md`.

## 2026-12-03 · E1 · HU-001, HU-002, HU-003, HU-004, HU-005, HU-006, HU-007

- Change `e1-estaciones-flota` archivado en `openspec/changes/archive/2026-12-03-e1-estaciones-flota/` tras QA APTO (vuelta 0).
- Estaciones y flota: datos semilla (`npm run seed` y carga automática en dev con BD vacía), `GET /api/estaciones` y `GET /api/estaciones/:id` con disponibilidad y semáforo VACIA/NORMAL/LLENA, `GET /api/vehiculos` con filtros combinables y marca de batería baja (`reservable`, `bateriaBaja`), y UI de listado, ficha, filtros y selector de usuario demo (cabecera `X-User-Id`).
- Specs afectadas (creadas): `estaciones`, `seed`, `ui-catalogo`, `vehiculos`.
- Desviación registrada en HU-005 CA15 (opción sin filtro en Tipo y Estación): ver `docs/evidencias/trazabilidad.md`.

## 2026-12-03 · E0 · HU-100, HU-101, HU-102, HU-103, HU-104

- Change `e0-base` archivado en `openspec/changes/archive/2026-12-03-e0-base/` tras QA APTO (vuelta 2).
- Base común del monorepo: npm workspaces (`apps/api`, `apps/web`) con scripts `dev`, `test`, `build` y `seed`; `GET /api/usuarios` con usuarios demo y roles, identificados por `X-User-Id` sin login ni JWT.
- Contrato de errores `{ code, message }` (404/422/409/403), reloj inyectable con `createApp({ clock })` y día en `Europe/Madrid`, y convención de importes en céntimos con `formatEuros`.
- Specs afectadas (creadas): `monorepo`, `usuarios`, `errores`, `reloj`, `importes`.
- HU-105 (checklist transversal de QA) no forma parte de este change; se verifica sobre E1–E4.
