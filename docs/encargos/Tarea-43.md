- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-400.md → CA1 (la verificación la cubren los tests de la tarea 1.2/1.3)
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 1.1 de tasks.md
- Alcance: api · esquema SQLite (tabla incidencias)
- Fichero de tests: n/a
- Nombres: n/a

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: añadir la tabla `incidencias` y su índice a `apps/api/src/db/schema.sql` exactamente como indica la línea 1.1 de tasks.md. Fuera de alcance: semilla (tarea 1.2), tocar `prestamos`, repos, rutas.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 1.1 de `tasks.md`, `openspec/changes/e4-incidencias-mantenimiento-panel/design.md` y `specs/`.
- Tests: no aplica (`n/a`); no leas tests.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/db/schema.sql` · en `tasks.md`, solo marcar `[x]` la casilla 1.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. El esquema debe seguir siendo idempotente (`IF NOT EXISTS`).
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: schema.sql carga sin error sobre `:memory:` y la tabla cumple la línea 1.1. Comprobación rápida: `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
