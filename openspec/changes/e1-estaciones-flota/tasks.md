## 1. Seed (HU-001)

- [ ] 1.1 Crear `apps/api/src/db/seed-data.ts`: exporta `ESTACIONES`, `VEHICULOS` (generados según reparto de E1; batería `100 - 4*(n-1)` de P-001..P-016, P-017=20, P-018=19, P-019=10, P-020=5; B-060 `AVERIADO`; bicis `bateria: null`) y `USUARIOS` (u1..u5 con rol). Cubre HU-001 CA1-CA7.
- [ ] 1.2 Actualizar `apps/api/src/db/schema.sql` (añadiendo tablas `estaciones` y `vehiculos` junto a `usuarios` de E0) y crear `apps/api/src/db/seed.ts` con `seedDatabase(db: Database): void` (transacción, `INSERT OR IGNORE`, nunca sobrescribe estados) e `isDatabaseEmpty(db: Database): boolean` (0 estaciones, 0 vehículos y 0 usuarios). Regla: idempotente, sin duplicados ni errores. Cubre HU-001 CA8.
- [ ] 1.3 Modificar `apps/api/package.json`: script `seed` (`tsx src/db/seed-cli.ts`) y crear `apps/api/src/db/seed-cli.ts` que abre la BD con `openDb()` (`src/db/index.ts`) y llama a `seedDatabase`. Cubre HU-001 CA1, CA8.
- [ ] 1.4 Modificar `apps/api/src/server.ts` (arranque dev de E0): si `isDatabaseEmpty(db)` llamar `seedDatabase(db)` antes de `listen`; si no, no tocar datos. Cubre HU-001 CA9, CA10.
- [ ] 1.5 Tests `apps/api/tests/seed.test.ts`: `it('[HU-001] CA1 ...')` a `CA10` con BD SQLite en memoria.

## 2. Dominio (HU-002, HU-003, HU-006)

- [ ] 2.1 Crear `apps/api/src/domain/vehiculos.ts`: `esBateriaBaja(v: {tipo; bateria: number|null}): boolean` (`PATINETE && bateria !== null && bateria < 20`) y `esReservable(v): boolean` (`estado === 'DISPONIBLE' && !esBateriaBaja(v)`); tipo `VehiculoDto`. Cubre HU-006 CA1-CA5, CA10-CA12.
- [ ] 2.2 Crear `apps/api/src/domain/estaciones.ts`: `calcularResumen(estacion, vehiculosPresentes): EstacionResumen` (R2, R3) y `calcularSemaforo(docksLibres: number, disponibles: number): 'VACIA'|'NORMAL'|'LLENA'` (`docksLibres === 0` -> LLENA; `disponibles === 0` -> VACIA; si no NORMAL). Cubre HU-003 CA1-CA8, HU-002 CA3, CA5-CA7.
- [ ] 2.3 Crear `apps/api/src/domain/filtros.ts`: `filtrarVehiculos(vehiculos, filtros: {tipo?; estacionId?; soloDisponibles: boolean; bateriaMin?: number}): VehiculoDto[]` (Y; `bateriaMin` excluye bicis; `estacionId` excluye EN_USO; orden por id). Cubre HU-005 CA1-CA8, CA11, CA20-CA22.
- [ ] 2.4 Tests de dominio `apps/api/tests/domain/*.test.ts` con nombres `[HU-003] CA1 ...`, etc.

## 3. API REST (HU-002, HU-004, HU-005, HU-006)

- [ ] 3.1 Crear `apps/api/src/routes/estaciones.ts`: `GET /api/estaciones` -> `EstacionResumen[]` solo `activa = 1`, ordenadas con `Intl.Collator('es')` por nombre, sin `vehiculos`. Cubre HU-002 CA1-CA7, HU-003.
- [ ] 3.2 En el mismo fichero: `GET /api/estaciones/:id` -> `{ ...EstacionResumen, vehiculos: VehiculoDto[] }` (presentes DISPONIBLE/RESERVADO/AVERIADO, orden por id). Error: inexistente o inactiva -> `404 { code: 'ESTACION_NO_ENCONTRADA', message }` en castellano. Cubre HU-004 CA1-CA5.
- [ ] 3.3 Crear `apps/api/src/routes/vehiculos.ts`: `GET /api/vehiculos` con zod (`tipo: enum`, `estacionId: string`, `soloDisponibles: 'true'|'false'` default false, `bateriaMin: /^\d+$/` entero 0-100). Excluir vehículos de estaciones inactivas. Error: `422 { code: 'PARAMETRO_INVALIDO', message }` en castellano. Respuesta con `id, tipo, estacionId, estado, bateria, reservable, bateriaBaja` y sin texto de aviso. Cubre HU-005 CA1-CA14, CA20-CA22, HU-006 CA6.
- [ ] 3.4 Registrar ambos routers en `apps/api/src/app.ts` (`createApp`), reutilizando el manejador de errores `{ code, message }` de E0.
- [ ] 3.5 Tests Supertest `apps/api/tests/estaciones.test.ts` y `vehiculos.test.ts`, un test por CA con id (`[HU-004] CA4 ...`), incluidos los casos con datos ad-hoc (EN_USO, RESERVADO, batería 0, estación VACIA/LLENA).

## 4. Frontend (HU-002, HU-004, HU-005, HU-006, HU-007)

- [ ] 4.1 Crear `apps/web/src/api/client.ts`: `apiFetch(path, init?)` que añade `X-User-Id` leído de `localStorage['bicicampus.userId']` (por defecto `u1`) y tipos `Estacion`, `EstacionDetalle`, `Vehiculo`. Cubre HU-007 CA9.
- [ ] 4.2 Crear `apps/web/src/components/UserSelector.tsx` (`<label>Usuario</label>` + `<select>`): carga `GET /api/usuarios`, por defecto u1, persiste en `localStorage`, vuelve a u1 si el guardado no existe, muestra "Usuarios no disponibles" en error; montarlo en `components/Header.tsx`. Cubre HU-007 CA1-CA8, CA10.
- [ ] 4.3 Crear `apps/web/src/pages/EstacionesPage.tsx` (ruta `/`): listado con nombre, bicis, patinetes, docks libres, `SemaforoBadge` (texto VACIA/NORMAL/LLENA + color, contraste >= 4,5:1) y botón "Ver"; estados "Cargando estaciones..." y "No se han podido cargar las estaciones" con "Reintentar". Cubre HU-002 CA8-CA10, HU-003 CA9.
- [ ] 4.4 Crear `apps/web/src/components/FiltrosVehiculos.tsx` y `VehiculosTabla.tsx`: filtros Tipo, Estación (8 activas), Batería ≥, Solo disponibles con label; tabla "Vehículos" (id, tipo, estación, estado, batería) bajo los filtros y sobre el listado solo si hay algún filtro; "No hay vehículos que cumplan los filtros", "Buscando vehículos...", error con `message` o "No se ha podido realizar la búsqueda"; texto "Batería baja" según `bateriaBaja`. Cubre HU-005 CA15-CA19, HU-006 CA7.
- [ ] 4.5 Crear `apps/web/src/pages/EstacionPage.tsx` (ruta `/estaciones/:id`): ficha con vehículos y "Batería baja" por `bateriaBaja`, enlace "Volver al listado", "Estación no encontrada" ante 404, "Cargando estación...", "No se ha podido cargar la estación" con "Reintentar". Cubre HU-004 CA6-CA9, HU-006 CA8, CA9.
- [ ] 4.6 Tests Vitest en `apps/web/tests/*.test.tsx` con nombre `[HU-00X] CAn ...` para cada CA de UI.
