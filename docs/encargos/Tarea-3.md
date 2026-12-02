- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-100.md → criterios CA2
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/monorepo/spec.md)
- Tarea: 1.3 de tasks.md
- Alcance: api · base de datos
- Fichero de tests: n/a
- Nombres: n/a (tarea de infraestructura sin criterios propios de test)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e0-base · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/db/index.ts` con `openDb` y añadir la regla de `.gitignore` que pide la línea 1.3 (el esquema `schema.sql` lo crea la tarea 4.1: `openDb` debe leerlo de `apps/api/src/db/schema.sql` y aplicarlo; ':memory:' debe funcionar sin crear directorio). Fuera de alcance: cualquier otra tarea de tasks.md, ejecutar `npm install`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 1.3 de `openspec/changes/e0-base/tasks.md` (ficheros, firmas, reglas: no se copian aquí), `openspec/changes/e0-base/specs/monorepo/spec.md` y `openspec/changes/e0-base/design.md`.
- Tests: no hay `Fichero de tests` en esta tarea. No leas ningún test.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/db/index.ts`, `.gitignore` (solo la regla pedida) · en `openspec/changes/e0-base/tasks.md`, solo marcar `[x]` la casilla de la tarea 1.3.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, ni ningún fichero no listado. Solo se declaran en `package.json` las dependencias que nombra la línea de tasks.md o los scripts que esta exige (p. ej. tsx, vitest, typescript, tipos); sin versiones inventadas: usa las del stack de `.claude/hints/stack-y-estandares.md`. NO introducir IA ni secretos. Reloj inyectable (`now: Date`), errores `{ code, message }` con los códigos tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: la tarea cumple la línea 1.3 de `tasks.md`. Comprobación rápida: JSON válido de los `package.json`/`tsconfig.json` creados (`node -e "JSON.parse(require('fs').readFileSync('<ruta>','utf8'))"`); no hace falta que compile aún (dependen de tareas posteriores).
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
