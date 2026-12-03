# E3 · Tarifas, bonos y penalizaciones

Cierre del change `e3-tarifas-bonos-penalizaciones` (épica E3, HU-300 a HU-309). El change queda archivado en `openspec/changes/archive/2026-12-03-e3-tarifas-bonos-penalizaciones/` y las specs vivas se crean: `tarifas`, `bonos`, `penalizaciones`, `cuenta`, `ui-cuenta`.

## Resumen

- **HU-300** Datos semilla de bonos y excesos de u2 y u3 (`npm run seed`, idempotente).
- **HU-301** Tarifa estándar al devolver (bici y patinete) y `GET /api/prestamos/:id` solo para el titular.
- **HU-302** Ventajas por bono vigente al inicio, fijado al desbloquear (BASICO y PLUS).
- **HU-303** Tope diario de 6,00 € por usuario y día natural en Europe/Madrid; el recargo no cuenta para el tope.
- **HU-304** Recargo de 5,00 € por préstamo excedido (más de 4 h); incidencia GRAVE sin cobro.
- **HU-305** Bloqueo de 7 días por dos excesos en 30 días (ventana inclusiva), con `USUARIO_BLOQUEADO` en el desbloqueo.
- **HU-306** `POST /api/usuarios/:id/bonos` con errores `FECHA_NO_PERMITIDA`, `BONO_YA_ACTIVO` y `NO_ES_TITULAR`.
- **HU-307** `GET /api/usuarios/:id/cuenta`: bono, viaje en curso, bloqueo, pagado hoy, excesos en 30 días e historial.
- **HU-308** Pantalla «Mi cuenta» con avisos de excesos y bloqueo, historial e importes en euros.
- **HU-309** Contratación de bono desde «Mi cuenta» con tipo, fecha por defecto y mensajes de error de la API.

## Desviaciones y correcciones de spec

- Correcciones aprobadas con P2 `5a5970a` (spec alineada con el código real de E2) y `06c2a66` (bono fijado al desbloquear, HU-302 CA10, tarea 3.0 nueva). Ambas en `docs/evidencias/puertas.md`.

## Deuda anotada (hallazgos QA no bloqueantes)

Veredicto QA `APTO` (vuelta 1). Quedan como deuda, pendientes de decisión humana:

1. **HU-309 CA2:** ningún test a nivel de `MiCuentaPage` comprueba que la cuenta se recarga y muestra el bono tras contratar. El test de `ContratarBono` solo verifica `onContratado`.
2. **Validación manual:** `apps/api/src/routes/bonos.ts` y `apps/api/src/domain/bonos.ts` validan a mano en lugar de con zod. El comportamiento es correcto (422 `PARAMETRO_INVALIDO` y `FECHA_NO_PERMITIDA`). Decisión de una persona.
3. **Trazabilidad:** commit `3a03500` con nombre «Tarea-desconocida» (corrección de HU-302 CA10). Incidencia menor.

Aceptados por QA: `X-User-Id` ausente resuelto por `requireUser`; `GET /api/estaciones` extra en `MiCuentaPage`; formato de fechas e historial vacío no fijados en spec; `NO_ES_TITULAR` antes que la validación del cuerpo (`docs/decisiones.md`).

## Verificación

- QA: `docs/evidencias/qa/e3-tarifas-bonos-penalizaciones.md`, veredicto **APTO** (vuelta 1).
- Tests (según el informe de QA): API 576 y web 123, en verde. `npm run build` OK y `npm audit` con 0 vulnerabilidades.
- Trazabilidad por criterio: `docs/evidencias/trazabilidad.md` (sección E3).

## Puertas

- P1 de HU-300 a HU-309: APROBADA (2026-12-02) en `docs/evidencias/puertas.md`.
- P2 del change: APROBADA, últimos hashes `5a5970a` y `06c2a66` en `docs/evidencias/puertas.md`.
- P3: pendiente (aprobación humana de esta PR con CI en verde).

## Issues que cierra

Closes #11
Closes #12
Closes #13
Closes #14
Closes #15
Closes #16
Closes #17
Closes #18
Closes #19
Closes #20

🤖 Generated with [Claude Code](https://claude.com/claude-code)
