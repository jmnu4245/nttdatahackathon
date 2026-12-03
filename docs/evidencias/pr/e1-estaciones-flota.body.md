# E1 · Estaciones y flota

Cierre del change `e1-estaciones-flota` (épica E1, HU-001 a HU-007). El change queda archivado en `openspec/changes/archive/2026-12-03-e1-estaciones-flota/` y las specs vivas se actualizan (`estaciones`, `seed`, `ui-catalogo`, `vehiculos`).

## Resumen

- **HU-001** Datos semilla (9 estaciones, 80 vehículos, usuarios demo), `npm run seed` y carga automática en dev solo con BD vacía.
- **HU-002** `GET /api/estaciones` con disponibilidad y listado en la UI.
- **HU-003** Semáforo de estación VACIA / NORMAL / LLENA (R4).
- **HU-004** `GET /api/estaciones/:id` con vehículos presentes, y ficha en la UI.
- **HU-005** `GET /api/vehiculos` con filtros combinables (Y) y pantalla de filtros y tabla de resultados.
- **HU-006** Marca de batería baja (`bateriaBaja`) y `reservable`, con aviso en la UI.
- **HU-007** Selector de usuario demo en la cabecera, cabecera `X-User-Id` y persistencia en `localStorage`.

## Desviación registrada

HU-005 CA15 (opción sin filtro en Tipo y Estación): la spec decía «opción vacía» sin fijar el texto. El implementador puso Todos/Todas. La spec se corrigió en `tasks.md` 4.4 (P2 `baf822c`: `value=""`, texto «Todas» en Estación y «Todos» en Tipo). Se ajustó el test de CA15 y el código no se tocó. Detalle en `docs/evidencias/trazabilidad.md`.

## Verificación

- QA: `docs/evidencias/qa/e1-estaciones-flota.md`, veredicto **APTO** (vuelta 0).
- Tests: API 171 y web 51, todos en verde (según el informe de QA).
- Trazabilidad por criterio: `docs/evidencias/trazabilidad.md`.

## Puertas

- P1 de HU-001 a HU-007: APROBADA (2026-12-02) en `docs/evidencias/puertas.md`.
- P2 del change: APROBADA, último hash `baf822c` en `docs/evidencias/puertas.md`.
- P3: pendiente (aprobación humana de esta PR).

## Issues que cierra

Closes #27
Closes #28
Closes #29
Closes #30
Closes #31
Closes #32
Closes #33

🤖 Generated with [Claude Code](https://claude.com/claude-code)
