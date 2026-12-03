#!/usr/bin/env node
// PreToolUse guard (Read | Grep | Glob) for the implementador agent.
// Mirror of no-implementation-reads.js: the implementer works from the spec, not from the
// tests the test designer writes in parallel, so it cannot read them (it may only run them).
// - Read: blocked on apps/*/tests/**, any *.test.* / *.spec.* file, docs/encargos/Tarea-*.tests.md
//   and anything outside the repo.
// - Grep / Glob: must pass an explicit `path`; blocked if that path is the repo root, apps/,
//   apps/<ws>/, docs/, docs/encargos/ (they contain tests or the trace maps), anything under
//   apps/*/tests/, a test file, or outside the repo.
//   Glob patterns (and the Grep `glob` filter) may not contain ".." or "test".
// Exit code 2 blocks the call; stderr is shown to the agent.
const path = require('node:path');

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  const block = (why) => {
    process.stderr.write(`no-test-reads: ${why}\n`);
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

  const TESTS_DIR = /^apps\/[^/]+\/tests(\/|$)/i;
  const TEST_FILE = /\.(test|spec)\.[^/]+$/i;
  const TRACE_MAP = /^docs\/encargos\/Tarea-[^/]*\.tests\.md$/i;
  const isTestPath = (r) => TESTS_DIR.test(r) || TEST_FILE.test(r) || TRACE_MAP.test(r);
  // Directories whose recursive search would reach tests or trace maps.
  const ANCESTOR_OF_TESTS = (r) =>
    r === '' || r === 'apps' || /^apps\/[^/]+$/.test(r) || r === 'docs' || r === 'docs/encargos';

  if (tool === 'Read') {
    const r = rel(ti.file_path ?? '');
    if (outside(r)) block(`reading outside the repository is not allowed: ${ti.file_path}`);
    if (isTestPath(r)) {
      block(`tests are off-limits; implement from the spec. You may run them, not read them. Blocked: ${r}`);
    }
    process.exit(0);
  }

  if (tool === 'Grep' || tool === 'Glob') {
    if (!ti.path) {
      block(`${tool} needs an explicit path (e.g. apps/api/src/, openspec/changes/<id>/, docs/decisiones.md); a search from the repo root would reach the tests.`);
    }
    const r = rel(ti.path);
    if (outside(r)) block(`${tool} outside the repository is not allowed: ${ti.path}`);
    if (ANCESTOR_OF_TESTS(r)) block(`${tool} on "${r || '.'}" would search tests or test trace maps. Use a narrower path such as apps/api/src/.`);
    if (isTestPath(r)) block(`${tool} inside tests is off-limits. Blocked: ${r}`);
    const pattern = tool === 'Glob' ? ti.pattern : ti.glob;
    if (/(\.\.|test)/i.test(String(pattern ?? ''))) {
      block(`${tool} patterns may not contain ".." or "test". Got: ${pattern}`);
    }
    process.exit(0);
  }

  process.exit(0);
});
