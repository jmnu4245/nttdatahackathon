# Tarea-45 · mapa de tests
Encargo: docs/encargos/Tarea-45.md · Fichero: apps/api/tests/domain/incidencias-validacion.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-401 CA3 | [HU-401] CA3 Gravedad derivada del tipo (x6 tipos) | tasks 2.1 · `gravedadDeTipo` |
| HU-401 CA4 | [HU-401] CA4 Descripción demasiado corta | `validarDescripcion` · DESCRIPCION_INVALIDA |
| HU-401 CA5 | [HU-401] CA5 Valores frontera de la descripción | 4/5/200/201 caracteres |
| HU-401 CA5 | [HU-401] CA5 [borde] la longitud se mide tras recortar espacios | design.md decisión 4 (trim) |
| HU-401 CA5 | [HU-401] CA5 [borde] devuelve la descripción válida recortada | design.md decisión 4 |
| HU-401 CA6 | [HU-401] CA6 Descripción ausente o vacía | DESCRIPCION_INVALIDA |
| HU-401 CA6 | [HU-401] CA6 [borde] valores que no son string | tasks 2.1 (solo `string`) |
| HU-401 CA7 | [HU-401] CA7 Descripción solo con espacios | DESCRIPCION_INVALIDA |
| HU-401 CA8 | [HU-401] CA8 BATERIA sobre una bici | `validarTipoAplicable` · TIPO_NO_APLICABLE |
| HU-401 CA8 | [HU-401] CA8 [borde] el resto de tipos sí aplican a una bici | tasks 2.1 |
| HU-401 CA9 | [HU-401] CA9 BATERIA sobre un patinete | tasks 2.1 |
| HU-401 CA13 | [HU-401] CA13 Precedencia de validación R1 → R2 → R3 → R4 | design.md decisión 3 (parcial, dominio) |

## Huecos de la spec
- CA13: la precedencia se aplica en la ruta (tarea 4.1); en dominio solo se verifica que cada regla lanza su código.
- Los errores se comprueban por `.code` (AppError); no se ha leído `errors.ts`.
