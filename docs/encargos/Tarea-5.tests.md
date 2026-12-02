# Tarea-5 · mapa de tests
Encargo: docs/encargos/Tarea-5.md · Fichero: apps/api/tests/errores.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-102 CA1 | [HU-102] CA1 Formato de error de negocio | specs/errores · Formato homogéneo · 409/422/404/403 con `{ code, message }` |
| HU-102 CA2 | [HU-102] CA2 Códigos de la épica tal cual | specs/errores · Códigos como contrato · 409 VEHICULO_NO_DISPONIBLE |
| HU-102 CA2 | [HU-102] CA2 [borde] todo el catálogo mapea a su estado HTTP y conserva el código | design.md · Contrato de errores · tabla completa |
| HU-102 CA3 | [HU-102] CA3 Entrada inválida | specs/errores · Validación · 422 PARAMETRO_INVALIDO sin modificar datos |
| HU-102 CA3 | [HU-102] CA3 [borde] parse devuelve el dato válido y lanza AppError PARAMETRO_INVALIDO si no | tasks 2.3 · `parse` |
| HU-102 CA3 | [HU-102] CA3 [borde] un ZodError sin envolver llega como 422 PARAMETRO_INVALIDO | tasks 2.2 · ZodError a 422 |
| HU-102 CA3 | [HU-102] CA3 [borde] error inesperado es 500 ERROR_INTERNO con { code, message } | design.md · 500 ERROR_INTERNO |
| HU-102 CA4 | [HU-102] CA4 Mensajes en castellano | specs/errores · `message` en castellano |
| HU-102 CA5 | [HU-102] CA5 Recurso inexistente | 404 ESTACION_NO_ENCONTRADA |
| HU-102 CA5 | [HU-102] CA5 [borde] VEHICULO, PRESTAMO e INCIDENCIA no encontrados son 404 | 404 de los demás recursos |
| HU-102 CA5 | [HU-102] CA5 [borde] USUARIO_NO_ENCONTRADO es 422 y no 404 | design.md · excepción 422 |
| HU-102 CA6 | [HU-102] CA6 Permisos | 403 NO_ES_TITULAR / ROL_NO_AUTORIZADO |

## Huecos de la spec
- CA4: la spec no fija el texto de los mensajes; el test solo descarta mensajes en inglés típicos (zod por defecto) y que se filtre el texto del error interno.
- Los tests usan una app Express mínima con rutas de prueba y `errorHandler` (no dependen de `createApp`).
