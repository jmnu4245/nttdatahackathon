# Tarea-11 · mapa de tests
Encargo: docs/encargos/Tarea-11.md · Fichero: apps/api/tests/seed.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-001 CA1 | [HU-001] CA1 Carga de estaciones | seed/spec.md · Seed canónico · 9 estaciones, 8 activas, capacidad 112 |
| HU-001 CA2 | [HU-001] CA2 Carga de flota | seed/spec.md · 60 bicis, 20 patinetes, solo B-060 AVERIADO |
| HU-001 CA3 | [HU-001] CA3 Batería de patinetes (progresión y extremos) | seed/spec.md · baterías |
| HU-001 CA4 | [HU-001] CA4 Reparto por estación ST-0n (8 casos, it.each) | seed/spec.md · reparto |
| HU-001 CA5 | [HU-001] CA5 Estación inactiva sin vehículos | seed/spec.md |
| HU-001 CA6 | [HU-001] CA6 Ubicación del vehículo averiado | seed/spec.md |
| HU-001 CA7 | [HU-001] CA7 Usuarios demo de E0 | seed/spec.md · Usuarios demo |
| HU-001 CA7 | [HU-001] CA7 [borde] no se cargan bonos ni préstamos | seed/spec.md (solo si existen las tablas) |
| HU-001 CA8 | [HU-001] CA8 Idempotencia del seed | seed/spec.md · Seed idempotente |
| HU-001 CA8 | [HU-001] CA8 [borde] segunda ejecución no pisa estados existentes | design.md · decisión 2 |
| HU-001 CA9 | [HU-001] CA9 Seed automático en dev con BD vacía | isDatabaseEmpty + seedDatabase |
| HU-001 CA9 | [HU-001] CA9 [borde] BD con solo usuarios no se considera vacía | design.md · isDatabaseEmpty |
| HU-001 CA10 | [HU-001] CA10 Dev no recarga una BD con datos | isDatabaseEmpty + seedDatabase |

## Huecos de la spec
- CA9/CA10 hablan de `npm run dev`; no se arranca server.ts (listen). Se verifica la lógica `isDatabaseEmpty` -> `seedDatabase`.
- Nombres de tablas/columnas (`estacion_id`, `activa`, `bonos`, `prestamos`) tomados de design.md; los de bonos/préstamos no están definidos.
