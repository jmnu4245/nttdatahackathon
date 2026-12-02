# Plan E1 · Estaciones y flota

Estado de las historias: todas en `aprobada` (Puerta 1).

| Orden | Historia | Título | Prioridad | Estimación | Dependencias |
|---|---|---|---|---|---|
| 1 | [HU-001](../historias/HU-001.md) | Datos semilla (estaciones, flota y usuarios demo) | Must | M | - |
| 2 | [HU-002](../historias/HU-002.md) | Listado de estaciones con disponibilidad | Must | M | HU-001 |
| 3 | [HU-003](../historias/HU-003.md) | Semáforo de estación | Must | S | HU-001, HU-002 |
| 4 | [HU-005](../historias/HU-005.md) | Búsqueda de vehículos con filtros | Must | M | HU-001 |
| 5 | [HU-006](../historias/HU-006.md) | Batería baja / no reservable | Must | S | HU-001, HU-005 |
| 6 | [HU-004](../historias/HU-004.md) | Ficha de estación | Must | M | HU-001, HU-002, HU-003, HU-005, HU-006 |
| 7 | [HU-007](../historias/HU-007.md) | Selector de usuario demo | Must | S | HU-001, HU-101 |

Notas de coherencia:
- HU-003 y HU-006 pasan de Should a Must: el resumen de HU-002 incluye `semaforo` y los vehículos de HU-005/HU-004 incluyen `reservable` y `bateriaBaja`, así que ninguna Must puede depender de una Should.
- HU-002 y HU-005 solo exigen que esos campos existan; su valor lo define y verifica HU-003/HU-006. Se implementan en la misma iteración (par HU-002+HU-003 y HU-005+HU-006), sin dependencia formal inversa.
- HU-004 pasa al orden 6 porque su contrato usa los campos de HU-003 y HU-006.
- HU-007 sube a Must (docs/decisiones.md): depende de HU-001 (usuarios semilla) y de HU-101 (E0, `GET /api/usuarios` y middleware `X-User-Id`), ambas Must. HU-101 debe implementarse antes que HU-007.
- Reparto E0/E1: el seed canónico y el autoseed viven en HU-001; HU-007 es solo frontend.
- Sin Must dependiendo de Should en E1.
