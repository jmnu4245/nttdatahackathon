# bonos Specification

## Purpose

TBD - created by archiving change e3-tarifas-bonos-penalizaciones. Update Purpose after archive.

## Requirements

### Requirement: Contratar un bono
`POST /api/usuarios/:id/bonos` con `{ tipo, desde }` SHALL crear un bono con `hasta = desde + 29 días` y responder 201. Errores sin efectos, en este orden: 422 `USUARIO_NO_ENCONTRADO`, 403 `NO_ES_TITULAR`, 422 `PARAMETRO_INVALIDO`, 422 `FECHA_NO_PERMITIDA` (`desde` anterior a hoy), 409 `BONO_YA_ACTIVO` (solape con bono vigente o futuro; los caducados no bloquean).

#### Scenario: HU-306 CA1 Contratación correcta
- **GIVEN** el reloj en 2026-12-01 y u1 sin bono
- **WHEN** u1 hace POST /api/usuarios/u1/bonos con tipo PLUS y desde 2026-12-01
- **THEN** responde 201 con tipo PLUS, desde 2026-12-01 y hasta 2026-12-30

#### Scenario: HU-306 CA2 Inicio futuro
- **GIVEN** el reloj en 2026-12-01 y u1 sin bono
- **WHEN** u1 contrata un bono BASICO con desde 2026-12-10
- **THEN** responde 201 con hasta 2027-01-08

#### Scenario: HU-306 CA3 Fecha pasada
- **GIVEN** el reloj en 2026-12-01
- **WHEN** u1 contrata un bono PLUS con desde 2026-11-30
- **THEN** responde 422 con code FECHA_NO_PERMITIDA y no se crea el bono

#### Scenario: HU-306 CA4 Solapado con uno vigente
- **GIVEN** u2 con BONO_PLUS hasta el 2026-12-14
- **WHEN** u2 contrata un bono BASICO con desde 2026-12-10
- **THEN** responde 409 con code BONO_YA_ACTIVO

#### Scenario: HU-306 CA5 Mismo día de fin
- **GIVEN** u2 con BONO_PLUS hasta el 2026-12-14
- **WHEN** u2 contrata un bono con desde 2026-12-14
- **THEN** responde 409 con code BONO_YA_ACTIVO

#### Scenario: HU-306 CA6 Día siguiente al fin
- **GIVEN** u2 con BONO_PLUS hasta el 2026-12-14
- **WHEN** u2 contrata un bono con desde 2026-12-15
- **THEN** responde 201 con hasta 2027-01-13

#### Scenario: HU-306 CA7 Solapamiento con bono futuro
- **GIVEN** u1 con un bono desde el 2026-12-20 hasta el 2027-01-18
- **WHEN** u1 contrata un bono con desde 2026-12-01
- **THEN** responde 409 con code BONO_YA_ACTIVO

#### Scenario: HU-306 CA8 Bono caducado no bloquea
- **GIVEN** el reloj en 2026-12-01 y u3 con BONO_BASICO caducado
- **WHEN** u3 contrata un bono PLUS con desde 2026-12-01
- **THEN** responde 201

#### Scenario: HU-306 CA9 Bono de otro usuario
- **GIVEN** X-User-Id u1
- **WHEN** hace POST /api/usuarios/u2/bonos con tipo BASICO y desde 2026-12-01
- **THEN** responde 403 con code NO_ES_TITULAR y no se crea el bono

#### Scenario: HU-306 CA10 Prioridad de errores
- **GIVEN** X-User-Id u1
- **WHEN** hace POST /api/usuarios/u2/bonos con desde 2026-11-30
- **THEN** responde 403 con code NO_ES_TITULAR

#### Scenario: HU-306 CA11 Fin de mes
- **GIVEN** el reloj en 2027-01-31 y un usuario sin bono
- **WHEN** contrata un bono con desde 2027-01-31
- **THEN** hasta = 2027-03-01

#### Scenario: HU-306 CA12 Tipo inválido
- **GIVEN** X-User-Id u1
- **WHEN** hace POST /api/usuarios/u1/bonos con tipo BONO_PLUS
- **THEN** responde 422 con code PARAMETRO_INVALIDO y no se crea el bono

#### Scenario: HU-306 CA13 Fecha inválida
- **GIVEN** X-User-Id u1
- **WHEN** hace POST /api/usuarios/u1/bonos con desde 01/12/2026
- **THEN** responde 422 con code PARAMETRO_INVALIDO y no se crea el bono

#### Scenario: HU-306 CA14 Usuario de la cabecera inexistente
- **GIVEN** X-User-Id u99
- **WHEN** hace POST /api/usuarios/u1/bonos con tipo PLUS y desde 2026-12-01
- **THEN** responde 422 con code USUARIO_NO_ENCONTRADO

### Requirement: Datos semilla de bonos y excesos
`npm run seed` MUST cargar de forma idempotente el bono PLUS de u2 (2026-11-15 a 2026-12-14), el bono BASICO de u3 (2026-11-01 a 2026-11-30), y dos préstamos `FINALIZADO` excedidos de u3 (B-001 el 2026-11-02 y B-002 el 2026-11-20, de 10:00 a 14:30) con recargoCent = 500 y bonoAplicado = BASICO, con bloqueo de u3 hasta el 2026-11-27 14:30. u1, u4 y u5 SHALL NOT tener bonos ni excedidos.

#### Scenario: HU-300 CA1 Bono de u2
- **GIVEN** una base de datos con los usuarios de E0
- **WHEN** se ejecuta npm run seed
- **THEN** u2 tiene un bono PLUS con desde 2026-11-15 y hasta 2026-12-14

#### Scenario: HU-300 CA2 Bono caducado de u3
- **GIVEN** una base de datos con los usuarios de E0
- **WHEN** se ejecuta npm run seed
- **THEN** u3 tiene un bono BASICO con desde 2026-11-01 y hasta 2026-11-30

#### Scenario: HU-300 CA3 u1 sin bono
- **GIVEN** los datos semilla cargados
- **WHEN** se consultan los bonos de u1
- **THEN** u1 no tiene ningún bono

#### Scenario: HU-300 CA4 Excesos de u3
- **GIVEN** los datos semilla cargados
- **WHEN** se consultan los préstamos de u3
- **THEN** u3 tiene exactamente 2 préstamos finalizados excedidos (B-001 2026-11-02 y B-002 2026-11-20, 10:00-14:30) con recargoCent = 500 y bonoAplicado = BASICO
- **AND** el bloqueo de u3 es hasta 2026-11-27 14:30

#### Scenario: HU-300 CA5 Resto sin excesos
- **GIVEN** los datos semilla cargados
- **WHEN** se consultan los préstamos
- **THEN** u1, u2, u4 y u5 no tienen préstamos excedidos

#### Scenario: HU-300 CA6 Idempotencia
- **GIVEN** los datos semilla ya cargados
- **WHEN** se ejecuta npm run seed por segunda vez
- **THEN** u2 tiene 1 bono, u3 tiene 1 bono y 2 préstamos excedidos, sin duplicados ni errores
