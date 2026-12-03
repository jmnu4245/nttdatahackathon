# ui-incidencias Specification

## Purpose

TBD - created by archiving change e4-incidencias-mantenimiento-panel. Update Purpose after archive.

## Requirements

### Requirement: Formulario de reporte de incidencia
La UI SHALL ofrecer un formulario con selector de tipo y campo de descripción etiquetados, contador de caracteres y botón de enviar, accesible desde el botón "Reportar incidencia" de la ficha de estación/vehículo (HU-004) y del préstamo en curso (HU-208). Cada código de error de negocio MUST mostrar un mensaje distinto en castellano.

#### Scenario: Formulario accesible
- **GIVEN** la ficha de un vehículo
- **WHEN** el usuario pulsa "Reportar incidencia"
- **THEN** ve un selector de tipo y un campo de descripción con label y un botón de enviar

#### Scenario: Envío correcto
- **GIVEN** u1 en el formulario de B-004
- **WHEN** elige LUCES, escribe "Luz trasera no enciende" y envía
- **THEN** se muestra una confirmación y el formulario se limpia

#### Scenario: Batería solo en patinetes
- **GIVEN** el formulario de una bici
- **WHEN** se abre el selector de tipo
- **THEN** BATERIA no se ofrece, o si se envía se muestra el mensaje de `TIPO_NO_APLICABLE`

#### Scenario: Errores legibles
- **GIVEN** un envío rechazado
- **WHEN** la API devuelve DESCRIPCION_INVALIDA, TIPO_NO_APLICABLE, INCIDENCIA_DUPLICADA o LIMITE_INCIDENCIAS
- **THEN** se muestra un mensaje en castellano distinto para cada código

#### Scenario: Contador y aviso de grave
- **GIVEN** el campo de descripción
- **WHEN** el usuario escribe 201 caracteres, o envía una incidencia GRAVE correcta
- **THEN** ve que supera el máximo de 200 antes de enviar, y el mensaje informa de que el vehículo queda fuera de servicio

#### Scenario: Responsive
- **GIVEN** una pantalla móvil
- **WHEN** se muestra el formulario
- **THEN** es utilizable sin desplazamiento horizontal

### Requirement: Panel del gestor y cola del operario
La UI SHALL mostrar en una misma pantalla el panel (rol GESTOR) y la cola (rol OPERARIO) según el rol activo, con formato español ("98,7 %", "1,50 €"), gravedad que no dependa solo del color y mensaje de acceso no autorizado en castellano ante 403 `ROL_NO_AUTORIZADO`.

#### Scenario: Panel del gestor
- **GIVEN** el usuario demo u5 y los datos semilla
- **WHEN** abre la pantalla de panel
- **THEN** ve "Disponibilidad 100,0 %", "Viajes hoy 0", "Ingresos 0,00 €", "Incidencias 1 (1 grave)" y el top vacío con un texto informativo

#### Scenario: Formato en castellano
- **GIVEN** 1 viaje, disponibilidad 98,7 % e ingresos de 150 céntimos
- **WHEN** se muestra el panel
- **THEN** el porcentaje usa coma decimal ("98,7 %") y los importes "1,50 €"

#### Scenario: Cola del operario
- **GIVEN** el usuario demo u4, la GRAVE de B-060 y una LEVE LUCES de B-004
- **WHEN** abre la cola
- **THEN** ve B-060, Frenos, GRAVE, "Freno trasero sin respuesta", ABIERTA y el botón "Tomar", y B-060 aparece antes que B-004

#### Scenario: Tomar y resolver
- **GIVEN** una incidencia ABIERTA en la cola de u4
- **WHEN** pulsa "Tomar" y después "Resolver"
- **THEN** pasa a EN_REPARACION con la acción de resolver y después desaparece de la cola de abiertas, y el vehículo se muestra DISPONIBLE si procede

#### Scenario: Usuario sin permiso
- **GIVEN** el usuario demo u1
- **WHEN** intenta abrir el panel o la cola
- **THEN** ve un mensaje de acceso no autorizado en castellano

#### Scenario: Gestor sin acciones del operario
- **GIVEN** el usuario demo u5
- **WHEN** ve la pantalla
- **THEN** no hay botones "Tomar" ni "Resolver"

#### Scenario: Accesibilidad y responsive
- **GIVEN** cualquier tamaño de pantalla
- **WHEN** se muestran indicadores y cola
- **THEN** son legibles, con contraste mínimo 4,5:1 y la gravedad no depende solo del color
