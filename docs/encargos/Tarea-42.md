- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-309.md → CA1-CA5 (contratar bono desde la interfaz)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en la línea 4.3 de tasks.md, design.md y specs/)
- Tarea: 4.3 y 4.4 de tasks.md (parte de 4.4: `ContratarBono.test.tsx`)
- Alcance: web · componente `ContratarBono` montado en «Mi cuenta»
- Fichero de tests: tests/ContratarBono.test.tsx
- Nombres: it("[HU-309] CAn <título del criterio>") para n = 1..5; bordes: it("[HU-309] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/web/src/components/ContratarBono.tsx` según la línea 4.3 y montarlo en `apps/web/src/pages/MiCuentaPage.tsx` (que ya muestra el botón «Contratar bono» sin acción: sustitúyelo por el componente, recargando la cuenta en `onContratado`). Fuera de alcance: API, tests, resto de «Mi cuenta».
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, `.claude/hints/stack-y-estandares.md`, la línea 4.3 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `specs/` y `design.md`; `apps/web/src/pages/MiCuentaPage.tsx`, `apps/web/src/lib/mensajesError.ts`, `apps/web/src/lib/tiposCuenta.ts`, `apps/web/src/components/AccionesVehiculo.tsx` (patrón de POST y errores), `apps/web/src/api/`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/web/tests/ContratarBono.test.tsx` si existe; nunca lo leas (ni otros tests ni `Tarea-42.tests.md`). Los tests de «Mi cuenta» existentes deben seguir en verde.
- Ficheros permitidos, solo estos: `apps/web/src/components/ContratarBono.tsx` (crear) · `apps/web/src/pages/MiCuentaPage.tsx` · en `tasks.md`, solo marcar `[x]` la casilla 4.3 (la 4.4 la marca el coordinador).
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json` ni config. NO dependencias. NO IA ni secretos. NO ficheros no listados. Interfaz en castellano, `<label>` en cada campo. Sin cambiar el contrato de «Mi cuenta».
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>`. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: el componente cumple la spec y, si el fichero de tests existe, pasa a verde. Comprobación rápida: `npx vitest run --root apps/web tests/ContratarBono.test.tsx` · `npx vitest run --root apps/web` · `npx tsc --noEmit -p apps/web/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado (≤5 líneas).
