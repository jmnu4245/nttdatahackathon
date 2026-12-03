- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-301.md → CA9 · docs/historias/HU-300.md → CA4
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en la línea 1.1 de tasks.md, sección 0, y design.md)
- Tarea: 1.1 de tasks.md
- Alcance: api · esquema SQLite (`schema.sql`)
- Fichero de tests: n/a
- Nombres: n/a (tarea de infraestructura; la cubren los tests de 2.4 y 3.7)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: ampliar `apps/api/src/db/schema.sql` con la tabla `bonos` (+ índice) y las columnas nuevas de `prestamos`, exactamente como dice la línea 1.1 de `tasks.md`. Fuera de alcance: tipos TS, repos, semilla, rutas; no tocar `usuarios.bloqueado_hasta` ni `prestamos.excedido`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, la línea 1.1 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `openspec/changes/e3-tarifas-bonos-penalizaciones/design.md`, `openspec/changes/e3-tarifas-bonos-penalizaciones/specs/` y el `apps/api/src/db/schema.sql` actual.
- Tests: no hay tests propios de esta tarea. Puedes ejecutar la suite existente (`npm test --workspace apps/api`) para comprobar que no se rompe nada; nunca leas tests.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/db/schema.sql` · en `tasks.md`, solo marcar `[x]` la casilla de la tarea 1.1.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: `schema.sql` carga sin error en `openDb(":memory:")` y la suite de api existente sigue en verde. Comprobación rápida: `npx vitest run --root apps/api` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
