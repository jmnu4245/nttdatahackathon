# Tarea-41 · mapa de tests
Encargo: docs/encargos/Tarea-41.md · Fichero: apps/web/tests/MiCuentaPage.test.tsx

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-308 CA1 | [HU-308] CA1 Cabecera con el usuario | tasks 4.2 · título "Mi cuenta · {nombre}" |
| HU-308 CA2 | [HU-308] CA2 Sin bono | tasks 4.2 · "Bono: ninguno" |
| HU-308 CA2 | [HU-308] CA2 [borde] con bono no se muestra «Bono: ninguno» | tasks 4.2 |
| HU-308 CA3 | [HU-308] CA3 Con bono | tasks 4.2 · tipo y fechas del bono |
| HU-308 CA4 | [HU-308] CA4 Pagado hoy | tasks 4.2 · "Hoy has pagado X de 6,00 € (tope diario)" |
| HU-308 CA4 | [HU-308] CA4 [borde] tope alcanzado / nada pagado | tasks 4.2 · formatEuros |
| HU-308 CA5 | [HU-308] CA5 Aviso de un exceso | tasks 4.2 · aviso 1 exceso |
| HU-308 CA12 | [HU-308] CA12 Varios excesos sin bloqueo activo | tasks 4.2 · aviso N>=2 |
| HU-308 CA12 | [HU-308] CA12 [borde] tres excesos | tasks 4.2 · aviso N |
| HU-308 CA6 | [HU-308] CA6 Sin excesos no hay aviso | tasks 4.2 · 0 excesos oculto |
| HU-308 CA7 | [HU-308] CA7 Bloqueo activo | tasks 4.2 · aviso bloqueo con fecha fin (Europe/Madrid) |
| HU-308 CA7 | [HU-308] CA7 [borde] aviso de excesos sustituido | HU-308 decisión aplicada |
| HU-308 CA8 | [HU-308] CA8 Historial | tasks 4.2 · historial, más reciente primero |
| HU-308 CA8 | [HU-308] CA8 [borde] total con recargo | design.md dec. 10 · totalCent |
| HU-308 CA9 | [HU-308] CA9 Historial vacío | tasks 4.2 |
| HU-308 CA10 | [HU-308] CA10 Viaje en curso | tasks 4.2 · código y vehículo |
| HU-308 CA10 | [HU-308] CA10 [borde] sin viaje en curso | tasks 4.2 |
| HU-308 CA11 | [HU-308] CA11 Importes y accesibilidad | tasks 4.2 · "1,00 €", labels |

## Huecos de la spec
- Formato exacto de fechas, duración y mensaje de historial vacío no definido: los tests aceptan varios formatos españoles.
- "Responsive" no es verificable en jsdom; no se comprueba.
- "Contratar bono" (CA2) pertenece a 4.3; no se comprueba aquí.
- Mock por `fetch` global (no se puede leer `client.ts`); se asume que `getUserId()` devuelve u1 por defecto.
