# Tarea-52 · mapa de tests
Encargo: docs/encargos/Tarea-52.md · Fichero: apps/api/tests/incidencias-devolucion.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-404 CA2 | [HU-404] CA2 Devolución tras la grave del titular | design.md dec. 8 y 9 · importe 0, vehículo AVERIADO en destino |
| HU-404 CA3 | [HU-404] CA3 Sin cobro aunque el viaje exceda el tiempo incluido | dec. 8 · sin_cobro |
| HU-404 CA3 | [HU-404] CA3 [borde] más de 4 h tampoco genera recargo ni exceso | dec. 8 · excedido=false, recargo 0 |
| HU-404 CA4 | [HU-404] CA4 Leve del titular sí se cobra | dec. 9 · leve cobra (E3) y DISPONIBLE |
| HU-404 CA5 | [HU-404] CA5 Grave de otro usuario sobre un vehículo en uso | dec. 7 y 9 · cobra y AVERIADO |
| HU-404 CA7 | [HU-404] CA7 El no cobro no consume bono ni cuenta como exceso | dec. 8 · excedido=0, bono intacto |
| HU-404 CA7 | [HU-404] CA7 [borde] el mantenimiento no marca excedido un viaje sin cobro | dec. 8 · marcarExcedidos ignora sin_cobro |
| HU-404 CA8 | [HU-404] CA8 Devolución con estación completa | 409 ESTACION_LLENA |
| HU-404 CA8 | [HU-404] CA8 Devolución con estación inactiva | 409 ESTACION_NO_OPERATIVA |
| HU-407 CA12 | [HU-407] CA12 Vehículo que no está AVERIADO no se modifica | dec. 9 · grave EN_REPARACION evaluada al devolver |
| HU-407 CA12 | [HU-407] CA12 [borde] grave resuelta antes de devolver | dec. 9 · DISPONIBLE |
| HU-407 CA12 | [HU-407] CA12 [borde] solo una leve pendiente | dec. 9 · DISPONIBLE |

## Huecos de la spec
- CA12 "u4 la resuelve" usa PATCH (tarea 5.2, no implementada): el test cambia el estado por BD para no depender de 5.x.
- CA8: decisiones.md lista 404 para estación inactiva, pero HU-404 CA8 y el brief piden 409 ESTACION_NO_OPERATIVA; se sigue la historia.
- CA7: la forma de `cuenta.bono` se asume `null` sin bono (decisiones E3).
