# Tarea-60 · mapa de tests
Encargo: docs/encargos/Tarea-60.md · Fichero: apps/web/tests/PanelPage.test.tsx

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-410 CA1 | [HU-410] CA1 Panel del gestor | tasks 7.3 · indicadores GESTOR, top vacío informativo |
| HU-410 CA2 | [HU-410] CA2 Formato en castellano | design 15 · coma decimal, formatEuros |
| HU-410 CA3 | [HU-410] CA3 Cola del operario | tasks 7.3 · cola OPERARIO, botón Tomar |
| HU-410 CA4 | [HU-410] CA4 Orden de la cola | design 12 · GRAVE primero |
| HU-410 CA5 | [HU-410] CA5 Tomar una incidencia | PATCH `{estado:"EN_REPARACION"}` |
| HU-410 CA6 | [HU-410] CA6 Resolver desde la cola | PATCH `{estado:"RESUELTA"}` |
| HU-410 CA7 | [HU-410] CA7 Usuario sin permiso | 403 ROL_NO_AUTORIZADO / rol USUARIO |
| HU-410 CA7 | [HU-410] CA7 [borde] 403 ROL_NO_AUTORIZADO del servidor … | 403 del servidor |
| HU-410 CA8 | [HU-410] CA8 Gestor no ve las acciones del operario | sin botones |
| HU-410 CA8 | [HU-410] CA8 [borde] el operario no ve los indicadores del gestor | bloque por rol |
| HU-410 CA9 | [HU-410] CA9 Accesibilidad y responsive | gravedad con texto, nombres accesibles |
| HU-410 CA9 | [HU-410] CA9 [borde] gravedad con texto también en el panel del gestor | encabezados |

## Huecos de la spec
- Clave de `localStorage` de `getUserId()` no documentada; el test fija varias claves candidatas.
- Textos exactos del mensaje de acceso no autorizado y del top vacío no fijados (regex amplias).
- Contraste y responsive no verificables en jsdom.
- CA6: no se fija si RESUELTA permanece listada; se comprueba que no hay acciones ni estado EN_REPARACION.
