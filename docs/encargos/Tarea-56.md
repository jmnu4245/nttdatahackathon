- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-407.md → criterios CA1..CA12 (el CA12 de la historia es "Vehículo que no está AVERIADO no se modifica"; el test de devolución de la tarea 4.3 lleva el mismo prefijo pero prueba otro caso); docs/historias/HU-406.md → criterio CA9
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 5.3 de tasks.md (los tests corresponden a la 5.5)
- Alcance: api · PATCH /api/incidencias/:id (efecto al resolver sobre el vehículo)
- Fichero de tests: tests/incidencias-resolver.test.ts
- Nombres: it("[HU-407] CAn <título del criterio>") para n = 1..12 y it("[HU-406] CA9 <título>"); bordes: it("[HU-40X] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: completar `cambiarEstadoIncidencia` en `apps/api/src/repo/incidencias.ts` con los efectos al resolver de la línea 5.3 de tasks.md, en la misma transacción: si el vehículo está `AVERIADO` y tras marcar la incidencia RESUELTA no quedan graves sin resolver (`hayGravesSinResolver`), pasa a `DISPONIBLE` conservando `estacion_id`; si `tipo = 'BATERIA'` pone `vehiculos.bateria = 100` (solo si tiene batería, estado intacto); vehículos no AVERIADO no cambian de estado; EN_REPARACION no toca vehículo ni batería. Fuera de alcance: rutas, `finalizarPrestamo`, panel.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 5.3 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/repo/incidencias.ts`, `apps/api/src/db/schema.sql`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/incidencias-resolver.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-56.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 5.3.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. NO importar `repo/prestamos` (ciclo). Sin códigos de error nuevos. Todo dentro de `db.transaction`.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; el resto de la suite sigue verde. Comprobación rápida: `npx vitest run --root apps/api tests/incidencias-resolver.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
