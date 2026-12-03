# panel Specification

## Purpose

TBD - created by archiving change e4-incidencias-mantenimiento-panel. Update Purpose after archive.

## Requirements

### Requirement: Acceso al panel
`GET /api/panel` SHALL ser accesible solo para el rol GESTOR; cualquier otro rol MUST recibir 403 `ROL_NO_AUTORIZADO`.

#### Scenario: Roles no gestores
- **GIVEN** los usuarios u1, u2, u3 y u4
- **WHEN** cada uno hace GET /api/panel
- **THEN** responde 403 `ROL_NO_AUTORIZADO`

### Requirement: Disponibilidad de flota
El panel SHALL devolver `disponibilidadPct` = vehículos DISPONIBLE ÷ (total − AVERIADO) × 100 como número con 1 decimal, y 0 si el denominador es 0.

#### Scenario: Datos semilla
- **GIVEN** los datos semilla y el reloj en martes 1-dic-2026 09:10
- **WHEN** u5 hace GET /api/panel
- **THEN** responde 200 con disponibilidad 100.0 (79 de 79), viajesHoy 0, ingresosHoyCent 0, 1 incidencia abierta (1 GRAVE, 0 LEVE) y topEstaciones vacío

#### Scenario: Con un viaje
- **GIVEN** que u1 desbloquea B-001 el 1-dic-2026 a las 09:10
- **WHEN** u5 consulta el panel
- **THEN** disponibilidad 98.7 (78 de 79) y viajesHoy 1

#### Scenario: Averiados fuera del denominador
- **GIVEN** 80 vehículos, 2 AVERIADO, 70 DISPONIBLE, 5 RESERVADO y 3 EN_USO
- **WHEN** u5 consulta el panel
- **THEN** disponibilidad 89.7

#### Scenario: Redondeo y casos límite
- **GIVEN** 2 DISPONIBLE de 3 no averiados; ningún DISPONIBLE; o todos AVERIADO
- **WHEN** u5 consulta el panel
- **THEN** devuelve 66.7, 0.0 y 0.0 respectivamente, sin error

### Requirement: Viajes e ingresos de hoy
`viajesHoy` SHALL contar los préstamos (EN_CURSO y FINALIZADO) con `inicio` en el día natural de Europe/Madrid y `ingresosHoyCent` SHALL sumar `importeCent + recargoCent` de los préstamos FINALIZADO con `fin` en ese día.

#### Scenario: Frontera del día natural
- **GIVEN** el reloj en 1-dic-2026 12:00
- **WHEN** hay préstamos con inicio 2026-11-30 23:59, 2026-12-01 00:00 y 2026-12-01 11:59
- **THEN** el primero no cuenta y los otros dos sí

#### Scenario: Incluye en curso y finalizados
- **GIVEN** hoy 1 préstamo EN_CURSO y 2 FINALIZADO iniciados hoy
- **WHEN** u5 consulta el panel
- **THEN** viajesHoy es 3

#### Scenario: Ingresos suman importe y recargo
- **GIVEN** 2 FINALIZADO con fin hoy (importe 100 y recargo 50; importe 0 y recargo 0) y 1 EN_CURSO con importe provisional
- **WHEN** u5 consulta el panel
- **THEN** ingresosHoyCent es 150

#### Scenario: Ingresos por fecha de fin
- **GIVEN** un préstamo iniciado el 30-nov 23:50 y finalizado el 1-dic 00:10 con importeCent 100
- **WHEN** u5 consulta el 1-dic
- **THEN** suma 100 a los ingresos y no cuenta en viajesHoy

### Requirement: Incidencias abiertas
`incidenciasAbiertas` SHALL contar las incidencias ABIERTA y EN_REPARACION con desglose `grave` y `leve`.

#### Scenario: Desglose
- **GIVEN** 2 GRAVE (ABIERTA y EN_REPARACION), 3 LEVE (2 ABIERTA y 1 EN_REPARACION) y 4 RESUELTA
- **WHEN** u5 consulta el panel
- **THEN** total 5, grave 2 y leve 3

### Requirement: Top 3 estaciones por salidas
`topEstaciones` SHALL listar hasta 3 estaciones con más salidas (`estacionOrigenId`) en los últimos 7 días (7 × 24 h desde `now`, extremos inclusivos), con `id`, `nombre` y `salidas`, desempatando por `id` ascendente.

#### Scenario: Orden por salidas
- **GIVEN** ST-01 con 5, ST-06 con 4, ST-03 con 3 y ST-02 con 1 salidas
- **WHEN** u5 consulta el panel
- **THEN** el top es ST-01 (5), ST-06 (4), ST-03 (3), cada uno con id, nombre y salidas

#### Scenario: Menos de tres estaciones
- **GIVEN** salidas solo desde ST-01 y ST-02
- **WHEN** u5 consulta el panel
- **THEN** el top contiene solo esas 2 estaciones

#### Scenario: Frontera de la ventana
- **GIVEN** el reloj en 1-dic-2026 09:10
- **WHEN** hay salidas con inicio 2026-11-24 09:09, 2026-11-24 09:10 y 2026-12-01 09:10
- **THEN** la primera no cuenta y las otras dos sí

#### Scenario: Empate
- **GIVEN** ST-04 y ST-02 con las mismas salidas en el límite del tercer puesto
- **WHEN** u5 consulta el panel
- **THEN** ST-02 aparece antes que ST-04
