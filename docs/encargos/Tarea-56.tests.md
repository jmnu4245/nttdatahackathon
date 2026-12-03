# Tarea-56 · mapa de tests
Encargo: docs/encargos/Tarea-56.md · Fichero: apps/api/tests/incidencias-resolver.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-407 CA1 | [HU-407] CA1 Resolver la última grave rehabilita el vehículo | design.md decisión 10 |
| HU-407 CA1 | [HU-407] CA1 [borde] EN_REPARACION no rehabilita ni recarga | decisión 10 |
| HU-407 CA1 | [HU-407] CA1 [borde] una transición inválida no rehabilita el vehículo | decisión 11 · 409 TRANSICION_INVALIDA |
| HU-407 CA2 | [HU-407] CA2 Con otra grave sin resolver sigue averiado | decisión 10 |
| HU-407 CA3 | [HU-407] CA3 Una grave en EN_REPARACION cuenta como sin resolver | decisión 10 |
| HU-407 CA3 | [HU-407] CA3 [borde] una grave ABIERTA de otro usuario también cuenta como sin resolver | HU-407 notas |
| HU-407 CA4 | [HU-407] CA4 Resolver leve con grave pendiente | decisión 10 |
| HU-407 CA5 | [HU-407] CA5 Resolver leve en vehículo disponible | decisión 10 |
| HU-407 CA6 | [HU-407] CA6 Leve pendiente no impide rehabilitar | decisión 10 |
| HU-407 CA7 | [HU-407] CA7 Batería a 100 % al resolver BATERIA | decisión 10 |
| HU-407 CA7 | [HU-407] CA7 [borde] (averiado con otra grave; batería ya 100) | decisión 10 |
| HU-407 CA8 | [HU-407] CA8 Batería no cambia antes de resolver | decisión 10 |
| HU-407 CA9 | [HU-407] CA9 Resolver otro tipo no toca la batería | decisión 10 |
| HU-407 CA10 | [HU-407] CA10 Patinete averiado por grave con batería baja | decisión 10 |
| HU-407 CA11 | [HU-407] CA11 Vehículo rehabilitado vuelve a ser reservable (+ borde reservar) | decisión 14 · `soloDisponibles=true` |
| HU-407 CA12 | [HU-407] CA12 Vehículo que no está AVERIADO no se modifica (+ 2 bordes) | decisiones 9 y 10 |
| HU-406 CA9 | [HU-406] CA9 Tomar una leve no cambia el vehículo | tasks 5.3 |

## Huecos de la spec
- HU-407 CA11 habla de `GET /api/vehiculos?estado=DISPONIBLE`; no existe, se usa `soloDisponibles=true` (design.md decisión 14).
