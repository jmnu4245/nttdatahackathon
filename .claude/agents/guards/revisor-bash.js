#!/usr/bin/env node
// PreToolUse guard (Bash) for the revisor agent (independent QA, read-only).
// Allowed commands, and nothing else:
//   npx vitest run [--root apps/api|apps/web] <file.test.(js|ts|tsx|mjs)> [more test files]
//   npm test · npm run build · npm audit · npx tsc --noEmit
//   git diff [args] · git log [args] · git status [args]   (no --output, --ext-diff or --textconv)
// Any shell metacharacter (; & | ` $ > < newlines, quotes, backslashes) is rejected,
// so allowed commands cannot be chained, piped, redirected or expanded.
// Exit code 2 blocks the call; stderr is shown to the agent.

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  const block = (why) => {
    process.stderr.write(`revisor-bash: ${why}\n`);
    process.exit(2);
  };

  let input;
  try {
    input = JSON.parse(raw);
  } catch {
    block('could not parse hook input; blocking to be safe.');
  }

  const cmd = String(input?.tool_input?.command ?? '').trim();
  if (!cmd) block('empty command.');

  // Covers ; && || | ` $( > < and newlines, plus $VAR, quotes, escapes, globs and background (&).
  if (/[;&|`$<>\n\r'"\\*?(){}]/.test(cmd)) {
    block(`shell metacharacters are not allowed (no chaining, pipes, redirections or expansions). Got: ${cmd}`);
  }

  const tokens = cmd.split(/\s+/);
  const line = tokens.join(' ');
  const TEST_FILE = /^(?!\/)(?!.*(^|\/)\.\.(\/|$))[A-Za-z0-9_.\/@-]+\.test\.(js|ts|tsx|mjs)$/;

  // Fixed commands (exact match).
  const EXACT = new Set(['npm test', 'npm run build', 'npm audit', 'npx tsc --noEmit']);
  if (EXACT.has(line)) process.exit(0);

  // git diff | git log | git status, read-only: no option that writes files or runs external programs.
  if (tokens[0] === 'git') {
    if (!['diff', 'log', 'status'].includes(tokens[1] ?? '')) {
      block(`only "git diff", "git log" and "git status" are allowed. Got: ${cmd}`);
    }
    const bad = tokens.slice(2).filter((t) => /^--(output|ext-diff|textconv)(=|$)/.test(t) || /^-o/.test(t));
    if (bad.length) block(`git options that write files or run external programs are not allowed. Rejected: ${bad.join(' ')}`);
    process.exit(0);
  }

  // npx vitest run [--root apps/api|apps/web] <test files...>
  if (tokens[0] === 'npx' && tokens[1] === 'vitest' && tokens[2] === 'run') {
    let rest = tokens.slice(3);
    if (rest[0] === '--root') {
      if (!/^apps\/(api|web)$/.test(rest[1] ?? '')) block('--root must be apps/api or apps/web.');
      rest = rest.slice(2);
    }
    if (rest.length === 0) block('pass at least one test file; for the whole suite use "npm test".');
    const bad = rest.filter((t) => !TEST_FILE.test(t));
    if (bad.length) block(`only relative *.test.* file paths are allowed as arguments. Rejected: ${bad.join(' ')}`);
    process.exit(0);
  }

  block(
    'command not allowed. Only: "npx vitest run [--root apps/api|apps/web] <file.test.*>", "npm test", ' +
      `"npm run build", "npm audit", "npx tsc --noEmit", "git diff|log|status [args]". Got: ${cmd}`,
  );
});
