- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-409.md → criterio CA8
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 7.2 de tasks.md (los tests corresponden a la 7.4)
- Alcance: web · botón "Reportar incidencia" en la ficha de vehículo y en el préstamo en curso
- Fichero de tests: tests/reportar-incidencia-acceso.test.tsx
- Nombres: it("[HU-409] CA8 <título del criterio>"); bordes: it("[HU-409] CA8 [borde] …"). Stubs de `fetch` con formas válidas por endpoint; en `PrestamoEnCurso` el tipo se obtiene solo al abrir el formulario con `GET /api/vehiculos`.

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: según la línea 7.2 de tasks.md, añadir en `apps/web/src/components/AccionesVehiculo.tsx` (con prop `tipo?` opcional en `vehiculo`, pasada desde quien lo usa) y en `apps/web/src/components/PrestamoEnCurso.tsx` un botón "Reportar incidencia" que abre `FormularioIncidencia` para ese vehículo. En `PrestamoEnCurso` el `tipo` se obtiene solo al abrir el formulario con `apiJson<Vehiculo[]>("/api/vehiculos")`, sin llamadas extra en la carga inicial. Fuera de alcance: `FormularioIncidencia` (ya existe, no modificar), `PanelPage` (7.3).
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 7.2 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/web/src/components/AccionesVehiculo.tsx`, `apps/web/src/components/PrestamoEnCurso.tsx`, `apps/web/src/components/FormularioIncidencia.tsx` (solo su interfaz de props), `apps/web/src/pages/EstacionPage.tsx`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/web/tests/reportar-incidencia-acceso.test.tsx` si ya existe; nunca lo leas (ni otros tests ni `Tarea-59.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/web/src/components/AccionesVehiculo.tsx`, `apps/web/src/components/PrestamoEnCurso.tsx`, `apps/web/src/pages/EstacionPage.tsx` (solo si hace falta pasar `tipo`) · en `tasks.md`, solo marcar `[x]` la casilla 7.2.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Los tests existentes (`acciones-vehiculo`, `prestamo-en-curso`, `estacion-page`) deben seguir en verde sin modificarlos. Interfaz en castellano y accesible.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; toda la suite web sigue verde. Comprobación rápida: `npx vitest run --root apps/web` · `npx tsc --noEmit -p apps/web`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
