# Tarea-35 · mapa de tests
Encargo: docs/encargos/Tarea-35.md · Ficheros: apps/api/tests/tarifas.test.ts, apps/api/tests/repo/prestamos.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-302 CA9 | [HU-302] CA9 Cuenta el bono del inicio, no el de la devolución (caduca durante el viaje) | tasks.md 3.1 · bono vigente en `inicio` (préstamo EN_CURSO insertado en BD) |
| HU-302 CA11 | [HU-302] CA11 Límites de vigencia inclusivos (4 casos) | tasks.md 1.4/3.1 · vigencia inclusiva (préstamo EN_CURSO insertado en BD) |
| HU-303 CA5 | [HU-303] CA5 El día es el de la devolución | tasks.md 1.4/2.2 · tope diario por día Madrid de `fin` |
| HU-201 | [HU-201] prestamoEnCursoDeUsuario y prestamoPorId mapean la fila | tasks.md sección 0 · `Prestamo` ampliado (importeCent, recargoCent, bonoAplicado, sinCobro) |

## Huecos de la spec
- HU-302 CA10 no se toca (rojo hasta cambio de spec).
