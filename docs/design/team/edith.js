// Edith: principal reviewer. A pair of tactical glasses floating over the work: heavy gunmetal frames with
// sensors and hinge screws, a live HUD in each lens, two review drones, and a scan beam reading a page of code.
VQArt.characters.edith = {
  name: 'Edith', role: 'Principal Reviewer', order: 7,
  bust: '30 150 240 240', tileBust: '40 170 220 140',
  desc: 'Tactical glasses floating over the work. Heavy gunmetal frames with sensors, vents and hinge screws, a live heads-up display in each lens, two review drones on patrol, and a scan beam reading a page of code below.',
  bustDesc: 'The lens HUDs: target reticle, review checklist, threat bars, and the frame hardware.',
  notes: ['The frame is built from separate machined pieces: rims, bridge, hinges, temple arms', 'Each lens shows a different HUD; a scan line sweeps both', 'Drones hover and blink; the beam highlights lines of code as it reads'],
  palette: {
    rim: '#56cfe1', glow: '#bff3fa', haze: '#56cfe1', ink: '#05080b', black: '#06090c',
    hi: '#f2fdff', glint: '#cfeef4', seed: 61, smoke: [0.4, 0.55, 0.62],
    grad: {
      L: ['#c8d4dc', '#6c7c88', '#26303a', '#36424e', '#8494a2'],
      L2: ['#8a9aa8', '#3a4652', '#151b22'],
      R: ['#5c6c78', '#1e262e', '#1a2430', '#56cfe1'],
      R2: ['#3a4652', '#121820', '#3aa8bc'],
      D: ['#34404c', '#0a0e12'],
      Mech: ['#141a20', '#222a32', '#0a0e12'],
      Chrome: ['#ffffff', '#c8d4dc', '#4a5662', '#b0c0ca', '#eef4f8'],
      ChromeR: ['#c8d4dc', '#4a5662', '#26303a', '#56cfe1'],
      A: [['#bff3fa', 0.22], ['#56cfe1', 0.14], ['#1a5a68', 0.26]],
      Core: ['#ffffff', '#bff3fa', '#56cfe1', '#0a2a32'],
      Bg: ['#1a2a34', '#0a1218', '#030507'],
    },
    extraDefs: (p) => `
      <clipPath id="${p}lens"><path d="M58 224 C58 214 66 210 78 210 L128 212 C136 212 140 218 139 228 L135 260 C133 270 126 276 116 276 L82 276 C68 276 61 268 59 258 Z"/><path d="M242 224 C242 214 234 210 222 210 L172 212 C164 212 160 218 161 228 L165 260 C167 270 174 276 184 276 L218 276 C232 276 239 268 241 258 Z"/></clipPath>
      <linearGradient id="${p}beam" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#56cfe1" stop-opacity=".35"/><stop offset="1" stop-color="#56cfe1" stop-opacity=".04"/></linearGradient>
      <linearGradient id="${p}sheen" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset=".35" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`,
  },
  css: `
    .ed-scan { --scan: 60px; animation: scan 3.2s ease-in-out infinite; }
    .ed-read { --scan: 64px; animation: scan 4.4s ease-in-out infinite; }
    .ed-ret { transform-box: fill-box; transform-origin: center; animation: spin 6s linear infinite; }
    .ed-rotor { transform-box: fill-box; transform-origin: center; animation: rotor .25s linear infinite; }
    @keyframes rotor { from { transform: scaleX(1); } 50% { transform: scaleX(.2); } to { transform: scaleX(1); } }
    .ed-drone1 { animation: bob 4s ease-in-out infinite; }
    .ed-drone2 { animation: bob 5s ease-in-out infinite reverse; }
  `,
  draw(c) {
    const { F, S, u, id, path, pair, groove, grooves, circ, rivet, rivets, mirD } = c;
    const LENS = 'M58 224 C58 214 66 210 78 210 L128 212 C136 212 140 218 139 228 L135 260 C133 270 126 276 116 276 L82 276 C68 276 61 268 59 258 Z';
    const RIMD = 'M50 222 C50 206 62 200 78 200 L130 202 C144 202 150 212 148 228 L144 262 C141 278 130 286 116 286 L82 286 C62 286 52 274 51 260 Z';
    const CY = '#bff3fa';
    const txt = (x, y, w, o = .7, col = CY) => `<rect x="${x}" y="${y}" width="${w}" height="2.2" rx="1.1" fill="${col}" opacity="${o}"/>`;

    // page of code on the floor, in perspective
    const page = `
      <path d="M66 486 L234 486 L206 418 L94 418 Z" fill="#0b1620" stroke="#2a4a56" stroke-width="1.2"/>
      ${Array.from({ length: 9 }, (_, i) => {
        const t = i / 8, y = 424 + t * 56, l = 96 - t * 26 + 6, r = 204 + t * 26 - 6;
        const w = (r - l) * (0.3 + ((i * 37) % 50) / 100);
        return `<rect x="${(l + ((i * 13) % 4) * 4).toFixed(1)}" y="${y.toFixed(1)}" width="${w.toFixed(1)}" height="${(2 + t * 1.4).toFixed(1)}" rx="1" fill="${i === 5 ? '#e5383b' : '#56cfe1'}" opacity="${i === 5 ? .85 : .45}"/>`;
      }).join('')}
      <g class="ed-read"><rect x="70" y="420" width="160" height="5" fill="#bff3fa" opacity=".35"/></g>
      <path d="M100 280 L66 486 L234 486 L200 280 Z" fill="url(#${id('beam')})"/>
      <ellipse cx="150" cy="500" rx="100" ry="7" fill="#000" opacity=".6" filter="url(#${id('soft')})"/>`;

    // floating review panel above
    const panel = `
      <g class="bob" style="animation-duration:6s">
        <path d="M70 70 L230 70 L230 168 L70 168 Z" fill="rgba(10,40,50,.55)" stroke="#56cfe1" stroke-width="1.3" filter="url(#${id('glow')})"/>
        <path d="M70 70 L230 70 L230 84 L70 84 Z" fill="rgba(86,207,225,.18)"/>
        ${txt(78, 76, 40, .9)}${txt(190, 76, 32, .5)}
        ${[0, 1, 2, 3, 4, 5].map((i) => {
          const y = 94 + i * 12, ok = i !== 3;
          return `${txt(80, y, 28 + ((i * 23) % 60), .55)}
            ${ok ? `<path d="M206 ${y - 2} L210 ${y + 2} L218 ${y - 5}" fill="none" stroke="#5cc28a" stroke-width="1.8" stroke-linecap="round" class="innerglow"/>`
                 : `<path d="M207 ${y - 4} L215 ${y + 4} M215 ${y - 4} L207 ${y + 4}" stroke="#e5383b" stroke-width="1.8" stroke-linecap="round" class="blink"/>`}`;
        }).join('')}
        <rect x="76" y="128" width="120" height="10" fill="rgba(229,56,59,.18)"/>
        <g class="scan" style="--scan:94px"><rect x="70" y="72" width="160" height="2" fill="#bff3fa"/></g>
        ${[[70, 70], [230, 70], [70, 168], [230, 168]].map(([x, y]) => `<path d="M${x + (x < 150 ? 0 : -8)} ${y} l8 0 M${x} ${y + (y < 100 ? 0 : -8)} l0 8" stroke="#fff" stroke-width="1.6"/>`).join('')}
      </g>
      <path d="M150 168 L150 200" stroke="#56cfe1" stroke-width="1" stroke-dasharray="2 3" class="flow"/>`;

    const drone = (cx, cy, cls, s = 1) => `
      <g class="${cls}"><g transform="translate(${cx} ${cy}) scale(${s})">
        <path d="M-26 -4 L26 -4" stroke="#26303a" stroke-width="3"/>
        ${[-26, 26].map((x) => `<rect x="${x - 3}" y="-10" width="6" height="7" rx="1.5" ${F.D}/><g class="ed-rotor"><ellipse cx="${x}" cy="-11" rx="13" ry="1.8" fill="#bff3fa" opacity=".45"/></g>`).join('')}
        <path d="M-14 -6 C-14 -14 14 -14 14 -6 L12 6 C10 12 -10 12 -12 6 Z" ${F.L}/>
        <path d="M2 -12 C10 -12 14 -8 14 -6 L12 6 C11 10 6 11 2 11 Z" ${F.R}/>
        ${path('M-12 -7 C-10 -12 -2 -13 4 -12', S.HI)}
        <circle cx="0" cy="2" r="5" fill="#05080b" stroke="#34404c"/><circle cx="0" cy="2" r="2.6" fill="#56cfe1" class="blink" filter="url(#${id('glow')})"/>
        ${rivet(-9, -4, 1)}${rivet(9, -4, 1)}
        <path d="M-6 10 L-8 16 M6 10 L8 16" stroke="#34404c" stroke-width="1.6"/>
      </g></g>`;

    const glasses = `
      <!-- temple arms going back -->
      ${pair('M52 222 L34 214 L18 196 L22 190 L40 206 L54 210 Z', F.L2, F.R2)}
      ${pair('M22 190 L14 178 L18 175 L26 186 Z', F.D)}
      ${pair('M36 208 L22 194', S.GROOVE)}
      <!-- rims -->
      ${pair(RIMD, F.L, F.R)}
      ${pair('M54 224 C54 210 64 204 78 204 L130 206 C141 206 146 214 144 228', 'fill="none" stroke="#05080b" stroke-width="1"')}
      ${pair('M52 222 C52 208 63 201 78 201 L128 203', S.HI, S.RIM)}
      ${pair('M54 266 C58 278 68 284 82 284 L114 284', S.GLINT)}
      <!-- brow bar with vents and sensors -->
      ${pair('M60 198 L140 200 L144 208 L62 206 Z', F.D)}
      ${[0, 1, 2, 3, 4].map((i) => pair(`M${74 + i * 10} 201.5 L${80 + i * 10} 201.8`, 'stroke="#56cfe1" stroke-width="1.2" opacity=".75" class="innerglow"')).join('')}
      ${circ(60, 214, 4.2, F.D)}${circ(60, 214, 1.8, 'fill="#56cfe1" class="blink"')}
      <!-- bridge -->
      ${path('M144 220 C146 210 154 210 156 220 L156 228 C154 222 146 222 144 228 Z', F.C)}
      ${path('M146 216 C148 212 152 212 154 216', 'fill="none" stroke="#fff" stroke-width=".8"')}
      ${pair('M140 240 L146 246 L144 252 L138 248 Z', F.D)}
      <!-- hinges -->
      ${pair('M46 214 L56 212 L58 232 L48 234 Z', F.M)}${rivets([[51, 218], [52, 228]], 1.4)}
      <!-- lenses -->
      ${pair(LENS, 'fill="rgba(20,70,84,.55)" stroke="#05080b" stroke-width="1"')}
      <g clip-path="url(#${id('lens')})">
        ${path(LENS, F.A)}${path(mirD(LENS), F.A)}
        <!-- left lens: target reticle and threat bars -->
        <g class="ed-ret"><circle cx="98" cy="244" r="18" fill="none" stroke="${CY}" stroke-width="1" stroke-dasharray="8 4 2 4"/></g>
        <circle cx="98" cy="244" r="9" fill="none" stroke="#56cfe1" stroke-width="1.2"/>
        <path d="M98 230 L98 236 M98 252 L98 258 M84 244 L90 244 M106 244 L112 244" stroke="${CY}" stroke-width="1.2"/>
        <circle cx="98" cy="244" r="2" fill="#e5383b" class="blink"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="66" y="${226 + i * 8}" width="${6 + i * 3}" height="3" fill="${i === 3 ? '#e5383b' : '#56cfe1'}" opacity=".8"/>`).join('')}
        ${txt(116, 226, 16, .6)}${txt(116, 262, 14, .5)}
        <!-- right lens: review checklist -->
        ${[0, 1, 2, 3].map((i) => `${txt(172, 222 + i * 12, 34 - (i % 2) * 10, .6)}${i === 2 ? `<path d="M213 ${219 + i * 12} L219 ${225 + i * 12} M219 ${219 + i * 12} L213 ${225 + i * 12}" stroke="#e5383b" stroke-width="1.5"/>` : `<path d="M212 ${222 + i * 12} L215 ${225 + i * 12} L221 ${218 + i * 12}" fill="none" stroke="#5cc28a" stroke-width="1.5"/>`}`).join('')}
        <path d="M172 268 L184 262 L192 266 L204 256 L228 258" fill="none" stroke="#56cfe1" stroke-width="1"/>
        <g class="ed-scan"><rect x="50" y="210" width="200" height="2.4" fill="#e6fbff" opacity=".8"/></g>
        ${path(LENS, `fill="url(#${id('sheen')})"`)}${path(mirD(LENS), `fill="url(#${id('sheen')})"`)}
      </g>
      ${pair('M64 220 C66 214 72 212 80 212', 'fill="none" stroke="#fff" stroke-width="1.2" opacity=".6"')}`;

    return `
      ${page}${panel}
      <g class="fig" style="transform-origin:150px 250px">
        <g class="bob" style="animation-duration:5.5s">${glasses}</g>
      </g>
      ${drone(54, 360, 'ed-drone1', 1.1)}${drone(246, 340, 'ed-drone2', .95)}
      <path d="M54 372 L96 418" stroke="#56cfe1" stroke-width=".8" stroke-dasharray="2 3" opacity=".6" class="flow"/>
      <path d="M246 352 L206 418" stroke="#56cfe1" stroke-width=".8" stroke-dasharray="2 3" opacity=".6" class="flow"/>`;
  },
};
