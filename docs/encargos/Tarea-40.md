- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-307.md → CA1-CA14 (consulta de «Mi cuenta», API)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en las líneas 3.5 y 3.6 de tasks.md, sección 0, design.md decisión 10 y specs/)
- Tarea: 3.5 y 3.6 de tasks.md (parte API de 3.7: `cuenta.test.ts`)
- Alcance: api · `GET /api/usuarios/:id/cuenta`
- Fichero de tests: tests/cuenta.test.ts
- Nombres: it("[HU-307] CAn <título del criterio>") para n = 1..14; bordes: it("[HU-307] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: (3.5) crear `apps/api/src/routes/cuenta.ts` (`cuentaRouter(db)` con `GET /api/usuarios/:id/cuenta`, cuerpo y orden de errores según la línea 3.5 y design.md decisión 10) y añadir `prestamosFinalizadosDeUsuario(db, usuarioId)` en `apps/api/src/repo/prestamos.ts`; (3.6) registrar `cuentaRouter(db)` en `apps/api/src/app.ts` tras `bonosRouter`, antes de `RUTA_NO_ENCONTRADA` y `errorHandler`. Fuera de alcance: bonos, tests, frontend.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 3.5 y 3.6 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `specs/` y `design.md`; `apps/api/src/app.ts`, `apps/api/src/routes/bonos.ts` (patrón), `apps/api/src/repo/prestamos.ts`, `apps/api/src/repo/bonos.ts`, `apps/api/src/repo/cobros.ts`, `apps/api/src/repo/bloqueos.ts`, `apps/api/src/domain/tarifas.ts`, `apps/api/src/domain/penalizaciones.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/cuenta.test.ts` si existe; nunca lo leas (ni otros tests ni `Tarea-40.tests.md`). La suite existente debe seguir en verde.
- Ficheros permitidos, solo estos: `apps/api/src/routes/cuenta.ts` (crear) · `apps/api/src/repo/prestamos.ts` · `apps/api/src/app.ts` · en `tasks.md`, solo marcar `[x]` las casillas 3.5 y 3.6.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json` ni config. NO dependencias. NO IA ni secretos. NO ficheros no listados. Reloj inyectable. Errores `{ code, message }` sin códigos nuevos; `NO_ES_TITULAR` antes que cualquier otro error (incluso con `:id` inexistente).
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>`. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: el endpoint cumple la spec y, si el fichero de tests existe, pasa a verde. Comprobación rápida: `npx vitest run --root apps/api tests/cuenta.test.ts` · `npx vitest run --root apps/api` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado (≤5 líneas).
