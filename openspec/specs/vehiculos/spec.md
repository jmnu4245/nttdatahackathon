# vehiculos Specification

## Purpose

TBD - created by archiving change e1-estaciones-flota. Update Purpose after archive.

## Requirements

### Requirement: Búsqueda de vehículos con filtros combinables
`GET /api/vehiculos` SHALL aceptar `tipo` (BICI/PATINETE), `estacionId`, `soloDisponibles` (true/false, por defecto false) y `bateriaMin` (entero 0-100), combinados con Y, devolviendo `id`, `tipo`, `estacionId`, `estado`, `bateria`, `reservable` y `bateriaBaja` ordenados por id. `bateriaMin` SHALL devolver solo patinetes. Los vehículos de estaciones inactivas MUST NOT devolverse.

#### Scenario: HU-005 CA1 Filtro por tipo y batería
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE&bateriaMin=20
- **THEN** recibo P-001 a P-017 y P-018, P-019 y P-020 no aparecen

#### Scenario: HU-005 CA2 Bicis con batería mínima
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=BICI&bateriaMin=50
- **THEN** recibo una lista vacía

#### Scenario: HU-005 CA3 bateriaMin sin tipo
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?bateriaMin=50
- **THEN** solo recibo patinetes, ninguna bici

#### Scenario: HU-005 CA4 bateriaMin = 0
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?bateriaMin=0
- **THEN** recibo los 20 patinetes y 0 bicis

#### Scenario: HU-005 CA5 bateriaMin = 100
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?bateriaMin=100
- **THEN** recibo solo P-001

#### Scenario: HU-005 CA6 Tipo, estación y disponibilidad
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=BICI&estacionId=ST-08&soloDisponibles=true
- **THEN** recibo B-056 a B-059 y no B-060

#### Scenario: HU-005 CA7 Los cuatro filtros
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06&bateriaMin=40&soloDisponibles=true
- **THEN** recibo P-015 (44) y P-016 (40) y P-017 (20) no aparece

#### Scenario: HU-005 CA8 soloDisponibles omitido
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=BICI&estacionId=ST-08
- **THEN** recibo B-056 a B-060 incluido B-060 AVERIADO, idéntico a soloDisponibles=false

#### Scenario: HU-005 CA10 Vehículos de estación inactiva
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?estacionId=ST-09
- **THEN** recibo 200 con una lista vacía

#### Scenario: HU-005 CA11 Sin filtros
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos
- **THEN** recibo 80 vehículos ordenados por id (B-001..B-060, P-001..P-020)

#### Scenario: HU-005 CA20 Vehículo EN_USO sin filtros
- **GIVEN** los datos semilla con B-001 EN_USO sin estación
- **WHEN** consulto GET /api/vehiculos
- **THEN** B-001 aparece con estado EN_USO y estacionId null

#### Scenario: HU-005 CA21 EN_USO desaparece con soloDisponibles
- **GIVEN** los datos semilla con B-001 EN_USO
- **WHEN** consulto GET /api/vehiculos?soloDisponibles=true
- **THEN** B-001 no aparece

#### Scenario: HU-005 CA22 EN_USO desaparece al filtrar por estación
- **GIVEN** los datos semilla con B-001 EN_USO
- **WHEN** consulto GET /api/vehiculos?estacionId=ST-01
- **THEN** B-001 no aparece

### Requirement: Validación de parámetros de búsqueda
Los valores inválidos de `tipo`, `soloDisponibles` o `bateriaMin` SHALL responder 422 con `{ code: "PARAMETRO_INVALIDO", message }` en castellano.

#### Scenario: HU-005 CA9 soloDisponibles inválido
- **GIVEN** cualquier estado de datos
- **WHEN** consulto GET /api/vehiculos?soloDisponibles=abc
- **THEN** recibo 422 con code PARAMETRO_INVALIDO y message en castellano

#### Scenario: HU-005 CA12 Batería fuera de rango
- **GIVEN** cualquier estado de datos
- **WHEN** consulto GET /api/vehiculos?bateriaMin=150
- **THEN** recibo 422 con code PARAMETRO_INVALIDO y message en castellano

#### Scenario: HU-005 CA13 Batería negativa o no numérica
- **GIVEN** cualquier estado de datos
- **WHEN** consulto GET /api/vehiculos?bateriaMin=-1 o bateriaMin=abc
- **THEN** recibo 422 con code PARAMETRO_INVALIDO y message en castellano

#### Scenario: HU-005 CA14 Tipo desconocido
- **GIVEN** cualquier estado de datos
- **WHEN** consulto GET /api/vehiculos?tipo=MOTO
- **THEN** recibo 422 con code PARAMETRO_INVALIDO y message en castellano

### Requirement: Batería baja y reservable
La API SHALL devolver `bateriaBaja = true` si y solo si el vehículo es patinete con `bateria < 20` (0 incluido), y `reservable = (estado === 'DISPONIBLE') && !bateriaBaja`. La API MUST NOT devolver texto de aviso.

#### Scenario: HU-006 CA1 Patinete bajo el umbral
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
- **THEN** P-018 (19) tiene reservable = false y bateriaBaja = true

#### Scenario: HU-006 CA2 Patinete en el umbral
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE&estacionId=ST-06
- **THEN** P-017 (20) tiene reservable = true y bateriaBaja = false

#### Scenario: HU-006 CA3 Batería 0
- **GIVEN** un patinete con batería 0
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE
- **THEN** aparece con reservable = false y bateriaBaja = true

#### Scenario: HU-006 CA4 Patinetes bajo el umbral siguen visibles
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE
- **THEN** P-018, P-019 y P-020 aparecen con reservable = false y bateriaBaja = true
- **AND** P-001 a P-017 con reservable = true y bateriaBaja = false

#### Scenario: HU-006 CA5 Bicis
- **GIVEN** una bici DISPONIBLE (B-001)
- **WHEN** consulto GET /api/vehiculos?tipo=BICI
- **THEN** B-001 tiene reservable = true, bateria = null y bateriaBaja = false

#### Scenario: HU-006 CA6 Contrato sin texto
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE&estacionId=ST-07
- **THEN** P-018 incluye bateriaBaja booleano y ningún campo de texto de aviso

#### Scenario: HU-006 CA10 Vehículo averiado no reservable
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=BICI&estacionId=ST-08
- **THEN** B-060 tiene reservable = false y bateriaBaja = false
- **AND** B-056 a B-059 tienen reservable = true

#### Scenario: HU-006 CA11 Vehículo reservado no reservable
- **GIVEN** un vehículo RESERVADO sin batería baja
- **WHEN** consulto GET /api/vehiculos
- **THEN** tiene reservable = false y bateriaBaja = false

#### Scenario: HU-006 CA12 Patinete DISPONIBLE con batería baja
- **GIVEN** los datos semilla
- **WHEN** consulto GET /api/vehiculos?tipo=PATINETE&estacionId=ST-08
- **THEN** P-019 y P-020 tienen estado DISPONIBLE, bateriaBaja = true y reservable = false
