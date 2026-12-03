# seed Specification

## Purpose

TBD - created by archiving change e1-estaciones-flota. Update Purpose after archive.

## Requirements

### Requirement: Seed canónico de estaciones y flota
El comando `npm run seed` SHALL cargar 9 estaciones (ST-01..ST-09, ST-09 con `activa = false`), 60 bicis (B-001..B-060) y 20 patinetes (P-001..P-020) con el reparto, estados y baterías definidos en E1.

#### Scenario: HU-001 CA1 Carga de estaciones
- **GIVEN** una base de datos vacía
- **WHEN** se ejecuta `npm run seed`
- **THEN** existen 9 estaciones, 8 con activa = true y ST-09 con activa = false
- **AND** la suma de capacidad de las estaciones activas es 112

#### Scenario: HU-001 CA2 Carga de flota
- **GIVEN** una base de datos vacía
- **WHEN** se ejecuta `npm run seed`
- **THEN** existen 60 bicis y 20 patinetes
- **AND** todos están DISPONIBLE salvo B-060, que está AVERIADO

#### Scenario: HU-001 CA3 Batería de patinetes
- **GIVEN** los datos semilla cargados
- **WHEN** se consultan las baterías
- **THEN** P-001 = 100, P-002 = 96, P-008 = 72, P-016 = 40 (100 - 4*(n-1) hasta P-016)
- **AND** P-017 = 20, P-018 = 19, P-019 = 10 y P-020 = 5
- **AND** las bicis tienen batería null

#### Scenario: HU-001 CA4 Reparto por estación
- **GIVEN** los datos semilla cargados
- **WHEN** se cuenta por estación
- **THEN** ST-01 10 bicis B-001..B-010 y 4 patinetes P-001..P-004; ST-02 8 (B-011..B-018) y 3 (P-005..P-007); ST-03 9 (B-019..B-027) y 3 (P-008..P-010); ST-04 7 (B-028..B-034) y 2 (P-011..P-012)
- **AND** ST-05 6 (B-035..B-040) y 2 (P-013..P-014); ST-06 10 (B-041..B-050) y 3 (P-015..P-017); ST-07 5 (B-051..B-055) y 1 (P-018); ST-08 5 (B-056..B-060) y 2 (P-019..P-020)

#### Scenario: HU-001 CA5 Estación inactiva sin vehículos
- **GIVEN** los datos semilla cargados
- **WHEN** se consultan los vehículos de ST-09
- **THEN** ST-09 no tiene vehículos

#### Scenario: HU-001 CA6 Ubicación del vehículo averiado
- **GIVEN** los datos semilla cargados
- **WHEN** se consulta B-060
- **THEN** B-060 está AVERIADO y su estacionId es ST-08

### Requirement: Usuarios demo sembrados
El seed MUST crear los usuarios u1 Laia Ferrer (USUARIO), u2 Marc Soler (USUARIO), u3 Nerea Climent (USUARIO), u4 Pau Gisbert (OPERARIO) y u5 Joan Martí (GESTOR), y NO SHALL cargar bonos ni préstamos (pertenecen a E3).

#### Scenario: HU-001 CA7 Usuarios demo de E0
- **GIVEN** una base de datos vacía
- **WHEN** se ejecuta `npm run seed`
- **THEN** existen los usuarios u1..u5 con los nombres y roles indicados
- **AND** no se cargan bonos ni préstamos de u2 y u3

### Requirement: Seed idempotente
Ejecutar `npm run seed` varias veces SHALL NOT duplicar datos ni fallar.

#### Scenario: HU-001 CA8 Idempotencia del seed
- **GIVEN** los datos semilla ya cargados
- **WHEN** se ejecuta `npm run seed` por segunda vez
- **THEN** siguen existiendo 9 estaciones, 80 vehículos y 5 usuarios, sin duplicados ni errores

### Requirement: Autoseed en desarrollo
`npm run dev` SHALL ejecutar el seed antes de atender peticiones solo si la base de datos está vacía, y MUST NOT recargar una BD con datos.

#### Scenario: HU-001 CA9 Seed automático en dev con BD vacía
- **GIVEN** una base de datos vacía
- **WHEN** se ejecuta `npm run dev`
- **THEN** se cargan los datos semilla antes de atender peticiones

#### Scenario: HU-001 CA10 Dev no recarga una BD con datos
- **GIVEN** una base de datos con datos semilla en la que B-001 está EN_USO
- **WHEN** se ejecuta `npm run dev`
- **THEN** el estado de B-001 sigue siendo EN_USO
