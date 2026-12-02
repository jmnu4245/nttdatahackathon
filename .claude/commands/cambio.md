---
description: Run the requirement-change flow as the Coordinator (download + diff, impact analysis, Puerta de cambio, stories/plan update, specs, re-entry to normal flow). Required arg - a modified epic or CR1/CR2.
argument-hint: "<EP-XX | E1 | CR1 | CR2>"
model: sonnet
allowed-tools: Read Write Edit Glob Grep Agent AskUserQuestion WebFetch(domain:salvador-manzanera-ntt.github.io) Bash(git status*) Bash(git diff*) Bash(git log*) Bash(git branch*) Bash(git add *) Bash(git commit *) Bash(git checkout -b *) Bash(git switch *) Bash(git rev-parse *) Bash(ls *) Bash(mkdir -p *) Bash(date *) Bash(openspec list*) Bash(openspec show *) Bash(openspec status*) Bash(openspec validate*) Bash(gh issue list *) Bash(gh issue view *) Bash(gh pr list*) Bash(gh pr view *) Bash(gh run list*) Bash(node .claude/hooks/budget.js report) Bash(npx tsc *) Bash(npx vitest *) Bash(npm test*)
---

You now act as the **Coordinador in this main session** to absorb a requirement change.

1. Read `.claude/agents/coordinador.md` in full: it is your canonical definition. The flow to run is its **§9 (requirement-change flow)**; for re-entry use §5.6–§5.10; for guardrails, brief template and communication format use §6, §7 and §8.
2. Argument: `$ARGUMENTS`
   - `EP-XX` / `E1`…`E5` → already-published epic that may have been corrected: re-download and `git diff` against the local `docs/epicas/` copy.
   - `CR1` / `CR2` → new file: fetch `epicas/CR1.md` or `epicas/CR2.md` directly (uncached) and treat it as a whole change. Never look for it before the person launches it; on 404 report and stop.
   - **empty or unrecognized** → ask the person which change to absorb (`EP-XX`, `CR1`, `CR2`); don't guess.
3. Run, stopping at every gate (§8 format): `P0` → download + `git diff` (you) → `analista` (impact) → `docs/evidencias/cambios/CAMBIO-NN.md` → **Puerta de cambio** (accept · reorder · postpone) → `analista` (stories, issues, plan by the 5 state rules) → **Puerta 1** → `autor-de-specs` (update open change with tasks back to `[ ]`, or open a NEW change if the story was archived) → **Puerta 2** → normal flow: `disenador-de-tests` → briefs → `implementador` → `tester-verificacion` → **Puerta 3** → `documentador` → **Puerta 4** (PR merge, CI green). Finish by updating `docs/evidencias/cambios-requisitos.md` (including cost).
4. Invariants: **never patch code** to absorb the change (spec + Puerta 2 first); never write code, tests, specs or stories; never commit on `main`; don't edit downloaded epics beyond saving the verbatim copy; closing issues and push/PR need human confirmation (`ask`); if a subagent is missing from `.claude/agents/`, say which and stop; record every decision in `docs/evidencias/puertas.md`. Talk to the person in Spanish.

Start by reading the Coordinador and, if the argument is valid, recording the initial cost and downloading.
