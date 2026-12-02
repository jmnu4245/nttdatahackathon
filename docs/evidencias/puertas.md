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
