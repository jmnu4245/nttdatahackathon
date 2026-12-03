# Tarea-44 · mapa de tests
Encargo: docs/encargos/Tarea-44.md · Fichero: apps/api/tests/incidencias-seed.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-400 CA1 | [HU-400] CA1 Carga de la incidencia semilla | design.md · Modelo de datos · Semilla |
| HU-400 CA1 | [HU-400] CA1 [borde] id INC-001 y creada_en fijada en ISO UTC | design.md · Semilla `2026-11-29T09:00:00Z` |
| HU-400 CA2 | [HU-400] CA2 Coherencia con la flota semilla | tasks.md 1.2 · B-060 AVERIADO en ST-08, 1 incidencia |
| HU-400 CA3 | [HU-400] CA3 Idempotencia | tasks.md 1.2 · INSERT OR IGNORE |
| HU-400 CA4 | [HU-400] CA4 Seed no pisa el estado atendido | design.md · no pisa estado |
| HU-400 CA4 | [HU-400] CA4 [borde] una incidencia RESUELTA tampoco se reabre | design.md · no pisa estado |

## Huecos de la spec
- CA4 menciona `npm run dev`; se simula re-ejecutando `seedDatabase(db)` (el arranque solo siembra si la BD está vacía, no comprobado).
