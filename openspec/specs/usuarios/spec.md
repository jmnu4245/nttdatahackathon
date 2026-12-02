# usuarios Specification

## Purpose

TBD - created by archiving change e0-base. Update Purpose after archive.

## Requirements

### Requirement: Listado de usuarios demo
La API SHALL exponer `GET /api/usuarios` con los usuarios semilla u1..u5, cada uno con exactamente un rol entre USUARIO, OPERARIO y GESTOR.

#### Scenario: HU-101 CA1 Listado de usuarios demo
- **GIVEN** los datos semilla cargados
- **WHEN** se consulta GET `/api/usuarios`
- **THEN** responde 200 con 5 usuarios: u1 Laia Ferrer (USUARIO), u2 Marc Soler (USUARIO), u3 Nerea Climent (USUARIO), u4 Pau Gisbert (OPERARIO) y u5 Joan Martí (GESTOR)

#### Scenario: HU-101 CA2 Roles válidos
- **GIVEN** los datos semilla cargados
- **WHEN** se examinan los roles de los usuarios
- **THEN** cada usuario tiene exactamente uno de los roles USUARIO, OPERARIO o GESTOR

### Requirement: Identificación por cabecera X-User-Id
La API MUST identificar al usuario mediante la cabecera `X-User-Id` sin contraseña ni token, y SHALL responder 422 `USUARIO_NO_ENCONTRADO` con `message` en castellano si el usuario no existe.

#### Scenario: HU-101 CA3 Identificación sin credenciales
- **GIVEN** un usuario demo, por ejemplo u4
- **WHEN** se hace una petición a `/api/...` con la cabecera `X-User-Id: u4` sin contraseña ni token
- **THEN** la petición se atiende como OPERARIO

#### Scenario: HU-101 CA4 Usuario inexistente
- **GIVEN** los datos semilla cargados
- **WHEN** se hace una petición a `/api/...` con la cabecera `X-User-Id: u99`
- **THEN** responde 422 con `{ code: "USUARIO_NO_ENCONTRADO", message }` y `message` en castellano

### Requirement: Sin autenticación real
La API MUST NOT exponer endpoints de login, registro ni emisión de tokens.

#### Scenario: HU-101 CA5 Sin login, JWT ni OAuth
- **GIVEN** la API en marcha
- **WHEN** se enumeran sus rutas
- **THEN** no existen endpoints de login, registro ni emisión de tokens
