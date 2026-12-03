- Épica: docs/epicas/E2.md
- Historia: docs/historias/HU-201.md → criterios CA4, CA5, CA6, CA19 · docs/historias/HU-200.md → criterio CA10 · docs/historias/HU-205.md → criterios CA5, CA8 · docs/historias/HU-203.md → criterio CA7 · docs/historias/HU-103.md (E0, CA5 borde: ningún `.ts` de `domain/` contiene `new Date(` ni `Date.now(`, ni siquiera en comentarios)
- Change: openspec/changes/e2-reservas-prestamos/ (contrato en design.md, specs/ y la sección 0 de tasks.md)
- Tarea: corrección de 3.1-3.6 (y comentario de 1.2) tras integrar los tests de la 3.7
- Alcance: api · POST /api/vehiculos/:id/desbloquear desde reserva propia; dominio
- Fichero de tests: tests/desbloqueo.test.ts, tests/reservas.test.ts, tests/bateria.test.ts, tests/mantenimiento.test.ts y tests/reloj.test.ts (ya existen; no se modifican)
- Nombres: n/a (los tests ya existen)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e2-reservas-prestamos · Vuelta: 0/2 (corrección tras tests) · Intento: 2 (haiku) de la Tarea-21
- Objetivo único: corregir dos fallos. (1) Los desbloqueos de un vehículo `RESERVADO` por el propio usuario con la reserva vigente devuelven 409 en lugar de 201 (siete tests: `[HU-201] CA4`, `CA5`, `CA6`, `CA19`; `[HU-200] CA10 [borde]`; `[HU-205] CA5` y `CA8`; `[HU-203] CA7`; todos hacen `desbloquear` tras `reservar` con el mismo usuario). La spec manda: vehículo `DISPONIBLE` o `RESERVADO` propio con `now <= expiraEn`; la reserva propia vigente no debe contar como "préstamo/reserva activa" que dispare `PRESTAMO_ACTIVO` ni hacer el vehículo "no disponible" (ver orden R1-R6, sección 0 y 3.2 de `tasks.md`, y `design.md` punto 6). (2) `apps/api/src/domain/prestamos.ts` línea 3 contiene la cadena `new Date()` dentro de un comentario y rompe `tests/reloj.test.ts` ([HU-103] CA5 borde): reformula el comentario sin esa cadena. Fuera de alcance: cualquier otra cosa.
- Salida de los tests fallidos (solo salida, nunca el fichero de tests): `expected 409 to be 201` en `desbloquear(env.app, ..., "u1")` tras `reservar` del mismo usuario; `reloj.test.ts`: infractores = [`apps/api/src/domain/prestamos.ts`].
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, líneas 1.2, 3.1 y 3.2 y la sección 0 de `openspec/changes/e2-reservas-prestamos/tasks.md`, `openspec/changes/e2-reservas-prestamos/specs/` y `design.md`; el estado actual en `apps/api/src/routes/vehiculos-acciones.ts`, `apps/api/src/domain/prestamos.ts`, `apps/api/src/repo/prestamos.ts` y `apps/api/src/repo/bloqueos.ts`.
- Tests: puedes EJECUTARLOS (`npx vitest run --root apps/api`); nunca los leas (ni esos ni otros tests ni `Tarea-21.tests.md`).
- Ficheros permitidos (crear/editar), solo estos: `apps/api/src/routes/vehiculos-acciones.ts`, `apps/api/src/domain/prestamos.ts`, `apps/api/src/repo/prestamos.ts` · `tasks.md` no se toca.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados. No cambies la semántica de las funciones de dominio ya cubiertas por `tests/domain/prestamos.test.ts` (74 tests, deben seguir verdes). Reloj inyectable, códigos de error tal cual.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: `npx vitest run --root apps/api` en verde completo · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
