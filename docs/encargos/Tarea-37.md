- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-302.md → CA9, CA10, CA11 · docs/historias/HU-303.md → CA5
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (líneas 3.0, 3.1 y 3.7 de tasks.md, design.md decisión 3, specs/tarifas/spec.md)
- Tarea: corrección de tests por el cambio de spec (bono fijado al desbloquear); sin tarea propia en tasks.md
- Alcance: api · `POST /api/prestamos/:id/devolver` y desbloqueo
- Fichero de tests: tests/tarifas.test.ts (modificar solo helper y `it` indicados)
- Nombres: se conservan los títulos existentes; no se añaden ni se borran tests.

## Corrección de tests (a ejecutar por disenador-tests)
La spec cambió: el bono se fija en `prestamos.bono_aplicado` al desbloquear (`crearPrestamo`) y `finalizarPrestamo` lo lee; el bono contratado después no cuenta. Esto se implementa en paralelo (Tarea-36).
1. Helper `viajeDirecto` (inserta EN_CURSO a mano con `bono_aplicado = NULL`): debe fijar `bono_aplicado` con el bono vigente en el `inicio` del caso (parámetro), para `[HU-302] CA9`, los 4 `[HU-302] CA11` y `[HU-303] CA5`, manteniendo lo que afirman.
2. `[HU-302] CA10`: debe preparar el viaje vía desbloqueo real (`POST /api/vehiculos/:id/desbloquear`, en horario 07:00-22:00) sin bono, contratar el bono con `desde` = hoy, devolver y esperar `bonoAplicado = null`. También verificar que un EN_CURSO consultado antes de devolver expone `bonoAplicado` fijado (valor o null) si la spec lo cubre.
3. Cualquier otro test de tarifas que dependa del cálculo del bono al devolver debe seguir la spec nueva.
- Criterio: tras integrar Tarea-36, todo `tarifas.test.ts` en verde. Sin tocar `apps/*/src/**`.
