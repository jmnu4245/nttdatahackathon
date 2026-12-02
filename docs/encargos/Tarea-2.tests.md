# Tarea-2 · mapa de tests
Encargo: docs/encargos/Tarea-2.md · Fichero: apps/api/tests/monorepo.test.ts

| Criterio | Test (`it`) | Requisito / código que comprueba |
|---|---|---|
| HU-100 CA1 | [HU-100] CA1 Arranque con un solo comando | script `dev` en raíz; `apps/web/vite.config.ts` puerto 5173 y proxy `/api` a `http://localhost:3001` |
| HU-100 CA2 | [HU-100] CA2 Sin servicios externos | ninguna dependencia es cliente de BD/servicio externo; better-sqlite3 declarado |
| HU-100 CA3 | [HU-100] CA3 Script seed disponible en la raíz | raíz `seed` delega en `apps/api`; `apps/api` tiene `seed` |
| HU-100 CA3 | [HU-100] CA3 [borde] el workspace apps/api expone seed que delega la raíz | workspaces `apps/*` |
| HU-100 CA4 | [HU-100] CA4 Scripts esperados por CI | raíz tiene `dev`, `test`, `build`, `seed` |

## Verificación manual (no comprobable estáticamente)
- CA1: `npm install && npm run dev` responde en 3001 (`/api`) y 5173 con proxy.
- CA2: la BD es el fichero `apps/api/data/bicicampus.db` y la app arranca sin errores.
- CA3: `npm run seed` carga realmente los datos semilla.

## Huecos de la spec
- Ninguno.
