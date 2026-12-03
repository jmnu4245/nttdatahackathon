- Épica: docs/epicas/E0.md
- Historia: docs/historias/HU-103.md → CA5
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (decisión en `docs/decisiones.md` §6 E3, «Guarda de reloj en `domain/`»; el test pertenece a E0)
- Tarea: corrección de tests (sin tarea en tasks.md): ajustar el test existente `[HU-103] CA5 [borde] ningún .ts de domain/ lee el reloj del sistema`
- Alcance: api · test de guarda sobre `apps/api/src/domain/**`
- Fichero de tests: tests/reloj.test.ts (ya existe; modificar solo ese `it`)
- Nombres: se conserva `it("[HU-103] CA5 [borde] ningún .ts de domain/ lee el reloj del sistema")`

## Corrección de tests
- Hoy el test marca como infractor cualquier fichero de `domain/` que contenga la subcadena `new Date(` o `Date.now(`. Eso rechaza construcciones legítimas con argumento (`new Date(ms)`, `new Date(Date.UTC(...))`), que no leen el reloj del sistema, y también comentarios que mencionan `new Date()`. La historia HU-103 CA5 solo exige que el dominio no lea el reloj del sistema directamente.
- Cambio pedido: el test debe quitar los comentarios (`/* ... */` y `// ...`) de cada fichero antes de analizarlo y marcar como infractor solo (a) `new Date()` sin argumento (admite espacios: `new Date\(\s*\)`) y (b) `Date.now(`. Cualquier `new Date(<argumento>)` es válido. Mantén intacto el resto del fichero y el resto de tests; añade un comentario breve en el test que remita a `docs/decisiones.md` (§6 E3).
- No puedes leer `apps/*/src/**`: no hace falta; el test sigue recorriendo `src/domain/` con `readdirSync`/`readFileSync` como ahora.
- Debe quedar en verde con el código actual (tras el cambio no hay infractores) y seguir fallando si un fichero de domain/ usa `new Date()` o `Date.now()` en código.

## Para el implementador (el diseñador de tests no usa esta sección)
- No aplica: esta tarea es solo de tests; no se lanza `implementador`.
