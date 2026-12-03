- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-306.md → CA1-CA14 (contratar un bono, API)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en las líneas 3.4 y 3.6 de tasks.md, sección 0, design.md y specs/)
- Tarea: 3.4 y 3.6 de tasks.md (parte API de 3.7: `bonos.test.ts`)
- Alcance: api · `POST /api/usuarios/:id/bonos`
- Fichero de tests: tests/bonos.test.ts
- Nombres: it("[HU-306] CAn <título del criterio>") para n = 1..14; bordes: it("[HU-306] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/routes/bonos.ts` (`bonosRouter(db)` con `POST /api/usuarios/:id/bonos`, orden de errores y 201 según la línea 3.4) y registrarlo en `apps/api/src/app.ts` según la 3.6 (tras `prestamosRouter`, antes de `RUTA_NO_ENCONTRADA` y `errorHandler`). Fuera de alcance: `cuentaRouter` (3.5; no lo registres todavía), semilla, dominio, tests.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 3.4 y 3.6 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `specs/` y `design.md`; `apps/api/src/app.ts`, `apps/api/src/routes/prestamos.ts` (patrón de `requireUser`/router), `apps/api/src/domain/bonos.ts`, `apps/api/src/domain/tarifas.ts`, `apps/api/src/repo/bonos.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/bonos.test.ts` si existe; nunca lo leas (ni otros tests ni `Tarea-39.tests.md`). La suite existente debe seguir en verde.
- Ficheros permitidos, solo estos: `apps/api/src/routes/bonos.ts` (crear) · `apps/api/src/app.ts` · en `tasks.md`, solo marcar `[x]` las casillas 3.4 y 3.6. Nota: 3.6 incluye `cuentaRouter`; registra solo `bonosRouter` ahora y marca 3.6 `[x]` únicamente si lo dejas completo; si no, deja 3.6 en `[ ]` y dilo.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json` ni config. NO dependencias. NO IA ni secretos. NO ficheros no listados. Reloj inyectable (`now: Date` desde el reloj de `app`). Errores `{ code, message }` con los códigos tal cual, sin códigos nuevos. Errores sin efectos en BD.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>`. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: el endpoint cumple la spec y, si el fichero de tests existe, pasa a verde. Comprobación rápida: `npx vitest run --root apps/api tests/bonos.test.ts` · `npx vitest run --root apps/api` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado (≤5 líneas).
