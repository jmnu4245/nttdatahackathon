- Épica: docs/epicas/E3.md
- Historia: docs/historias/HU-302.md → CA9, CA10, CA11 (bono fijado al desbloquear)
- Change: openspec/changes/e3-tarifas-bonos-penalizaciones/ (contrato en las líneas 3.0 y 3.1 de tasks.md, design.md decisión 3 y specs/tarifas/spec.md)
- Tarea: 3.0 y 3.1 de tasks.md
- Alcance: api · desbloqueo (`crearPrestamo`) y `POST /api/prestamos/:id/devolver`
- Fichero de tests: tests/tarifas.test.ts
- Nombres: it("[HU-302] CAn ...") ya existentes; los ajusta la Tarea-37 en paralelo

## Para el implementador (el diseñador de tests no usa esta sección)
- Unidad: e3-tarifas-bonos-penalizaciones · Vuelta: 0/2 (implementación) · Intento: 1 (haiku)
- Objetivo único: (3.0) `crearPrestamo` en `apps/api/src/repo/prestamos.ts` guarda `bono_aplicado` = `bonoVigente(bonosDeUsuario(db, usuarioId), now)?.tipo ?? null` al insertar y devuelve el `Prestamo` con `bonoAplicado`; (3.1) `finalizarPrestamo` lee `prestamo.bono_aplicado` en vez de calcular `bonoVigente`, y su `UPDATE` ya no escribe `bono_aplicado`. Fuera de alcance: rutas, `marcarExcedidos`, semilla, dominio, tests.
- Lee: `CLAUDE.md`, `docs/decisiones.md`, `.claude/skills/test-conventions/SKILL.md`, las líneas 3.0 y 3.1 y la sección 0 de `openspec/changes/e3-tarifas-bonos-penalizaciones/tasks.md`, `specs/` y `design.md` del change; `apps/api/src/repo/prestamos.ts`, `apps/api/src/repo/bonos.ts`, `apps/api/src/domain/tarifas.ts`.
- Tests: el diseñador los ajusta en paralelo. Puedes EJECUTAR `apps/api/tests/tarifas.test.ts`; nunca lo leas (ni otros tests ni `Tarea-37.tests.md`). Es esperable que CA9/CA11 fallen hasta integrar la Tarea-37; la suite restante debe seguir en verde.
- Ficheros permitidos, solo estos: `apps/api/src/repo/prestamos.ts` · en `tasks.md`, solo marcar `[x]` las casillas 3.0 y 3.1.
- Restricciones: NO tocar tests, `docs/`, `.claude/`, `package.json` ni config. NO dependencias. NO IA ni secretos. NO ficheros no listados. Reloj inyectable (`now: Date`). Sin códigos de error nuevos; orden de errores de E2 intacto.
- Si la spec es contradictoria o ambigua: `SPEC-DESVIADA: <motivo>`. Otra duda: `BLOQUEADO: <motivo>`.
- Criterio de aceptación: 3.0 y 3.1 cumplen la spec. Comprobación rápida: `npx vitest run --root apps/api` · `npx tsc --noEmit -p apps/api/tsconfig.json`.
- Al terminar responde solo con: rutas modificadas y resultado (≤5 líneas).
