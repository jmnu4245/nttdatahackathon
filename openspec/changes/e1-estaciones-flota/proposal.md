## Why

BiciCampus necesita saber qué hay y dónde: estaciones con disponibilidad, ficha con vehículos y búsqueda filtrada. Es la base de datos y de consulta que usan E2-E4. Épica: `docs/epicas/E1.md`.

## What Changes

- Seed canónico e idempotente (`npm run seed`) de 9 estaciones, 80 vehículos y usuarios u1..u5, y autoseed en `npm run dev` solo con BD vacía (HU-001).
- `GET /api/estaciones` con disponibilidad y semáforo (HU-002, HU-003).
- `GET /api/estaciones/:id` con vehículos (HU-004).
- `GET /api/vehiculos` con filtros combinables (HU-005) y campos `reservable`/`bateriaBaja` (HU-006).
- Frontend: listado, ficha, filtros + tabla "Vehículos" y selector de usuario demo con `X-User-Id` (HU-002..HU-007).

Historias: HU-001, HU-002, HU-003, HU-004, HU-005, HU-006, HU-007 (`docs/historias/`).

## Capabilities

### New Capabilities
- `seed`: datos semilla y autoseed.
- `estaciones`: listado, ficha y semáforo.
- `vehiculos`: búsqueda, batería baja y reservable.
- `ui-catalogo`: pantallas web y selector de usuario.

### Modified Capabilities
Ninguna.

## Impact

- `apps/api` (dominio, repositorio SQLite, rutas, seed) y `apps/web` (pantallas, selector).
- Depende de `e0-base` (monorepo, esquema de BD, `GET /api/usuarios` HU-101, middleware `X-User-Id`, formato de errores). No se modifica aquí.

## Fuera de alcance

Mapa, geolocalización, fotos, tiempo real, alta/baja de estaciones o vehículos desde la UI; reservar/desbloquear (E2); bonos y préstamos de u2/u3 (E3); login/JWT; `GET /api/usuarios` y middleware (HU-101 en E0).
