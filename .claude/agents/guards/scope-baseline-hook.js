#!/usr/bin/env node
// PreToolUse hook (every tool) for scoped agents such as disenador-tests.
//
//   node .claude/agents/guards/scope-baseline-hook.js
//
// On the agent's FIRST tool call (always before it can change anything) it saves a
// snapshot of the dirty files of its working tree (git status + content hashes) to
//
//   <main repo>/.claude/scratchpad/verify-scope/baseline-<agent_id>.json
//
// scope-stop-hook.js then ignores those pre-existing changes unless their content
// changed. Later calls find the file and do nothing. It always exits 0: it never
// blocks a tool call. If it fails, the stop hook falls back to the strict check.
const fs = require('node:fs');
const path = require('node:path');
const { snapshot, git } = require('./verify-scope.js');

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  try {
    const input = JSON.parse(raw);
    const key = String(input.agent_id || input.session_id || '').replace(/[^\w.-]/g, '_');
    if (!key) process.exit(0);
    const workDir = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
    const mainRepo = path.dirname(path.resolve(workDir, git(workDir, 'rev-parse', '--git-common-dir').trim()));
    const outDir = path.join(mainRepo, '.claude', 'scratchpad', 'verify-scope');
    const file = path.join(outDir, `baseline-${key}.json`);
    if (fs.existsSync(file)) process.exit(0);
    fs.mkdirSync(outDir, { recursive: true });
    const snap = snapshot(workDir);
    fs.writeFileSync(file, JSON.stringify({ taken_at: new Date().toISOString(), tool: input.tool_name, ...snap }, null, 2));
  } catch (err) {
    process.stderr.write(`scope-baseline-hook: no baseline (${String(err.message).trim()}); stop check will be strict.\n`);
  }
  process.exit(0);
});
