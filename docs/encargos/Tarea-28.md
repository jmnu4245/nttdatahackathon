- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-306.md → CA1-CA8, CA11-CA13 (solo los criterios verificables con funciones puras de dominio; los de repo/API se prueban en 3.7)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en la línea 1.6 de tasks.md, sección 0, design.md y specs/)
- Tarea: 1.6 de tasks.md (parte de dominio de 1.7)
- Alcance: api · dominio puro `apps/api/src/domain/bonos.ts` (`calcularHasta`, `solapa`, `validarContratacion`)
- Fichero de tests: tests/domain/bonos.test.ts
- Nombres: it("[HU-306] CAn <título del criterio>") para n = 1..8 y 11..13; bordes: it("[HU-306] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/domain/bonos.ts` con `calcularHasta`, `solapa` y `validarContratacion` según la línea 1.6 de `tasks.md` (puro; lanza `AppError` de `apps/api/src/errors.ts` con los códigos y el orden indicados, sin añadir códigos nuevos). Fuera de alcance: repos, rutas, esquema.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, la línea 1.6 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `openspec/changes/e3-tarifas-bonos-penalizaciones/specs/` y `design.md`; para estilo, `apps/api/src/domain/tarifas.ts`, `apps/api/src/domain/prestamos.ts` y `apps/api/src/errors.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/domain/bonos.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-28.tests.md`). Si aún no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/domain/bonos.ts` · en `tasks.md`, solo marcar `[x]` la casilla 1.6.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Errores `{ code, message }` en castellano con los códigos tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las funciones cumplen la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/domain/bonos.test.ts` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
