- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-410.md → criterios CA1..CA9
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 7.3 de tasks.md (los tests corresponden a la 7.4)
- Alcance: web · pantalla /panel (PanelPage)
- Fichero de tests: tests/PanelPage.test.tsx
- Nombres: it("[HU-410] CAn <título del criterio>") para n = 1..9; bordes: it("[HU-410] CAn [borde] …"). Stubs de `fetch` con formas válidas por endpoint (`/api/usuarios`, `/api/panel`, `/api/incidencias`, PATCH `/api/incidencias/:id`).

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 2 (haiku)
- Objetivo único: crear `apps/web/src/pages/PanelPage.tsx`, añadir la ruta `/panel` en `apps/web/src/App.tsx` y el enlace "Panel" en `apps/web/src/components/Header.tsx`, según la línea 7.3 de tasks.md (rol activo desde `apiJson("/api/usuarios")` y `getUserId()`; GESTOR ve indicadores con coma decimal y `formatEuros`; OPERARIO ve la cola con botones "Tomar" y "Resolver" vía `PATCH` con `apiFetch`; el gestor no ve botones; USUARIO o 403 `ROL_NO_AUTORIZADO` muestra mensaje de acceso no autorizado en castellano). Fuera de alcance: backend, `FormularioIncidencia`.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 7.3 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/web/src/api/client.ts`, `apps/web/src/lib/formatEuros.ts`, `apps/web/src/lib/mensajesError.ts`, `apps/web/src/App.tsx`, `apps/web/src/components/Header.tsx`, `apps/web/src/pages/MiCuentaPage.tsx` (patrón de página).
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/web/tests/PanelPage.test.tsx` si ya existe; nunca lo leas (ni otros tests ni `Tarea-60.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/web/src/pages/PanelPage.tsx`, `apps/web/src/App.tsx`, `apps/web/src/components/Header.tsx`, `apps/web/src/lib/mensajesError.ts` (solo si falta un mensaje) · en `tasks.md`, solo marcar `[x]` la casilla 7.3.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Interfaz en castellano, accesible, contraste 4,5:1, responsive. Los tests existentes (p. ej. de Header y App) siguen en verde sin modificarlos.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; toda la suite web sigue verde. Comprobación rápida: `npx vitest run --root apps/web` · `npx tsc --noEmit -p apps/web`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).

## Corrección (intento 2)
- Fallan `[HU-410] CA7 Usuario sin permiso` y su borde (403 `ROL_NO_AUTORIZADO`): el mensaje actual de `PanelPage.tsx` es «No tienes acceso a esta pantalla. Solo los gestores y los operarios pueden verla.» y la spec pide un mensaje de **acceso no autorizado**. Cambia solo ese texto en `apps/web/src/pages/PanelPage.tsx` para que incluya literalmente «Acceso no autorizado» (por ejemplo: «Acceso no autorizado: no tienes permiso para ver esta pantalla. Solo los gestores y los operarios pueden verla.»). Mantén `role="alert"` y todo lo demás.
