# BiciCampus

**NTT DATA x UPV Agentic Engineering Hackathon** · 1–3 diciembre 2026

Sistema de préstamo de bicis y patinetes del campus, construido con un sistema de agentes de Claude Code siguiendo un flujo SDD (Spec-Driven Development) con OpenSpec y puertas de aprobación humanas.

## Arrancar

Requisitos: Node.js 22.

```bash
npm install
npm run seed      # carga los datos semilla en SQLite (apps/api/data/)
npm run dev -w apps/api   # API en http://localhost:3001/api (terminal 1)
npm run dev -w apps/web   # web en http://localhost:5173      (terminal 2)
npm test          # Vitest + Supertest (api y web)
npm run build
```

El usuario activo se elige en la web (selector de usuario demo) y viaja en la cabecera `X-User-Id`.

## Stack

Node 22 · TypeScript estricto · Express 5 · SQLite (`better-sqlite3`) · React + Vite · Vitest + Supertest · zod.

- `apps/api`: API REST (`createApp({ clock?, db? })` en `src/app.ts`, reloj inyectable).
- `apps/web`: interfaz React.

## Alcance entregado

| Épica | Contenido | Estado |
|---|---|---|
| E0 | Base del proyecto | Archivado |
| E1 | Estaciones y flota | Archivado |
| E2 | Reservas y préstamos | Archivado |
| E3 | Tarifas, bonos y penalizaciones | Archivado |
| E4 | Incidencias, mantenimiento y panel | Archivado |
| — | Design system de la UI (`ui-stylebook`) | Archivado |

Detalle por épica en [`CHANGELOG.md`](CHANGELOG.md). Changes archivados en `openspec/changes/archive/` y especificación viva en `openspec/specs/`.

## Sistema de agentes

Coordinador (sesión principal, `/ciclo` y `/cambio`) que orquesta seis subagentes: `analista`, `autor-specs`, `disenador-tests`, `implementador`, `revisor` y `documentador`. Las puertas humanas (P1 historias, P2 specs, P3 merge, PC cambios de requisitos) quedan registradas en `docs/evidencias/puertas.md`.

## Dónde mirar (evidencias)

- [`docs/evidencias/sistema-agentes.md`](docs/evidencias/sistema-agentes.md) y `sistema-agentes.drawio` (diagramas `sistema-agentes-flujo.png` y `sistema-agentes-cambios.png`): agentes, modelos, contratos y puertas.
- [`docs/evidencias/trazabilidad.md`](docs/evidencias/trazabilidad.md): épica → historia → criterio → spec → test → commit.
- [`docs/evidencias/puertas.md`](docs/evidencias/puertas.md): aprobaciones humanas.
- `docs/evidencias/qa/`: informes del revisor por change · `docs/evidencias/pr/`: cuerpos de PR.
- `docs/evidencias/coste-*.md`: coste por miembro · [`lecciones.md`](docs/evidencias/lecciones.md).
- Fuentes: `docs/epicas/` (wiki), `docs/historias/` (HU con Gherkin), `docs/plan/`, `docs/decisiones.md`, `docs/encargos/` (encargos por tarea).
- Configuración de agentes: `.claude/agents/`, `.claude/commands/`, `.claude/skills/`, `.claude/hints/`, `CLAUDE.md`.
