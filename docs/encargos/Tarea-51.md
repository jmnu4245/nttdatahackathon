- Épica: docs/epicas/E4.md
- Historia: docs/historias/HU-403.md → criterios CA1, CA2, CA3, CA4, CA8, CA9; docs/historias/HU-404.md → criterios CA1, CA5, CA6
- Change: openspec/changes/e4-incidencias-mantenimiento-panel/ (contrato en design.md y specs/)
- Tarea: 4.2 de tasks.md (los tests corresponden a la 5.5)
- Alcance: api · efecto de POST /api/vehiculos/:id/incidencias sobre vehículo, reserva y préstamo
- Fichero de tests: tests/incidencias-efecto.test.ts
- Nombres: it("[HU-403] CAn <título del criterio>") para n = 1..4, 8, 9 y it("[HU-404] CAn <título>") para n = 1, 5, 6; bordes: it("[HU-40X] CAn [borde] …")

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e4-incidencias-mantenimiento-panel · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: implementar en `reportarIncidencia` (`apps/api/src/repo/incidencias.ts`), dentro de la misma transacción que el INSERT, los efectos de una incidencia GRAVE descritos en la línea 4.2 de tasks.md (DISPONIBLE→AVERIADO, RESERVADO→reserva CADUCADA y AVERIADO, EN_USO sin cambio de estado pero `sin_cobro = 1` si el préstamo EN_CURSO es del reportante, AVERIADO sin cambios; LEVE no toca nada; nunca préstamos FINALIZADO). Fuera de alcance: `finalizarPrestamo` (4.3), PATCH/rehabilitación (5.3), cambios en la ruta salvo que sea imprescindible.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 4.2 de `tasks.md` (y la sección 0), `openspec/changes/e4-incidencias-mantenimiento-panel/specs/` y `design.md`, `apps/api/src/repo/incidencias.ts`, `apps/api/src/db/schema.sql`.
- Tests: el diseñador los escribe en paralelo. Puedes EJECUTAR `apps/api/tests/incidencias-efecto.test.ts` si ya existe; nunca lo leas (ni otros tests ni `Tarea-51.tests.md`). Si no existe, sigue.
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/repo/incidencias.ts` · en `tasks.md`, solo marcar `[x]` la casilla 4.2.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json`. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. NO importar `repo/prestamos` (ciclo). Sin códigos de error nuevos. Todo en `db.transaction` (sin efectos parciales si algo lanza).
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>` y para. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: cumple la spec y, si el fichero de tests existe, sus tests pasan a verde; los tests existentes siguen en verde. Comprobación rápida: `npx vitest run --root apps/api tests/incidencias-efecto.test.ts tests/incidencias.test.ts` · `npx tsc --noEmit`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
