// Vision Quest webview. Builds the DOM with textContent only: findings and activity
// text come from files agents wrote, so nothing is ever inserted as HTML.
(function () {
  const vscode = acquireVsCodeApi();
  const app = document.getElementById('app');
  const PHASES = ['plan', 'setup', 'build', 'test', 'review', 'red-team', 'fix', 'verify', 'sign-off'];
  const PHASE_ALIAS = { rebuild: 'fix', regression: 'verify' };
  let filter = 'active';

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  }

  function relTime(ts, now) {
    const t = typeof ts === 'number' ? ts : Date.parse(ts);
    if (!t) return '';
    const s = Math.max(0, Math.round((now - t) / 1000));
    if (s < 60) return s + 's';
    if (s < 3600) return Math.round(s / 60) + 'm';
    if (s < 86400) return Math.round(s / 3600) + 'h';
    return Math.round(s / 86400) + 'd';
  }

  function section(title, extra) {
    const s = el('section', 'section');
    const h = el('h2', null, title);
    if (extra) h.appendChild(extra);
    s.appendChild(h);
    return s;
  }

  function renderMission(st) {
    const m = st.mission || {};
    const s = el('section', 'mission');
    const top = el('div', 'mission-top');
    top.appendChild(el('span', 'project', st.project));
    if (m.verdict) top.appendChild(el('span', 'verdict ' + (m.verdict === 'GO' ? 'go' : 'nogo'), m.verdict));
    else top.appendChild(el('span', 'badge status-' + (m.status || 'idle'), m.status || 'idle'));
    s.appendChild(top);
    s.appendChild(el('div', 'goal', m.goal || 'No mission yet. Run /vision-quest:assemble <goal> in Claude Code.'));

    const track = el('div', 'phases');
    const cur = PHASE_ALIAS[m.phase] || m.phase;
    const idx = PHASES.indexOf(cur);
    PHASES.forEach((p, i) => {
      const cls = 'phase' + (i < idx ? ' past' : '') + (i === idx ? ' current' : '');
      const d = el('span', cls, p);
      d.title = p === cur && m.phase !== cur ? m.phase : p;
      track.appendChild(d);
    });
    s.appendChild(track);
    const meta = el('div', 'meta');
    meta.appendChild(el('span', null, 'Round ' + (m.round || 0) + '/3'));
    meta.appendChild(el('span', null, 'Phase: ' + (m.phase || 'idle')));
    s.appendChild(meta);
    return s;
  }

  function renderAgents(st, now) {
    const s = section('Team');
    const grid = el('div', 'agents');
    const names = st.roster.concat(Object.keys(st.agents).filter((n) => !st.roster.includes(n)));
    for (const name of names) {
      const a = st.agents[name];
      if (!a) continue;
      const card = el('div', 'agent ' + a.status + ' agent-' + name.replace(/[^a-z0-9-]/g, ''));
      const head = el('div', 'agent-head');
      head.appendChild(el('span', 'emoji', a.emoji));
      const nm = el('div', 'agent-name');
      nm.appendChild(el('strong', null, a.displayName));
      nm.appendChild(el('span', 'role', a.role));
      head.appendChild(nm);
      const right = el('div', 'agent-right');
      right.appendChild(el('span', 'dot ' + a.status, a.status));
      if (a.lastTs) right.appendChild(el('span', 'ago', relTime(a.lastTs, now)));
      head.appendChild(right);
      card.appendChild(head);
      if (a.status === 'working' && a.task) card.appendChild(el('div', 'task', a.task));
      card.appendChild(el('div', 'action', a.lastAction || '—'));
      grid.appendChild(card);
    }
    s.appendChild(grid);
    return s;
  }

  function renderFindings(st) {
    const tabs = el('span', 'tabs');
    for (const [key, label] of [['active', 'Active'], ['all', 'All']]) {
      const b = el('button', 'tab' + (filter === key ? ' on' : ''), label);
      b.addEventListener('click', () => { filter = key; render(lastMsg); });
      tabs.appendChild(b);
    }
    const s = section("Ultron's findings", tabs);
    const stats = st.stats;
    const bar = el('div', 'stats');
    for (const [k, label] of [['open', 'open'], ['reopened', 'reopened'], ['fixed', 'fixed'], ['verified', 'verified']]) {
      const c = el('span', 'stat st-' + k);
      c.appendChild(el('b', null, stats[k] || 0));
      c.appendChild(document.createTextNode(' ' + label));
      bar.appendChild(c);
    }
    s.appendChild(bar);
    if (stats.blocking) s.appendChild(el('div', 'blocking', '⚠ ' + stats.blocking + ' critical/high still open'));

    const list = st.findings.filter((f) => filter === 'all' || (f.status !== 'verified' && f.status !== 'wontfix'));
    if (!list.length) s.appendChild(el('p', 'muted', st.findings.length ? 'All findings verified. ✓' : 'None filed yet.'));
    for (const f of list) {
      const row = el('button', 'finding sev-' + f.severity);
      row.title = (f.location || '') + '\nClick to open';
      row.appendChild(el('span', 'fid', f.id));
      row.appendChild(el('span', 'sev', f.severity));
      row.appendChild(el('span', 'ftitle', f.title));
      row.appendChild(el('span', 'fstatus st-' + f.status, f.status));
      row.appendChild(el('span', 'owner', '→ ' + (f.owner || '?')));
      row.addEventListener('click', () => vscode.postMessage({ type: 'open', path: f.file }));
      s.appendChild(row);
    }
    return s;
  }

  function renderFeed(st, now) {
    const s = section('Activity');
    const list = el('ol', 'feed');
    const items = st.feed.slice().reverse();
    if (!items.length) s.appendChild(el('p', 'muted', 'No activity yet.'));
    for (const e of items) {
      const a = st.agents[(e.agent || '').toLowerCase()];
      const li = el('li', 'ev ev-' + e.event);
      li.appendChild(el('span', 'ev-time', relTime(e.ts, now)));
      li.appendChild(el('span', 'ev-who', a ? a.emoji + ' ' + a.displayName : e.agent));
      const prefix = e.event === 'dispatch' ? '▶ ' : e.event === 'blocked' ? '⛔ ' : e.event === 'agent_stop' ? '✓ ' : '';
      li.appendChild(el('span', 'ev-text', prefix + (e.summary || e.event)));
      list.appendChild(li);
    }
    s.appendChild(list);
    return s;
  }

  function renderEmpty() {
    const s = el('section', 'empty');
    s.appendChild(el('div', 'big', '🛡️'));
    s.appendChild(el('h2', null, 'Vision Quest is standing by'));
    s.appendChild(el('p', null, 'No .vision-quest/ folder in this workspace yet. Start a Claude Code session in the project folder (with the vision-quest plugin installed) and the team sets itself up.'));
    return s;
  }

  let lastMsg = null;
  function render(msg) {
    if (!msg) return;
    lastMsg = msg;
    const scroll = window.scrollY;
    app.textContent = '';
    if (!msg.state) { app.appendChild(renderEmpty()); return; }
    const st = msg.state;
    const now = msg.now || Date.now();
    app.appendChild(renderMission(st));
    app.appendChild(renderAgents(st, now));
    app.appendChild(renderFindings(st));
    app.appendChild(renderFeed(st, now));
    const actions = el('div', 'actions');
    for (const [cmd, label] of [['visionQuest.openLab', 'Open lab'], ['visionQuest.openPlan', 'Open plan'], ['visionQuest.openTerminalDashboard', 'Terminal dashboard']]) {
      const b = el('button', 'link', label);
      b.addEventListener('click', () => vscode.postMessage({ type: 'command', command: cmd }));
      actions.appendChild(b);
    }
    app.appendChild(actions);
    window.scrollTo(0, scroll);
  }

  window.addEventListener('message', (ev) => {
    if (ev.data && ev.data.type === 'state') render(ev.data);
  });
  vscode.postMessage({ type: 'ready' });
})();
