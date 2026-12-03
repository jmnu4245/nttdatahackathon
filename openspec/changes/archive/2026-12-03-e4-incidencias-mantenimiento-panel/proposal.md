## Why

Una bici con los frenos rotos no puede aparecer como disponible. E4 permite reportar incidencias sobre un vehículo, da al operario una cola con ciclo de vida y ofrece al gestor un panel de la flota. Épica: `docs/epicas/E4.md`; plan: `docs/plan/E4-plan.md`.

## What Changes

- Dato semilla de la incidencia FRENOS sobre B-060 (HU-400).
- `POST /api/vehiculos/:id/incidencias` con validación, gravedad derivada, duplicados y límite diario (HU-401, HU-402).
- Efecto sobre el vehículo, reservas y viajes en curso (HU-403, HU-404): `AVERIADO`, reserva a `CADUCADA`, `prestamos.sin_cobro = 1`, devolución que deja `AVERIADO`.
- `GET /api/incidencias` (cola) y `PATCH /api/incidencias/:id` (ciclo de vida y rehabilitación) (HU-405, HU-406, HU-407).
- `GET /api/panel` (HU-408).
- Frontend: formulario de reporte (HU-409) y pantalla compartida de panel y cola (HU-410).

Historias: HU-400 a HU-410 (`docs/historias/`).

## Capabilities

### New Capabilities
- `incidencias`: reporte, validación, cola y ciclo de vida.
- `efecto-vehiculo`: efecto de las incidencias sobre vehículo, reserva y préstamo; rehabilitación.
- `panel`: KPIs de flota.
- `ui-incidencias`: formulario, panel y cola.

### Modified Capabilities
Ninguna spec viva se edita. Se extiende en código `finalizarPrestamo` de E2 (estado final del vehículo) y se escribe la columna `prestamos.sin_cobro` que E3 lee.

## Alcance

Incidencias, cola, ciclo de vida, rehabilitación, batería al resolver, panel y su UI.

## Fuera de alcance

Fotos adjuntas, mantenimiento preventivo por kilómetros, repuestos, gráficas históricas de más de 7 días y notificaciones externas.
