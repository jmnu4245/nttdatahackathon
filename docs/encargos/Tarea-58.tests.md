# Tarea-58 · mapa de tests
Encargo: docs/encargos/Tarea-58.md · Fichero: apps/web/tests/FormularioIncidencia.test.tsx

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-409 CA1 | [HU-409] CA1 Formulario accesible | tasks.md 7.1 · selector y textarea con label, botón enviar |
| HU-409 CA2 | [HU-409] CA2 Envío correcto | design.md · POST /api/vehiculos/:id/incidencias · confirmación y limpieza |
| HU-409 CA3 | [HU-409] CA3 Batería solo en patinetes | tasks.md 7.1 · BATERIA solo si tipo PATINETE |
| HU-409 CA3 | [HU-409] CA3 [borde] sin tipo de vehículo no se ofrece BATERIA | tasks.md 7.1 · `tipo?` opcional |
| HU-409 CA4 | [HU-409] CA4 Errores de negocio legibles | DESCRIPCION_INVALIDA, TIPO_NO_APLICABLE, INCIDENCIA_DUPLICADA, LIMITE_INCIDENCIAS (mensaje distinto, role=alert) |
| HU-409 CA4 | [HU-409] CA4 [borde] un error no limpia la descripción | tasks.md 7.1 · limpieza solo al éxito |
| HU-409 CA5 | [HU-409] CA5 Contador de caracteres | contador `n/200` (201/200) |
| HU-409 CA5 | [HU-409] CA5 [borde] 200 caracteres exactos | contador 200/200 |
| HU-409 CA6 | [HU-409] CA6 Aviso de vehículo averiado tras grave | gravedad GRAVE · fuera de servicio |
| HU-409 CA6 | [HU-409] CA6 [borde] LEVE sin aviso | gravedad LEVE |
| HU-409 CA7 | [HU-409] CA7 Responsive | sin anchos fijos en px > 320 (aproximación) |

## Huecos de la spec
- No se define el texto de los mensajes ni el elemento donde se muestran; se asume `role="alert"`, y labels que casan /tipo/i y /descripci/i, botón /enviar/i.
- CA7 no es verificable en jsdom; el test es una aproximación.
- CA4 permite "BATERIA no ofrecida o mensaje"; se testea la primera opción.
