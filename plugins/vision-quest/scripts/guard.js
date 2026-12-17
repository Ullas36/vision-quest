'use strict';
// Jarvis's guard: pure decision functions used by the PreToolUse hook.
// Each check returns a human-readable reason to block, or null to allow.

const path = require('path');

// Agents whose writes are confined to one folder (relative to the project root).
const WRITE_JAILS = {
  ultron: { dirs: ['.vision-quest/findings/'], label: 'Ultron files findings only, in .vision-quest/findings/' },
  edith: { dirs: ['.vision-quest/reviews/'], label: 'Edith writes reviews only, in .vision-quest/reviews/' },
};

const TEST_PATH_RE = [
  /(^|\/)(tests?|__tests__|specs?|testdata|test[-_]?data|fixtures|__mocks__|__snapshots__|e2e|cypress|playwright)\//i,
  /\.(test|spec)\.[A-Za-z0-9]+$/i,
  /_test\.[A-Za-z0-9]+$/i,
  /(^|\/)test_[^/]*\.[A-Za-z0-9]+$/i,
  /(^|\/)conftest\.py$/i,
  /(^|\/)(jest|vitest|playwright|cypress|karma)\.config\.[A-Za-z0-9]+$/i,
  /(^|\/)pytest\.ini$/i,
];

function isTestPath(rel) {
  return TEST_PATH_RE.some((re) => re.test(rel));
}

/** Project-relative path with forward slashes; '..'-prefixed if outside the project. */
function relPath(projectDir, filePath) {
  if (!filePath) return '';
  const abs = path.resolve(projectDir, filePath);
  return path.relative(projectDir, abs).split(path.sep).join('/');
}

function isOutside(rel) {
  return rel === '..' || rel.startsWith('../') || path.isAbsolute(rel);
}

const VERIFIED_RE = /status\s*:\s*["']?verified\b/i;

/**
 * File-write rules.
 * @param {object} p
 * @param {string} p.agent   roster key of the acting agent ('' for the main session)
 * @param {string} p.rel     project-relative path being written
 * @param {string} p.content the new text being written (Write content / Edit new_string)
 * @param {boolean} p.exists whether the file already exists
 */
function checkWrite({ agent, rel, content, exists }) {
  const lower = rel.toLowerCase();
  const isSub = !!agent && agent !== 'main';

  // 1. Folder jails for agents that must never touch code.
  const jail = WRITE_JAILS[agent];
  if (jail) {
    if (isOutside(rel) || !jail.dirs.some((d) => lower.startsWith(d))) {
      return `${jail.label}. Blocked write to "${rel}". Report the problem instead of changing code.`;
    }
  }

  // 2. U edits tests only (plus its own notes in .vision-quest/).
  if (agent === 'u' && !lower.startsWith('.vision-quest/') && (isOutside(rel) || !isTestPath(rel))) {
    return `U edits test files only. "${rel}" does not look like a test file. Report the failing behaviour so Friday, Jarvis or Vision can fix the code.`;
  }

  // 3. Only Ultron may mark a finding verified. Nobody verifies their own work.
  if (lower.startsWith('.vision-quest/findings/') && agent !== 'ultron' && VERIFIED_RE.test(content || '')) {
    return 'Only Ultron can mark a finding "verified". Set status: fixed and let Ultron verify it.';
  }

  // 4. Only Ultron files new findings (other agents may update existing ones, e.g. to mark them fixed).
  if (isSub && lower.startsWith('.vision-quest/findings/') && agent !== 'ultron' && !exists) {
    return 'Only Ultron files new findings. Report the issue to the orchestrator instead.';
  }

  // 5. Only Edith writes reviews.
  const lokiUx = agent === 'loki' && lower.startsWith('.vision-quest/reviews/ux-');
  if (isSub && lower.startsWith('.vision-quest/reviews/') && agent !== 'edith' && !lokiUx) {
    return 'Only Edith writes code reviews (Loki writes UX reviews as reviews/UX-*.md).';
  }

  // 6. Subagents may not tamper with the team's own controls or logs.
  if (isSub && (lower === '.vision-quest/config.json' || lower.startsWith('.vision-quest/activity.jsonl') || lower === '.vision-quest/roster.json')) {
    return 'Agents may not change Vision Quest settings or the activity log.';
  }

  // 7. The engineering standards belong to the project's people, not to the agents held to them.
  if (isSub && lower === '.vision-quest/standards.md') {
    return 'Agents may not change the engineering standards in .vision-quest/standards.md. Propose the change to the user instead.';
  }
  return null;
}

// Catastrophic shell commands, blocked for everyone, always.
const DANGER_TARGETS = new Set(['/', '/*', '~', '~/', '~/*', '$home', '${home}', '$home/', '.', './', './*', '*', '..', '../', 'c:', 'c:/', 'c:\\', 'c:/*', 'c:\\*', '%userprofile%', '$env:userprofile']);

function checkRm(cmd) {
  // Split into simple commands and inspect each `rm`.
  for (const part of cmd.split(/&&|\|\||[;&|\n]/)) {
    const tokens = part.trim().split(/\s+/).filter(Boolean);
    let i = 0;
    while (i < tokens.length && /^(sudo|doas|command|builtin|env|nice|time)$/.test(tokens[i])) i++;
    if (!/^(\S*\/)?rm$/.test(tokens[i] || '')) continue;
    const args = tokens.slice(i + 1);
    const recursive = args.some((a) => /^-[a-zA-Z]*[rR][a-zA-Z]*$/.test(a) || a === '--recursive');
    if (!recursive) continue;
    for (const a of args) {
      if (a.startsWith('-')) continue;
      const t = a.replace(/^["']|["']$/g, '').toLowerCase();
      if (DANGER_TARGETS.has(t) || /^\/(bin|boot|dev|etc|lib|lib64|opt|proc|root|sbin|sys|usr|var|home|users)\/?\*?$/.test(t)) {
        return `Refusing "rm -r ${a}": that would delete the system, your home folder or the whole project.`;
      }
    }
  }
  return null;
}

const BASH_RULES = [
  { re: /\bgit\s+push\b(?=[^;&|\n]*(?:\s--force(?!-with-lease)\b|\s-[a-zA-Z]*f\b|\s\+\S))(?=[^;&|\n]*\b(?:main|master)\b)/i, why: 'Force-pushing to main/master rewrites shared history.' },
  { re: /\b(curl|wget|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)\b[^\n;]*\|\s*(sudo\s+)?((ba|z|k|da|fi)?sh|iex|Invoke-Expression|python3?|node|perl|ruby|pwsh|powershell)\b/i, why: 'Piping a download straight into a shell runs unreviewed code.' },
  { re: /\b(iex|Invoke-Expression)\s*\(?\s*\(?\s*(New-Object\s+Net\.WebClient|iwr|irm|Invoke-WebRequest|Invoke-RestMethod)/i, why: 'Executing a downloaded script runs unreviewed code.' },
  { re: /\bmkfs(\.\w+)?\b/i, why: 'Formatting a filesystem destroys data.' },
  { re: /\bformat(\.com)?\s+[a-z]:/i, why: 'Formatting a disk destroys data.' },
  { re: /\b(Format-Volume|Clear-Disk|Initialize-Disk)\b/i, why: 'Formatting or wiping a disk destroys data.' },
  { re: /\bdiskpart\b/i, why: 'diskpart can wipe disks.' },
  { re: /\bdd\b[^\n;]*\bof=\/dev\/(sd|hd|nvme|disk|mmcblk|xvd)/i, why: 'Writing raw data to a disk device destroys it.' },
  { re: />\s*\/dev\/(sd|hd|nvme|disk|mmcblk)\w*/i, why: 'Writing to a raw disk device destroys it.' },
  { re: /:\(\)\s*\{\s*:\s*\|\s*:\s*&\s*\}\s*;\s*:/, why: 'Fork bomb.' },
  { re: /\bchmod\s+(-[a-zA-Z]*R[a-zA-Z]*\s+)?[0-7]*777\s+\/(\s|$)/i, why: 'Making the whole filesystem world-writable.' },
  { re: /\bchown\s+-[a-zA-Z]*R[a-zA-Z]*\s+\S+\s+\/(\s|$)/i, why: 'Changing ownership of the whole filesystem.' },
  { re: /\bRemove-Item\b(?=[^\n;]*-Recurse)[^\n;]*\s(["']?)([a-z]:[\\/]?|~|\$env:USERPROFILE|\$HOME|[\\/])\1(\s|$)/i, why: 'Recursively deleting a drive root or your home folder.' },
  { re: /\b(rd|rmdir)\s+\/s\b[^\n;]*\s(["']?)([a-z]:[\\/]?|%USERPROFILE%|[\\/])\2(\s|$)/i, why: 'Recursively deleting a drive root or your home folder.' },
  { re: /\bdel\s+(\/[a-z]\s+)*[a-z]:\\\*/i, why: 'Deleting everything on a drive.' },
];

function checkBash(cmd, extraPatterns = []) {
  if (!cmd) return null;
  const rm = checkRm(cmd);
  if (rm) return rm;
  for (const { re, why } of BASH_RULES) if (re.test(cmd)) return why;
  for (const p of extraPatterns || []) {
    let re;
    try { re = new RegExp(p, 'i'); } catch { continue; }
    if (re.test(cmd)) return `Matches a blocked pattern from .vision-quest/config.json: /${p}/`;
  }
  return null;
}

module.exports = { checkWrite, checkBash, isTestPath, relPath, WRITE_JAILS };
