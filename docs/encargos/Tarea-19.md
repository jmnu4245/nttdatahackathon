- Épica: docs/epicas/E2.md
- Historia: docs/historias/HU-203.md → criterios CA8, CA9 · docs/historias/HU-206.md → criterio CA8 · docs/historias/HU-201.md → criterio CA14
- Change: openspec/changes/e2-reservas-prestamos/ (contrato en design.md y specs/)
- Tarea: 2.1, 2.2 de tasks.md (sección 2)
- Alcance: api · repositorio SQLite de reservas, préstamos y bloqueos (sin rutas)
- Fichero de tests: n/a (tarea de infraestructura: sus criterios se prueban vía HTTP en la tarea 3.7)
- Nombres: n/a

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e2-reservas-prestamos · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: implementar las líneas 2.1 y 2.2 de `tasks.md`: crear `apps/api/src/repo/prestamos.ts` y `apps/api/src/repo/bloqueos.ts` con las funciones y firmas que indica `tasks.md`, usando las tablas ya creadas en `schema.sql` (tarea 1.1). Fuera de alcance: rutas, dominio, frontend, tests, dependencias y config.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 2.1 y 2.2 de `openspec/changes/e2-reservas-prestamos/tasks.md` (firmas y reglas: no se copian aquí), `openspec/changes/e2-reservas-prestamos/specs/` y `design.md`; el estado actual en `apps/api/src/db/schema.sql`, `apps/api/src/db/index.ts`, `apps/api/src/domain/prestamos.ts` y `apps/api/src/errors.ts`.
- Tests: no hay `Fichero de tests` para esta tarea; no leas ningún test.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/prestamos.ts`, `apps/api/src/repo/bloqueos.ts` · en `openspec/changes/e2-reservas-prestamos/tasks.md`, solo marcar `[x]` las casillas de las tareas 2.1 y 2.2.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`now: Date`, nunca `new Date()` ni `Date.now()`), fechas ISO 8601 UTC, escrituras en transacción `better-sqlite3` sin efectos si lanza.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las líneas 2.1 y 2.2 cumplen la spec. Comprobación rápida: `npx tsc --noEmit -p apps/api/tsconfig.json` · `npx vitest run --root apps/api`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
