# errores Specification

## Purpose

TBD - created by archiving change e0-base. Update Purpose after archive.

## Requirements

### Requirement: Formato homogéneo de errores
Toda respuesta de error de `/api/...` SHALL ser JSON con `code` y `message`, con estado 409 (conflicto de negocio/estado), 422 (validación), 404 (recurso inexistente) o 403 (permisos/titularidad).

#### Scenario: HU-102 CA1 Formato de error de negocio
- **GIVEN** una operación de `/api/...` que incumple una regla de negocio
- **WHEN** se ejecuta
- **THEN** responde 409, 422, 404 o 403
- **AND** el cuerpo JSON contiene los campos `code` y `message`

#### Scenario: HU-102 CA4 Mensajes en castellano
- **GIVEN** cualquier error de negocio
- **WHEN** se serializa la respuesta
- **THEN** `message` está redactado en castellano

### Requirement: Códigos de error como contrato
La API MUST usar exactamente los códigos definidos en las épicas y en `docs/decisiones.md`, sin renombrarlos.

#### Scenario: HU-102 CA2 Códigos de la épica tal cual
- **GIVEN** una regla de negocio con código definido, por ejemplo `VEHICULO_NO_DISPONIBLE` (409)
- **WHEN** se incumple
- **THEN** `code` es exactamente el definido, sin renombrar

### Requirement: Validación de entrada
Cada endpoint SHALL validar su entrada con zod y responder 422 `PARAMETRO_INVALIDO` sin modificar datos ante parámetros mal formados.

#### Scenario: HU-102 CA3 Entrada inválida
- **GIVEN** un endpoint de `/api/...` con parámetros mal formados
- **WHEN** se envía una petición inválida
- **THEN** responde 422 con `{ code: "PARAMETRO_INVALIDO", message }` y no modifica datos

### Requirement: Recursos inexistentes y permisos
La API SHALL responder 404 con el código del recurso (`ESTACION_NO_ENCONTRADA`, `VEHICULO_NO_ENCONTRADO`, `PRESTAMO_NO_ENCONTRADO`, `INCIDENCIA_NO_ENCONTRADA`) y 403 con `NO_ES_TITULAR` o `ROL_NO_AUTORIZADO` según corresponda.

#### Scenario: HU-102 CA5 Recurso inexistente
- **GIVEN** un identificador que no existe, por ejemplo `/api/estaciones/ST-99`
- **WHEN** se consulta
- **THEN** responde 404 con `{ code: "ESTACION_NO_ENCONTRADA", message }`
- **AND** lo mismo aplica a `VEHICULO_NO_ENCONTRADO`, `PRESTAMO_NO_ENCONTRADO` e `INCIDENCIA_NO_ENCONTRADA` en sus recursos

#### Scenario: HU-102 CA6 Permisos
- **GIVEN** una operación que exige titularidad o rol
- **WHEN** la realiza otro usuario
- **THEN** responde 403 con `NO_ES_TITULAR` o `ROL_NO_AUTORIZADO` y `{ code, message }`
