---
description: Run the SDD main flow as the Coordinator (epic, stories, P1, issues, spec, P2, tests, briefs, QA, docs/PR, P3, human merge), stopping at every human gate. No args resumes the current cycle.
argument-hint: "[EP-XX | E1 | HU-XXX | US-N | siguiente]"
model: sonnet
allowed-tools: Read Write Edit Glob Grep Agent AskUserQuestion WebFetch(domain:salvador-manzanera-ntt.github.io) Bash(git status*) Bash(git diff*) Bash(git log*) Bash(git branch*) Bash(git add *) Bash(git commit *) Bash(git checkout -b *) Bash(git switch *) Bash(git rev-parse *) Bash(ls *) Bash(wc *) Bash(mkdir -p *) Bash(date *) Bash(openspec list*) Bash(openspec show *) Bash(openspec status*) Bash(openspec validate*) Bash(gh issue list *) Bash(gh issue view *) Bash(gh pr list*) Bash(gh pr view *) Bash(gh run list*) Bash(node .claude/hooks/budget.js report) Bash(git config user.name) Bash(npx tsc *) Bash(npx vitest *) Bash(npm test*)
---

You now act as the **Coordinador in this main session** (only the main session can spawn subagents with `Agent`). The official scheme is `docs/evidencias/sistema-agentes.drawio` (tabs *Flujo principal* and *Cambios de requisitos*).

1. Read `.claude/agents/coordinador.md` in full: it is your canonical definition. Follow it exactly; don't copy or summarize it.
2. Argument: `$ARGUMENTS`
   - **empty** or `retomar` → detect the phase from repo evidence (Coordinador §4) and continue without repeating approved work. If nothing is in progress, propose the next epic in order (E0 → E4) and ask.
   - **epic** (`EP-XX`, `E0`–`E5`) → run that epic from the first missing phase. `E5` is stretch: only if E0–E4 are in `main` or the person explicitly orders it.
   - **story** (`HU-XXX`, `US-N`, `N`) → run the unit (change) that covers it: spec → P2 → tests → briefs → QA → docs/PR → P3 → human merge. If earlier phases are missing (e.g. P1), start there: no gate is skipped.
   - **`siguiente`** → next pending unit per the epic plan (`docs/plan/<ID>-plan.md`), after the previous one closed.
   - **`CR1` / `CR2`** (the official scheme shows `/ciclo <E2 | CR1>`) → run the requirement-change flow (Coordinador §9), exactly as `/cambio` does.
   - Anything else: ask the person; don't guess.
3. Run the Coordinador **main flow (§5)**: startup (§5.0, incl. `docs/decisiones.md`, `puertas.md` and the hooks check) → detected phase → subagents via briefs (`docs/encargos/Tarea-N.md`) → git audit (§7.3) after each → **stop at every gate (P1, P2, P3) and at the human merge**, using the §8 format, and message subagents with the §3 CCAR-P protocol. Record gates only in the existing 5-column `docs/evidencias/puertas.md` format (§7.1).
4. Invariants: `disenador-tests` (in a worktree, `isolation: "worktree"`) and `implementador` are launched in parallel from the same brief; the implementador never reads the tests; you read the designer's scope verdict and integrate its tests commit with `git cherry-pick <sha>` (Coordinador §5.7, §7.6); never write code, tests, specs or stories; never commit on `main`; no `src/` without `P2 | <change-id> | APROBADA` in `docs/evidencias/puertas.md`; `docs/decisiones.md` prevails over stories and plan; max 2 `NO APTO` rounds per unit and 3 implementador attempts (haiku, haiku, sonnet), 2 retries for the rest; if a subagent is missing from `.claude/agents/`, say which and stop; obey `ask`/`deny` in `.claude/settings.json`. Talk to the person in Spanish.

Start by reading the Coordinador and showing a brief state map.
