- Épica: docs/epicas/E1.md
- Historia: docs/historias/HU-007.md → criterios CA1, CA2, CA3, CA4, CA5, CA6, CA7, CA8, CA9, CA10
- Change: openspec/changes/e1-estaciones-flota/ (contrato en design.md y specs/ui-catalogo/)
- Tarea: 4.1, 4.2 de tasks.md (tests de la sección: solo `usuarios.test.tsx` de 4.6)
- Alcance: web · cliente HTTP con `X-User-Id` y selector de usuario demo en la cabecera
- Fichero de tests: tests/usuarios.test.tsx
- Nombres: it("[HU-007] CAn <título del criterio>") para n = 1..10; bordes: it("[HU-007] CAn [borde] …"). Entorno jsdom ya configurado (tarea 4.0: `apps/web/vite.config.ts`, `apps/web/vitest.setup.ts`); `fetch` simulado con `vi.stubGlobal('fetch', vi.fn(...))`; `App` envuelta en `<MemoryRouter>`.

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e1-estaciones-flota · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: implementar las líneas 4.1 y 4.2 de `tasks.md`: `apps/web/src/api/client.ts` (`USER_KEY`, `getUserId`, `apiFetch`, `apiJson`, `ApiError` y los tipos `Estacion`, `EstacionDetalle`, `Vehiculo`, `Usuario`) y `apps/web/src/components/UserSelector.tsx`, y montar el selector en `apps/web/src/components/Header.tsx` (creado en 4.0). Fuera de alcance: 4.3–4.6 (páginas, filtros, tabla, otros tests), dependencias, config y `npm install`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 4.1 y 4.2 de `openspec/changes/e1-estaciones-flota/tasks.md` (firmas, textos y reglas: no se copian aquí), `openspec/changes/e1-estaciones-flota/specs/ui-catalogo/spec.md` y `design.md`; el estado actual en `apps/web/src/components/Header.tsx`, `apps/web/src/App.tsx` y `apps/web/src/lib/formatEuros.ts`; para los tipos, `apps/api/src/domain/estaciones.ts` y `apps/api/src/domain/vehiculos.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/web/tests/usuarios.test.tsx` si ya existe (`npx vitest run --root apps/web tests/usuarios.test.tsx`); nunca lo leas (ni ese ni otros tests ni `Tarea-15.tests.md`). Si aún no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/web/src/api/client.ts`, `apps/web/src/components/UserSelector.tsx`, `apps/web/src/components/Header.tsx` · en `openspec/changes/e1-estaciones-flota/tasks.md`, solo marcar `[x]` las casillas de las tareas 4.1 y 4.2.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json`, `vite.config.ts`, `tsconfig.json` ni ningún fichero no listado. NO añadir dependencias. NO introducir IA ni secretos (sin contraseña ni token). Textos de la interfaz en castellano, tal cual los da `tasks.md`; la cabecera `X-User-Id` se lee en cada llamada, no se cachea.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las líneas 4.1–4.2 cumplen la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/web tests/usuarios.test.tsx` · `npx tsc --noEmit -p apps/web/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
