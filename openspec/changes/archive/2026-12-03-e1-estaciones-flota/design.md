## Context

Stack fijado en `.claude/hints/stack-y-estandares.md`: Node 22, TypeScript estricto, Express 5, SQLite `better-sqlite3`, zod, React + Vite, Vitest + Supertest. Decisiones en `docs/decisiones.md` (prevalecen sobre las historias). Se asume `e0-base` ya implementado.

## Decisiones

1. **Reglas en funciones puras** en `apps/api/src/domain/estaciones.ts` y `domain/vehiculos.ts`, sin acceso a BD. La capa de rutas carga filas y delega.
2. **Seed** (`apps/api/src/db/seed.ts`): `seedDatabase(db)` con `INSERT ... ON CONFLICT(id) DO NOTHING` (o `INSERT OR IGNORE`) en transacción; no pisa estados existentes. `isDatabaseEmpty(db)` (0 estaciones y 0 vehículos y 0 usuarios) decide el autoseed. `npm run seed` ejecuta `seedDatabase`; `npm run dev` de la API llama a `seedDatabase` antes de `listen` solo si `isDatabaseEmpty`.
3. **Reparto con E0**: HU-100 solo scaffolding; HU-101 backend de usuarios/middleware; aquí solo se siembran usuarios u1..u5 y se consume `GET /api/usuarios`.
4. **Orden de estaciones**: por nombre con `Intl.Collator('es')` (Á como A): Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF. Vehículos por id (comparación de cadena: "B-" < "P-").
5. **Estaciones inactivas**: tratadas como inexistentes (404 `ESTACION_NO_ENCONTRADA`); sus vehículos no se devuelven en `/api/vehiculos`.

## Modelo de datos

- `estaciones(id TEXT PK, nombre TEXT, capacidad INTEGER > 0, activa INTEGER 0/1)`
- `vehiculos(id TEXT PK, tipo 'BICI'|'PATINETE', estacion_id TEXT NULL FK, estado 'DISPONIBLE'|'RESERVADO'|'EN_USO'|'AVERIADO', bateria INTEGER NULL 0-100)`
- `usuarios(id, nombre, rol)` (esquema de E0): u1 Laia Ferrer USUARIO, u2 Marc Soler USUARIO, u3 Nerea Climent USUARIO, u4 Pau Gisbert OPERARIO, u5 Joan Martí GESTOR.
- Invariantes: `estacion_id` NULL si EN_USO; `bateria` NULL en bicis.

## Reglas de negocio

- Presentes: DISPONIBLE, RESERVADO, AVERIADO (R2). `docksLibres = capacidad - presentes`.
- `bicisDisponibles`/`patinetesDisponibles`: solo DISPONIBLE (R3).
- Semáforo (R4): `docksLibres = 0` -> `LLENA`; si no, 0 DISPONIBLE -> `VACIA`; si no `NORMAL`. Mira estado, no `reservable`.
- `bateriaBaja = tipo === 'PATINETE' && bateria !== null && bateria < 20` (0 es baja).
- `reservable = estado === 'DISPONIBLE' && !bateriaBaja` (decisión HU-006).
- Filtros (R5) con Y: `tipo`, `estacionId`, `soloDisponibles` (default false), `bateriaMin` 0-100 (excluye bicis, `bateria` null). `estacionId` excluye EN_USO; `soloDisponibles=true` excluye no DISPONIBLE. Los vehículos de estación inactiva nunca se devuelven; los EN_USO (sin estación) solo aparecen sin filtros que los excluyan.
- Validación zod; error -> 422 `{ code: 'PARAMETRO_INVALIDO', message }` en castellano. `bateriaMin` entero estricto (`/^\d+$/`, 0-100). `soloDisponibles` solo `true`/`false`. `tipo` solo `BICI`/`PATINETE`.
- Errores 404 `{ code: 'ESTACION_NO_ENCONTRADA', message }`.

## Frontend

- Rutas: `/` (filtros + tabla condicional + listado) y `/estaciones/:id`.
- Cabecera con `<select>` etiquetado "Usuario"; estado en `localStorage` clave `bicicampus.userId`; cliente `fetch` añade `X-User-Id`.
- Textos UI confirmados en las historias (carga, error, vacío, "Batería baja", "Volver al listado").
- Semáforo con texto siempre visible y contraste >= 4,5:1.

## Riesgos

- El `reservable` de ficha/búsqueda en E1 se usará en E2; mantener el cálculo único en `domain/vehiculos.ts`.

## Preguntas abiertas

Ninguna [PREGUNTA] abierta.
