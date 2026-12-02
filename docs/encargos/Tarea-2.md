- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-100.md → criterios CA1, CA3
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/monorepo/spec.md)
- Tarea: 1.2 de tasks.md
- Alcance: api · workspace `apps/api`
- Fichero de tests: tests/monorepo.test.ts
- Nombres: it("[HU-100] CAn <título del criterio>") para n = 1..4; bordes: it("[HU-100] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e0-base · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/package.json`, `apps/api/tsconfig.json` (strict) y `apps/api/src/server.ts` según la línea 1.2 (`server.ts` importa `createApp` de `./app`, que crea la tarea 3.2; no lo crees tú). Fuera de alcance: cualquier otra tarea de tasks.md, ejecutar `npm install`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 1.2 de `openspec/changes/e0-base/tasks.md` (ficheros, firmas, reglas: no se copian aquí), `openspec/changes/e0-base/specs/monorepo/spec.md` y `openspec/changes/e0-base/design.md`.
- Tests: no hay `Fichero de tests` en esta tarea. No leas ningún test.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/package.json`, `apps/api/tsconfig.json`, `apps/api/src/server.ts` · en `openspec/changes/e0-base/tasks.md`, solo marcar `[x]` la casilla de la tarea 1.2.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, ni ningún fichero no listado. Solo se declaran en `package.json` las dependencias que nombra la línea de tasks.md o los scripts que esta exige (p. ej. tsx, vitest, typescript, tipos); sin versiones inventadas: usa las del stack de `.claude/hints/stack-y-estandares.md`. NO introducir IA ni secretos. Reloj inyectable (`now: Date`), errores `{ code, message }` con los códigos tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: la tarea cumple la línea 1.2 de `tasks.md`. Comprobación rápida: JSON válido de los `package.json`/`tsconfig.json` creados (`node -e "JSON.parse(require('fs').readFileSync('<ruta>','utf8'))"`); no hace falta que compile aún (dependen de tareas posteriores).
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).

## Corrección de tests (vuelta 1)
- Origen: `docs/evidencias/qa/e0-base.md`, sección "Vuelta 1", hallazgo 1. HU-100 no tiene ningún test `[HU-100] CAn`.
- Alcance: solo tests (y `Tarea-2.tests.md`). Historia `docs/historias/HU-100.md` CA1..CA4, change `openspec/changes/e0-base/specs/monorepo/spec.md`. Lee solo ficheros que no sean `apps/*/src/**`: `package.json` raíz, `apps/*/package.json` y `apps/web/vite.config.ts`.
- CA4 (scripts raíz `dev`, `test`, `build`, `seed`) y CA3 (script `seed` en la raíz): comprueba el `package.json` raíz. CA2 (sin servicios externos): comprueba que ninguna dependencia declarada en los `package.json` sea un cliente de BD o servicio externo (p. ej. pg, mysql, redis, mongodb). CA1 (arranque con un solo comando): comprueba que `dev` está en la raíz y que `apps/web/vite.config.ts` declara el puerto 5173 y el proxy `/api` a `http://localhost:3001`.
- Los tests deben pasar en verde con el código actual. Lo que no sea comprobable estáticamente (arrancar los servidores), documéntalo como verificación manual en `Tarea-2.tests.md`, sin inventar tests.
- El implementador NO se relanza para esta corrección.
