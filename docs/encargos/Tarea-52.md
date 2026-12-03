- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-404.md → criterios CA2, CA3, CA4, CA5, CA7, CA8; docs/historias/HU-407.md → criterio CA12
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 4.3 de tasks.md (los tests corresponden a la 5.5)
- Alcance: api · POST /api/prestamos/:id/devolver (lógica en finalizarPrestamo)
- Fichero de tests: tests/incidencias-devolucion.test.ts
- Nombres: it("[HU-404] CAn <título del criterio>") para n = 2, 3, 4, 5, 7, 8 y it("[HU-407] CA12 <título>"); bordes: it("[HU-40X] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: modificar `finalizarPrestamo` en `apps/api/src/repo/prestamos.ts` según la línea 4.3 de tasks.md: al devolver, el vehículo queda `AVERIADO` si `hayGravesSinResolver(db, vehiculo.id)` (de `./incidencias`) y `DISPONIBLE` si no, siempre con la `estacion_id` de destino; actualizar el JSDoc. Fuera de alcance: la ruta `routes/prestamos.ts` (no cambia), `repo/incidencias.ts`, cobro (E3 ya respeta `sin_cobro`).
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 4.3 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md` (decisión 9), `apps/api/src/repo/prestamos.ts`, `apps/api/src/repo/incidencias.ts`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/incidencias-devolucion.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-52.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/prestamos.ts` · en `tasks.md`, solo marcar `[x]` la casilla 4.3.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. Batería con `bateriaTrasViaje` sin cambios. Los tests existentes de E2/E3 deben seguir en verde.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; toda la suite de la API sigue verde. Comprobación rápida: `npx vitest run --root apps/api` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
