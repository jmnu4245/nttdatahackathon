- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-402.md → criterios CA1..CA13; docs/historias/HU-406.md → criterio CA4
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 2.2 de tasks.md (los tests corresponden a la 2.4)
- Alcance: api · dominio puro de incidencias (duplicados, límite diario, transiciones)
- Fichero de tests: tests/domain/incidencias-reglas.test.ts
- Nombres: it("[HU-402] CAn <título del criterio>") para n = 1..13 y it("[HU-406] CA4 <título>"); bordes: it("[HU-402] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: añadir a `apps/api/src/domain/incidencias.ts` las funciones puras `esDuplicada`, `superaLimiteDiario` y `esTransicionValida` según la línea 2.2 de tasks.md, sin alterar lo ya existente en el fichero. Fuera de alcance: `ordenarCola`, `calcularDisponibilidad`, `ventana7d` (tarea 2.3), repos y rutas, `inicioFinDiaMadrid` (no se define).
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 2.2 de `tasks.md`, `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/domain/incidencias-reglas.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-46.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/domain/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 2.2.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Funciones puras (sin BD ni `new Date()`); no inventes códigos de error.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/domain/incidencias-reglas.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
