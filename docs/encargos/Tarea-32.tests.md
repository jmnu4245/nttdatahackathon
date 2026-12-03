# Tarea-32 · mapa de tests
Encargo: docs/encargos/Tarea-32.md · Fichero: apps/api/tests/seed.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-001 CA7 | [HU-001] CA7 [borde] no se cargan bonos ni préstamos fuera de los de HU-300 | decisiones.md §6 E3 · bonos solo de u2/u3; préstamos solo `seed-prestamo-u3-1/2` de u3; u1, u4, u5 sin bonos ni préstamos |

## Huecos de la spec
- Se asume la columna `usuario_id` en `prestamos` (el encargo no la nombra explícitamente).
