# prestamos Specification

## Purpose

TBD - created by archiving change e2-reservas-prestamos. Update Purpose after archive.

## Requirements

### Requirement: Devolver en una estación
`POST /api/prestamos/:id/devolver` con `{ estacionId }` SHALL pasar el Prestamo a `FINALIZADO` con `fin`, `minutos` y `estacionDestinoId`, y el vehículo a `DISPONIBLE` con `estacionId` de destino, respondiendo 200. `minutos` MUST ser la duración real redondeada hacia arriba. Los errores MUST NOT alterar el estado. Orden: `NO_ES_TITULAR` (403), `ESTACION_NO_OPERATIVA` (409, inexistente o inactiva), `ESTACION_LLENA` (409). Se puede devolver a cualquier hora.

#### Scenario: HU-204 CA1 Devolución feliz
- **GIVEN** u1 con un préstamo de B-001 iniciado a las 09:10
- **WHEN** a las 09:50 hace POST /api/prestamos/:id/devolver con estacionId ST-05
- **THEN** responde 200 y el Prestamo es FINALIZADO con fin 09:50, minutos 40 y estacionDestinoId ST-05
- **AND** B-001 pasa a DISPONIBLE con estacionId ST-05

#### Scenario: HU-204 CA2 Redondeo hacia arriba
- **GIVEN** un préstamo iniciado a las 09:10:00
- **WHEN** se devuelve a las 09:10:30
- **THEN** minutos = 1

#### Scenario: HU-204 CA3 Duración exacta
- **GIVEN** un préstamo en curso
- **WHEN** se devuelve exactamente 10 minutos después
- **THEN** minutos = 10

#### Scenario: HU-204 CA4 Un segundo por encima
- **GIVEN** un préstamo en curso
- **WHEN** se devuelve a 10 min 1 s
- **THEN** minutos = 11

#### Scenario: HU-204 CA5 Otro usuario no puede devolver
- **GIVEN** el préstamo de u1
- **WHEN** u2 hace POST /api/prestamos/:id/devolver con estacionId ST-05
- **THEN** responde 403 con code NO_ES_TITULAR
- **AND** el préstamo sigue EN_CURSO

#### Scenario: HU-204 CA6 Estación en obras
- **GIVEN** u1 con un préstamo en curso
- **WHEN** u1 devuelve en ST-09 (activa = false)
- **THEN** responde 409 con code ESTACION_NO_OPERATIVA

#### Scenario: HU-204 CA7 Estación inexistente
- **GIVEN** u1 con un préstamo en curso
- **WHEN** u1 devuelve en ST-99
- **THEN** responde 409 con code ESTACION_NO_OPERATIVA

#### Scenario: HU-204 CA8 Estación llena
- **GIVEN** ST-07 con 12 vehículos (capacidad máxima)
- **WHEN** u1 devuelve allí
- **THEN** responde 409 con code ESTACION_LLENA

#### Scenario: HU-204 CA9 Último dock libre
- **GIVEN** ST-07 con 11 vehículos de 12
- **WHEN** u1 devuelve allí
- **THEN** responde 200

#### Scenario: HU-204 CA10 Devolver en la estación de origen
- **GIVEN** u1 con un préstamo en curso y dock libre en el origen
- **WHEN** u1 devuelve en la estación de origen
- **THEN** responde 200

#### Scenario: HU-204 CA11 Devolución tras el cierre
- **GIVEN** reloj 23:30
- **WHEN** u1 devuelve un préstamo en curso en ST-05
- **THEN** responde 200

#### Scenario: HU-204 CA12 Préstamo ya finalizado
- **GIVEN** un préstamo FINALIZADO
- **WHEN** se vuelve a devolver
- **THEN** responde 409 con code PRESTAMO_YA_FINALIZADO y no cambia nada

#### Scenario: HU-204 CA13 Préstamo inexistente
- **GIVEN** reloj 09:10
- **WHEN** u1 hace POST /api/prestamos/no-existe/devolver
- **THEN** responde 404 con code PRESTAMO_NO_ENCONTRADO

#### Scenario: HU-204 CA14 Precedencia de errores
- **GIVEN** u2 devolviendo el préstamo de u1 en ST-09
- **WHEN** se envía la petición
- **THEN** responde 403 con code NO_ES_TITULAR

#### Scenario: HU-204 CA15 Estación inactiva antes que llena
- **GIVEN** una estación inactiva sin docks libres
- **WHEN** u1 devuelve allí
- **THEN** responde 409 con code ESTACION_NO_OPERATIVA

#### Scenario: HU-204 CA16 Liberar al usuario
- **GIVEN** u1 con un préstamo devuelto
- **WHEN** u1 desbloquea B-002
- **THEN** responde 201

#### Scenario: HU-204 CA17 Error sin efectos
- **GIVEN** cualquier error de NO_ES_TITULAR a ESTACION_LLENA
- **WHEN** se rechaza la devolución
- **THEN** el vehículo sigue EN_USO y el préstamo EN_CURSO

#### Scenario: HU-204 CA18 Cuerpo inválido
- **GIVEN** un préstamo en curso de u1
- **WHEN** se envía el cuerpo sin estacionId
- **THEN** responde 422 con code PARAMETRO_INVALIDO

#### Scenario: HU-204 CA19 Usuario inexistente
- **GIVEN** la cabecera X-User-Id u99
- **WHEN** se hace POST /api/prestamos/:id/devolver
- **THEN** responde 422 con code USUARIO_NO_ENCONTRADO

### Requirement: Consumo de batería al devolver
Al devolver un patinete la batería SHALL pasar a `max(0, bateria - floor(minutos / 3))` usando los minutos redondeados hacia arriba; una bici MUST conservar batería null.

#### Scenario: HU-205 CA1 Descuento estándar
- **GIVEN** u1 con P-017 (20 %) en préstamo
- **WHEN** lo devuelve tras 10 minutos
- **THEN** la batería es 17 %

#### Scenario: HU-205 CA2 Menos de 3 minutos
- **GIVEN** un patinete con 50 %
- **WHEN** se devuelve tras 2 minutos
- **THEN** la batería sigue en 50 %

#### Scenario: HU-205 CA3 Frontera de 3 minutos
- **GIVEN** un patinete en préstamo
- **WHEN** se devuelve tras 3 minutos
- **THEN** la batería baja 1 punto

#### Scenario: HU-205 CA5 Mínimo 0
- **GIVEN** P-020 con 5 % de batería
- **WHEN** se devuelve tras 60 minutos
- **THEN** la batería es 0

#### Scenario: HU-205 CA6 Usa minutos redondeados
- **GIVEN** un préstamo de 2 min 10 s (minutos = 3)
- **WHEN** se devuelve
- **THEN** la batería baja 1 punto

#### Scenario: HU-205 CA7 La bici no cambia
- **GIVEN** B-001 con batería null
- **WHEN** se devuelve
- **THEN** la batería sigue null

#### Scenario: HU-205 CA8 Batería 0 no es reservable
- **GIVEN** un patinete devuelto con batería 0
- **WHEN** u1 intenta reservarlo
- **THEN** el error es BATERIA_INSUFICIENTE

### Requirement: Préstamos excedidos
Un préstamo cuya duración real supere 4 h SHALL marcarse `excedido = true` al devolverlo; 4 h exactas no exceden. La marca MUST conservarse al devolver y comparar la duración real, no los minutos redondeados.

#### Scenario: HU-206 CA1 Exceso al devolver
- **GIVEN** u1 con un préstamo iniciado a las 09:10
- **WHEN** lo devuelve a las 13:30
- **THEN** excedido = true, FINALIZADO y minutos = 260

#### Scenario: HU-206 CA2 Exactamente 4 horas
- **GIVEN** un préstamo iniciado a las 09:10
- **WHEN** se devuelve a las 13:10
- **THEN** excedido = false

#### Scenario: HU-206 CA3 Un minuto por encima
- **GIVEN** un préstamo iniciado a las 09:10
- **WHEN** se devuelve a las 13:11
- **THEN** excedido = true

#### Scenario: HU-206 CA4 Un segundo por encima
- **GIVEN** un préstamo iniciado a las 09:10:00
- **WHEN** se devuelve a las 13:10:01
- **THEN** excedido = true

#### Scenario: HU-206 CA5 Por debajo de 4 horas
- **GIVEN** un préstamo iniciado a las 09:10
- **WHEN** se devuelve a las 12:00
- **THEN** excedido = false

#### Scenario: HU-206 CA9 El exceso se conserva
- **GIVEN** un préstamo marcado por mantenimiento
- **WHEN** se devuelve
- **THEN** excedido = true

#### Scenario: HU-206 CA11 Devolver tras las 22:00
- **GIVEN** un préstamo iniciado a las 18:00 y reloj 23:00
- **WHEN** se devuelve
- **THEN** responde 200 y excedido = true
