- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-402.md → CA1..CA13 (cubiertos por los tests de la tarea 5.5)
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 3.1 de tasks.md
- Alcance: api · repositorio de incidencias
- Fichero de tests: n/a
- Nombres: n/a

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/repo/incidencias.ts` con el tipo `Incidencia` y las funciones de la línea 3.1 de tasks.md. `reportarIncidencia` y `cambiarEstadoIncidencia` hacen en esta tarea SOLO el INSERT / UPDATE de la incidencia (con `resuelta_en` al pasar a RESUELTA) dentro de `db.transaction`; los efectos sobre vehículo, reserva y préstamo son las tareas 4.2 y 5.3. Fuera de alcance: rutas, `finalizarPrestamo`, panel, efectos GRAVE y rehabilitación.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 3.1 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/domain/incidencias.ts` (usa sus tipos), `apps/api/src/domain/tarifas.ts` (`diaMadrid`), `apps/api/src/repo/prestamos.ts` (patrón de repo).
- Tests: no aplica (`n/a`); no leas tests.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 3.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. NO importar `repo/prestamos` (ciclo). Repos síncronos, `db` primero, fechas string ISO, `AppError` solo con códigos existentes.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: el fichero cumple la línea 3.1. Comprobación rápida: `npx tsc --noEmit -p apps/api`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
