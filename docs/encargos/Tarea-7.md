- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-101.md → criterios CA1..CA5
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/usuarios/spec.md)
- Tarea: 4.1, 4.2, 4.3 (tests: 4.4, 4.5) de tasks.md
- Alcance: api · `GET /api/usuarios`, middleware `X-User-Id`
- Fichero de tests: tests/usuarios.test.ts
- Nombres: it("[HU-101] CAn <título del criterio>") para n = 1..5; bordes: it("[HU-101] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e0-base · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `db/schema.sql`, `middleware/usuario.ts` y `routes/usuarios.ts`, y montarlos en `apps/api/src/app.ts` (`identificarUsuario(db)` global y `GET /api/usuarios`; sin rutas de login) según las líneas 4.1–4.3. Fuera de alcance: cualquier otra tarea de tasks.md y los tests (los escribe el diseñador).
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, las líneas 4.1, 4.2, 4.3 (tests: 4.4, 4.5) de `openspec/changes/e0-base/tasks.md` (ficheros, firmas, reglas, códigos de error: no se copian aquí), `openspec/changes/e0-base/specs/usuarios/spec.md` y `openspec/changes/e0-base/design.md`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/usuarios.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-7.tests.md`). Si aún no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/db/schema.sql`, `apps/api/src/middleware/usuario.ts`, `apps/api/src/routes/usuarios.ts`, `apps/api/src/app.ts` (solo para montar lo anterior) · en `openspec/changes/e0-base/tasks.md`, solo marcar `[x]` las casillas de las tareas de implementación de este brief (4.1, 4.2, 4.3 (tests: 4.4, 4.5), sin las de tests).
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`now: Date`), errores `{ code, message }` con los códigos tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las tareas cumplen la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/usuarios.test.ts` · `npx tsc --noEmit` (las dependencias pueden no estar instaladas: si falla por eso, indícalo y no instales nada).
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
