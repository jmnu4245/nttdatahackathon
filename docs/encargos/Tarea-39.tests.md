# Tarea-39 · mapa de tests
Encargo: docs/encargos/Tarea-39.md · Fichero: apps/api/tests/bonos.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-306 CA1 | [HU-306] CA1 Contratación correcta | tasks 3.4 · 201 `{id,usuarioId,tipo,desde,hasta}` |
| HU-306 CA2 | [HU-306] CA2 Bono con inicio futuro | calcularHasta +29 días |
| HU-306 CA3 | [HU-306] CA3 Fecha pasada | 422 FECHA_NO_PERMITIDA |
| HU-306 CA3 | [HU-306] CA3 [borde] desde = hoy no es fecha pasada | `desde < hoy` |
| HU-306 CA4 | [HU-306] CA4 Bono solapado con uno vigente | 409 BONO_YA_ACTIVO |
| HU-306 CA5 | [HU-306] CA5 Mismo día de fin del bono vigente | 409 BONO_YA_ACTIVO |
| HU-306 CA6 | [HU-306] CA6 Día siguiente al fin del bono vigente | 201 |
| HU-306 CA7 | [HU-306] CA7 Solapamiento con un bono futuro | 409 BONO_YA_ACTIVO |
| HU-306 CA7 | [HU-306] CA7 [borde] termina el día antes de un bono futuro: no solapa | solapa() |
| HU-306 CA8 | [HU-306] CA8 Un bono caducado no bloquea | 201 |
| HU-306 CA9 | [HU-306] CA9 Contratar el bono de otro usuario | 403 NO_ES_TITULAR |
| HU-306 CA10 | [HU-306] CA10 Prioridad de errores | 403 antes que FECHA_NO_PERMITIDA |
| HU-306 CA10 | [HU-306] CA10 [borde] NO_ES_TITULAR antes que PARAMETRO_INVALIDO | orden de errores 3.4 |
| HU-306 CA11 | [HU-306] CA11 Bono cuenta desde hoy (fin de mes) | hasta 2027-03-01 |
| HU-306 CA12 | [HU-306] CA12 Tipo inválido | 422 PARAMETRO_INVALIDO |
| HU-306 CA12 | [HU-306] CA12 [borde] tipo ausente | 422 PARAMETRO_INVALIDO |
| HU-306 CA13 | [HU-306] CA13 Fecha inválida | 422 PARAMETRO_INVALIDO |
| HU-306 CA13 | [HU-306] CA13 [borde] día de calendario inexistente | 422 PARAMETRO_INVALIDO |
| HU-306 CA14 | [HU-306] CA14 Usuario actual inexistente | 422 USUARIO_NO_ENCONTRADO |

## Huecos de la spec
- Cabecera X-User-Id ausente no definida para este endpoint (no se testea).
