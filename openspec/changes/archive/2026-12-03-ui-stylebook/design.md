# Design

## Context

`apps/web` (React + Vite, sin CSS ni librería de UI) tiene 10 componentes y 4 páginas sin estilo propio. El único color definido está en `SemaforoBadge.tsx` (`SEMAFORO_COLORES`, fondos `#b91c1c`, `#15803d`, `#92400e` con texto blanco, contraste ≥ 4,5:1). Los tests existentes (Vitest + Testing Library) buscan textos y roles, no clases ni estilos. Motivación y alcance: ver `proposal.md`. Requisitos: ver `specs/ui-design-system/spec.md`.

## Goals / Non-Goals

**Goals:**
- Un único origen de tokens (color, espaciado, radio, sombra, tipografía) consumible por todos los componentes.
- Componentes base con API pequeña y tipada, sustituyendo estilos en línea.
- Stylebook que sirva de documentación viva y de prueba visual manual.

**Non-Goals:**
- Modo oscuro, internacionalización o animaciones complejas.
- Cambiar textos, rutas, contratos de API o lógica de dominio.
- Copiar assets, la fuente propietaria ni la marca de Uber.

## Decisions

**D1. CSS plano con variables (`:root`) en `apps/web/src/styles/tokens.css` y `base.css`.** Sin dependencias nuevas, funciona con Vite tal cual y los tokens quedan visibles en DevTools. *Alternativas:* Tailwind (añade dependencia y configuración, contra la regla de no añadir dependencias sin pedirlas); CSS-in-JS (runtime y más dependencias); CSS Modules (viable, pero los tokens globales ya cubren el caso).

**D2. Arquitectura inspirada en Base: tokens → componentes → páginas.** Los tokens se nombran por rol (`--color-accion`, `--color-estado-disponible`), no por valor, igual que Base separa tokens de marca y semánticos. Los componentes viven en `apps/web/src/ui/` y solo leen tokens; las páginas componen y no definen colores.

**D3. Paleta.** Marca: `--color-marino #070F26`, `--color-accion #0072BC`, `--color-accion-hover #005A94`, `--color-superficie #F6F8FA`, `--color-fondo #FFFFFF`. Semánticos (fondo de insignia con texto blanco, todos ≥ 4,5:1): verde `#15803D`, ámbar `#B45309`, rojo `#B91C1C`. Se reutilizan verde y rojo ya presentes en el semáforo; el ámbar pasa de `#92400E` (marrón) a `#B45309` para leerse como ámbar y seguir cumpliendo contraste (≈ 5,0:1). Las tareas incluyen una comprobación automática de contraste.

**D4. Escala de espaciado `--espacio-1…7` = 4, 8, 12, 16, 24, 32, 48 px.** Radios: 8 px controles y tarjetas, 999 px insignias. Una sombra suave para tarjetas; el resto, bordes de 1 px.

**D5. Tipografía con pila del sistema** (`Inter, "Segoe UI", Roboto, sans-serif`), sin cargar fuentes externas: evita peticiones de red y licencias. Escala de 14/16/20/28 px.

**D6. Semáforo.** `SemaforoBadge` pasa a envolver la insignia del sistema, mapeando VACIA→rojo, NORMAL→verde, LLENA→ámbar y conservando el texto. Se mantiene la exportación `SEMAFORO_COLORES` mientras algún test la use.

**D7. Stylebook en `/stylebook`,** página estática sin llamadas a la API, enlazada solo por URL (no en la navegación principal).

**D8. Foco:** `:focus-visible` con contorno `--color-accion` de 2 px y desplazamiento de 2 px, definido una vez en `base.css`.

## Risks / Trade-offs

- [Tests existentes dependen de estilos en línea del semáforo] → Migrar `SemaforoBadge` primero y ejecutar `npm test` en `apps/web` tras cada grupo de tareas.
- [Refactor visual amplio puede mezclarse con cambios de otras épicas (la rama del panel E4 sigue abierta)] → Tocar solo presentación, un componente por tarea, y rebasar sobre `main` antes del PR.
- [Ámbar y verde pueden confundirse con daltonismo] → El texto del estado siempre es visible (requisito de accesibilidad); el color solo refuerza.
- [`main` local está divergido de `origin/main`] → Reconciliar antes de abrir el PR para evitar conflictos en `apps/web`.
- [Sin la fuente de Uber la apariencia no será idéntica a Base] → Aceptado: se imita la arquitectura y proporciones, no los activos.
