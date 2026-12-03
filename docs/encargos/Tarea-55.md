- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-406.md → criterios CA1, CA2, CA3, CA4, CA5, CA6, CA7, CA8, CA10 (CA9 va con la tarea 5.3)
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 5.2 de tasks.md (los tests corresponden a la 5.5)
- Alcance: api · PATCH /api/incidencias/:id
- Fichero de tests: tests/incidencias-estado.test.ts
- Nombres: it("[HU-406] CAn <título del criterio>") para los n listados; bordes: it("[HU-406] CAn [borde] …"). Los efectos sobre el vehículo al resolver NO se prueban aquí (tarea 5.3).

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: añadir en `apps/api/src/routes/incidencias.ts` el `PATCH /incidencias/:id` de la línea 5.2 de tasks.md (orden de comprobación: rol 403, incidencia 404, estado 422, transición 409; `resueltaEn` con el reloj inyectable al pasar a RESUELTA; responde 200 con la incidencia). `cambiarEstadoIncidencia` de `repo/incidencias.ts` ya existe: úsalo tal cual. Fuera de alcance: efectos sobre vehículo y batería (5.3), panel.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 5.2 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/routes/incidencias.ts`, `apps/api/src/repo/incidencias.ts`, `apps/api/src/domain/incidencias.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/incidencias-estado.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-55.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/routes/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 5.2.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Errores `{ code, message }` con los códigos tal cual. Zod 4: el campo `estado` ausente debe dar 422 `PARAMETRO_INVALIDO` (declara bien optional/obligatorio).
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; el resto de la suite sigue verde. Comprobación rápida: `npx vitest run --root apps/api tests/incidencias-estado.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
