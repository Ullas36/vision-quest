// Vision Quest webview. Builds the DOM with textContent only: findings and activity
// text come from files agents wrote, so nothing is ever inserted as HTML.
(function () {
  const vscode = acquireVsCodeApi();
  const app = document.getElementById('app');
  const labSlot = document.getElementById('lab-slot');
  const lab = window.VQLab ? window.VQLab.mount(labSlot) : null;
  const ui = Object.assign({ filter: 'active', feedAll: false }, vscode.getState() || {});
  const save = () => vscode.setState(ui);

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
    else top.appendChild(el('span', 'badge status-' + (m.status || 'idle'), m.status === 'active' ? 'In progress' : m.status === 'done' ? 'Done' : 'Idle'));
    s.appendChild(top);
    const goal = el('div', 'goal' + (m.goal ? '' : ' muted'), m.goal || 'No mission yet. In Claude Code, run /vision-quest:assemble followed by what you want built.');
    if (m.goal) goal.title = m.goal;
    s.appendChild(goal);
    if (!st.showLab && m.status === 'active') s.appendChild(el('div', 'meta', `Phase: ${m.phase} · Round ${m.round || 0} of 3`));
    return s;
  }

  function renderAgents(st, now) {
    const working = Object.values(st.agents).filter((a) => a.status === 'working').length;
    const s = section('Team', el('span', 'count', working ? `${working} working` : `${st.roster.length} ready`));
    const list = el('ul', 'agents');
    const names = st.roster.concat(Object.keys(st.agents).filter((n) => !st.roster.includes(n)));
    for (const name of names) {
      const a = st.agents[name];
      if (!a) continue;
      const row = el('li', 'agent ' + a.status);
      row.title = a.lastAction || a.role;
      const line = el('div', 'agent-line');
      line.appendChild(el('span', 'emoji', a.emoji));
      line.appendChild(el('strong', 'agent-name', a.displayName));
      line.appendChild(el('span', 'role', a.role));
      line.appendChild(el('span', 'dot ' + a.status, a.status === 'working' ? 'Working' : a.status === 'done' ? 'Done' : 'Idle'));
      line.appendChild(el('span', 'ago', a.lastTs ? relTime(a.lastTs, now) : ''));
      row.appendChild(line);
      if (a.status === 'working') row.appendChild(el('div', 'action', (a.lastAction || a.task || '').replace(/^Dispatched:\s*/, '')));
      list.appendChild(row);
    }
    s.appendChild(list);
    return s;
  }

  function renderFindings(st) {
    const tabs = el('span', 'tabs');
    tabs.setAttribute('role', 'tablist');
    for (const [key, label] of [['active', 'Open'], ['all', 'All']]) {
      const b = el('button', 'tab' + (ui.filter === key ? ' on' : ''), label);
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-selected', String(ui.filter === key));
      b.addEventListener('click', () => { ui.filter = key; save(); render(lastMsg); });
      tabs.appendChild(b);
    }
    const s = section("Ultron's findings", tabs);
    const stats = st.stats;
    if (stats.total) {
      const bar = el('div', 'stats');
      for (const [k, label] of [['open', 'open'], ['reopened', 'reopened'], ['fixed', 'fixed'], ['verified', 'verified']]) {
        if (!stats[k]) continue;
        const c = el('span', 'stat st-' + k);
        c.appendChild(el('b', null, stats[k]));
        c.appendChild(document.createTextNode(' ' + label));
        bar.appendChild(c);
      }
      s.appendChild(bar);
    }
    if (stats.blocking) s.appendChild(el('div', 'blocking', `${stats.blocking} critical or high finding${stats.blocking > 1 ? 's' : ''} still open. The mission can't get a GO until they are fixed and verified.`));

    const list = st.findings.filter((f) => ui.filter === 'all' || (f.status !== 'verified' && f.status !== 'wontfix'));
    if (!list.length) s.appendChild(el('p', 'muted', st.findings.length ? 'Every finding is verified.' : 'Nothing filed yet. Ultron attacks after the build is reviewed.'));
    for (const f of list) {
      const row = el('button', 'finding sev-' + f.severity);
      row.title = (f.location ? f.location + '\n' : '') + 'Open the finding';
      row.appendChild(el('span', 'fid', f.id));
      row.appendChild(el('span', 'sev', f.severity));
      row.appendChild(el('span', 'ftitle', f.title));
      row.appendChild(el('span', 'fstatus st-' + f.status, f.status));
      row.appendChild(el('span', 'owner', 'Owner: ' + (f.owner || 'unassigned')));
      row.addEventListener('click', () => vscode.postMessage({ type: 'open', path: f.file }));
      s.appendChild(row);
    }
    return s;
  }

  function renderFeed(st, now) {
    const s = section('Activity');
    const list = el('ol', 'feed');
    const all = st.feed.slice().reverse();
    const items = ui.feedAll ? all : all.slice(0, 12);
    if (!all.length) s.appendChild(el('p', 'muted', 'No activity yet.'));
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
    if (all.length > 12) {
      const more = el('button', 'link', ui.feedAll ? 'Show less' : `Show all ${all.length}`);
      more.addEventListener('click', () => { ui.feedAll = !ui.feedAll; save(); render(lastMsg); });
      s.appendChild(more);
    }
    return s;
  }

  function renderEmpty() {
    const s = el('section', 'empty');
    s.appendChild(el('div', 'big', '🛡️'));
    s.appendChild(el('h2', null, 'The team is standing by'));
    s.appendChild(el('p', null, 'This workspace has no .vision-quest folder yet. Start a Claude Code session in your project folder with the vision-quest plugin installed, and the team sets itself up.'));
    return s;
  }

  let lastMsg = null;
  function render(msg) {
    if (!msg) return;
    lastMsg = msg;
    const scroll = window.scrollY;
    const st = msg.state;
    const now = msg.now || Date.now();
    labSlot.hidden = !st || !st.showLab || !lab;
    if (lab && st && st.showLab) lab.update(st, now);
    app.textContent = '';
    if (!st) { app.appendChild(renderEmpty()); return; }
    app.appendChild(renderMission(st));
    app.appendChild(renderAgents(st, now));
    app.appendChild(renderFindings(st));
    app.appendChild(renderFeed(st, now));
    const actions = el('div', 'actions');
    for (const [cmd, label] of [['visionQuest.openLab', 'Pop out the lab'], ['visionQuest.openPlan', 'Open the plan'], ['visionQuest.openTerminalDashboard', 'Terminal dashboard']]) {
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
