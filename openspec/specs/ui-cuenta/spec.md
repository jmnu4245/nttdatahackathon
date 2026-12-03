# ui-cuenta Specification

## Purpose

TBD - created by archiving change e3-tarifas-bonos-penalizaciones. Update Purpose after archive.

## Requirements

### Requirement: Vista Mi cuenta
La interfaz SHALL ofrecer la pantalla "Mi cuenta" con el título "Mi cuenta · {nombre}", bono, "Hoy has pagado X de 6,00 € (tope diario)", avisos de excesos o bloqueo, viaje en curso e historial (más reciente primero). Los importes MUST mostrarse en euros con coma decimal ("1,00 €"), en castellano, responsive y con labels en los controles.

#### Scenario: HU-308 CA1 Cabecera con el usuario
- **GIVEN** el selector de usuario demo con u1 (Laia)
- **WHEN** se abre Mi cuenta
- **THEN** el título muestra "Mi cuenta · Laia"

#### Scenario: HU-308 CA2 Sin bono
- **GIVEN** u1 sin bono
- **WHEN** se abre Mi cuenta
- **THEN** se muestra "Bono: ninguno" y el botón "Contratar bono"

#### Scenario: HU-308 CA3 Con bono
- **GIVEN** u2 con BONO_PLUS
- **WHEN** se abre Mi cuenta
- **THEN** se muestra el tipo del bono y sus fechas de inicio y fin

#### Scenario: HU-308 CA4 Pagado hoy
- **GIVEN** u1 con 500 céntimos pagados hoy
- **WHEN** se abre Mi cuenta
- **THEN** se muestra "Hoy has pagado 5,00 € de 6,00 € (tope diario)"

#### Scenario: HU-308 CA5 Aviso de un exceso
- **GIVEN** u1 con 1 exceso en los últimos 30 días
- **WHEN** se abre Mi cuenta
- **THEN** se muestra "Llevas 1 exceso de uso en los últimos 30 días. Al segundo: 7 días bloqueada."

#### Scenario: HU-308 CA6 Sin excesos no hay aviso
- **GIVEN** u2 sin excesos
- **WHEN** se abre Mi cuenta
- **THEN** no se muestra aviso de excesos

#### Scenario: HU-308 CA7 Bloqueo activo
- **GIVEN** el reloj en 2026-11-25 y u3 bloqueada hasta el 2026-11-27
- **WHEN** se abre Mi cuenta
- **THEN** se muestra un aviso de bloqueo con la fecha de fin

#### Scenario: HU-308 CA8 Historial
- **GIVEN** u1 con dos préstamos devueltos
- **WHEN** se abre Mi cuenta
- **THEN** el historial lista código, vehículo, ruta, fecha, duración e importe en euros con coma decimal, más reciente primero

#### Scenario: HU-308 CA9 Historial vacío
- **GIVEN** u1 sin préstamos
- **WHEN** se abre Mi cuenta
- **THEN** se muestra un mensaje de historial vacío

#### Scenario: HU-308 CA10 Viaje en curso
- **GIVEN** u1 con un préstamo en curso
- **WHEN** se abre Mi cuenta
- **THEN** se muestra el viaje en curso con el código y el vehículo

#### Scenario: HU-308 CA11 Importes y accesibilidad
- **GIVEN** cualquier usuario
- **WHEN** se abre Mi cuenta
- **THEN** los importes se muestran como "1,00 €", la interfaz está en castellano, es responsive y los controles tienen label

#### Scenario: HU-308 CA12 Varios excesos sin bloqueo activo
- **GIVEN** el reloj en 2026-12-10 y u3 con 2 excesos en los últimos 30 días y sin bloqueo activo
- **WHEN** se abre Mi cuenta
- **THEN** se muestra "Llevas 2 excesos de uso en los últimos 30 días."

### Requirement: Contratar bono desde la interfaz
La interfaz SHALL permitir contratar un bono desde Mi cuenta con selector de tipo (precio informativo 5 € / 30 días y 9 € / 30 días) y fecha de inicio, ambos con label. La acción MUST seguir disponible aunque haya bono vigente y, si la API falla, la UI SHALL mostrar el `message` de error recibido.

#### Scenario: HU-309 CA1 Formulario
- **GIVEN** u1 en Mi cuenta sin bono
- **WHEN** pulsa "Contratar bono"
- **THEN** ve un formulario con selector de tipo con precio informativo y fecha de inicio, ambos con label

#### Scenario: HU-309 CA2 Contratación correcta
- **GIVEN** el reloj en 2026-12-01 y el formulario abierto
- **WHEN** elige PLUS, desde 2026-12-01 y confirma
- **THEN** se llama a POST /api/usuarios/u1/bonos, Mi cuenta muestra el bono PLUS hasta el 2026-12-30, el formulario se cierra (desaparece el botón de confirmar) y el botón "Contratar bono" sigue visible

#### Scenario: HU-309 CA3 Fecha pasada
- **GIVEN** el formulario abierto
- **WHEN** elige desde 2026-11-30 y confirma
- **THEN** se muestra el message de error de la API para FECHA_NO_PERMITIDA y no se crea el bono

#### Scenario: HU-309 CA4 Bono ya activo
- **GIVEN** u2 con BONO_PLUS vigente
- **WHEN** intenta contratar otro bono solapado
- **THEN** la acción sigue disponible y se muestra el message de error de la API para BONO_YA_ACTIVO

#### Scenario: HU-309 CA5 Fecha por defecto
- **GIVEN** el formulario abierto
- **WHEN** se muestra la fecha de inicio
- **THEN** la fecha propuesta es hoy y no se puede elegir una anterior
