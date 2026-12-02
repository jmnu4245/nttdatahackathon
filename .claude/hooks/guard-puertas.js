#!/usr/bin/env node
/*
 * Guardarraíl determinista de puertas humanas (PreToolUse en Write|Edit).
 *
 * Modos:
 *   (sin args)   Comprueba Puerta 1 (openspec/changes/**) y Puerta 2 (apps|packages src/**).
 *   no-tests     Bloquea ediciones en tests/** o *.test.* / *.spec.* (para frontmatter de implementador).
 *   no-src       Bloquea ediciones en apps|packages src/** (para frontmatter de tester).
 */
'use strict';

const fs = require('fs');
const path = require('path');

const ROOT = process.env.CLAUDE_PROJECT_DIR || path.join(__dirname, '..', '..');
const PUERTAS_FILE = path.join(ROOT, 'docs', 'evidencias', 'puertas.md');

function readStdin() {
  try { return fs.readFileSync(0, 'utf8'); } catch { return ''; }
}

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

function toRelPosix(filePath) {
  if (!filePath) return '';
  const abs = path.isAbsolute(filePath) ? filePath : path.resolve(ROOT, filePath);
  return path.relative(ROOT, abs).split(path.sep).join('/');
}

function parsePuertas() {
  let content = '';
  try { content = fs.readFileSync(PUERTAS_FILE, 'utf8'); } catch { return []; }
  const rows = [];
  for (const line of content.split(/\r?\n/)) {
    const m = line.match(/^\|\s*(P1|P2|P3|PC)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|/i);
    if (!m) continue;
    rows.push({
      puerta: m[1].toUpperCase(),
      id: m[2].trim(),
      estado: m[3].trim().toUpperCase(),
    });
  }
  return rows;
}

function isApproved(rows, puerta, id) {
  const target = id.toLowerCase();
  return rows.some(
    (r) => r.puerta === puerta && r.estado === 'APROBADA' && r.id.toLowerCase() === target
  );
}

function isTestPath(rel) {
  return (
    /(^|\/)tests?\//.test(rel) ||
    /\.(test|spec)\.[cm]?[jt]sx?$/.test(rel)
  );
}

function isAppSrcPath(rel) {
  return /^(apps|packages)\/[^/]+\/src\//.test(rel) && !isTestPath(rel);
}

const mode = process.argv[2] || 'gates';
let input = {};
try { input = JSON.parse(readStdin() || '{}'); } catch { process.exit(0); }

const toolInput = input.tool_input || {};
const rel = toRelPosix(toolInput.file_path || toolInput.path || '');
if (!rel) process.exit(0);

// Modos opcionales para frontmatter de subagentes (implementador / tester)
if (mode === 'no-tests') {
  if (isTestPath(rel)) {
    deny(`[Guardarraíl] El implementador no puede modificar tests (${rel}). Solo el diseñador/tester toca tests/.`);
  }
  process.exit(0);
}

if (mode === 'no-src') {
  if (isAppSrcPath(rel)) {
    deny(`[Guardarraíl] El tester no puede modificar código de producción (${rel}). Solo el implementador toca src/.`);
  }
  process.exit(0);
}

const rows = parsePuertas();

// Puerta 1: editar openspec/changes/<id>/** (excepto archive/)
const changeMatch = rel.match(/^openspec\/changes\/([^/]+)\//);
if (changeMatch && changeMatch[1] !== 'archive') {
  const changeId = changeMatch[1];
  const candidateTexts = [
    changeId,
    String(toolInput.content || ''),
    String(toolInput.new_string || ''),
  ];

  const proposalPath = path.join(ROOT, 'openspec', 'changes', changeId, 'proposal.md');
  if (fs.existsSync(proposalPath)) {
    try { candidateTexts.push(fs.readFileSync(proposalPath, 'utf8')); } catch { /* ignore */ }
  }

  const huSet = new Set();
  for (const text of candidateTexts) {
    const matches = text.match(/\bHU-\d{3}\b/gi) || [];
    for (const m of matches) huSet.add(m.toUpperCase());
  }

  if (huSet.size > 0) {
    for (const huId of huSet) {
      const huPath = path.join(ROOT, 'docs', 'historias', `${huId}.md`);
      if (!fs.existsSync(huPath)) {
        deny(`[Puerta 1] No existe ${`docs/historias/${huId}.md`}. No se puede abrir spec en openspec/changes/${changeId}/.`);
      }
      const huContent = fs.readFileSync(huPath, 'utf8');
      if (/Estado:\s*borrador/i.test(huContent)) {
        deny(`[Puerta 1] ${huId} sigue en "Estado: borrador". Debe aprobarse por una persona antes de crear o editar su change OpenSpec.`);
      }
      if (/\[PREGUNTA\]/.test(huContent)) {
        deny(`[Puerta 1] ${huId} contiene [PREGUNTA] sin resolver. Resuélvelas antes de abrir el change OpenSpec.`);
      }
      if (!isApproved(rows, 'P1', huId)) {
        deny(`[Puerta 1] Falta registrar "| P1 | ${huId} | APROBADA | YYYY-MM-DD | ... |" en docs/evidencias/puertas.md.`);
      }
    }
  } else {
    const anyP1 = rows.some((r) => r.puerta === 'P1' && r.estado === 'APROBADA');
    if (!anyP1) {
      deny(`[Puerta 1] No hay ninguna historia aprobada (P1) en docs/evidencias/puertas.md antes de escribir en openspec/changes/${changeId}/.`);
    }
  }
  process.exit(0);
}

// Puerta 2: editar apps/*/src/** o packages/*/src/** (sin tests)
if (isAppSrcPath(rel)) {
  const approvedP2 = rows.filter((r) => r.puerta === 'P2' && r.estado === 'APROBADA');
  const activeApproved = approvedP2.some((r) => {
    const dir = path.join(ROOT, 'openspec', 'changes', r.id);
    return fs.existsSync(dir);
  });

  if (!activeApproved) {
    deny(
      `[Puerta 2] Bloqueada la edición de ${rel}: no hay ningún change activo en openspec/changes/ con "| P2 | <change-id> | APROBADA |" en docs/evidencias/puertas.md.`
    );
  }
}

process.exit(0);
