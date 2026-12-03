- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-302.md → CA10 · docs/historias/HU-301.md (tarifa estándar de bici)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (línea 1.2 y sección 0 de tasks.md, specs/tarifas/spec.md)
- Tarea: corrección de tests (sin tarea en tasks.md)
- Alcance: api · `POST /api/prestamos/:id/devolver`
- Fichero de tests: tests/tarifas.test.ts (modificar solo `it("[HU-302] CA10 ...")`)
- Nombres: se conserva el título.

## Corrección de tests (a ejecutar por disenador-tests)
En `[HU-302] CA10` la aserción `importeCent` es `150` pero el viaje (B-001, bici, 09:00→10:30 = 90 min, sin bono fijado) cuesta según la tarifa estándar de bici (30 min gratis, 50 c por tramo de 15 min o fracción: tarifaBase en tasks.md 1.2) 200 c. La spec de HU-302 CA10 solo exige `bonoAplicado = null`. Corrección: calcular el importe esperado desde la tarifa estándar de bici para esa duración (200) o quitar la aserción de importe; mantener `bonoAplicado` null y la comprobación de `bono_aplicado` NULL tras desbloquear. No tocar otros tests ni `apps/*/src/**`.
- Criterio: con el código actual `tarifas.test.ts` pasa entero.
