# Plan E3 · Tarifas, bonos y penalizaciones

Estado de las historias: todas en `borrador` (pendientes de aprobación humana). E3 depende de E1 (HU-001 usuarios semilla) y de E2 (préstamos, devolución, `USUARIO_BLOQUEADO`).

| Orden | Historia | Título | Prioridad | Estimación | Dependencias |
|---|---|---|---|---|---|
| 1 | [HU-300](../historias/HU-300.md) | Datos semilla de E3 (bonos y excesos de u2/u3) | Must | S | HU-001, HU-201 |
| 2 | [HU-301](../historias/HU-301.md) | Cálculo de la tarifa estándar al devolver | Must | M | HU-204, HU-201 |
| 3 | [HU-302](../historias/HU-302.md) | Ventajas de tarifa por bono | Must | M | HU-300, HU-301 |
| 4 | [HU-303](../historias/HU-303.md) | Tope diario de tarifas | Must | S | HU-301, HU-302 |
| 5 | [HU-304](../historias/HU-304.md) | Recargo por exceso de uso | Must | S | HU-303 |
| 6 | [HU-305](../historias/HU-305.md) | Penalización: bloqueo por excesos repetidos | Must | M | HU-300, HU-304 |
| 7 | [HU-306](../historias/HU-306.md) | Contratar un bono (API) | Must | M | HU-300, HU-101 |
| 8 | [HU-307](../historias/HU-307.md) | Consulta de "Mi cuenta" (API) | Must | M | HU-302, HU-303, HU-304, HU-305, HU-101 |
| 9 | [HU-308](../historias/HU-308.md) | Vista "Mi cuenta" (interfaz) | Should | M | HU-307, HU-007 |
| 10 | [HU-309](../historias/HU-309.md) | Contratar bono desde la interfaz | Should | S | HU-306, HU-308 |

Notas de coherencia:
- Ninguna Must depende de una Should ni de una historia posterior en el orden. Las historias de interfaz (HU-308, HU-309) son Should porque la API (HU-306, HU-307) cubre todas las reglas R1-R9.
- HU-301 depende de las historias de E2 (devolución, `minutos`), fuera de este plan.
- HU-305 depende de HU-304 porque el bloqueo se calcula con los préstamos `excedido`; el rechazo `USUARIO_BLOQUEADO` es de E2 R3.
- HU-300 incluye los datos de u2 y u3 de E0 que HU-001 excluye.
- HU-308 depende de HU-007 (selector de usuario demo, ahora Must en E1-plan, con HU-001 y HU-101), que envía `X-User-Id`. HU-306 y HU-307 dependen de HU-101 (middleware `X-User-Id`).
- Decisiones aplicadas (docs/decisiones.md): `GET /api/usuarios/:id/cuenta` con 403 `NO_ES_TITULAR`; semilla de u3 (B-001/B-002, bloqueo hasta 2026-11-27 14:30); ventana de 30 días inclusiva; 3+ excesos renuevan a último exceso + 7d; CA6 de HU-303 con u1; viaje con incidencia GRAVE (E4 R7) ni se cobra ni cuenta como excedido (HU-304, HU-305).
- Cobertura de reglas: R1 HU-301/302, R2 HU-302, R3 HU-303/307/308, R4 HU-304, R5 HU-305/307/308, R6 HU-306/309, R7 HU-306/309, R8 HU-306/307/309, R9 HU-307/308.
