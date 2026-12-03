# cuenta Specification

## Purpose

TBD - created by archiving change e3-tarifas-bonos-penalizaciones. Update Purpose after archive.

## Requirements

### Requirement: Consulta de Mi cuenta
`GET /api/usuarios/:id/cuenta` SHALL responder 200 con `bono` vigente, `viajeEnCurso`, `bloqueo`, `pagadoHoyCent` (sin recargo), `topeDiarioCent = 600`, `excesos30dias` e `historial` (más reciente primero, con `totalCent`). MUST responder 422 `USUARIO_NO_ENCONTRADO` si la cabecera no existe y 403 `NO_ES_TITULAR` si `X-User-Id !== :id`, antes que cualquier otro error.

#### Scenario: HU-307 CA1 Sin actividad
- **GIVEN** el reloj en 2026-12-01 y u1 sin bono ni préstamos
- **WHEN** u1 hace GET /api/usuarios/u1/cuenta
- **THEN** responde 200 con bono null, viajeEnCurso null, bloqueo null, pagadoHoyCent 0, topeDiarioCent 600 e historial vacío

#### Scenario: HU-307 CA2 Con bono
- **GIVEN** u2 con BONO_PLUS del 2026-11-15 al 2026-12-14
- **WHEN** u2 consulta su cuenta
- **THEN** bono es PLUS con desde 2026-11-15 y hasta 2026-12-14

#### Scenario: HU-307 CA3 Bono caducado
- **GIVEN** el reloj en 2026-12-01 y u3 con BONO_BASICO hasta el 2026-11-30
- **WHEN** u3 consulta su cuenta
- **THEN** bono es null

#### Scenario: HU-307 CA4 Bloqueo con fecha de fin
- **GIVEN** el reloj en 2026-11-25 y u3 bloqueada hasta el 2026-11-27 a las 14:30 (Europe/Madrid)
- **WHEN** u3 consulta su cuenta
- **THEN** bloqueo.hasta corresponde al 2026-11-27 14:30 en Europe/Madrid

#### Scenario: HU-307 CA5 Sin bloqueo
- **GIVEN** el reloj en 2026-12-01 y u3 con su bloqueo terminado
- **WHEN** u3 consulta su cuenta
- **THEN** bloqueo es null

#### Scenario: HU-307 CA6 Total pagado hoy
- **GIVEN** u1 con dos préstamos devueltos hoy de importeCent 300 y 200
- **WHEN** u1 consulta su cuenta
- **THEN** pagadoHoyCent = 500 y topeDiarioCent = 600

#### Scenario: HU-307 CA7 Excesos en 30 días
- **GIVEN** u1 con 1 préstamo excedido hace 10 días
- **WHEN** u1 consulta su cuenta
- **THEN** excesos30dias = 1

#### Scenario: HU-307 CA8 Viaje en curso
- **GIVEN** u1 con un préstamo en curso
- **WHEN** u1 consulta su cuenta
- **THEN** viajeEnCurso incluye código, vehículo e inicio y no figura en el historial

#### Scenario: HU-307 CA9 Historial con campos y orden
- **GIVEN** u1 con préstamos devueltos el 2026-11-20 y el 2026-11-23
- **WHEN** u1 consulta su cuenta
- **THEN** el historial va del más reciente al más antiguo e incluye código, vehículo, estaciones de origen y destino, fecha, duración, importeCent, recargoCent, totalCent y bonoAplicado

#### Scenario: HU-307 CA10 Cargos de ayer no cuentan hoy
- **GIVEN** u1 con 500 céntimos pagados el 2026-11-30
- **WHEN** u1 consulta su cuenta el 2026-12-01
- **THEN** pagadoHoyCent = 0

#### Scenario: HU-307 CA11 Cuenta de otro
- **GIVEN** X-User-Id u1
- **WHEN** hace GET /api/usuarios/u2/cuenta
- **THEN** responde 403 con code NO_ES_TITULAR

#### Scenario: HU-307 CA12 Usuario del path inexistente
- **GIVEN** X-User-Id u1
- **WHEN** hace GET /api/usuarios/u99/cuenta
- **THEN** responde 403 con code NO_ES_TITULAR y no devuelve datos

#### Scenario: HU-307 CA13 Usuario de la cabecera inexistente
- **GIVEN** X-User-Id u99
- **WHEN** hace GET /api/usuarios/u99/cuenta
- **THEN** responde 422 con code USUARIO_NO_ENCONTRADO

#### Scenario: HU-307 CA14 El recargo no cuenta en el total pagado hoy
- **GIVEN** u1 con un préstamo devuelto hoy con importeCent 300 y recargoCent 500
- **WHEN** u1 consulta su cuenta
- **THEN** pagadoHoyCent = 300 y el historial muestra recargoCent 500 y totalCent 800
