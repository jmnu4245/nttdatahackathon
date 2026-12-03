- Épica: docs/epicas/E2.md
- Historia: docs/historias/HU-208.md → criterios CA1-CA8 · docs/historias/HU-002.md (E1, CA10 borde: «Reintentar» repite `GET /api/estaciones` y muestra el listado)
- Change: openspec/changes/e2-reservas-prestamos/ (contrato en la línea 4.3 de tasks.md)
- Tarea: corrección de 4.3 tras integrar los tests de la 4.4
- Alcance: web · panel `PrestamoEnCurso` en la cabecera
- Fichero de tests: tests/estaciones-page.test.tsx y tests/prestamo-en-curso.test.tsx (ya existen; no se modifican)
- Nombres: n/a (los tests ya existen)

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e2-reservas-prestamos · Vuelta: 0/2 (corrección tras tests) · Intento: 2 (haiku) de la Tarea-23
- Objetivo único: `PrestamoEnCurso` (montado en `Header.tsx`, presente en todas las páginas) hoy pide `GET /api/estaciones` siempre, además de `GET /api/prestamos/en-curso`. Eso consume la primera respuesta fallida de `/api/estaciones` del test E1 `[HU-002] CA10 [borde] Reintentar repite la petición y muestra el listado` (el listado se carga con la segunda llamada y el botón «Reintentar» nunca aparece). Corrige `apps/web/src/components/PrestamoEnCurso.tsx` para que solo pida `GET /api/estaciones` cuando ya hay un préstamo en curso (`prestamo !== null`); sin préstamo el componente devuelve `null` y no hace ninguna otra petición. Cumple igualmente 4.3 de `tasks.md` (el selector de estaciones solo existe con préstamo). Fuera de alcance: cualquier otra cosa. Un fallo de HU-208 CA1 que espera el id `ST-01` en el panel es un defecto del test y lo corrige el diseñador: no lo toques.
- Salida de los tests fallidos (solo salida, nunca los ficheros): `estaciones-page.test.tsx` CA10 borde: `Unable to find role="button" and name "Reintentar"`.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, la línea 4.3 de `openspec/changes/e2-reservas-prestamos/tasks.md`, `openspec/changes/e2-reservas-prestamos/specs/ui-prestamos/` y `design.md`; el estado actual en `apps/web/src/components/PrestamoEnCurso.tsx` y `apps/web/src/components/Header.tsx`.
- Tests: puedes EJECUTARLOS (`npx vitest run --root apps/web`); nunca los leas (ni esos ni otros tests ni `Tarea-23.tests.md`).
- Ficheros permitidos (crear/editar), solo estos: `apps/web/src/components/PrestamoEnCurso.tsx` · `tasks.md` no se toca.
- Restricciones: NO tocar tests (`test/`, `tests/`, `*.test.*`, `*.spec.*`), `docs/`, `.claude/`, `package.json` ni config. NO añadir dependencias. NO introducir IA ni secretos. NO crear ficheros no listados.
- Si la spec es contradictoria o ambigua: responde `SPEC-DESVIADA: <motivo>` y para. Ante cualquier otra duda: `BLOQUEADO: <motivo>`. No supongas.
- Criterio de aceptación: `[HU-002] CA10 [borde]` pasa y el resto de HU-208 sigue en verde. Comprobación rápida: `npx vitest run --root apps/web` · `npx tsc --noEmit -p apps/web/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado de la comprobación (≤5 líneas).
