# ui-design-system Specification

## Purpose

Define el sistema de diseño transversal de la web de BiciCampus: identidad visual NTT DATA, escala de espaciado, componentes base y reglas de accesibilidad que comparten todas las pantallas.

## Requirements

### Requirement: Paleta de marca NTT DATA
La web SHALL usar como colores de marca el azul marino `#070F26` (cabecera y texto principal), el azul NTT `#0072BC` (acciones primarias y foco; `#005A94` al pasar el cursor) y superficies blancas o gris frío `#F6F8FA`.

#### Scenario: Cabecera de marca
- **GIVEN** que abro cualquier pantalla de la web
- **WHEN** se renderiza la cabecera de la aplicación
- **THEN** su fondo es `#070F26` y su texto es blanco con contraste >= 4,5:1

#### Scenario: Acción primaria
- **GIVEN** una pantalla con un botón primario
- **WHEN** el botón está en reposo
- **THEN** su fondo es `#0072BC` con texto blanco
- **AND** al pasar el cursor su fondo pasa a `#005A94`

#### Scenario: Superficies
- **GIVEN** una pantalla de contenido
- **WHEN** se renderiza el fondo de página y las tarjetas
- **THEN** el fondo de página es `#F6F8FA` y las tarjetas son blancas con texto principal `#070F26`

### Requirement: Colores semánticos de movilidad
La web SHALL representar los estados con colores semánticos distintos de la marca: verde para disponible, ámbar para mantenimiento o reserva y rojo para error, bloqueo o incidencia.

#### Scenario: Estado disponible
- **GIVEN** un vehículo o estación en estado disponible
- **WHEN** se muestra su insignia de estado
- **THEN** usa el color verde semántico y muestra el texto del estado

#### Scenario: Estado de mantenimiento o reserva
- **GIVEN** un vehículo en mantenimiento o reservado
- **WHEN** se muestra su insignia de estado
- **THEN** usa el color ámbar semántico y muestra el texto del estado

#### Scenario: Estado de error, bloqueo o incidencia
- **GIVEN** un usuario bloqueado, un error o una incidencia abierta
- **WHEN** se muestra su insignia o alerta
- **THEN** usa el color rojo semántico y muestra el texto del estado

#### Scenario: Semántico distinto de marca
- **GIVEN** la paleta completa
- **WHEN** se comparan los colores semánticos con el azul NTT
- **THEN** ninguno de los tres colores semánticos coincide con un color de marca

### Requirement: Accesibilidad de color
Todo texto SHALL cumplir contraste >= 4,5:1 sobre su fondo, el estado SHALL comunicarse siempre con texto además de color y el foco del teclado SHALL ser visible con el azul NTT.

#### Scenario: Contraste de insignias
- **GIVEN** las insignias de estado verde, ámbar y rojo
- **WHEN** se calcula el contraste de su texto sobre su fondo
- **THEN** cada par cumple >= 4,5:1

#### Scenario: Estado no solo por color
- **GIVEN** una insignia de estado
- **WHEN** se renderiza
- **THEN** incluye el texto del estado y no depende solo del color para distinguirse

#### Scenario: Foco visible
- **GIVEN** un botón, enlace o campo
- **WHEN** lo enfoco con el teclado
- **THEN** muestra un contorno `#0072BC` visible de al menos 2 px

### Requirement: Escala de espaciado y forma
La web SHALL espaciar elementos con una escala en múltiplos de 4 px (4, 8, 12, 16, 24, 32, 48) y usar radios y elevaciones definidos, sin valores arbitrarios fuera de la escala.

#### Scenario: Espaciado en la escala
- **GIVEN** un componente base del sistema
- **WHEN** se inspeccionan sus márgenes y rellenos
- **THEN** cada valor pertenece a la escala de múltiplos de 4 px

#### Scenario: Radios coherentes
- **GIVEN** botones, campos y tarjetas
- **WHEN** se renderizan
- **THEN** usan los radios definidos por el sistema para cada tipo de componente

### Requirement: Componentes base reutilizables
El sistema SHALL ofrecer botón (primario, secundario, peligro, deshabilitado), campo de formulario con etiqueta, tarjeta, insignia de estado, alerta, tabla y cabecera de aplicación, y las pantallas SHALL usarlos en lugar de estilos en línea.

#### Scenario: Variantes de botón
- **GIVEN** un botón del sistema
- **WHEN** se elige la variante primaria, secundaria, de peligro o deshabilitada
- **THEN** cada variante tiene un aspecto distinto y la deshabilitada no responde a clics

#### Scenario: Campo con etiqueta
- **GIVEN** un campo de formulario del sistema
- **WHEN** se renderiza
- **THEN** tiene una etiqueta visible asociada y, si hay error, muestra el mensaje en rojo semántico junto al campo

#### Scenario: Semáforo con el sistema
- **GIVEN** el semáforo de estación VACIA, NORMAL o LLENA
- **WHEN** se muestra con la insignia del sistema
- **THEN** conserva su texto visible y contraste >= 4,5:1, igual que antes de este change

### Requirement: Página stylebook
La web SHALL exponer la ruta `/stylebook` con la paleta, la escala de espaciado, la tipografía y cada componente base en todos sus estados.

#### Scenario: Ver el stylebook
- **GIVEN** que navego a `/stylebook`
- **WHEN** carga la página
- **THEN** veo las muestras de color de marca y semánticas con su valor hexadecimal
- **AND** veo cada componente base en sus variantes y estados

#### Scenario: Stylebook sin datos
- **GIVEN** que la API no está disponible
- **WHEN** abro `/stylebook`
- **THEN** la página se muestra completa sin peticiones a la API

### Requirement: Diseño adaptable
Las pantallas SHALL adaptarse a anchos de 360 px a 1280 px sin desplazamiento horizontal de la página, con zonas táctiles de al menos 44 px de alto en acciones.

#### Scenario: Pantalla móvil
- **GIVEN** un ancho de ventana de 360 px
- **WHEN** abro el stylebook
- **THEN** la página no tiene desplazamiento horizontal
- **AND** los botones miden al menos 44 px de alto
