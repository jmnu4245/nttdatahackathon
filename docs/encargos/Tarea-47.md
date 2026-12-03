- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-405.md → criterios CA4, CA5, CA6; docs/historias/HU-408.md → criterios CA4, CA5, CA6, CA7, CA15
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 2.3 de tasks.md (los tests corresponden a la 2.4)
- Alcance: api · dominio puro de incidencias (cola, disponibilidad, ventana 7 días)
- Fichero de tests: tests/domain/incidencias-panel.test.ts
- Nombres: it("[HU-405] CAn <título del criterio>") para n = 4..6 y it("[HU-408] CAn <título>") para n = 4..7 y 15; bordes: it("[HU-40X] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: añadir a `apps/api/src/domain/incidencias.ts` las funciones puras `ordenarCola`, `calcularDisponibilidad` y `ventana7d` según la línea 2.3 de tasks.md, sin alterar lo ya existente en el fichero. Fuera de alcance: repos, rutas, resto de funciones del dominio.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 2.3 de `tasks.md`, `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md` (decisión 13 para el panel).
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/domain/incidencias-panel.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-47.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/domain/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 2.3.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Funciones puras (sin BD ni `new Date()`); `ordenarCola` no muta la entrada; el reloj entra por argumento (`now: Date`).
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/domain/incidencias-panel.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
