- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-401.md → criterios CA3, CA4, CA5, CA6, CA7, CA8, CA9, CA13
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 2.1 de tasks.md (los tests corresponden a la 2.4)
- Alcance: api · dominio puro de incidencias (validación y gravedad)
- Fichero de tests: tests/domain/incidencias-validacion.test.ts
- Nombres: it("[HU-401] CAn <título del criterio>") para los n listados; bordes: it("[HU-401] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/domain/incidencias.ts` con los tipos `TipoIncidencia`, `Gravedad`, `EstadoIncidencia` y las funciones `gravedadDeTipo`, `validarDescripcion`, `validarTipoAplicable`, tal como describe la línea 2.1 de tasks.md. Fuera de alcance: `esDuplicada`, `superaLimiteDiario`, `esTransicionValida`, `ordenarCola`, `calcularDisponibilidad`, `ventana7d` (tareas 2.2 y 2.3), repos y rutas.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 2.1 de `tasks.md`, `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/errors.ts` (AppError y códigos existentes) y `apps/api/src/domain/vehiculos.ts` (TipoVehiculo).
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/domain/incidencias-validacion.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-45.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/domain/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 2.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Funciones puras (sin BD ni `new Date()`), errores `AppError(code, message)` con los códigos tal cual y mensajes en castellano; no inventes códigos.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/domain/incidencias-validacion.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
