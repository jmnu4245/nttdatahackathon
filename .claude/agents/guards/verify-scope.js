#!/usr/bin/env node
// Post-run check the COORDINATOR executes after an agent finishes.
// Lists every modified, staged, deleted or untracked file (git diff + git status)
// and fails if any of them is outside the scope allowed for that agent.
//
//   node .claude/agents/guards/verify-scope.js disenador-tests [repoDir]
//
// Exit 0: everything in scope. Exit 1: out-of-scope changes (listed on stdout);
// the coordinator must reject the work and undo those changes (git restore / git clean
// ask for human confirmation by design).
//
// This is the real barrier for "executing tests is executing code": a test can write
// files when vitest runs it, which no PreToolUse hook can see. Run the agent in its own
// worktree (Agent isolation: "worktree") so changes from agents working in parallel
// (e.g. the implementer) do not show up here as false positives.
const { execFileSync } = require('node:child_process');
const path = require('node:path');

const SCOPES = {
  'disenador-tests': [
    /^apps\/(api|web)\/(.+\/)?[^/]+\.test\.(js|ts|tsx|mjs)$/,
    /^apps\/(api|web)\/tests\/.+\.(js|ts|tsx|mjs)$/,
    /^docs\/encargos\/Tarea-\d+\.tests\.md$/,
  ],
};

const agent = process.argv[2];
const dir = path.resolve(process.argv[3] || process.env.CLAUDE_PROJECT_DIR || process.cwd());
if (!SCOPES[agent]) {
  console.error(`verify-scope: unknown agent "${agent}". Known: ${Object.keys(SCOPES).join(', ')}`);
  process.exit(2);
}

const git = (...args) =>
  execFileSync('git', ['-c', `safe.directory=${dir}`, '-C', dir, ...args], { encoding: 'utf8' });

// Porcelain v1 with -z: "XY path\0" (renames add "\0orig").
const entries = git('status', '--porcelain', '-z', '--untracked-files=all').split('\0').filter(Boolean);
const files = [];
for (let i = 0; i < entries.length; i++) {
  const e = entries[i];
  const status = e.slice(0, 2);
  files.push({ status: status.trim() || '??', file: e.slice(3) });
  if (status[0] === 'R' || status[0] === 'C') i++; // skip the original path of a rename/copy
}

const outOfScope = files.filter(({ file }) => !SCOPES[agent].some((re) => re.test(file)));

if (outOfScope.length === 0) {
  console.log(`verify-scope: OK · ${agent} · ${files.length} changed file(s), all in scope.`);
  process.exit(0);
}
console.log(`verify-scope: REJECT · ${agent} changed ${outOfScope.length} file(s) outside its scope:`);
for (const { status, file } of outOfScope) console.log(`  ${status.padEnd(2)} ${file}`);
process.exit(1);
