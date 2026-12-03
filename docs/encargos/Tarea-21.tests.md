# Tarea-21 · mapa de tests
Encargo: docs/encargos/Tarea-21.md · Ficheros: apps/api/tests/{reservas,desbloqueo,precedencia,devolucion,bateria,mantenimiento,excedidos}.test.ts · Helper: apps/api/tests/helpers/e2.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-200 CA1-CA21 | `[HU-200] CA1` ... `CA21` (reservas.test.ts; CA19 agrupa errores sin efectos) | tasks.md 3.1 · `POST /api/vehiculos/:id/reservar` · 201 / 409 R1-R5 / 404 VEHICULO_NO_ENCONTRADO / 422 USUARIO_NO_ENCONTRADO |
| HU-200 CA13 | `[HU-200] CA13 [borde] bloqueo que vence en este mismo instante no bloquea` | design.md 12 · bloqueado si `bloqueado_hasta > now` |
| HU-200 CA10 | `[HU-200] CA10 [borde] el rechazo no destruye la reserva propia...` | design.md 4 |
| HU-201 CA1-CA22 | `[HU-201] CA1` ... `CA22` (desbloqueo.test.ts) | tasks.md 3.2 · `POST /api/vehiculos/:id/desbloquear` · 201 / 409 R1-R6 |
| HU-201 CA6 | `[HU-201] CA6 [borde] un milisegundo después de expirar...` | design.md 5 · `now <= expiraEn` |
| HU-201 CA16 | `[HU-201] CA16 [borde] tras devolver, el usuario queda libre...` | HU-204 CA16 |
| HU-202 CA1-CA6 | `[HU-202] CA1` ... `CA6` (precedencia.test.ts) | design.md 2 · orden R1-R6 |
| HU-203 CA1-CA10 | `[HU-203] CA1` ... `CA10` (mantenimiento.test.ts) | tasks.md 3.5 · `POST /api/mantenimiento/ejecutar` |
| HU-203 CA6, CA10 | `[HU-203] CA6 [borde] ...`, `[HU-203] CA10 [borde] ...` | design.md 6, 11 |
| HU-204 CA1-CA19 | `[HU-204] CA1` ... `CA19` (devolucion.test.ts) | tasks.md 3.3 · `POST /api/prestamos/:id/devolver` |
| HU-204 CA12/CA14/CA18 | `[borde]` x4 | design.md 8 · orden 404, YA_FINALIZADO, 403, 422 |
| HU-205 CA1-CA8 | `[HU-205] CA1` ... `CA8` (bateria.test.ts) | design.md 10 · R11 |
| HU-205 CA2 | `[HU-205] CA2 [borde] 2 min 59 s...` | minutos redondeados |
| HU-206 CA1-CA11 | `[HU-206] CA1` ... `CA11` (excedidos.test.ts) | design.md 9, 11 · R12 |
| HU-206 CA7 | `[HU-206] CA7 [borde] un segundo por encima de 4 h...` | R12 |

## Huecos de la spec
- Sin criterio para `GET /api/prestamos/en-curso` (soporte de HU-208): no se testea aquí.
- HU-200 tiene dos escenarios llamados CA20 (usuario inexistente y cierre inclusivo); ambos se nombran CA20.
- Corrección (reintento 1): en HU-205 CA5 y CA8 se sube P-020 a 80 % para desbloquear (R5 exige >= 20 %) y, con el préstamo ya EN_CURSO, un UPDATE la baja a 5 % antes de devolver a los 60 min.
- HU-206 CA9 "dentro de la duración marcada": se interpreta como devolver tras el marcado.
