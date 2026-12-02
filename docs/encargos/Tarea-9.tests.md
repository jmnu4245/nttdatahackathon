# Tarea-9 · mapa de tests
Encargo: docs/encargos/Tarea-9.md · Fichero: apps/api/tests/importes.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-104 CA2 | [HU-104] CA2 Almacenamiento y API en céntimos enteros | specs/importes · Importes en céntimos enteros · `assertCentimos` devuelve el entero |
| HU-104 CA2 | [HU-104] CA2 [borde] un entero escrito con decimales (2.0) es entero válido | `Number.isInteger(2.0)` |
| HU-104 CA3 | [HU-104] CA3 Sin errores de coma flotante | tasks 5.2 · `sumarCentimos` exacto |
| HU-104 CA3 | [HU-104] CA3 [borde] suma sin argumentos es 0 y con uno devuelve el mismo | `sumarCentimos` |
| HU-104 CA4 | [HU-104] CA4 Importe no entero rechazado | 422 PARAMETRO_INVALIDO (AppError) |
| HU-104 CA4 | [HU-104] CA4 [borde] 1.0000001, NaN e Infinity se rechazan | 422 PARAMETRO_INVALIDO |

## Huecos de la spec
- No se define si `sumarCentimos` rechaza argumentos no enteros; no se testea.
- No se define si los negativos son válidos (`Number.isInteger` los acepta); no se testea.
- CA1 y CA5 (formato) quedan en `apps/web/tests/formatEuros.test.ts`, fuera de este encargo.
