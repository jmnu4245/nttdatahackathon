## Why

BiciCampus necesita una base común antes de construir E1-E4: monorepo arrancable con un comando, contrato de errores homogéneo, reloj inyectable para testear reglas temporales, identificación de usuario demo por cabecera y convención de importes en céntimos. Sin esto, el resto de épicas no son testeables ni consistentes.

## What Changes

- Scaffolding npm workspaces (`apps/api`, `apps/web`) con scripts `dev`, `test`, `build`, `seed` (HU-100).
- `GET /api/usuarios` y middleware `X-User-Id` con roles, sin login/JWT/OAuth (HU-101).
- Contrato de errores `{ code, message }` con 404/422/409/403 y catálogo de códigos (HU-102).
- Reloj inyectable: `now: Date` en dominio y `createApp({ clock })` en API, con día en `Europe/Madrid` (HU-103).
- Helper `formatEuros` y validación de céntimos enteros (HU-104).

## Capabilities

### New Capabilities
- `monorepo`: arranque local y scripts (HU-100).
- `usuarios`: usuarios demo, roles e identificación (HU-101).
- `errores`: contrato de errores de negocio y validación (HU-102).
- `reloj`: reloj simulable en Europe/Madrid (HU-103).
- `importes`: céntimos y formato en euros (HU-104).

## Impact

Crea `package.json` raíz, `apps/api`, `apps/web`. Historias: [HU-100](../../../docs/historias/HU-100.md), [HU-101](../../../docs/historias/HU-101.md), [HU-102](../../../docs/historias/HU-102.md), [HU-103](../../../docs/historias/HU-103.md), [HU-104](../../../docs/historias/HU-104.md). Épica: [E0](../../../docs/epicas/E0.md).

## Fuera de alcance

- Seed canónico, idempotente y autoseed con BD vacía (HU-001, E1).
- Selector de usuario en UI (HU-007, E1) y checklist QA transversal (HU-105).
- Login, registro, JWT, OAuth; mapa, GPS y tiempo real.
- Cambio de hora (02:30) del reloj.
- Importes concretos y tarifas (E3); bonos y préstamos de u2/u3.
