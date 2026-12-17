// Loki: UX, UI and motion. A trickster in a long green-and-black leather coat with gold trim, a gold helmet with
// long sweeping horns, a sceptre with a glowing green stone, and green magic curling off his open hand.
VQArt.characters.loki = {
  name: 'Loki', role: 'UX, UI & Motion', order: 4,
  bust: '64 0 172 172', tileBust: '92 6 116 150',
  desc: 'A trickster in a long leather coat: green panels over black, gold trim and shoulder guards, scale-armour on the chest, and a gold helmet with long sweeping horns. He holds a sceptre in one hand and conjures green light in the other.',
  bustDesc: 'The horned helmet, the sharp face and smirk, shoulder-length hair and the scale-armour chest.',
  notes: ['Coat panels, straps and trim are all separate shaded pieces', 'The cape and coat tails sway; the magic breathes and drifts', 'The sceptre stone glows and throws sparks'],
  palette: {
    rim: '#6dffa8', glow: '#8dffb5', haze: '#3fbf7f', ink: '#050807', black: '#07090a',
    hi: '#eafff2', glint: '#b8e6cc', seed: 33, smoke: [0.35, 0.55, 0.45],
    grad: {
      L: ['#7fd0a2', '#2a8058', '#0d3322', '#16482f', '#4ea078'],
      L2: ['#4ea078', '#16482f', '#071a10'],
      R: ['#3a8a62', '#0d3322', '#08190f', '#7dffb0'],
      R2: ['#1f5c3e', '#071a10', '#3fbf7f'],
      D: ['#2a3a32', '#070b09'],
      Mech: ['#14181c', '#20262c', '#0a0c0e'],
      Chrome: ['#fffbe0', '#f2cf63', '#9c7420', '#e6bc45', '#fff2b0'],
      ChromeR: ['#e6bc45', '#8a6218', '#4a3408', '#8dffb5'],
      A: ['#fff2b0', '#e6bc45', '#9c7420', '#5a400a', '#d4a72c'],
      A2: ['#d4a72c', '#7a5a14', '#3a2806'],
      B: ['#5a6272', '#22262e', '#0c0e12', '#171a20', '#40485a'],
      B2: ['#2e333e', '#0c0e12', '#2f8a5e'],
      Core: ['#ffffff', '#b8ffd6', '#3fbf7f', '#0b2c1d'],
      Bg: ['#16302a', '#0a1411', '#030605'],
    },
    extraDefs: (p) => `
      <linearGradient id="${p}skin" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbeee2"/><stop offset=".5" stop-color="#e2cbb6"/><stop offset="1" stop-color="#a88c78"/></linearGradient>
      <linearGradient id="${p}skinR" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#d8bea8"/><stop offset=".6" stop-color="#8a7060"/><stop offset="1" stop-color="#6aa884"/></linearGradient>
      <linearGradient id="${p}hair" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3a3f4a"/><stop offset=".4" stop-color="#121418"/><stop offset="1" stop-color="#050607"/></linearGradient>
      <pattern id="${p}scale" width="6" height="5" patternUnits="userSpaceOnUse"><path d="M0 0 Q3 5 6 0" fill="none" stroke="#c9f5da" stroke-width=".5" opacity=".35"/><path d="M-3 2.5 Q0 7.5 3 2.5 M3 2.5 Q6 7.5 9 2.5" fill="none" stroke="#c9f5da" stroke-width=".5" opacity=".25"/></pattern>
      <radialGradient id="${p}magic" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ffffff"/><stop offset=".3" stop-color="#8dffb5" stop-opacity=".9"/><stop offset="1" stop-color="#3fbf7f" stop-opacity="0"/></radialGradient>`,
  },
  css: `
    .lk-cape { transform-origin: 112px 140px; animation: flutter 6.5s ease-in-out infinite; }
    .lk-tail { transform-origin: 150px 290px; animation: flutter 5.5s ease-in-out infinite reverse; }
    .lk-wisp { stroke-dasharray: 10 8; animation: flow 1.8s linear infinite; }
    .lk-magic { transform-box: fill-box; transform-origin: center; animation: orb 2.6s ease-in-out infinite; }
    @keyframes orb { 0%,100% { transform: scale(.85); opacity: .75; } 50% { transform: scale(1.12); opacity: 1; } }
  `,
  draw(c) {
    const { F, S, u, id, path, pair, groove, grooves, circ, rivet, rivets, finger, mirD } = c;
    const SKIN = `fill="url(#${id('skin')})" stroke="#2a1e18" stroke-width="1" stroke-linejoin="round"`;
    const SKINR = `fill="url(#${id('skinR')})" stroke="#2a1e18" stroke-width="1" stroke-linejoin="round"`;
    const HAIR = `fill="url(#${id('hair')})" stroke="#030404" stroke-width="1"`;
    const TRIM = 'fill="none" stroke="#e6bc45" stroke-width="1.6" stroke-linecap="round"';
    const scale = (d) => path(d, `fill="url(#${id('scale')})"`);

    const cape = `
      <g class="lk-cape">
        ${path('M112 140 C86 200 62 300 50 492 C74 500 98 496 118 488 C118 380 124 250 132 150 Z', F.L2)}
        ${path('M112 140 C86 200 62 300 50 492', TRIM)}
        ${[0, 1, 2].map((i) => path(`M${116 + i * 4} ${160 + i * 8} C${104 + i * 6} ${260} ${86 + i * 10} ${380} ${76 + i * 12} ${488}`, 'fill="none" stroke="#04140b" stroke-width="1.6" opacity=".7"')).join('')}
        ${path('M108 156 C92 220 76 320 66 470', 'fill="none" stroke="#b8f5d0" stroke-width="1" opacity=".5"')}
      </g>
      ${path('M188 140 C204 200 214 300 220 470 C210 478 198 478 190 472 C190 380 186 260 176 150 Z', F.R2)}
      ${path('M188 140 C204 200 214 300 220 470', S.RIM)}`;

    const hairBack = path('M126 64 C118 92 118 124 112 146 L128 150 L150 132 L172 150 L188 146 C182 124 182 92 174 64 Z', HAIR);

    const legs = `
      ${pair('M124 300 L150 304 L147 400 L122 396 Z', F.B, F.B2)}
      ${pair('M128 304 L146 307 L144 392 L127 389 Z', F.B2)}${pair('M127 308 L125 386', S.HI, S.RIM)}
      <!-- boots -->
      ${pair('M118 392 L148 398 L146 476 L118 474 Z', F.B, F.B2)}
      ${pair('M120 398 L146 403', TRIM)}${pair('M118 420 L146 424 M118 444 L146 448', S.GROOVE)}
      ${pair('M124 402 L122 470', S.HI, S.RIM)}
      ${pair('M112 472 L148 476 L150 496 L104 500 L106 486 Z', F.B, F.B2)}${pair('M108 490 L148 488', TRIM)}
      ${pair('M120 410 L144 413 L142 418 L120 416 Z', F.A, F.A2)}`;

    const coat = `
      <!-- coat tails -->
      <g class="lk-tail">
        ${pair('M114 270 L150 280 L146 300 L136 444 L104 438 L98 380 Z', F.L, F.R)}
        ${pair('M114 270 L104 438', TRIM)}${pair('M146 300 L136 444', TRIM)}
        ${pair('M110 300 L120 420 M126 296 L124 430', 'fill="none" stroke="#04140b" stroke-width="1.2" opacity=".7"')}
        ${pair('M106 290 L108 420', S.HI, S.RIM)}
      </g>
      ${path('M146 300 L154 300 L152 420 L148 420 Z', F.B)}
      <!-- body of the coat -->
      ${path('M114 136 L186 136 L198 166 L190 206 L180 240 L182 278 L150 288 L118 278 L120 240 L110 206 L102 166 Z', F.B)}
      <!-- scale-armour chest panel -->
      ${pair('M150 142 L132 142 L124 170 L128 212 L150 218 Z', F.L, F.R)}
      ${scale('M150 142 L132 142 L124 170 L128 212 L150 218 Z')}${scale(mirD('M150 142 L132 142 L124 170 L128 212 L150 218 Z'))}
      ${pair('M150 142 L132 142 L124 170 L128 212 L150 218', TRIM)}
      <!-- leather side panels and straps -->
      ${pair('M114 138 L130 142 L122 172 L126 214 L118 238 L112 206 L104 166 Z', F.L2, F.R2)}
      ${pair('M106 168 L120 172 M110 196 L124 198', S.GROOVE)}
      ${path('M120 152 L184 212 L180 222 L116 162 Z', F.D)}${path('M120 152 L184 212', 'fill="none" stroke="#4a5a52" stroke-width=".7"')}
      ${rivet(132, 166, 1.5)}${rivet(152, 184, 1.5)}${rivet(170, 200, 1.5)}
      <!-- abdomen: layered leather bands -->
      ${[0, 1, 2].map((i) => pair(`M${128 - i} ${222 + i * 16} L150 ${226 + i * 16} L150 ${240 + i * 16} L${130 - i} ${236 + i * 16} Z`, i % 2 ? F.L2 : F.L, i % 2 ? F.R2 : F.R)).join('')}
      ${[0, 1].map((i) => pair(`M${129 - i} ${237.5 + i * 16} L149 ${241 + i * 16}`, TRIM)).join('')}
      <!-- belt and buckle -->
      ${path('M118 268 L182 268 L186 284 L150 292 L114 284 Z', F.B)}${pair('M118 269 L150 274', TRIM)}
      ${path('M142 270 L158 270 L158 288 L150 294 L142 288 Z', F.A)}${path('M146 276 L154 276 L150 286 Z', 'fill="#3fbf7f" class="innerglow"')}`;

    const shoulders = `
      ${pair('M98 170 C92 150 100 136 120 130 C132 128 140 130 144 134 L132 148 C118 150 108 158 104 172 Z', F.A, F.A2)}
      ${pair('M102 160 C106 148 116 140 132 138', 'fill="none" stroke="#5a400a" stroke-width="1"')}
      ${pair('M100 152 C106 140 118 134 134 132', S.HI, S.RIM)}
      ${pair('M96 174 C94 162 98 154 104 150 L110 170 Z', F.A2)}
      ${rivets([[112, 140], [124, 136]], 1.4)}`;

    const neckHead = `
      ${path('M139 100 L161 100 L165 134 L135 134 Z', SKIN)}${path('M150 100 L161 100 L165 134 L150 134 Z', SKINR)}
      <!-- high coat collar -->
      ${pair('M118 138 L126 112 L140 122 L138 140 Z', F.L, F.R)}${pair('M120 136 L127 115', TRIM)}
      <g class="head" style="transform-origin:150px 104px">
        ${path('M150 42 C165 42 173 54 173 68 C173 82 169 92 162 100 C158 105 154 108 150 108 C146 108 142 105 138 100 C131 92 127 82 127 68 C127 54 135 42 150 42 Z', SKIN)}
        ${path('M150 42 C165 42 173 54 173 68 C173 82 169 92 162 100 C158 105 154 108 150 108 Z', SKINR)}
        <!-- cheekbones and jaw shading -->
        ${pair('M131 80 C134 88 138 94 144 98', 'fill="none" stroke="#a88c78" stroke-width="1.2" opacity=".7"')}
        ${pair('M134 78 L140 84', 'fill="none" stroke="#a88c78" stroke-width="1" opacity=".6"')}
        <!-- brows, eyes -->
        ${path('M134 67 L146 69.5', 'fill="none" stroke="#121418" stroke-width="2" stroke-linecap="round"')}
        ${path('M166 66 L154 69.5', 'fill="none" stroke="#121418" stroke-width="2" stroke-linecap="round"')}
        ${pair('M135 73 Q140 70.5 145.5 72.6 Q140 75 135 73 Z', 'fill="#f6fbf8" stroke="#2a1e18" stroke-width=".6"')}
        <g class="eyeglow">${circ(139, 72.8, 2.1, 'fill="#2fbf6a"')}</g>
        <circle cx="139" cy="72.8" r=".9" fill="#04140b"/><circle cx="161" cy="72.8" r=".9" fill="#04140b"/>
        <!-- nose, smirk -->
        ${path('M150 72 L147.5 86 Q150 88 152.5 86.5', 'fill="none" stroke="#6a5040" stroke-width="1"')}
        ${path('M142 95 Q149 96.5 156 94 Q159 92.5 160 91', 'fill="none" stroke="#7a3a30" stroke-width="1.3" stroke-linecap="round"')}
        ${path('M145 97.5 Q150 99 154 97.5', 'fill="none" stroke="#b08878" stroke-width=".8"')}
        <!-- hair framing the face -->
        ${path('M127 70 C124 56 132 44 146 42 L144 48 C136 52 132 62 132 78 C130 90 128 100 124 112 C122 96 125 82 127 70 Z', HAIR)}
        ${path('M173 70 C176 56 168 44 154 42 L156 48 C164 52 168 62 168 78 C170 90 172 100 176 112 C178 96 175 82 173 70 Z', HAIR)}
        <!-- helmet: brow band, cheek guards, nose guard -->
        ${path('M126 58 C128 42 138 34 150 34 C162 34 172 42 174 58 L166 60 C162 50 156 46 150 46 C144 46 138 50 134 60 Z', F.A)}
        ${path('M150 34 C162 34 172 42 174 58 L166 60 C162 50 156 46 150 46 Z', F.Cr)}
        ${path('M146 46 L154 46 L152 64 L150 68 L148 64 Z', F.A)}
        ${pair('M126 58 L134 60 L132 80 L126 92 L122 76 Z', F.A, F.A2)}
        ${grooves('M130 44 C136 38 142 36 148 36')}${path('M128 54 C130 44 138 37 148 35', S.HI)}
        ${path('M150 46 L150 64', 'stroke="#5a400a" stroke-width=".8"')}
        <!-- horns -->
        ${path('M136 44 C126 34 118 18 120 0 C112 10 108 28 116 42 C120 48 126 52 132 54 Z', F.A)}
        ${path('M164 44 C174 34 182 18 180 0 C188 10 192 28 184 42 C180 48 174 52 168 54 Z', F.A2)}
        ${path('M132 46 C124 36 118 22 119 6', 'fill="none" stroke="#fff6c8" stroke-width="1" opacity=".85"')}
        ${path('M184 42 C190 28 188 12 181 2', S.RIM)}
        ${[[124, 30], [129, 38]].map(([x, y]) => path(`M${x - 4} ${y + 2} L${x + 3} ${y - 3}`, 'stroke="#5a400a" stroke-width=".9"') + path(`M${300 - x + 4} ${y + 2} L${300 - x - 3} ${y - 3}`, 'stroke="#3a2806" stroke-width=".9"')).join('')}
        <path d="M146 40 L150 36 L154 40 L150 44 Z" fill="#3fbf7f" stroke="#e6bc45" stroke-width=".6" class="innerglow"/>
      </g>`;

    // left arm: open hand with magic; right arm holds the sceptre
    const armL = `
      ${path('M104 156 L120 162 L108 224 L92 218 Z', F.L)}${path('M106 158 L94 216', S.HI)}
      ${path('M104 176 L114 179 M100 194 L110 197', S.GROOVE)}
      ${path('M90 216 C88 226 98 232 106 228 C112 222 106 212 98 212 Z', F.B)}
      ${path('M92 222 L108 226 L94 270 L78 264 Z', F.L2)}${path('M92 226 L80 262', S.HI)}
      ${path('M80 254 L96 260 L94 270 L78 264 Z', F.A)}${path('M84 240 L100 244', TRIM)}
      ${path('M76 266 L94 272 L88 290 L72 284 Z', SKIN)}
      ${finger(74, 284, 120, [6, 5, 4], 4, -18, true, 'round', [SKIN, SKIN])}${finger(78, 287, 110, [6.5, 5.5, 4], 4, -16, true, 'round', [SKIN, SKIN])}
      ${finger(83, 289, 100, [6, 5, 4], 4, -14, true, 'round', [SKIN, SKIN])}${finger(87, 289, 90, [5, 4, 3.5], 3.6, -12, true, 'round', [SKIN, SKIN])}
      ${finger(76, 270, 170, [5, 4, 3.5], 4, -18, true, 'round', [SKIN, SKIN])}
      <circle class="lk-magic" cx="62" cy="300" r="20" fill="url(#${id('magic')})"/>
      <path class="lk-wisp" d="M62 300 C40 290 44 262 62 258 C78 254 80 276 66 278" fill="none" stroke="#8dffb5" stroke-width="1.3" stroke-linecap="round"/>
      <path class="lk-wisp" d="M60 306 C44 320 50 340 66 336 C80 332 76 314 64 318" fill="none" stroke="#3fbf7f" stroke-width="1" stroke-linecap="round" style="animation-delay:-.6s"/>
      ${[[46, 276], [80, 320], [54, 340], [40, 300]].map(([x, y], i) => `<circle class="spark" cx="${x}" cy="${y}" r="1.2" fill="#b8ffd6" style="animation-delay:${-i * .5}s"/>`).join('')}`;

    const sceptre = `
      ${path('M232 132 L238 132 L230 478 L224 478 Z', F.A)}${path('M234 134 L227 476', 'fill="none" stroke="#fff6c8" stroke-width=".7" opacity=".7"')}
      ${[200, 260, 360, 420].map((y) => path(`M${232 - (y - 132) * .023} ${y} l7 0 l-.4 5 l-7 0 Z`, F.A2)).join('')}
      <!-- head: curved prongs cradling the stone -->
      ${path('M235 136 C222 128 216 112 222 96 C226 106 230 114 236 118 Z', F.A)}
      ${path('M235 136 C248 128 254 112 248 96 C244 106 240 114 234 118 Z', F.A2)}
      ${path('M232 118 L238 118 L240 132 L230 132 Z', F.A)}
      <g filter="url(#${id('glow')})" class="innerglow">
        <path d="M235 94 L242 106 L235 120 L228 106 Z" fill="${u('Core')}" stroke="#e9fff2" stroke-width=".8"/>
      </g>
      <path d="M235 94 L235 120 M228 106 L242 106" stroke="#0b2c1d" stroke-width=".5" opacity=".6"/>
      ${path('M230 76 L235 58 L240 76 L238 92 L232 92 Z', F.C)}${path('M233 74 L235 60', 'stroke="#fff" stroke-width=".7"')}
      ${[[248, 88], [222, 80], [246, 64]].map(([x, y], i) => `<circle class="spark" cx="${x}" cy="${y}" r="1" fill="#b8ffd6" style="animation-delay:${-i * .8}s"/>`).join('')}`;
    const armR = `
      ${path('M196 156 L180 162 L196 224 L212 218 Z', F.R)}${path('M208 216 L194 160', S.RIM)}
      ${path('M190 176 L200 174 M194 194 L204 192', S.GROOVE)}
      ${path('M196 218 C196 228 206 232 212 226 C216 218 210 210 202 212 Z', F.B2)}
      ${path('M198 226 L214 220 L232 262 L218 270 Z', F.R2)}${path('M214 222 L230 260', S.RIM)}
      ${path('M216 256 L232 250 L234 260 L220 266 Z', F.A2)}
      <!-- hand round the staff -->
      ${path('M220 266 L236 260 L240 276 L224 282 Z', SKINR)}
      ${[0, 1, 2, 3].map((i) => path(`M${226 + i * 0.3} ${268 + i * 4} C${236} ${264 + i * 4} ${240} ${270 + i * 4} ${232} ${274 + i * 4}`, `fill="none" stroke="#8a7060" stroke-width="3.6" stroke-linecap="round"`) + path(`M${226 + i * 0.3} ${268 + i * 4} C${236} ${264 + i * 4} ${240} ${270 + i * 4} ${232} ${274 + i * 4}`, 'fill="none" stroke="#d8bea8" stroke-width="2" stroke-linecap="round"')).join('')}`;

    return `
      <ellipse cx="150" cy="502" rx="90" ry="8" fill="#000" opacity=".6" filter="url(#${id('soft')})"/>
      <g transform="translate(150 502) scale(.96) translate(-150 -502)"><g class="fig" style="transform-origin:150px 500px">
        ${cape}${hairBack}${legs}${coat}${sceptre}${armR}${shoulders}${neckHead}${armL}
      </g></g>`;
  },
};
