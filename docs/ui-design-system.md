# Sistema de diseño de BiciCampus

Identidad visual NTT DATA con arquitectura inspirada en Base (Uber): **tokens → componentes → páginas**. CSS plano con variables, sin dependencias. Muestra viva en `/stylebook` (solo por URL, sin llamadas a la API).

## Tokens (`apps/web/src/styles/tokens.css`)

| Token | Valor | Uso |
|---|---|---|
| `--color-marino` | `#070F26` | cabecera y texto principal |
| `--color-accion` | `#0072BC` | acción primaria y foco |
| `--color-accion-hover` | `#005A94` | hover de la acción primaria |
| `--color-superficie` | `#F6F8FA` | fondo de página |
| `--color-fondo` | `#FFFFFF` | tarjetas y controles |
| `--color-estado-disponible` | `#15803D` | verde: disponible |
| `--color-estado-reserva` | `#B45309` | ámbar: mantenimiento/reserva |
| `--color-estado-error` | `#B91C1C` | rojo: error, bloqueo, incidencia |
| `--espacio-1` … `--espacio-7` | 4, 8, 12, 16, 24, 32, 48 px | márgenes y rellenos |
| `--radio-control`, `--radio-tarjeta`, `--radio-insignia` | 8, 8, 999 px | formas |
| `--sombra-tarjeta` | sombra suave | elevación de tarjetas |
| `--alto-minimo-accion` | 44 px | zona táctil mínima |
| `--texto-s`, `--texto-m`, `--texto-l`, `--texto-xl` | 14, 16, 20, 28 px | escala tipográfica |

Los estilos globales (fondo, texto, foco `:focus-visible` de 2 px en azul NTT) viven en `styles/base.css`; los de los componentes, en `styles/componentes.css`.

## Componentes (`apps/web/src/ui/`)

- `Boton`: `variante` = `primario` (por defecto), `secundario`, `peligro`; `disabled` no responde a clics.
- `Campo`: etiqueta asociada (`etiqueta`, `id` opcional) y mensaje `error` en rojo; recibe el control como función `(props) => <input {...props} />`.
- `Tarjeta`: contenedor blanco con borde y sombra (renderiza `<section>`).
- `Insignia`: `tono` = `verde`, `ambar`, `rojo`; el texto es obligatorio.
- `Alerta`: `tipo` = `info`, `exito` (rol `status`), `error` (rol `alert`).
- `Tabla`: tabla con contenedor desplazable en pantallas estrechas.
- `CabeceraApp`: cabecera marino con `titulo` y `navegacion`.

## Reglas

- Las páginas componen y no definen colores ni estilos en línea.
- Contraste mínimo 4,5:1; el estado se comunica siempre con texto además de color.
- Semáforo: VACIA → rojo, NORMAL → verde, LLENA → ámbar (`SemaforoBadge`).
