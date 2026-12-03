#!/usr/bin/env node
// PreToolUse guard for the disenador-tests agent.
// Allows Write/Edit only under apps/<ws>/tests/ and on docs/encargos/Tarea-N.tests.md.
// Exit code 2 blocks the tool call and shows stderr to the agent.
const path = require('node:path');

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    process.stderr.write('test-files-only: could not parse hook input; blocking to be safe.\n');
    process.exit(2);
  }

  const filePath = input?.tool_input?.file_path;
  if (!filePath) process.exit(0);

  const root = process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd();
  // Agents run in Claude Code worktrees (.claude/worktrees/<nombre>/); evaluate the rules on the
  // path relative to the worktree root. The regex also matches the bare worktree root (-> '').
  const WORKTREE_PREFIX = /^\.claude\/worktrees\/[^/]+(\/|$)/;
  const rel = path
    .relative(root, path.resolve(root, filePath))
    .split(path.sep)
    .join('/')
    .replace(WORKTREE_PREFIX, '');

  const allowed = [
    /^apps\/(api|web)\/tests\/.+\.(js|ts|tsx|mjs)$/, // test files and helpers under apps/<ws>/tests/
    /^docs\/encargos\/Tarea-\d+\.tests\.md$/, // trace map
  ];

  if (!rel.startsWith('..') && allowed.some((re) => re.test(rel))) process.exit(0);

  process.stderr.write(
    `test-files-only: disenador-tests may only write test files and helpers under apps/*/tests/** ` +
      `or docs/encargos/Tarea-N.tests.md. Blocked: ${rel}\n`,
  );
  process.exit(2);
});
