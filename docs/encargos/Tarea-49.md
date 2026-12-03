- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-408.md → CA1..CA17 (cubiertos por los tests de la tarea 6.2)
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 3.2 de tasks.md
- Alcance: api · repositorio del panel de indicadores
- Fichero de tests: n/a
- Nombres: n/a

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/repo/panel.ts` con `contarVehiculos`, `viajesDelDia`, `ingresosDelDia`, `contarAbiertas` y `topSalidas` según la línea 3.2 de tasks.md y la decisión 13 de design.md. Fuera de alcance: ruta `/panel` (tarea 6.1), dominio, otros repos.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 3.2 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/domain/tarifas.ts` (`diaMadrid`), `apps/api/src/repo/prestamos.ts` (patrón de repo) y `apps/api/src/db/schema.sql`.
- Tests: no aplica (`n/a`); no leas tests.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/panel.ts` · en `tasks.md`, solo marcar `[x]` la casilla 3.2.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Repos síncronos, `db` primero, reloj por argumento (`now: Date`, nunca `new Date()`), fechas string ISO, día natural Madrid con `diaMadrid` filtrando en JS, importes en céntimos enteros.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: el fichero cumple la línea 3.2. Comprobación rápida: `npx tsc --noEmit -p apps/api`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
