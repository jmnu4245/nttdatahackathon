# Tarea-23 · mapa de tests
Encargo: docs/encargos/Tarea-23.md · Ficheros: apps/web/tests/mensajes-error.test.ts, apps/web/tests/acciones-vehiculo.test.tsx, apps/web/tests/prestamo-en-curso.test.tsx (helper: apps/web/tests/helpers/fetchStub.ts)

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-207 CA4 | [HU-207] CA4 Mensajes de error en castellano: <code> (x6) + 4 bordes | tasks.md 4.1 · `mensajeError` |
| HU-208 CA4 | [HU-208] CA4 Mensajes de error: <code> (x3) | tasks.md 4.1 · `mensajeError` |
| HU-207 CA1 | [HU-207] CA1 Vehículo disponible | tasks.md 4.2 · botones habilitados |
| HU-207 CA2 | [HU-207] CA2 Reserva correcta (+ borde horario de verano) | 4.2 · POST reservar, expiración Europe/Madrid, `onCambio` |
| HU-207 CA3 | [HU-207] CA3 Desbloqueo correcto | 4.2 · código BC-XXXX |
| HU-207 CA4 | [HU-207] CA4 Mensajes de error en castellano: <accion> con <code> (x6) + [borde] sin code | 4.2 · `mensajeError(code)` mostrado |
| HU-207 CA5 | [HU-207] CA5 Patinete con batería baja (+ borde) | 4.2 · aviso `bateriaBaja`, deshabilitado |
| HU-207 CA6 | [HU-207] CA6 Vehículo averiado o en uso (x2) | 4.2 · `!reservable` deshabilitado |
| HU-207 CA7 | [HU-207] CA7 Reserva propia (+ borde) | 4.2 · Desbloquear habilitado con reserva local |
| HU-207 CA8 | [HU-207] CA8 Accesibilidad | 4.2 · nombre accesible |
| HU-207 CA9 | [HU-207] CA9 Usuario demo seleccionado | `X-User-Id` = u1 por defecto |
| HU-208 CA1 | [HU-208] CA1 Préstamo en curso (+ borde X-User-Id) | 4.3 · código, vehículo, origen (nombre ETSINF o id ST-01), cronómetro |
| HU-208 CA2 | [HU-208] CA2 Selector de estación | 4.3 · label + select + Devolver |
| HU-208 CA3 | [HU-208] CA3 Devolución correcta | 4.3 · POST devolver `{estacionId}`, minutos, panel oculto |
| HU-208 CA5 | [HU-208] CA5 Sin préstamo | 4.3 · `null` -> sin panel |
| HU-208 CA6 | [HU-208] CA6 Estaciones llenas o inactivas (+ borde envío) | 4.3 · "llena" sin deshabilitar |
| HU-208 CA7 | [HU-208] CA7 Aviso de exceso (+ 3 bordes: 4 h, 4 h 1 s, `excedido`) | R12 · > 4 h |
| HU-208 CA8 | [HU-208] CA8 Accesibilidad | 4.3 · label del selector |

## Huecos de la spec
- Formato del cronómetro no fijado: se acepta `12 min`, `00:12:00` o `12:00`.
- Cómo se marca una estación inactiva en el selector (GET /api/estaciones no devuelve inactivas ni `activa`): `it.todo`.
- Clave de `localStorage` del selector de usuario no fijada: CA9 solo comprueba el valor por defecto u1 (+ `it.todo`).
- CA8: "contraste" y "responsive" no son verificables en jsdom; solo nombres accesibles y label.
- Los tests montan `PrestamoEnCurso`/`AccionesVehiculo` sin proveedor; si el contexto de usuario exige uno, ver el informe.
