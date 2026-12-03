- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-409.md → criterios CA1, CA2, CA3, CA4, CA5, CA6, CA7 (CA8 va con la tarea 7.2)
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 7.1 de tasks.md (los tests corresponden a la 7.4)
- Alcance: web · componente FormularioIncidencia
- Fichero de tests: tests/FormularioIncidencia.test.tsx
- Nombres: it("[HU-409] CAn <título del criterio>") para n = 1..7; bordes: it("[HU-409] CAn [borde] …"). Stubs de `fetch` con formas válidas por endpoint.

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/web/src/components/FormularioIncidencia.tsx` según la línea 7.1 de tasks.md (props, selector de tipo con `BATERIA` solo en patinetes, textarea con `<label>` y contador `n/200`, envío con `apiFetch` a `POST /api/vehiculos/:id/incidencias`, mensajes por `code`, confirmación, aviso de vehículo fuera de servicio si GRAVE) y añadir los mensajes de error nuevos al mapa de `apps/web/src/lib/mensajesError.ts`. Fuera de alcance: botones de acceso en `AccionesVehiculo` y `PrestamoEnCurso` (7.2), `PanelPage` (7.3).
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 7.1 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/web/src/api/client.ts`, `apps/web/src/lib/mensajesError.ts`, `apps/web/src/components/ContratarBono.tsx` (patrón de formulario y errores).
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/web/tests/FormularioIncidencia.test.tsx` si ya existe; nunca lo leas (ni otros tests ni `Tarea-58.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/web/src/components/FormularioIncidencia.tsx`, `apps/web/src/lib/mensajesError.ts` · en `tasks.md`, solo marcar `[x]` la casilla 7.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Interfaz en castellano, accesible (labels, foco), responsive sin scroll horizontal, contraste 4,5:1. Los tests existentes de la web siguen en verde.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; toda la suite web sigue verde. Comprobación rápida: `npx vitest run --root apps/web tests/FormularioIncidencia.test.tsx` · `npx tsc --noEmit -p apps/web`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
