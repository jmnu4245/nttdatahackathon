# tarifas Specification

## Purpose

TBD - created by archiving change e3-tarifas-bonos-penalizaciones. Update Purpose after archive.

## Requirements

### Requirement: Tarifa estándar al devolver
Al devolver un vehículo (`POST /api/prestamos/:id/devolver`) el sistema SHALL calcular `importeCent` en céntimos a partir de `minutos`. BICI MUST ser gratis los primeros 30 min y después 50 céntimos por bloque de 15 min o fracción. PATINETE MUST costar 50 céntimos de desbloqueo más 15 céntimos por minuto. El cargo SHALL registrarse en el préstamo (`totalCent = importeCent + recargoCent`) sin pasarela de pago.

#### Scenario: HU-301 CA1 Bici gratis en el umbral
- **GIVEN** el reloj en 2026-12-01 y u1 sin bono
- **WHEN** u1 devuelve una bici tras 30 min
- **THEN** importeCent = 0, recargoCent = 0 y bonoAplicado = null

#### Scenario: HU-301 CA2 Primer bloque
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve una bici tras 31 min
- **THEN** importeCent = 50

#### Scenario: HU-301 CA3 Varios bloques
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve una bici tras 46 min
- **THEN** importeCent = 100

#### Scenario: HU-301 CA4 Frontera de bloque
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve una bici tras 45 min
- **THEN** importeCent = 50

#### Scenario: HU-301 CA5 Segundos se redondean
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve una bici tras 30 min 01 s
- **THEN** minutos = 31 e importeCent = 50

#### Scenario: HU-301 CA6 Patinete
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve un patinete tras 10 min
- **THEN** importeCent = 200

#### Scenario: HU-301 CA7 Patinete de 1 minuto
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve un patinete tras 1 min
- **THEN** importeCent = 65

#### Scenario: HU-301 CA8 Función pura
- **GIVEN** la función de tarifa que recibe tipo, minutos y bono
- **WHEN** se invoca con BICI, 31, null
- **THEN** devuelve 50 sin depender del reloj del sistema

#### Scenario: HU-301 CA9 Cargo registrado en el viaje
- **GIVEN** un préstamo devuelto con importeCent = 50 y recargoCent = 0
- **WHEN** se consulta GET /api/prestamos/:id
- **THEN** totalCent = 50 y no hay llamada a pasarela de pago

### Requirement: Consulta de préstamo solo para el titular
`GET /api/prestamos/:id` MUST exigir ser el titular del préstamo; en caso contrario SHALL responder 403 `NO_ES_TITULAR`, con orden 422 `USUARIO_NO_ENCONTRADO` -> 404 `PRESTAMO_NO_ENCONTRADO` -> 403 `NO_ES_TITULAR`.

#### Scenario: HU-301 CA9 Solo el titular consulta el préstamo
- **GIVEN** un préstamo de u1 y u2 como usuario de la cabecera X-User-Id
- **WHEN** u2 hace GET /api/prestamos/:id
- **THEN** responde 403 con code NO_ES_TITULAR

#### Scenario: HU-301 CA9 Orden de errores en la consulta
- **GIVEN** una cabecera X-User-Id inexistente, o un id de préstamo inexistente con usuario válido
- **WHEN** se hace GET /api/prestamos/:id
- **THEN** responde 422 USUARIO_NO_ENCONTRADO en el primer caso y 404 PRESTAMO_NO_ENCONTRADO en el segundo, antes de comprobar la titularidad

### Requirement: Ventajas por bono vigente al inicio
El sistema SHALL fijar al desbloquear (`prestamos.bono_aplicado`) el bono vigente al inicio y MUST usar ese valor al devolver, sin recalcularlo. La vigencia MUST ser inclusiva (día en Europe/Madrid). BASICO y PLUS MUST dar 60 min gratis en bici; PLUS MUST aplicar 50 % al patinete (.5 hacia arriba); BASICO MUST NOT cambiar el patinete.

#### Scenario: HU-302 Bono fijado al desbloquear visible en curso
- **GIVEN** u2 con BONO_PLUS vigente que desbloquea un vehículo
- **WHEN** consulta GET /api/prestamos/en-curso
- **THEN** bonoAplicado = PLUS (o null si no tenía bono vigente al desbloquear)

#### Scenario: HU-302 CA1 Bono Plus en bici
- **GIVEN** el reloj en 2026-12-01 y u2 con BONO_PLUS vigente
- **WHEN** u2 devuelve una bici tras 90 min
- **THEN** importeCent = 100 y bonoAplicado = PLUS

#### Scenario: HU-302 CA2 Bono Plus en patinete
- **GIVEN** u2 con BONO_PLUS vigente
- **WHEN** u2 devuelve un patinete tras 10 min
- **THEN** importeCent = 100 y bonoAplicado = PLUS

#### Scenario: HU-302 CA3 Descuento con .5 hacia arriba
- **GIVEN** u2 con BONO_PLUS vigente
- **WHEN** u2 devuelve un patinete tras 3 min
- **THEN** el importe base es 95 e importeCent = 48

#### Scenario: HU-302 CA4 Bono Básico en bici
- **GIVEN** un usuario con BONO_BASICO vigente
- **WHEN** devuelve una bici tras 60 min
- **THEN** importeCent = 0 y bonoAplicado = BASICO

#### Scenario: HU-302 CA5 Básico por encima del umbral
- **GIVEN** un usuario con BONO_BASICO vigente
- **WHEN** devuelve una bici tras 61 min
- **THEN** importeCent = 50

#### Scenario: HU-302 CA6 Básico no cambia el patinete
- **GIVEN** un usuario con BONO_BASICO vigente
- **WHEN** devuelve un patinete tras 10 min
- **THEN** importeCent = 200

#### Scenario: HU-302 CA7 Bono caducado
- **GIVEN** el reloj en 2026-12-01 y u3 con BONO_BASICO caducado el 2026-11-30
- **WHEN** u3 devuelve una bici tras 60 min
- **THEN** importeCent = 100 y bonoAplicado = null

#### Scenario: HU-302 CA8 Sin bono
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve una bici tras 60 min
- **THEN** importeCent = 100 y bonoAplicado = null

#### Scenario: HU-302 CA9 Bono que caduca durante el viaje
- **GIVEN** un bono BASICO con hasta = 2026-11-30 y un préstamo iniciado el 2026-11-30 a las 23:50
- **WHEN** se devuelve el 2026-12-01 a las 00:20 tras 30 min
- **THEN** bonoAplicado = BASICO

#### Scenario: HU-302 CA10 Bono contratado durante el viaje
- **GIVEN** un préstamo de u1 desbloqueado sin bono (bonoAplicado = null en el préstamo en curso) y u1 contrata un bono con desde = hoy antes de devolver
- **WHEN** u1 devuelve el vehículo
- **THEN** bonoAplicado = null

#### Scenario: HU-302 CA11 Límites de vigencia inclusivos
- **GIVEN** u2 con BONO_PLUS del 2026-11-15 al 2026-12-14
- **WHEN** se evalúan préstamos iniciados el 2026-11-15 00:00, el 2026-12-14 23:59, el 2026-11-14 23:59 y el 2026-12-15 00:00
- **THEN** los dos primeros aplican PLUS y los dos últimos no aplican bono

### Requirement: Tope diario de tarifas
El sistema MUST limitar `importeCent` a lo que falte hasta 600 céntimos de tarifas por usuario y día natural de la devolución (Europe/Madrid), después de aplicar el bono. El recargo MUST NOT contar para el tope.

#### Scenario: HU-303 CA1 Viaje limitado a lo que falta
- **GIVEN** el reloj en 2026-12-01 y u1 con 500 céntimos de importeCent pagados hoy
- **WHEN** u1 devuelve un patinete tras 10 min
- **THEN** importeCent = 100

#### Scenario: HU-303 CA2 Tope ya alcanzado
- **GIVEN** u1 con 600 céntimos pagados hoy
- **WHEN** u1 devuelve un patinete tras 10 min
- **THEN** importeCent = 0

#### Scenario: HU-303 CA3 Justo hasta el tope
- **GIVEN** u1 con 400 céntimos pagados hoy
- **WHEN** u1 devuelve un patinete tras 10 min
- **THEN** importeCent = 200 y el total del día es 600

#### Scenario: HU-303 CA4 Un céntimo por debajo del tope
- **GIVEN** u1 con 599 céntimos pagados hoy
- **WHEN** u1 devuelve un patinete tras 10 min
- **THEN** importeCent = 1

#### Scenario: HU-303 CA5 El día es el de la devolución
- **GIVEN** un préstamo de u1 iniciado el 2026-11-30 a las 23:50 y devuelto el 2026-12-01 a las 00:20, con 500 céntimos pagados el 2026-11-30 y 0 el 2026-12-01
- **WHEN** se devuelve
- **THEN** el tope se calcula con los cargos del 2026-12-01 y el importe no se limita

#### Scenario: HU-303 CA6 El tope es por usuario
- **GIVEN** u2 con 600 céntimos pagados hoy y u1 sin cargos hoy
- **WHEN** u1 devuelve un patinete tras 10 min
- **THEN** importeCent = 200

#### Scenario: HU-303 CA7 El recargo no cuenta para el tope
- **GIVEN** u1 con un préstamo hoy con importeCent = 300 y recargoCent = 500
- **WHEN** u1 devuelve un patinete tras 10 min
- **THEN** importeCent = 200

#### Scenario: HU-303 CA8 Tope aplicado después del bono
- **GIVEN** u2 con BONO_PLUS y 550 céntimos pagados hoy
- **WHEN** u2 devuelve un patinete tras 10 min
- **THEN** importeCent = 50

### Requirement: Recargo por exceso de uso
Si el préstamo es `excedido` (más de 240 min, E2) el sistema SHALL sumar `recargoCent = 500` después del tope; en caso contrario `recargoCent = 0`. Un viaje con incidencia GRAVE del titular durante el préstamo (E4 R7) MUST NOT cobrarse (`importeCent = 0`, `recargoCent = 0`) ni ser `excedido`.

#### Scenario: HU-304 CA1 Recargo con tope diario
- **GIVEN** el reloj en 2026-12-01 y u1 sin bono ni otros cargos hoy
- **WHEN** u1 devuelve una bici tras 4 h 20 min
- **THEN** importeCent = 600, recargoCent = 500 y totalCent = 1100

#### Scenario: HU-304 CA2 Exactamente 4 h no es exceso
- **GIVEN** u1 sin bono ni otros cargos hoy
- **WHEN** u1 devuelve una bici tras exactamente 240 min
- **THEN** no es excedido, recargoCent = 0 e importeCent = 600

#### Scenario: HU-304 CA3 Un segundo por encima de 4 h
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve una bici tras 4 h 00 min 01 s
- **THEN** es excedido y recargoCent = 500

#### Scenario: HU-304 CA4 El recargo no consume tope
- **GIVEN** u1 que devuelve hoy un viaje excedido con recargoCent = 500
- **WHEN** u1 devuelve después un patinete tras 10 min
- **THEN** importeCent = 200

#### Scenario: HU-304 CA5 Recargo con tope ya alcanzado
- **GIVEN** u1 con 600 céntimos pagados hoy
- **WHEN** u1 devuelve una bici tras 5 h
- **THEN** importeCent = 0, recargoCent = 500 y totalCent = 500

#### Scenario: HU-304 CA6 Préstamo no excedido
- **GIVEN** u1 sin bono
- **WHEN** u1 devuelve una bici tras 31 min
- **THEN** recargoCent = 0

#### Scenario: HU-304 CA7 El bono no elimina el recargo
- **GIVEN** u2 con BONO_PLUS
- **WHEN** u2 devuelve un patinete tras 4 h 10 min
- **THEN** recargoCent = 500

#### Scenario: HU-304 CA8 Incidencia GRAVE en el viaje en curso
- **GIVEN** u1 con un préstamo en curso de más de 4 h con una incidencia GRAVE sobre el vehículo
- **WHEN** u1 devuelve el vehículo
- **THEN** importeCent = 0, recargoCent = 0 y el préstamo no es excedido
