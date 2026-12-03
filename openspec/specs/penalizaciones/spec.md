# penalizaciones Specification

## Purpose

TBD - created by archiving change e3-tarifas-bonos-penalizaciones. Update Purpose after archive.

## Requirements

### Requirement: Bloqueo por excesos repetidos
El sistema SHALL bloquear 7 días desde el último exceso al usuario con 2 o más préstamos `excedido` en 30 días inclusivos, persistiendo `usuarios.bloqueado_hasta`, de modo que desbloquear responda 409 `USUARIO_BLOQUEADO`. La fecha del exceso MUST ser `fin` (o la detección por mantenimiento). Con 3 o más se renueva a `ultimoExceso + 7d`. Un viaje sin cobro por GRAVE (E4 R7) MUST NOT contar como exceso.

#### Scenario: HU-305 CA1 Bloqueo de u3
- **GIVEN** u3 con excesos devueltos el 2026-11-02 a las 14:30 y el 2026-11-20 a las 14:30
- **WHEN** se calcula su bloqueo
- **THEN** u3 está bloqueada hasta el 2026-11-27 a las 14:30

#### Scenario: HU-305 CA2 Desbloquear estando bloqueada
- **GIVEN** el reloj en 2026-11-25 y u3 bloqueada
- **WHEN** u3 hace POST /api/vehiculos/:id/desbloquear
- **THEN** responde 409 con code USUARIO_BLOQUEADO

#### Scenario: HU-305 CA3 Bloqueo terminado
- **GIVEN** el reloj en 2026-11-27 a las 14:31 y u3 con los mismos excesos
- **WHEN** u3 intenta desbloquear un vehículo
- **THEN** no se rechaza por USUARIO_BLOQUEADO

#### Scenario: HU-305 CA4 Un solo exceso no bloquea
- **GIVEN** u1 con un único exceso hace 5 días
- **WHEN** u1 intenta desbloquear un vehículo
- **THEN** no se rechaza por USUARIO_BLOQUEADO

#### Scenario: HU-305 CA5 Dos excesos fuera de la ventana
- **GIVEN** u1 con excesos el 2026-09-01 y el 2026-11-20
- **WHEN** se calcula su bloqueo
- **THEN** u1 no está bloqueado

#### Scenario: HU-305 CA6 El segundo exceso activa el bloqueo al devolver
- **GIVEN** u1 con un exceso el 2026-11-20 y el reloj en 2026-12-01
- **WHEN** u1 devuelve un préstamo excedido a las 10:00
- **THEN** u1 queda bloqueado hasta el 2026-12-08 a las 10:00

#### Scenario: HU-305 CA7 Frontera de 30 días
- **GIVEN** u1 con un exceso el 2026-11-01 a las 10:00
- **WHEN** devuelve un segundo exceso el 2026-12-01 a las 10:00
- **THEN** cuenta como segundo exceso y u1 queda bloqueado hasta el 2026-12-08 a las 10:00

#### Scenario: HU-305 CA8 Tres excesos
- **GIVEN** u1 con tres excesos dentro de la ventana de 30 días
- **WHEN** se calcula su bloqueo
- **THEN** el bloqueo se renueva hasta fechaUltimoExceso + 7 días

#### Scenario: HU-305 CA9 Fecha del exceso por hora de devolución
- **GIVEN** un préstamo excedido iniciado el 2026-11-19 a las 22:00 y devuelto el 2026-11-20 a las 12:00
- **WHEN** se calcula su fecha de exceso
- **THEN** es el 2026-11-20 a las 12:00

#### Scenario: HU-305 CA10 Viaje con incidencia GRAVE no cuenta
- **GIVEN** u1 con un exceso previo en los últimos 30 días y un viaje en curso de más de 4 h con una incidencia GRAVE
- **WHEN** u1 devuelve el vehículo
- **THEN** el viaje no cuenta como excedido y u1 no queda bloqueado
