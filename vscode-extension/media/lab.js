// Vision Quest Lab: an animated 2D workshop where each agent works at its own station.
// Driven by the same state object as the Team panel. All art is inline SVG drawn for this
// project (original designs inspired by each agent's role); all text is set with textContent.
(function (global) {
  'use strict';

  const NS = 'http://www.w3.org/2000/svg';
  const W = 960;
  const H = 560;
  const FLOOR = 470;
  const JARVIS = { x: 480, y: 150 };

  // Station x positions, the height of each character's head (for bubbles), and its colour.
  const CAST = {
    vision: { x: 150, head: 128, color: '#9b7bd4' },
    'dum-e': { x: 268, head: 126, color: '#e9c46a' },
    friday: { x: 405, head: 176, color: '#f29e4c' },
    u: { x: 565, head: 112, color: '#5cc28a' },
    edith: { x: 705, head: 150, color: '#56cfe1' },
    ultron: { x: 848, head: 140, color: '#e5383b' },
    jarvis: { x: JARVIS.x, head: 0, color: '#4ea8de' },
  };
  const PHASES = ['plan', 'setup', 'build', 'test', 'review', 'red-team', 'fix', 'verify', 'sign-off'];
  const PHASE_ALIAS = { rebuild: 'fix', regression: 'verify' };
  const reduceMotion = () => global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- static art ----------

  const DEFS = `
  <defs>
    <linearGradient id="vqWall" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#151832"/><stop offset="1" stop-color="#1f2342"/>
    </linearGradient>
    <linearGradient id="vqFloor" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#2d3150"/><stop offset="1" stop-color="#1a1d33"/>
    </linearGradient>
    <radialGradient id="vqOrb" cx="0.4" cy="0.35" r="0.7">
      <stop offset="0" stop-color="#e6f6ff"/><stop offset="0.35" stop-color="#7cc4f0"/><stop offset="1" stop-color="#1d5f99"/>
    </radialGradient>
    <linearGradient id="vqBeam" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#4ea8de" stop-opacity="0.45"/><stop offset="1" stop-color="#4ea8de" stop-opacity="0"/>
    </linearGradient>
    <linearGradient id="vqFridayBeam" x1="0" y1="1" x2="0" y2="0">
      <stop offset="0" stop-color="#f29e4c" stop-opacity="0.55"/><stop offset="1" stop-color="#f29e4c" stop-opacity="0"/>
    </linearGradient>
    <radialGradient id="vqCage" cx="0.5" cy="0.75" r="0.8">
      <stop offset="0" stop-color="#e5383b" stop-opacity="0.38"/><stop offset="1" stop-color="#e5383b" stop-opacity="0.05"/>
    </radialGradient>
    <pattern id="vqScan" width="4" height="3" patternUnits="userSpaceOnUse">
      <rect width="4" height="1" fill="#fff" opacity="0.22"/>
    </pattern>
    <clipPath id="vqScreenL"><rect x="346" y="356" width="52" height="34" rx="2"/></clipPath>
    <clipPath id="vqScreenR"><rect x="412" y="356" width="52" height="34" rx="2"/></clipPath>
    <filter id="vqGlow" x="-50%" y="-50%" width="200%" height="200%">
      <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
  </defs>`;

  function codeLines(x, y, n, seed) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const indent = ((i * 7 + seed) % 3) * 5;
      const len = 14 + ((i * 13 + seed * 5) % 26);
      const col = ['#f29e4c', '#9fb4d8', '#5cc28a', '#d4d8e8'][(i + seed) % 4];
      s += `<rect x="${x + 4 + indent}" y="${y + 4 + i * 5}" width="${len}" height="2" rx="1" fill="${col}" opacity="0.85"/>`;
    }
    return s;
  }

  const SCENE = `
  <rect width="${W}" height="${FLOOR}" fill="url(#vqWall)"/>
  <g class="wall-panels" stroke="#2a2f55" stroke-width="1">
    ${Array.from({ length: 12 }, (_, i) => `<line x1="${i * 80 + 40}" y1="70" x2="${i * 80 + 40}" y2="${FLOOR}"/>`).join('')}
    <line x1="0" y1="250" x2="${W}" y2="250" opacity="0.6"/>
  </g>
  <rect y="${FLOOR}" width="${W}" height="${H - FLOOR}" fill="url(#vqFloor)"/>
  <line x1="0" y1="${FLOOR}" x2="${W}" y2="${FLOOR}" stroke="#454a72" stroke-width="2"/>
  <g stroke="#2f3456" stroke-width="1">
    ${Array.from({ length: 13 }, (_, i) => `<line x1="${i * 80}" y1="${FLOOR}" x2="${i * 80 - 40 + (i - 6) * 18}" y2="${H}"/>`).join('')}
  </g>

  <!-- Jarvis: ceiling projector -->
  <rect x="462" y="80" width="36" height="9" rx="3" fill="#2c3360"/>
  <rect x="472" y="89" width="16" height="7" rx="2" fill="#3a4378"/>
  <path class="jarvis-beam" d="M472,96 L488,96 L540,${JARVIS.y + 30} L420,${JARVIS.y + 30} Z" fill="url(#vqBeam)"/>

  <!-- Vision: planning board -->
  <g class="station">
    <rect x="34" y="318" width="96" height="78" rx="4" fill="#232850" stroke="#9b7bd4" stroke-opacity="0.6"/>
    <rect x="44" y="330" width="22" height="14" rx="2" fill="#9b7bd4" class="card c1"/>
    <rect x="72" y="330" width="22" height="14" rx="2" fill="#f2c14e" class="card c2"/>
    <rect x="100" y="330" width="22" height="14" rx="2" fill="#5cc28a" class="card c3"/>
    <rect x="44" y="352" width="22" height="14" rx="2" fill="#56cfe1" class="card c4"/>
    <rect x="72" y="352" width="22" height="14" rx="2" fill="#9b7bd4" class="card c5"/>
    <path d="M55,374 L83,374 L111,374" stroke="#6f6aa6" stroke-dasharray="3 3"/>
    <line x1="50" y1="396" x2="44" y2="${FLOOR}" stroke="#3a3f6a" stroke-width="3"/>
    <line x1="114" y1="396" x2="120" y2="${FLOOR}" stroke="#3a3f6a" stroke-width="3"/>
  </g>

  <!-- Dum-E: workbench with crates -->
  <g class="station">
    <rect x="198" y="440" width="34" height="30" rx="2" fill="#5a4b2e" stroke="#7a6640"/>
    <rect x="204" y="418" width="24" height="22" rx="2" fill="#6b5934" stroke="#7a6640"/>
    <path d="M198,455 L232,455 M215,440 L215,470" stroke="#7a6640"/>
    <rect x="300" y="452" width="22" height="18" rx="2" fill="#3c4060"/>
    <rect x="303" y="446" width="16" height="6" rx="1" fill="#e9c46a" opacity="0.7"/>
  </g>

  <!-- Friday: desk with two monitors -->
  <g class="station">
    <rect x="338" y="420" width="134" height="8" rx="2" fill="#3a3f66"/>
    <rect x="346" y="428" width="6" height="42" fill="#30355a"/><rect x="458" y="428" width="6" height="42" fill="#30355a"/>
    <rect x="342" y="352" width="60" height="42" rx="3" fill="#10132a" stroke="#4a5080"/>
    <rect x="408" y="352" width="60" height="42" rx="3" fill="#10132a" stroke="#4a5080"/>
    <rect x="368" y="394" width="8" height="26" fill="#30355a"/><rect x="434" y="394" width="8" height="26" fill="#30355a"/>
    <g clip-path="url(#vqScreenL)"><g class="code-scroll">${codeLines(346, 356, 16, 1)}</g></g>
    <g clip-path="url(#vqScreenR)"><g class="code-scroll slow">${codeLines(412, 356, 16, 4)}</g></g>
    <rect x="372" y="414" width="66" height="5" rx="2" fill="#f29e4c" opacity="0.35" class="keys"/>
  </g>

  <!-- U: test rig -->
  <g class="station">
    <rect x="596" y="404" width="52" height="66" rx="4" fill="#26304a" stroke="#3e5a52"/>
    <circle cx="610" cy="418" r="4" fill="#5cc28a" class="rig-light l1"/>
    <circle cx="622" cy="418" r="4" fill="#5cc28a" class="rig-light l2"/>
    <circle cx="634" cy="418" r="4" fill="#e5383b" class="rig-light l3"/>
    <path d="M606,452 A16,16 0 0 1 638,452" fill="none" stroke="#4d6b62" stroke-width="3"/>
    <line x1="622" y1="452" x2="622" y2="438" stroke="#5cc28a" stroke-width="2" class="needle"/>
  </g>

  <!-- Edith: review lectern -->
  <g class="station">
    <path d="M680,418 L730,418 L724,428 L686,428 Z" fill="#2f4a5a"/>
    <rect x="700" y="428" width="10" height="42" fill="#2a3c4a"/>
    <rect x="686" y="466" width="38" height="4" rx="2" fill="#2a3c4a"/>
    <rect x="690" y="410" width="30" height="9" rx="1" fill="#e9f6f8" transform="rotate(-8 705 414)"/>
  </g>

  <!-- Ultron: red-team cage with a target rack -->
  <g class="station cage">
    <rect x="782" y="250" width="172" height="${FLOOR - 250}" fill="url(#vqCage)" class="cage-glow"/>
    <rect x="782" y="250" width="172" height="${FLOOR - 250}" fill="none" stroke="#e5383b" stroke-opacity="0.75" stroke-width="2"/>
    ${Array.from({ length: 6 }, (_, i) => `<line x1="${796 + i * 28}" y1="252" x2="${796 + i * 28}" y2="${FLOOR}" stroke="#e5383b" stroke-opacity="0.18"/>`).join('')}
    <rect x="782" y="244" width="172" height="8" fill="#3a2030"/>
    <rect x="904" y="352" width="38" height="118" rx="3" fill="#252a44" stroke="#4a5080"/>
    ${Array.from({ length: 6 }, (_, i) => `<rect x="910" y="${362 + i * 17}" width="26" height="10" rx="1" fill="#1a1e36"/><circle cx="931" cy="${367 + i * 17}" r="1.6" fill="#5cc28a" class="rack-led"/>`).join('')}
    <path class="crack" d="M914,380 L922,392 L916,402 L926,414 M930,430 L922,440 L928,452" stroke="#ff6b6b" stroke-width="1.6" fill="none"/>
  </g>`;

  const CHARACTERS = {
    jarvis: `
      <g class="bob">
        <circle r="34" fill="#4ea8de" opacity="0.12"/>
        <g class="ring r1"><ellipse rx="40" ry="12" fill="none" stroke="#4ea8de" stroke-width="1.5" opacity="0.8"/></g>
        <g class="ring r2"><ellipse rx="12" ry="40" fill="none" stroke="#7cc4f0" stroke-width="1.2" opacity="0.6"/></g>
        <g class="ring r3"><ellipse rx="32" ry="32" fill="none" stroke="#4ea8de" stroke-width="1" stroke-dasharray="4 6" opacity="0.7"/></g>
        <circle r="17" fill="url(#vqOrb)" filter="url(#vqGlow)" class="core"/>
        <path d="M-7,-2 L0,-9 L7,-2 L0,8 Z" fill="#e6f6ff" opacity="0.65"/>
      </g>`,

    vision: `
      <g class="bob">
        <path d="M-17,-84 C-30,-52 -31,-22 -26,0 L22,0 C27,-24 25,-55 16,-84 Z" fill="#3f2d6b"/>
        <rect x="-9" y="-32" width="7" height="32" rx="3" fill="#6d55a8"/>
        <rect x="2" y="-32" width="7" height="32" rx="3" fill="#6d55a8"/>
        <path d="M-16,-82 Q0,-88 16,-82 L13,-32 L-13,-32 Z" fill="#8a6fc9"/>
        <path d="M-10,-80 L0,-60 L10,-80" fill="none" stroke="#c7b6f2" stroke-width="1.4" opacity="0.7"/>
        <path d="M0,-60 L0,-34" stroke="#c7b6f2" stroke-width="1.2" opacity="0.5"/>
        <path d="M14,-78 L18,-54 L16,-38" stroke="#7d63bb" stroke-width="6" stroke-linecap="round" fill="none"/>
        <g transform="translate(-13,-78)"><g class="v-arm">
          <path d="M0,0 L-22,9 L-38,4" stroke="#8a6fc9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </g></g>
        <ellipse cx="0" cy="-101" rx="12" ry="14" fill="#a68be0"/>
        <path d="M-6,-111 Q-9,-101 -6,-91 M6,-111 Q9,-101 6,-91" stroke="#6d55a8" fill="none" stroke-width="1.2"/>
        <ellipse cx="-4.5" cy="-101" rx="2.3" ry="1.4" fill="#eaf8ff"/>
        <ellipse cx="4.5" cy="-101" rx="2.3" ry="1.4" fill="#eaf8ff"/>
        <path class="gem" d="M0,-118 L4.5,-112 L0,-106 L-4.5,-112 Z" fill="#ffc628" filter="url(#vqGlow)"/>
      </g>`,

    'dum-e': `
      <rect x="-24" y="-16" width="48" height="14" rx="4" fill="#4a4636"/>
      <circle cx="-14" cy="-2" r="5" fill="#2a2820" stroke="#6b6450"/>
      <circle cx="14" cy="-2" r="5" fill="#2a2820" stroke="#6b6450"/>
      <circle cy="-18" r="10" fill="#c9a94f"/>
      <g transform="translate(0,-18)"><g class="d-arm">
        <rect x="-7" y="-58" width="14" height="58" rx="6" fill="#e9c46a"/>
        <rect x="-7" y="-40" width="14" height="5" fill="#2a2820" opacity="0.35"/>
        <circle cy="-58" r="8" fill="#c9a94f"/>
        <g transform="translate(0,-58)"><g class="d-fore">
          <path d="M0,0 L-30,-22" stroke="#e9c46a" stroke-width="11" stroke-linecap="round"/>
          <g transform="translate(-32,-24)">
            <rect x="-12" y="-9" width="20" height="16" rx="4" fill="#d9b455" transform="rotate(-30)"/>
            <circle cx="-6" cy="-3" r="5" fill="#1f1d17"/>
            <circle cx="-6" cy="-3" r="2.2" fill="#7fd1ff" class="d-eye"/>
            <g class="claw"><path d="M-12,6 L-20,14 M-6,9 L-10,19" stroke="#8a7440" stroke-width="3" stroke-linecap="round"/></g>
          </g>
        </g></g>
      </g></g>`,

    friday: `
      <ellipse cx="0" cy="-50" rx="15" ry="4" fill="#f29e4c" opacity="0.85"/>
      <path d="M-15,-50 L-32,-176 L32,-176 L15,-50 Z" fill="url(#vqFridayBeam)" class="f-beam"/>
      <g class="bob"><g transform="translate(0,-40)">
        <g opacity="0.88">
          <path d="M-24,-64 Q-24,-86 0,-88 Q24,-86 24,-64 Z" fill="#f29e4c" opacity="0.6"/>
          <rect x="-5" y="-96" width="10" height="10" fill="#f7b267" opacity="0.6"/>
          <ellipse cx="0" cy="-106" rx="12" ry="14" fill="#f7b267" opacity="0.75"/>
          <path d="M-12,-104 Q-14,-122 1,-121 Q16,-120 14,-102 Q17,-88 20,-80 L11,-92 Q12,-108 0,-110 Q-9,-108 -10,-98 Z" fill="#e07a2f" opacity="0.85"/>
          <ellipse cx="-4" cy="-105" rx="1.6" ry="1.2" fill="#fff4e6"/>
          <ellipse cx="4.5" cy="-105" rx="1.6" ry="1.2" fill="#fff4e6"/>
          <rect x="-26" y="-124" width="50" height="62" fill="url(#vqScan)"/>
        </g>
        <polyline class="wave" points="-26,-58 -20,-58 -16,-66 -12,-52 -8,-62 -4,-56 0,-68 4,-54 8,-60 12,-57 16,-63 20,-58 26,-58" fill="none" stroke="#ffd29c" stroke-width="1.5"/>
      </g></g>`,

    u: `
      <rect x="-20" y="-12" width="40" height="12" rx="3" fill="#33433d"/>
      <circle cy="-14" r="9" fill="#5cc28a"/>
      <g transform="translate(0,-14)"><g class="u-arm">
        <rect x="-5" y="-52" width="10" height="52" rx="5" fill="#e6efe9"/>
        <rect x="-5" y="-30" width="10" height="4" fill="#5cc28a"/>
        <circle cy="-52" r="6.5" fill="#5cc28a"/>
        <g transform="translate(0,-52)"><g class="u-fore">
          <path d="M0,0 L32,-12" stroke="#e6efe9" stroke-width="8" stroke-linecap="round"/>
          <circle cx="32" cy="-12" r="5" fill="#5cc28a"/>
          <path d="M35,-10 L44,4" stroke="#cfd8d3" stroke-width="3" stroke-linecap="round"/>
          <circle cx="45" cy="6" r="2.5" fill="#9dffc8" class="probe" filter="url(#vqGlow)"/>
        </g></g>
      </g></g>`,

    edith: `
      <g class="bob">
        <rect x="-38" y="-148" width="76" height="48" rx="5" fill="#56cfe1" opacity="0.1" stroke="#56cfe1" stroke-opacity="0.65"/>
        <rect x="-30" y="-140" width="34" height="3" rx="1" fill="#56cfe1" opacity="0.7"/>
        <rect x="-30" y="-132" width="48" height="3" rx="1" fill="#56cfe1" opacity="0.45"/>
        <rect x="-30" y="-124" width="40" height="3" rx="1" fill="#56cfe1" opacity="0.45"/>
        <rect x="-30" y="-116" width="28" height="3" rx="1" fill="#56cfe1" opacity="0.45"/>
        <path class="tick t1" d="M24,-134 L27,-131 L32,-137" stroke="#5cc28a" stroke-width="1.8" fill="none"/>
        <path class="tick t2" d="M24,-122 L27,-119 L32,-125" stroke="#5cc28a" stroke-width="1.8" fill="none"/>
        <path class="tick t3" d="M24,-112 L32,-112" stroke="#e5383b" stroke-width="1.8" fill="none"/>
        <rect class="scan" x="-38" y="-148" width="76" height="2" fill="#bff3fa"/>
        <g transform="translate(0,-74)">
          <rect x="-26" y="-8" width="22" height="14" rx="5" fill="#56cfe1" fill-opacity="0.35" stroke="#bff3fa" stroke-width="2"/>
          <rect x="4" y="-8" width="22" height="14" rx="5" fill="#56cfe1" fill-opacity="0.35" stroke="#bff3fa" stroke-width="2"/>
          <path d="M-4,-2 Q0,-5 4,-2" stroke="#bff3fa" stroke-width="2" fill="none"/>
          <path d="M-26,-4 L-36,-8 M26,-4 L36,-8" stroke="#bff3fa" stroke-width="2"/>
          <rect class="lens-glint" x="-22" y="-5" width="5" height="2" rx="1" fill="#fff" opacity="0.8"/>
        </g>
      </g>`,

    ultron: `
      <g class="bob">
        <path d="M-14,-46 L-18,0 L-8,0 L-4,-46 Z" fill="#8c95a8"/>
        <path d="M14,-46 L18,0 L8,0 L4,-46 Z" fill="#7a8396"/>
        <path d="M-24,-100 L24,-100 L17,-46 L-17,-46 Z" fill="#b9c1cd"/>
        <path d="M0,-100 L24,-100 L17,-46 L0,-46 Z" fill="#9aa3b5"/>
        <path d="M-16,-94 L-8,-60 M16,-94 L8,-60" stroke="#6f7890" stroke-width="1.2"/>
        <circle class="core" cy="-76" r="6" fill="#ff3b30" filter="url(#vqGlow)"/>
        <path d="M-24,-96 L-32,-62 L-28,-44" stroke="#9aa3b5" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        <g transform="translate(22,-94)"><g class="ult-arm">
          <path d="M0,0 L20,10 L40,6" stroke="#b9c1cd" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="42" cy="6" r="3" fill="#ff3b30" class="palm"/>
          <path class="beam" d="M44,6 L66,12" stroke="#ff3b30" stroke-width="2.5" stroke-dasharray="4 4" filter="url(#vqGlow)"/>
        </g></g>
        <path d="M-13,-126 L13,-126 L15,-110 L6,-100 L-6,-100 L-15,-110 Z" fill="#d3d9e2"/>
        <path d="M-13,-126 L0,-134 L13,-126" fill="#aeb6c4"/>
        <path class="eyes" d="M-10,-116 L-3,-113 L-3,-111 L-10,-112 Z M10,-116 L3,-113 L3,-111 L10,-112 Z" fill="#ff3b30" filter="url(#vqGlow)"/>
        <path d="M-5,-105 L5,-105" stroke="#ff3b30" stroke-width="1.4" opacity="0.8"/>
      </g>`,
  };

  function guestArt(color) {
    return `
      <g class="bob">
        <rect x="-12" y="-30" width="24" height="26" rx="8" fill="${color}" opacity="0.9"/>
        <rect x="-8" y="-4" width="5" height="4" fill="#3a3f66"/><rect x="3" y="-4" width="5" height="4" fill="#3a3f66"/>
        <circle cy="-40" r="11" fill="#d8dcef"/>
        <rect x="-7" y="-44" width="14" height="7" rx="3" fill="#1a1e36"/>
        <circle cx="-3" cy="-40.5" r="1.6" fill="${color}"/><circle cx="3" cy="-40.5" r="1.6" fill="${color}"/>
        <line x1="0" y1="-51" x2="0" y2="-58" stroke="#d8dcef" stroke-width="1.5"/><circle cy="-59" r="2" fill="${color}"/>
      </g>`;
  }

  // ---------- helpers ----------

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

  // ---------- the lab ----------

  class Lab {
    constructor(root) {
      this.root = root;
      this.seen = new Set();
      this.primed = false;
      this.agents = {};
      this.guests = {};
      root.classList.add('vq-lab');
      root.textContent = '';
      this.svg = svgEl('svg', { viewBox: `0 0 ${W} ${H}`, role: 'img', 'aria-label': 'The Vision Quest team at work in the lab' }, root);
      this.svg.innerHTML = DEFS + SCENE; // static, constant markup defined above
      this.hud = svgEl('g', { class: 'hud' }, this.svg);
      this.stage = svgEl('g', { class: 'stage' }, this.svg);
      this.fx = svgEl('g', { class: 'fx' }, this.svg);
      this.overlay = svgEl('g', { class: 'overlay' }, this.svg);
      this.buildHud();
      for (const name of Object.keys(CAST)) this.buildAgent(name);
      this.buildOverlay();
    }

    buildHud() {
      svgEl('rect', { x: 0, y: 0, width: W, height: 40, fill: '#10122a' }, this.hud);
      this.goal = svgEl('text', { x: 16, y: 25, class: 'goal' }, this.hud);
      this.round = svgEl('text', { x: W - 16, y: 25, class: 'round', 'text-anchor': 'end' }, this.hud);
      const rail = svgEl('g', { class: 'rail' }, this.hud);
      const x0 = 120, x1 = W - 120, step = (x1 - x0) / (PHASES.length - 1);
      svgEl('line', { x1: x0, y1: 64, x2: x1, y2: 64, class: 'rail-line' }, rail);
      this.phaseNodes = PHASES.map((p, i) => {
        const g = svgEl('g', { class: 'phase', transform: `translate(${x0 + i * step},64)` }, rail);
        svgEl('circle', { r: 5 }, g);
        const t = svgEl('text', { y: -10, 'text-anchor': 'middle' }, g);
        t.textContent = p;
        return g;
      });
    }

    buildAgent(name, guest) {
      const cast = CAST[name];
      const pos = guest || { x: cast.x, y: name === 'jarvis' ? JARVIS.y : FLOOR, head: cast.head };
      const g = svgEl('g', { class: `agent agent-${name} is-idle`, transform: `translate(${pos.x},${pos.y})` }, this.stage);
      const who = svgEl('g', { class: 'who' }, g);
      who.innerHTML = guest ? guestArt(guest.color) : CHARACTERS[name]; // constant art strings
      // name plate
      const plateY = name === 'jarvis' ? 62 : guest ? 16 : 24;
      const plate = svgEl('g', { class: 'plate', transform: `translate(0,${plateY})` }, g);
      svgEl('circle', { class: 'lamp', cx: -4, cy: -4, r: 3.5 }, plate);
      const label = svgEl('text', { x: 4, y: 0, class: 'name' }, plate);
      label.textContent = guest ? guest.displayName : { 'dum-e': 'Dum-E', u: 'U' }[name] || name.charAt(0).toUpperCase() + name.slice(1);
      const lw = label.textContent.length * 6.4;
      plate.setAttribute('transform', `translate(${-lw / 2},${plateY})`);
      // speech bubble
      const bubble = svgEl('g', { class: 'bubble', transform: `translate(0,${name === 'jarvis' ? -56 : -pos.head - 18})` }, g);
      const bg = svgEl('rect', { class: 'bubble-bg', rx: 7, height: 22, y: -16 }, bubble);
      svgEl('path', { class: 'bubble-tail', d: 'M-5,6 L0,12 L5,6 Z' }, bubble);
      const text = svgEl('text', { class: 'bubble-text', 'text-anchor': 'middle', y: -1 }, bubble);
      const entry = { g, bubble, bg, text, pos, guest: !!guest };
      if (guest) this.guests[name] = entry;
      else this.agents[name] = entry;
      return entry;
    }

    buildOverlay() {
      this.standby = svgEl('g', { class: 'standby' }, this.overlay);
      svgEl('rect', { x: 300, y: 230, width: 360, height: 56, rx: 10 }, this.standby);
      const t = svgEl('text', { x: 480, y: 263, 'text-anchor': 'middle' }, this.standby);
      t.textContent = 'Standing by. Start a mission in Claude Code.';
      this.stamp = svgEl('g', { class: 'stamp', transform: 'translate(480,300) rotate(-12)' }, this.overlay);
      this.stampRect = svgEl('rect', { x: -110, y: -40, width: 220, height: 80, rx: 8 }, this.stamp);
      this.stampText = svgEl('text', { 'text-anchor': 'middle', y: 16 }, this.stamp);
    }

    setBubble(entry, msg, tone) {
      const text = clip(msg, entry.guest ? 22 : 30);
      entry.text.textContent = text;
      const w = Math.max(40, text.length * 6.3 + 18);
      entry.bg.setAttribute('width', w);
      entry.bg.setAttribute('x', -w / 2);
      entry.bubble.setAttribute('class', 'bubble' + (text ? ' show' : '') + (tone ? ' ' + tone : ''));
      // keep bubbles inside the scene
      const x = entry.pos.x;
      const shift = x - w / 2 < 6 ? 6 - (x - w / 2) : x + w / 2 > W - 6 ? W - 6 - (x + w / 2) : 0;
      entry.text.setAttribute('x', shift);
      entry.bg.setAttribute('x', -w / 2 + shift);
    }

    anchor(name) {
      if (name === 'jarvis' || name === 'main' || name === 'claude') return { x: JARVIS.x, y: JARVIS.y };
      const a = this.agents[name] || this.guests[name];
      if (!a) return { x: JARVIS.x, y: JARVIS.y };
      return { x: a.pos.x, y: a.pos.y - (a.guest ? 30 : 70) };
    }

    update(state, now) {
      now = now || Date.now();
      this.standby.setAttribute('class', 'standby' + (state && state.mission && state.mission.goal ? '' : ' show'));
      if (!state) return;
      const m = state.mission || {};
      this.goal.textContent = m.goal ? clip('Mission: ' + m.goal, 92) : 'No mission yet';
      this.round.textContent = `Round ${m.round || 0}/3`;
      const cur = PHASE_ALIAS[m.phase] || m.phase;
      const idx = PHASES.indexOf(cur);
      this.phaseNodes.forEach((n, i) => n.setAttribute('class', 'phase' + (i < idx ? ' past' : '') + (i === idx ? ' current' : '')));

      const agents = state.agents || {};
      const recent = this.recentEvents(state.feed || [], now);
      for (const [name, entry] of Object.entries(this.agents)) this.paint(name, entry, agents[name], recent, now);

      // extra team members stand in a row at the front of the floor
      const extras = Object.keys(agents).filter((n) => !CAST[n] && agents[n].inRoster).slice(0, 5);
      extras.forEach((name, i) => {
        let entry = this.guests[name];
        if (!entry) {
          const a = agents[name];
          entry = this.buildAgent(name, { x: 70 + i * 120, y: H - 22, head: 62, color: hashColor(name), displayName: a.displayName || name });
          entry.g.classList.add('guest');
        }
        this.paint(name, entry, agents[name], recent, now);
      });

      // verdict stamp
      const v = m.verdict;
      this.stamp.setAttribute('class', 'stamp' + (v ? ' show ' + (v === 'GO' ? 'go' : 'nogo') : ''));
      if (v) this.stampText.textContent = v;

      this.playEvents(state.feed || [], state, now);
    }

    recentEvents(feed, now) {
      const blocked = {};
      for (const e of feed) {
        if (e.event === 'blocked' && now - Date.parse(e.ts) < 8000) blocked[(e.agent || '').toLowerCase()] = e.summary || 'Blocked';
      }
      return { blocked };
    }

    paint(name, entry, a, recent, now) {
      const status = a ? a.status : 'idle';
      if (!entry.guest) this.root.classList.toggle(`lab-${name}-working`, status === 'working');
      entry.g.setAttribute('class', `agent agent-${name} is-${status}` + (entry.guest ? ' guest' : '') + (recent.blocked[name] ? ' is-blocked' : ''));
      if (recent.blocked[name]) this.setBubble(entry, '⛔ ' + recent.blocked[name].replace(/^.*?:\s*/, ''), 'danger');
      else if (status === 'working') this.setBubble(entry, (a.lastAction && !/^Dispatched/.test(a.lastAction) ? a.lastAction : a.task) || 'On it', '');
      else if (status === 'done' && a.lastTs && now - a.lastTs < 20000) this.setBubble(entry, '✓ ' + (a.lastAction || 'Done').replace(/^Finished:?\s*/, ''), 'ok');
      else this.setBubble(entry, '', '');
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
      const color = (CAST[who] || {}).color || '#d8dcef';
      switch (e.event) {
        case 'dispatch': this.fly(this.anchor('jarvis'), this.anchor(who), 'packet', color); break;
        case 'agent_stop': if (who !== 'jarvis') this.fly(this.anchor(who), this.anchor('jarvis'), 'packet', '#5cc28a'); break;
        case 'review': this.fly(this.anchor('edith'), this.anchor('friday'), 'slip', '#56cfe1'); break;
        case 'finding': {
          const f = (state.findings || []).find((x) => x.id === e.id) || {};
          const owner = f.owner || (f.category === 'security' ? 'jarvis' : 'vision');
          if (e.status === 'open' || e.status === 'reopened') this.fly(this.anchor('ultron'), this.anchor(owner), 'slip', '#e5383b');
          else if (e.status === 'fixed') this.fly(this.anchor(who), this.anchor('ultron'), 'slip', '#f2c14e');
          else if (e.status === 'verified') this.burst(this.anchor('ultron'), '#5cc28a');
          break;
        }
        case 'blocked': this.burst(this.anchor(who === 'claude' ? 'jarvis' : who), '#e5383b'); break;
        case 'report': this.burst({ x: 480, y: 300 }, e.verdict === 'GO' ? '#5cc28a' : '#e5383b'); break;
        default: break;
      }
    }

    fly(from, to, kind, color) {
      const g = svgEl('g', { class: 'flyer ' + kind }, this.fx);
      if (kind === 'slip') {
        svgEl('rect', { x: -7, y: -9, width: 14, height: 18, rx: 2, fill: '#f4f5fb', stroke: color, 'stroke-width': 2 }, g);
        svgEl('rect', { x: -4, y: -5, width: 8, height: 2, fill: color }, g);
        svgEl('rect', { x: -4, y: -1, width: 6, height: 2, fill: color, opacity: 0.6 }, g);
      } else {
        svgEl('circle', { r: 9, fill: color, opacity: 0.25 }, g);
        svgEl('circle', { r: 4.5, fill: color, filter: 'url(#vqGlow)' }, g);
      }
      const mid = { x: (from.x + to.x) / 2, y: Math.min(from.y, to.y) - 70 - Math.abs(from.x - to.x) * 0.08 };
      const dur = 900 + Math.abs(from.x - to.x) * 0.9;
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
      svgEl('circle', { r: small ? 6 : 10, fill: 'none', stroke: color, 'stroke-width': 2 }, g);
      setTimeout(() => g.remove(), 700);
    }
  }

  global.VQLab = { mount: (root) => new Lab(root), PHASES };
})(typeof window !== 'undefined' ? window : globalThis);
