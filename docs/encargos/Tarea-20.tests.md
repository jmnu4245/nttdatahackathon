# Tarea-20 · mapa de tests
Encargo: docs/encargos/Tarea-20.md · Fichero: apps/api/tests/repo/prestamos.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-203 CA8 | [HU-203] CA8 caducarReservas devuelve el conteo y es idempotente con el mismo reloj | tasks.md 2.1 `caducarReservas` (conteo, 2ª ejecución 0) |
| HU-203 CA9 | [HU-203] CA9 caducarReservas solo caduca las vencidas entre varias | tasks.md 2.1 `caducarReservas` |
| HU-203 CA9 | [HU-203] CA9 [borde] instante exacto / 1 ms después / CONSUMIDA / sin reservas | design.md 11 (`now > expiraEn`), `Date.parse(expiraEn) < now` |
| HU-206 CA8 | [HU-206] CA8 marcarExcedidos devuelve el conteo y es idempotente | tasks.md 2.1 `marcarExcedidos` |
| HU-206 CA8 | [HU-206] CA8 [borde] 240 min exactos / 4 h 1 s / solo nuevos / FINALIZADOS | design.md 9 (> 4 h estricto) |
| HU-201 CA14 | [HU-201] CA14 Usuario bloqueado ... | tasks.md 2.2 `estaBloqueado` (`bloqueado_hasta > now`) |
| HU-201 CA14 | [HU-201] CA14 [borde] igual a now / ±1 ms / NULL o inexistente / otro usuario | tasks.md 2.2 |
| sin criterio | [HU-201] cargarVehiculo, reservaActivaDeUsuario, reservaDeVehiculo, prestamoEnCursoDeUsuario/PorId | tasks.md 2.1 lecturas y mapeo |
| sin criterio | [HU-201] crearReserva (+ [borde] no DISPONIBLE: VEHICULO_NO_DISPONIBLE) | tasks.md 2.1 `crearReserva` |
| sin criterio | [HU-201] crearPrestamo (+ bordes VEHICULO_NO_ENCONTRADO, ERROR_INTERNO por colisión) | tasks.md 2.1 `crearPrestamo` |
| sin criterio | [HU-206] finalizarPrestamo (minutos, excedido, bordes 240 min / 4 h 1 s / excedido previo) | tasks.md 2.1 `finalizarPrestamo` |
| sin criterio | [HU-205] finalizarPrestamo batería (floor(min/3), tope 0, redondeo, bici null) | design.md 10 |
| sin criterio | [HU-204] finalizarPrestamo errores, estacionParaDevolucion | PRESTAMO_NO_ENCONTRADO, PRESTAMO_YA_FINALIZADO, docksLibres |

## Huecos de la spec
- Colisión de código: el test usa `rnd = () => 0` constante (supone que genera siempre el mismo código); no se asume el número de llamadas a `rnd` por código.
- Los tests insertan estaciones/vehículos/usuarios con las columnas de E0/E1 (`estaciones(id,nombre,capacidad,activa)`, `vehiculos(id,tipo,estacion_id,estado,bateria)`).
