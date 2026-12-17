#!/usr/bin/env node
'use strict';
// Single entry point for every Vision Quest hook:  node hook.js <event>
// Events: session-start | prompt | pre-tool | post-tool | subagent-start | subagent-stop | stop
// A hook must never break the user's session: every path ends in exit 0 unless a
// tool call is deliberately denied (which is reported through JSON on stdout).

const fs = require('fs');
const os = require('os');
const path = require('path');
const S = require('./state');
const G = require('./guard');

const PLUGIN_ROOT = process.env.CLAUDE_PLUGIN_ROOT || path.resolve(__dirname, '..');
const MAX_LOG_BYTES = 2 * 1024 * 1024;
const KEEP_LOG_LINES = 1500;

const DEFAULT_CONFIG = {
  autoInit: true,
  autoAssemble: true,
  approvePlan: true,
  logMainSession: true,
  guard: { enabled: true, extraBlockedPatterns: [] },
};

// ---------- helpers ----------

function readInput() {
  try {
    const raw = fs.readFileSync(0, 'utf8');
    return raw.trim() ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

function projectDirOf(input) {
  return path.resolve(process.env.CLAUDE_PROJECT_DIR || input.cwd || process.cwd());
}

function vqDirOf(projectDir) {
  return path.join(projectDir, S.VQ_DIR);
}

function loadConfig(vqDir) {
  const c = S.readJson(path.join(vqDir, 'config.json'), {});
  return {
    ...DEFAULT_CONFIG,
    ...c,
    guard: { ...DEFAULT_CONFIG.guard, ...(c.guard || {}) },
  };
}

function samePath(a, b) {
  const n = (p) => path.resolve(p).replace(/[\\/]+$/, '');
  return process.platform === 'win32' ? n(a).toLowerCase() === n(b).toLowerCase() : n(a) === n(b);
}

/** Never manage the home folder, a drive root, or anything when disabled. */
function shouldSkipDir(projectDir) {
  if (process.env.VISION_QUEST_DISABLE === '1') return 'disabled by VISION_QUEST_DISABLE=1';
  if (samePath(projectDir, os.homedir())) return 'home folder';
  if (samePath(projectDir, path.parse(projectDir).root)) return 'drive root';
  return null;
}

function nowIso() {
  return new Date().toISOString();
}

function clip(s, n = 140) {
  s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

function log(vqDir, entry) {
  try {
    const file = path.join(vqDir, 'activity.jsonl');
    fs.appendFileSync(file, JSON.stringify({ ts: nowIso(), ...entry }) + '\n');
    const size = fs.statSync(file).size;
    if (size > MAX_LOG_BYTES) {
      const lines = fs.readFileSync(file, 'utf8').split('\n').filter(Boolean);
      fs.writeFileSync(file, lines.slice(-KEEP_LOG_LINES).join('\n') + '\n');
    }
  } catch { /* logging must never fail the hook */ }
}

function readMission(vqDir) {
  return S.readJson(path.join(vqDir, 'mission.json'), null);
}

function updateMission(vqDir, patch) {
  const cur = readMission(vqDir) || { goal: '', phase: 'idle', round: 0, status: 'idle' };
  const next = { ...cur, ...patch, updatedAt: nowIso() };
  try { S.writeJson(path.join(vqDir, 'mission.json'), next); } catch { /* ignore */ }
  return next;
}

function missionActive(vqDir) {
  const m = readMission(vqDir);
  return !!(m && m.status === 'active');
}

/** Which agent is acting: the subagent's roster key, or 'main' for the main session. */
function actingAgent(input) {
  const k = S.agentKey(input.agent_type);
  return k || 'main';
}

/** Name to show in the activity feed for the acting agent. Main session is the commander, Jarvis. */
function feedName(agent, vqDir) {
  if (agent !== 'main') return agent;
  return missionActive(vqDir) ? 'jarvis' : 'claude';
}

function output(obj) {
  process.stdout.write(JSON.stringify(obj));
}

function deny(reason) {
  output({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'deny',
      permissionDecisionReason: `🛡️ Jarvis guard: ${reason}`,
    },
  });
}

// ---------- roster & setup ----------

function agentDirs(projectDir) {
  return [
    { dir: path.join(PLUGIN_ROOT, 'agents'), source: 'plugin' },
    { dir: path.join(os.homedir(), '.claude', 'agents'), source: 'user' },
    { dir: path.join(projectDir, '.claude', 'agents'), source: 'project' },
  ];
}

const VQ_GITIGNORE = [
  '# Vision Quest: noisy or generated files. plan.md, findings/, reviews/ and reports/ are worth committing.',
  'activity.jsonl',
  'roster.json',
  'dashboard.js',
  'state.js',
  'panel.cmd',
  'panel.sh',
  'agent-template.md',
  '*.tmp',
  '',
].join('\n');

function copyIfChanged(src, dest) {
  try {
    const a = fs.readFileSync(src);
    let b = null;
    try { b = fs.readFileSync(dest); } catch { /* missing */ }
    if (!b || !a.equals(b)) fs.writeFileSync(dest, a);
  } catch { /* ignore */ }
}

function setupProject(projectDir) {
  const vqDir = vqDirOf(projectDir);
  const fresh = !fs.existsSync(vqDir);
  for (const d of ['', 'findings', 'reviews', 'reports', 'adr']) fs.mkdirSync(path.join(vqDir, d), { recursive: true });
  const cfgFile = path.join(vqDir, 'config.json');
  if (!fs.existsSync(cfgFile)) S.writeJson(cfgFile, DEFAULT_CONFIG);
  const gi = path.join(vqDir, '.gitignore');
  if (!fs.existsSync(gi)) fs.writeFileSync(gi, VQ_GITIGNORE);
  const mf = path.join(vqDir, 'mission.json');
  if (!fs.existsSync(mf)) S.writeJson(mf, { goal: '', phase: 'idle', round: 0, status: 'idle' });
  // The project's engineering standards: copied once, then owned (and editable) by the project.
  const std = path.join(vqDir, 'standards.md');
  if (!fs.existsSync(std)) copyIfChanged(path.join(PLUGIN_ROOT, 'templates', 'standards.md'), std);

  // Self-contained dashboard + helpers, refreshed every session so they follow plugin updates.
  copyIfChanged(path.join(PLUGIN_ROOT, 'scripts', 'dashboard.js'), path.join(vqDir, 'dashboard.js'));
  copyIfChanged(path.join(PLUGIN_ROOT, 'scripts', 'state.js'), path.join(vqDir, 'state.js'));
  copyIfChanged(path.join(PLUGIN_ROOT, 'templates', 'agent-template.md'), path.join(vqDir, 'agent-template.md'));
  copyIfChanged(path.join(PLUGIN_ROOT, 'templates', 'panel.cmd'), path.join(vqDir, 'panel.cmd'));
  copyIfChanged(path.join(PLUGIN_ROOT, 'templates', 'panel.sh'), path.join(vqDir, 'panel.sh'));

  const roster = S.scanRoster(agentDirs(projectDir)).map(({ file, ...rest }) => rest);
  S.writeJson(path.join(vqDir, 'roster.json'), { generatedAt: nowIso(), agents: roster });
  return { vqDir, fresh, roster };
}

// ---------- event handlers ----------

function onSessionStart(input) {
  const projectDir = projectDirOf(input);
  const skip = shouldSkipDir(projectDir);
  if (skip) return;
  const vqDir = vqDirOf(projectDir);
  const cfg = loadConfig(vqDir);
  if (cfg.autoInit === false) return;

  const { fresh, roster } = setupProject(projectDir);
  log(vqDir, { agent: 'jarvis', event: 'session_start', summary: fresh ? 'Team assembled for this project' : 'Session started', source: input.source || '' });

  const core = new Set(S.CORE_ORDER);
  const extra = roster.filter((a) => !core.has(a.name));
  const team = roster.map((a) => `${a.emoji} ${a.displayName} (${a.role})`).join(', ');
  const lines = [
    `Vision Quest agent team is active in this project${fresh ? ' (just set up .vision-quest/)' : ''}: ${team}.`,
    'Plugin agents are dispatched with subagent_type "vision-quest:<name>" (jarvis, vision, friday, loki, u, dum-e, edith, ultron)' +
      (extra.length ? `; extra team members (use them by their plain name): ${extra.map((a) => a.name).join(', ')}.` : '.'),
    'Commands: /vision-quest:assemble <goal> (full professional pipeline: research, architecture, threat model, UX design, spec gate, platform, build, QA, review, red team, release readiness), /vision-quest:hunt [path] (red-team existing code), /vision-quest:status, /vision-quest:new-agent.',
  ];
  if (cfg.autoAssemble !== false) {
    lines.push(
      'When the user asks to start a new project or build a substantial feature, run it as a Vision Quest mission by invoking the vision-quest:assemble command with their goal (say "Assembling the team" first). For questions, small edits and quick fixes, work normally without the team unless the user asks for it.'
    );
  }
  lines.push('Every agent works to the engineering standards in .vision-quest/standards.md: deployable, production-grade software, never demo or college-project quality.');
  lines.push('Jarvis\'s guard hook confines Ultron to .vision-quest/findings/, Edith to .vision-quest/reviews/, U to test files, and lets only Ultron mark findings verified.');
  output({ hookSpecificOutput: { hookEventName: 'SessionStart', additionalContext: lines.join('\n') } });
}

function onPrompt(input) {
  const projectDir = projectDirOf(input);
  const vqDir = vqDirOf(projectDir);
  if (!fs.existsSync(vqDir) || shouldSkipDir(projectDir)) return;
  const m = /^\s*\/(?:vision-quest:)?(assemble|hunt)\b\s*([\s\S]*)$/i.exec(input.prompt || '');
  if (!m) return;
  const kind = m[1].toLowerCase();
  const arg = clip(m[2], 300);
  if (kind === 'assemble' && !arg) return; // the command will ask for a goal
  const goal = kind === 'hunt' ? `Hunt: ${arg || 'whole project'}` : arg;
  updateMission(vqDir, { goal, phase: kind === 'hunt' ? 'red-team' : 'research', round: 0, status: 'active', verdict: null, startedAt: nowIso() });
  log(vqDir, { agent: 'jarvis', event: 'mission', summary: `Mission started: ${goal}` });
}

function inferPhase(vqDir, agent, description) {
  const m = readMission(vqDir);
  if (!m || m.status !== 'active') return;
  const round = Number(m.round) || 0;
  const desc = description || '';
  let phase = null;
  let nextRound = round;
  switch (agent) {
    case 'vision':
      if (round > 0) phase = 'rebuild';
      else if (/research|discover/i.test(desc)) phase = 'research';
      else if (['spec-review', 'threat-model', 'design'].includes(m.phase) && !/architect|plan/i.test(desc)) phase = 'spec-review';
      else phase = 'plan';
      break;
    case 'dum-e':
      if (/deploy/i.test(desc)) phase = 'deploy';
      else if (/release/i.test(desc)) phase = 'release';
      else if (round > 0) phase = 'fix';
      else phase = 'setup';
      break;
    case 'friday': phase = round > 0 ? 'fix' : 'build'; break;
    case 'u': phase = round > 0 ? 'regression' : /\bqa\b|full|load|perf/i.test(desc) ? 'qa' : 'test'; break;
    case 'edith':
      if (/spec/i.test(desc)) phase = 'spec-review';
      else if (/readiness|prr/i.test(desc)) phase = 'release';
      else phase = 'review';
      break;
    case 'loki':
      if (['idle', 'research', 'plan', 'threat-model', 'design'].includes(m.phase)) phase = 'design';
      else if (m.phase === 'spec-review') phase = 'spec-review';
      else if (round > 0) phase = 'fix';
      else if (/polish|review/i.test(desc)) phase = 'review';
      else phase = 'build';
      break;
    case 'ultron':
      if (/pre.?mortem|spec/i.test(desc)) phase = 'spec-review';
      else if (/verif/i.test(desc)) phase = 'verify';
      else { phase = 'red-team'; nextRound = round + 1; }
      break;
    case 'jarvis':
      if (/sign.?off|final|go\s*\/\s*no.?go|verdict/i.test(desc)) phase = 'sign-off';
      else if (/threat/i.test(desc)) phase = 'threat-model';
      else if (round > 0 || /fix|ULT-/i.test(desc)) phase = 'fix';
      else phase = 'build';
      break;
    default: return;
  }
  if (phase !== m.phase || nextRound !== round) {
    updateMission(vqDir, { phase, round: nextRound });
    log(vqDir, { agent: 'jarvis', event: 'phase', summary: `Phase: ${phase}${nextRound ? ` (round ${nextRound})` : ''}` });
  }
}

function describeTool(name, ti, projectDir) {
  const rel = (p) => (p ? G.relPath(projectDir, p) : '');
  switch (name) {
    case 'Read': return `Read ${rel(ti.file_path)}`;
    case 'Write': return `Wrote ${rel(ti.file_path)}`;
    case 'Edit': case 'MultiEdit': return `Edited ${rel(ti.file_path)}`;
    case 'NotebookEdit': return `Edited ${rel(ti.notebook_path)}`;
    case 'Bash': case 'PowerShell': return `Ran: ${clip(ti.command, 90)}`;
    case 'Grep': return `Searched for "${clip(ti.pattern, 50)}"`;
    case 'Glob': return `Listed ${clip(ti.pattern, 60)}`;
    case 'WebFetch': return `Fetched ${clip(ti.url, 80)}`;
    case 'WebSearch': return `Searched the web: ${clip(ti.query, 60)}`;
    default: return name;
  }
}

function onPreTool(input) {
  const projectDir = projectDirOf(input);
  const vqDir = vqDirOf(projectDir);
  const managed = fs.existsSync(vqDir) && !shouldSkipDir(projectDir);
  const cfg = managed ? loadConfig(vqDir) : DEFAULT_CONFIG;
  const agent = actingAgent(input);
  const tool = input.tool_name || '';
  const ti = input.tool_input || {};

  // Dispatch of a team member: log it and advance the mission phase.
  if ((tool === 'Agent' || tool === 'Task') && managed) {
    const target = S.agentKey(ti.subagent_type);
    if (target) {
      inferPhase(vqDir, target, ti.description);
      log(vqDir, { agent: target, event: 'dispatch', summary: clip(ti.description || ti.prompt, 120), by: feedName(agent, vqDir) });
    }
    return;
  }

  if (cfg.guard && cfg.guard.enabled === false) return;

  let reason = null;
  if (tool === 'Bash' || tool === 'PowerShell') {
    reason = G.checkBash(ti.command || '', cfg.guard && cfg.guard.extraBlockedPatterns);
  } else if (['Write', 'Edit', 'MultiEdit', 'NotebookEdit'].includes(tool)) {
    const fp = ti.file_path || ti.notebook_path;
    if (fp) {
      const rel = G.relPath(projectDir, fp);
      let content = ti.content || ti.new_string || ti.new_source || '';
      if (Array.isArray(ti.edits)) content += '\n' + ti.edits.map((e) => e.new_string || '').join('\n');
      let exists = false;
      try { exists = fs.existsSync(path.resolve(projectDir, fp)); } catch { /* ignore */ }
      reason = G.checkWrite({ agent, rel, content, exists });
    }
  }
  if (reason) {
    if (managed) log(vqDir, { agent: feedName(agent, vqDir), event: 'blocked', tool, summary: clip(reason, 160) });
    deny(reason);
  }
}

function onPostTool(input) {
  const projectDir = projectDirOf(input);
  const vqDir = vqDirOf(projectDir);
  if (!fs.existsSync(vqDir) || shouldSkipDir(projectDir)) return;
  const tool = input.tool_name || '';
  if (tool === 'Agent' || tool === 'Task') return; // covered by SubagentStop
  const agent = actingAgent(input);
  const cfg = loadConfig(vqDir);
  const ti = input.tool_input || {};
  if (agent === 'main' && (!missionActive(vqDir) || cfg.logMainSession === false)) {
    // Outside a mission the main session is not "the team"; still track artifacts below.
  } else {
    log(vqDir, { agent: feedName(agent, vqDir), event: 'tool', tool, summary: describeTool(tool, ti, projectDir) });
  }

  // Artifact tracking: findings, reviews, reports.
  const fp = ti.file_path;
  if (!fp || !['Write', 'Edit', 'MultiEdit'].includes(tool)) return;
  const rel = G.relPath(projectDir, fp).toLowerCase();
  const who = feedName(agent, vqDir);
  if (rel.startsWith('.vision-quest/findings/')) {
    const f = S.readFindings(vqDir).find((x) => x.file && G.relPath(projectDir, x.file).toLowerCase() === rel);
    if (f) log(vqDir, { agent: who, event: 'finding', id: f.id, severity: f.severity, status: f.status, summary: `${f.id} [${f.severity}] ${f.status}: ${clip(f.title, 80)}` });
  } else if (rel.startsWith('.vision-quest/reviews/')) {
    const text = S.readText(path.resolve(projectDir, fp)) || '';
    const v = (/verdict\s*:\s*\**\s*(approved|changes requested)/i.exec(text) || [])[1];
    log(vqDir, { agent: who, event: 'review', verdict: v ? v.toUpperCase() : '', summary: `Review ${path.basename(fp)}${v ? ': ' + v.toUpperCase() : ''}` });
  } else if (rel.startsWith('.vision-quest/reports/')) {
    const text = S.readText(path.resolve(projectDir, fp)) || '';
    const v = (/verdict\s*:\s*\**\s*(go|no-go|no go)\b/i.exec(text) || [])[1];
    if (v) {
      const verdict = v.toUpperCase().replace(' ', '-');
      updateMission(vqDir, { verdict, phase: 'sign-off' });
      log(vqDir, { agent: who, event: 'report', verdict, summary: `Final verdict: ${verdict}` });
    }
  }
}

function onSubagentStart(input) {
  const projectDir = projectDirOf(input);
  const vqDir = vqDirOf(projectDir);
  if (!fs.existsSync(vqDir) || shouldSkipDir(projectDir)) return;
  const agent = S.agentKey(input.agent_type);
  if (agent) log(vqDir, { agent, event: 'agent_start', agentId: input.agent_id || '' });
}

function onSubagentStop(input) {
  const projectDir = projectDirOf(input);
  const vqDir = vqDirOf(projectDir);
  if (!fs.existsSync(vqDir) || shouldSkipDir(projectDir)) return;
  const agent = S.agentKey(input.agent_type);
  if (!agent) return;
  const msg = summaryLine(input.last_assistant_message);
  log(vqDir, { agent, event: 'agent_stop', agentId: input.agent_id || '', summary: clip(msg, 140) });
}

/** Picks the most telling line of an agent's final reply: a verdict or scoreboard, else a real sentence. */
function summaryLine(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.replace(/^\s*(?:[-*+]|\d+[.)])\s+/, '').replace(/[#*`>_]/g, '').trim())
    .filter(Boolean);
  const isJunk = (l) => /^\|/.test(l) || /^-{3,}/.test(l) || /^[\w./\\:-]+\.\w{1,5}$/.test(l);
  const isNoise = (l) => isJunk(l) || l.split(/\s+/).length < 4;
  const key = lines.find((l) => /\b(verdict|approved|changes requested|scoreboard|passed|failed|filed|verified|reopened)\b/i.test(l) && !isJunk(l));
  if (key) return key;
  return lines.find((l) => !isNoise(l)) || lines[0] || '';
}

function onStop(input) {
  const projectDir = projectDirOf(input);
  const vqDir = vqDirOf(projectDir);
  if (!fs.existsSync(vqDir) || shouldSkipDir(projectDir)) return;
  const m = readMission(vqDir);
  if (m && m.status === 'active') log(vqDir, { agent: 'jarvis', event: 'agent_stop', summary: 'Waiting for you' });
}

// ---------- main ----------

const HANDLERS = {
  'session-start': onSessionStart,
  prompt: onPrompt,
  'pre-tool': onPreTool,
  'post-tool': onPostTool,
  'subagent-start': onSubagentStart,
  'subagent-stop': onSubagentStop,
  stop: onStop,
};

function main() {
  const handler = HANDLERS[process.argv[2]];
  if (!handler) return;
  handler(readInput());
}

if (require.main === module) {
  try { main(); } catch (e) {
    if (process.env.VISION_QUEST_DEBUG === '1') process.stderr.write(String(e && e.stack || e) + '\n');
  }
  process.exitCode = 0;
}

module.exports = { HANDLERS, shouldSkipDir, setupProject, inferPhase, summaryLine };
