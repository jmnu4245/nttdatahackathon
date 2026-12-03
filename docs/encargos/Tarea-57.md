- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-408.md → criterios CA1..CA17
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 6.1 de tasks.md y parte de panelRouter de 5.4 (los tests corresponden a la 6.2)
- Alcance: api · GET /api/panel
- Fichero de tests: tests/panel.test.ts
- Nombres: it("[HU-408] CAn <título del criterio>") para n = 1..17; bordes: it("[HU-408] CAn [borde] …"). Fronteras 23:59/00:00 y 09:09/09:10 con reloj inyectable; préstamos insertados directamente en BD con fechas ISO.

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/routes/panel.ts` con `panelRouter(db)` y `GET /panel` (`requireRole('GESTOR')`) según la línea 6.1 de tasks.md y la decisión 13 de design.md, usando `apps/api/src/repo/panel.ts` y `apps/api/src/domain/incidencias.ts` (`calcularDisponibilidad`, `ventana7d`); y registrarlo en `apps/api/src/app.ts` con `app.use("/api", panelRouter(db))` antes del catch-all `RUTA_NO_ENCONTRADA` (línea 5.4, parte del panel). Fuera de alcance: cambios en repos y dominio salvo que falte algo ya descrito en la spec (entonces `BLOQUEADO`), frontend.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 5.4 y 6.1 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/repo/panel.ts`, `apps/api/src/domain/incidencias.ts`, `apps/api/src/app.ts`, `apps/api/src/routes/incidencias.ts` (patrón de router y de `requireRole`).
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/panel.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-57.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/routes/panel.ts`, `apps/api/src/app.ts` · en `tasks.md`, solo marcar `[x]` la casilla 6.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`req.app.locals.clock.now()`), importes en céntimos enteros, errores `{ code, message }` con los códigos tal cual.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; el resto de la suite sigue verde. Comprobación rápida: `npx vitest run --root apps/api tests/panel.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
