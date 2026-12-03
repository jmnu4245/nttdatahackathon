Veredicto actual: APTO

## Tareas
| Tarea | Modelo que la resolvió | Intentos |
|---|---|---|
| Tarea-11 (1.1–1.4, tests 1.5) | haiku | 1 (diseñador: 2 lanzamientos, el primero sin ficheros por rutas de guards ya corregidas) |
| Tarea-12 (2.1–2.3, tests 2.4) | haiku | 1 |
| Tarea-13 (3.1–3.4, tests 3.5) | haiku | 1 |
| Tarea-14 (4.0 infraestructura web) | haiku | 1 (sin tests; `npm install` por el coordinador) |
| Tarea-15 (4.1–4.2, tests de HU-007) | haiku | 1 |
| Tarea-16 (4.3–4.5, tests de páginas y filtros) | haiku | 1 |
| Tarea-17 (corrección de tests, vuelta 1) | diseñador de tests (sonnet) | 1 (HU-005 CA15 tras corregir la spec; HU-007 CA1 [borde] y CA4 por stub de fetch) |

Cambios de spec durante la unidad, con su P2: tarea 4.0 y sección 4 reescrita; setup de vitest en `apps/web/vitest.setup.ts` (P2 `RECHAZADA` y luego `APROBADA`, hash `05a1707`); opción sin filtro de Tipo y Estación en 4.4 (hash `baf822c`).

## Vuelta 0 — APTO

Veredicto: APTO
Origen del fallo: —

### Criterio → test
Cobertura comprobada con Grep de `[HU-XXX] CAn` en apps/api/tests y apps/web/tests. Todos los CA de HU-001..HU-007 tienen al menos un `it`, y los 222 tests pasan (171 API, 51 web).

| Criterio | Test (fichero · nombre) | Resultado |
|---|---|---|
| HU-001 CA1..CA8 | apps/api/tests/seed.test.ts · "[HU-001] CA1" … "[HU-001] CA8" (líneas 34–107) | ✅ |
| HU-001 CA9, CA10 | apps/api/tests/seed.test.ts · "[HU-001] CA9" (113, 121), "[HU-001] CA10" (127) | ✅ (solo la lógica; ver hallazgo 1) |
| HU-002 CA1..CA7 | apps/api/tests/estaciones.test.ts (51–129) y apps/api/tests/domain/catalogo.test.ts (CA3, CA5, CA6, CA7) | ✅ |
| HU-002 CA8..CA10 | apps/web/tests/estaciones-page.test.tsx (30, 48, 55, 66) | ✅ |
| HU-003 CA1..CA8 | apps/api/tests/estaciones.test.ts (138–205) y apps/api/tests/domain/catalogo.test.ts (162–222) | ✅ |
| HU-003 CA9 | apps/web/tests/estaciones-page.test.tsx · "[HU-003] CA9" (81, 93) | ✅ |
| HU-004 CA1..CA5 | apps/api/tests/estaciones.test.ts (212–274) | ✅ |
| HU-004 CA6 | apps/web/tests/estaciones-page.test.tsx · "[HU-004] CA6" (103) | ✅ |
| HU-004 CA7..CA9 | apps/web/tests/estacion-page.test.tsx (33–68) | ✅ |
| HU-005 CA1..CA14, CA20..CA22 | apps/api/tests/vehiculos.test.ts (52–162) y apps/api/tests/domain/catalogo.test.ts | ✅ (CA10 en líneas 103 y 107) |
| HU-005 CA15..CA19 | apps/web/tests/filtros-vehiculos.test.tsx (29–166) | ✅ |
| HU-006 CA1..CA6, CA10..CA12 | apps/api/tests/vehiculos.test.ts (171–261) y apps/api/tests/domain/catalogo.test.ts | ✅ |
| HU-006 CA7 | apps/web/tests/filtros-vehiculos.test.tsx · "[HU-006] CA7" (175, 192) | ✅ |
| HU-006 CA8, CA9 | apps/web/tests/estacion-page.test.tsx (88, 98, 110) | ✅ |
| HU-007 CA1..CA10 | apps/web/tests/usuarios.test.tsx (79–230) | ✅ |

### Ejecución
- npm test: API 9 ficheros y 171 tests pasan; web 5 ficheros y 51 tests pasan.
- npm run build: OK. `tsc` del API sin errores; `tsc` y `vite build` del web sin errores.
- npx tsc --noEmit en la raíz: devuelve la ayuda de tsc y sale con código 1, porque no hay tsconfig en la raíz (solo apps/api/tsconfig.json y apps/web/tsconfig.json). No es un fallo de tipos. Los dos workspaces se tipan sin errores dentro de `npm run build`, que ejecuta `tsc -p` en cada uno. No pude lanzar `tsc --noEmit -p <ws>` porque la allowlist de Bash no lo permite.
- npm audit: 0 vulnerabilidades.

### Hallazgos
No hay hallazgos que bloqueen. Observaciones:
1. Puntos (c) y (d) de la lista de comprobaciones.
   - (c) Autoseed: apps/api/src/server.ts:9-10 abre la BD y llama a `if (isDatabaseEmpty(db)) seedDatabase(db)` antes de `createApp` y `listen`. Eso cumple HU-001 CA9 y CA10: carga con BD vacía y no recarga si hay datos. `seedDatabase` usa INSERT OR IGNORE, así que no pisa el estado EN_USO de B-001. Ningún test cubre la llamada en sí (server.ts no es testeable sin `listen`); lo verifiqué leyendo el código.
   - (d) Estaciones inactivas: la ruta en apps/api/src/routes/vehiculos.ts:31-36 filtra con SQL `estacion_id IS NULL OR e.activa = 1`, antes de `filtrarVehiculos`. Se cumple HU-005 CA10 con el filtro repartido entre ruta y función de dominio. El comentario de apps/api/src/domain/filtros.ts:19-20 lo documenta.
2. Punto (e): `calcularResumen` (apps/api/src/domain/estaciones.ts:26,38) cuenta como presentes solo DISPONIBLE, RESERVADO y AVERIADO, y descarta EN_USO. `GET /estaciones/:id` (routes/estaciones.ts:66-68) aplica el mismo filtro. `filtrarVehiculos` excluye EN_USO cuando se filtra por `estacionId` (filtros.ts:29). El comportamiento es coherente con la regla R2 (EN_USO no ocupa dock). Es un hueco de spec ya señalado por el diseñador y no afecta al veredicto.
3. Códigos de error: `ESTACION_NO_ENCONTRADA` (404) sale por `AppError` y los parámetros inválidos van por zod con `parse` (422 PARAMETRO_INVALIDO, según el catálogo de decisiones). No se han inventado códigos.
4. Reloj: no hay `new Date()` ni `Date.now()` en `src/` salvo apps/api/src/clock.ts, que es la implementación del reloj. El dominio de E1 no usa reloj.
5. apps/api/package.json cambia el script `seed` a `seed-cli.ts`. Es coherente con HU-001 CA7 y CA8.

### Seguridad
- Validación de entradas: ✅ `GET /vehiculos` valida la query con zod (tipo enum, soloDisponibles enum, bateriaMin entera entre 0 y 100). `GET /estaciones/:id` usa una consulta preparada con parámetro. No hay endpoints de escritura nuevos.
- Secretos: ✅ no hay secretos, tokens ni `.env` en `src/`. Solo aparece un comentario "sin token" en el cliente web.
- Dependencias: ✅ las nuevas en apps/web/package.json (react-router-dom, jsdom, @testing-library/react, user-event y jest-dom, con "latest") están pedidas en tasks.md 4.0, con P2 aprobada. npm audit da 0 vulnerabilidades. No hay IA en el producto.
- El implementador no tocó tests: ✅ revisó todos los commits `feat(...)` y `[e1-estaciones-flota] tarea …`. Solo tocan `src/`, package.json, package-lock.json, vite.config.ts, vitest.setup.ts y tasks.md. Los vite.config.ts y vitest.setup.ts son configuración fuera de `tests/`, y tasks.md 4.0 los encarga explícitamente.
- El diseñador no tocó src/: ✅ los commits `[HU-XXX] tests: Tarea-N` (b85470f, 2a2e8e2, 2b0504a, 418841b, 0b7264f, 375e7b8) tocan solo `apps/*/tests/**` y `docs/encargos/Tarea-N.tests.md`. Los ficheros de test solo cambian en commits `tests:` (por ejemplo, filtros-vehiculos.test.tsx y usuarios.test.tsx en 0b7264f/375e7b8 y en 418841b/375e7b8). Ningún commit posterior del implementador los modifica.
