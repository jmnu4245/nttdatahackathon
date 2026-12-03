- Épica: docs/epicas/E1.md
- Historia: docs/historias/HU-001.md → CA7 · docs/historias/HU-300.md → CA1-CA6 (datos que sí carga la semilla de E3)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (decisión en `docs/decisiones.md` §6 E3, «Test de semilla de E1 y datos de E3»)
- Tarea: corrección de tests (sin tarea en tasks.md): acotar el test existente `[HU-001] CA7 [borde] no se cargan bonos ni préstamos`
- Alcance: api · semilla `seedDatabase`
- Fichero de tests: tests/seed.test.ts (ya existe; modificar solo ese `it`)
- Nombres: se conserva `it("[HU-001] CA7 [borde] ...")`; puedes ajustar el título tras `[borde]` para reflejar el nuevo alcance

## Corrección de tests
- Hoy el test exige que las tablas `bonos` y `prestamos` estén vacías tras `seedDatabase`. Desde E3, `seedDatabase` también carga los datos de HU-300: bonos de u2 (PLUS) y u3 (BASICO) y dos préstamos FINALIZADO de u3 (ids `seed-prestamo-u3-1` y `seed-prestamo-u3-2`).
- Cambio pedido: el test debe comprobar que la semilla no carga nada de bonos ni préstamos fuera de lo que define HU-300: (a) todo bono pertenece a u2 o u3 (`usuario_id IN ('u2','u3')`), (b) todo préstamo pertenece a u3 y es de los dos de HU-300 (ids `seed-prestamo-u3-1`, `seed-prestamo-u3-2`), y (c) u1, u4 y u5 no tienen bonos ni préstamos. Mantén la tolerancia actual si la tabla no existe. No toques el resto del fichero ni otros tests.
- No puedes leer `apps/*/src/**`: no hace falta; usa solo `db` y SQL sobre la BD en memoria como el resto del fichero.
- Debe quedar en verde con el código actual y seguir fallando si la semilla cargara bonos o préstamos de otros usuarios.

## Para el implementador (el diseñador de tests no usa esta sección)
- No aplica: esta tarea es solo de tests; no se lanza `implementador`.
