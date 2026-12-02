#!/usr/bin/env node
/*
 * PreToolUse (Bash) guardrail for the implementador agent.
 * Closes the Bash loophole left by guard-puertas.js (which only sees Edit|Write).
 * Heuristic (regex based): reduces the loophole, does not fully close it.
 */
'use strict';

const fs = require('fs');

function deny(reason) {
  process.stdout.write(JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: reason,
    },
  }));
  process.exit(0);
}

let input = {};
try { input = JSON.parse(fs.readFileSync(0, 'utf8') || '{}'); } catch { process.exit(0); }

const cmd = String((input.tool_input || {}).command || '').trim();
if (!cmd) process.exit(0);

// Protected targets (forward or back slashes, optional ./ prefix)
const PROTECTED = String.raw`(?:\.[\\/])?(?:apps|packages)[\\/]`;
const REST = String.raw`[^|;&\n]*`;

const writesProtected = [
  new RegExp(String.raw`>>?\s*["']?${PROTECTED}`),
  new RegExp(String.raw`\btee\b${REST}${PROTECTED}`),
  new RegExp(String.raw`\bsed\b${REST}\s-[a-zA-Z]*i${REST}${PROTECTED}`),
  new RegExp(String.raw`\b(?:cp|mv|rm)\b${REST}${PROTECTED}`),
  new RegExp(String.raw`\b(?:Set-Content|Out-File|Add-Content)\b${REST}${PROTECTED}`, 'i'),
].some((re) => re.test(cmd));

if (writesProtected) {
  deny('[Guardarraíl] El implementador no escribe código ni tests por Bash: usa Edit/Write (pasan por las puertas).');
}

if (/\bgit\s+(push|pull|merge|rebase|reset|checkout|switch)\b/.test(cmd) || /^gh(\s|$)/.test(cmd)) {
  deny('[Guardarraíl] El implementador no publica ni cambia de rama.');
}

if (/\bnpm\s+run\s+dev\b/.test(cmd)) {
  deny('[Guardarraíl] No arranques el servidor: ejecuta solo los tests afectados.');
}

process.exit(0);
