- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-405.md → criterios CA1..CA11
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 5.1 de tasks.md (los tests corresponden a la 5.5)
- Alcance: api · GET /api/incidencias?estado=
- Fichero de tests: tests/incidencias-cola.test.ts
- Nombres: it("[HU-405] CAn <título del criterio>") para n = 1..11; bordes: it("[HU-405] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: añadir en `apps/api/src/routes/incidencias.ts` el `GET /incidencias?estado=` descrito en la línea 5.1 de tasks.md (`requireRole('OPERARIO')`, zod del filtro, orden con `ordenarCola`, forma de cada elemento). Fuera de alcance: PATCH (5.2), rehabilitación (5.3), panel, otros ficheros.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 5.1 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/routes/incidencias.ts`, `apps/api/src/repo/incidencias.ts`, `apps/api/src/domain/incidencias.ts`, `apps/api/src/middleware/usuario.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/incidencias-cola.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-54.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/routes/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 5.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`, repo ni dominio salvo que falte una función ya descrita en la spec (en ese caso `BLOQUEADO`). NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Errores `{ code, message }` con los códigos tal cual. Atención a zod 4: un campo opcional debe declararse `.optional()`.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; el resto de la suite sigue verde. Comprobación rápida: `npx vitest run --root apps/api tests/incidencias-cola.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
