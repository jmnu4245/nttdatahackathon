#!/usr/bin/env node
// Stop hook (runs as SubagentStop) for scoped agents such as disenador-tests.
//
//   node .claude/agents/guards/scope-stop-hook.js <agent>
//
// When the agent finishes, runs verify-scope on the agent's working tree (its worktree
// when launched with isolation: "worktree"), against the baseline that
// scope-baseline-hook.js took on the agent's first tool call, and writes the verdict
// to the MAIN repository, where the coordinator reads it with the Read tool:
//
//   .claude/scratchpad/verify-scope/Tarea-<N>.txt        the verdict (N from Tarea-<N>.tests.md)
//   .claude/scratchpad/verify-scope/latest-<agent>.txt   copy of the last run; also the only
//                                                       file when no Tarea-<N> can be derived
//
// Auto-commit: when the verdict is OK and the agent ran in its own linked worktree,
// commits exactly the files listed in the verdict (git add -- <files>, never -A) on the
// worktree's branch, with the message "[<HU-XXX or Tarea-N>] tests: <Tarea-N>". The
// coordinator then integrates with `git merge --ff-only <worktree branch>`.
// Never commits on REJECT/ERROR, nor in the main working tree (git-dir == git-common-dir).
// The outcome is appended to the verdict file as "commit: <sha>", "commit: skipped (...)"
// or "commit: ERROR <reason>"; a failed commit never changes the verdict.
//
// Hooks bypass the permission system, so this needs no allow rule in settings.json.
// The agent itself cannot forge the verdict: its Write/Edit hook only allows test files.
// It always exits 0: it reports, it never blocks the agent from stopping
// (the agent has no tools to undo changes; undoing is the coordinator's job).
const fs = require('node:fs');
const path = require('node:path');
const { verifyScope, formatVerdict, git } = require('./verify-scope.js');

const agent = process.argv[2];

/** HU id from the brief's "Historia:" line (docs/encargos/Tarea-N.md), or null. */
function storyOf(workDir, taskId) {
  try {
    const brief = fs.readFileSync(path.join(workDir, 'docs', 'encargos', `${taskId}.md`), 'utf8');
    const m = brief.match(/^\s*-?\s*Historia:.*?\b(HU-\d+)\b/m);
    return m ? m[1] : null;
  } catch {
    return null;
  }
}

/** Commits r.files on the agent's worktree branch. Returns the "commit: ..." line. */
function commitAccepted(r, taskId) {
  const gitDir = path.resolve(r.dir, git(r.dir, 'rev-parse', '--git-dir').trim());
  const commonDir = path.resolve(r.dir, git(r.dir, 'rev-parse', '--git-common-dir').trim());
  if (gitDir === commonDir) return 'commit: skipped (main working tree, verdict only)';
  if (r.files.length === 0) return 'commit: skipped (no changes)';
  const files = r.files.map(({ file }) => file);
  const task = taskId ?? 'Tarea-desconocida';
  const message = `[${(taskId && storyOf(r.dir, taskId)) || task}] tests: ${task}`;
  try {
    git(r.dir, 'add', '--', ...files);
    // --only: commit just these paths even if something else is staged in the index.
    git(r.dir, 'commit', '--only', '-m', message, '--', ...files);
    return `commit: ${git(r.dir, 'rev-parse', 'HEAD').trim()}`;
  } catch (err) {
    const reason = String(err.stderr || err.message).trim().split('\n').join(' | ');
    return `commit: ERROR ${reason}`;
  }
}

let raw = '';
process.stdin.on('data', (c) => (raw += c));
process.stdin.on('end', () => {
  let input = {};
  try {
    input = JSON.parse(raw);
  } catch {
    /* keep defaults */
  }

  const workDir = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();
  const now = new Date().toISOString();
  let body;
  let taskId = null;
  let mainRepo = process.env.CLAUDE_PROJECT_DIR || workDir;

  try {
    // Main repository = parent of the shared .git dir (same for every worktree).
    const commonDir = path.resolve(workDir, git(workDir, 'rev-parse', '--git-common-dir').trim());
    mainRepo = path.dirname(commonDir);

    const key = String(input.agent_id || input.session_id || '').replace(/[^\w.-]/g, '_');
    const baseFile = path.join(mainRepo, '.claude', 'scratchpad', 'verify-scope', `baseline-${key}.json`);
    const baseline = key && fs.existsSync(baseFile) ? JSON.parse(fs.readFileSync(baseFile, 'utf8')) : null;
    const r = verifyScope(agent, workDir, baseline);
    const task = r.files.map(({ file }) => file.match(/^docs\/encargos\/(Tarea-\d+)\.tests\.md$/)).find(Boolean);
    taskId = task ? task[1] : null;
    body = [
      `verdict: ${r.ok ? 'OK' : 'REJECT'}`,
      `agent: ${agent}`,
      `task: ${taskId ?? 'unknown'}`,
      `agent_id: ${input.agent_id ?? 'unknown'}`,
      `worktree: ${r.dir}`,
      `baseline: ${baseline ? `${path.relative(mainRepo, baseFile)} (${r.baselined} pre-existing change(s) ignored, taken_at ${baseline.taken_at})` : 'none (strict: every change in git status counts)'}`,
      `checked_at: ${now}`,
      '',
      formatVerdict(r),
      '',
    ].join('\n');
    if (r.ok) {
      let commitLine;
      try {
        commitLine = commitAccepted(r, taskId);
      } catch (err) {
        commitLine = `commit: ERROR ${String(err.message).trim().split('\n').join(' | ')}`;
      }
      body += `${commitLine}\n`;
    }
  } catch (err) {
    // Fail closed: if the check cannot run, the coordinator must treat it as a rejection.
    body = [
      'verdict: ERROR',
      `agent: ${agent}`,
      `agent_id: ${input.agent_id ?? 'unknown'}`,
      `worktree: ${workDir}`,
      `checked_at: ${now}`,
      '',
      `verify-scope could not run: ${String(err.message).trim()}`,
      'Treat this as REJECT and check the working tree by hand.',
      '',
    ].join('\n');
  }

  try {
    const outDir = path.join(mainRepo, '.claude', 'scratchpad', 'verify-scope');
    fs.mkdirSync(outDir, { recursive: true });
    if (taskId) fs.writeFileSync(path.join(outDir, `${taskId}.txt`), body);
    fs.writeFileSync(path.join(outDir, `latest-${agent}.txt`), body);
  } catch (err) {
    process.stderr.write(`scope-stop-hook: could not write verdict: ${err.message}\n`);
  }
  process.exit(0);
});
