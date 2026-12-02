# importes Specification

## Purpose

TBD - created by archiving change e0-base. Update Purpose after archive.

## Requirements

### Requirement: Formato de importes en euros
El sistema SHALL mostrar los importes con coma decimal, punto de millar desde 1.000 y un espacio normal (U+0020) antes de `€`, normalizando el NBSP que genera `Intl`.

#### Scenario: HU-104 CA1 Formato de importes
- **GIVEN** importes de 0, 5, 100, 150, 1999, 99900, 100000 y 123456 céntimos
- **WHEN** se muestran en la interfaz
- **THEN** se ven como "0,00 €", "0,05 €", "1,00 €", "1,50 €", "19,99 €", "999,00 €", "1.000,00 €" y "1.234,56 €"

#### Scenario: HU-104 CA5 Formato español sin NBSP
- **GIVEN** un importe formateado con `Intl`
- **WHEN** se muestra
- **THEN** usa coma decimal, punto de millar desde 1.000 y un espacio normal (U+0020) antes de `€`, normalizando el NBSP que genera `Intl`

### Requirement: Importes en céntimos enteros
Todo importe almacenado o devuelto por `/api/...` MUST ser un entero de céntimos, y el sistema SHALL rechazar importes no enteros.

#### Scenario: HU-104 CA2 Almacenamiento y API en céntimos enteros
- **GIVEN** cualquier importe devuelto por `/api/...`
- **WHEN** se inspecciona
- **THEN** es un número entero de céntimos, sin decimales

#### Scenario: HU-104 CA3 Sin errores de coma flotante
- **GIVEN** un cálculo de importes con céntimos enteros
- **WHEN** se evalúa
- **THEN** el resultado es un entero exacto

#### Scenario: HU-104 CA4 Importe no entero rechazado
- **GIVEN** un importe de 1.5 céntimos
- **WHEN** se intenta guardar
- **THEN** se rechaza
