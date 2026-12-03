# Tarea-40 · mapa de tests
Encargo: docs/encargos/Tarea-40.md · Fichero: apps/api/tests/cuenta.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-307 CA1 | [HU-307] CA1 Cuenta de usuario sin actividad | design.md dec. 10 · cuerpo vacío, tope 600 |
| HU-307 CA2 | [HU-307] CA2 Cuenta con bono | dec. 10 · bono `{tipo,desde,hasta}` sin id |
| HU-307 CA2 | [HU-307] CA2 [borde] bono que termina hoy sigue vigente | dec. 8/10 · `hasta` inclusivo |
| HU-307 CA3 | [HU-307] CA3 Bono caducado no se muestra como vigente | dec. 10 · bono null |
| HU-307 CA3 | [HU-307] CA3 [borde] bono futuro no se muestra hasta que empiece | dec. 10 · bono futuro null |
| HU-307 CA4 | [HU-307] CA4 Bloqueo con fecha de fin | dec. 10 · `bloqueo.hasta` ISO UTC |
| HU-307 CA4 | [HU-307] CA4 [borde] bloqueo que termina exactamente ahora ya no está activo | `bloqueado_hasta > now` |
| HU-307 CA5 | [HU-307] CA5 Sin bloqueo | dec. 10 · bloqueo null |
| HU-307 CA6 | [HU-307] CA6 Total pagado hoy | dec. 4 · suma importe_cent |
| HU-307 CA6 | [HU-307] CA6 [borde] el día es el de Madrid... | dec. 4 · día Europe/Madrid |
| HU-307 CA7 | [HU-307] CA7 Exceso de uso en los últimos 30 días | dec. 10 · excesos30dias |
| HU-307 CA7 | [HU-307] CA7 [borde] exceso a exactamente 30 días cuenta; 1 ms antes no | tasks 1.5 · `>= now - 30*24h` |
| HU-307 CA8 | [HU-307] CA8 Viaje en curso | dec. 10 · viajeEnCurso, fuera del historial |
| HU-307 CA9 | [HU-307] CA9 Historial con campos y orden | dec. 10 · historial inicio DESC y campos |
| HU-307 CA10 | [HU-307] CA10 Cargos de ayer no cuentan hoy | dec. 4 |
| HU-307 CA11 | [HU-307] CA11 Consultar la cuenta de otro | 403 NO_ES_TITULAR |
| HU-307 CA12 | [HU-307] CA12 Usuario del path inexistente | 403 NO_ES_TITULAR antes que nada |
| HU-307 CA13 | [HU-307] CA13 Usuario de la cabecera inexistente | 422 USUARIO_NO_ENCONTRADO |
| HU-307 CA13 | [HU-307] CA13 [borde] cabecera inexistente con :id de otro | precedencia 422 antes que 403 |
| HU-307 CA14 | [HU-307] CA14 El recargo no cuenta en el total pagado hoy | dec. 5 · totalCent = importe + recargo |

## Huecos de la spec
- Los tests dependen de la semilla E3 (`seedDatabase`): u2 bono PLUS, u3 bono caducado y bloqueo hasta 2026-11-27T13:30Z, y B-001/B-002/ST-01 de E1.
