#!/usr/bin/env node
'use strict';
// Vision Quest terminal dashboard. Copied into <project>/.vision-quest/ by the session hook.
//   node .vision-quest/dashboard.js            live view, refreshes every second (Ctrl+C to quit)
//   node .vision-quest/dashboard.js --once     print once and exit
//   options: --no-color, --dir <project folder>

const path = require('path');
const S = require('./state');

const args = process.argv.slice(2);
const once = args.includes('--once');
const color = !args.includes('--no-color') && !process.env.NO_COLOR && (once ? process.stdout.isTTY : true);
const dirIdx = args.indexOf('--dir');
const projectDir = path.resolve(dirIdx >= 0 ? args[dirIdx + 1] : path.basename(__dirname) === S.VQ_DIR ? path.dirname(__dirname) : process.cwd());

const C = (code) => (s) => (color ? `\x1b[${code}m${s}\x1b[0m` : String(s));
const bold = C('1'), dim = C('2'), red = C('31'), green = C('32'), yellow = C('33'), blue = C('34'), magenta = C('35'), cyan = C('36');

const STATUS_STYLE = {
  working: (s) => yellow('● ' + s),
  done: (s) => green('✓ ' + s),
  idle: (s) => dim('○ ' + s),
};
const SEV_STYLE = { critical: (s) => red(bold(s)), high: red, medium: yellow, low: dim };
const FSTATUS_STYLE = { open: red, reopened: magenta, fixed: yellow, verified: green, wontfix: dim };

function pad(s, n) {
  s = String(s);
  // Rough visual width: count emoji / wide chars as 2.
  const w = [...s].reduce((acc, ch) => acc + (/\p{Extended_Pictographic}/u.test(ch) ? 2 : /[️‍]/.test(ch) ? 0 : 1), 0);
  return w >= n ? s : s + ' '.repeat(n - w);
}

function clip(s, n) {
  s = String(s || '');
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

function render() {
  const st = S.loadState(projectDir, { feedSize: 12 });
  const width = Math.max(70, Math.min(process.stdout.columns || 100, 140));
  const out = [];
  const rule = dim('─'.repeat(width));

  out.push(bold(cyan('🛡️  VISION QUEST')) + dim('  ·  ' + projectDir));
  out.push(rule);
  if (!st.initialized) {
    out.push(yellow('.vision-quest/ is not set up in this folder yet. Start a Claude Code session here first.'));
    return out.join('\n');
  }

  const m = st.mission;
  const verdict = m.verdict ? (m.verdict === 'GO' ? green(bold(' GO ')) : red(bold(' NO-GO '))) : '';
  out.push(`${bold('Mission')}  ${m.goal ? clip(m.goal, width - 12) : dim('none yet. Run /vision-quest:assemble <goal>')}`);
  out.push(`${bold('Phase')}    ${cyan(m.phase || 'idle')}   ${bold('Round')} ${m.round || 0}/3   ${bold('Status')} ${m.status || 'idle'} ${verdict}`);
  out.push(rule);

  out.push(bold('Team'));
  const now = Date.now();
  for (const r of st.roster.concat(Object.values(st.agents).filter((a) => !a.inRoster))) {
    const a = st.agents[r.name];
    if (!a) continue;
    const status = (STATUS_STYLE[a.status] || dim)(pad(a.status, 8));
    const when = a.lastTs ? dim(pad(S.relTime(a.lastTs, now), 8)) : pad('', 8);
    out.push(`  ${pad(a.emoji + ' ' + a.displayName, 14)} ${dim(pad(clip(a.role, 20), 20))} ${status} ${when} ${clip(a.lastAction || dim('—'), width - 58)}`);
  }
  out.push(rule);

  const s = st.stats;
  out.push(`${bold('Ultron\'s findings')}  ${s.total} total · ${red(s.open + ' open')} · ${magenta(s.reopened + ' reopened')} · ${yellow(s.fixed + ' fixed')} · ${green(s.verified + ' verified')}` +
    (s.blocking ? '   ' + red(bold(`⚠ ${s.blocking} blocking (critical/high)`)) : ''));
  const shown = st.findings.filter((f) => f.status !== 'verified' && f.status !== 'wontfix').slice(0, 10);
  for (const f of shown) {
    out.push(`  ${pad(f.id, 8)} ${(SEV_STYLE[f.severity] || dim)(pad(f.severity, 9))} ${(FSTATUS_STYLE[f.status] || dim)(pad(f.status, 9))} ${dim(pad('→ ' + (f.owner || '?'), 10))} ${clip(f.title, width - 42)}`);
  }
  if (!st.findings.length) out.push(dim('  none filed'));
  out.push(rule);

  out.push(bold('Activity'));
  if (!st.feed.length) out.push(dim('  no activity yet'));
  for (const e of st.feed.slice(-10)) {
    const t = new Date(e.ts);
    const hhmm = isNaN(t) ? '' : t.toTimeString().slice(0, 8);
    const who = st.agents[S.agentKey(e.agent)];
    const name = who ? who.emoji + ' ' + who.displayName : e.agent;
    const text = e.event === 'blocked' ? red('⛔ ' + e.summary) : e.event === 'dispatch' ? cyan('▶ ' + e.summary) : e.summary || e.event;
    out.push(`  ${dim(hhmm)}  ${pad(name, 13)} ${clip(text, width - 28)}`);
  }
  if (!once) out.push(dim('\nRefreshing every second. Ctrl+C to quit.'));
  return out.join('\n');
}

if (once) {
  process.stdout.write(render() + '\n');
} else {
  const draw = () => process.stdout.write('\x1b[2J\x1b[H' + render() + '\n');
  draw();
  setInterval(draw, 1000);
  process.on('SIGINT', () => { process.stdout.write('\n'); process.exit(0); });
}
