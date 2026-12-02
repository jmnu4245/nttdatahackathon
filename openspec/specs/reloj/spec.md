# reloj Specification

## Purpose

TBD - created by archiving change e0-base. Update Purpose after archive.

## Requirements

### Requirement: Reloj inyectable
El sistema SHALL usar la hora real por defecto y MUST permitir inyectar un reloj simulable, con avance manual, tanto en el dominio (`now: Date`) como en la API (`createApp({ clock })`).

#### Scenario: HU-103 CA1 Reloj real por defecto
- **GIVEN** ningún reloj simulado configurado
- **WHEN** el sistema necesita la hora actual
- **THEN** usa la hora real del sistema

#### Scenario: HU-103 CA2 Reloj inyectado
- **GIVEN** un reloj simulado fijado a 2026-11-15T10:00 (Europe/Madrid)
- **WHEN** el motor de reglas evalúa cualquier regla dependiente del tiempo
- **THEN** usa 2026-11-15T10:00 como hora actual

#### Scenario: HU-103 CA3 Avance del reloj simulado
- **GIVEN** un reloj simulado a 2026-11-15T10:00
- **WHEN** se avanza 10 minutos
- **THEN** la hora actual pasa a ser 2026-11-15T10:10

#### Scenario: HU-103 CA6 Inyección en la API
- **GIVEN** la API creada con `createApp({ clock })` con un reloj simulado
- **WHEN** un endpoint evalúa una regla dependiente del tiempo
- **THEN** usa la hora de `clock` y no la del sistema

### Requirement: Zona horaria Europe/Madrid
El sistema MUST interpretar los días de calendario en `Europe/Madrid`, independientemente de la zona del servidor.

#### Scenario: HU-103 CA4 Interpretación en Europe/Madrid
- **GIVEN** un instante 2026-11-30T23:30 en Europe/Madrid
- **WHEN** se evalúa a qué día pertenece
- **THEN** es 30-nov y no 1-dic, independientemente de la zona horaria del servidor

### Requirement: Dominio puro respecto al tiempo
Las reglas de dominio dependientes del tiempo MUST recibir `now: Date` como parámetro y MUST NOT leer el reloj del sistema.

#### Scenario: HU-103 CA5 Funciones puras
- **GIVEN** una regla de dominio dependiente del tiempo
- **WHEN** se revisa su implementación
- **THEN** recibe `now: Date` como parámetro y no lee el reloj del sistema directamente
