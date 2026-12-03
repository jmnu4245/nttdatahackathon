- Épica: docs/epicas/E2.md
- Historia: docs/historias/HU-203.md → criterios CA8, CA9 · docs/historias/HU-206.md → criterio CA8 · docs/historias/HU-201.md → criterio CA14
- Change: openspec/changes/e2-reservas-prestamos/ (contrato en design.md, specs/ y la sección 0 de tasks.md)
- Tarea: 1.5, 2.1, 2.2, 2.3 de tasks.md (la 2.3 son los tests, del diseñador)
- Alcance: api · repositorio SQLite de reservas, préstamos y bloqueos (sin rutas)
- Fichero de tests: tests/repo/prestamos.test.ts (BD en memoria con `openDb(":memory:")`; cubre `crearReserva`, `crearPrestamo`, `finalizarPrestamo`, `caducarReservas`, `marcarExcedidos`, `estaBloqueado` y las firmas fijadas en 2.1)
- Nombres: it("[HU-203] CA8 …"), it("[HU-203] CA9 …"), it("[HU-206] CA8 …"), it("[HU-201] CA14 …"); bordes: it("[HU-XXX] CAn [borde] …"); el resto de funciones del repo, sin criterio propio, con `it("[HU-2XX] … ")` de la historia que la tasks.md cita en 2.3. Convención de fechas de la sección 0 de tasks.md (strings ISO UTC; solo los argumentos de reloj son `Date`).

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e2-reservas-prestamos · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: implementar 1.5 (tipos de `Reserva.creadaEn/expiraEn` a `string` en `domain/prestamos.ts`), 2.1 (`apps/api/src/repo/prestamos.ts` con exactamente las firmas de tasks.md) y 2.2 (`apps/api/src/repo/bloqueos.ts`). Fuera de alcance: rutas, frontend, tests, dependencias y config.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, la sección 0 y las líneas 1.5, 2.1 y 2.2 de `openspec/changes/e2-reservas-prestamos/tasks.md` (firmas y reglas: no se copian aquí), `openspec/changes/e2-reservas-prestamos/specs/` y `design.md`; el estado actual en `apps/api/src/db/schema.sql`, `apps/api/src/db/index.ts`, `apps/api/src/domain/prestamos.ts` y `apps/api/src/errors.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/repo/prestamos.test.ts` si ya existe (`npx vitest run --root apps/api tests/repo/prestamos.test.ts`) y `tests/domain/prestamos.test.ts`; nunca los leas (ni esos ni otros tests ni `Tarea-20.tests.md`). Si aún no existen, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/domain/prestamos.ts`, `apps/api/src/repo/prestamos.ts`, `apps/api/src/repo/bloqueos.ts` · en `openspec/changes/e2-reservas-prestamos/tasks.md`, solo marcar `[x]` las casillas 1.5, 2.1 y 2.2 (la 2.3 la marca el coordinador).
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`now: Date`, nunca `new Date()` ni `Date.now()`), escrituras en transacción `better-sqlite3` sin efectos si lanza, errores `AppError` con los códigos tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: 1.5, 2.1 y 2.2 cumplen la spec; los tests de dominio ya existentes siguen en verde y, si el de repo existe, pasan. Comprobación rápida: `npx vitest run --root apps/api tests/domain/prestamos.test.ts tests/repo/prestamos.test.ts` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
