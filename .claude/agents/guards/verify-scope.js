#!/usr/bin/env node
// Scope check: lists every modified, staged, deleted or untracked file in a git
// working tree (git status --porcelain) and reports the ones outside the scope
// allowed for an agent.
//
// Baseline: the tree may already be dirty when the agent starts (the brief the
// coordinator just wrote, requirement files copied from origin/main, ...). So the
// agent's first tool call triggers scope-baseline-hook.js, which saves snapshot()
// (git status + content hash of every listed file). With a baseline, only files
// whose content changed since then count as the agent's. Without one, every
// file in git status counts (strict fallback).
//
// Normally it runs automatically: the Stop hook of the agent (scope-stop-hook.js)
// calls it when the agent finishes and writes the verdict to
// .claude/scratchpad/verify-scope/, which the coordinator reads.
// It can also be run by hand:
//
//   node .claude/agents/guards/verify-scope.js disenador-tests [repoDir] [baseline.json]
//
// Exit 0: everything in scope. Exit 1: out-of-scope changes. Exit 2: usage/git error.
//
// Why it exists: "executing tests is executing code". A test can write files when
// vitest runs it, which no PreToolUse hook can see. Run the agent in its own worktree
// (Agent isolation: "worktree") so changes made in parallel by other agents
// (e.g. the implementer) do not show up as false positives.
const { execFileSync } = require('node:child_process');
const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const SCOPES = {
  'disenador-tests': [
    /^apps\/(api|web)\/(.+\/)?[^/]+\.test\.(js|ts|tsx|mjs)$/,
    /^apps\/(api|web)\/tests\/.+\.(js|ts|tsx|mjs)$/,
    /^docs\/encargos\/Tarea-\d+\.tests\.md$/,
  ],
};

function git(dir, ...args) {
  return execFileSync('git', ['-c', `safe.directory=${dir}`, '-C', dir, ...args], {
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
}

function statusEntries(top) {
  // Porcelain v1 with -z: "XY path\0" (renames/copies add "\0origPath").
  const entries = git(top, 'status', '--porcelain', '-z', '--untracked-files=all').split('\0').filter(Boolean);
  const files = [];
  for (let i = 0; i < entries.length; i++) {
    const e = entries[i];
    const status = e.slice(0, 2);
    files.push({ status: status.trim() || '??', file: e.slice(3) });
    if (status[0] === 'R' || status[0] === 'C') i++;
  }
  return files;
}

function hashFile(top, file) {
  try {
    return crypto.createHash('sha1').update(fs.readFileSync(path.join(top, file))).digest('hex');
  } catch {
    return 'missing';
  }
}

/** Snapshot of the dirty files before the agent starts: { top, files: { [file]: { status, hash } } }. */
function snapshot(dir) {
  const top = git(dir, 'rev-parse', '--show-toplevel').trim();
  const files = {};
  for (const { status, file } of statusEntries(top)) files[file] = { status, hash: hashFile(top, file) };
  return { top, files };
}

/** @returns {{ agent, dir, files: {status,file}[], outOfScope: {status,file}[], ok: boolean, baselined: number }} */
function verifyScope(agent, dir, baseline = null) {
  if (!SCOPES[agent]) throw new Error(`unknown agent "${agent}". Known: ${Object.keys(SCOPES).join(', ')}`);
  const top = git(dir, 'rev-parse', '--show-toplevel').trim();
  let files = statusEntries(top);
  let baselined = 0;
  if (baseline) {
    const before = baseline.files || {};
    const seen = new Set(files.map(({ file }) => file));
    // A pre-existing dirty file is the agent's only if its content changed.
    files = files.filter(({ file }) => !before[file] || before[file].hash !== hashFile(top, file));
    baselined = Object.keys(before).length;
    // Pre-existing dirty files that are now clean or gone were also touched.
    for (const [file, b] of Object.entries(before)) {
      if (!seen.has(file) && b.hash !== hashFile(top, file)) files.push({ status: 'RV', file });
    }
  }
  const outOfScope = files.filter(({ file }) => !SCOPES[agent].some((re) => re.test(file)));
  return { agent, dir: top, files, outOfScope, ok: outOfScope.length === 0, baselined };
}

function formatVerdict(r) {
  const head = r.ok
    ? `verify-scope: OK · ${r.agent} · ${r.files.length} changed file(s), all in scope.`
    : `verify-scope: REJECT · ${r.agent} changed ${r.outOfScope.length} file(s) outside its scope:`;
  const lines = r.ok ? r.files : r.outOfScope;
  return [head, ...lines.map(({ status, file }) => `  ${status.padEnd(2)} ${file}`)].join('\n');
}

module.exports = { SCOPES, verifyScope, snapshot, formatVerdict, git };

if (require.main === module) {
  const agent = process.argv[2];
  const dir = path.resolve(process.argv[3] || process.env.CLAUDE_PROJECT_DIR || process.cwd());
  try {
    const baseline = process.argv[4] ? JSON.parse(fs.readFileSync(process.argv[4], 'utf8')) : null;
    const r = verifyScope(agent, dir, baseline);
    console.log(formatVerdict(r));
    process.exit(r.ok ? 0 : 1);
  } catch (err) {
    console.error(`verify-scope: ERROR · ${err.message.trim()}`);
    process.exit(2);
  }
}
