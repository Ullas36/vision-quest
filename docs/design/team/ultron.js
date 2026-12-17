// Ultron: red team. Gunmetal armour, red light from inside, claws and a forearm blade.
VQArt.characters.ultron = {
  name: 'Ultron', role: 'Red Team', order: 8,
  bust: '66 8 168 168', tileBust: '92 12 116 148',
  desc: 'Gunmetal armour lit red from inside: layered shoulder plates, wrap-around rib bands, a skull-like face, jointed claws and a forearm blade.',
  bustDesc: 'Swept-back head plates, angry brows, slatted teeth over a red core, ear pistons and the chest keel.',
  notes: ['Light from the upper left, red rim light on his right side', 'Left hand open, right hand clawed; both flex', 'Eyes pulse and flicker; the inner glow breathes'],
  palette: {
    rim: '#ff4636', glow: '#ff2a1a', haze: '#ff2a1f',
    grad: {
      L: ['#c3cbdb', '#717b92', '#2a3040', '#3f4759', '#7d879d'], L2: ['#8c96ac', '#3a4254', '#191d27'],
      R: ['#5d667b', '#1d212b', '#2b2128', '#9b3a3a'], R2: ['#3b4252', '#15181f', '#6b2a2d'],
      D: ['#3c4456', '#0e1016'], Mech: ['#1a1e27', '#262b36', '#0d0f14'],
      Chrome: ['#f4f7fc', '#9aa4b8', '#3a4152', '#aab3c5', '#e4e9f2'], ChromeR: ['#b9c2d3', '#454c5d', '#2a2a33', '#c0464a'],
      Core: ['#ffb7a0', '#ff3a22', '#7d0b0b', '#220405'], Bg: ['#3b4150', '#1a1d24', '#07080a'],
    },
  },
  draw(c) {
    const { F, S, u, p, path, pair, groove, grooves, circ, rivet, rivets, finger, mirD } = c;
    function head() {
      return `<g class="head" style="transform-origin:150px 120px">
        <!-- cranium base and back plates -->
        ${path('M150 17 C167 17 180 30 182 50 C184 67 179 85 172 97 L164 111 L150 120 L136 111 L128 97 C121 85 116 67 118 50 C120 30 133 17 150 17 Z', F.K)}
        ${pair('M119 52 C118 64 119 76 123 86 L128 84 C125 74 124 64 125 54 Z', F.D)}
        <!-- swept-back layered plates -->
        ${pair('M147 21 C136 23 126 33 123 48 L131 52 C134 40 140 31 147 28 Z', F.L, F.R)}
        ${pair('M124 50 C122 61 122 71 125 81 L133 78 C131 70 131 61 132 54 Z', F.L2, F.R2)}
        ${pair('M131 53 C133 44 138 37 144 33 L144 42 C140 45 137 50 136 55 Z', F.D)}
        ${grooves('M126 46 C129 38 135 31 143 27')}${grooves('M126 60 C126 68 127 74 129 79')}
        <!-- crest -->
        ${path('M150 14 L156 21 L155 60 L150 66 L145 60 L144 21 Z', F.L)}
        ${path('M150 15 L150 65', 'stroke="#06070b" stroke-width="1"')}${path('M147.5 22 L147 58', S.HI)}
        <!-- forehead plate with vents -->
        ${path('M137 43 L163 43 L161 60 L150 65 L139 60 Z', F.L2)}
        ${path('M150 43 L150 64', 'stroke="#06070b" stroke-width=".8"')}
        ${pair('M141 48 L146 52 M140 52 L145 56', S.GLOW)}
        <!-- brow ridges (angry) -->
        ${pair('M126 63 L149 69 L149 75 L127 71 Z', F.L2, F.R2)}${pair('M127 63.5 L148 69', S.HI, S.RIM)}
        <!-- eye sockets and eyes -->
        ${pair('M128 71 L149 76 L147 83 L131 80 Z', 'fill="#030405"')}
        <g class="eyeglow" filter="url(#${p}glow)">${pair('M130 73 L147 77.5 L145.5 81 L132 78 Z', 'fill="#ff3120"')}</g>
        <g class="flicker">${pair('M133 75 L144 78 L143.5 79.3 L134 77 Z', 'fill="#ffe6d4"')}</g>
        <!-- cheekbones -->
        ${pair('M122 76 L135 83 L140 98 L134 105 L125 93 Z', F.L, F.R)}
        ${pair('M129 82 L142 88 L144 97 L138 100 Z', F.D)}${grooves('M126 85 L133 98')}
        <!-- nose bridge -->
        ${path('M146.5 75 L153.5 75 L152.5 89 L150 91 L147.5 89 Z', F.L2)}
        <!-- mouth: upper plate, slatted teeth, jaw -->
        ${path('M137 91 L163 91 L161 98 L139 98 Z', F.D)}
        ${path('M140 98 L160 98 L158 109 L142 109 Z', F.Core)}
        ${[141.5, 144.5, 147.5, 150.5, 153.5, 156.5].map((x) => path(`M${x} 98 L${x + .4} 109`, 'stroke="#07080b" stroke-width="1.6"')).join('')}
        ${path('M135 100 L141 108 L150 115 L159 108 L165 100 L163 112 L150 121 L137 112 Z', F.L)}
        ${path('M150 115 L150 121', S.GROOVE)}${pair('M138 104 L144 111', S.HI, S.RIM)}
        <!-- ear pistons -->
        <circle cx="121" cy="74" r="5.5" fill="${u('D')}" stroke="#05060a" stroke-width="1"/><circle cx="121" cy="74" r="2.4" fill="#ff2a1a" class="innerglow"/>
        <circle cx="179" cy="74" r="5.5" fill="${u('R')}" stroke="#05060a" stroke-width="1"/><circle cx="179" cy="74" r="2.4" fill="#ff2a1a" class="innerglow"/>
        ${path('M122 40 C126 29 136 21 146 19', S.HI)}${path('M178 44 C183 62 181 84 172 98', S.RIM)}
      </g>`;
    }

    function neck() {
      return `
        ${path('M139 108 L161 108 L166 140 L134 140 Z', F.K)}
        ${path('M146 112 L154 112 L154 138 L146 138 Z', '${F.Core} class="innerglow"')}
        ${[114, 121, 128, 135].map((y) => path(`M143 ${y} L157 ${y} L156 ${y + 4.5} L144 ${y + 4.5} Z`, F.L2)).join('')}
        ${pair('M140 112 C136 122 133 130 128 140', `fill="none" stroke="${u('L')}" stroke-width="3.4" stroke-linecap="round"`, `fill="none" stroke="${u('R')}" stroke-width="3.4" stroke-linecap="round"`)}
        ${pair('M137 114 C133 124 128 132 122 140', 'fill="none" stroke="#14171f" stroke-width="2.4" stroke-linecap="round"')}
        <!-- trapezius -->
        ${pair('M139 128 L112 139 L101 150 L127 151 L141 141 Z', F.L, F.R)}${grooves('M112 143 L134 141')}`;
    }

    function torso() {
      return `
        <!-- dark body core and inner machinery -->
        ${path('M112 140 L188 140 L205 168 L197 207 L183 232 L176 272 L150 282 L124 272 L117 232 L103 207 L95 168 Z', F.K)}
        <g class="innerglow">${path('M108 186 L192 186 L182 270 L150 282 L118 270 Z', F.Core)}</g>
        ${[[118, 228], [182, 228], [123, 252], [177, 252]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6" fill="none" stroke="#3a1316" stroke-width="2" stroke-dasharray="2 1.5"/><circle cx="${x}" cy="${y}" r="2" fill="#2a0c0e"/>`).join('')}
        <!-- rib bands wrapping round the sides -->
        ${pair('M99 190 C95 205 99 220 111 231 L118 226 C108 217 104 205 106 194 Z', F.L, F.R)}
        ${pair('M104 214 C102 228 107 242 119 251 L124 245 C114 237 110 227 111 217 Z', F.L2, F.R2)}
        ${pair('M110 237 C110 250 116 261 128 267 L131 259 C122 254 118 246 117 240 Z', F.L, F.R)}
        ${pair('M101 197 C100 208 104 218 112 226', S.HI, S.RIM)}${pair('M106 220 C106 231 111 240 119 247', S.GLINT)}
        <!-- segmented abdomen -->
        ${pair('M124 221 L147.5 225 L147.5 238 L126 236 Z', F.L, F.R)}
        ${pair('M126 240 L147.5 242 L147.5 254 L128 252 Z', F.L2, F.R2)}
        ${pair('M128 256 L147.5 258 L147.5 269 L132 267 Z', F.L, F.R)}
        ${pair('M126 237.5 L147 239.5 M128 253.5 L147 255.5', S.GLOW)}
        ${grooves('M130 229 L144 231')}${grooves('M132 246 L144 247')}
        <!-- pectoral lamellae -->
        ${pair('M115 145 L148 149 L148 172 L118 168 L103 159 Z', F.L, F.R)}
        ${pair('M105 165 L148 176 L148 196 L120 192 L101 179 Z', F.L2, F.R2)}
        ${pair('M103 184 L148 200 L148 214 L124 212 L105 198 Z', F.L, F.R)}
        ${pair('M104 166 L147 176.5 M102 185 L147 200.5', S.GLOW)}
        ${grooves('M116 152 L142 155')}${grooves('M112 172 L140 181')}${grooves('M112 192 L140 203')}
        ${rivets([[109, 158], [119, 151], [106, 176], [108, 195], [140, 165], [141, 190]])}
        ${pair('M116 146 L147 150', S.HI, S.RIM)}${pair('M106 166 L121 170', S.GLINT)}
        <!-- sternum keel with vents -->
        ${path('M145.5 146 L154.5 146 L156.5 221 L150 234 L143.5 221 Z', F.C)}
        ${[156, 166, 176, 186, 196, 206].map((y) => path(`M147.5 ${y} L152.5 ${y}`, S.GLOW)).join('')}
        ${path('M147 148 L146 218', S.HI)}
        <!-- waist: exposed spine and pistons -->
        ${pair('M120 262 L133 270 L131 285 L118 281 Z', F.M)}
        ${pair('M123 268 L128 282', 'fill="none" stroke="#8a93a6" stroke-width="2" stroke-linecap="round"')}
        <!-- belt and pelvis -->
        ${path('M117 270 L183 270 L187 287 L150 293 L113 287 Z', F.D)}
        ${grooves('M120 279 L180 279')}
        ${path('M137 286 L163 286 L159 307 L150 314 L141 307 Z', F.L)}${path('M150 287 L150 313', S.GROOVE)}
        ${pair('M109 281 L132 290 L128 309 L105 301 Z', F.L2, F.R2)}${rivets([[114, 286], [126, 293]])}`;
    }

    function pauldron() {
      return `
        ${circ(92, 170, 11, F.M)}
        ${pair('M54 178 C50 150 68 130 96 128 C114 128 126 138 128 152 C114 156 98 164 84 182 L66 193 Z', F.L, F.R)}
        ${pair('M57 170 C57 150 73 136 96 134 C108 134 118 140 122 148 C108 141 92 141 80 148 C70 154 62 162 57 170 Z', F.L2, F.R2)}
        ${pair('M61 178 C65 162 77 150 95 147 C105 146 113 150 117 156 C105 152 93 154 83 160 C73 166 65 172 61 178 Z', F.L, F.R)}
        ${pair('M67 187 C71 175 81 165 95 161 C103 159 109 161 113 165 C103 165 93 169 85 175 C77 181 71 185 67 187 Z', F.L2, F.R2)}
        ${pair('M57 168 C58 150 73 135 96 132', S.HI, S.RIM)}${pair('M62 177 C66 162 78 150 95 147', S.GLINT)}
        ${rivets([[64, 153], [74, 142], [88, 136], [104, 135], [116, 141]], 1.4)}`;
    }

    function arms() {
      // left (viewer's left) is lit; right is mirrored and shadowed
      const upper = `
        ${pair('M72 182 L102 188 L94 248 L62 242 Z', F.M)}
        ${pair('M78 189 L99 194 L92 237 L72 233 Z', F.L, F.R)}
        ${pair('M69 187 L78 189 L72 234 L62 230 Z', F.L2, F.R2)}
        ${pair('M76 204 L97 208 M75 219 L95 222', S.GROOVE)}${pair('M79 191 L73 231', S.HI, S.RIM)}
        ${rivets([[81, 196], [94, 199], [77, 228]])}`;
      const elbow = `
        ${circ(76, 251, 12, F.K)}
        ${pair('M66 255 Q76 266 86 256', S.GLOW)}
        ${pair('M61 243 L81 246 L75 263 L57 256 Z', F.L2, F.R2)}`;
      const fore = `
        ${pair('M58 253 L97 259 L81 321 L40 313 Z', F.M)}
        ${pair('M64 258 L93 263 L81 313 L50 307 Z', F.L, F.R)}
        ${pair('M51 257 L63 259 L50 307 L39 301 Z', F.L2, F.R2)}
        ${pair('M68 268 L90 272 M64 284 L86 288 M60 300 L81 304', S.GROOVE)}
        ${pair('M78 262 L66 309', 'fill="none" stroke="#05060a" stroke-width="1.4"')}
        ${pair('M65 260 L52 305', S.HI, S.RIM)}${rivets([[70, 264], [88, 268], [56, 302], [75, 308]])}
        ${pair('M43 311 L81 319 L77 328 L41 322 Z', F.K)}${pair('M46 318 L76 324', S.GLOW)}`;
      const blades = `
        ${path('M246 250 C276 262 292 302 277 356 L268 343 C277 307 266 281 243 266 Z', F.C)}
        ${path('M247 254 C272 266 284 300 274 344', S.HI)}
        ${path('M239 283 C259 293 268 316 261 344 L253 333 C257 314 251 301 237 295 Z', F.Cr)}
        ${path('M236 244 C252 241 263 250 268 262 L258 262 C252 254 245 251 237 253 Z', F.Cr)}`;
      return upper + elbow + fore + blades;
    }

    function hands() {
      const palmL = `
        ${path('M40 320 L77 326 L73 351 L44 349 Z', F.L)}
        ${path('M46 330 L72 334 L70 346 L47 344 Z', F.L2)}${groove('M47 337 L71 340')}${rivet(52, 331)}${rivet(68, 334)}`;
      const fingersL = [
        finger(47, 349, 112, [9, 7.5, 10], 5.2, 7, true),
        finger(55, 350, 100, [10, 8, 11], 5.4, 7, true),
        finger(63, 350, 90, [10, 8, 11], 5.4, 7, true),
        finger(70, 349, 76, [8.5, 7, 9.5], 5, 6, true),
        finger(42, 330, 170, [8, 7, 9], 5.2, -14, true),
      ].join('');
      const palmR = `
        ${path(mirD('M40 320 L77 326 L73 351 L44 349 Z'), F.R)}
        ${path(mirD('M46 330 L72 334 L70 346 L47 344 Z'), F.R2)}${groove(mirD('M47 337 L71 340'))}${rivet(248, 331)}${rivet(232, 334)}`;
      const fingersR = [
        finger(253, 349, 60, [9, 7, 9], 5.2, 34, false),
        finger(245, 350, 72, [10, 8, 10], 5.4, 36, false),
        finger(237, 350, 84, [10, 8, 10], 5.4, 38, false),
        finger(230, 349, 96, [8.5, 7, 9], 5, 36, false),
        finger(258, 330, 20, [8, 7, 9], 5.2, 40, false),
      ].join('');
      return `<g class="handL" style="transform-origin:60px 322px">${palmL}${fingersL}</g><g class="handR" style="transform-origin:240px 322px">${palmR}${fingersR}</g>`;
    }

    function legs() {
      return `
        ${circ(128, 302, 10, F.K)}
        ${pair('M118 298 L152 306 L138 392 L104 384 Z', F.M)}
        ${pair('M122 305 L148 311 L139 360 L118 356 Z', F.L, F.R)}
        ${pair('M116 358 L138 362 L134 388 L110 384 Z', F.L2, F.R2)}
        ${pair('M107 303 L120 304 L112 380 L101 374 Z', F.L2, F.R2)}
        ${pair('M126 318 L144 322 M124 334 L142 338 M122 346 L139 350', S.GROOVE)}
        ${pair('M123 307 L119 352', S.HI, S.RIM)}${pair('M108 306 L102 372', S.GLINT)}
        ${rivets([[127, 312], [143, 316], [121, 352], [113, 362]])}
        ${pair('M110 356 L138 359', S.GLOW)}
        <!-- knee -->
        ${pair('M101 381 L137 387 L135 404 L120 415 L99 403 Z', F.L, F.R)}
        ${pair('M106 388 L131 392 L129 402 L119 409 L104 400 Z', F.L2, F.R2)}
        ${pair('M100 404 L120 416 L135 405', S.GLOW)}${rivet(118, 396)}${rivet(182, 396)}
        <!-- shin and calf -->
        ${pair('M100 405 L135 411 L122 483 L93 479 Z', F.M)}
        ${pair('M108 411 L131 415 L121 471 L104 467 Z', F.L, F.R)}
        ${pair('M97 410 L107 412 L100 473 L93 471 Z', F.L2, F.R2)}
        ${pair('M119 414 L112 468', 'fill="none" stroke="#05060a" stroke-width="1.3"')}${pair('M120 414.5 L113 468', S.GLINT)}
        ${pair('M109 413 L104 463', S.HI, S.RIM)}${pair('M108 430 L128 434 M106 448 L125 452', S.GROOVE)}
        ${rivets([[112, 420], [127, 423], [108, 462]])}
        <!-- ankle and foot -->
        ${pair('M94 477 L123 481 L123 490 L94 488 Z', F.K)}${pair('M96 484 L121 487', S.GLOW)}
        ${pair('M90 486 L125 490 L131 503 L70 507 L74 495 Z', F.L2, F.R2)}
        ${pair('M76 494 L92 488 L95 504 L72 506 Z', F.L, F.R)}${pair('M82 496 L86 504 M89 494 L92 504', S.GROOVE)}
        ${pair('M91 487 L124 491', S.HI, S.RIM)}`;
    }

    function figure() {
      return `<g class="fig" style="transform-origin:150px 505px">
        <ellipse cx="150" cy="507" rx="100" ry="9" fill="#000" opacity=".65" filter="url(#${p}soft)"/>
        ${legs()}${arms()}${torso()}${pauldron()}${neck()}${head()}${hands()}
        <circle class="spark" cx="268" cy="300" r="1.2" fill="#ffd2b0"/><circle class="spark" cx="150" cy="200" r="1" fill="#ffb08a" style="animation-delay:-1s"/>
      </g>`;
    }
    return figure();
  },
};
