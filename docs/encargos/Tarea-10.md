- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-100.md → criterios CA1, CA2
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/monorepo/spec.md)
- Tarea: 1.2 de tasks.md (corrección: persistencia del servidor)
- Alcance: api · `apps/api/src/server.ts`
- Fichero de tests: n/a
- Nombres: n/a (corrección de arranque sin criterios propios de test)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e0-base · Vuelta: 0/2 (corrección de coordinación, no de QA) · Intento: 1 (haiku)
- Objetivo único: que `apps/api/src/server.ts` arranque la API con la base de datos de fichero, llamando a `createApp({ db: openDb() })` (importa `openDb` de `./db/index`), en lugar de `createApp()` sin BD, que deja una BD en memoria sin persistencia. Fuera de alcance: cambiar `app.ts`, `db/index.ts`, rutas, tests o dependencias.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, la línea 1.2 y 1.3 de `openspec/changes/e0-base/tasks.md`, `openspec/changes/e0-base/specs/monorepo/spec.md`, `openspec/changes/e0-base/design.md`, `apps/api/src/server.ts`, `apps/api/src/app.ts` (solo la firma) y `apps/api/src/db/index.ts` (solo la firma y la ruta por defecto).
- Tests: no hay `Fichero de tests`. No leas ningún test.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/server.ts`. No toques `tasks.md`.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Si la ruta por defecto de `openDb` (relativa al directorio de trabajo) resulta incorrecta al arrancar desde `apps/api`, no la arregles: responde `BLOQUEADO` explicando el caso.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: `server.ts` pasa `openDb()` a `createApp`. Comprobación rápida: `npx tsc --noEmit -p apps/api` y `npx vitest run --root apps/api` siguen en verde.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
