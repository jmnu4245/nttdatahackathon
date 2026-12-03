# efecto-vehiculo Specification

## Purpose

TBD - created by archiving change e4-incidencias-mantenimiento-panel. Update Purpose after archive.

## Requirements

### Requirement: Efecto de una incidencia GRAVE sobre el vehículo
Una incidencia GRAVE SHALL poner el vehículo en AVERIADO conservando su estación (R5); si estaba RESERVADO, la reserva MUST pasar a CADUCADA y liberar el cupo activo del usuario sin notificación externa. Una incidencia LEVE MUST NOT cambiar el estado del vehículo ni la reserva (R6).

#### Scenario: Grave pone el vehículo en AVERIADO
- **GIVEN** B-003 DISPONIBLE en su estación
- **WHEN** u1 reporta PINCHAZO sobre B-003
- **THEN** B-003 está AVERIADO y conserva su estacionId

#### Scenario: Leve no cambia el estado
- **GIVEN** B-004 DISPONIBLE y B-020 RESERVADO por u2
- **WHEN** u1 reporta LUCES sobre B-004 y CADENA sobre B-020
- **THEN** B-004 sigue DISPONIBLE y B-020 sigue RESERVADO con la reserva vigente

#### Scenario: Grave sobre vehículo reservado
- **GIVEN** B-021 RESERVADO por u2
- **WHEN** u1 reporta FRENOS sobre B-021
- **THEN** B-021 pasa a AVERIADO, la reserva de u2 pasa a CADUCADA y u2 recupera su cupo de reserva activa

#### Scenario: Sobre vehículo ya averiado
- **GIVEN** B-060 AVERIADO con la incidencia semilla
- **WHEN** u1 reporta PINCHAZO y luego LUCES sobre B-060
- **THEN** ambas responden 201 y B-060 sigue AVERIADO

### Requirement: Vehículo averiado no operable
Un vehículo AVERIADO SHALL NOT poder reservarse ni desbloquearse (E2 R2) y MUST responder 409 `VEHICULO_NO_DISPONIBLE`; tampoco SHALL aparecer en `GET /api/vehiculos?soloDisponibles=true` (filtro real de E1; la API no tiene parámetro `estado`). La precedencia real de E2 aplica: con el reloj fuera de 07:00-22:00 Madrid responde antes 409 `FUERA_DE_SERVICIO`.

#### Scenario: Reservar o desbloquear averiado
- **GIVEN** B-003 AVERIADO tras una incidencia GRAVE
- **WHEN** u1 hace POST /api/vehiculos/B-003/reservar o /desbloquear
- **THEN** responde 409 `VEHICULO_NO_DISPONIBLE` y no se crea ningún préstamo

#### Scenario: Averiado fuera de disponibles
- **GIVEN** B-003 AVERIADO
- **WHEN** se consulta GET /api/vehiculos?soloDisponibles=true
- **THEN** B-003 no aparece

### Requirement: Viaje sin cobro por grave del titular
Si el titular reporta una incidencia GRAVE mientras su préstamo está EN_CURSO, el sistema SHALL poner `prestamos.sin_cobro = 1` de modo que, al devolver, `importeCent = 0` y `recargoCent = 0` y el viaje no cuente como excedido para E3 (R7). Una GRAVE de otro usuario, una LEVE o una GRAVE tras finalizar el viaje MUST NOT alterar el cobro.

#### Scenario: Grave del titular no se cobra
- **GIVEN** u1 con préstamo EN_CURSO sobre B-006 (EN_USO)
- **WHEN** u1 reporta FRENOS y devuelve en ST-05 a los 12 minutos
- **THEN** el préstamo queda FINALIZADO con importeCent 0 y recargoCent 0, y B-006 queda AVERIADO en ST-05

#### Scenario: Sin cobro aunque exceda el tiempo
- **GIVEN** u1 con préstamo EN_CURSO que reportó FRENOS
- **WHEN** devuelve tras superar la duración que genera cargo o recargo
- **THEN** importeCent 0 y recargoCent 0

#### Scenario: Leve del titular se cobra
- **GIVEN** u1 con préstamo EN_CURSO sobre B-007
- **WHEN** reporta LUCES y devuelve
- **THEN** se cobra según E3 y B-007 queda DISPONIBLE en la estación de devolución

#### Scenario: Grave de otro usuario
- **GIVEN** u1 con préstamo EN_CURSO sobre B-008
- **WHEN** u2 reporta PINCHAZO sobre B-008 y u1 devuelve
- **THEN** el viaje se cobra normalmente y B-008 queda AVERIADO en la estación de devolución

#### Scenario: Grave tras finalizar
- **GIVEN** u1 con préstamo FINALIZADO sobre B-006 con importeCent mayor que 0
- **WHEN** u1 reporta FRENOS
- **THEN** el importe del préstamo no cambia y B-006 queda AVERIADO

#### Scenario: No consume bono ni cuenta como exceso
- **GIVEN** u2 con BONO_PLUS y préstamo EN_CURSO sobre B-009
- **WHEN** u2 reporta PINCHAZO y devuelve
- **THEN** importeCent 0, recargoCent 0 y el préstamo no cuenta como excedido

#### Scenario: Devolución rechazada
- **GIVEN** el titular reportó una GRAVE en un préstamo EN_CURSO
- **WHEN** devuelve en una estación sin docks libres o inactiva
- **THEN** responde 409 `ESTACION_LLENA` o `ESTACION_NO_OPERATIVA` y el vehículo no se marca DISPONIBLE

### Requirement: Rehabilitación al resolver
Al pasar una incidencia a RESUELTA, si el vehículo está AVERIADO y no quedan incidencias GRAVE sin resolver de ningún usuario (ABIERTA o EN_REPARACION cuentan como sin resolver), el vehículo SHALL volver a DISPONIBLE en su estación (R11). Si el tipo es BATERIA, la batería del patinete MUST pasar a 100 sin cambiar su estado. Un vehículo no AVERIADO MUST NOT modificarse.

#### Scenario: Resolver la última grave
- **GIVEN** B-060 AVERIADO en ST-08 con solo la incidencia semilla
- **WHEN** u4 la pasa a EN_REPARACION y luego a RESUELTA
- **THEN** B-060 está DISPONIBLE en ST-08 y aparece en GET /api/vehiculos?soloDisponibles=true

#### Scenario: Otra grave sin resolver
- **GIVEN** B-060 AVERIADO con GRAVE FRENOS y GRAVE PINCHAZO sin resolver
- **WHEN** u4 resuelve FRENOS y después PINCHAZO
- **THEN** B-060 sigue AVERIADO tras la primera y pasa a DISPONIBLE tras la segunda

#### Scenario: Leve no rehabilita ni bloquea
- **GIVEN** B-060 AVERIADO con GRAVE ABIERTA y una LEVE EN_REPARACION
- **WHEN** u4 resuelve la LEVE
- **THEN** B-060 sigue AVERIADO; y si resuelve la GRAVE con una LEVE pendiente, B-060 pasa a DISPONIBLE

#### Scenario: Batería a 100 al resolver
- **GIVEN** P-017 con batería 20 e incidencia BATERIA ABIERTA
- **WHEN** u4 la pasa a EN_REPARACION
- **THEN** la batería sigue en 20
- **WHEN** u4 la resuelve
- **THEN** la batería es 100 y el estado no cambia

#### Scenario: Otro tipo no toca la batería
- **GIVEN** P-019 con batería 10 e incidencia LUCES EN_REPARACION
- **WHEN** u4 la resuelve
- **THEN** la batería sigue en 10

#### Scenario: Patinete averiado con batería alta
- **GIVEN** P-005 AVERIADO por PINCHAZO con batería 92
- **WHEN** u4 resuelve el PINCHAZO
- **THEN** P-005 pasa a DISPONIBLE y su batería sigue en 92

#### Scenario: Vehículo en uso no se modifica
- **GIVEN** B-006 EN_USO con una grave del titular EN_REPARACION
- **WHEN** u4 la resuelve
- **THEN** B-006 no pasa a DISPONIBLE y, al devolverse, se evalúan las GRAVE sin resolver en ese momento

### Requirement: Estado final del vehículo al devolver
Al devolver un vehículo EN_USO, el sistema SHALL dejarlo AVERIADO si tiene alguna incidencia GRAVE sin resolver en ese momento, y DISPONIBLE en caso contrario.

#### Scenario: Devolución con grave pendiente
- **GIVEN** B-006 EN_USO con una GRAVE sin resolver
- **WHEN** el titular devuelve en ST-05
- **THEN** B-006 queda AVERIADO en ST-05

#### Scenario: Devolución con grave ya resuelta
- **GIVEN** B-006 EN_USO cuya única GRAVE se resolvió antes de devolver
- **WHEN** el titular devuelve
- **THEN** B-006 queda DISPONIBLE
