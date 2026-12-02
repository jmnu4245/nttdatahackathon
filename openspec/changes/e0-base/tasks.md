## 1. Monorepo (HU-100)

- [x] 1.1 Crear `/package.json` raíz con `"workspaces": ["apps/*","packages/*"]` y scripts `dev` (`npm run dev --workspaces --if-present`), `test`, `build` (igual patrón) y `seed` (`npm run seed -w apps/api`). Cubre HU-100 CA4, CA3.
- [x] 1.2 Crear `/apps/api/package.json`, `tsconfig.json` (strict), `src/server.ts` (escucha 3001, `createApp()`), scripts `dev` (tsx watch), `build`, `test` (vitest), `seed` (`tsx src/db/seed.ts`; solo crea esquema en E0, datos en HU-001). Deps: express, better-sqlite3, zod. Cubre HU-100 CA1, CA3.
- [x] 1.3 Crear `/apps/api/src/db/index.ts`: `openDb(path = 'apps/api/data/bicicampus.db'): Database` (crea directorio, aplica esquema `usuarios`); `/.gitignore` ignora `apps/api/data/*.db`. Sin servicios externos. Cubre HU-100 CA2.
- [x] 1.4 Crear `/apps/web` (Vite react-ts) con `vite.config.ts` puerto 5173 y proxy `/api` a `http://localhost:3001`; script `test` con vitest. Cubre HU-100 CA1.

## 2. Contrato de errores (HU-102)

- [x] 2.1 Crear `/apps/api/src/errors.ts`: `type ErrorCode` (catálogo de design.md, incluido `RUTA_NO_ENCONTRADA` 404 y `ERROR_INTERNO` 500), `class AppError(code: ErrorCode, message: string)` con `status` derivado: 404 `*_NO_ENCONTRADA` (excepto `USUARIO_NO_ENCONTRADO`), 422 (`PARAMETRO_INVALIDO`, `USUARIO_NO_ENCONTRADO`, `FECHA_NO_PERMITIDA`, `DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE`), 409 (resto de la tabla), 403 (`NO_ES_TITULAR`, `ROL_NO_AUTORIZADO`), 500 (`ERROR_INTERNO`). Códigos sin renombrar. Cubre HU-102 CA1, CA2.
- [x] 2.2 Crear `/apps/api/src/middleware/errorHandler.ts`: `errorHandler(err, req, res, next)` responde `{ code, message }` con el `status` del `AppError`; `ZodError` a 422 `PARAMETRO_INVALIDO`; otro a 500 `ERROR_INTERNO`. `message` siempre en castellano. Cubre HU-102 CA1, CA3, CA4.
- [x] 2.3 Crear `/apps/api/src/validate.ts`: `parse<T>(schema: ZodType<T>, data: unknown): T` que lanza `AppError('PARAMETRO_INVALIDO', ...)` sin tocar datos. Cubre HU-102 CA3.
- [x] 2.4 Tests `/apps/api/tests/errores.test.ts` (Supertest, rutas de prueba): `it('[HU-102] CA1 ...')` a CA6, incluidos 404 `ESTACION_NO_ENCONTRADA` y 403 `NO_ES_TITULAR`/`ROL_NO_AUTORIZADO`.

## 3. Reloj inyectable (HU-103)

- [x] 3.1 Crear `/apps/api/src/clock.ts`: `type Clock = { now(): Date }`, `systemClock: Clock`, `createFakeClock(start: Date): Clock & { advance(ms: number): void; set(d: Date): void }`, `diaMadrid(now: Date): string` (`YYYY-MM-DD`, `Europe/Madrid`). Cubre HU-103 CA1-CA4.
- [x] 3.2 Crear `/apps/api/src/app.ts`: `createApp(opts?: { clock?: Clock; db?: Database }): Express` con `clock` por defecto `systemClock`, expuesto en `app.locals.clock`; los handlers llaman `req.app.locals.clock.now()` y pasan `now` al dominio. Cubre HU-103 CA6.
- [x] 3.3 Crear la carpeta `/apps/api/src/domain/` donde toda función dependiente del tiempo recibe `now: Date` y no usa `new Date()` ni `Date.now()` (añadir regla ESLint o test que haga grep en `src/domain`). Cubre HU-103 CA5.
- [x] 3.4 Tests `/apps/api/tests/reloj.test.ts`: `[HU-103] CA1`..`CA6` (CA4 con `process.env.TZ` distinto, instante 2026-11-30T23:30 Madrid da `2026-11-30`; CA6 con ruta de prueba que devuelve `clock.now()`).

## 4. Usuarios y X-User-Id (HU-101)

- [x] 4.1 Esquema en `/apps/api/src/db/schema.sql`: `usuarios(id TEXT PRIMARY KEY, nombre TEXT NOT NULL, rol TEXT NOT NULL CHECK (rol IN ('USUARIO','OPERARIO','GESTOR')))`. Cubre HU-101 CA2.
- [x] 4.2 Crear `/apps/api/src/middleware/usuario.ts`: `identificarUsuario(db): RequestHandler` (con `X-User-Id` inexistente lanza `AppError('USUARIO_NO_ENCONTRADO', 'El usuario indicado no existe')` 422; si existe fija `req.usuario = { id, nombre, rol }`; si falta fija `req.usuario = null`), más `requireUser` (422 `PARAMETRO_INVALIDO` si falta `req.usuario`) y `requireRole(...roles)` (403 `ROL_NO_AUTORIZADO`). Sin contraseña ni token. Cubre HU-101 CA3, CA4.
- [x] 4.3 Crear `/apps/api/src/routes/usuarios.ts`: `GET /api/usuarios` responde 200 `Usuario[] = { id, nombre, rol }[]` ordenado por id. Cubre HU-101 CA1.
- [x] 4.4 No crear rutas de login/registro/token; test que recorre `app._router`/rutas y comprueba su ausencia. Cubre HU-101 CA5.
- [x] 4.5 Tests `/apps/api/tests/usuarios.test.ts` con BD en memoria y los 5 usuarios semilla insertados en el test: `[HU-101] CA1`..`CA5`.

## 5. Importes (HU-104)

- [x] 5.1 Crear `/apps/web/src/lib/formatEuros.ts`: `formatEuros(centimos: number): string`; `Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',useGrouping:'always'})` sobre `centimos/100` calculado con enteros (`Math.trunc`, resto) para evitar coma flotante; reemplazar ` ` y ` ` por espacio normal. Cubre HU-104 CA1, CA5.
- [x] 5.2 Crear `/apps/api/src/domain/importes.ts`: `assertCentimos(n: number): number` lanza `AppError('PARAMETRO_INVALIDO', 'El importe debe ser un número entero de céntimos')` (422) si `!Number.isInteger(n)`; `sumarCentimos(...n: number[]): number`. Cubre HU-104 CA2, CA3, CA4.
- [x] 5.3 Tests `/apps/web/tests/formatEuros.test.ts` (tabla de CA1 completa, sin U+00A0) y `/apps/api/tests/importes.test.ts`: `[HU-104] CA1`..`CA5`.

## 6. Cierre

- [ ] 6.1 Verificar `npm run build` y `npm test` en raíz en verde, y que cada test lleva `[HU-XXX] CAn` en el nombre.
