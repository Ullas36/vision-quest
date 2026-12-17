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
    jarvis: { x: SLOTS[0], y: TOP, color: '#4ea8de', label: 'Jarvis', dx: 0, dy: -100 },
    vision: { x: SLOTS[1], y: TOP, color: '#9b7bd4', label: 'Vision', dx: 16 },
    loki: { x: SLOTS[2], y: TOP, color: '#3fbf7f', label: 'Loki', dx: -16 },
    edith: { x: SLOTS[3], y: TOP, color: '#56cfe1', label: 'Edith', dx: 0 },
    'dum-e': { x: SLOTS[0], y: BOTTOM, color: '#e9c46a', label: 'Dum-E', dx: -10 },
    friday: { x: SLOTS[1], y: BOTTOM, color: '#f29e4c', label: 'Friday', dx: 0 },
    u: { x: SLOTS[2], y: BOTTOM, color: '#5cc28a', label: 'U', dx: -16 },
    ultron: { x: SLOTS[3], y: BOTTOM, color: '#e5383b', label: 'Ultron', dx: -14 },
  };
  const EMOJI = { jarvis: '🛡️', vision: '💎', loki: '🎭', edith: '👓', 'dum-e': '🤖', friday: '⚡', u: '🦾', ultron: '🔴' };
  const PHASES = ['plan', 'design', 'setup', 'build', 'test', 'review', 'red-team', 'fix', 'verify', 'sign-off'];
  const PHASE_ALIAS = { rebuild: 'fix', regression: 'verify' };
  const PHASE_TEXT = {
    idle: 'Standing by', plan: 'Planning', design: 'Designing', setup: 'Setting up', build: 'Building', test: 'Testing',
    review: 'Reviewing', 'red-team': 'Red team attack', fix: 'Fixing findings', rebuild: 'Rebuilding', regression: 'Regression tests',
    verify: 'Verifying fixes', 'sign-off': 'Security sign-off',
  };
  const reduceMotion = () => global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- art ----------

  const DEFS = `
  <defs>
    <linearGradient id="vqWall" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#171a36"/><stop offset="1" stop-color="#20244a"/></linearGradient>
    <linearGradient id="vqSlab" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3f6a"/><stop offset="1" stop-color="#262a4a"/></linearGradient>
    <radialGradient id="vqOrb" cx="0.4" cy="0.35" r="0.7"><stop offset="0" stop-color="#e6f6ff"/><stop offset="0.35" stop-color="#7cc4f0"/><stop offset="1" stop-color="#1d5f99"/></radialGradient>
    <linearGradient id="vqFridayBeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f29e4c" stop-opacity="0.5"/><stop offset="1" stop-color="#f29e4c" stop-opacity="0"/></linearGradient>
    <linearGradient id="vqLokiBeam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#3fbf7f" stop-opacity="0.45"/><stop offset="1" stop-color="#3fbf7f" stop-opacity="0"/></linearGradient>
    <radialGradient id="vqCage" cx="0.5" cy="0.8" r="0.85"><stop offset="0" stop-color="#e5383b" stop-opacity="0.4"/><stop offset="1" stop-color="#e5383b" stop-opacity="0.04"/></radialGradient>
    <radialGradient id="vqLamp" cx="0.5" cy="0" r="1"><stop offset="0" stop-color="#fff3c4" stop-opacity="0.22"/><stop offset="1" stop-color="#fff3c4" stop-opacity="0"/></radialGradient>
    <pattern id="vqScan" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff" opacity="0.22"/></pattern>
    <clipPath id="vqScrL" clipPathUnits="userSpaceOnUse"><rect x="-53" y="-79" width="28" height="22" rx="2"/></clipPath>
    <clipPath id="vqScrR" clipPathUnits="userSpaceOnUse"><rect x="25" y="-79" width="28" height="22" rx="2"/></clipPath>
    <filter id="vqGlow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="2.5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
  </defs>`;

  function codeLines(x, y, n, seed) {
    let s = '';
    for (let i = 0; i < n; i++) {
      const indent = ((i * 7 + seed) % 3) * 3;
      const len = 8 + ((i * 13 + seed * 5) % 14);
      const col = ['#f29e4c', '#9fb4d8', '#5cc28a', '#d4d8e8'][(i + seed) % 4];
      s += `<rect x="${x + 3 + indent}" y="${y + 3 + i * 4}" width="${len}" height="1.6" rx="0.8" fill="${col}" opacity="0.85"/>`;
    }
    return s;
  }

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

  // Station props, drawn in each agent's local coordinates (origin at the slot's feet line).
  const STATIONS = {
    jarvis: `
      <path d="M-20,0 L-14,-30 L14,-30 L20,0 Z" fill="#2c3360"/>
      <ellipse cx="0" cy="-31" rx="24" ry="5" fill="#3a4378"/>
      <ellipse cx="0" cy="-33" rx="16" ry="3" fill="#4ea8de" opacity="0.6" class="holo-pad"/>
      <path d="M-16,-33 L-30,-100 L30,-100 L16,-33 Z" fill="#4ea8de" opacity="0.07"/>`,
    vision: `
      <rect x="-62" y="-124" width="48" height="64" rx="3" fill="#232850" stroke="#9b7bd4" stroke-opacity="0.6"/>
      <rect x="-56" y="-116" width="16" height="10" rx="1.5" fill="#9b7bd4" class="card c1"/>
      <rect x="-36" y="-116" width="16" height="10" rx="1.5" fill="#f2c14e" class="card c2"/>
      <rect x="-56" y="-100" width="16" height="10" rx="1.5" fill="#5cc28a" class="card c3"/>
      <rect x="-36" y="-100" width="16" height="10" rx="1.5" fill="#56cfe1" class="card c4"/>
      <path d="M-54,-76 L-22,-76" stroke="#6f6aa6" stroke-dasharray="3 3"/>
      <line x1="-56" y1="-60" x2="-60" y2="0" stroke="#3a3f6a" stroke-width="2.5"/>
      <line x1="-20" y1="-60" x2="-16" y2="0" stroke="#3a3f6a" stroke-width="2.5"/>`,
    loki: `
      <ellipse cx="36" cy="-2" rx="14" ry="3" fill="#3fbf7f" opacity="0.5"/>
      <path d="M24,-2 L10,-78 L62,-78 L48,-2 Z" fill="url(#vqLokiBeam)" opacity="0.6"/>
      <rect x="10" y="-124" width="52" height="46" rx="3" fill="#0f2a22" fill-opacity="0.65" stroke="#3fbf7f" stroke-opacity="0.8"/>
      <circle cx="24" cy="-106" r="7" fill="#f2c14e" class="shape s1"/>
      <rect x="35" y="-114" width="18" height="12" rx="2" fill="#9b7bd4" class="shape s2"/>
      <path d="M16,-86 C26,-100 40,-78 56,-94" stroke="#56cfe1" stroke-width="2" fill="none" class="shape s3"/>
      <rect x="14" y="-92" width="14" height="3" rx="1.5" fill="#d4d8e8" opacity="0.6"/>`,
    edith: `
      <path d="M-24,-46 L24,-46 L19,-36 L-19,-36 Z" fill="#2f4a5a"/>
      <rect x="-4" y="-36" width="8" height="36" fill="#2a3c4a"/>
      <rect x="-16" y="-3" width="32" height="3" rx="1.5" fill="#2a3c4a"/>
      <rect x="-13" y="-53" width="26" height="8" rx="1" fill="#e9f6f8" transform="rotate(-8 0 -49)"/>`,
    'dum-e': `
      <rect x="20" y="-24" width="28" height="24" rx="2" fill="#5a4b2e" stroke="#7a6640"/>
      <rect x="25" y="-42" width="20" height="18" rx="2" fill="#6b5934" stroke="#7a6640"/>
      <path d="M20,-12 L48,-12 M34,-24 L34,0" stroke="#7a6640"/>
      <rect x="-56" y="-14" width="18" height="14" rx="2" fill="#3c4060"/>
      <rect x="-53" y="-19" width="12" height="5" rx="1" fill="#e9c46a" opacity="0.7"/>`,
    friday: `
      <rect x="-58" y="-50" width="116" height="6" rx="2" fill="#3a3f66"/>
      <rect x="-52" y="-44" width="5" height="44" fill="#30355a"/><rect x="47" y="-44" width="5" height="44" fill="#30355a"/>
      <rect x="-55" y="-81" width="32" height="26" rx="2" fill="#10132a" stroke="#4a5080"/>
      <rect x="23" y="-81" width="32" height="26" rx="2" fill="#10132a" stroke="#4a5080"/>
      <rect x="-42" y="-55" width="5" height="5" fill="#30355a"/><rect x="37" y="-55" width="5" height="5" fill="#30355a"/>
      <g clip-path="url(#vqScrL)"><g class="code-scroll">${codeLines(-53, -79, 12, 1)}</g></g>
      <g clip-path="url(#vqScrR)"><g class="code-scroll slow">${codeLines(25, -79, 12, 4)}</g></g>`,
    u: `
      <rect x="16" y="-56" width="40" height="56" rx="3" fill="#26304a" stroke="#3e5a52"/>
      <circle cx="26" cy="-46" r="3.2" fill="#5cc28a" class="rig-light l1"/>
      <circle cx="36" cy="-46" r="3.2" fill="#5cc28a" class="rig-light l2"/>
      <circle cx="46" cy="-46" r="3.2" fill="#e5383b" class="rig-light l3"/>
      <path d="M24,-16 A12,12 0 0 1 48,-16" fill="none" stroke="#4d6b62" stroke-width="2.5"/>
      <line x1="36" y1="-16" x2="36" y2="-27" stroke="#5cc28a" stroke-width="2" class="needle"/>`,
    ultron: `
      <rect x="-54" y="-180" width="122" height="180" fill="url(#vqCage)" class="cage-glow"/>
      ${Array.from({ length: 5 }, (_, i) => `<line x1="${-42 + i * 25}" y1="-178" x2="${-42 + i * 25}" y2="0" stroke="#e5383b" stroke-opacity="0.18"/>`).join('')}
      <rect x="-54" y="-180" width="122" height="180" fill="none" stroke="#e5383b" stroke-opacity="0.8" stroke-width="2"/>
      <rect x="-54" y="-184" width="122" height="6" fill="#3a2030"/>
      <rect x="40" y="-104" width="22" height="104" rx="2" fill="#252a44" stroke="#4a5080"/>
      ${Array.from({ length: 6 }, (_, i) => `<rect x="44" y="${-96 + i * 15}" width="14" height="8" rx="1" fill="#1a1e36"/><circle cx="55" cy="${-92 + i * 15}" r="1.3" fill="#5cc28a" class="rack-led"/>`).join('')}
      <path class="crack" d="M46,-84 L52,-74 L47,-66 L55,-56 M50,-40 L45,-32 L51,-22" stroke="#ff6b6b" stroke-width="1.4" fill="none"/>`,
  };

  const CHARACTERS = {
    jarvis: `
      <g class="bob">
        <circle r="30" fill="#4ea8de" opacity="0.12"/>
        <g class="ring r1"><ellipse rx="36" ry="11" fill="none" stroke="#4ea8de" stroke-width="1.5" opacity="0.85"/></g>
        <g class="ring r2"><ellipse rx="11" ry="36" fill="none" stroke="#7cc4f0" stroke-width="1.2" opacity="0.6"/></g>
        <g class="ring r3"><ellipse rx="28" ry="28" fill="none" stroke="#4ea8de" stroke-width="1" stroke-dasharray="4 6" opacity="0.7"/></g>
        <circle r="15" fill="url(#vqOrb)" filter="url(#vqGlow)" class="core"/>
        <path d="M-6,-2 L0,-8 L6,-2 L0,7 Z" fill="#e6f6ff" opacity="0.65"/>
      </g>`,

    vision: `
      <g class="bob">
        <path d="M-17,-84 C-30,-52 -31,-22 -26,0 L22,0 C27,-24 25,-55 16,-84 Z" fill="#3f2d6b"/>
        <rect x="-9" y="-32" width="7" height="32" rx="3" fill="#6d55a8"/>
        <rect x="2" y="-32" width="7" height="32" rx="3" fill="#6d55a8"/>
        <path d="M-16,-82 Q0,-88 16,-82 L13,-32 L-13,-32 Z" fill="#8a6fc9"/>
        <path d="M-10,-80 L0,-60 L10,-80" fill="none" stroke="#c7b6f2" stroke-width="1.4" opacity="0.7"/>
        <path d="M14,-78 L18,-54 L16,-38" stroke="#7d63bb" stroke-width="6" stroke-linecap="round" fill="none"/>
        <g transform="translate(-13,-78)"><g class="v-arm">
          <path d="M0,0 L-14,8 L-26,2" stroke="#8a6fc9" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
        </g></g>
        <ellipse cx="0" cy="-101" rx="12" ry="14" fill="#a68be0"/>
        <path d="M-6,-111 Q-9,-101 -6,-91 M6,-111 Q9,-101 6,-91" stroke="#6d55a8" fill="none" stroke-width="1.2"/>
        <ellipse cx="-4.5" cy="-101" rx="2.3" ry="1.4" fill="#eaf8ff"/>
        <ellipse cx="4.5" cy="-101" rx="2.3" ry="1.4" fill="#eaf8ff"/>
        <path class="gem" d="M0,-118 L4.5,-112 L0,-106 L-4.5,-112 Z" fill="#ffc628" filter="url(#vqGlow)"/>
      </g>`,

    loki: `
      <g class="bob">
        <path class="cape" d="M-12,-82 C-30,-60 -36,-28 -32,-2 L-8,-4 Z" fill="#0f4a33"/>
        <rect x="-9" y="-8" width="7" height="8" rx="2" fill="#1a1a24"/>
        <rect x="2" y="-8" width="7" height="8" rx="2" fill="#1a1a24"/>
        <path d="M-14,-80 Q0,-86 14,-80 L19,-8 Q0,-4 -19,-8 Z" fill="#1f6b4a"/>
        <path d="M0,-84 Q14,-82 14,-80 L19,-8 Q10,-5 0,-5 Z" fill="#185a3d"/>
        <path d="M-3,-78 L-3,-8 M3,-78 L3,-8" stroke="#d4a72c" stroke-width="1.3"/>
        <path d="M-12,-82 L-5,-72 L0,-81 L5,-72 L12,-82" fill="none" stroke="#d4a72c" stroke-width="1.6" stroke-linejoin="round"/>
        <path d="M-13,-78 L-18,-54 L-15,-40" stroke="#1f6b4a" stroke-width="6" stroke-linecap="round" fill="none"/>
        <g transform="translate(12,-76)"><g class="l-arm">
          <path d="M0,0 L12,14 L26,6" stroke="#1f6b4a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <path d="M26,6 L36,-4" stroke="#d4a72c" stroke-width="2" stroke-linecap="round"/>
          <circle cx="37" cy="-5" r="2.4" fill="#8dffb5" class="spark" filter="url(#vqGlow)"/>
        </g></g>
        <ellipse cx="0" cy="-97" rx="11" ry="13" fill="#eadbcc"/>
        <path d="M-11,-98 Q-13,-113 0,-112 Q13,-111 11,-99 Q14,-90 13,-82 L9,-91 Q9,-104 0,-104 Q-8,-103 -9,-95 Z" fill="#14161c"/>
        <path d="M-9,-104 Q0,-108 9,-104" stroke="#d4a72c" stroke-width="1.5" fill="none"/>
        <ellipse cx="-4" cy="-97" rx="1.8" ry="1.3" fill="#1f6b4a"/>
        <ellipse cx="4" cy="-97" rx="1.8" ry="1.3" fill="#1f6b4a"/>
        <path d="M-2,-90 Q2,-88 5,-91" stroke="#7a4b3a" stroke-width="1.1" fill="none"/>
        <g class="twinkles">
          <circle cx="44" cy="-96" r="1.6" fill="#8dffb5" class="tw t1"/>
          <circle cx="58" cy="-84" r="1.2" fill="#f2c14e" class="tw t2"/>
          <circle cx="50" cy="-118" r="1.4" fill="#8dffb5" class="tw t3"/>
        </g>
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
          <path d="M0,0 L-26,-18" stroke="#e9c46a" stroke-width="11" stroke-linecap="round"/>
          <g transform="translate(-28,-20)">
            <rect x="-12" y="-9" width="20" height="16" rx="4" fill="#d9b455" transform="rotate(-30)"/>
            <circle cx="-6" cy="-3" r="5" fill="#1f1d17"/>
            <circle cx="-6" cy="-3" r="2.2" fill="#7fd1ff" class="d-eye"/>
            <g class="claw"><path d="M-12,6 L-20,14 M-6,9 L-10,19" stroke="#8a7440" stroke-width="3" stroke-linecap="round"/></g>
          </g>
        </g></g>
      </g></g>`,

    friday: `
      <ellipse cx="0" cy="-50" rx="13" ry="3.5" fill="#f29e4c" opacity="0.85"/>
      <path d="M-13,-50 L-27,-140 L27,-140 L13,-50 Z" fill="url(#vqFridayBeam)" class="f-beam"/>
      <g class="bob">
        <g opacity="0.9">
          <path d="M-22,-62 Q-22,-82 0,-84 Q22,-82 22,-62 Z" fill="#f29e4c" opacity="0.6"/>
          <rect x="-4.5" y="-92" width="9" height="9" fill="#f7b267" opacity="0.6"/>
          <ellipse cx="0" cy="-101" rx="11" ry="13" fill="#f7b267" opacity="0.78"/>
          <path d="M-11,-99 Q-13,-116 1,-115 Q15,-114 13,-97 Q16,-84 19,-76 L10,-88 Q11,-103 0,-105 Q-8,-103 -9,-94 Z" fill="#e07a2f" opacity="0.85"/>
          <ellipse cx="-4" cy="-100" rx="1.5" ry="1.1" fill="#fff4e6"/>
          <ellipse cx="4" cy="-100" rx="1.5" ry="1.1" fill="#fff4e6"/>
          <rect x="-24" y="-118" width="48" height="58" fill="url(#vqScan)"/>
        </g>
        <polyline class="wave" points="-22,-56 -17,-56 -13,-63 -9,-51 -5,-60 -1,-54 3,-65 7,-52 11,-58 15,-55 22,-56" fill="none" stroke="#ffd29c" stroke-width="1.4"/>
      </g>`,

    u: `
      <rect x="-20" y="-12" width="40" height="12" rx="3" fill="#33433d"/>
      <circle cy="-14" r="9" fill="#5cc28a"/>
      <g transform="translate(0,-14)"><g class="u-arm">
        <rect x="-5" y="-52" width="10" height="52" rx="5" fill="#e6efe9"/>
        <rect x="-5" y="-30" width="10" height="4" fill="#5cc28a"/>
        <circle cy="-52" r="6.5" fill="#5cc28a"/>
        <g transform="translate(0,-52)"><g class="u-fore">
          <path d="M0,0 L30,-6" stroke="#e6efe9" stroke-width="8" stroke-linecap="round"/>
          <circle cx="30" cy="-6" r="5" fill="#5cc28a"/>
          <path d="M33,-3 L40,8" stroke="#cfd8d3" stroke-width="3" stroke-linecap="round"/>
          <circle cx="41" cy="10" r="2.5" fill="#9dffc8" class="probe" filter="url(#vqGlow)"/>
        </g></g>
      </g></g>`,

    edith: `
      <g class="bob">
        <rect x="-38" y="-150" width="76" height="48" rx="5" fill="#56cfe1" opacity="0.1" stroke="#56cfe1" stroke-opacity="0.65"/>
        <rect x="-30" y="-142" width="34" height="3" rx="1" fill="#56cfe1" opacity="0.7"/>
        <rect x="-30" y="-134" width="48" height="3" rx="1" fill="#56cfe1" opacity="0.45"/>
        <rect x="-30" y="-126" width="40" height="3" rx="1" fill="#56cfe1" opacity="0.45"/>
        <rect x="-30" y="-118" width="28" height="3" rx="1" fill="#56cfe1" opacity="0.45"/>
        <path class="tick t1" d="M24,-136 L27,-133 L32,-139" stroke="#5cc28a" stroke-width="1.8" fill="none"/>
        <path class="tick t2" d="M24,-124 L27,-121 L32,-127" stroke="#5cc28a" stroke-width="1.8" fill="none"/>
        <path class="tick t3" d="M24,-114 L32,-114" stroke="#e5383b" stroke-width="1.8" fill="none"/>
        <rect class="scan" x="-38" y="-150" width="76" height="2" fill="#bff3fa"/>
        <g transform="translate(0,-76)">
          <rect x="-26" y="-8" width="22" height="14" rx="5" fill="#56cfe1" fill-opacity="0.35" stroke="#bff3fa" stroke-width="2"/>
          <rect x="4" y="-8" width="22" height="14" rx="5" fill="#56cfe1" fill-opacity="0.35" stroke="#bff3fa" stroke-width="2"/>
          <path d="M-4,-2 Q0,-5 4,-2" stroke="#bff3fa" stroke-width="2" fill="none"/>
          <path d="M-26,-4 L-34,-8 M26,-4 L34,-8" stroke="#bff3fa" stroke-width="2"/>
          <rect x="-22" y="-5" width="5" height="2" rx="1" fill="#fff" opacity="0.8"/>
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
          <path d="M0,0 L14,10 L28,8" stroke="#b9c1cd" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
          <circle cx="30" cy="8" r="3" fill="#ff3b30"/>
          <path class="beam" d="M32,8 L44,14" stroke="#ff3b30" stroke-width="2.5" stroke-dasharray="3 3" filter="url(#vqGlow)"/>
        </g></g>
        <path d="M-13,-126 L13,-126 L15,-110 L6,-100 L-6,-100 L-15,-110 Z" fill="#d3d9e2"/>
        <path d="M-13,-126 L0,-134 L13,-126" fill="#aeb6c4"/>
        <path class="eyes" d="M-10,-116 L-3,-113 L-3,-111 L-10,-112 Z M10,-116 L3,-113 L3,-111 L10,-112 Z" fill="#ff3b30" filter="url(#vqGlow)"/>
        <path d="M-5,-105 L5,-105" stroke="#ff3b30" stroke-width="1.4" opacity="0.8"/>
      </g>`,
  };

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
      const station = svgEl('g', { class: 'station' }, g);
      station.innerHTML = STATIONS[name]; // constant art
      const who = svgEl('g', { class: 'who', transform: `translate(${c.dx || 0},${c.dy || 0})` }, g);
      who.innerHTML = CHARACTERS[name]; // constant art
      const plate = svgEl('g', { class: 'plate', transform: `translate(0,${c.y === TOP ? 13 : 15})` }, g);
      const label = svgEl('text', { class: 'name', 'text-anchor': 'middle', x: 4 }, plate);
      label.textContent = c.label;
      svgEl('circle', { class: 'lamp', cx: -(c.label.length * 3.6) - 3, cy: -4, r: 3.2 }, plate);
      this.entries[name] = { g, c };
    }

    anchor(name) {
      const e = this.entries[name] || this.entries.jarvis;
      const c = e.c;
      return { x: c.x + (c.dx || 0) * 0.5, y: name === 'jarvis' ? c.y - 100 : c.y - 70 };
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
