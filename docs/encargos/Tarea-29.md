- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-306.md → CA1 · docs/historias/HU-303.md → CA5, CA6 · docs/historias/HU-305.md → CA6-CA8 (se prueban a través de la API en la tarea 3.7)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en las líneas 2.1 y 2.2 de tasks.md, sección 0, design.md y specs/)
- Tarea: 2.1 y 2.2 de tasks.md
- Alcance: api · repos SQLite `repo/bonos.ts`, `repo/cobros.ts` y ampliación de `repo/bloqueos.ts`
- Fichero de tests: n/a
- Nombres: n/a (infraestructura de datos; la cubren los tests de API de 3.7)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/repo/bonos.ts` (`bonosDeUsuario`, `crearBono`) y `apps/api/src/repo/cobros.ts` (`pagadoHoyCent`, `excesosDeUsuario`), y ampliar `apps/api/src/repo/bloqueos.ts` con `guardarBloqueo` y `bloqueadoHasta`, según las líneas 2.1 y 2.2 de `tasks.md` (síncronos, `db` primero, fechas string ISO, `Date` solo en argumentos de reloj). Fuera de alcance: `finalizarPrestamo`, `marcarExcedidos`, rutas, semilla.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, las líneas 2.1 y 2.2 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `openspec/changes/e3-tarifas-bonos-penalizaciones/specs/` y `design.md`; `apps/api/src/domain/tarifas.ts` (`diaMadrid`, `Bono`), `apps/api/src/repo/prestamos.ts` y `apps/api/src/repo/bloqueos.ts` para estilo y mapeo de filas; `apps/api/src/db/schema.sql`.
- Tests: no hay tests propios de esta tarea. Puedes ejecutar la suite existente (`npx vitest run --root apps/api`) para comprobar que no se rompe nada; nunca leas tests.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/bonos.ts` · `apps/api/src/repo/cobros.ts` · `apps/api/src/repo/bloqueos.ts` · en `tasks.md`, solo marcar `[x]` las casillas 2.1 y 2.2.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Reloj inyectable (`now: Date`, nunca `new Date()` sin argumento).
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las funciones cumplen la spec, `estaBloqueado` sigue igual y la suite de api sigue en verde. Comprobación rápida: `npx vitest run --root apps/api` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
