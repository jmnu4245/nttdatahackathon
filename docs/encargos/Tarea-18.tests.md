# Tarea-18 · mapa de tests
Encargo: docs/encargos/Tarea-18.md · Fichero: apps/api/tests/domain/prestamos.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-200 CA3-CA7, CA20, CA21 | [HU-200] CA3..CA7, CA20, CA21 | design.md §3 · `dentroDeHorario` / R1 `FUERA_DE_SERVICIO` (07:00:00-22:00:00 inclusivo) |
| HU-200 CA8-CA11 | [HU-200] CA8..CA11 | design.md §4 · R2 `VEHICULO_NO_DISPONIBLE` |
| HU-200 CA13 | [HU-200] CA13 Usuario bloqueado | R3 `USUARIO_BLOQUEADO` |
| HU-200 CA14, CA15 | [HU-200] CA14, CA15 | R4 `PRESTAMO_ACTIVO` |
| HU-200 CA16-CA18 | [HU-200] CA16..CA18 | R5 `BATERIA_INSUFICIENTE` (umbral 20) |
| HU-200 bordes | [HU-200] CA3/CA4/CA10/CA16 [borde] … | horario CEST, 06:59:59, batería 0, reservar con RESERVADO |
| HU-201 CA7-CA19 | [HU-201] CA7..CA19 | R1-R6 al desbloquear; reserva válida mientras `now <= expiraEn` |
| HU-201 bordes | [HU-201] CA4/CA5/CA6/CA7/CA8/CA2/CA3 [borde] … | expiración 09:20:00 / 09:20:01, reserva CADUCADA tras mantenimiento, `generarCodigo` |
| HU-202 CA1-CA6 | [HU-202] CA1..CA6 | design.md §2 · precedencia R1..R6 |
| HU-202 bordes | [HU-202] CA4/CA5 [borde] … | R4 antes de R6, R5 antes de R6 con reserva ACTIVA vencida |
| HU-204 CA2-CA4 | [HU-204] CA2..CA4 | `calcularMinutos` = ceil(ms/60000) |
| HU-205 CA1-CA7 | [HU-205] CA1..CA7 | `bateriaTrasViaje` = max(0, b - floor(min/3)), null en bici |
| HU-206 CA1-CA5 | [HU-206] CA1..CA5 | `esExcedido` (> 4 h en ms) |

`it.todo` (requieren HTTP/BD): HU-200 CA1, CA2, CA12, CA19, CA20 (usuario inexistente); HU-201 CA1, CA20; HU-204 CA1, CA5-CA19.

## Huecos de la spec
- Tipo de `Reserva.creadaEn/expiraEn` en `validarAcceso` (string ISO vs Date): los tests usan ISO string (design.md "Fechas ISO 8601 UTC").
- Tipo de `rnd` en `generarCodigo`: los tests asumen `() => number` en [0,1).
- Forma de `Vehiculo` (`id, tipo, estado, bateria, estacionId`) tomada del diccionario de E1.
- Campo HTTP de `AppError` (status) no especificado: solo se asserta `code`.
- HU-200 tiene dos escenarios CA20 (usuario inexistente y cierre inclusivo).
