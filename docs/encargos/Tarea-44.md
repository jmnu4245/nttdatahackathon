- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-400.md → criterios CA1, CA2, CA3, CA4
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 1.2 de tasks.md (los tests corresponden a la 1.3)
- Alcance: api · semilla de la incidencia INC-001 (seedDatabase)
- Fichero de tests: tests/incidencias-seed.test.ts
- Nombres: it("[HU-400] CAn <título del criterio>") para n = 1..4; bordes: it("[HU-400] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: añadir `INCIDENCIAS_SEMILLA` (tipo `SeedIncidencia`) en `seed-data.ts` e insertarla con `INSERT OR IGNORE` dentro de la transacción de `seedDatabase` en `seed.ts`, según la línea 1.2 de tasks.md. Fuera de alcance: rutas, repos, dominio, cambiar el estado de B-060.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 1.2 de `tasks.md`, `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/incidencias-seed.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-44.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/db/seed-data.ts`, `apps/api/src/db/seed.ts` · en `tasks.md`, solo marcar `[x]` la casilla 1.2.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Seed idempotente (nunca pisa el estado de una incidencia existente).
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/incidencias-seed.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
