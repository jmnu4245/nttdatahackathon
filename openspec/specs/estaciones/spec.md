# estaciones Specification

## Purpose

TBD - created by archiving change e1-estaciones-flota. Update Purpose after archive.

## Requirements

### Requirement: Listado de estaciones activas
`GET /api/estaciones` SHALL devolver solo estaciones con `activa = true`, cada una con exactamente `id`, `nombre`, `capacidad`, `bicisDisponibles`, `patinetesDisponibles`, `docksLibres` y `semaforo`, sin campo `vehiculos`, ordenadas por nombre en castellano (Á como A).

#### Scenario: HU-002 CA1 Solo estaciones activas
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones
- **THEN** recibo 8 estaciones y ST-09 no aparece

#### Scenario: HU-002 CA2 Contrato de resumen
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones
- **THEN** cada elemento tiene exactamente id, nombre, capacidad, bicisDisponibles, patinetesDisponibles, docksLibres y semaforo
- **AND** ningún elemento contiene el campo vehiculos

#### Scenario: HU-002 CA4 Orden alfabético en castellano
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones
- **THEN** el orden es Acceso Camino de Vera, Ágora, Área Deportiva, Biblioteca General, CPI, ETSA, ETSID, ETSINF

### Requirement: Cálculo de disponibilidad y docks
`docksLibres` MUST ser `capacidad` menos los vehículos presentes (DISPONIBLE, RESERVADO, AVERIADO; no EN_USO). `bicisDisponibles` y `patinetesDisponibles` SHALL contar solo vehículos DISPONIBLE.

#### Scenario: HU-002 CA3 Cifras por estación
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones
- **THEN** ST-01 10/4/2, ST-02 8/3/3, ST-03 9/3/2, ST-04 7/2/3, ST-05 6/2/4, ST-06 10/3/3, ST-07 5/1/6 y ST-08 4/2/9 (bicis, patinetes, docks)

#### Scenario: HU-002 CA5 Docks libres con vehículo averiado
- **GIVEN** que B-060 está AVERIADO en ST-08
- **WHEN** consulto GET /api/estaciones
- **THEN** ST-08 cuenta B-060 como presente (16 - 7 = 9 docksLibres)
- **AND** no lo cuenta en bicisDisponibles (4)

#### Scenario: HU-002 CA6 Vehículo en uso
- **GIVEN** los datos semilla con ST-01 en 10, 4 y docksLibres 2
- **WHEN** B-001 pasa a EN_USO con estacionId null y consulto GET /api/estaciones
- **THEN** ST-01 muestra bicisDisponibles 9, patinetesDisponibles 4 y docksLibres 3
- **AND** B-001 no cuenta como presente ni disponible en ninguna estación

#### Scenario: HU-002 CA7 Vehículo reservado
- **GIVEN** los datos semilla
- **WHEN** B-001 pasa a RESERVADO en ST-01 y consulto GET /api/estaciones
- **THEN** ST-01 muestra bicisDisponibles 9 y docksLibres 2

### Requirement: Semáforo de estación
El `semaforo` SHALL ser `LLENA` si `docksLibres = 0`; en otro caso `VACIA` si no hay vehículos DISPONIBLE; en otro caso `NORMAL`. Se basa en `estado = DISPONIBLE`, no en `reservable`.

#### Scenario: HU-003 CA1 Estación normal
- **GIVEN** los datos semilla (ST-01 con 14 presentes, capacidad 16)
- **WHEN** consulto GET /api/estaciones
- **THEN** el semáforo de ST-01 es NORMAL

#### Scenario: HU-003 CA2 Vacía sin ningún vehículo físico
- **GIVEN** una estación activa con 0 presentes y docksLibres = capacidad
- **WHEN** consulto GET /api/estaciones
- **THEN** su semáforo es VACIA

#### Scenario: HU-003 CA3 Vacía con vehículos no disponibles
- **GIVEN** una estación de capacidad 16 con 2 vehículos AVERIADO o RESERVADO, 0 DISPONIBLE y docksLibres 14
- **WHEN** consulto GET /api/estaciones
- **THEN** su semáforo es VACIA

#### Scenario: HU-003 CA4 Estación llena
- **GIVEN** una estación activa con docksLibres 0 y al menos un DISPONIBLE
- **WHEN** consulto GET /api/estaciones
- **THEN** su semáforo es LLENA

#### Scenario: HU-003 CA5 Vacía y llena a la vez
- **GIVEN** una estación con docksLibres 0 y todos sus vehículos RESERVADO o AVERIADO
- **WHEN** consulto GET /api/estaciones
- **THEN** su semáforo es LLENA

#### Scenario: HU-003 CA6 Un solo disponible
- **GIVEN** una estación activa con exactamente 1 DISPONIBLE y docksLibres > 0
- **WHEN** consulto GET /api/estaciones
- **THEN** su semáforo es NORMAL

#### Scenario: HU-003 CA7 Último dock libre
- **GIVEN** una estación activa con docksLibres 1 y vehículos DISPONIBLES
- **WHEN** consulto GET /api/estaciones
- **THEN** su semáforo es NORMAL

#### Scenario: HU-003 CA8 Solo patinetes de batería baja disponibles
- **GIVEN** una estación con docksLibres > 0 cuyos únicos DISPONIBLE son patinetes con batería < 20
- **WHEN** consulto GET /api/estaciones
- **THEN** su semáforo es NORMAL

### Requirement: Ficha de estación
`GET /api/estaciones/:id` SHALL devolver los campos del resumen más `vehiculos` (todos los presentes, ordenados por id), cada uno con `id`, `tipo`, `estado`, `bateria`, `reservable` y `bateriaBaja`. Si la estación no existe o está inactiva MUST responder 404 `{ code: "ESTACION_NO_ENCONTRADA", message }` en castellano.

#### Scenario: HU-004 CA1 Ficha con avería
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones/ST-08
- **THEN** bicisDisponibles 4, patinetesDisponibles 2 y docksLibres 9
- **AND** vehiculos contiene 7 elementos, entre ellos B-060 AVERIADO

#### Scenario: HU-004 CA2 Forma de la respuesta
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones/ST-01
- **THEN** la respuesta contiene id, nombre, capacidad, bicisDisponibles, patinetesDisponibles, docksLibres, semaforo y vehiculos
- **AND** cada vehículo contiene id, tipo, estado, bateria, reservable y bateriaBaja

#### Scenario: HU-004 CA3 Orden por id
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones/ST-01
- **THEN** vehiculos tiene 14 elementos en orden B-001..B-010, P-001..P-004

#### Scenario: HU-004 CA4 Estación inactiva
- **GIVEN** que ST-09 tiene activa = false
- **WHEN** consulto GET /api/estaciones/ST-09
- **THEN** recibo 404 con code ESTACION_NO_ENCONTRADA y un message en castellano

#### Scenario: HU-004 CA5 Estación inexistente
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/estaciones/ST-99
- **THEN** recibo 404 con code ESTACION_NO_ENCONTRADA y un message en castellano
