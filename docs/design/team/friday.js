// Friday: lead engineer. A woman built from orange light, faceted like a low-poly scan, typing on a
// holographic keyboard between two floating code screens. Headset, light-strand ponytail, engineer's jacket.
VQArt.characters.friday = {
  name: 'Friday', role: 'Lead Engineer', order: 3,
  bust: '76 22 148 148', tileBust: '100 28 100 132',
  desc: 'An engineer built from orange light, faceted like a 3D scan. She types on a holographic keyboard between two floating code screens, wearing a headset and an engineer\'s jacket, her ponytail made of light strands.',
  bustDesc: 'The faceted face, the headset and mic, the light-strand hair and the jacket collar.',
  notes: ['Faceted surfaces with bright edges set her apart from Jarvis\'s hex panels', 'Both screens scroll code; keys light as she types', 'Her lower legs break up into scan lines'],
  palette: {
    rim: '#ffb35c', glow: '#ffd29c', haze: '#f29e4c', ink: '#4a1e04', black: 'rgba(40,14,2,.65)',
    hi: '#fff6ea', glint: '#ffe0bd', seed: 13, smoke: [0.6, 0.45, 0.3],
    grad: {
      L: [['#fff3e2', 0.92], ['#ffbe7d', 0.8], ['#c25e1a', 0.58], ['#e07a2f', 0.66], ['#ffcf98', 0.88]],
      L2: [['#ffcf98', 0.82], ['#d9752c', 0.62], ['#6a2a06', 0.55]],
      R: [['#f0a060', 0.74], ['#8a3a0c', 0.52], ['#5a2406', 0.55], ['#ffc070', 0.88]],
      R2: [['#c86c28', 0.62], ['#4a1c04', 0.52], ['#ffb35c', 0.78]],
      D: [['#a24a10', 0.6], ['#2a0e02', 0.55]],
      Mech: [['#3a1604', 0.55], ['#6a2a08', 0.6], ['#200a02', 0.5]],
      Chrome: ['#ffffff', '#ffe0bd', '#e07a2f', '#ffc78a', '#fff4e6'],
      ChromeR: ['#ffd2a0', '#c25e1a', '#6a2a06', '#ffb35c'],
      A: [['#fff6ea', 0.95], ['#ffd29c', 0.9], ['#ff9f43', 0.8]],
      A2: [['#ffb35c', 0.85], ['#a24a10', 0.75], ['#4a1c04', 0.7]],
      B: [['#5a2a10', 0.72], ['#2e1206', 0.65], ['#1a0902', 0.62], ['#3e1a08', 0.66], ['#7a3a12', 0.72]],
      B2: [['#3e1a08', 0.7], ['#1a0902', 0.62], ['#a84c12', 0.72]],
      Core: ['#ffffff', '#ffe0bd', '#ff9f43', '#5a2406'],
      Bg: ['#3a2416', '#180e08', '#060302'],
    },
    extraDefs: (p) => `
      <pattern id="${p}lines" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#fff0dc" opacity=".2"/></pattern>
      <linearGradient id="${p}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".8" stop-color="#fff"/><stop offset=".92" stop-color="#fff" stop-opacity=".3"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="${p}legfade" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="520"><rect x="0" y="0" width="300" height="520" fill="url(#${p}fade)"/></mask>
      <clipPath id="${p}scrL"><path d="M18 126 L92 136 L92 222 L18 230 Z"/></clipPath>
      <clipPath id="${p}scrR"><path d="M208 136 L282 126 L282 230 L208 222 Z"/></clipPath>`,
  },
  css: `
    .fr-code { animation: frcode 6s linear infinite; }
    .fr-code.slow { animation-duration: 9s; }
    @keyframes frcode { from { transform: translateY(0); } to { transform: translateY(-96px); } }
    .fr-key { animation: blink 1.1s steps(1) infinite; }
    .fr-hair { transform-origin: 162px 60px; animation: swing2 5s ease-in-out infinite; }
    .fr-tapL { transform-origin: 124px 250px; animation: tap .5s ease-in-out infinite alternate; }
    .fr-tapR { transform-origin: 176px 250px; animation: tap .62s ease-in-out infinite alternate-reverse; }
    @keyframes tap { from { transform: translateY(0); } to { transform: translateY(1.6px); } }
  `,
  draw(c) {
    const { F, S, u, id, path, pair, groove, grooves, circ, finger, mirD } = c;
    const FACET = 'fill="none" stroke="#fff0dc" stroke-width=".6" stroke-linejoin="round" opacity=".55"';
    const facet = (d) => path(d, FACET);
    const facets = (d) => facet(d) + facet(mirD(d));
    const node = (x, y, r = 1.2) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff4e6" class="innerglow"/>`;
    const LIT = [F.L, F.L];

    const code = (x0, y0, n, seed) => {
      let out = '';
      for (let i = 0; i < n; i++) {
        const indent = ((i * 7 + seed) % 4) * 5;
        const w = 12 + ((i * 13 + seed * 5) % 34);
        const col = ['#ffd29c', '#ff9f43', '#fff4e6', '#ffb35c', '#8ad7ff'][(i + seed) % 5];
        out += `<rect x="${x0 + indent}" y="${y0 + i * 8}" width="${w}" height="3" rx="1.5" fill="${col}" opacity=".85"/>`;
        if (i % 3 === 0) out += `<rect x="${x0 + indent + w + 4}" y="${y0 + i * 8}" width="${8 + (i % 5) * 3}" height="3" rx="1.5" fill="#ff9f43" opacity=".6"/>`;
      }
      return out;
    };
    const screens = `
      <g class="bob" style="animation-duration:7s">
        <path d="M18 126 L92 136 L92 222 L18 230 Z" fill="rgba(60,22,4,.55)" stroke="#ffb35c" stroke-width="1.4" filter="url(#${id('glow')})"/>
        <g clip-path="url(#${id('scrL')})"><g class="fr-code">${code(24, 136, 24, 1)}</g></g>
        <path d="M18 126 L92 136" stroke="#fff4e6" stroke-width="1.2"/>
        ${node(22, 131)}${node(28, 132)}${node(34, 133)}
      </g>
      <g class="bob" style="animation-duration:8s;animation-delay:-2s">
        <path d="M208 136 L282 126 L282 230 L208 222 Z" fill="rgba(60,22,4,.55)" stroke="#ffb35c" stroke-width="1.4" filter="url(#${id('glow')})"/>
        <g clip-path="url(#${id('scrR')})"><g class="fr-code slow">${code(214, 138, 24, 3)}</g></g>
        <path d="M208 136 L282 126" stroke="#fff4e6" stroke-width="1.2"/>
        <path d="M222 206 L236 196 L248 202 L262 186 L276 190" fill="none" stroke="#8ad7ff" stroke-width="1.2"/>
      </g>
      <path d="M92 180 C108 190 112 220 120 244 M208 180 C192 190 188 220 180 244" fill="none" stroke="#ffd29c" stroke-width=".8" stroke-dasharray="2 4" class="flow" opacity=".6"/>`;

    const floor = `
      <ellipse cx="150" cy="500" rx="70" ry="9" fill="#ff9f43" opacity=".14" filter="url(#${id('soft')})"/>
      <ellipse cx="150" cy="498" rx="56" ry="7" fill="none" stroke="#ffb35c" stroke-width="1.2" class="innerglow"/>
      <ellipse cx="150" cy="498" rx="40" ry="5" fill="none" stroke="#ffd29c" stroke-width=".8" stroke-dasharray="4 3" class="innerglow"/>`;

    const hairBack = `
      <g class="fr-hair">
        ${path('M158 40 C190 40 196 70 190 104 C186 132 196 160 206 186 C190 176 176 150 172 120 C170 96 172 70 158 54 Z', F.A2)}
        ${[0, 1, 2, 3].map((i) => path(`M${166 + i * 4} ${52 + i * 3} C${186 + i * 2} ${80 + i * 4} ${180 + i * 3} ${130 + i * 6} ${196 + i * 3} ${172 + i * 3}`, 'fill="none" stroke="#ffe0bd" stroke-width=".7" opacity=".6"')).join('')}
      </g>`;

    const legs = `<g mask="url(#${id('legfade')})">
      ${pair('M122 286 L151 292 L147 380 L126 376 Z', F.B, F.B2)}
      ${pair('M126 292 L146 296 L143 356 L128 352 Z', F.L, F.R)}${facets('M126 292 L143 320 L124 352 M143 320 L146 296')}
      ${pair('M127 294 L125 350', S.HI, S.RIM)}
      ${pair('M124 374 L147 379 L145 396 L135 404 L124 394 Z', F.L2, F.R2)}${facets('M124 374 L135 404 M147 379 L135 404')}
      ${pair('M126 394 L146 400 L140 470 L130 466 Z', F.B, F.B2)}
      ${pair('M128 400 L142 404 L138 456 L131 452 Z', F.L, F.R)}${facets('M128 400 L138 430 L131 452 M138 430 L142 404')}
      ${pair('M126 462 L142 466 L142 486 L126 492 L116 490 Z', F.A2)}${grooves('M124 478 L140 480')}
    </g>
    ${[0, 1, 2, 3, 4].map((i) => `<rect x="${108 + i * 3}" y="${444 + i * 9}" width="${84 - i * 6}" height="1.4" fill="#ffd29c" opacity="${.5 - i * .08}" class="innerglow"/>`).join('')}`;

    const torso = `
      ${path('M116 134 L184 134 L196 164 L186 200 L176 236 L180 272 L150 284 L120 272 L124 236 L114 200 L104 164 Z', F.K)}
      <!-- fitted top under the jacket -->
      ${pair('M150 140 L134 140 L126 168 L128 200 L134 236 L130 270 L150 278 Z', F.L, F.R)}
      ${facets('M150 140 L134 168 L150 196 M134 168 L128 200 L150 196 L134 236 L150 260 M134 236 L130 270')}
      ${path('M150 140 L150 278', 'stroke="#fff0dc" stroke-width=".6" opacity=".5"')}
      <!-- jacket panels and lapels -->
      ${pair('M118 136 L136 140 L128 176 L132 214 L126 238 L120 236 L114 200 L106 164 Z', F.B, F.B2)}
      ${pair('M136 140 L146 156 L138 192 L128 176 Z', F.A2)}
      ${pair('M136 140 L146 156 L138 192', S.HI, S.RIM)}
      ${pair('M116 180 L128 182 M114 196 L128 198', S.GROOVE)}
      ${pair('M108 166 L118 138', S.HI, S.RIM)}
      <!-- arc emblem on the chest -->
      <g filter="url(#${id('glow')})" class="innerglow"><circle cx="150" cy="176" r="7" fill="${u('Core')}" stroke="#fff" stroke-width=".8"/></g>
      <circle cx="150" cy="176" r="3" fill="none" stroke="#5a2406" stroke-width="1"/>
      <!-- belt with tools -->
      ${path('M124 262 L176 262 L180 276 L150 282 L120 276 Z', F.A2)}${grooves('M126 269 L148 270')}
      ${path('M144 266 L156 266 L156 278 L144 278 Z', F.A)}
      ${pair('M118 272 L130 276 L128 296 L116 292 Z', F.B, F.B2)}${pair('M120 278 L127 280', S.GLOW)}
      ${node(122, 288)}${node(178, 288)}`;

    const neckHead = `
      ${path('M142 100 L158 100 L161 132 L139 132 Z', F.L2)}${facets('M142 100 L150 116 L139 132')}
      ${pair('M140 124 L120 132 L112 142 L132 142 L144 134 Z', F.L, F.R)}
      <!-- jacket collar -->
      ${pair('M116 136 L126 118 L140 126 L136 142 Z', F.B, F.B2)}${pair('M118 134 L127 120', S.HI, S.RIM)}
      <g class="head" style="transform-origin:150px 104px">
        ${path('M150 40 C165 40 172 52 172 66 C172 80 168 92 162 100 C158 105 154 108 150 108 C146 108 142 105 138 100 C132 92 128 80 128 66 C128 52 135 40 150 40 Z', F.L)}
        ${path('M150 40 C165 40 172 52 172 66 C172 80 168 92 162 100 C158 105 154 108 150 108 Z', F.R)}
        ${facets('M150 40 L138 56 L150 66 L129 70 M138 56 L129 70 L138 88 L150 84 L141 100 M138 88 L141 100')}
        <!-- hair: side-swept fringe -->
        ${path('M128 66 C124 44 138 32 154 34 C168 35 176 46 174 62 C168 50 158 46 146 48 C138 52 132 58 128 66 Z', F.A2)}
        ${path('M146 48 C140 54 134 60 130 70 C130 58 136 50 146 48 Z', F.A)}
        ${[0, 1, 2].map((i) => path(`M${132 + i * 10} ${40 + i} C${140 + i * 8} ${44 + i} ${150 + i * 6} ${46 + i} ${162 + i * 4} ${44 + i * 2}`, 'fill="none" stroke="#ffe0bd" stroke-width=".6" opacity=".7"')).join('')}
        <!-- eyes, brows, nose, lips -->
        ${pair('M135 66 Q140 63.5 146 65.5', 'fill="none" stroke="#5a2406" stroke-width="1.3" stroke-linecap="round"')}
        ${pair('M136 71 Q140.5 68 145 70.6 Q140.5 73 136 71 Z', 'fill="#5a2406"')}
        <g class="eyeglow">${pair('M137.5 70.8 Q140.5 69.2 143.5 70.6 Q140.5 72 137.5 70.8 Z', 'fill="#fff6ea"')}</g>
        ${path('M150 72 L148.5 84 Q150 86 151.5 84', 'fill="none" stroke="#7a3410" stroke-width=".9"')}
        ${path('M144 93 Q150 91.5 156 93 Q150 97 144 93 Z', 'fill="#c25e1a"')}${path('M144 93 Q150 94.4 156 93', 'fill="none" stroke="#5a2406" stroke-width=".7"')}
        ${path('M132 52 C138 44 144 41 150 41', S.HI)}${path('M170 58 C173 72 170 88 162 99', S.RIM)}
        <!-- headset -->
        ${path('M128 62 C126 44 138 34 150 34 C162 34 174 44 172 62', 'fill="none" stroke="#a24a10" stroke-width="2.4"')}
        <rect x="123" y="62" width="9" height="16" rx="3.5" ${F.A2}/><rect x="168" y="62" width="9" height="16" rx="3.5" ${F.A2}/>
        <circle cx="127.5" cy="70" r="2" fill="#fff4e6" class="blink"/>
        ${path('M127 76 C128 88 134 94 142 95', 'fill="none" stroke="#a24a10" stroke-width="1.6"')}
        <circle cx="143" cy="95" r="2" fill="#ffd29c"/>
      </g>`;

    // arms reach forward to the keyboard
    const arms = `
      ${pair('M112 140 C104 142 100 150 102 160 L116 162 Z', F.B, F.B2)}
      ${pair('M104 152 L118 156 L112 214 L98 212 Z', F.B, F.B2)}${pair('M106 154 L100 210', S.HI, S.RIM)}
      ${pair('M108 172 L116 174 M106 190 L114 192', S.GROOVE)}
      ${pair('M98 210 C96 220 104 226 112 222 C116 216 112 208 104 208 Z', F.L2, F.R2)}
      ${pair('M100 216 L112 214 L128 246 L118 252 Z', F.L, F.R)}${facets('M100 216 L120 232 L118 252')}
      ${pair('M115 238 L126 232 L130 240 L119 246 Z', F.A2)}`;
    const handsKeys = `
      <path d="M86 258 L214 258 L226 280 L74 280 Z" fill="rgba(255,159,67,.14)" stroke="#ffb35c" stroke-width="1.2" filter="url(#${id('glow')})"/>
      ${Array.from({ length: 3 }, (_, r) => Array.from({ length: 12 }, (_, k) => {
        const x = 90 - r * 4 + k * (10 + r * .7), y = 261 + r * 6;
        return `<rect x="${x.toFixed(1)}" y="${y}" width="${(8 + r * .6).toFixed(1)}" height="4" rx="1" fill="#ffd29c" opacity=".35" ${((k * 5 + r * 3) % 7 === 0) ? 'class="fr-key" style="animation-delay:-' + ((k + r) * .23).toFixed(2) + 's"' : ''}/>`;
      }).join('')).join('')}
      <g class="fr-tapL">${path('M116 244 L132 248 L132 260 L118 258 Z', F.L)}
        ${finger(120, 258, 100, [4.5, 4, 3.5], 3.4, 6, true, 'round', LIT)}${finger(124, 259, 92, [5, 4, 3.5], 3.4, 8, true, 'round', LIT)}${finger(128, 259, 86, [5, 4, 3.5], 3.4, 8, true, 'round', LIT)}${finger(131.5, 258, 80, [4, 3.5, 3], 3, 8, true, 'round', LIT)}</g>
      <g class="fr-tapR">${path(mirD('M116 244 L132 248 L132 260 L118 258 Z'), F.R)}
        ${finger(180, 258, 80, [4.5, 4, 3.5], 3.4, -6, false, 'round', [F.R, F.R])}${finger(176, 259, 88, [5, 4, 3.5], 3.4, -8, false, 'round', [F.R, F.R])}${finger(172, 259, 94, [5, 4, 3.5], 3.4, -8, false, 'round', [F.R, F.R])}${finger(168.5, 258, 100, [4, 3.5, 3], 3, -8, false, 'round', [F.R, F.R])}</g>`;

    const body = `${legs}${hairBack}${torso}${arms}${neckHead}`;
    return `
      ${floor}
      <g class="fig" style="transform-origin:150px 498px">
        ${body}
        <mask id="${id('scanmask')}" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="520"><g>${body}</g></mask>
        <rect x="60" y="20" width="180" height="480" fill="url(#${id('lines')})" mask="url(#${id('scanmask')})"/>
        ${handsKeys}
      </g>
      ${screens}`;
  },
};
