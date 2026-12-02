- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-103.md → criterios CA1..CA6
- Change: openspec/changes/e0-base/ (contrato en design.md y specs/reloj/spec.md)
- Tarea: 3.1, 3.2, 3.3 (tests: 3.4) de tasks.md
- Alcance: api · reloj inyectable y `createApp`
- Fichero de tests: tests/reloj.test.ts
- Nombres: it("[HU-103] CAn <título del criterio>") para n = 1..6; bordes: it("[HU-103] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e0-base · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `clock.ts`, `app.ts` (`createApp`, con el `errorHandler` de la tarea 2.2 y 404 `RUTA_NO_ENCONTRADA` para `/api/*`) y la carpeta `domain/` (con un `.gitkeep`) según las líneas 3.1–3.3. Fuera de alcance: cualquier otra tarea de tasks.md y los tests (los escribe el diseñador).
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, las líneas 3.1, 3.2, 3.3 (tests: 3.4) de `openspec/changes/e0-base/tasks.md` (ficheros, firmas, reglas, códigos de error: no se copian aquí), `openspec/changes/e0-base/specs/reloj/spec.md` y `openspec/changes/e0-base/design.md`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/reloj.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-6.tests.md`). Si aún no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/clock.ts`, `apps/api/src/app.ts`, `apps/api/src/domain/.gitkeep` · en `openspec/changes/e0-base/tasks.md`, solo marcar `[x]` las casillas de las tareas de implementación de este brief (3.1, 3.2, 3.3 (tests: 3.4), sin las de tests).
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`now: Date`), errores `{ code, message }` con los códigos tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las tareas cumplen la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/reloj.test.ts` · `npx tsc --noEmit` (las dependencias pueden no estar instaladas: si falla por eso, indícalo y no instales nada).
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).

## Corrección de tests (vuelta 1)
- Origen: `docs/evidencias/qa/e0-base.md`, sección "Vuelta 1", hallazgos 2 y 3. Reescribe/amplía `tests/reloj.test.ts` (conserva lo que ya hay).
- CA5 (tarea 3.3): añade un test que recorra `apps/api/src/domain/` (lectura del sistema de ficheros en tiempo de ejecución del test, no la leas tú) y falle si algún `.ts` contiene `new Date(` o `Date.now(`. Debe pasar con el código actual.
- CA6 (tarea 3.4): añade un test que monte una ruta de prueba en una app propia con `clock` inyectado (p. ej. `express()` con `app.locals.clock` del `createFakeClock` y una ruta que devuelve `req.app.locals.clock.now()`) o equivalente sobre `createApp`, y compruebe vía HTTP que la hora devuelta es la del reloj simulado y cambia tras `advance`.
- Los tests deben pasar en verde con el código actual. El implementador NO se relanza para esta corrección.
