# Tarea-42 · mapa de tests
Encargo: docs/encargos/Tarea-42.md · Fichero: apps/web/tests/ContratarBono.test.tsx

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-309 CA1 | [HU-309] CA1 Formulario | tasks.md 4.3 · select tipo con precios, input date, labels |
| HU-309 CA2 | [HU-309] CA2 Contratación correcta | tasks.md 4.3 · POST /api/usuarios/u1/bonos `{tipo, desde}`, onContratado, formulario se cierra |
| HU-309 CA3 | [HU-309] CA3 Fecha pasada | 422 FECHA_NO_PERMITIDA · muestra `message` de la API |
| HU-309 CA4 | [HU-309] CA4 Bono ya activo | 409 BONO_YA_ACTIVO · muestra `message`, botón sigue |
| HU-309 CA5 | [HU-309] CA5 Fecha por defecto | tasks.md 4.3 · valor y `min` = hoy |
| HU-309 CA5 | [HU-309] CA5 [borde] hoy se calcula en Europe/Madrid … | tasks.md 4.3 · hoy en Europe/Madrid |

## Huecos de la spec
- Textos exactos de labels y del botón de confirmar no definidos; los tests usan regex (tipo, fecha/inicio/desde; Contratar/Confirmar).
- CA2 «Mi cuenta muestra el bono» se prueba en el componente solo vía `onContratado`; la recarga queda en MiCuentaPage.
