Veredicto actual: APTO

# QA · e4-incidencias-mantenimiento-panel (HU-400..HU-410)

## Tareas
| Tarea | Modelo que la resolvió | Intentos |
|---|---|---|
| 1.1 esquema `incidencias` | haiku | 1 |
| 1.2 semilla INC-001 (+1.3 tests) | haiku | 1 |
| 2.1 dominio: gravedad y validaciones (+2.4 tests) | haiku | 1 |
| 2.2 dominio: duplicados, límite diario y transiciones | haiku | 1 |
| 2.3 dominio: cola, disponibilidad y ventana 7 días | haiku | 1 |
| 3.1 repo de incidencias | haiku | 1 |
| 3.2 repo del panel | haiku | 1 |
| 4.1 `POST /api/vehiculos/:id/incidencias` | haiku | 2 (descripción ausente → `DESCRIPCION_INVALIDA`) |
| 4.2 efecto GRAVE | haiku | 1 |
| 4.3 `finalizarPrestamo` deja AVERIADO | haiku | 1 |
| 4.4 tests de acceso (solo tests) | n/a (diseñador) | 1 |
| 5.1 `GET /api/incidencias` | haiku | 1 |
| 5.2 `PATCH /api/incidencias/:id` | haiku | 1 |
| 5.3 efectos al resolver | haiku | 1 |
| 6.1 `GET /api/panel` (+5.4, 6.2) | haiku | 1 |
| 7.1 `FormularioIncidencia` | haiku | 1 |
| 7.2 botón «Reportar incidencia» | haiku | 1 |
| 7.3 `PanelPage` (+7.4 tests) | haiku | 2 (texto «Acceso no autorizado») |

## Vuelta 1 — APTO

Veredicto: APTO · Origen del fallo: —

Limitación del entorno (revisor): el hook de Bash bloquea `grep` y metacaracteres de shell, por lo que no pudo contrastar los nombres de test con los ficheros. El coordinador lo comprobó aparte: los 119 criterios CA de HU-400..HU-410 aparecen con el prefijo `[HU-XXX] CAn ` en `apps/api/tests` o `apps/web/tests` (0 faltan).

### Criterio → test
| Criterio | Test (fichero · nombre) | Resultado |
|---|---|---|
| HU-400 CA1–CA4 | incidencias-seed.test.ts | ✅ |
| HU-401 CA1–CA14 | incidencias.test.ts y domain/incidencias-validacion.test.ts | ✅ |
| HU-402 CA1–CA13 | domain/incidencias-reglas.test.ts e incidencias.test.ts | ✅ |
| HU-403 CA1–CA4, CA8, CA9 | incidencias-efecto.test.ts | ✅ |
| HU-403 CA5–CA7 | incidencias-acceso.test.ts | ✅ |
| HU-404 CA1, CA5, CA6 | incidencias-efecto.test.ts | ✅ |
| HU-404 CA2–CA5, CA7, CA8 | incidencias-devolucion.test.ts | ✅ |
| HU-405 CA1–CA11 | incidencias-cola.test.ts (+ domain/incidencias-panel.test.ts CA4–CA6) | ✅ |
| HU-406 CA1–CA8, CA10 | incidencias-estado.test.ts | ✅ |
| HU-406 CA9 | incidencias-resolver.test.ts | ✅ |
| HU-407 CA1–CA12 | incidencias-resolver.test.ts (+ incidencias-devolucion.test.ts, segunda mitad del CA12) | ✅ |
| HU-408 CA1–CA17 | panel.test.ts (+ domain/incidencias-panel.test.ts) | ✅ |
| HU-409 CA1–CA7 | web/tests/FormularioIncidencia.test.tsx | ✅ (CA7 aproximado en jsdom) |
| HU-409 CA8 | web/tests/reportar-incidencia-acceso.test.tsx | ✅ |
| HU-410 CA1–CA9 | web/tests/PanelPage.test.tsx | ✅ (CA9 aproximado en jsdom) |

### Ejecución
- `npm test`: api 38 ficheros, 788 passed y 10 todo; web 13 ficheros, 156 passed y 2 todo. Sin fallos.
- `npm run build`: api y web correctos (`tsc -p` en ambos y `vite build`).
- `npx tsc --noEmit` en la raíz: sale con ayuda de tsc y código 1 porque no hay `tsconfig.json` en la raíz (no es un fallo de tipos; el control de tipos lo cubre `npm run build`).
- `npm audit`: 0 vulnerabilidades.

### Hallazgos
Sin hallazgos bloqueantes. Observaciones:
1. Estación inactiva al devolver: `docs/decisiones.md` dice 404 y la historia HU-404 CA8 y `design.md` decisión 9 dicen 409 `ESTACION_NO_OPERATIVA`. Es código de E2, el diff no lo toca y los tests siguen la historia. Reconciliar `decisiones.md` aparte (observación para una persona).
2. HU-403 CA7 y HU-407 CA11 citan `?estado=DISPONIBLE`; el filtro real es `soloDisponibles=true` (`design.md` decisión 14, cubierto por la P2 6cf9e57). Redacción de las historias desfasada (nota documental).
3. `[HU-407] CA12` aparece en dos ficheros: `incidencias-devolucion.test.ts` cubre la segunda mitad (graves sin resolver al devolver) e `incidencias-resolver.test.ts` la primera (vehículo no AVERIADO no se modifica). Entre ambos cubren el escenario completo.
4. HU-401 CA14 (estación inactiva) quedó como `it.todo` por un hueco de columna en la spec; el caso de vehículo AVERIADO sí está probado. Hueco menor de trazabilidad sin impacto funcional.
5. Revisión del diff contra la spec: orden de precedencia (usuario, 404 vehículo, 422 tipo, R1–R4), PATCH 403→404→422→409, códigos y formas de respuesta como en `design.md` (decisiones 3 y 10–13) con `{ code, message }`; reloj inyectado (`req.app.locals.clock.now()`, sin `new Date()`); importes en céntimos; `createApp` sin `listen`; `finalizarPrestamo` deja AVERIADO si hay grave sin resolver.

### Seguridad
- Validación de entradas ✅: zod vía `parse` en POST, PATCH y query de la cola; descripción con `validarDescripcion` (trim, 5–200, solo string); `GET /api/panel` sin entrada y con rol GESTOR; cola y PATCH con rol OPERARIO.
- Secretos ✅: ninguno en el diff; sin IA en el producto.
- Dependencias ✅: `package.json` y lockfile sin cambios; `npm audit` 0 vulnerabilidades.
- El implementador no tocó tests ✅ (los commits `feat`/`fix`/`tarea N` solo tocan `src/`, briefs y `tasks.md`).
- El diseñador no tocó `src/` ✅ (los commits `[HU-XXX] tests: Tarea-N` de la 44 a la 60 solo tocan `apps/<ws>/tests/**` y `docs/encargos/Tarea-N.tests.md`; ningún test se modificó después).
