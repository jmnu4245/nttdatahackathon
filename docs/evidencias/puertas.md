# Registro de puertas humanas

Todas las aprobaciones humanas del flujo SDD se registran en esta tabla.
El hook `.claude/hooks/guard-puertas.js` lee este fichero de forma determinista:

- **P1 (Puerta 1 · Historias y plan):** requerida antes de escribir en `openspec/changes/<id>/` para una `HU-XXX`.
- **P2 (Puerta 2 · Spec OpenSpec):** requerida antes de escribir código en `apps/*/src/` o `packages/*/src/`.
- **P3 (Puerta 3 · Veredicto QA):** aprobación antes de archivar el change y documentar.
- **PC (Puerta de cambio):** aprobación ante un cambio de requisitos (`CAMBIO-NN`).

Formato obligatorio de fila aprobada:
`| <P1|P2|P3|PC> | <HU-XXX o change-id> | APROBADA | YYYY-MM-DD | <notas> |`

| Puerta | Artefacto / ID | Estado | Fecha | Notas |
|---|---|---|---|---|
| P1 | HU-100 | APROBADA | 2026-12-02 | E0 · Arranque local y scripts del monorepo |
| P1 | HU-101 | APROBADA | 2026-12-02 | E0 · Usuarios demo y roles (sin autenticación) |
| P1 | HU-102 | APROBADA | 2026-12-02 | E0 · Contrato de errores de negocio y validación |
| P1 | HU-103 | APROBADA | 2026-12-02 | E0 · Reloj simulable en Europe/Madrid |
| P1 | HU-104 | APROBADA | 2026-12-02 | E0 · Importes en céntimos y formato en euros |
| P1 | HU-001 | APROBADA | 2026-12-02 | E1 · Datos semilla (estaciones, flota y usuarios demo) |
| P1 | HU-002 | APROBADA | 2026-12-02 | E1 · Listado de estaciones con disponibilidad |
| P1 | HU-003 | APROBADA | 2026-12-02 | E1 · Semáforo de estación |
| P1 | HU-004 | APROBADA | 2026-12-02 | E1 · Ficha de estación con sus vehículos |
| P1 | HU-005 | APROBADA | 2026-12-02 | E1 · Búsqueda de vehículos con filtros combinables |
| P1 | HU-006 | APROBADA | 2026-12-02 | E1 · Aviso de batería baja y vehículo no reservable |
| P1 | HU-007 | APROBADA | 2026-12-02 | E1 · Selector de usuario demo en la cabecera |
