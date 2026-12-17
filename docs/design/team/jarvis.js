// Jarvis: security and release. A holographic sentinel projected from a floor emitter:
// translucent blue armour panels, a hex-cell shield on the left arm, a lock glyph turning over the right palm,
// and legs that dissolve into the projector beam.
VQArt.characters.jarvis = {
  name: 'Jarvis', role: 'Security & Release', order: 1,
  bust: '70 24 160 160', tileBust: '96 30 108 140',
  desc: 'A holographic sentinel standing in the beam of a floor projector. Armour built from see-through light panels, a hex-cell shield and a lock glyph he turns over in his palm.',
  bustDesc: 'Visor band, faceted helmet plates, the orbiting halo ring and the hexagonal lock core in his chest.',
  notes: ['Light panels are see-through with bright edges and scanlines', 'Legs dissolve into the projector beam below the knee', 'Halo and lock glyph turn; a scan bar sweeps him top to bottom'],
  palette: {
    rim: '#7fe3ff', glow: '#c6f3ff', haze: '#3f9be0', ink: '#0b2c4d', black: 'rgba(4,16,32,.7)',
    hi: '#f2fbff', glint: '#bfe9ff', seed: 4, smoke: [0.3, 0.5, 0.75],
    grad: {
      L: [['#e6f7ff', 0.92], ['#7cc4f0', 0.78], ['#1f5f99', 0.55], ['#2b77b4', 0.62], ['#9ad8fa', 0.85]],
      L2: [['#a9dcf7', 0.8], ['#3b85bf', 0.6], ['#123a63', 0.55]],
      R: [['#79bde8', 0.72], ['#18497a', 0.5], ['#143a62', 0.52], ['#64dcff', 0.85]],
      R2: [['#4f8fc0', 0.6], ['#0f3157', 0.5], ['#3fbfe8', 0.75]],
      D: [['#2c6aa0', 0.6], ['#08203b', 0.55]],
      Mech: [['#0d2a48', 0.55], ['#16406a', 0.6], ['#06182c', 0.5]],
      Chrome: ['#ffffff', '#bfe9ff', '#3d8fd0', '#9fdcff', '#eaf9ff'],
      ChromeR: ['#bfe9ff', '#3b7fb8', '#1d4b78', '#7fe3ff'],
      A: [['#ffffff', 0.95], ['#bff0ff', 0.9], ['#5cc8ff', 0.8]],
      Core: ['#ffffff', '#c6f3ff', '#3fa8f0', '#0b2c4d'],
      Bg: ['#17304f', '#0a1626', '#03060c'],
    },
    extraDefs: (p) => `
      <pattern id="${p}hex" width="12" height="20.78" patternUnits="userSpaceOnUse">
        <path d="M3 0 L9 0 L12 5.2 L9 10.39 L3 10.39 L0 5.2 Z M9 10.39 L12 15.59 L9 20.78 M3 10.39 L0 15.59 L3 20.78" fill="none" stroke="#bff0ff" stroke-width=".55" opacity=".55"/>
      </pattern>
      <pattern id="${p}lines" width="4" height="3" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#dff6ff" opacity=".22"/></pattern>
      <linearGradient id="${p}beam" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#7fd6ff" stop-opacity=".55"/><stop offset=".5" stop-color="#3f9be0" stop-opacity=".16"/><stop offset="1" stop-color="#3f9be0" stop-opacity="0"/></linearGradient>
      <linearGradient id="${p}fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset=".86" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <mask id="${p}legfade" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="520"><rect x="0" y="0" width="300" height="520" fill="url(#${p}fade)"/></mask>`,
  },
  css: `
    .jv-halo { transform-box: fill-box; transform-origin: center; animation: spin 9s linear infinite; }
    .jv-glyph { transform-box: fill-box; transform-origin: center; animation: spin 7s linear infinite; }
    .jv-glyph2 { transform-box: fill-box; transform-origin: center; animation: spin 11s linear infinite reverse; }
    .jv-scan { --scan: 410px; animation: scan 5s ease-in-out infinite; }
    .jv-mote { animation: rise 3.6s linear infinite; }
    @keyframes rise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: .9; } 100% { transform: translateY(-70px); opacity: 0; } }
  `,
  draw(c) {
    const { F, S, u, id, path, pair, groove, grooves, circ, rivets, finger, mirD } = c;
    const node = (x, y, r = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#e9fbff" class="innerglow"/>`;
    const nodes = (pts, r) => pts.map(([x, y]) => node(x, y, r) + node(300 - x, y, r)).join('');
    const hexOver = (d) => path(d, `fill="url(#${id('hex')})"`);
    const hexOverPair = (d) => hexOver(d) + hexOver(mirD(d));

    const projector = `
      <path d="M86 486 L214 486 L150 120 Z" fill="url(#${id('beam')})"/>
      <path d="M104 486 L196 486 L150 200 Z" fill="url(#${id('beam')})" opacity=".8"/>
      <ellipse cx="150" cy="500" rx="78" ry="12" fill="#03070e" opacity=".8"/>
      ${path('M74 490 C74 480 110 474 150 474 C190 474 226 480 226 490 L222 503 C222 510 190 514 150 514 C110 514 78 510 78 503 Z', F.M)}
      ${path('M78 490 C78 482 112 478 150 478 C188 478 222 482 222 490 C222 497 188 502 150 502 C112 502 78 497 78 490 Z', F.D)}
      <ellipse cx="150" cy="489" rx="56" ry="8" fill="none" stroke="#7fe3ff" stroke-width="1.4" class="innerglow"/>
      <ellipse cx="150" cy="489" rx="40" ry="5.6" fill="none" stroke="#c6f3ff" stroke-width="1" stroke-dasharray="3 4" class="innerglow"/>
      <ellipse cx="150" cy="488" rx="20" ry="3" fill="#e9fbff" filter="url(#${id('glow')})" class="innerglow"/>
      ${[-60, -36, 36, 60].map((dx) => `<rect x="${148 + dx}" y="${500 + Math.abs(dx) / 30}" width="4" height="3" rx="1" fill="#7fe3ff" class="blink" style="animation-delay:${dx / 50}s"/>`).join('')}
      ${groove('M84 500 C110 507 190 507 216 500')}`;

    // legs fade into the beam below the knee
    const legs = `<g mask="url(#${id('legfade')})">
      ${circ(132, 292, 9, F.D)}
      ${pair('M120 290 L150 296 L144 372 L114 366 Z', F.M)}
      ${pair('M123 296 L147 301 L142 352 L119 348 Z', F.L, F.R)}
      ${pair('M112 296 L121 297 L116 362 L108 358 Z', F.L2, F.R2)}
      ${pair('M126 312 L144 316 M124 328 L142 332', S.GROOVE)}${pair('M124 299 L120 346', S.HI, S.RIM)}
      ${hexOverPair('M123 296 L147 301 L142 352 L119 348 Z')}
      ${pair('M114 352 L142 357 L139 378 L128 387 L111 377 Z', F.L2, F.R2)}${pair('M112 376 L128 386 L139 378', S.GLOW)}
      ${pair('M113 380 L141 385 L134 452 L112 448 Z', F.M)}
      ${pair('M118 386 L137 389 L131 440 L116 437 Z', F.L, F.R)}
      ${pair('M119 390 L116 432', S.HI, S.RIM)}
      ${nodes([[127, 306], [141, 310], [122, 344]])}
    </g>
    ${[118, 132, 146, 158, 170, 184].map((x, i) => `<circle class="jv-mote" cx="${x}" cy="${430 + (i % 3) * 14}" r="${1 + (i % 2) * .6}" fill="#c6f3ff" style="animation-delay:${-i * .6}s"/>`).join('')}`;

    const torso = `
      ${path('M114 136 L186 136 L201 166 L192 206 L180 238 L176 272 L150 282 L124 272 L120 238 L108 206 L99 166 Z', F.K)}
      <!-- side ribs of light -->
      ${pair('M104 192 C101 210 106 226 118 238 L124 233 C114 222 111 210 112 196 Z', F.L2, F.R2)}
      ${pair('M112 222 C112 238 118 252 130 260 L134 253 C125 247 120 238 119 226 Z', F.L, F.R)}
      <!-- chest plates -->
      ${pair('M117 141 L147 145 L147 178 L121 175 L104 161 Z', F.L, F.R)}
      ${pair('M107 167 L147 182 L147 208 L124 206 L106 190 Z', F.L2, F.R2)}
      ${hexOverPair('M117 141 L147 145 L147 178 L121 175 L104 161 Z')}
      ${grooves('M118 150 L143 153')}${grooves('M112 178 L140 189')}
      ${pair('M118 142 L147 146', S.HI, S.RIM)}${pair('M108 168 L124 173', S.GLINT)}
      <!-- abdomen: stacked light bars -->
      ${[0, 1, 2, 3].map((i) => pair(`M${126 + i} ${214 + i * 14} L147.5 ${216 + i * 14} L147.5 ${226 + i * 14} L${128 + i} ${224 + i * 14} Z`, i % 2 ? F.L2 : F.L, i % 2 ? F.R2 : F.R)).join('')}
      ${[0, 1, 2].map((i) => pair(`M${128 + i} ${226.5 + i * 14} L147 ${228 + i * 14}`, S.GLOW)).join('')}
      <!-- hexagonal lock core -->
      <g filter="url(#${id('glow')})">
        <path d="M150 158 L168 168 L168 189 L150 199 L132 189 L132 168 Z" fill="${u('Core')}" stroke="#e9fbff" stroke-width="1.2" class="innerglow"/>
      </g>
      <path d="M150 163 L163.5 171 L163.5 186 L150 194 L136.5 186 L136.5 171 Z" fill="none" stroke="#0b2c4d" stroke-width="1"/>
      <path d="M144 175 L144 171 C144 166 156 166 156 171 L156 175" fill="none" stroke="#0b2c4d" stroke-width="2"/>
      <rect x="141.5" y="175" width="17" height="12" rx="2" fill="#0b2c4d"/><circle cx="150" cy="180" r="1.8" fill="#e9fbff"/><path d="M150 181 L150 184.5" stroke="#e9fbff" stroke-width="1.2"/>
      <!-- belt -->
      ${path('M120 268 L180 268 L184 284 L150 290 L116 284 Z', F.D)}${grooves('M123 276 L148 277')}
      ${path('M140 280 L160 280 L157 300 L150 306 L143 300 Z', F.L)}${path('M150 281 L150 304', S.GROOVE)}
      ${pair('M112 278 L133 286 L130 303 L109 296 Z', F.L2, F.R2)}
      ${nodes([[112, 158], [121, 147], [110, 188], [141, 196], [117, 283]])}`;

    const neckHead = `
      ${path('M140 108 L160 108 L164 138 L136 138 Z', F.K)}
      ${[112, 119, 126].map((y) => path(`M142 ${y} L158 ${y} L157 ${y + 4.5} L143 ${y + 4.5} Z`, F.L2)).join('')}
      ${pair('M140 124 L112 136 L102 148 L126 150 L141 140 Z', F.L, F.R)}${grooves('M112 141 L133 139')}
      <g class="head" style="transform-origin:150px 112px">
        <!-- halo ring, back half -->
        <ellipse cx="150" cy="62" rx="44" ry="10" fill="none" stroke="#7fe3ff" stroke-width="1" opacity=".35"/>
        ${path('M150 28 C170 28 182 44 182 66 C182 86 175 100 166 108 L150 116 L134 108 C125 100 118 86 118 66 C118 44 130 28 150 28 Z', F.K)}
        ${pair('M148 31 C134 33 124 44 122 60 L131 63 C133 50 140 41 148 38 Z', F.L, F.R)}
        ${pair('M121 64 C120 78 123 90 130 100 L137 96 C132 87 130 77 131 67 Z', F.L2, F.R2)}
        ${pair('M131 64 C133 53 139 45 147 41 L147 58 L133 68 Z', F.D)}
        ${path('M146 30 L154 30 L153.5 60 L150 64 L146.5 60 Z', F.L)}${path('M148 33 L147.8 58', S.HI)}
        ${hexOverPair('M148 31 C134 33 124 44 122 60 L131 63 C133 50 140 41 148 38 Z')}
        <!-- visor band -->
        ${path('M122 70 L178 70 L175 84 L150 88 L125 84 Z', 'fill="#04101f" stroke="#0b2c4d" stroke-width="1"')}
        <g filter="url(#${id('glow')})" class="eyeglow">${path('M127 74 L173 74 L171 80 L150 83 L129 80 Z', 'fill="#bff0ff"')}</g>
        ${path('M131 76.5 L169 76.5', 'stroke="#ffffff" stroke-width="1.2" class="flicker"')}
        <!-- cheek and jaw plates -->
        ${pair('M125 86 L148 91 L148 104 L138 108 L128 98 Z', F.L, F.R)}
        ${pair('M131 92 L146 95 M133 99 L145 101', S.GROOVE)}
        ${path('M146 91 L154 91 L153 110 L150 113 L147 110 Z', F.L2)}
        ${pair('M124 44 C128 36 136 31 146 30', S.HI, S.RIM)}${path('M178 56 C181 72 178 90 168 104', S.RIM)}
        ${circ(120, 74, 4.6, F.D)}${node(120, 74, 1.8)}${node(180, 74, 1.8)}
        <!-- halo ring, front half -->
        <path d="M106 62 C106 68 126 72 150 72 C174 72 194 68 194 62" fill="none" stroke="#c6f3ff" stroke-width="1.4" filter="url(#${id('glow')})" class="innerglow"/>
        <g class="jv-halo"><circle cx="106" cy="62" r="1.8" fill="#fff"/><circle cx="194" cy="62" r="1.4" fill="#bff0ff"/></g>
      </g>`;

    const shoulders = `
      ${circ(96, 166, 10, F.D)}
      ${pair('M60 174 C57 150 74 132 100 131 C116 131 127 140 129 152 C115 157 100 164 87 180 L70 190 Z', F.L, F.R)}
      ${pair('M64 168 C66 151 80 140 100 138 C110 138 118 143 122 150 C110 145 95 146 84 152 C75 157 68 162 64 168 Z', F.L2, F.R2)}
      ${pair('M69 182 C73 169 84 159 99 155 C107 153 113 155 117 159 C106 160 96 164 88 170 C80 176 73 180 69 182 Z', F.L, F.R)}
      ${hexOverPair('M60 174 C57 150 74 132 100 131 C116 131 127 140 129 152 C115 157 100 164 87 180 L70 190 Z')}
      ${pair('M63 167 C65 150 79 137 100 135', S.HI, S.RIM)}
      ${nodes([[70, 152], [81, 142], [95, 137], [110, 139]], 1.2)}`;

    // left arm (viewer's left) braces the shield; right arm is raised, palm up
    const armL = `
      ${path('M74 180 L102 186 L96 242 L66 236 Z', F.M)}
      ${path('M79 187 L99 191 L93 232 L73 228 Z', F.L)}${path('M80 189 L74 228', S.HI)}
      ${path('M70 184 L79 187 L73 230 L64 226 Z', F.L2)}
      ${path('M77 201 L97 205 M76 215 L95 219', S.GROOVE)}
      <circle cx="80" cy="246" r="11" ${F.D}/>${path('M70 250 Q80 260 90 251', S.GLOW)}
      ${path('M66 248 L100 254 L92 300 L58 294 Z', F.M)}${path('M70 253 L96 258 L89 293 L63 289 Z', F.L)}`;

    const shield = `
      <g class="bob" style="animation-duration:6s">
        <path d="M30 230 L64 214 L98 230 L98 290 C98 318 82 338 64 350 C46 338 30 318 30 290 Z" fill="${u('L2')}" stroke="#7fe3ff" stroke-width="1.6" filter="url(#${id('glow')})"/>
        <path d="M30 230 L64 214 L98 230 L98 290 C98 318 82 338 64 350 C46 338 30 318 30 290 Z" fill="url(#${id('hex')})"/>
        <path d="M38 236 L64 223 L90 236 L90 289 C90 311 78 327 64 337 C50 327 38 311 38 289 Z" fill="none" stroke="#c6f3ff" stroke-width="1" opacity=".8"/>
        <path d="M64 223 L64 337 M38 262 L90 262" stroke="#c6f3ff" stroke-width=".8" opacity=".55"/>
        <g filter="url(#${id('glow')})" class="innerglow">
          <path d="M64 246 L76 253 L76 267 L64 274 L52 267 L52 253 Z" fill="${u('Core')}" stroke="#fff" stroke-width="1"/>
        </g>
        <path d="M59 260 L63 264 L70 255" fill="none" stroke="#0b2c4d" stroke-width="2" stroke-linecap="round"/>
        <path d="M33 232 L64 217 L95 232" fill="none" stroke="#ffffff" stroke-width="1.2" opacity=".85"/>
        ${[[44, 244], [84, 244], [44, 300], [84, 300], [64, 340]].map(([x, y]) => node(x, y, 1.4)).join('')}
      </g>
      <!-- left hand gripping the shield's edge -->
      ${path('M60 290 L90 296 L86 318 L62 314 Z', F.L)}${path('M64 298 L86 302', S.GROOVE)}
      ${finger(88, 300, 8, [7, 6, 5], 5, 30, true, 'round')}${finger(88, 307, 10, [7, 6, 5], 5, 32, true, 'round')}${finger(87, 314, 12, [6.5, 5.5, 4.5], 4.6, 32, true, 'round')}`;

    const armR = `
      ${path('M198 180 L226 186 L234 242 L204 236 Z', F.M)}
      ${path('M201 187 L221 191 L227 232 L207 228 Z', F.R)}${path('M220 191 L226 230', S.RIM)}
      ${path('M221 186 L230 189 L236 230 L228 232 Z', F.R2)}
      ${path('M203 201 L223 205 M205 215 L225 219', S.GROOVE)}
      <circle cx="220" cy="246" r="11" ${F.D}/>
      <!-- forearm raised forward -->
      ${path('M208 250 L232 238 L254 196 L232 188 Z', F.M)}
      ${path('M213 244 L230 236 L248 199 L233 194 Z', F.R)}${path('M230 236 L248 200', S.RIM)}
      ${path('M218 232 L240 222 M224 218 L244 210', S.GROOVE)}
      ${path('M228 190 L258 200 L254 210 L226 199 Z', F.K)}${path('M230 196 L254 204', S.GLOW)}
      <!-- palm up, fingers open -->
      ${path('M226 186 L260 196 L268 182 L238 172 Z', F.R)}
      ${finger(240, 173, -110, [7, 6, 5], 5, -6, false, 'round')}${finger(248, 175, -95, [7.5, 6.5, 5], 5, -4, false, 'round')}${finger(256, 178, -82, [7, 6, 5], 5, 2, false, 'round')}${finger(264, 183, -68, [6, 5, 4], 4.6, 6, false, 'round')}
      ${finger(229, 186, -150, [6, 5, 4.5], 5, 12, false, 'round')}
      <!-- lock glyph turning over the palm -->
      <g filter="url(#${id('glow')})">
        <ellipse cx="252" cy="166" rx="22" ry="5" fill="none" stroke="#7fe3ff" stroke-width="1.2" opacity=".7"/>
        <g class="jv-glyph"><circle cx="252" cy="132" r="22" fill="none" stroke="#7fe3ff" stroke-width="1" stroke-dasharray="6 3 1 3"/></g>
        <g class="jv-glyph2"><path d="M252 112 L269 122 L269 142 L252 152 L235 142 L235 122 Z" fill="rgba(63,155,224,.18)" stroke="#c6f3ff" stroke-width="1.2"/></g>
        <path d="M245 132 L245 127 C245 120 259 120 259 127 L259 132" fill="none" stroke="#e9fbff" stroke-width="2.2"/>
        <rect x="242" y="132" width="20" height="14" rx="2.5" fill="#bff0ff" opacity=".9"/>
        <circle cx="252" cy="138" r="2" fill="#0b2c4d"/><path d="M252 139 L252 143" stroke="#0b2c4d" stroke-width="1.4"/>
      </g>
      <path d="M252 166 L252 152" stroke="#bff0ff" stroke-width="1" stroke-dasharray="2 2" class="flow"/>`;

    const body = `${legs}${torso}${armL}${armR}${shoulders}${neckHead}${shield}`;
    return `
      ${projector}
      <g class="fig" style="transform-origin:150px 480px">
        <g class="bob">
          ${body}
          <mask id="${id('scanmask')}" maskUnits="userSpaceOnUse" x="0" y="0" width="300" height="520"><g>${body}</g></mask>
          <rect x="0" y="20" width="300" height="440" fill="url(#${id('lines')})" mask="url(#${id('scanmask')})"/>
          <rect class="jv-scan" x="20" y="30" width="260" height="3" fill="#e9fbff" opacity=".6" mask="url(#${id('scanmask')})"/>
        </g>
      </g>`;
  },
};
