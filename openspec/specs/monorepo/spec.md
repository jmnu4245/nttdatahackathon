# monorepo Specification

## Purpose

TBD - created by archiving change e0-base. Update Purpose after archive.

## Requirements

### Requirement: Arranque local con un comando
El sistema SHALL arrancar con `npm install && npm run dev` en Node.js 22 sin Docker ni servicios externos, con la API en el puerto 3001 bajo `/api` y la web en el 5173 con proxy de `/api` a 3001.

#### Scenario: HU-100 CA1 Arranque con un solo comando
- **GIVEN** un clon limpio del repositorio y Node.js 22
- **WHEN** se ejecuta `npm install && npm run dev`
- **THEN** la API responde en el puerto 3001 bajo el prefijo `/api`
- **AND** la web responde en el puerto 5173 con proxy de `/api` hacia 3001

#### Scenario: HU-100 CA2 Sin servicios externos
- **GIVEN** un entorno sin Docker ni servicios externos
- **WHEN** se ejecuta `npm run dev`
- **THEN** la base de datos es el fichero SQLite `apps/api/data/bicicampus.db`
- **AND** la aplicación arranca sin errores

### Requirement: Scripts raíz esperados por CI
El `package.json` raíz MUST definir los scripts `dev`, `test`, `build` y `seed`, y `seed` SHALL delegar en `apps/api`.

#### Scenario: HU-100 CA3 Script seed disponible en la raíz
- **GIVEN** el `package.json` raíz
- **WHEN** se ejecuta `npm run seed`
- **THEN** se delega en `apps/api` y se cargan los datos semilla

#### Scenario: HU-100 CA4 Scripts esperados por CI
- **GIVEN** el `package.json` raíz
- **WHEN** se inspeccionan sus scripts
- **THEN** existen `dev`, `test`, `build` y `seed`
