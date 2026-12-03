# Tarea-27 · mapa de tests
Encargo: docs/encargos/Tarea-27.md · Fichero: apps/api/tests/domain/penalizaciones.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-305 CA1 | [HU-305] CA1 Bloqueo de u3 | tasks.md 1.5 · `calcularBloqueo` ultimo + 7d |
| HU-305 CA1 | [HU-305] CA1 [borde] lista vacía no bloquea | 1.5 · lista vacía -> null |
| HU-305 CA4 | [HU-305] CA4 Un solo exceso no bloquea | 1.5 · n < 2 -> null |
| HU-305 CA5 | [HU-305] CA5 Dos excesos fuera de la ventana de 30 días | 1.5 · ventana 30d |
| HU-305 CA5 | [HU-305] CA5 [borde] 30 días y 1 ms … | 1.5 · límite exclusivo por debajo |
| HU-305 CA6 | [HU-305] CA6 El segundo exceso activa el bloqueo al devolver | 1.5 |
| HU-305 CA6 | [HU-305] CA6 [borde] el orden de la lista no importa | 1.5 · ultimo = máximo |
| HU-305 CA7 | [HU-305] CA7 Frontera de 30 días | 1.5 · ventana inclusiva |
| HU-305 CA8 | [HU-305] CA8 Tres excesos | 1.5 · renueva a ultimo + 7d |
| HU-305 CA8 | [HU-305] CA8 [borde] … fuera de ventana | 1.5 · solo cuenta ventana del último |
| HU-305 CA9 | [HU-305] CA9 Los excesos se identifican por la hora de devolución | 1.5 · fecha = fin |
| HU-305 CA9 | [HU-305] CA9 [borde] contarExcesos30d … | 1.5 · `contarExcesos30d` inclusivo |

## Huecos de la spec
- CA2, CA3, CA10 son de API/repo (3.7), fuera de este encargo.
