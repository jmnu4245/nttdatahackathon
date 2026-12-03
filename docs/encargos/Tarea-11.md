- Épica: docs/epicas/E1.md
- Historia: docs/historias/HU-001.md → criterios CA1, CA2, CA3, CA4, CA5, CA6, CA7, CA8, CA9, CA10
- Change: openspec/changes/e1-estaciones-flota/ (contrato en design.md y specs/seed/spec.md)
- Tarea: 1.1, 1.2, 1.3, 1.4 de tasks.md (tests de la sección: 1.5)
- Alcance: api · datos semilla (`seedDatabase`, `isDatabaseEmpty`, script `seed`, autoseed en dev)
- Fichero de tests: tests/seed.test.ts
- Nombres: it("[HU-001] CAn <título del criterio>") para n = 1..10; bordes: it("[HU-001] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e1-estaciones-flota · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: implementar las líneas 1.1, 1.2, 1.3 y 1.4 de `tasks.md` (seed de datos, esquema `estaciones`/`vehiculos`, `seedDatabase`/`isDatabaseEmpty`, script `seed` y autoseed en `server.ts`). Fuera de alcance: cualquier otra tarea de tasks.md (dominio, rutas, frontend), la línea 1.5 (tests) y `npm install`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 1.1–1.4 de `openspec/changes/e1-estaciones-flota/tasks.md` (ficheros, firmas, reglas: no se copian aquí), `openspec/changes/e1-estaciones-flota/specs/seed/spec.md` y `openspec/changes/e1-estaciones-flota/design.md`; para el esquema y la apertura de BD existentes, `apps/api/src/db/schema.sql`, `apps/api/src/db/index.ts` y `apps/api/src/server.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/seed.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-11.tests.md`). Si aún no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/db/seed-data.ts`, `apps/api/src/db/schema.sql`, `apps/api/src/db/seed.ts`, `apps/api/src/db/seed-cli.ts`, `apps/api/package.json` (solo el script `seed`), `apps/api/src/server.ts` · en `openspec/changes/e1-estaciones-flota/tasks.md`, solo marcar `[x]` las casillas de las tareas 1.1, 1.2, 1.3 y 1.4.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, ni ningún fichero no listado. NO añadir dependencias. NO introducir IA ni secretos. Reloj inyectable (`now: Date`), errores `{ code, message }` con los códigos tal cual. El esquema de `usuarios` de E0 se conserva tal cual (`bloqueado_hasta` incluida).
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las líneas 1.1–1.4 cumplen la spec y, si `tests/seed.test.ts` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/seed.test.ts` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
