# Tarea-50 · mapa de tests
Encargo: docs/encargos/Tarea-50.md · Fichero: apps/api/tests/incidencias.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-401 CA1 | [HU-401] CA1 Reporte válido leve | design.md d.3 · 201, creadaEn del reloj |
| HU-401 CA2 | [HU-401] CA2 Reporte válido grave | gravedad GRAVE |
| HU-401 CA3 | [HU-401] CA3 Gravedad derivada del tipo (x6) | design.md d.2 |
| HU-401 CA4 | [HU-401] CA4 Descripción demasiado corta | 422 DESCRIPCION_INVALIDA |
| HU-401 CA5 | [HU-401] CA5 Valores frontera (x4) y [borde] recorte | d.4 · 5-200 tras trim |
| HU-401 CA6 | [HU-401] CA6 ausente o vacía; [borde] no texto | 422 DESCRIPCION_INVALIDA |
| HU-401 CA7 | [HU-401] CA7 Solo espacios | 422 DESCRIPCION_INVALIDA |
| HU-401 CA8 | [HU-401] CA8 BATERIA sobre una bici | 422 TIPO_NO_APLICABLE |
| HU-401 CA9 | [HU-401] CA9 BATERIA sobre un patinete | 201 LEVE |
| HU-401 CA10 | [HU-401] CA10 Tipo fuera del enum; [borde] ausente | 422 PARAMETRO_INVALIDO |
| HU-401 CA11 | [HU-401] CA11 Vehículo inexistente; [borde] precede a validación | 404 VEHICULO_NO_ENCONTRADO |
| HU-401 CA12 | [HU-401] CA12 Usuario inexistente; [borde] x2 | 422 USUARIO_NO_ENCONTRADO / PARAMETRO_INVALIDO |
| HU-401 CA13 | [HU-401] CA13 Precedencia; [borde] R2 antes que R3 | d.3 |
| HU-401 CA14 | [HU-401] CA14 AVERIADO; [borde] B-060; todo estación inactiva | d.3 · 201 |
| HU-402 CA1-CA7 | [HU-402] CA1 ... CA7 | d.6 · 409 INCIDENCIA_DUPLICADA |
| HU-402 CA8 | [HU-402] CA8 Límite (x2) | d.5 · 409 LIMITE_INCIDENCIAS |
| HU-402 CA9 | [HU-402] CA9 Límite por usuario | d.5 |
| HU-402 CA10 | [HU-402] CA10 reinicio; [borde] 23:59:59; [borde] día anterior | d.5 · día Madrid |
| HU-402 CA11 | [HU-402] CA11 Frontera de medianoche | d.5 |
| HU-402 CA12 | [HU-402] CA12 rechazados no consumen cupo; [borde] | d.3 |
| HU-402 CA13 | [HU-402] CA13 Duplicada antes que límite | d.3 |

## Huecos de la spec
- Columna de inactividad de `estaciones` no documentada en design/tasks leídos: `it.todo` para HU-401 CA14 (estación inactiva).
- Los tests dependen de `seedDatabase` (usuarios, flota, tipos de B-/P-xxx).
