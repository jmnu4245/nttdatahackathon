## Contexto

Stack fijado: Node 22, TypeScript estricto, Express 5 (puerto 3001, prefijo `/api`), SQLite `better-sqlite3` en `apps/api/data/bicicampus.db`, React + Vite (5173, proxy `/api`), Vitest + Supertest, zod. Decisiones de `docs/decisiones.md` prevalecen.

## Decisiones

### Estructura
- `apps/api/src/app.ts`: `createApp({ clock?, db? })` devuelve la app Express sin escuchar; `apps/api/src/server.ts` escucha en 3001.
- `apps/api/src/domain/`: funciones puras con `now: Date`.
- `apps/api/src/errors.ts`: `AppError` y catálogo de códigos.
- `apps/api/src/middleware/usuario.ts`: middleware `X-User-Id`.
- `apps/api/src/routes/usuarios.ts`.
- `apps/api/src/clock.ts`: tipo `Clock` y helpers de día Madrid.
- `apps/web/src/lib/formatEuros.ts`; `formatEuros` también reexportable desde la API si hace falta (decisión: vive en `apps/web`, sin `packages/shared` en E0).

### Contrato de errores
| HTTP | Códigos |
|---|---|
| 404 | `ESTACION_NO_ENCONTRADA`, `VEHICULO_NO_ENCONTRADO`, `PRESTAMO_NO_ENCONTRADO`, `INCIDENCIA_NO_ENCONTRADA`, `RUTA_NO_ENCONTRADA` |
| 422 | `PARAMETRO_INVALIDO`, `USUARIO_NO_ENCONTRADO`, `FECHA_NO_PERMITIDA`, `DESCRIPCION_INVALIDA`, `TIPO_NO_APLICABLE` |
| 409 | `VEHICULO_NO_DISPONIBLE`, `PRESTAMO_ACTIVO`, `BATERIA_INSUFICIENTE`, `RESERVA_CADUCADA`, `FUERA_DE_SERVICIO`, `USUARIO_BLOQUEADO`, `ESTACION_LLENA`, `ESTACION_NO_OPERATIVA`, `BONO_YA_ACTIVO`, `INCIDENCIA_DUPLICADA`, `LIMITE_INCIDENCIAS`, `TRANSICION_INVALIDA` |
| 403 | `NO_ES_TITULAR`, `ROL_NO_AUTORIZADO` |

El catálogo mapea código a HTTP; un único error handler serializa `{ code, message }` con `message` en castellano. Un error zod se traduce a 422 `PARAMETRO_INVALIDO`. Rutas `/api/*` inexistentes devuelven 404 `{ code: "RUTA_NO_ENCONTRADA", message: "Ruta no encontrada" }`. Error inesperado: 500 `{ code: "ERROR_INTERNO", message }` (no es de negocio).

### Reloj
`type Clock = { now(): Date }`. `systemClock` usa `new Date()`. `createFakeClock(start: Date)` con `advance(ms)` y `set(date)`. El dominio nunca llama a `new Date()` ni `Date.now()`. Día de calendario: `diaMadrid(now: Date): string` (`YYYY-MM-DD`) con `Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' })`.

### Usuarios
Tabla `usuarios(id TEXT PK, nombre TEXT, rol TEXT CHECK IN ('USUARIO','OPERARIO','GESTOR'))`. E0 crea el esquema y deja `seed` inicializando el esquema base (la carga idempotente de estaciones, flota y u1..u5 es de HU-001). Los tests de E0 insertan los 5 usuarios semilla en una BD en memoria. Middleware global `identificarUsuario(db)`: si llega `X-User-Id` y no existe → 422 `USUARIO_NO_ENCONTRADO`; si existe → `req.usuario = { id, nombre, rol }`; si se omite → `req.usuario = null` (permite endpoints públicos como `GET /api/usuarios`, `GET /api/estaciones`, `GET /api/vehiculos`). Helpers `requireUser` (422 `PARAMETRO_INVALIDO` si `req.usuario` es null) y `requireRole(...roles)` (403 `ROL_NO_AUTORIZADO`) para endpoints protegidos en E2–E4. Sin endpoints de login/registro/token.

### Importes
Céntimos enteros. `formatEuros(centimos: number): string` usa `Intl.NumberFormat('es-ES', { style:'currency', currency:'EUR', useGrouping: 'always' })` y normaliza NBSP (U+00A0 y U+202F) a U+0020. Nota: `es-ES` no agrupa miles de 4 cifras por defecto, por lo que se fuerza el agrupado desde 1.000. `assertCentimos(n)` lanza si `!Number.isInteger(n)`.

## Preguntas abiertas

Ninguna `[PREGUNTA]` abierta. Decisiones resueltas:
- Sin `X-User-Id`: middleware global deja `req.usuario = null` (públicos funcionan sin cabecera); `requireUser`/`requireRole` exigen usuario en endpoints protegidos.
- Rutas `/api/*` inexistentes: `404` `RUTA_NO_ENCONTRADA`.
- `npm run seed` en E0: inicializa el esquema base; `e1-estaciones-flota` (HU-001) añade tablas de estaciones/vehículos y los datos semilla completos.
