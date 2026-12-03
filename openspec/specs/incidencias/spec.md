# incidencias Specification

## Purpose

TBD - created by archiving change e4-incidencias-mantenimiento-panel. Update Purpose after archive.

## Requirements

### Requirement: Incidencia semilla
`npm run seed` SHALL cargar exactamente una incidencia FRENOS GRAVE ABIERTA sobre B-060 reportada por u2 el 29-nov-2026 con descripción "Freno trasero sin respuesta", de forma idempotente y sin sobrescribir su estado si ya existe.

#### Scenario: Carga y idempotencia
- **GIVEN** una base de datos vacía
- **WHEN** se ejecuta `npm run seed` dos veces
- **THEN** existe exactamente 1 incidencia con vehiculoId B-060, usuarioId u2, tipo FRENOS, gravedad GRAVE y estado ABIERTA

#### Scenario: Seed no pisa el estado atendido
- **GIVEN** la incidencia de B-060 en EN_REPARACION
- **WHEN** se ejecuta `npm run dev` con la base de datos con datos
- **THEN** la incidencia sigue en EN_REPARACION

### Requirement: Reportar incidencia
El sistema SHALL ofrecer `POST /api/vehiculos/:id/incidencias` con `{ tipo, descripcion }` y MUST responder 201 con la incidencia en estado ABIERTA y la gravedad derivada del tipo (FRENOS y PINCHAZO GRAVE; BATERIA, LUCES, CADENA y OTRO LEVE).

#### Scenario: Reporte leve
- **GIVEN** el reloj en martes 1-dic-2026 09:10 y B-004 DISPONIBLE
- **WHEN** u1 reporta LUCES con "Luz trasera no enciende"
- **THEN** responde 201 con gravedad LEVE, estado ABIERTA, usuarioId u1 y creadaEn 2026-12-01 09:10 (Europe/Madrid)

#### Scenario: Reporte grave
- **GIVEN** B-003 DISPONIBLE
- **WHEN** u1 reporta PINCHAZO con "Rueda delantera pinchada"
- **THEN** responde 201 con gravedad GRAVE y estado ABIERTA

#### Scenario: Tipo fuera del enum o vehículo inexistente
- **GIVEN** un usuario válido
- **WHEN** reporta tipo "RUIDO" sobre B-005, o LUCES sobre X-999
- **THEN** responde 422 `PARAMETRO_INVALIDO` en el primer caso y 404 `VEHICULO_NO_ENCONTRADO` en el segundo

#### Scenario: Reportar sobre vehículo averiado
- **GIVEN** un vehículo AVERIADO o en estación inactiva
- **WHEN** u1 reporta con datos válidos
- **THEN** responde 201

### Requirement: Validación de descripción y tipo
La descripción SHALL tener entre 5 y 200 caracteres tras recortar espacios (R1, `DESCRIPCION_INVALIDA`, 422) y BATERIA MUST reportarse solo sobre un patinete (R2, `TIPO_NO_APLICABLE`, 422). La precedencia SHALL ser R1, R2, R3, R4.

#### Scenario: Descripción corta
- **GIVEN** B-005 DISPONIBLE
- **WHEN** u1 reporta OTRO con "mal"
- **THEN** responde 422 `DESCRIPCION_INVALIDA` y no se crea ninguna incidencia

#### Scenario: Fronteras de longitud
- **GIVEN** B-015 DISPONIBLE
- **WHEN** u1 reporta con descripciones de 4, 5, 200 y 201 caracteres
- **THEN** 4 y 201 dan 422 `DESCRIPCION_INVALIDA`; 5 y 200 dan 201

#### Scenario: Descripción ausente o solo espacios
- **GIVEN** B-016 DISPONIBLE
- **WHEN** u1 reporta sin descripción, con "" o con 6 espacios
- **THEN** responde 422 `DESCRIPCION_INVALIDA`

#### Scenario: Batería en bici y en patinete
- **GIVEN** B-005 (bici) y P-002 (patinete)
- **WHEN** u1 reporta BATERIA sobre cada uno
- **THEN** B-005 responde 422 `TIPO_NO_APLICABLE` y P-002 responde 201 LEVE

#### Scenario: Precedencia de validación
- **GIVEN** B-005 (bici)
- **WHEN** u1 reporta BATERIA con descripción de 3 caracteres
- **THEN** responde 422 `DESCRIPCION_INVALIDA`

### Requirement: Duplicados y límite diario
El sistema SHALL rechazar con 409 `INCIDENCIA_DUPLICADA` el mismo tipo sobre el mismo vehículo si el mismo usuario tiene una incidencia sin resolver, y con 409 `LIMITE_INCIDENCIAS` la sexta incidencia del usuario en el día natural de Europe/Madrid. Un reporte rechazado MUST NOT consumir cupo y `INCIDENCIA_DUPLICADA` SHALL evaluarse antes que `LIMITE_INCIDENCIAS`.

#### Scenario: Duplicada sin resolver
- **GIVEN** u1 con LUCES sobre B-004 ABIERTA o EN_REPARACION
- **WHEN** u1 repite LUCES sobre B-004
- **THEN** responde 409 `INCIDENCIA_DUPLICADA`

#### Scenario: Duplicada ya resuelta o distinta combinación
- **GIVEN** u1 con LUCES sobre B-004 RESUELTA, o sin resolver
- **WHEN** u1 reporta LUCES de nuevo (resuelta), CADENA sobre B-004, LUCES sobre B-007, o u2 reporta LUCES sobre B-004
- **THEN** todos responden 201

#### Scenario: Duplicada frente a la semilla
- **GIVEN** la incidencia semilla FRENOS de u2 sobre B-060
- **WHEN** u2 reporta FRENOS sobre B-060, y luego u1 lo hace
- **THEN** u2 recibe 409 `INCIDENCIA_DUPLICADA` y u1 recibe 201

#### Scenario: Límite de 5 por día
- **GIVEN** el reloj en 1-dic-2026 y u1 con 4 incidencias hoy
- **WHEN** u1 reporta una válida y después otra
- **THEN** la primera responde 201 y la segunda 409 `LIMITE_INCIDENCIAS`

#### Scenario: Límite por usuario y reinicio de día
- **GIVEN** u1 con 5 incidencias el 1-dic-2026
- **WHEN** u2 reporta, y u1 reporta el 2-dic-2026 00:00 (Europe/Madrid)
- **THEN** ambos responden 201

#### Scenario: Frontera de medianoche
- **GIVEN** u1 con 5 incidencias entre 00:00 y 23:59 del 1-dic-2026
- **WHEN** el reloj marca 23:59 y u1 reporta otra
- **THEN** responde 409 `LIMITE_INCIDENCIAS`

#### Scenario: Rechazados no consumen cupo
- **GIVEN** u1 con 4 incidencias hoy
- **WHEN** envía un reporte con "mal", uno duplicado y después uno válido
- **THEN** el último responde 201

#### Scenario: Duplicada antes que límite
- **GIVEN** u1 con 5 incidencias hoy y un nuevo reporte duplicado
- **WHEN** u1 lo envía
- **THEN** responde 409 `INCIDENCIA_DUPLICADA`

### Requirement: Cola de incidencias del operario
`GET /api/incidencias?estado=` SHALL ser accesible solo para OPERARIO (R8, 403 `ROL_NO_AUTORIZADO`), devolver todas las incidencias si no hay `estado` y ordenarlas por gravedad (GRAVE primero), antigüedad y `id` para desempate determinista (R10).

#### Scenario: Cola semilla
- **GIVEN** los datos semilla
- **WHEN** u4 hace GET /api/incidencias?estado=ABIERTA
- **THEN** responde 200 con 1 incidencia: B-060, FRENOS, GRAVE, "Freno trasero sin respuesta", ABIERTA

#### Scenario: Roles no autorizados
- **GIVEN** un usuario u1 o gestor u5
- **WHEN** hace GET /api/incidencias
- **THEN** responde 403 `ROL_NO_AUTORIZADO`

#### Scenario: Orden por gravedad y antigüedad
- **GIVEN** la GRAVE semilla de B-060 (29-nov), una LEVE LUCES de B-004 y una GRAVE de B-003 (1-dic) creada después de la LEVE
- **WHEN** u4 consulta la cola ABIERTA
- **THEN** el orden es B-060, B-003 y después las LEVE por antigüedad

#### Scenario: Empate de creadaEn
- **GIVEN** dos incidencias de igual gravedad y creadaEn idéntico
- **WHEN** u4 consulta la cola varias veces
- **THEN** el orden es el mismo en todas las llamadas

#### Scenario: Filtros
- **GIVEN** incidencias en ABIERTA, EN_REPARACION y RESUELTA
- **WHEN** u4 consulta con estado=EN_REPARACION, estado=RESUELTA sin resultados, sin estado, y estado=CERRADA
- **THEN** devuelve solo las EN_REPARACION, lista vacía 200, todas ordenadas, y 422 `PARAMETRO_INVALIDO`

### Requirement: Ciclo de vida de la incidencia
`PATCH /api/incidencias/:id` con `{ estado }` SHALL permitir solo ABIERTA a EN_REPARACION y EN_REPARACION a RESUELTA, y solo al OPERARIO. Cualquier otra transición, incluido el mismo estado, MUST responder 409 `TRANSICION_INVALIDA`. El rol MUST validarse antes que la transición.

#### Scenario: Tomar y resolver
- **GIVEN** la incidencia semilla de B-060 ABIERTA y el reloj inyectado
- **WHEN** u4 la pasa a EN_REPARACION y luego a RESUELTA
- **THEN** ambas responden 200; la primera con resueltaEn null y la segunda con resueltaEn igual al instante del reloj

#### Scenario: Salto y mismo estado
- **GIVEN** una incidencia ABIERTA
- **WHEN** u4 la pasa a RESUELTA o a ABIERTA
- **THEN** responde 409 `TRANSICION_INVALIDA` y la incidencia sigue ABIERTA

#### Scenario: Matriz de transiciones inválidas
- **GIVEN** incidencias en EN_REPARACION o RESUELTA
- **WHEN** u4 solicita ABIERTA, el mismo estado, o EN_REPARACION desde RESUELTA
- **THEN** responde 409 `TRANSICION_INVALIDA`

#### Scenario: Rol antes que transición
- **GIVEN** una incidencia RESUELTA
- **WHEN** u1 intenta pasarla a ABIERTA, o u5 a EN_REPARACION
- **THEN** responde 403 `ROL_NO_AUTORIZADO` y la incidencia no cambia

#### Scenario: Inexistente o estado inválido
- **GIVEN** el operario u4
- **WHEN** hace PATCH sobre "inexistente", o con estado "CERRADA" o sin estado
- **THEN** responde 404 `INCIDENCIA_NO_ENCONTRADA` y 422 `PARAMETRO_INVALIDO` respectivamente
