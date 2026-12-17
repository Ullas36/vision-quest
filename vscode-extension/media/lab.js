// Vision Quest Lab: a compact two-floor cutaway of the team at work, sized to live in a sidebar.
// The picture is inline SVG (original art drawn for this project, inspired by each agent's role);
// everything you read (phase, who is doing what) is real HTML text under it, so it stays crisp
// at small sizes. All dynamic text is set with textContent.
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 520;
  const H = 436;
  const TOP = 205; // feet line, upper floor
  const BOTTOM = 412; // feet line, lower floor
  const SLOTS = [70, 195, 320, 445];

  // Who stands where, their colour, and how the character sits inside its station.
  const CAST = {
    jarvis: { x: SLOTS[0], y: TOP, color: '#4ea8de', label: 'Jarvis' },
    vision: { x: SLOTS[1], y: TOP, color: '#9b7bd4', label: 'Vision' },
    loki: { x: SLOTS[2], y: TOP, color: '#3fbf7f', label: 'Loki' },
    edith: { x: SLOTS[3], y: TOP, color: '#56cfe1', label: 'Edith' },
    'dum-e': { x: SLOTS[0], y: BOTTOM, color: '#e9c46a', label: 'Dum-E' },
    friday: { x: SLOTS[1], y: BOTTOM, color: '#f29e4c', label: 'Friday' },
    u: { x: SLOTS[2], y: BOTTOM, color: '#5cc28a', label: 'U' },
    ultron: { x: SLOTS[3], y: BOTTOM, color: '#e5383b', label: 'Ultron' },
  };
  const EMOJI = { jarvis: '🛡️', vision: '💎', loki: '🎭', edith: '👓', 'dum-e': '🤖', friday: '⚡', u: '🦾', ultron: '🔴' };
  const PHASES = ['research', 'plan', 'design', 'setup', 'build', 'test', 'review', 'red-team', 'fix', 'verify', 'release', 'sign-off'];
  const PHASE_ALIAS = { 'threat-model': 'plan', 'spec-review': 'design', qa: 'test', rebuild: 'fix', regression: 'verify', deploy: 'sign-off' };
  const PHASE_TEXT = {
    idle: 'Standing by', research: 'Researching', plan: 'Architecture and plan', 'threat-model': 'Threat modelling',
    design: 'Experience design', 'spec-review': 'Spec review and pre-mortem', setup: 'Platform setup', build: 'Building',
    test: 'Testing', qa: 'QA and load testing', review: 'Code review', 'red-team': 'Red team attack', fix: 'Fixing findings',
    rebuild: 'Rebuilding', regression: 'Regression tests', verify: 'Verifying fixes', release: 'Release readiness',
    'sign-off': 'Release sign-off', deploy: 'Deploying',
  };
  const reduceMotion = () => global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- art ----------

  const DEFS = `
  <defs>
    <linearGradient id="vqWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171a36"/><stop offset="1" stop-color="#20244a"/></linearGradient>
    <linearGradient id="vqSlab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f6a"/><stop offset="1" stop-color="#262a4a"/></linearGradient>
    <radialGradient id="vqLamp" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#fff3c4" stop-opacity="0.22"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
    <filter id="vqGlow"x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;

  const BUILDING = `
  <rect x="0" y="0" width="${W}" height="${BOTTOM + 24}" rx="14" fill="url(#vqWall)"/>
  <g stroke="#262b52" stroke-width="1">
    ${[130, 260, 390].map((x) => `<line x1="${x}" y1="14" x2="${x}" y2="${TOP}"/><line x1="${x}" y1="${TOP + 18}" x2="${x}" y2="${BOTTOM}"/>`).join('')}
  </g>
  ${SLOTS.map((x) => `<rect x="${x - 14}" y="6" width="28" height="4" rx="2" fill="#3a3f6a"/><path d="M${x - 40},10 L${x + 40},10 L${x + 60},120 L${x - 60},120 Z" fill="url(#vqLamp)"/>`).join('')}
  ${SLOTS.map((x) => `<rect x="${x - 14}" y="${TOP + 20}" width="28" height="4" rx="2" fill="#3a3f6a"/><path d="M${x - 40},${TOP + 24} L${x + 40},${TOP + 24} L${x + 60},${TOP + 130} L${x - 60},${TOP + 130} Z" fill="url(#vqLamp)"/>`).join('')}
  <rect x="0" y="${TOP}" width="${W}" height="18" fill="url(#vqSlab)"/>
  <line x1="0" y1="${TOP}" x2="${W}" y2="${TOP}" stroke="#4a5080" stroke-width="1.5"/>
  <path d="M0,${BOTTOM} L${W},${BOTTOM} L${W},${BOTTOM + 10} Q${W},${BOTTOM + 24} ${W - 14},${BOTTOM + 24} L14,${BOTTOM + 24} Q0,${BOTTOM + 24} 0,${BOTTOM + 10} Z" fill="url(#vqSlab)"/>
  <line x1="0" y1="${BOTTOM}" x2="${W}" y2="${BOTTOM}" stroke="#4a5080" stroke-width="1.5"/>`;

  // The characters are the approved 2D designs (docs/design/team), bundled into lab-art.js as VQArt.
  // Each one is a nested <svg> standing on its slot's floor line; ART_H is its height in scene units.
  const ART_H = 178;
  let artSeq = 0;

  function drawCharacter(name, parent) {
    const A = global.VQArt;
    const ch = A && A.characters[name];
    if (!ch) return;
    const c = A.ctx(`lab${name.replace(/\W/g, '')}${artSeq++}_`, ch.palette);
    const vb = (ch.tileFull || '10 0 280 520').split(/\s+/).map(Number);
    const w = ART_H * (vb[2] / vb[3]);
    const host = svgEl('g', null, parent);
    // The webview's CSP rejects style attributes, so carry them as data-vqs and apply them through the CSSOM.
    host.innerHTML = A.scene(c, ch.draw(c), vb.join(' '), true).replace(/\sstyle="/g, ' data-vqs="'); // constant art from the bundle
    const art = host.firstElementChild;
    art.removeAttribute('role');
    art.removeAttribute('aria-label');
    art.setAttribute('class', 'vq-art');
    art.setAttribute('x', String(-w / 2));
    art.setAttribute('y', String(-ART_H + 6));
    art.setAttribute('width', String(w));
    art.setAttribute('height', String(ART_H));
    art.setAttribute('overflow', 'visible');
    for (const e of art.querySelectorAll('[data-vqs]')) {
      for (const decl of e.getAttribute('data-vqs').split(';')) {
        const k = decl.indexOf(':');
        if (k > 0) e.style.setProperty(decl.slice(0, k).trim(), decl.slice(k + 1).trim());
      }
      e.removeAttribute('data-vqs');
    }
  }

  // ---------- helpers ----------

  function el(tag, cls, text, parent) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    if (parent) parent.appendChild(e);
    return e;
  }

  function svgEl(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    if (attrs) for (const k of Object.keys(attrs)) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  function clip(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    return s.length > n ? s.slice(0, n - 1) + '…' : s;
  }

  function hashColor(name) {
    const palette = ['#f28cb1', '#b5e48c', '#ffb4a2', '#90dbf4', '#cdb4db', '#f6bd60'];
    let h = 0;
    for (const c of name) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return palette[h % palette.length];
  }

  function cleanAction(s) {
    return String(s || '').replace(/^(Dispatched|Finished):\s*/, '').replace(/^⛔ Blocked:\s*/, '');
  }

  // ---------- the lab ----------

  class Lab {
    constructor(root) {
      this.root = root;
      this.seen = new Set();
      this.primed = false;
      this.entries = {};
      root.classList.add('vq-lab');
      root.textContent = '';

      const head = el('div', 'lab-head', null, root);
      this.phaseText = el('span', 'lab-phase', 'Standing by', head);
      this.roundText = el('span', 'lab-round', '', head);
      this.verdict = el('span', 'lab-verdict', '', head);
      this.progress = el('div', 'lab-progress', null, root);
      this.progress.setAttribute('role', 'progressbar');
      this.progress.setAttribute('aria-valuemin', '0');
      this.progress.setAttribute('aria-valuemax', String(PHASES.length));
      this.segs = PHASES.map((p) => { const s = el('span', 'seg', null, this.progress); s.title = PHASE_TEXT[p]; return s; });

      this.svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'The Vision Quest team at work' }, root);
      this.svg.innerHTML = DEFS + BUILDING; // constant markup defined above
      this.stage = svgEl('g', { class: 'stage' }, this.svg);
      this.fx = svgEl('g', { class: 'fx' }, this.svg);
      for (const name of Object.keys(CAST)) this.buildAgent(name);

      this.now = el('ul', 'lab-now', null, root);
      this.now.setAttribute('aria-live', 'polite');
      this.guests = el('div', 'lab-guests', null, root);
    }

    buildAgent(name) {
      const c = CAST[name];
      const g = svgEl('g', { class: `agent agent-${name} is-idle`, transform: `translate(${c.x},${c.y})` }, this.stage);
      const title = svgEl('title', null, g);
      title.textContent = c.label;
      const who = svgEl('g', { class: 'who' }, g);
      drawCharacter(name, who);
      const plate = svgEl('g', { class: 'plate', transform: `translate(0,${c.y === TOP ? 13 : 15})` }, g);
      const label = svgEl('text', { class: 'name', 'text-anchor': 'middle', x: 4 }, plate);
      label.textContent = c.label;
      svgEl('circle', { class: 'lamp', cx: -(c.label.length * 3.6) - 3, cy: -4, r: 3.2 }, plate);
      this.entries[name] = { g, c };
    }

    anchor(name) {
      const e = this.entries[name] || this.entries.jarvis;
      const c = e.c;
      return { x: c.x, y: c.y - 90 };
    }

    update(state, now) {
      now = now || Date.now();
      const m = (state && state.mission) || {};
      const active = m.status === 'active';
      const cur = PHASE_ALIAS[m.phase] || m.phase;
      const idx = PHASES.indexOf(cur);
      this.phaseText.textContent = m.status === 'done' ? 'Mission complete' : active ? PHASE_TEXT[m.phase] || m.phase : 'Standing by';
      this.roundText.textContent = active && m.round ? `Round ${m.round} of 3` : '';
      this.verdict.textContent = m.verdict || '';
      this.verdict.className = 'lab-verdict' + (m.verdict ? (m.verdict === 'GO' ? ' go' : ' nogo') : '');
      this.progress.setAttribute('aria-valuenow', String(Math.max(0, idx + 1)));
      this.progress.setAttribute('aria-valuetext', this.phaseText.textContent);
      this.segs.forEach((s, i) => { s.className = 'seg' + (m.status === 'done' || i < idx ? ' past' : '') + (active && i === idx ? ' current' : ''); });

      const agents = (state && state.agents) || {};
      const feed = (state && state.feed) || [];
      const blocked = {};
      for (const e of feed) if (e.event === 'blocked' && now - Date.parse(e.ts) < 8000) blocked[(e.agent || '').toLowerCase()] = e.summary;

      for (const [name, entry] of Object.entries(this.entries)) {
        const a = agents[name];
        const status = a ? a.status : 'idle';
        this.root.classList.toggle(`lab-${name}-working`, status === 'working');
        entry.g.setAttribute('class', `agent agent-${name} is-${status}` + (blocked[name] ? ' is-blocked' : ''));
      }

      this.renderNow(agents, feed, blocked);
      this.renderGuests(agents);
      if (state) this.playEvents(feed, state, now);
    }

    renderNow(agents, feed, blocked) {
      this.now.textContent = '';
      const rows = [];
      for (const [name, why] of Object.entries(blocked)) {
        const a = agents[name] || { displayName: name, emoji: '⛔' };
        rows.push({ name, a, text: 'Blocked: ' + cleanAction(why).replace(/^.*?guard:\s*/i, ''), tone: 'danger' });
      }
      const working = Object.values(agents).filter((a) => a.status === 'working' && !blocked[a.name]).sort((x, y) => y.lastTs - x.lastTs);
      for (const a of working) rows.push({ name: a.name, a, text: cleanAction(a.lastAction) || a.task || 'On it', tone: '' });
      if (!rows.length) {
        const last = [...feed].reverse().find((e) => e.event === 'agent_stop' || e.event === 'report' || e.event === 'mission');
        if (last) {
          const a = agents[(last.agent || '').toLowerCase()] || { displayName: last.agent, emoji: '•' };
          rows.push({ name: last.agent, a, text: last.summary || 'Done', tone: 'ok' });
        } else {
          rows.push({ name: '', a: { displayName: '', emoji: '' }, text: 'The team is standing by. Start a mission in Claude Code.', tone: 'muted' });
        }
      }
      for (const r of rows.slice(0, 3)) {
        const li = el('li', 'now-row ' + r.tone, null, this.now);
        const dot = el('span', 'now-dot', null, li);
        dot.style.background = (CAST[r.name] || {}).color || hashColor(r.name || 'x');
        if (!r.name) dot.hidden = true;
        if (r.a.displayName) el('strong', 'now-who', `${EMOJI[r.name] || r.a.emoji || ''} ${r.a.displayName}`.trim(), li);
        el('span', 'now-text', clip(r.text, 120), li);
      }
    }

    renderGuests(agents) {
      const extras = Object.values(agents).filter((a) => !CAST[a.name] && a.inRoster);
      this.guests.textContent = '';
      this.guests.hidden = !extras.length;
      for (const a of extras) {
        const chip = el('span', 'guest is-' + a.status, null, this.guests);
        const d = el('span', 'now-dot', null, chip);
        d.style.background = hashColor(a.name);
        el('span', null, `${a.emoji || ''} ${a.displayName}`.trim(), chip);
        chip.title = `${a.role || ''}${a.lastAction ? ': ' + cleanAction(a.lastAction) : ''}`;
      }
    }

    playEvents(feed, state, now) {
      const fresh = [];
      for (const e of feed) {
        const key = e.ts + '|' + e.event + '|' + e.agent + '|' + (e.summary || '');
        if (this.seen.has(key)) continue;
        this.seen.add(key);
        if (this.primed && now - Date.parse(e.ts) < 15000) fresh.push(e);
      }
      this.primed = true;
      if (reduceMotion()) return;
      fresh.forEach((e, i) => setTimeout(() => this.effect(e, state), i * 260));
    }

    effect(e, state) {
      const who = (e.agent || '').toLowerCase();
      if (!this.entries[who]) return;
      const color = CAST[who].color;
      switch (e.event) {
        case 'dispatch': if (who !== 'jarvis') this.fly(this.anchor('jarvis'), this.anchor(who), 'packet', color); break;
        case 'agent_stop': if (who !== 'jarvis') this.fly(this.anchor(who), this.anchor('jarvis'), 'packet', '#5cc28a'); break;
        case 'review': this.fly(this.anchor(who), this.anchor('friday'), 'slip', color); break;
        case 'finding': {
          const f = (state.findings || []).find((x) => x.id === e.id) || {};
          const owner = this.entries[f.owner] ? f.owner : f.category === 'security' ? 'jarvis' : 'vision';
          if (e.status === 'open' || e.status === 'reopened') this.fly(this.anchor('ultron'), this.anchor(owner), 'slip', '#e5383b');
          else if (e.status === 'fixed') this.fly(this.anchor(who), this.anchor('ultron'), 'slip', '#f2c14e');
          else if (e.status === 'verified') this.burst(this.anchor('ultron'), '#5cc28a');
          break;
        }
        case 'blocked': this.burst(this.anchor(who), '#e5383b'); break;
        case 'report': this.burst({ x: W / 2, y: TOP }, e.verdict === 'GO' ? '#5cc28a' : '#e5383b'); break;
        default: break;
      }
    }

    fly(from, to, kind, color) {
      const g = svgEl('g', { class: 'flyer ' + kind }, this.fx);
      if (kind === 'slip') {
        svgEl('rect', { x: -6, y: -8, width: 12, height: 16, rx: 2, fill: '#f4f5fb', stroke: color, 'stroke-width': 2 }, g);
        svgEl('rect', { x: -3.5, y: -4, width: 7, height: 2, fill: color }, g);
        svgEl('rect', { x: -3.5, y: 0, width: 5, height: 2, fill: color, opacity: 0.6 }, g);
      } else {
        svgEl('circle', { r: 8, fill: color, opacity: 0.25 }, g);
        svgEl('circle', { r: 4, fill: color, filter: 'url(#vqGlow)' }, g);
      }
      const lift = from.y === to.y ? 55 : 30;
      const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - lift };
      const dur = 800 + Math.hypot(from.x - to.x, from.y - to.y) * 1.4;
      const t0 = performance.now();
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const s = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        const x = (1 - s) * (1 - s) * from.x + 2 * (1 - s) * s * mid.x + s * s * to.x;
        const y = (1 - s) * (1 - s) * from.y + 2 * (1 - s) * s * mid.y + s * s * to.y;
        g.setAttribute('transform', `translate(${x},${y}) rotate(${(s - 0.5) * (kind === 'slip' ? 40 : 0)})`);
        if (k < 1) requestAnimationFrame(step);
        else { g.remove(); this.burst(to, color, true); }
      };
      requestAnimationFrame(step);
    }

    burst(at, color, small) {
      const g = svgEl('g', { class: 'burst' + (small ? ' small' : ''), transform: `translate(${at.x},${at.y})` }, this.fx);
      svgEl('circle', { r: small ? 5 : 9, fill: 'none', stroke: color, 'stroke-width': 2 }, g);
      setTimeout(() => g.remove(), 700);
    }
  }

  global.VQLab = { mount: (root) => new Lab(root), PHASES };
})(typeof window !== 'undefined' ? window : globalThis);
