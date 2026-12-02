## Why

El corazón de BiciCampus: coger una bici en segundos con reglas estrictas (horario, disponibilidad, batería, un solo vehículo por usuario, estación con dock libre). Épica: `docs/epicas/E2.md`; plan: `docs/plan/E2-plan.md`.

## What Changes

- `POST /api/vehiculos/:id/reservar`: reserva de 10 minutos (HU-200).
- `POST /api/vehiculos/:id/desbloquear`: crea el `Prestamo` con o sin reserva previa (HU-201).
- Orden de precedencia de reglas R1-R6 (HU-202).
- `POST /api/mantenimiento/ejecutar`: caducidad de reservas (HU-203) y marcado de excedidos (HU-206), con reloj inyectable.
- `POST /api/prestamos/:id/devolver`: devolución en estación, minutos redondeados hacia arriba (HU-204), consumo de batería (HU-205) y exceso > 4 h (HU-206).
- Frontend: botones Reservar/Desbloquear con errores (HU-207) y panel del préstamo en curso con devolución (HU-208).

Historias: HU-200 a HU-208 (`docs/historias/`).

## Capabilities

### New Capabilities
- `reservas`: reservar, desbloquear y precedencia de reglas.
- `prestamos`: devolución, batería y excedidos.
- `mantenimiento`: proceso único de caducidad y exceso.
- `ui-prestamos`: pantallas de reserva, desbloqueo y devolución.

### Modified Capabilities
Ninguna.

## Impact

- `apps/api` (dominio, repositorio, rutas, esquema) y `apps/web` (ficha de vehículo, panel de préstamo).
- Depende de `e0-base` (errores, reloj, middleware `X-User-Id`) y `e1-estaciones-flota` (semilla, `reservable`, selector de usuario).

## Fuera de alcance

Desbloqueo por QR/Bluetooth, reservas de más de 10 minutos, préstamos en nombre de otra persona, cálculo de importe, recargo y penalización (E3), averías (E4), cron externo.
