- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-100.md → criterios CA1
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/monorepo/spec.md)
- Tarea: 1.4 de tasks.md
- Alcance: web · workspace `apps/web`
- Fichero de tests: n/a
- Nombres: n/a (tarea de infraestructura sin criterios propios de test)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e0-base · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear el workspace `apps/web` (Vite react-ts mínimo: `package.json`, `tsconfig.json`, `index.html`, `vite.config.ts` puerto 5173 y proxy `/api` a `http://localhost:3001`, `src/main.tsx`, `src/App.tsx`) con script `test` de vitest según la línea 1.4. Fuera de alcance: cualquier otra tarea de tasks.md, ejecutar `npm install`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 1.4 de `openspec/changes/e0-base/tasks.md` (ficheros, firmas, reglas: no se copian aquí), `openspec/changes/e0-base/specs/monorepo/spec.md` y `openspec/changes/e0-base/design.md`.
- Tests: no hay `Fichero de tests` en esta tarea. No leas ningún test.
- Ficheros permitidos (crear/editar), solo estos: `apps/web/package.json`, `apps/web/tsconfig.json`, `apps/web/index.html`, `apps/web/vite.config.ts`, `apps/web/src/main.tsx`, `apps/web/src/App.tsx` · en `openspec/changes/e0-base/tasks.md`, solo marcar `[x]` la casilla de la tarea 1.4.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, ni ningún fichero no listado. Solo se declaran en `package.json` las dependencias que nombra la línea de tasks.md o los scripts que esta exige (p. ej. tsx, vitest, typescript, tipos); sin versiones inventadas: usa las del stack de `.claude/hints/stack-y-estandares.md`. NO introducir IA ni secretos. Reloj inyectable (`now: Date`), errores `{ code, message }` con los códigos tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: la tarea cumple la línea 1.4 de `tasks.md`. Comprobación rápida: JSON válido de los `package.json`/`tsconfig.json` creados (`node -e "JSON.parse(require('fs').readFileSync('<ruta>','utf8'))"`); no hace falta que compile aún (dependen de tareas posteriores).
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
