# Tarea-33 · mapa de tests
Encargo: docs/encargos/Tarea-33.md · Fichero: apps/api/tests/tarifas.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-301 CA1-CA7 | [HU-301] CA1 … CA7 | design.md decisión 2 · tarifa base · `POST /api/prestamos/:id/devolver` (importeCent, recargoCent, bonoAplicado, minutos) |
| HU-301 CA8 | [HU-301] CA8 Cálculo con reloj inyectable | tasks 1.2 · `tarifaBase("BICI", 31, null) = 50` (dominio; ya implementado, pasa) |
| HU-301 CA9 | [HU-301] CA9 El cargo se registra en el viaje | tasks 3.2 · `GET /api/prestamos/:id` 200 con totalCent |
| HU-301 CA9 | [HU-301] CA9 [borde] otro usuario no es titular | 403 NO_ES_TITULAR |
| HU-301 CA9 | [HU-301] CA9 [borde] préstamo inexistente es 404 antes que 403 | 404 PRESTAMO_NO_ENCONTRADO |
| HU-301 CA9 | [HU-301] CA9 [borde] usuario inexistente | 422 USUARIO_NO_ENCONTRADO (middleware; ya pasa) |
| HU-301 CA9 | [HU-301] CA9 [borde] préstamo en curso: importes nulos y total 0 | design.md decisión 11 · totalCent = (importe ?? 0) + (recargo ?? 0) |
| HU-302 CA1-CA10 | [HU-302] CA1 … CA10 | design.md decisiones 2 y 3 · bono vigente al inicio |
| HU-302 CA11 | [HU-302] CA11 Límites de vigencia inclusivos (4 variantes) | decisión 3 · `desde <= dia <= hasta` inclusivo |
| HU-303 CA1-CA8 | [HU-303] CA1 … CA8 | decisión 4 · tope 600 por día de devolución y usuario, recargo excluido |
| HU-303 CA5 | [HU-303] CA5 [borde] cargos del día anterior no cuentan | decisión 4 |
| HU-304 CA1-CA8 | [HU-304] CA1 … CA8 | decisiones 5 y 6 · recargo 500 si > 240 min, sin_cobro |

## Huecos de la spec
- La spec no lista el campo `excedido` en la respuesta del `Prestamo`; se asume `excedido: boolean` (campo existente de E2).
- Los cargos previos del día se insertan directamente en `prestamos` (FINALIZADO) y los bonos en `bonos`; no hay endpoint de test para ello.
