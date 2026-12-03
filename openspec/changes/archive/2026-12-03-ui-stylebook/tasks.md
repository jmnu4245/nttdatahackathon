# Tasks

## 1. Tokens y estilos base

- [x] 1.1 Crear `apps/web/src/styles/tokens.css` con los colores de marca y semánticos, la escala de espaciado (4–48 px), radios, sombra y tipografía de `design.md`, e importarlo desde `main.tsx`; verificar con `npm run build -w apps/web` y comprobando las variables en `:root`.
- [x] 1.2 Crear `apps/web/src/styles/base.css` (fondo `#F6F8FA`, texto `#070F26`, `:focus-visible` azul NTT de 2 px, enlaces); verificar con un test de Vitest que lee ambos CSS y comprueba que existen los tokens `--color-marino`, `--color-accion`, `--color-accion-hover` y `--color-superficie` con los hex de la spec.
- [x] 1.3 Añadir un test de contraste (`apps/web/tests/`) que calcula la razón de contraste de texto blanco sobre verde, ámbar y rojo, de blanco sobre `#0072BC` y `#070F26`, y de `#070F26` sobre `#F6F8FA`; verificar que todos dan >= 4,5.

## 2. Componentes base

- [x] 2.1 Crear `apps/web/src/ui/Boton.tsx` (primario, secundario, peligro, deshabilitado; alto mínimo 44 px) y su test de roles, `disabled` y variante; verificar con `npm test -w apps/web`.
- [x] 2.2 Crear `apps/web/src/ui/Campo.tsx` (etiqueta asociada y mensaje de error rojo) y su test de `getByLabelText` y del mensaje de error; verificar con `npm test -w apps/web`.
- [x] 2.3 Crear `apps/web/src/ui/Tarjeta.tsx`, `Alerta.tsx` (info, éxito, error) y `Tabla.tsx` con sus tests de renderizado y roles; verificar con `npm test -w apps/web`.
- [x] 2.4 Crear `apps/web/src/ui/Insignia.tsx` (verde, ámbar, rojo, con texto obligatorio) y su test de que muestra el texto y la clase de cada tono; verificar con `npm test -w apps/web`.
- [x] 2.5 Crear `apps/web/src/ui/CabeceraApp.tsx` (fondo `#070F26`, texto blanco, navegación) con su test de navegación; verificar con `npm test -w apps/web`.

## 3. Página stylebook

- [x] 3.1 Crear `apps/web/src/pages/StylebookPage.tsx` con muestras de color y su hex, escala de espaciado, tipografía y cada componente en todas sus variantes; verificar con un test que renderiza la página y encuentra cada hex y cada variante.
- [x] 3.2 Registrar la ruta `/stylebook` en `App.tsx` sin enlazarla en la navegación; verificar con un test de router que `/stylebook` carga sin ninguna petición a la API (fetch simulado no llamado).
- [x] 3.3 Comprobar el diseño adaptable a 360 px y 1280 px en el navegador (`npm run dev`) sin scroll horizontal; documentar el resultado en la descripción del PR.

## 4. Migración de pantallas existentes

- [x] 4.1 Migrar `SemaforoBadge.tsx` a `Insignia` (VACIA→rojo, NORMAL→verde, LLENA→ámbar) conservando el texto y la exportación `SEMAFORO_COLORES`; verificar que los tests existentes del semáforo siguen en verde.
- [x] 4.2 Migrar `Header.tsx` a `CabeceraApp` sin cambiar enlaces ni textos; verificar que los tests existentes de cabecera y navegación siguen en verde.
- [x] 4.3 Migrar tablas, formularios y botones de `VehiculosTabla`, `FiltrosVehiculos`, `AccionesVehiculo`, `ContratarBono` y `FormularioIncidencia` a `Tabla`, `Campo` y `Boton`, y las alertas de error a `Alerta`; verificar que `npm test -w apps/web` pasa sin modificar aserciones de texto.
- [x] 4.4 Migrar las páginas `EstacionesPage`, `EstacionPage`, `MiCuentaPage` y `PanelPage` a `Tarjeta` y tokens, eliminando estilos en línea; verificar con `grep -rn "style=" apps/web/src` sin resultados fuera de `ui/` y con la suite verde.

## 5. Integración

- [x] 5.1 Ejecutar `npm run build` y `npm test` en `apps/web` y revisar a mano el stylebook y las cuatro pantallas; verificar que no hay errores de TypeScript ni regresiones.
- [x] 5.2 Documentar los tokens y el uso de componentes en `docs/ui-design-system.md` (castellano) y verificar que cada token citado existe en `tokens.css`.

## Workflow follow-up

- Reconciliar `main` local con `origin/main` y rebasar la rama del change antes de abrir el PR.
- Archivar el change tras la revisión del PR para promover `ui-design-system` a `openspec/specs/`.
