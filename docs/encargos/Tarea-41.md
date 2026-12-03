- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-308.md → CA1-CA12 (vista «Mi cuenta»)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en las líneas 4.1 y 4.2 de tasks.md, design.md y specs/)
- Tarea: 4.1 y 4.2 de tasks.md (parte de 4.4: `MiCuentaPage.test.tsx`)
- Alcance: web · pantalla «Mi cuenta» (`/cuenta`)
- Fichero de tests: tests/MiCuentaPage.test.tsx
- Nombres: it("[HU-308] CAn <título del criterio>") para n = 1..12; bordes: it("[HU-308] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: (4.1) ampliar `apps/web/src/lib/mensajesError.ts` y crear `apps/web/src/lib/tiposCuenta.ts`; (4.2) crear `apps/web/src/pages/MiCuentaPage.tsx`, la ruta `/cuenta` en `apps/web/src/App.tsx` y el enlace «Mi cuenta» en `apps/web/src/components/Header.tsx`, según las líneas 4.1 y 4.2. Fuera de alcance: `ContratarBono` (4.3, no lo montes ni lo crees), API, tests.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, `.claude/hints/stack-y-estandares.md`, las líneas 4.1 y 4.2 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `specs/` y `design.md` (decisión 10, cuerpo de la cuenta); `apps/web/src/components/PrestamoEnCurso.tsx` (patrón de carga y recarga), `apps/web/src/components/Header.tsx`, `apps/web/src/App.tsx`, `apps/web/src/lib/mensajesError.ts`, `apps/web/src/lib/formatEuros.ts`, `apps/web/src/lib/tiposPrestamos.ts`, `apps/web/src/api/`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/web/tests/MiCuentaPage.test.tsx` si existe; nunca lo leas (ni otros tests ni `Tarea-41.tests.md`). La suite web existente debe seguir en verde.
- Ficheros permitidos, solo estos: `apps/web/src/lib/mensajesError.ts` · `apps/web/src/lib/tiposCuenta.ts` (crear) · `apps/web/src/pages/MiCuentaPage.tsx` (crear) · `apps/web/src/App.tsx` · `apps/web/src/components/Header.tsx` · en `tasks.md`, solo marcar `[x]` las casillas 4.1 y 4.2.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json` ni config. NO dependencias nuevas (`react-router-dom` ya está si el repo lo usa; si no, `BLOQUEADO`). NO IA ni secretos. NO ficheros no listados. Interfaz en castellano, responsive, con `<label>`. Importes con `formatEuros`; fechas en `Europe/Madrid`.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>`. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: la pantalla cumple la spec y, si el fichero de tests existe, pasa a verde. Comprobación rápida: `npx vitest run --root apps/web tests/MiCuentaPage.test.tsx` · `npx vitest run --root apps/web` · `npx tsc --noEmit -p apps/web/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado (≤5 líneas).
