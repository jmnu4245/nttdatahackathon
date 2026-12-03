- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-302.md → CA9, CA11 · docs/historias/HU-303.md → CA5 · docs/historias/HU-201.md (test de mapeo de `prestamoPorId`)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en tasks.md 3.1 y sección 0, design.md y specs/)
- Tarea: corrección de tests (sin tarea en tasks.md); no se toca el CA10 de HU-302
- Alcance: api · `POST /api/prestamos/:id/devolver` y repo `prestamoPorId`
- Fichero de tests: tests/tarifas.test.ts (modificar solo los `it` listados) y tests/repo/prestamos.test.ts (modificar solo el `it` de HU-201 indicado)
- Nombres: se conservan los títulos existentes; no se añaden ni se borran tests.

## Corrección de tests (a ejecutar por disenador-tests)
Problemas detectados al ejecutar la suite completa (8 tests en rojo):
1. `tests/tarifas.test.ts`: `[HU-302] CA9`, `[HU-302] CA11` (los 4 casos) y `[HU-303] CA5` obtienen 409 en vez de 201 porque desbloquean con `POST /api/vehiculos/:id/desbloquear` en un instante fuera de 07:00–22:00. Corrección: para esos casos, insertar el préstamo `EN_CURSO` directamente en la BD (con el `inicio` exacto que exige el criterio y `bono_aplicado`/importes en NULL) y devolver con la API. No cambiar lo que se afirma.
2. `tests/repo/prestamos.test.ts`, `it("[HU-201] prestamoEnCursoDeUsuario y prestamoPorId mapean la fila")`: el objeto esperado no incluye los campos que añadió la tarea 3.1 al tipo `Prestamo` (`importeCent`, `recargoCent`, `bonoAplicado`, `sinCobro`; ver sección 0 y línea 3.1 de tasks.md). Corrección: ampliar el objeto esperado con los valores de un préstamo EN_CURSO recién creado.
- No tocar `[HU-302] CA10` (queda en rojo hasta que cambie la spec).
- Criterio: los 7 tests de los puntos 1 y 2 pasan a verde contra el código actual, sin tocar `apps/*/src/**`.
