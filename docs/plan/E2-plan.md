# Plan E2 · Préstamo y devolución

Estado de las historias: todas en `borrador` (pendientes de aprobación humana).

| Orden | Historia | Título | Prioridad | Estimación | Dependencias |
|---|---|---|---|---|---|
| 1 | [HU-200](../historias/HU-200.md) | Reservar un vehículo durante 10 minutos | Must | M | HU-001, HU-101, HU-103 |
| 2 | [HU-201](../historias/HU-201.md) | Desbloquear y crear el préstamo | Must | L | HU-001, HU-101, HU-103, HU-200 |
| 3 | [HU-202](../historias/HU-202.md) | Precedencia de reglas | Must | S | HU-200, HU-201 |
| 4 | [HU-203](../historias/HU-203.md) | Mantenimiento: caducidad de reservas | Must | M | HU-200, HU-201 |
| 5 | [HU-204](../historias/HU-204.md) | Devolver en una estación | Must | L | HU-001, HU-101, HU-201 |
| 6 | [HU-205](../historias/HU-205.md) | Consumo de batería al devolver | Must | S | HU-204 |
| 7 | [HU-206](../historias/HU-206.md) | Préstamos excedidos (> 4 h) | Must | M | HU-203, HU-204 |
| 8 | [HU-207](../historias/HU-207.md) | UI reservar y desbloquear | Must | M | HU-200, HU-201, HU-202, HU-007 |
| 9 | [HU-208](../historias/HU-208.md) | UI préstamo en curso y devolución | Must | M | HU-204, HU-205, HU-206, HU-207 |

Notas de coherencia:
- HU-007 (selector de usuario demo, E1) sube a Must en E1-plan y depende de HU-001 y HU-101 (docs/decisiones.md). HU-207 (Must) puede depender de ella sin conflicto.
- Identificación por cabecera `X-User-Id`; usuario inexistente 422 `USUARIO_NO_ENCONTRADO`. Códigos HTTP según decisiones.md: 409 reglas de negocio de E2, 403 `NO_ES_TITULAR`, 404 `VEHICULO_NO_ENCONTRADO`/`PRESTAMO_NO_ENCONTRADO`, 422 `PARAMETRO_INVALIDO`.
- HU-200..HU-206 dependen también de HU-101 (middleware `X-User-Id`) y HU-103 (reloj inyectable) de E0/E1, ambas anteriores.
- E2 usa datos de E1 (HU-001 semilla, estados y estaciones) y usuarios u1-u3 de E0; no añade semilla propia. Los escenarios con ST-07 llena o usuario bloqueado preparan su estado en el test.
- `USUARIO_BLOQUEADO` depende del estado de bloqueo de E3; HU-200/201 lo verifican con un usuario bloqueado preparado en el test, sin depender de historias de E3.
- HU-203 es el proceso único de mantenimiento (R6 y R12); HU-206 lo reutiliza.
- Ninguna Must depende de una posterior en el orden.
