- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-305.md → CA1-CA10 (bloqueo por excesos repetidos, observado por la API: devolver, desbloquear y `POST /api/mantenimiento/ejecutar`)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en la línea 3.3 de tasks.md, sección 0, design.md y specs/)
- Tarea: 3.3 de tasks.md (parte API de 3.7: `bloqueo.test.ts`)
- Alcance: api · `POST /api/mantenimiento/ejecutar` (marca excedidos y bloquea), con `POST /api/prestamos/:id/devolver` y `POST /api/vehiculos/:id/desbloquear` como apoyo
- Fichero de tests: tests/bloqueo.test.ts
- Nombres: it("[HU-305] CAn <título del criterio>") para n = 1..10; bordes: it("[HU-305] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: modificar `marcarExcedidos(db, now)` en `apps/api/src/repo/prestamos.ts` según la línea 3.3 de `tasks.md` (excluir `sin_cobro = 1`, seleccionar `usuario_id` y llamar a `guardarBloqueo` con `calcularBloqueo` incluyendo `now` como fecha del exceso). Fuera de alcance: `finalizarPrestamo` (ya hecho), routers nuevos, semilla, dominio.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, la línea 3.3 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `openspec/changes/e3-tarifas-bonos-penalizaciones/specs/` y `design.md`; `apps/api/src/repo/prestamos.ts`, `apps/api/src/domain/penalizaciones.ts`, `apps/api/src/repo/cobros.ts`, `apps/api/src/repo/bloqueos.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/bloqueo.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-34.tests.md`). Si aún no existe, sigue. La suite existente (mantenimiento y excedidos de E2) debe seguir en verde: ejecútala sin leerla.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/prestamos.ts` · en `tasks.md`, solo marcar `[x]` la casilla 3.3.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`now: Date`, nunca `new Date()` sin argumento ni `Date.now()`). Sin códigos de error nuevos.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: `marcarExcedidos` cumple la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde sin romper la suite. Comprobación rápida: `npx vitest run --root apps/api tests/bloqueo.test.ts` · `npx vitest run --root apps/api` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
