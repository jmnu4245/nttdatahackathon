# Changelog

## 2026-12-03 · E0 · HU-100, HU-101, HU-102, HU-103, HU-104

- Change `e0-base` archivado en `openspec/changes/archive/2026-12-03-e0-base/` tras QA APTO (vuelta 2).
- Base común del monorepo: npm workspaces (`apps/api`, `apps/web`) con scripts `dev`, `test`, `build` y `seed`; `GET /api/usuarios` con usuarios demo y roles, identificados por `X-User-Id` sin login ni JWT.
- Contrato de errores `{ code, message }` (404/422/409/403), reloj inyectable con `createApp({ clock })` y día en `Europe/Madrid`, y convención de importes en céntimos con `formatEuros`.
- Specs afectadas (creadas): `monorepo`, `usuarios`, `errores`, `reloj`, `importes`.
- HU-105 (checklist transversal de QA) no forma parte de este change; se verifica sobre E1–E4.
