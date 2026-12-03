- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-401.md → criterios CA1..CA14; docs/historias/HU-402.md → criterios CA1..CA13 (incluidos CA5, CA6, CA9, CA10, CA12 y CA13: filtro por usuario y vehículo, conteo diario en día Madrid y orden de reglas, a nivel de API con BD real)
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 4.1 de tasks.md (los tests corresponden a la 5.5)
- Alcance: api · POST /api/vehiculos/:id/incidencias
- Fichero de tests: tests/incidencias.test.ts
- Nombres: it("[HU-401] CAn <título del criterio>") para n = 1..14 y it("[HU-402] CAn <título>") para n = 1..13; bordes: it("[HU-40X] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/routes/incidencias.ts` con `incidenciasRouter(db)` y `POST /vehiculos/:id/incidencias` según la línea 4.1 de tasks.md, y registrarlo en `apps/api/src/app.ts` antes del catch-all `RUTA_NO_ENCONTRADA` (línea 5.4, solo la parte de `incidenciasRouter`). Fuera de alcance: efecto GRAVE sobre vehículo/reserva/préstamo (4.2), `finalizarPrestamo` (4.3), GET/PATCH de incidencias (5.1, 5.2), panel.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 4.1 y 5.4 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/repo/incidencias.ts`, `apps/api/src/domain/incidencias.ts`, `apps/api/src/middleware/usuario.ts`, `apps/api/src/app.ts` y una ruta existente como patrón (`apps/api/src/routes/bonos.ts`).
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/incidencias.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-50.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/routes/incidencias.ts`, `apps/api/src/app.ts` · en `tasks.md`, solo marcar `[x]` la casilla 4.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`, otros repos o dominio salvo que falte una función ya descrita en la spec (en ese caso `BLOQUEADO`). NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`req.app.locals.clock.now()`), errores `{ code, message }` con los códigos tal cual y el orden de precedencia de la línea 4.1.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/incidencias.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
