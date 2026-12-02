- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-100.md → criterios CA3, CA4
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/monorepo/spec.md)
- Tarea: 1.1 de tasks.md
- Alcance: api · infraestructura del monorepo (`/package.json` raíz)
- Fichero de tests: n/a
- Nombres: n/a (tarea de infraestructura sin criterios propios de test)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e0-base · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear el `/package.json` raíz con workspaces y los scripts `dev`, `test`, `build` y `seed` tal como describe la línea 1.1 de `tasks.md`. Fuera de alcance: crear `apps/api`, `apps/web`, dependencias, instalar paquetes o ejecutar `npm install`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, la línea 1.1 de `openspec/changes/e0-base/tasks.md` (ficheros, scripts y criterios: no se copian aquí), `openspec/changes/e0-base/specs/monorepo/spec.md` y `openspec/changes/e0-base/design.md`.
- Tests: no hay `Fichero de tests` en esta tarea. No leas ningún test.
- Ficheros permitidos (crear/editar), solo estos: `/package.json` · en `openspec/changes/e0-base/tasks.md`, solo marcar `[x]` la casilla de la tarea 1.1.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, ni ningún otro `package.json` o config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. `private: true` en el raíz solo si lo exige la spec; no inventes campos que la spec no pida.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: `/package.json` es JSON válido y cumple la línea 1.1 de `tasks.md` (workspaces `apps/*` y `packages/*`; scripts `dev`, `test`, `build` con el patrón `npm run <x> --workspaces --if-present`; `seed` = `npm run seed -w apps/api`). Comprobación rápida: `node -e "JSON.parse(require('fs').readFileSync('package.json','utf8'))"`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
