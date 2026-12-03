Veredicto actual: APTO

# QA · e2-reservas-prestamos (HU-200..HU-208)

## Tareas
| Tarea | Modelo que la resolvió | Intentos |
|---|---|---|
| Tarea-18 (1.1-1.4 esquema y dominio) | haiku | 1 |
| Tarea-19 (2.1-2.2) | — | SPEC-DESVIADA: firmas no fijadas; spec corregida y nuevo P2 (`4d6ba36`) |
| Tarea-20 (1.5, 2.1-2.3 repositorio) | haiku | 1 |
| Tarea-21 (3.1-3.7 API) | haiku | 2 (corrección Tarea-22) · tests de batería corregidos por el diseñador |
| Tarea-23 (4.1-4.4 frontend) | haiku | 2 (corrección Tarea-24) · test HU-208 CA1 corregido por el diseñador |

## Vuelta 1 — APTO

Origen del fallo: —

Resumen del informe del revisor (verbatim en lo esencial):

- **npm test:** api 18 ficheros, 392 tests y 9 todo; web 8 ficheros, 98 tests y 2 todo. Sin fallos.
- **npm run build:** OK (api y web con `tsc -p`, web con `vite build`).
- **npm audit:** 0 vulnerabilidades.
- **Cobertura criterio → test:** HU-200 CA1-CA21 (`reservas.test.ts`), HU-201 CA1-CA22 (`desbloqueo.test.ts`), HU-202 CA1-CA6 (`precedencia.test.ts`), HU-203 CA1-CA10 (`mantenimiento.test.ts`, `repo/prestamos.test.ts`), HU-204 CA1-CA19 (`devolucion.test.ts`), HU-205 CA1-CA8 (`bateria.test.ts`), HU-206 CA1-CA11 (`excedidos.test.ts`), HU-207 CA1-CA9 (`acciones-vehiculo.test.tsx`, `mensajes-error.test.ts`), HU-208 CA1-CA8 (`prestamo-en-curso.test.tsx`).
- **HU-205 CA5/CA8:** no son tautológicos (se desbloquea con batería suficiente y se baja a 5 % antes de devolver).
- **domain/ sin reloj del sistema:** ✅ (HU-103 CA5).

### Hallazgos (ninguno bloquea)
1. `prestamo-en-curso.test.tsx`: HU-208 CA1 acepta `/ETSINF|ST-01/` y CA3 usa `toContain("42")`; aserciones laxas. Origen: test, severidad baja.
2. Huecos de spec declarados por el diseñador: HU-208 CA6 «inactiva» (la API no expone `activa` en `GET /api/estaciones`; hay `it.todo`) y HU-207 CA9 (solo se comprueba `u1` por defecto; `it.todo`). Origen: spec, para decisión humana.
3. `POST /api/mantenimiento/ejecutar` no exige usuario (observación; no contrastado contra `specs/`).
4. `package-lock.json` modificado por `npm install` del coordinador (deps ya declaradas, sin dependencias nuevas).

### Limitaciones de la revisión
Sin Grep: la cobertura de HU-201..HU-204 y HU-207 se apoya en los mapas `Tarea-N.tests.md`, no en la lectura directa de cada `it`.

### Seguridad
- Validación de entrada: `POST /api/prestamos/:id/devolver` valida con zod (422 `PARAMETRO_INVALIDO`); el resto usa parámetros de ruta y `X-User-Id` vía `requireUser`.
- Sin secretos ni dependencias nuevas; sin IA en el producto.
- El implementador no tocó tests y el diseñador no tocó `src/`: ✅.
