# Proposal

## Why

La web de BiciCampus (`apps/web`) no tiene sistema visual: no hay CSS, los colores del semáforo están en línea dentro de `SemaforoBadge.tsx` y cada pantalla (catálogo, cuenta, préstamos, panel del gestor) decide su propio aspecto. Antes de seguir añadiendo UI conviene fijar un único lenguaje visual con la identidad de NTT DATA y una arquitectura de componentes inspirada en el Base Design System de Uber (tokens, escala de espaciado de 4 px, componentes sobrios y de alto contraste), para que todas las épicas compartan aspecto y accesibilidad.

## What Changes

- Nueva especificación transversal `ui-design-system` con los requisitos de tokens, espaciado, tipografía, componentes base y accesibilidad.
- **Paleta de marca NTT DATA** como tokens: azul marino `#070F26` (cabecera y texto principal), azul NTT `#0072BC` (acciones primarias y foco; hover `#005A94`), superficies blanco y gris frío `#F6F8FA`.
- **Colores semánticos de movilidad**, distintos de la marca: verde (disponible), ámbar (mantenimiento/reserva) y rojo (error, bloqueo, incidencia). Nunca se transmite un estado solo con el color: el texto siempre es visible.
- Escala de espaciado en múltiplos de 4 px, radios, elevación y tipografía definidos como variables CSS (`:root`).
- Biblioteca de componentes base en `apps/web/src/ui/` (botón, campo de formulario, tarjeta, insignia de estado, alerta, tabla, cabecera de aplicación) y una página «stylebook» (`/stylebook`) que los muestra con todos sus estados.
- Migración de los componentes existentes (`SemaforoBadge`, `Header`, tablas y formularios) a los componentes y tokens nuevos, sin cambiar textos, rutas ni contratos de API.

## Capabilities

### New Capabilities
- `ui-design-system`: tokens de marca y semánticos, espaciado, tipografía, componentes base reutilizables, accesibilidad (contraste ≥ 4,5:1, foco visible, estado no solo por color) y página stylebook.

### Modified Capabilities
<!-- Ninguna: los requisitos funcionales de ui-catalogo, ui-cuenta y ui-prestamos no cambian; solo cambia su presentación. El semáforo conserva texto y contraste ≥ 4,5:1. -->

## Impact

- **Código:** `apps/web/src/` (nuevo `ui/`, `styles/`, página `StylebookPage`, ajustes en `App.tsx`, `Header.tsx`, `SemaforoBadge.tsx` y pantallas). `apps/web/index.html` (fuente).
- **API y base de datos:** sin cambios.
- **Dependencias:** ninguna nueva; CSS plano con variables (sin librería de UI ni Tailwind).
- **Specs vivas:** solo se añade `ui-design-system`; las demás `ui-*` no se modifican.
- **Referencia externa:** base.uber.com se usa como inspiración de arquitectura y proporciones; no se copian sus activos, tipografía propietaria ni su marca.
- **Contexto de repo:** se parte de `main` local, que está divergido de `origin/main`; el change no depende de esa diferencia, pero conviene reconciliarlo antes de abrir el PR.
