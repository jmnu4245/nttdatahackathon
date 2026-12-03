# reservas Specification

## Purpose

TBD - created by archiving change e2-reservas-prestamos. Update Purpose after archive.

## Requirements

### Requirement: Reservar un vehículo 10 minutos
`POST /api/vehiculos/:id/reservar` SHALL crear una Reserva `ACTIVA` con `expiraEn = creadaEn + 10 min` y pasar el vehículo a `RESERVADO`, respondiendo 201. Los errores de negocio MUST devolver 409 `{ code, message }` sin crear Reserva ni cambiar el vehículo; un vehículo inexistente devuelve 404 `VEHICULO_NO_ENCONTRADO`.

#### Scenario: HU-200 CA1 Reserva feliz
- **GIVEN** reloj martes 1-dic-2026 09:10 y datos semilla de E1
- **WHEN** u1 hace POST /api/vehiculos/P-002/reservar
- **THEN** responde 201, se crea Reserva ACTIVA con creadaEn 09:10 y expiraEn 09:20
- **AND** P-002 pasa a RESERVADO

#### Scenario: HU-200 CA2 Reserva de una bici
- **GIVEN** reloj 09:10
- **WHEN** u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** responde 201 y B-002 está RESERVADO

#### Scenario: HU-200 CA8 Vehículo averiado
- **GIVEN** reloj 09:10
- **WHEN** u2 hace POST /api/vehiculos/B-060/reservar
- **THEN** responde 409 con code VEHICULO_NO_DISPONIBLE

#### Scenario: HU-200 CA19 Un error no altera el estado
- **GIVEN** cualquier error de reglas al reservar
- **WHEN** se rechaza la petición
- **THEN** no se crea ninguna Reserva y el vehículo conserva su estado

### Requirement: Horario de servicio
Reservar y desbloquear MUST permitirse solo de 07:00:00 a 22:00:00 inclusivo, todos los días; fuera de ese rango SHALL devolver 409 `FUERA_DE_SERVICIO`.

#### Scenario: HU-200 CA3 Después del cierre
- **GIVEN** reloj 22:05
- **WHEN** u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code FUERA_DE_SERVICIO
- **AND** B-003 sigue DISPONIBLE

#### Scenario: HU-200 CA4 Antes de apertura
- **GIVEN** reloj 06:59
- **WHEN** u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code FUERA_DE_SERVICIO

#### Scenario: HU-200 CA5 Frontera de apertura
- **GIVEN** reloj 07:00
- **WHEN** u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 201

#### Scenario: HU-200 CA20 Cierre inclusivo
- **GIVEN** reloj 22:00:00
- **WHEN** u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 201

#### Scenario: HU-200 CA21 Después del cierre por un segundo
- **GIVEN** reloj 22:00:01
- **WHEN** u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 409 con code FUERA_DE_SERVICIO

#### Scenario: HU-200 CA7 Cualquier día de la semana
- **GIVEN** reloj domingo 6-dic-2026 10:00
- **WHEN** u1 hace POST /api/vehiculos/B-003/reservar
- **THEN** responde 201

### Requirement: Un solo préstamo o reserva por usuario
Un usuario SHALL tener como máximo una reserva `ACTIVA` o un préstamo `EN_CURSO`; si intenta reservar o desbloquear otro vehículo MUST recibir 409 `PRESTAMO_ACTIVO`.

#### Scenario: HU-200 CA14 Ya tiene un préstamo en curso
- **GIVEN** u1 con un préstamo en curso de B-001
- **WHEN** u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** el error es PRESTAMO_ACTIVO

#### Scenario: HU-200 CA15 Ya tiene una reserva activa
- **GIVEN** u1 con una reserva ACTIVA sobre P-002
- **WHEN** u1 hace POST /api/vehiculos/B-002/reservar
- **THEN** el error es PRESTAMO_ACTIVO

### Requirement: Usuario bloqueado
Un usuario bloqueado por E3 MUST NOT reservar ni desbloquear; SHALL recibir 409 `USUARIO_BLOQUEADO`.

#### Scenario: HU-201 CA14 Usuario bloqueado
- **GIVEN** u3 bloqueado
- **WHEN** u3 hace POST /api/vehiculos/B-004/desbloquear
- **THEN** el error es USUARIO_BLOQUEADO

### Requirement: Batería mínima del patinete
Un patinete SHALL requerir batería >= 20 % para reservar o desbloquear; si no, 409 `BATERIA_INSUFICIENTE`. Las bicis (batería null) no tienen restricción.

#### Scenario: HU-200 CA16 Batería insuficiente
- **GIVEN** P-018 con batería 19 %
- **WHEN** u1 hace POST /api/vehiculos/P-018/reservar
- **THEN** el error es BATERIA_INSUFICIENTE

#### Scenario: HU-200 CA17 Batería en el umbral
- **GIVEN** P-017 con batería 20 %
- **WHEN** u1 hace POST /api/vehiculos/P-017/reservar
- **THEN** responde 201

#### Scenario: HU-200 CA18 La bici no tiene restricción
- **GIVEN** B-001 con batería null
- **WHEN** u1 hace POST /api/vehiculos/B-001/reservar
- **THEN** responde 201

### Requirement: Desbloquear e iniciar el préstamo
`POST /api/vehiculos/:id/desbloquear` SHALL crear un Prestamo `EN_CURSO` con código `^BC-[A-Z0-9]{4}$` único, pasar el vehículo a `EN_USO` con `estacionId = null`, guardar `estacionOrigenId` y responder 201. Admite vehículo `DISPONIBLE` o `RESERVADO` por el mismo usuario con reserva vigente (`now <= expiraEn`), que pasa a `CONSUMIDA`. Un vehículo inexistente devuelve 404 `VEHICULO_NO_ENCONTRADO`; un usuario inexistente, 422 `USUARIO_NO_ENCONTRADO`.

#### Scenario: HU-201 CA1 Desbloqueo directo
- **GIVEN** reloj 09:10 y datos semilla
- **WHEN** u1 hace POST /api/vehiculos/B-001/desbloquear
- **THEN** responde 201 con código BC-XXXX y B-001 pasa a EN_USO
- **AND** el Prestamo es EN_CURSO con inicio 09:10, fin null, estacionDestinoId null, minutos null, excedido false y estacionOrigenId ST-01

#### Scenario: HU-201 CA2 Formato y unicidad del código
- **GIVEN** varios préstamos creados
- **WHEN** u1 desbloquea B-001
- **THEN** el código cumple /^BC-[A-Z0-9]{4}$/ y no se repite

#### Scenario: HU-201 CA4 Desbloqueo desde reserva propia
- **GIVEN** u1 con reserva ACTIVA sobre P-002 creada a las 09:10
- **WHEN** a las 09:15 u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** responde 201, P-002 pasa a EN_USO y la Reserva a CONSUMIDA
- **AND** estacionOrigenId es ST-02

#### Scenario: HU-201 CA6 Frontera de expiración
- **GIVEN** reserva de u1 sobre P-002 con expiraEn 09:20
- **WHEN** a las 09:20 u1 desbloquea P-002
- **THEN** responde 201

#### Scenario: HU-201 CA7 Reserva caducada sin mantenimiento
- **GIVEN** reserva de u1 sobre P-002 con expiraEn 09:20 sin mantenimiento
- **WHEN** a las 09:21 u1 hace POST /api/vehiculos/P-002/desbloquear
- **THEN** el error es RESERVA_CADUCADA
- **AND** no se crea ningún Prestamo

#### Scenario: HU-201 CA8 Reservado por otro usuario
- **GIVEN** P-003 reservado por u1
- **WHEN** u2 hace POST /api/vehiculos/P-003/desbloquear
- **THEN** el error es VEHICULO_NO_DISPONIBLE

#### Scenario: HU-201 CA10 Vehículo en uso
- **GIVEN** B-001 EN_USO por u2
- **WHEN** u1 hace POST /api/vehiculos/B-001/desbloquear
- **THEN** el error es VEHICULO_NO_DISPONIBLE

#### Scenario: HU-201 CA16 Otro vehículo con reserva activa
- **GIVEN** u1 con reserva ACTIVA sobre P-002
- **WHEN** u1 desbloquea B-002
- **THEN** el error es PRESTAMO_ACTIVO

#### Scenario: HU-201 CA19 Batería de reserva propia
- **GIVEN** u1 con reserva sobre P-017 (20 %)
- **WHEN** lo desbloquea dentro de los 10 minutos
- **THEN** responde 201

#### Scenario: HU-201 CA21 Vehículo inexistente
- **GIVEN** reloj 09:10
- **WHEN** u1 hace POST /api/vehiculos/B-999/desbloquear
- **THEN** responde 404 con code VEHICULO_NO_ENCONTRADO

#### Scenario: HU-201 CA22 Usuario inexistente
- **GIVEN** la cabecera X-User-Id u99
- **WHEN** se hace POST /api/vehiculos/B-001/desbloquear
- **THEN** responde 422 con code USUARIO_NO_ENCONTRADO

### Requirement: Precedencia de reglas
Cuando fallen varias reglas SHALL devolverse la primera según el orden FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE, RESERVA_CADUCADA, siempre con 409.

#### Scenario: HU-202 CA1 Horario antes que disponibilidad
- **GIVEN** reloj 22:05 y B-060 AVERIADO
- **WHEN** u1 hace POST /api/vehiculos/B-060/desbloquear
- **THEN** responde 409 con code FUERA_DE_SERVICIO

#### Scenario: HU-202 CA2 Disponibilidad antes que bloqueo
- **GIVEN** u3 bloqueado y B-060 AVERIADO
- **WHEN** u3 hace POST /api/vehiculos/B-060/reservar
- **THEN** el error es VEHICULO_NO_DISPONIBLE

#### Scenario: HU-202 CA3 Bloqueo antes que préstamo activo
- **GIVEN** u3 bloqueado y con un préstamo en curso
- **WHEN** u3 hace POST /api/vehiculos/B-004/reservar
- **THEN** el error es USUARIO_BLOQUEADO

#### Scenario: HU-202 CA4 Préstamo activo antes que batería
- **GIVEN** u1 con B-001 en curso
- **WHEN** u1 hace POST /api/vehiculos/P-018/reservar
- **THEN** el error es PRESTAMO_ACTIVO

#### Scenario: HU-202 CA5 Batería antes que reserva caducada
- **GIVEN** reserva caducada de u1 sobre P-018 con batería 19 %
- **WHEN** u1 hace POST /api/vehiculos/P-018/desbloquear
- **THEN** el error es BATERIA_INSUFICIENTE

#### Scenario: HU-202 CA6 Todas fallan a la vez
- **GIVEN** reloj 22:05, vehículo no disponible, usuario bloqueado, préstamo activo y batería baja
- **WHEN** se intenta desbloquear
- **THEN** responde 409 con code FUERA_DE_SERVICIO
