- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-301.md → CA1-CA8 · docs/historias/HU-302.md → CA1-CA11 · docs/historias/HU-303.md → CA1-CA5, CA7, CA8 · docs/historias/HU-304.md → CA1-CA5, CA7, CA8 (solo los criterios verificables con funciones puras de dominio; los de API se prueban en 3.7)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en las líneas 1.2, 1.3 y 1.4 de tasks.md, sección 0, design.md y specs/)
- Tarea: 1.2, 1.3 y 1.4 de tasks.md (parte de dominio de 1.7)
- Alcance: api · dominio puro `apps/api/src/domain/tarifas.ts` (`tarifaBase`, `aplicarTope`, `calcularCobro`, `diaMadrid`, `bonoVigente`)
- Fichero de tests: tests/domain/tarifas.test.ts
- Nombres: it("[HU-301] CAn <título del criterio>") para HU-301 n = 1..8; análogo para HU-302 (1..11), HU-303 (1..5, 7, 8) y HU-304 (1..5, 7, 8); bordes: it("[HU-XXX] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: crear `apps/api/src/domain/tarifas.ts` con las funciones puras de las líneas 1.2, 1.3 y 1.4 de `tasks.md` (tipos `TipoBono` y `Bono` incluidos), sin BD ni `new Date()` sin argumento. Fuera de alcance: repos, rutas, semilla, esquema, `finalizarPrestamo`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/skills/test-conventions/SKILL.md`, las líneas 1.2-1.4 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `openspec/changes/e3-tarifas-bonos-penalizaciones/specs/` y `design.md`; para estilo, `apps/api/src/domain/prestamos.ts`, `apps/api/src/domain/vehiculos.ts` y `apps/api/src/domain/importes.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/domain/tarifas.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-26.tests.md`). Si aún no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/domain/tarifas.ts` · en `tasks.md`, solo marcar `[x]` las casillas 1.2, 1.3 y 1.4.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Importes en céntimos enteros. Reloj inyectable (`now: Date`).
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las funciones cumplen la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/domain/tarifas.test.ts` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
