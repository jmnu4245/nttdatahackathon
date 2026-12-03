# Tarea-46 · mapa de tests
Encargo: docs/encargos/Tarea-46.md · Fichero: apps/api/tests/domain/incidencias-reglas.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-402 CA1 | [HU-402] CA1 Duplicada sin resolver | tasks 2.2 · `esDuplicada` ABIERTA |
| HU-402 CA2 | [HU-402] CA2 Duplicada con la anterior en reparación | `esDuplicada` EN_REPARACION |
| HU-402 CA3 | [HU-402] CA3 Misma incidencia ya resuelta | `esDuplicada` RESUELTA -> false |
| HU-402 CA4 | [HU-402] CA4 Mismo vehículo, tipo distinto | `esDuplicada` tipo distinto |
| HU-402 CA5 | [HU-402] CA5 Mismo tipo, otro vehículo | `esDuplicada([])` (filtro en repo) |
| HU-402 CA6 | [HU-402] CA6 Mismo tipo y vehículo, otro usuario | `esDuplicada([])` (filtro en repo) |
| HU-402 CA7 | [HU-402] CA7 Duplicada respecto de la incidencia semilla; CA7 [borde] mezcla | `esDuplicada` |
| HU-402 CA8 | [HU-402] CA8 Límite de 5...; CA8 [borde] 0 y 6 | `superaLimiteDiario` (>= 5) |
| HU-402 CA9 | [HU-402] CA9 El límite es por usuario | `superaLimiteDiario(0)` |
| HU-402 CA10 | [HU-402] CA10 El límite se reinicia al día siguiente | `diaMadrid` + `superaLimiteDiario` |
| HU-402 CA11 | [HU-402] CA11 Frontera de medianoche | `diaMadrid` + `superaLimiteDiario(5)` |
| HU-402 CA12 | [HU-402] CA12 Los reportes rechazados no consumen cupo | `superaLimiteDiario(4)` |
| HU-402 CA13 | [HU-402] CA13 Precedencia duplicada frente a límite | ambas reglas true (orden en la ruta) |
| HU-406 CA4 | [HU-406] CA4 Matriz de transiciones; CA4 [borde] solo dos válidas | `esTransicionValida` |

## Huecos de la spec
- CA5, CA6, CA9, CA10, CA12 y CA13 son de API/repo (filtro por usuario/vehículo, conteo, precedencia); a nivel de dominio solo se comprueban parcialmente. Los cubrirán los tests de API (tarea 5.5).
