- Épica: docs/epicas/E1.md
- Historia: docs/historias/HU-006.md → criterios CA1, CA2, CA3, CA4, CA5, CA10, CA11, CA12 · docs/historias/HU-003.md → criterios CA1, CA2, CA3, CA4, CA5, CA6, CA7, CA8 · docs/historias/HU-002.md → criterios CA3, CA5, CA6, CA7 · docs/historias/HU-005.md → criterios CA1, CA2, CA3, CA4, CA5, CA6, CA7, CA8, CA11, CA20, CA21, CA22
- Change: openspec/changes/e1-estaciones-flota/ (contrato en design.md y specs/estaciones/, specs/vehiculos/)
- Tarea: 2.1, 2.2, 2.3 de tasks.md (tests de la sección: 2.4)
- Alcance: api · funciones puras de dominio (`esBateriaBaja`, `esReservable`, `calcularResumen`, `calcularSemaforo`, `filtrarVehiculos`)
- Fichero de tests: tests/domain/catalogo.test.ts
- Nombres: it("[HU-006] CAn <título del criterio>"), it("[HU-003] CAn …"), it("[HU-002] CAn …"), it("[HU-005] CAn …") para los criterios listados arriba; bordes: it("[HU-XXX] CAn [borde] …"). Solo criterios que se puedan comprobar sobre las funciones puras de dominio; los de endpoint/HTTP/UI se cubren en 3.5 y 4.6.

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e1-estaciones-flota · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: implementar las líneas 2.1, 2.2 y 2.3 de `tasks.md` (`domain/vehiculos.ts`, `domain/estaciones.ts`, `domain/filtros.ts`), funciones puras sin acceso a BD, reloj ni HTTP. Fuera de alcance: la línea 2.4 (tests), rutas, frontend, esquema de BD y `npm install`.
- Lee: `CLAUDE.md`, `docs/decisiones.md` (prevalece sobre historias y plan), `.claude/hints/stack-y-estandares.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 2.1–2.3 de `openspec/changes/e1-estaciones-flota/tasks.md` (ficheros, firmas, reglas: no se copian aquí), `openspec/changes/e1-estaciones-flota/specs/estaciones/spec.md`, `openspec/changes/e1-estaciones-flota/specs/vehiculos/spec.md` y `openspec/changes/e1-estaciones-flota/design.md` (tipos `VehiculoDto` y `EstacionResumen`, reglas R2/R3); como referencia de estilo, `apps/api/src/domain/importes.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/domain/catalogo.test.ts` si ya existe; nunca lo leas (ni ese ni otros tests ni `Tarea-12.tests.md`). Si aún no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/domain/vehiculos.ts`, `apps/api/src/domain/estaciones.ts`, `apps/api/src/domain/filtros.ts` · en `openspec/changes/e1-estaciones-flota/tasks.md`, solo marcar `[x]` las casillas de las tareas 2.1, 2.2 y 2.3.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Funciones puras (sin `new Date()`), TypeScript estricto. Los tipos compartidos se exportan desde estos ficheros según `design.md`.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: las líneas 2.1–2.3 cumplen la spec y, si el `Fichero de tests` ya existe, sus tests pasan a verde. Comprobación rápida: `npx vitest run --root apps/api tests/domain/catalogo.test.ts` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
