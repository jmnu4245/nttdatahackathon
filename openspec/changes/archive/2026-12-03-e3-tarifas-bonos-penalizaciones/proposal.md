## Why

Hoy nadie sabe cuánto cuesta un viaje. E3 calcula el importe al devolver, permite contratar un bono, aplica recargo y penalización por exceso de uso y ofrece la vista "Mi cuenta". Épica: `docs/epicas/E3.md`; plan: `docs/plan/E3-plan.md`.

## What Changes

- Cálculo de tarifa estándar al devolver (HU-301, issue #12), bono vigente al inicio (HU-302, #13), tope diario (HU-303, #14) y recargo por exceso (HU-304, #15).
- Bloqueo de 7 días por 2 excesos en 30 días (HU-305, #16), persistido en `usuarios.bloqueado_hasta`.
- `POST /api/usuarios/:id/bonos` (HU-306, #17) y `GET /api/usuarios/:id/cuenta` (HU-307, #18).
- Datos semilla de bonos y excesos de u2/u3 (HU-300, #11).
- Frontend: vista "Mi cuenta" (HU-308, #19) y contratación de bono (HU-309, #20).

Historias: HU-300 a HU-309 (`docs/historias/`).

## Capabilities

### New Capabilities
- `tarifas`: importe, bono, tope y recargo al devolver.
- `bonos`: contratación de bonos.
- `penalizaciones`: bloqueo por excesos repetidos.
- `cuenta`: API "Mi cuenta".
- `ui-cuenta`: pantalla "Mi cuenta" y formulario de bono.

### Modified Capabilities
Ninguna spec previa se edita; se extiende la devolución de E2 (`POST /api/prestamos/:id/devolver`) con los campos de cobro, y el mantenimiento de E2 recalcula el bloqueo al marcar excedidos.

## Alcance

Cálculo en céntimos, bonos BASICO/PLUS, tope 6,00 €, recargo 5,00 €, bloqueo, cuenta y UI.

## Fuera de alcance

Pasarela de pago, facturas, bonos anuales, descuentos por colectivo y edición de tarifas desde la UI.

## Impact

- `apps/api` (dominio de tarifas, repos, rutas, esquema, semilla) y `apps/web` (página Mi cuenta).
- Depende de `e0-base`, `e1-estaciones-flota` y `e2-reservas-prestamos` (tabla `prestamos`, `minutos`, `excedido`, `usuarios.bloqueado_hasta`, `GET /api/prestamos/:id`). Interactúa con E4 R7 (viaje sin cobro).
