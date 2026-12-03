# ui-catalogo Specification

## Purpose

TBD - created by archiving change e1-estaciones-flota. Update Purpose after archive.

## Requirements

### Requirement: Pantalla de listado de estaciones
La pantalla principal SHALL mostrar cada estación activa con nombre, bicis, patinetes, docks libres, semáforo (texto VACIA/NORMAL/LLENA siempre visible, contraste >= 4,5:1) y botón "Ver", con estados de carga y error.

#### Scenario: HU-002 CA8 Interfaz de listado
- **GIVEN** que abro la pantalla principal
- **WHEN** carga el listado
- **THEN** veo cada estación activa con nombre, bicis, patinetes, docks libres, semáforo y un botón "Ver"

#### Scenario: HU-002 CA9 Estado de carga
- **GIVEN** que la petición a /api/estaciones está en curso
- **WHEN** se renderiza la pantalla
- **THEN** muestra "Cargando estaciones..."

#### Scenario: HU-002 CA10 Estado de error
- **GIVEN** que GET /api/estaciones falla
- **WHEN** se renderiza la pantalla
- **THEN** muestra "No se han podido cargar las estaciones" y un botón "Reintentar"
- **AND** no muestra un listado vacío

#### Scenario: HU-003 CA9 Semáforo en el listado de la UI
- **GIVEN** que abro la pantalla principal
- **WHEN** se muestra cada estación
- **THEN** el texto VACIA, NORMAL o LLENA es visible junto al indicador de color
- **AND** color y texto cumplen contraste 4,5:1

### Requirement: Ficha de estación en la web
La ruta `/estaciones/:id` SHALL mostrar la ficha con sus vehículos, enlace "Volver al listado", y gestionar inexistente/inactiva, carga y error.

#### Scenario: HU-004 CA6 Navegar desde el listado
- **GIVEN** que estoy en el listado
- **WHEN** pulso "Ver" en una estación
- **THEN** accedo a su ficha con sus vehículos

#### Scenario: HU-004 CA7 Volver al listado
- **GIVEN** que estoy en la ficha de ST-01
- **WHEN** pulso "Volver al listado"
- **THEN** regreso a la pantalla principal

#### Scenario: HU-004 CA8 URL inexistente o inactiva
- **GIVEN** que abro /estaciones/ST-09 o /estaciones/ST-99
- **WHEN** la API responde 404
- **THEN** veo "Estación no encontrada" y un enlace "Volver al listado" sin datos de estación

#### Scenario: HU-004 CA9 Carga y error de la ficha
- **GIVEN** que la petición de la ficha está en curso
- **WHEN** se renderiza
- **THEN** veo "Cargando estación..."
- **AND** si falla con error distinto de 404 veo "No se ha podido cargar la estación" y un botón "Reintentar"

### Requirement: Filtros y tabla de vehículos
La pantalla principal SHALL ofrecer los filtros Tipo, Estación (solo las 8 activas), Batería ≥ y "Solo disponibles", cada uno con label. Con al menos un filtro aplicado SHALL mostrar entre los filtros y el listado una tabla "Vehículos" (id, tipo, estación, estado, batería); sin filtros no se muestra.

#### Scenario: HU-005 CA15 Interfaz de filtros
- **GIVEN** que estoy en la pantalla principal
- **WHEN** se renderiza
- **THEN** dispongo de Tipo, Estación, Batería ≥ y "Solo disponibles" con label
- **AND** Estación solo ofrece las 8 estaciones activas

#### Scenario: HU-005 CA16 Tabla de resultados
- **GIVEN** la pantalla principal con el listado
- **WHEN** aplico Tipo = Patinete y Batería ≥ 20
- **THEN** aparece bajo los filtros y sobre el listado la tabla "Vehículos" con 17 filas

#### Scenario: HU-005 CA17 Sin filtros no hay tabla
- **GIVEN** la pantalla principal sin filtros
- **WHEN** se renderiza
- **THEN** no se muestra la tabla "Vehículos"

#### Scenario: HU-005 CA18 Resultados vacíos
- **GIVEN** que aplico Tipo = Bici y Batería ≥ 50
- **WHEN** la API devuelve lista vacía
- **THEN** se muestra "No hay vehículos que cumplan los filtros"

#### Scenario: HU-005 CA19 Carga y error de la búsqueda
- **GIVEN** que la búsqueda está en curso
- **WHEN** se renderiza
- **THEN** veo "Buscando vehículos..."
- **AND** si la API devuelve 422 o falla veo el message recibido o "No se ha podido realizar la búsqueda"

### Requirement: Aviso de batería baja en la UI
La UI SHALL mostrar el texto "Batería baja" en tabla y ficha según `bateriaBaja` de la API, sin derivarlo de `bateria`, como texto visible y no solo color.

#### Scenario: HU-006 CA7 Aviso en la búsqueda
- **GIVEN** que filtro Tipo = Patinete
- **WHEN** se muestra la tabla "Vehículos"
- **THEN** P-018, P-019 y P-020 muestran "Batería baja" y P-001 a P-017 no

#### Scenario: HU-006 CA8 Aviso en la ficha
- **GIVEN** que abro la ficha de ST-07
- **WHEN** se muestra P-018
- **THEN** su fila muestra "Batería baja" como texto y figura como no reservable

#### Scenario: HU-006 CA9 Sin aviso en bicis
- **GIVEN** que abro la ficha de ST-01
- **WHEN** se muestran B-001 a B-010
- **THEN** ninguna muestra "Batería baja"

### Requirement: Selector de usuario demo
La cabecera SHALL incluir un selector "Usuario" accesible poblado con `GET /api/usuarios`, por defecto u1, persistido en `localStorage`, y todas las peticiones a `/api` MUST enviar la cabecera `X-User-Id`. No SHALL haber contraseña ni token.

#### Scenario: HU-007 CA1 Selector visible
- **GIVEN** que abro cualquier pantalla
- **WHEN** se renderiza la cabecera
- **THEN** muestra un selector "Usuario" con label accesible

#### Scenario: HU-007 CA2 Opciones del selector
- **GIVEN** los usuarios semilla
- **WHEN** abro el selector
- **THEN** veo Laia Ferrer, Marc Soler, Nerea Climent, Pau Gisbert y Joan Martí

#### Scenario: HU-007 CA3 Usuario por defecto
- **GIVEN** que abro la aplicación por primera vez
- **WHEN** se renderiza
- **THEN** el selector muestra a Laia Ferrer (u1)

#### Scenario: HU-007 CA4 Cambio de usuario
- **GIVEN** que el selector muestra a Laia Ferrer
- **WHEN** elijo a Marc Soler
- **THEN** el selector muestra a Marc Soler (u2)
- **AND** la selección se mantiene al navegar entre listado y ficha

#### Scenario: HU-007 CA5 Sin autenticación
- **GIVEN** que cambio de usuario
- **WHEN** se aplica el cambio
- **THEN** no se pide contraseña ni se emite token

#### Scenario: HU-007 CA6 Error al cargar usuarios
- **GIVEN** que la lista de usuarios no se puede cargar
- **WHEN** se renderiza la cabecera
- **THEN** el selector muestra "Usuarios no disponibles" y el resto de la pantalla sigue funcionando

#### Scenario: HU-007 CA7 Carga de usuarios desde la API
- **GIVEN** los usuarios semilla
- **WHEN** la aplicación arranca
- **THEN** consulta GET /api/usuarios para poblar el selector

#### Scenario: HU-007 CA8 Persistencia en localStorage
- **GIVEN** que elijo a Marc Soler (u2)
- **WHEN** recargo la página
- **THEN** el selector sigue mostrando a Marc Soler y la selección está en localStorage

#### Scenario: HU-007 CA9 Cabecera X-User-Id
- **GIVEN** que el selector muestra a Marc Soler (u2)
- **WHEN** la aplicación realiza una petición a /api/...
- **THEN** incluye la cabecera X-User-Id con valor u2

#### Scenario: HU-007 CA10 Usuario guardado inexistente
- **GIVEN** que localStorage contiene un id que no existe en GET /api/usuarios
- **WHEN** abro la aplicación
- **THEN** el selector vuelve a u1 (Laia Ferrer)
