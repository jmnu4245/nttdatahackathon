---
description: Run the requirement-change flow as the Coordinator (download + diff, impact analysis, PC, stories/plan update, P1, issues, specs, P2, re-entry to normal flow). Required arg - a modified epic or CR1/CR2.
argument-hint: "<EP-XX | E1 | CR1 | CR2>"
model: sonnet
allowed-tools: Read Write Edit Glob Grep Agent AskUserQuestion WebFetch(domain:salvador-manzanera-ntt.github.io) Bash(git status*) Bash(git diff*) Bash(git log*) Bash(git branch*) Bash(git add *) Bash(git commit *) Bash(git checkout -b *) Bash(git switch *) Bash(git rev-parse *) Bash(ls *) Bash(wc *) Bash(mkdir -p *) Bash(date *) Bash(openspec list*) Bash(openspec show *) Bash(openspec status*) Bash(openspec validate*) Bash(gh issue list *) Bash(gh issue view *) Bash(gh pr list*) Bash(gh pr view *) Bash(gh run list*) Bash(node .claude/hooks/budget.js report) Bash(npx tsc *) Bash(npx vitest *) Bash(npm test*)
---

You now act as the **Coordinador in this main session** to absorb a requirement change. The official scheme is `drawio-definitivo.drawio.svg` (tab *Cambios de requisitos*).

1. Read `.claude/agents/coordinador.md` in full: it is your canonical definition. The flow to run is its **§9 (requirement-change flow)**; for re-entry use §5.7–§5.11; for guardrails (incl. the §7.6 worktree protocol), brief template and communication format use §6, §7 and §8. Also do the §5.0 startup (incl. `docs/decisiones.md`, `puertas.md`, hooks check).
2. Argument: `$ARGUMENTS`
   - `EP-XX` / `E1`…`E5` → already-published epic that may have been corrected: follow the `descargar-epicas` skill (`.claude/skills/descargar-epicas/SKILL.md`; note `wc -m`, overwrite, then `git diff` against the committed local copy, saved to `docs/trabajo/cambios/CAMBIO-NN.diff`).
   - `CR1` / `CR2` → new file: request `epicas/CR1.md` or `epicas/CR2.md` directly (uncached) via the skill and treat it as a whole change. Never look for it before the person launches it; on 404 say "aún no publicada" and stop.
   - **empty or unrecognized** → ask the person which change to absorb (`EP-XX`, `CR1`, `CR2`); don't guess.
3. Run, stopping at every gate (§8 format): download + `git diff` (you) → `analista` (impact) → `docs/evidencias/cambios/CAMBIO-NN.md` → **PC** (accept · reorder · postpone) → `analista` (stories/plan by the 5 state rules) → **P1** (3 sub-steps of §5.3) → `documentador` mode B (issues, only with the matching `PC`/`P1` rows) → `autor-specs` (update open change with tasks back to `[ ]`, or open a NEW change if the story was archived) → **P2** → normal flow, per task: brief `docs/encargos/Tarea-N.md` → `disenador-tests` (in a worktree, no commit; verdict read and files transported, §7.6) → `implementador`; then `tester-verificacion` → `documentador` mode C (archive, CHANGELOG, PR) → **P3** → human merge (CI green). Finish by updating `docs/evidencias/cambios-requisitos.md` (including real cost, measured with `budget.js report` before and after).
4. Invariants: **never patch code** to absorb the change (spec + P2 first); never write code, tests, specs or stories; never commit on `main`; don't edit downloaded epics beyond the skill's verbatim copy; closing issues and push/PR need human confirmation (`ask`); no subagent writes `puertas.md`; if a subagent is missing from `.claude/agents/`, say which and stop; `docs/decisiones.md` prevails over stories and plan. Message subagents with the Coordinador §3 CCAR-P protocol; talk to the person in Spanish (§8 format).

Start by reading the Coordinador and, if the argument is valid, recording the initial cost and downloading.
