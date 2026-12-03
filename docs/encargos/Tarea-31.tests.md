# Tarea-31 · mapa de tests
Encargo: docs/encargos/Tarea-31.md · Fichero: apps/api/tests/seed-e3.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-300 CA1 | [HU-300] CA1 Bono de u2 | tasks.md 2.3 · bono seed-bono-u2 PLUS |
| HU-300 CA2 | [HU-300] CA2 Bono caducado de u3 | tasks.md 2.3 · bono seed-bono-u3 BASICO |
| HU-300 CA3 | [HU-300] CA3 u1 sin bono | tasks.md 2.3 |
| HU-300 CA4 | [HU-300] CA4 Excesos de u3 | tasks.md 2.3 · préstamos B-001/B-002, recargo 500, bloqueo 2026-11-27T13:30Z |
| HU-300 CA4 | [HU-300] CA4 [borde] préstamos semilla… | tasks.md 2.3 · 270 min, importe 0, sin_cobro 0, vehículos intactos |
| HU-300 CA5 | [HU-300] CA5 Resto de usuarios sin excesos | tasks.md 2.3 |
| HU-300 CA5 | [HU-300] CA5 [borde] u1, u4 y u5 sin bonos… | tasks.md 2.3 |
| HU-300 CA6 | [HU-300] CA6 Idempotencia | tasks.md 2.3 · INSERT OR IGNORE |
| HU-300 CA6 | [HU-300] CA6 [borde] el bloqueo de u3 no se sobrescribe… | tasks.md 2.3 · UPDATE ... bloqueado_hasta IS NULL |

## Huecos de la spec
- Nombre de columna `prestamos.vehiculo_id` asumido (tasks.md solo cita las columnas nuevas).
