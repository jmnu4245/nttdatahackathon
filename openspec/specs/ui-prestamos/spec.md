# ui-prestamos Specification

## Purpose

TBD - created by archiving change e2-reservas-prestamos. Update Purpose after archive.

## Requirements

### Requirement: UI de reservar y desbloquear
La ficha de un vehículo SHALL mostrar su estado y los botones "Reservar 10 min" y "Desbloquear", con un mensaje específico en castellano por cada código de error (FUERA_DE_SERVICIO, VEHICULO_NO_DISPONIBLE, USUARIO_BLOQUEADO, PRESTAMO_ACTIVO, BATERIA_INSUFICIENTE, RESERVA_CADUCADA), actuando en nombre del usuario demo (`X-User-Id`).

#### Scenario: HU-207 CA1 Vehículo disponible
- **GIVEN** un vehículo DISPONIBLE
- **WHEN** el usuario abre su ficha
- **THEN** ve su estado y los botones "Reservar 10 min" y "Desbloquear"

#### Scenario: HU-207 CA2 Reserva correcta
- **GIVEN** un vehículo DISPONIBLE
- **WHEN** pulsa "Reservar 10 min" y la API responde 201
- **THEN** ve el vehículo RESERVADO y la hora de expiración

#### Scenario: HU-207 CA3 Desbloqueo correcto
- **GIVEN** un vehículo DISPONIBLE
- **WHEN** pulsa "Desbloquear" y la API responde 201
- **THEN** ve el código BC-XXXX de su préstamo

#### Scenario: HU-207 CA4 Mensajes de error en castellano
- **GIVEN** una acción rechazada
- **WHEN** la API devuelve cualquiera de los seis códigos
- **THEN** la interfaz muestra un mensaje específico en castellano, no genérico

#### Scenario: HU-207 CA5 Patinete con batería baja
- **GIVEN** un patinete con batería inferior a 20 %
- **WHEN** abre la ficha
- **THEN** ve el aviso de batería insuficiente coherente con `reservable`

#### Scenario: HU-207 CA6 Vehículo averiado o en uso
- **GIVEN** un vehículo no DISPONIBLE salvo reserva propia
- **WHEN** abre la ficha
- **THEN** los botones aparecen deshabilitados o muestran el error al pulsar

#### Scenario: HU-207 CA7 Reserva propia
- **GIVEN** un vehículo RESERVADO por el usuario actual
- **WHEN** abre la ficha
- **THEN** puede pulsar "Desbloquear"

#### Scenario: HU-207 CA9 Usuario demo seleccionado
- **GIVEN** el selector de usuario demo
- **WHEN** ejecuta una acción
- **THEN** se realiza en nombre del usuario elegido

### Requirement: UI del préstamo en curso y devolución
La interfaz SHALL mostrar el préstamo `EN_CURSO` del usuario con código, vehículo, estación de origen y tiempo transcurrido, un selector de estación con label y el botón "Devolver"; MUST mostrar mensajes específicos para NO_ES_TITULAR, ESTACION_NO_OPERATIVA y ESTACION_LLENA, e indicar el exceso (> 4 h).

#### Scenario: HU-208 CA1 Préstamo en curso
- **GIVEN** u1 con un préstamo EN_CURSO
- **WHEN** abre el panel
- **THEN** ve código, vehículo, estación de origen y tiempo transcurrido

#### Scenario: HU-208 CA2 Selector de estación
- **GIVEN** u1 con un préstamo EN_CURSO
- **WHEN** abre el panel
- **THEN** puede elegir una estación de destino y pulsar "Devolver"

#### Scenario: HU-208 CA3 Devolución correcta
- **GIVEN** u1 con un préstamo EN_CURSO
- **WHEN** la API responde 200
- **THEN** ve los minutos usados y el préstamo finalizado

#### Scenario: HU-208 CA4 Mensajes de error
- **GIVEN** una devolución rechazada
- **WHEN** la API devuelve NO_ES_TITULAR, ESTACION_NO_OPERATIVA o ESTACION_LLENA
- **THEN** se muestra un mensaje específico en castellano

#### Scenario: HU-208 CA5 Sin préstamo
- **GIVEN** un usuario sin préstamo en curso
- **WHEN** abre la aplicación
- **THEN** no se muestra el panel de devolución

#### Scenario: HU-208 CA6 Estaciones llenas o inactivas
- **GIVEN** estaciones llenas o inactivas
- **WHEN** abre el selector
- **THEN** las indica según los datos de E1 sin impedir el envío

#### Scenario: HU-208 CA7 Aviso de exceso
- **GIVEN** un préstamo de más de 4 h
- **WHEN** abre el panel
- **THEN** la interfaz informa de que está excedido

#### Scenario: HU-208 CA8 Accesibilidad
- **GIVEN** el panel de devolución
- **WHEN** se renderiza
- **THEN** el selector tiene label y la interfaz es responsive
