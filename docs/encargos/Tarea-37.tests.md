# Tarea-37 · mapa de tests
Encargo: docs/encargos/Tarea-37.md · Fichero: apps/api/tests/tarifas.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-302 CA9 | [HU-302] CA9 Cuenta el bono del inicio, no el de la devolución (caduca durante el viaje) | specs/tarifas · bono fijado al desbloquear (helper viajeDirecto fija bono_aplicado) |
| HU-302 CA10 | [HU-302] CA10 Cuenta el bono del inicio (se contrata durante el viaje) | specs/tarifas · CA10; bono_aplicado = NULL fijado en el desbloqueo real |
| HU-302 CA11 | [HU-302] CA11 Límites de vigencia inclusivos (x4) | specs/tarifas · CA11 |
| HU-303 CA5 | [HU-303] CA5 El día es el de la devolución | specs/tarifas · HU-303 CA5 |

## Huecos de la spec
- La forma de la respuesta de GET /api/prestamos/en-curso no está fijada en la spec; se verifica el valor fijado leyendo `prestamos.bono_aplicado` en la BD.
