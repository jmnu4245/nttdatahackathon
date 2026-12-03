# Tarea-34 · mapa de tests
Encargo: docs/encargos/Tarea-34.md · Fichero: apps/api/tests/bloqueo.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-305 CA1 | [HU-305] CA1 Bloqueo de u3 | design.md · decisión 7 · bloqueado_hasta = ultimo + 7d |
| HU-305 CA2 | [HU-305] CA2 Desbloquear estando bloqueada | 409 USUARIO_BLOQUEADO |
| HU-305 CA3 | [HU-305] CA3 Bloqueo terminado (+ 2 bordes: instante exacto, 1 s antes) | `bloqueado_hasta > now` |
| HU-305 CA4 | [HU-305] CA4 Un solo exceso no bloquea (+ borde al devolver) | decisión 7, n >= 2 |
| HU-305 CA5 | [HU-305] CA5 Dos excesos fuera de la ventana de 30 días | ventana 30 d |
| HU-305 CA6 | [HU-305] CA6 El segundo exceso activa el bloqueo al devolver | tasks 3.1 |
| HU-305 CA7 | [HU-305] CA7 Frontera de 30 días (+ borde 30 d y 1 s) | ventana inclusiva |
| HU-305 CA8 | [HU-305] CA8 Tres excesos (+ borde no recortar bloqueo) | `guardarBloqueo` max |
| HU-305 CA9 | [HU-305] CA9 Los excesos se identifican por la hora de devolución (+ 4 bordes de mantenimiento) | tasks 3.3 |
| HU-305 CA10 | [HU-305] CA10 Viaje con incidencia GRAVE no cuenta como exceso (+ borde mantenimiento) | design decisión 6, sin_cobro |

## Huecos de la spec
- CA1 y CA5 se observan vía `usuarios.bloqueado_hasta` en BD (no hay endpoint que exponga el cálculo salvo la cuenta, tarea 3.5).
