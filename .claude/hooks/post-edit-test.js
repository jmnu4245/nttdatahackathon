#!/usr/bin/env node
/*
 * Hook PostToolUse informativo (Write|Edit):
 * Si se edita un fichero en apps/<app>/src/** y existe su test homólogo en apps/<app>/tests/**,
 * ejecuta solo ese test con Vitest y devuelve un resumen breve.
 * Siempre termina con exit 0 para no romper ciclos TDD intermedios.
 */
'use strict';

const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const ROOT = process.env.CLAUDE_PROJECT_DIR || path.join(__dirname, '..', '..');

function readStdin() {
  try { return fs.readFileSync(0, 'utf8'); } catch { return ''; }
}

function toRelPosix(filePath) {
  if (!filePath) return '';
  const abs = path.isAbsolute(filePath) ? filePath : path.resolve(ROOT, filePath);
  return path.relative(ROOT, abs).split(path.sep).join('/');
}

let input = {};
try { input = JSON.parse(readStdin() || '{}'); } catch { process.exit(0); }

const toolInput = input.tool_input || {};
const rel = toRelPosix(toolInput.file_path || toolInput.path || '');
const m = rel.match(/^apps\/([^/]+)\/src\/(.+)\.[cm]?[jt]sx?$/);
if (!m) process.exit(0);

const appName = m[1];
const relNoExt = m[2];
const baseName = path.basename(relNoExt);
const appDir = path.join(ROOT, 'apps', appName);

const candidates = [
  path.join(appDir, 'test', `${relNoExt}.test.ts`),
  path.join(appDir, 'test', `${relNoExt}.test.tsx`),
  path.join(appDir, 'test', `${relNoExt}.spec.ts`),
  path.join(appDir, 'test', `${baseName}.test.ts`),
  path.join(appDir, 'test', `${baseName}.test.tsx`),
  path.join(appDir, 'tests', `${relNoExt}.test.ts`),
  path.join(appDir, 'tests', `${relNoExt}.test.tsx`),
  path.join(appDir, 'tests', `${relNoExt}.spec.ts`),
  path.join(appDir, 'tests', `${baseName}.test.ts`),
  path.join(appDir, 'tests', `${baseName}.test.tsx`),
];

const testFile = candidates.find((p) => fs.existsSync(p));
if (!testFile) process.exit(0);

const hasNodeModules =
  fs.existsSync(path.join(ROOT, 'node_modules')) ||
  fs.existsSync(path.join(appDir, 'node_modules'));
if (!hasNodeModules) process.exit(0);

const relTest = path.relative(ROOT, testFile).split(path.sep).join('/');

try {
  execFileSync('npx', ['vitest', 'run', testFile], {
    cwd: appDir,
    stdio: 'pipe',
    timeout: 15000,
    encoding: 'utf8',
  });
  process.stdout.write(`[post-edit-test] PASS ${relTest}\n`);
} catch (err) {
  const out = `${err.stdout || ''}\n${err.stderr || ''}`.trim();
  const tail = out.split(/\r?\n/).slice(-6).join('\n');
  process.stdout.write(`[post-edit-test] FAIL (informativo) ${relTest}\n${tail}\n`);
}

process.exit(0);
