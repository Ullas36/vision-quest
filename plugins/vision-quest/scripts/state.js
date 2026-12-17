'use strict';
// Shared, dependency-free state model for Vision Quest.
// Used by the hooks, the terminal dashboard and (copied at package time) the VS Code panel.
// Everything the UIs show is rebuilt from files in <project>/.vision-quest/.

const fs = require('fs');
const path = require('path');

const VQ_DIR = '.vision-quest';
const PLUGIN_PREFIX = 'vision-quest:';
const STALE_MS = 15 * 60 * 1000; // a "working" agent with no event for 15 min is shown idle
const SEVERITIES = ['critical', 'high', 'medium', 'low'];

const CORE_ORDER = ['jarvis', 'vision', 'friday', 'loki', 'u', 'dum-e', 'edith', 'ultron'];

function readText(file) {
  try { return fs.readFileSync(file, 'utf8'); } catch { return null; }
}

function readJson(file, fallback) {
  const t = readText(file);
  if (t == null) return fallback;
  try { return JSON.parse(t.replace(/^﻿/, '')); } catch { return fallback; }
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  const tmp = file + '.' + process.pid + '.tmp';
  fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + '\n');
  fs.renameSync(tmp, file);
}

/** Minimal YAML-ish frontmatter parser: `key: value` lines between --- fences. */
function parseFrontmatter(text) {
  const out = { data: {}, body: text || '' };
  if (!text) return out;
  const m = /^﻿?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) return out;
  for (const line of m[1].split(/\r?\n/)) {
    const kv = /^([A-Za-z0-9_-]+)\s*:\s*(.*)$/.exec(line);
    if (!kv) continue;
    let v = kv[2].trim();
    if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
    out.data[kv[1].toLowerCase()] = v;
  }
  out.body = m[2];
  return out;
}

/** Parses `<!-- vision-quest: emoji=💎 role="Research & Architecture" order=2 -->`. Returns null if absent. */
function parseMarker(text) {
  const m = /<!--\s*vision-quest:([\s\S]*?)-->/.exec(text || '');
  if (!m) return null;
  const attrs = {};
  const re = /([A-Za-z_]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|(\S+))/g;
  let a;
  while ((a = re.exec(m[1]))) attrs[a[1].toLowerCase()] = a[2] ?? a[3] ?? a[4];
  return attrs;
}

/** Normalises an agent type ("vision-quest:ultron", "Ultron") to a roster key ("ultron"). */
function agentKey(type) {
  if (!type) return '';
  let t = String(type).trim().toLowerCase();
  if (t.startsWith(PLUGIN_PREFIX)) t = t.slice(PLUGIN_PREFIX.length);
  return t;
}

function readAgentFile(file, source) {
  const text = readText(file);
  if (!text) return null;
  const marker = parseMarker(text);
  if (!marker) return null; // only agents that opt in to the team
  const { data } = parseFrontmatter(text);
  const name = agentKey(data.name || path.basename(file, '.md'));
  if (!name) return null;
  return {
    name,
    displayName: marker.display || prettyName(name),
    emoji: marker.emoji || '🤖',
    role: marker.role || 'Specialist',
    order: Number(marker.order) || 100,
    color: data.color || '',
    description: data.description || '',
    source,
    file,
  };
}

function prettyName(name) {
  const special = { 'dum-e': 'Dum-E', u: 'U' };
  if (special[name]) return special[name];
  return name.split(/[-_]/).map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
}

/** Builds the roster from agent folders. Later folders override earlier ones (project beats user beats plugin). */
function scanRoster(dirs) {
  const byName = new Map();
  for (const { dir, source } of dirs) {
    let files = [];
    try { files = fs.readdirSync(dir).filter((f) => f.endsWith('.md')); } catch { continue; }
    for (const f of files) {
      const a = readAgentFile(path.join(dir, f), source);
      if (a) byName.set(a.name, a);
    }
  }
  return sortRoster([...byName.values()]);
}

function sortRoster(list) {
  return list.sort((a, b) => (a.order - b.order) || a.name.localeCompare(b.name));
}

function readFindings(vqDir) {
  const dir = path.join(vqDir, 'findings');
  let files = [];
  try { files = fs.readdirSync(dir).filter((f) => /\.md$/i.test(f)); } catch { return []; }
  const out = [];
  for (const f of files) {
    const file = path.join(dir, f);
    const { data } = parseFrontmatter(readText(file) || '');
    const idFromName = (/^(ULT-\d+)/i.exec(f) || [])[1];
    out.push({
      id: (data.id || idFromName || f.replace(/\.md$/i, '')).toUpperCase(),
      title: data.title || f.replace(/\.md$/i, ''),
      severity: SEVERITIES.includes((data.severity || '').toLowerCase()) ? data.severity.toLowerCase() : 'medium',
      status: (data.status || 'open').toLowerCase(),
      owner: agentKey(data.owner || ''),
      category: (data.category || '').toLowerCase(),
      round: data.round || '',
      location: data.location || '',
      file,
    });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
}

function findingStats(findings) {
  const stats = { total: findings.length, open: 0, fixed: 0, verified: 0, reopened: 0, wontfix: 0, blocking: 0, bySeverity: {} };
  for (const s of SEVERITIES) stats.bySeverity[s] = 0;
  for (const f of findings) {
    stats.bySeverity[f.severity] = (stats.bySeverity[f.severity] || 0) + 1;
    if (stats[f.status] !== undefined) stats[f.status]++;
    else stats.open++;
    if ((f.severity === 'critical' || f.severity === 'high') && (f.status === 'open' || f.status === 'reopened')) stats.blocking++;
  }
  return stats;
}

/** Reads the last `maxBytes` of activity.jsonl and parses the events. */
function readActivity(vqDir, maxBytes = 512 * 1024) {
  const file = path.join(vqDir, 'activity.jsonl');
  let fd;
  try {
    fd = fs.openSync(file, 'r');
    const size = fs.fstatSync(fd).size;
    const start = Math.max(0, size - maxBytes);
    const buf = Buffer.alloc(size - start);
    fs.readSync(fd, buf, 0, buf.length, start);
    let text = buf.toString('utf8');
    if (start > 0) text = text.slice(text.indexOf('\n') + 1);
    const events = [];
    for (const line of text.split('\n')) {
      if (!line.trim()) continue;
      try { events.push(JSON.parse(line)); } catch { /* skip partial line */ }
    }
    return events;
  } catch {
    return [];
  } finally {
    if (fd !== undefined) try { fs.closeSync(fd); } catch { /* ignore */ }
  }
}

/** Folds the activity events into a per-agent status. */
function deriveAgents(roster, events, now = Date.now()) {
  const agents = {};
  const ensure = (name) => {
    if (!agents[name]) {
      const r = roster.find((x) => x.name === name);
      agents[name] = {
        name,
        displayName: r ? r.displayName : prettyName(name),
        emoji: r ? r.emoji : '•',
        role: r ? r.role : 'Agent',
        inRoster: !!r,
        status: 'idle',
        task: '',
        lastAction: '',
        lastTs: 0,
        runs: 0,
      };
    }
    return agents[name];
  };
  for (const r of roster) ensure(r.name);

  for (const e of events) {
    const name = agentKey(e.agent);
    if (!name) continue;
    const a = ensure(name);
    const ts = Date.parse(e.ts) || 0;
    a.lastTs = Math.max(a.lastTs, ts);
    switch (e.event) {
      case 'dispatch':
        a.status = 'working';
        a.task = e.summary || '';
        a.lastAction = 'Dispatched: ' + (e.summary || '');
        a.runs++;
        break;
      case 'agent_start':
        a.status = 'working';
        if (!a.lastAction) a.lastAction = 'Started';
        break;
      case 'agent_stop':
        a.status = 'done';
        a.lastAction = e.summary ? 'Finished: ' + e.summary : 'Finished';
        break;
      case 'blocked':
        a.lastAction = '⛔ Blocked: ' + (e.summary || '');
        break;
      case 'tool':
      case 'finding':
      case 'review':
      case 'report':
        if (e.event === 'tool') a.status = 'working';
        a.lastAction = e.summary || e.tool || a.lastAction;
        break;
      default:
        break;
    }
  }
  for (const a of Object.values(agents)) {
    if (a.status === 'working' && a.lastTs && now - a.lastTs > STALE_MS) a.status = 'idle';
  }
  return agents;
}

const DEFAULT_MISSION = { goal: '', phase: 'idle', round: 0, status: 'idle' };

function loadState(projectDir, opts = {}) {
  const vqDir = path.join(projectDir, VQ_DIR);
  const exists = fs.existsSync(vqDir);
  const mission = Object.assign({}, DEFAULT_MISSION, readJson(path.join(vqDir, 'mission.json'), {}));
  const rosterFile = readJson(path.join(vqDir, 'roster.json'), null);
  const roster = sortRoster(Array.isArray(rosterFile && rosterFile.agents) ? rosterFile.agents : defaultRoster());
  const events = readActivity(vqDir);
  const findings = readFindings(vqDir);
  const agents = deriveAgents(roster, events, opts.now);
  const feed = events.filter((e) => e.event !== 'tool' || e.agent !== 'claude').slice(-(opts.feedSize || 60));
  return {
    projectDir,
    vqDir,
    initialized: exists,
    mission,
    roster,
    agents,
    findings,
    stats: findingStats(findings),
    feed,
    lastEventTs: events.length ? events[events.length - 1].ts : null,
  };
}

/** Fallback roster when roster.json is missing (e.g. panel opened before the first session). */
function defaultRoster() {
  const meta = {
    jarvis: ['🛡️', 'Security & Release'],
    vision: ['💎', 'Research & Architecture'],
    friday: ['⚡', 'Lead Engineer'],
    loki: ['🎭', 'UX, UI & Motion'],
    u: ['🦾', 'QA & Test'],
    'dum-e': ['🤖', 'Platform & Release'],
    edith: ['👓', 'Principal Reviewer'],
    ultron: ['🔴', 'Red Team'],
  };
  return CORE_ORDER.map((name, i) => ({
    name, displayName: prettyName(name), emoji: meta[name][0], role: meta[name][1], order: i + 1, source: 'plugin',
  }));
}

function relTime(ts, now = Date.now()) {
  const t = typeof ts === 'number' ? ts : Date.parse(ts);
  if (!t) return '';
  const s = Math.max(0, Math.round((now - t) / 1000));
  if (s < 60) return s + 's ago';
  if (s < 3600) return Math.round(s / 60) + 'm ago';
  if (s < 86400) return Math.round(s / 3600) + 'h ago';
  return Math.round(s / 86400) + 'd ago';
}

module.exports = {
  VQ_DIR, PLUGIN_PREFIX, SEVERITIES, CORE_ORDER, STALE_MS,
  readText, readJson, writeJson, parseFrontmatter, parseMarker, agentKey, prettyName,
  readAgentFile, scanRoster, readFindings, findingStats, readActivity, deriveAgents,
  loadState, defaultRoster, relTime,
};
