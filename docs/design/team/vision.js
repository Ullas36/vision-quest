// Vision: research and architecture. A synthetic man hovering above the floor: crimson-violet skin cut with
// engraved lines, a woven violet suit, a gold high-collared cape, and a gem in his brow that lights his raised hand.
VQArt.characters.vision = {
  name: 'Vision', role: 'Research & Architecture', order: 2,
  bust: '74 20 152 152', tileBust: '100 26 100 132',
  desc: 'A synthetic man hovering just off the floor. Engraved lines run across his face and body, his suit is a fine woven mesh, and a high-collared gold cape falls behind him. The gem in his brow lights the hand he raises.',
  bustDesc: 'The engraved face, the brow gem, the standing collar and the woven chest panels.',
  notes: ['Skin is crimson-violet with engraved channels; the suit is a woven mesh', 'He hovers: no shadow contact, a faint gold ring below him', 'The gem pulses and the light in his raised hand breathes; the cape stirs'],
  palette: {
    rim: '#ffd36b', glow: '#ffe17a', haze: '#9b7bd4', ink: '#1a0a1e', black: '#120a1a',
    hi: '#ffe9f3', glint: '#f6c9dd', seed: 21, smoke: [0.5, 0.42, 0.65],
    grad: {
      L: ['#ffc7da', '#d4668f', '#7c2450', '#922f5f', '#e48aae'],
      L2: ['#e690b2', '#93305e', '#4a1232'],
      R: ['#c06a8e', '#5c1838', '#3c1230', '#e8b04a'],
      R2: ['#8a3a60', '#34102a', '#b8862e'],
      D: ['#5a2048', '#1e0a1c'],
      Mech: ['#2a1640', '#3a2058', '#140a22'],
      Chrome: ['#fff8d8', '#ffd36b', '#9c6a12', '#f2c14e', '#fff2b0'],
      ChromeR: ['#f2c14e', '#8a5a10', '#4a300a', '#ffd36b'],
      A: ['#fff2b0', '#ffd36b', '#c8901f', '#7a5210', '#e8b84a'],
      A2: ['#e8b84a', '#9c6a12', '#4a300a'],
      B: ['#a68cf0', '#5e43ad', '#2c1d5a', '#3b2876', '#8466cc'],
      B2: ['#6c54bc', '#2c1d5a', '#150d2e'],
      Core: ['#ffffff', '#fff3a0', '#ffd23f', '#8a5a00'],
      Bg: ['#2b2149', '#120e24', '#05040b'],
    },
    extraDefs: (p) => `
      <pattern id="${p}mesh" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <path d="M0 0 L5 0 M0 0 L0 5" stroke="#d9c8ff" stroke-width=".4" opacity=".35"/>
      </pattern>
      <linearGradient id="${p}cape" x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stop-color="#7a5210"/><stop offset=".18" stop-color="#e8b84a"/><stop offset=".34" stop-color="#9c6a12"/>
        <stop offset=".5" stop-color="#f2c14e"/><stop offset=".66" stop-color="#8a5a10"/><stop offset=".82" stop-color="#d9a63a"/><stop offset="1" stop-color="#5a3a08"/>
      </linearGradient>
      <linearGradient id="${p}capeIn" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a2408"/><stop offset="1" stop-color="#1a1004"/></linearGradient>
      <radialGradient id="${p}orb" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#fff" stop-opacity="1"/><stop offset=".3" stop-color="#ffe17a" stop-opacity=".9"/><stop offset="1" stop-color="#ffb020" stop-opacity="0"/></radialGradient>`,
  },
  css: `
    .vs-cape { transform-origin: 150px 140px; animation: flutter 7s ease-in-out infinite; }
    .vs-orb { transform-box: fill-box; transform-origin: center; animation: orb 3s ease-in-out infinite; }
    @keyframes orb { 0%,100% { transform: scale(.85); opacity: .75; } 50% { transform: scale(1.1); opacity: 1; } }
  `,
  draw(c) {
    const { F, S, u, id, path, pair, groove, grooves, circ, finger, mirD } = c;
    const mesh = (d) => path(d, `fill="url(#${id('mesh')})"`);
    const meshPair = (d) => mesh(d) + mesh(mirD(d));
    const ENG = 'fill="none" stroke="#2a0a1c" stroke-width=".9" stroke-linecap="round" opacity=".85"';
    const ENGHI = 'fill="none" stroke="#ffd0e2" stroke-width=".5" stroke-linecap="round" opacity=".45"';
    const eng = (d) => path(d, ENG) + path(c.shift(d, 0.6, 0.6), ENGHI);
    const engs = (d) => eng(d) + eng(mirD(d));
    const SKIN = [F.L, F.L];
    const SKINR = [F.R, F.R];

    const cape = `
      <g class="vs-cape">
        <path d="M104 142 C84 200 52 300 34 496 C70 508 110 498 150 504 C190 498 230 508 266 496 C248 300 216 200 196 142 Z" fill="url(#${id('capeIn')})" stroke="#1a1004" stroke-width="1.2"/>
        <path d="M104 142 C84 200 54 300 38 492 C58 498 78 494 92 488 C96 380 104 260 118 150 Z" fill="url(#${id('cape')})" stroke="#2a1a04" stroke-width="1"/>
        <path d="M196 142 C216 200 246 300 262 492 C242 498 222 494 208 488 C204 380 196 260 182 150 Z" fill="url(#${id('cape')})" stroke="#2a1a04" stroke-width="1"/>
        ${[[96, 160, 60, 480], [108, 170, 80, 486], [84, 200, 48, 470]].map(([x1, y1, x2, y2]) => path(`M${x1} ${y1} C${x1 - 8} ${y1 + 120} ${x2 + 6} ${y2 - 160} ${x2} ${y2}`, 'fill="none" stroke="#5a3a08" stroke-width="1.6" opacity=".7"') + path(`M${300 - x1} ${y1} C${300 - x1 + 8} ${y1 + 120} ${300 - x2 - 6} ${y2 - 160} ${300 - x2} ${y2}`, 'fill="none" stroke="#3a2404" stroke-width="1.6" opacity=".8"')).join('')}
        ${path('M100 150 C80 230 58 330 42 488', 'fill="none" stroke="#fff2b0" stroke-width="1.2" opacity=".7"')}
        ${path('M200 150 C220 230 242 330 258 488', S.RIM)}
      </g>
      <!-- standing collar -->
      ${path('M118 142 C114 120 120 104 132 98 L168 98 C180 104 186 120 182 142 Z', `fill="url(#${id('capeIn')})"`)}
      ${path('M104 146 C96 118 104 92 126 84 C138 80 162 80 174 84 C196 92 204 118 196 146 L182 142 C186 120 180 104 168 98 L132 98 C120 104 114 120 118 142 Z', `fill="url(#${id('cape')})" stroke="#2a1a04" stroke-width="1"`)}
      ${path('M126 88 C138 85 162 85 174 88', 'fill="none" stroke="#5a3a08" stroke-width="1"')}
      ${path('M106 142 C99 120 106 96 126 87', S.HI)}${path('M194 142 C201 120 194 96 174 87', S.RIM)}`;

    const hover = `
      <ellipse cx="150" cy="506" rx="54" ry="6" fill="#ffd36b" opacity=".12" filter="url(#${id('soft')})"/>
      <ellipse cx="150" cy="504" rx="40" ry="4" fill="none" stroke="#ffe17a" stroke-width="1" opacity=".55" class="innerglow"/>`;

    const legs = `
      ${pair('M120 286 L151 292 L146 384 L114 378 Z', F.B, F.B2)}
      ${meshPair('M120 286 L151 292 L146 384 L114 378 Z')}
      ${pair('M124 292 C134 300 140 330 138 372', F.L2 ? 'fill="none" stroke="#1a0a1e" stroke-width="1"' : '')}
      ${pair('M126 294 L146 298 L143 352 L124 348 Z', F.L, F.R)}
      ${engs('M130 300 C136 316 138 332 136 346')}${engs('M128 318 L142 322')}
      ${pair('M125 296 L123 344', S.HI, S.RIM)}
      <!-- knees -->
      ${pair('M115 376 L146 382 L143 400 L131 408 L113 398 Z', F.L2, F.R2)}${engs('M118 386 L140 390')}
      <!-- shins: suit with skin shin plates -->
      ${pair('M114 398 L146 404 L136 466 L112 462 Z', F.B, F.B2)}${meshPair('M114 398 L146 404 L136 466 L112 462 Z')}
      ${pair('M122 404 L141 408 L133 456 L119 453 Z', F.L, F.R)}${engs('M128 410 L126 450')}
      ${pair('M122 406 L119 450', S.HI, S.RIM)}
      <!-- pointed feet (hovering) -->
      ${pair('M112 460 L136 464 L134 480 L126 498 L118 498 L112 480 Z', F.B, F.B2)}
      ${pair('M117 466 L132 468 L130 482 L125 494', ENG)}
      ${pair('M113 462 L135 466', 'fill="none" stroke="#ffd36b" stroke-width="1.6"')}`;

    const torso = `
      ${path('M112 138 L188 138 L202 168 L192 208 L180 240 L176 272 L150 282 L124 272 L120 240 L108 208 L98 168 Z', F.B)}
      ${meshPair('M112 138 L150 138 L150 282 L124 272 L120 240 L108 208 L98 168 Z')}
      <!-- skin chest and abdomen panel -->
      ${pair('M150 146 L126 142 L110 156 L108 182 L124 198 L150 202 Z', F.L, F.R)}
      ${pair('M150 206 L128 202 L124 226 L128 254 L136 270 L150 276 Z', F.L2, F.R2)}
      ${engs('M150 148 C140 150 128 156 118 168')}${engs('M116 176 C126 190 138 196 148 198')}
      ${engs('M130 212 L146 214')}${engs('M129 230 L146 232')}${engs('M131 248 L146 250')}
      ${engs('M120 158 C116 170 118 182 126 190')}
      ${pair('M126 143 L110 157', S.HI, S.RIM)}${pair('M128 204 L125 250', S.GLINT)}
      ${path('M150 146 L150 276', ENG)}
      <!-- gold edging -->
      ${pair('M150 202 L124 198 L108 182', 'fill="none" stroke="#e8b84a" stroke-width="1.4"')}
      <!-- belt -->
      ${path('M122 266 L178 266 L182 280 L150 286 L118 280 Z', F.A)}${grooves('M124 273 L148 274')}
      ${path('M142 270 L158 270 L156 284 L150 288 L144 284 Z', F.A2)}
      ${pair('M110 276 L132 284 L130 300 L108 294 Z', F.B, F.B2)}`;

    const shoulders = `
      ${pair('M98 168 C92 150 100 136 118 132 C128 130 138 132 144 136 L130 146 C116 146 106 154 102 170 Z', F.L, F.R)}
      ${engs('M104 158 C110 146 122 140 136 138')}
      ${pair('M100 150 C106 140 118 134 132 133', S.HI, S.RIM)}`;

    const neckHead = `
      ${path('M137 100 L163 100 L168 136 L132 136 Z', F.L2)}
      ${path('M150 100 L163 100 L168 136 L150 136 Z', F.R2)}
      ${pair('M140 108 C139 120 137 128 132 136', ENG)}${path('M150 112 L150 134', ENG)}
      ${pair('M136 126 L114 134 L104 144 L128 146 L142 138 Z', F.L, F.R)}${engs('M114 138 L134 138')}
      <g class="head" style="transform-origin:150px 108px">
        ${path('M150 34 C167 34 177 47 177 65 C177 80 173 91 166 99 C160 106 155 110 150 110 C145 110 140 106 134 99 C127 91 123 80 123 65 C123 47 133 34 150 34 Z', F.L)}
        ${path('M150 34 C167 34 177 47 177 65 C177 80 173 91 166 99 C160 106 155 110 150 110 L150 34 Z', F.R)}
        <!-- engraved head lines -->
        ${engs('M146 44 C138 48 132 56 130 66')}${engs('M141 40 C132 44 126 52 124 62')}
        ${engs('M146 58 C142 62 140 66 141 70')}${engs('M131 76 C133 86 138 94 144 100')}
        ${engs('M127 70 C127 82 131 92 138 100')}${engs('M137 82 L143 86')}
        ${eng('M150 60 L150 66')}
        <!-- brow, eyes -->
        ${pair('M131 66 Q139 61 147 65', 'fill="none" stroke="#2a0a1c" stroke-width="1.8" stroke-linecap="round"')}
        ${pair('M133 71 Q139 67.5 145.5 70.5 Q139 73.5 133 71 Z', 'fill="#1a0714"')}
        <g class="eyeglow">${pair('M134.5 71 Q139 69 144 70.6 Q139 72.2 134.5 71 Z', 'fill="#e8f6ff"')}</g>
        <!-- nose, lips, chin -->
        ${path('M150 68 L147 84 Q150 86.5 153 84', 'fill="none" stroke="#2a0a1c" stroke-width="1"')}
        ${path('M147.6 84 L146.5 85.5 M152.4 84 L153.5 85.5', ENG)}
        ${path('M142 94 Q150 92.5 158 94 Q150 98.5 142 94 Z', 'fill="#5a1838"')}${path('M142 94 Q150 95.5 158 94', 'fill="none" stroke="#1a0714" stroke-width=".8"')}
        ${path('M146 102 Q150 104 154 102', ENG)}
        ${pair('M124 66 C122 72 123 78 126 80', 'fill="none" stroke="#2a0a1c" stroke-width="1"')}
        ${path('M128 46 C134 38 142 35 150 35', S.HI)}${path('M174 56 C178 70 176 86 167 98', S.RIM)}
        <!-- brow gem -->
        <g filter="url(#${id('glow')})" class="innerglow">
          <path d="M150 44 L156.5 52 L150 60 L143.5 52 Z" fill="${u('Core')}" stroke="#fff3b8" stroke-width=".8"/>
        </g>
        <path d="M150 44 L150 60 M143.5 52 L156.5 52" stroke="#c8901f" stroke-width=".6" opacity=".8"/>
        ${pair('M140 50 L143 52 L140 54', 'fill="none" stroke="#ffd36b" stroke-width="1.1"')}
      </g>`;

    // left arm raised to the side, palm out, holding light; right arm hangs
    const armL = `
      ${path('M102 152 L118 160 L94 222 L76 214 Z', F.L)}${path('M104 154 L80 214', S.HI)}
      ${eng('M108 168 L90 210')}${eng('M98 166 C94 180 90 192 86 204')}
      ${path('M78 210 C70 214 68 226 78 230 C88 232 96 224 94 216 Z', F.L2)}
      ${path('M78 214 L92 220 L72 168 L60 170 Z', F.B)}${mesh('M78 214 L92 220 L72 168 L60 170 Z')}
      ${path('M76 206 L90 212 L74 176 L64 178 Z', F.L)}${eng('M76 200 L70 182')}
      ${path('M61 172 L74 168 L72 160 L58 164 Z', F.A)}
      <!-- open palm -->
      ${path('M56 166 L74 160 L72 142 L56 146 Z', F.L)}
      ${finger(57, 146, -104, [7, 6, 5], 4.6, -4, true, 'round', SKIN)}${finger(62, 144, -94, [8, 6.5, 5], 4.6, -2, true, 'round', SKIN)}
      ${finger(67, 143, -84, [7.5, 6, 5], 4.6, 2, true, 'round', SKIN)}${finger(72, 145, -72, [6.5, 5, 4], 4.2, 6, true, 'round', SKIN)}
      ${finger(56, 160, -160, [6, 5, 4], 4.6, 14, true, 'round', SKIN)}
      <circle class="vs-orb" cx="64" cy="118" r="16" fill="url(#${id('orb')})"/>
      <circle cx="64" cy="118" r="4" fill="#fff" filter="url(#${id('glow')})"/>
      ${[[52, 104], [78, 108], [70, 96]].map(([x, y], i) => `<circle class="spark" cx="${x}" cy="${y}" r="1.1" fill="#ffe17a" style="animation-delay:${-i * .7}s"/>`).join('')}
      <path d="M150 52 C120 60 90 80 66 112" fill="none" stroke="#ffe17a" stroke-width=".8" stroke-dasharray="2 5" opacity=".55" class="flow"/>`;

    const armR = `
      ${path('M198 152 L184 160 L206 226 L224 218 Z', F.R)}${path('M219 216 L198 156', S.RIM)}
      ${eng('M192 168 L210 212')}
      ${path('M206 222 C206 232 218 236 224 228 C228 220 222 212 214 214 Z', F.R2)}
      ${path('M206 228 L224 222 L236 290 L218 294 Z', F.B2)}${mesh('M206 228 L224 222 L236 290 L218 294 Z')}
      ${path('M210 236 L222 232 L230 282 L220 285 Z', F.R)}${eng('M216 244 L224 278')}
      ${path('M216 286 L236 282 L238 292 L218 296 Z', F.A2)}
      ${path('M218 296 L238 292 L242 314 L222 318 Z', F.R)}
      ${finger(224, 318, 96, [7, 6, 5], 4.6, 6, false, 'round', SKINR)}${finger(230, 317, 90, [8, 6.5, 5], 4.6, 8, false, 'round', SKINR)}
      ${finger(236, 315, 84, [7.5, 6, 4.5], 4.4, 10, false, 'round', SKINR)}${finger(241, 311, 76, [6, 5, 4], 4, 12, false, 'round', SKINR)}
      ${finger(220, 300, 140, [6, 5, 4], 4.4, -10, false, 'round', SKINR)}`;

    return `
      ${hover}
      <g class="fig" style="transform-origin:150px 500px">
        <g class="bob" style="animation-duration:6s">
          ${cape}${legs}${torso}${armR}${shoulders}${neckHead}${armL}
        </g>
      </g>`;
  },
};
