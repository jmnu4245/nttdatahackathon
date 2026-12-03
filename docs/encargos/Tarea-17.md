- Épica: docs/epicas/E1.md
- Historia: docs/historias/HU-005.md → criterio CA15 · docs/historias/HU-007.md → criterios CA1 (solo el caso [borde]), CA4
- Change: openspec/changes/e1-estaciones-flota/ (contrato en design.md y specs/ui-catalogo/; tasks.md 4.4 fija la opción sin filtro)
- Tarea: 4.6 de tasks.md (corrección de tests ya integrados de las Tareas 15 y 16)
- Alcance: web · corrección de tres tests existentes, sin tocar código de `src/`
- Fichero de tests: tests/filtros-vehiculos.test.tsx y tests/usuarios.test.tsx (modifica solo los tres `it` indicados; el resto de los ficheros y de tests no se toca)
- Nombres: los mismos `it` ya existentes, sin renombrarlos: `[HU-005] CA15 Interfaz de filtros`, `[HU-007] CA1 [borde] visible también en una ruta de ficha`, `[HU-007] CA4 Cambio de usuario`.

## Corrección de tests (vuelta 1)
Origen: integración de la Tarea-16 (`docs/encargos/Tarea-16.md`); `npx vitest run --root apps/web` da 48 de 51 en verde y estos 3 en rojo:
1. `[HU-005] CA15 Interfaz de filtros` (`tests/filtros-vehiculos.test.tsx`): el test espera que, quitando las opciones sin texto, el desplegable Estación tenga exactamente las 8 estaciones. La spec ya está corregida (P2 `baf822c`, línea 4.4 de `tasks.md`): la opción sin filtro tiene `value=""` y texto `Todas` en Estación y `Todos` en Tipo. Ajusta el test a ese texto: la primera opción es `Todas` con `value=""` y las 8 siguientes son las estaciones activas, en el orden de `design.md`; comprueba también que Tipo ofrece `Todos`, `Bici` y `Patinete`.
2. `[HU-007] CA1 [borde] visible también en una ruta de ficha` y `[HU-007] CA4 Cambio de usuario` (`tests/usuarios.test.tsx`): el `stubFetch` responde `[]` a cualquier ruta que no sea `/api/usuarios`. En `/estaciones/ST-01` la página real (4.5) recibe `[]` como si fuera una ficha de estación y falla al hacer `.map` de `vehiculos`, lo que desmonta toda la aplicación, cabecera incluida (`TypeError: Cannot read properties of undefined (reading 'map')`). Origen: el stub no es realista; ningún endpoint de la API devuelve `[]` para `GET /api/estaciones/:id`. Haz que el stub de ese fichero responda a `GET /api/estaciones/:id` con una ficha válida (`EstacionDetalle` según `design.md` y `specs/estaciones/`) y a `GET /api/estaciones` con una lista válida de `Estacion`, y a `GET /api/vehiculos` con `[]`. No cambies el contrato de los criterios ni las comprobaciones de CA1..CA10.
Cita la sección "Corrección de tests" en tu informe final y no amplíes el alcance. Deja `docs/encargos/Tarea-17.tests.md` con el mapa de los tres tests corregidos.
