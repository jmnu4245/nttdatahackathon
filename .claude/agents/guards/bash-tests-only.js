#!/usr/bin/env node
// PreToolUse guard (Bash) for the disenador-tests agent.
// Allowed commands, and nothing else:
//   npx vitest run [--root apps/api|apps/web] <file.test.(js|ts|tsx|mjs)> [more test files]
//   gh issue view <number>
// Any shell metacharacter (; & | ` $ > < newlines, quotes, backslashes) is rejected,
// so allowed commands cannot be chained, piped, redirected or expanded.
// Exit code 2 blocks the call; stderr is shown to the agent.

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  const block = (why) => {
    process.stderr.write(`bash-tests-only: ${why}\n`);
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
  const TEST_FILE = /^(?!\/)(?!.*(^|\/)\.\.(\/|$))[A-Za-z0-9_.\/@-]+\.test\.(js|ts|tsx|mjs)$/;

  // gh issue view <number>
  if (tokens[0] === 'gh') {
    if (tokens.length === 4 && tokens[1] === 'issue' && tokens[2] === 'view' && /^\d+$/.test(tokens[3])) {
      process.exit(0);
    }
    block(`only "gh issue view <number>" is allowed. Got: ${cmd}`);
  }

  // npx vitest run [--root apps/api|apps/web] <test files...>
  if (tokens[0] === 'npx' && tokens[1] === 'vitest' && tokens[2] === 'run') {
    let rest = tokens.slice(3);
    if (rest[0] === '--root') {
      if (!/^apps\/(api|web)$/.test(rest[1] ?? '')) block('--root must be apps/api or apps/web.');
      rest = rest.slice(2);
    }
    if (rest.length === 0) block('pass at least one test file; running the whole suite is not allowed.');
    const bad = rest.filter((t) => !TEST_FILE.test(t));
    if (bad.length) block(`only relative *.test.* file paths are allowed as arguments. Rejected: ${bad.join(' ')}`);
    process.exit(0);
  }

  block(`command not allowed. Only "npx vitest run [--root apps/api|apps/web] <file.test.*>" and "gh issue view <number>". Got: ${cmd}`);
});
