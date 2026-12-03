# mantenimiento Specification

## Purpose

TBD - created by archiving change e2-reservas-prestamos. Update Purpose after archive.

## Requirements

### Requirement: Caducidad de reservas
`POST /api/mantenimiento/ejecutar` SHALL, con el reloj inyectable, pasar a `CADUCADA` las reservas `ACTIVA` con `now > expiraEn` y devolver sus vehículos a `DISPONIBLE`. MUST ser idempotente y no tocar reservas `CONSUMIDA`.

#### Scenario: HU-203 CA1 Caducidad tras 10 minutos
- **GIVEN** u1 con reserva ACTIVA sobre P-002 creada a las 09:10 (expiraEn 09:20)
- **WHEN** a las 09:21 se ejecuta el mantenimiento
- **THEN** la Reserva pasa a CADUCADA y P-002 vuelve a DISPONIBLE

#### Scenario: HU-203 CA2 Aún no caduca
- **GIVEN** la misma reserva
- **WHEN** a las 09:19 se ejecuta el mantenimiento
- **THEN** la reserva sigue ACTIVA y P-002 RESERVADO

#### Scenario: HU-203 CA3 Frontera exacta
- **GIVEN** la misma reserva
- **WHEN** a las 09:20 se ejecuta el mantenimiento
- **THEN** la reserva sigue ACTIVA

#### Scenario: HU-203 CA4 Desbloquear tras la caducidad
- **GIVEN** la reserva caducada por el mantenimiento
- **WHEN** u1 hace POST /api/vehiculos/P-002/desbloquear a las 09:22
- **THEN** el error es RESERVA_CADUCADA

#### Scenario: HU-203 CA5 Otro usuario puede reservar
- **GIVEN** P-002 DISPONIBLE tras caducar la reserva de u1
- **WHEN** u2 hace POST /api/vehiculos/P-002/reservar
- **THEN** responde 201

#### Scenario: HU-203 CA6 El usuario queda libre
- **GIVEN** la reserva de u1 caducada
- **WHEN** u1 reserva B-002
- **THEN** responde 201

#### Scenario: HU-203 CA7 Reserva consumida no caduca
- **GIVEN** una reserva CONSUMIDA por un desbloqueo
- **WHEN** se ejecuta el mantenimiento pasados 10 minutos
- **THEN** la reserva sigue CONSUMIDA y el vehículo EN_USO

#### Scenario: HU-203 CA8 Idempotencia
- **GIVEN** un mantenimiento ya ejecutado
- **WHEN** se ejecuta de nuevo con el mismo reloj
- **THEN** no cambia nada y no hay error

#### Scenario: HU-203 CA9 Varias reservas
- **GIVEN** dos reservas vencidas y una vigente
- **WHEN** se ejecuta el mantenimiento
- **THEN** solo las dos vencidas pasan a CADUCADA

#### Scenario: HU-203 CA10 Reloj inyectable
- **GIVEN** un reloj simulado
- **WHEN** se ejecuta el mantenimiento
- **THEN** usa ese reloj y no la hora del sistema

### Requirement: Marcado de préstamos excedidos
El mismo proceso SHALL marcar `excedido = true` los préstamos `EN_CURSO` con duración > 4 h sin finalizarlos, de forma idempotente, y MUST NOT modificar préstamos `FINALIZADO`.

#### Scenario: HU-206 CA6 Mantenimiento marca el préstamo en curso
- **GIVEN** un préstamo EN_CURSO iniciado a las 09:10
- **WHEN** a las 13:30 se ejecuta el mantenimiento
- **THEN** excedido = true, el préstamo sigue EN_CURSO y el vehículo EN_USO

#### Scenario: HU-206 CA7 No marca antes de 4 horas
- **GIVEN** un préstamo EN_CURSO iniciado a las 09:10
- **WHEN** a las 13:10 se ejecuta el mantenimiento
- **THEN** excedido = false

#### Scenario: HU-206 CA8 Idempotencia
- **GIVEN** un préstamo ya marcado como excedido
- **WHEN** se ejecuta de nuevo el mantenimiento
- **THEN** sigue excedido = true sin cambios ni errores

#### Scenario: HU-206 CA10 Los finalizados no se modifican
- **GIVEN** un préstamo FINALIZADO sin exceso
- **WHEN** se ejecuta el mantenimiento mucho después
- **THEN** excedido = false
