- Épica: docs/epicas/E1.md
- Historia: docs/historias/HU-007.md → n/a (infraestructura; soporta todos los criterios de UI de HU-002 a HU-007)
- Change: openspec/changes/e1-estaciones-flota/ (contrato en design.md y specs/ui-catalogo/)
- Tarea: 4.0 de tasks.md
- Alcance: web · infraestructura (dependencias, config de vitest/jsdom, setup, rutas, Header y stubs de páginas)
- Fichero de tests: n/a
- Nombres: n/a (la tarea no tiene criterios propios; el diseñador de tests no se lanza)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e1-estaciones-flota · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: implementar la línea 4.0 de `tasks.md`: editar `apps/web/package.json` (solo añadir las dependencias que lista la línea), `apps/web/vite.config.ts`, crear `apps/web/vitest.setup.ts`, `apps/web/src/components/Header.tsx`, `apps/web/src/pages/EstacionesPage.tsx` y `apps/web/src/pages/EstacionPage.tsx` (stubs) y modificar `apps/web/src/App.tsx` y `apps/web/src/main.tsx`. Fuera de alcance: las tareas 4.1–4.6, cualquier lógica de negocio y **`npm install`**: no lo ejecutes, lo hace el coordinador después (tu Bash está restringido).
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 4.0 y el párrafo introductorio de la sección 4 de `openspec/changes/e1-estaciones-flota/tasks.md` (ficheros, firmas y reglas: no se copian aquí), `openspec/changes/e1-estaciones-flota/design.md` y `openspec/changes/e1-estaciones-flota/specs/ui-catalogo/spec.md`; el estado actual en `apps/web/package.json`, `apps/web/vite.config.ts`, `apps/web/tsconfig.json`, `apps/web/src/App.tsx` y `apps/web/src/main.tsx`.
- Tests: no hay `Fichero de tests` en esta tarea. No leas ni toques ningún test (ni `apps/web/tests/formatEuros.test.ts`, que debe seguir pasando).
- Ficheros permitidos (crear/editar), solo estos: `apps/web/package.json`, `apps/web/vite.config.ts`, `apps/web/vitest.setup.ts`, `apps/web/src/components/Header.tsx`, `apps/web/src/pages/EstacionesPage.tsx`, `apps/web/src/pages/EstacionPage.tsx`, `apps/web/src/App.tsx`, `apps/web/src/main.tsx` · en `openspec/changes/e1-estaciones-flota/tasks.md`, solo marcar `[x]` la casilla de la tarea 4.0.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `tsconfig.json`, el `package.json` de la raíz ni `package-lock.json`. En `package.json` solo las dependencias de la línea 4.0, con `"latest"` como el resto. NO introducir IA ni secretos. NO crear ficheros no listados. Textos de la interfaz en castellano.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: la línea 4.0 cumple la spec. Comprobación rápida (solo tras el `npm install` del coordinador, no la ejecutes tú si faltan paquetes): `npx tsc --noEmit -p apps/web/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
