- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-300.md → CA1-CA6
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en la línea 2.3 de tasks.md, sección 0, design.md y specs/)
- Tarea: 2.3 de tasks.md (tests de 2.4)
- Alcance: api · semilla `apps/api/src/db/seed-data.ts` y `apps/api/src/db/seed.ts` (`seedDatabase`, `npm run seed`)
- Fichero de tests: tests/seed-e3.test.ts
- Nombres: it("[HU-300] CAn <título del criterio>") para n = 1..6; bordes: it("[HU-300] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: ampliar `seed-data.ts` (`BONOS_SEMILLA`, `PRESTAMOS_SEMILLA`, `BLOQUEOS_SEMILLA`) y `seed.ts` (`seedDatabase`, dentro de su transacción y con `INSERT OR IGNORE`) con los bonos, préstamos finalizados y bloqueo de u3 que fija la línea 2.3 de `tasks.md`. Idempotente, sin duplicados al repetir `npm run seed`; u1, u4 y u5 sin bonos ni excedidos. Fuera de alcance: repos, rutas, esquema, dominio.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan; §3 «Semilla de u3»), `.claude/skills/test-conventions/SKILL.md`, la línea 2.3 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `openspec/changes/e3-tarifas-bonos-penalizaciones/specs/` y `design.md`; `apps/api/src/db/seed-data.ts`, `apps/api/src/db/seed.ts` y `apps/api/src/db/schema.sql` (estado actual).
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/seed-e3.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-31.tests.md`). Si aún no existe, sigue. Los tests de semilla de E1 (`tests/seed.test.ts`) deben seguir en verde (ejecútalos, no los leas).
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/db/seed-data.ts` · `apps/api/src/db/seed.ts` · en `tasks.md`, solo marcar `[x]` la casilla 2.3.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Importes en céntimos enteros; fechas ISO UTC.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: la semilla cumple la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/seed-e3.test.ts tests/seed.test.ts` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
