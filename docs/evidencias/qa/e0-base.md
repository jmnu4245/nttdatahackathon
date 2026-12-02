Veredicto actual: APTO

## Tareas
| Tarea | Modelo que la resolvió | Intentos |
|---|---|---|
| Tarea-1 (1.1) | haiku | 1 |
| Tarea-2 (1.2) | haiku | 1 |
| Tarea-3 (1.3) | haiku | 1 |
| Tarea-4 (1.4) | haiku | 1 |
| Tarea-5 (2.1–2.3, tests 2.4) | haiku | 1 (diseñador: 3 lanzamientos, 2 fallidos por worktree sin brief) |
| Tarea-6 (3.1–3.3, tests 3.4) | haiku | 1 |
| Tarea-7 (4.1–4.3, tests 4.4–4.5) | haiku | 1 |
| Tarea-8 (5.1, tests 5.3 web) | haiku | 1 |
| Tarea-9 (5.2, tests 5.3 api) | haiku | 1 |
| Tarea-10 (server.ts con BD de fichero) | haiku | 2 (el intento 1 devolvió BLOQUEADO por laguna del brief) |
| 6.1 verificación raíz | coordinador | — |

## Vuelta 1 — NO APTO

Veredicto: NO APTO
Origen del fallo: test (huecos de cobertura; el código no muestra desviaciones respecto a la spec)

### Ejecución
- npm test: api 4 ficheros / 39 tests en verde; web 1 fichero / 7 tests en verde (46 en total).
- npm run build: api (`tsc`) y web (`tsc` + `vite build`) sin errores.
- `npx tsc --noEmit` en la raíz: la raíz no tiene tsconfig (no es un error de tipos); el tipado queda cubierto por el `tsc` de `npm run build`.
- npm audit: 0 vulnerabilidades.

### Hallazgos
1. HU-100 CA1–CA4: no hay ningún test `[HU-100] CAn` en `apps/*/tests`. CA4 (scripts del package.json raíz) y CA2 (ruta de la BD) son comprobables con test; CA1 y CA3 son de arranque y pueden quedar como verificación manual documentada. · origen test
2. `reloj.test.ts` · `[HU-103] CA5`: solo comprueba que `diaMadrid` no depende del reloj del sistema. La tarea 3.3 pedía un test o regla que haga grep de `new Date()` y `Date.now()` en `src/domain`. · origen test
3. `reloj.test.ts` · `[HU-103] CA6`: solo comprueba `app.locals.clock`; la tarea 3.4 pedía una ruta de prueba que devuelva `clock.now()` vía HTTP. · origen test (menor)
4. `errores.test.ts` · `[HU-102] CA4`: comprueba que el mensaje no está en inglés, no que esté en castellano. Aceptable. · origen test (menor)
5. `importes.test.ts` · `[HU-104] CA2`: prueba `assertCentimos`, no un endpoint (en E0 no hay importes en la API). Aceptable. · observación
6. Código: sin desviaciones (códigos y estados de `errors.ts`, formato `{ code, message }`, reloj inyectable, `createApp({ clock?, db? })` sin `listen`, 404 `RUTA_NO_ENCONTRADA`).

### Seguridad
- Validación de entradas: ✅ `parse` con zod y `ZodError` a 422 `PARAMETRO_INVALIDO`; `X-User-Id` con sentencia preparada.
- Secretos: ✅ ninguno. IA en el producto: ✅ ninguna.
- Dependencias: ✅ `npm audit` 0. Aviso menor no bloqueante: `package.json` usa `"latest"` en varias dependencias (no reproducible).
- El implementador no tocó tests: ✅. El diseñador no tocó `src/`: ✅ (5 commits de tests solo en `apps/*/tests/**`, `Tarea-N.tests.md` y casillas de `tasks.md`).

## Vuelta 2 — APTO

Veredicto: APTO
Origen del fallo: —

Los tres hallazgos de la vuelta 1 están resueltos y no hay regresiones. Se corrigieron solo los tests (commits `60747d6` reloj CA5/CA6 y `985ef9c` HU-100 CA1..CA4); el código no se tocó.

| Criterio | Test (fichero · nombre) | Resultado |
|---|---|---|
| HU-100 CA1 | `apps/api/tests/monorepo.test.ts` · "[HU-100] CA1 Arranque con un solo comando" | ✅ (script `dev`, puerto 5173, proxy `/api` a `http://localhost:3001`) |
| HU-100 CA2 | `monorepo.test.ts` · "[HU-100] CA2 Sin servicios externos" | ✅ |
| HU-100 CA3 | `monorepo.test.ts` · "[HU-100] CA3 Script seed disponible en la raíz" (+ borde) | ✅ |
| HU-100 CA4 | `monorepo.test.ts` · "[HU-100] CA4 Scripts esperados por CI" | ✅ |
| HU-103 CA5 | `reloj.test.ts` · "[HU-103] CA5 Funciones puras" + borde (recorre `src/domain` buscando `new Date(` y `Date.now(`) | ✅ |
| HU-103 CA6 | `reloj.test.ts` · "[HU-103] CA6 Inyección en la API" + borde vía HTTP con `advance` | ✅ (matiz: el borde usa una app Express mínima, no `createApp`) |
| HU-101, HU-102, HU-104, HU-103 CA1–CA4 | sin cambios desde la vuelta 1 | ✅ |

### Ejecución
- npm test: api 5 ficheros / 46 tests; web 1 fichero / 7 tests; todo en verde.
- npm run build: api y web sin errores. npm audit: 0 vulnerabilidades.
- `tsc --noEmit` en la raíz no aplica (sin tsconfig); lo cubre el `tsc` de `npm run build`.

### Seguridad
- Entradas, secretos, IA en el producto: ✅ sin hallazgos. El implementador no tocó tests y el diseñador no tocó `src/`: ✅.
- Aviso menor no bloqueante: `package.json` usa `"latest"` en varias dependencias (el `package-lock.json` ya está commiteado).
