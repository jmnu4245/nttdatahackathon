# CLAUDE.md · BiciCampus

Guía compartida para personas y subagentes. Trabajamos en **castellano**.

## Fuentes de verdad (leer por rutas)
- `docs/epicas/E0.md`–`E5.md` (y `CR1.md`/`CR2.md`): copia íntegra de la wiki. **No editar.**
- `docs/decisiones.md`: decisiones cerradas de producto y contrato técnico. **Prevalecen** sobre textos antiguos en `docs/historias/` o `docs/plan/`.
- `docs/historias/HU-XXX.md` y `docs/plan/E*-plan.md`: historias de usuario con criterios Gherkin y orden de ejecución.
- `openspec/specs/`: especificación viva. `openspec/changes/e<N>-<slug>/`: changes activos (agrupados por épica).
- `docs/evidencias/puertas.md`: registro de puertas humanas (`P1`, `P2`, `P3`, `PC`). **Lo escribe solo el coordinador tras la aprobación explícita de una persona; ningún subagente lo edita.**
- `docs/evidencias/sistema-agentes.drawio`: diagrama oficial del sistema de agentes (pestañas «Flujo principal» y «Cambios de requisitos»). Detalle de agentes y contratos en `docs/evidencias/sistema-agentes.md`.
- `.claude/hints/`: stack, estándares, seguridad y flujo de GitHub.

## Convenciones e IDs
- **IDs:** Épicas `E0`–`E5`, Cambios `CR1`/`CR2` (`CAMBIO-NN`), Historias `HU-XXX`, Reglas `R1`–`Rn`, Criterios `CA1`–`CAn`.
- **Issues GitHub:** título `[HU-XXX] <título>`, label `historia`, cuerpo con `Parte de la épica <ID>` y Gherkin.
- **Ramas y PRs:** `e<N>-<slug>` o `hu-<xxx>-<slug>`; PR a `main` con `Closes #<n>` y CI en verde.

## Contratos técnicos transversales
- **Stack:** Node 22, TypeScript estricto, Express 5 (`/api`, puerto 3001), SQLite (`better-sqlite3`), React + Vite (5173), Vitest + Supertest, zod.
- **App exportada:** `apps/api/src/app.ts` exporta `createApp({ clock?, db? })` sin `listen`.
- **Reloj inyectable:** funciones de dominio puras reciben `now: Date` (nunca `new Date()` ni `Date.now()`). Día de calendario en `Europe/Madrid`.
- **Errores:** siempre `{ code, message }` en castellano usando los códigos exactos de las épicas y `docs/decisiones.md` (sin inventar códigos).
- **Usuario:** cabecera `X-User-Id` (sin login/JWT).
- **Importes:** céntimos enteros (`INTEGER`); formato español en UI (`formatEuros`).
- **Contratos entre épicas:** `usuarios.bloqueado_hasta TEXT NULL` (ISO 8601 UTC, compartido E2↔E3).

## Reglas comunes de todos los subagentes
- Reciben **RUTAS**, nunca contenido pegado.
- Ante ambigüedad o falta de aprobación en `docs/evidencias/puertas.md`: responder `BLOQUEADO: <motivo>` y parar.
- Topes: 2 vueltas de corrección del revisor y hasta 3 intentos del implementador (haiku, haiku, sonnet); el resto, 2 reintentos. Si persiste, parar y explicar el fallo.
- Respetar estrictamente las `tools:` y los `hooks:` del frontmatter de cada agente (no tocar `.claude/settings.json` ni `.claude/hooks/**`).
