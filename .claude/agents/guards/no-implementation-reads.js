#!/usr/bin/env node
// PreToolUse guard (Read | Grep | Glob) for the disenador-tests agent.
// The agent must design tests from the spec, not from the code, so it cannot see
// implementation files under apps/*/src/ (test files *.test.* are the only exception;
// test helpers and fixtures live in apps/*/tests/, outside src/).
// - Read: blocked on apps/*/src/** (except *.test.*) and on anything outside the repo.
// - Grep / Glob: must pass an explicit `path`; blocked if that path is the repo root,
//   apps/, apps/<ws>/ (they contain src/), anything under apps/*/src/, or outside the repo.
//   Glob patterns may not contain ".." or "src".
// Exit code 2 blocks the call; stderr is shown to the agent.
const path = require('node:path');

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  const block = (why) => {
    process.stderr.write(`no-implementation-reads: ${why}\n`);
    process.exit(2);
  };

  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    block('could not parse hook input; blocking to be safe.');
  }

  const tool = input?.tool_name;
  const ti = input?.tool_input ?? {};
  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  // Agents run in Claude Code worktrees (.claude/worktrees/<nombre>/): evaluate the rules on the
  // path relative to the worktree root. The regex also matches the bare worktree root (-> '').
  const WORKTREE_PREFIX = /^\.claude\/worktrees\/[^/]+(\/|$)/;
  const rel = (p) =>
    path.relative(root, path.resolve(root, p)).split(path.sep).join('/').replace(WORKTREE_PREFIX, '');
  const outside = (r) => r === '..' || r.startsWith('../') || path.isAbsolute(r);

  const SRC = /^apps\/[^/]+\/src(\/|$)/;
  const TEST_FILE = /\.test\.(js|ts|tsx|mjs)$/;
  // Directories whose recursive search would reach apps/*/src/.
  const ANCESTOR_OF_SRC = (r) => r === '' || r === 'apps' || /^apps\/[^/]+$/.test(r);

  if (tool === 'Read') {
    const r = rel(ti.file_path ?? '');
    if (outside(r)) block(`reading outside the repository is not allowed: ${ti.file_path}`);
    if (SRC.test(r) && !TEST_FILE.test(r)) {
      block(`implementation files are off-limits; design tests from the spec. Blocked: ${r}`);
    }
    process.exit(0);
  }

  if (tool === 'Grep' || tool === 'Glob') {
    if (!ti.path) {
      block(`${tool} needs an explicit path (e.g. docs/, openspec/, apps/api/tests/); a search from the repo root would reach apps/*/src/.`);
    }
    const r = rel(ti.path);
    if (outside(r)) block(`${tool} outside the repository is not allowed: ${ti.path}`);
    if (ANCESTOR_OF_SRC(r)) block(`${tool} on "${r || '.'}" would search apps/*/src/. Use a narrower path such as apps/api/tests/.`);
    if (SRC.test(r) && !TEST_FILE.test(r)) block(`${tool} inside implementation code is off-limits. Blocked: ${r}`);
    if (tool === 'Glob' && /(\.\.|src)/.test(String(ti.pattern ?? ''))) {
      block(`Glob patterns may not contain ".." or "src". Got: ${ti.pattern}`);
    }
    process.exit(0);
  }

  process.exit(0);
});
