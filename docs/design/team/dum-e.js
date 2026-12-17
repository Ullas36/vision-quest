// Dum-E: platform and release. A heavy, slightly battered industrial arm on a tracked base: yellow box-section
// booms, hydraulic rams, cable runs, hazard stripes, a camera on the wrist and a two-finger gripper.
VQArt.characters['dum-e'] = {
  name: 'Dum-E', role: 'Platform & Release', order: 5,
  bust: '130 60 160 160', tileBust: '150 70 130 160',
  desc: 'A heavy industrial arm on a tracked base. Yellow box-section booms with lightening holes, hydraulic rams, bundled cables and hazard stripes, a wrist camera and a two-finger gripper. A little battered, very keen.',
  bustDesc: 'The wrist camera, the gripper fingers, the wrist motor and the forearm ram.',
  notes: ['Each boom has its own ram, bolts, cable run and scuffs', 'The arm sways at the shoulder and elbow; the gripper opens and closes', 'The camera eye blinks; the base status light pulses'],
  tileFull: '0 0 300 520',
  palette: {
    rim: '#ffe08a', glow: '#7fd1ff', haze: '#e9c46a', ink: '#14110a', black: '#121008',
    hi: '#fffbe6', glint: '#fff0b8', seed: 41, smoke: [0.6, 0.55, 0.42],
    grad: {
      L: ['#fff3bf', '#f2c84a', '#a8801c', '#c89a2a', '#f7dc8a'],
      L2: ['#e8c25a', '#9a7418', '#4a360a'],
      R: ['#d9a83a', '#7a5a12', '#4a360a', '#ffe08a'],
      R2: ['#a8801c', '#3a2a06', '#c8a040'],
      D: ['#4a4f5c', '#121419'],
      Mech: ['#1c1f26', '#2c303a', '#0e1014'],
      Chrome: ['#ffffff', '#c9d0dc', '#5a6272', '#b8c0cc', '#eef2f8'],
      ChromeR: ['#c9d0dc', '#4a505e', '#2a2e38', '#ffe08a'],
      B: ['#7a8090', '#3a3e48', '#16181e', '#22252c', '#5a606e'],
      B2: ['#4a4f5c', '#16181e', '#8a7440'],
      Core: ['#ffffff', '#bfe9ff', '#3fa8f0', '#0b2c4d'],
      Bg: ['#3a3426', '#18150e', '#070604'],
    },
    extraDefs: (p) => `
      <pattern id="${p}haz" width="10" height="10" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="10" height="10" fill="#f2c84a"/><rect width="5" height="10" fill="#16140c"/></pattern>
      <pattern id="${p}scuff" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M4 8 l6 -2 M20 30 l9 1 M30 12 l3 4 M10 26 l2 6" stroke="#4a360a" stroke-width=".8" opacity=".55"/></pattern>`,
  },
  css: `
    .de-shoulder { transform-origin: 150px 412px; animation: deS 7s ease-in-out infinite; }
    .de-elbow { animation: deE 7s ease-in-out infinite; }
    .de-wrist { animation: deW 7s ease-in-out infinite; }
    .de-fA { animation: deFA 2.6s ease-in-out infinite; }
    .de-fB { animation: deFB 2.6s ease-in-out infinite; }
    @keyframes deS { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-4deg); } }
    @keyframes deE { 0%,100% { transform: rotate(0); } 50% { transform: rotate(7deg); } }
    @keyframes deW { 0%,100% { transform: rotate(0); } 40% { transform: rotate(-10deg); } 70% { transform: rotate(6deg); } }
    @keyframes deFA { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-16deg); } }
    @keyframes deFB { 0%,100% { transform: rotate(0); } 50% { transform: rotate(16deg); } }
  `,
  draw(c) {
    const { F, S, u, id, path, groove, rivet } = c;
    const bolts = (pts, r = 1.6) => pts.map(([x, y]) => rivet(x, y, r)).join('');
    const scuff = (d) => path(d, `fill="url(#${id('scuff')})"`);
    const haz = (d) => path(d, `fill="url(#${id('haz')})" stroke="#14110a" stroke-width="1"`);

    // A box-section boom drawn pointing up from (0,0), length len, width w.
    const boom = (len, w, lit = true) => {
      const h = w / 2;
      const holes = [];
      for (let y = -len + 34; y < -26; y += 30) holes.push(y);
      return `
        ${path(`M${-h} 0 L${-h + 2} ${-len} L${h - 2} ${-len} L${h} 0 Z`, F.L)}
        ${path(`M${h * .2} 0 L${h * .2} ${-len} L${h - 2} ${-len} L${h} 0 Z`, F.R)}
        ${path(`M${-h + 5} -18 L${-h + 6} ${-len + 18} L${h * .2 - 3} ${-len + 18} L${h * .2 - 3} -18 Z`, F.L2)}
        ${scuff(`M${-h} 0 L${-h + 2} ${-len} L${h - 2} ${-len} L${h} 0 Z`)}
        ${holes.map((y) => `<ellipse cx="${(-h + h * .2) / 2 + 1}" cy="${y}" rx="${(h * .5).toFixed(1)}" ry="8" ${F.D}/><path d="M${(-h + h * .2) / 2 + 1 - h * .5 + 1} ${y} A${(h * .5).toFixed(1)} 8 0 0 1 ${(-h + h * .2) / 2 + 1 + h * .5 - 1} ${y}" fill="none" stroke="#000" stroke-width="1.2" opacity=".6"/>`).join('')}
        ${path(`M${-h + 1} -4 L${-h + 3} ${-len + 4}`, S.HI)}${path(`M${h - 1} -4 L${h - 3} ${-len + 4}`, S.RIM)}
        ${groove(`M${-h + 3} -12 L${h - 3} -12`)}${groove(`M${-h + 3} ${-len + 12} L${h - 3} ${-len + 12}`)}
        ${bolts([[-h + 5, -6], [h - 5, -6], [-h + 6, -len + 6], [h - 6, -len + 6]])}`;
    };
    // A hydraulic ram from (x1,y1) to (x2,y2): dark cylinder then chrome rod
    const ram = (x1, y1, x2, y2, split = .55) => {
      const mx = x1 + (x2 - x1) * split, my = y1 + (y2 - y1) * split;
      return `
        <line x1="${x1}" y1="${y1}" x2="${mx}" y2="${my}" stroke="#14110a" stroke-width="10" stroke-linecap="round"/>
        <line x1="${x1}" y1="${y1}" x2="${mx}" y2="${my}" stroke="${u('B')}" stroke-width="8" stroke-linecap="round"/>
        <line x1="${mx}" y1="${my}" x2="${x2}" y2="${y2}" stroke="#14110a" stroke-width="5"/>
        <line x1="${mx}" y1="${my}" x2="${x2}" y2="${y2}" stroke="${u('Chrome')}" stroke-width="3.4"/>
        <circle cx="${x1}" cy="${y1}" r="4" ${F.D}/><circle cx="${x2}" cy="${y2}" r="3.4" ${F.D}/>`;
    };
    const motor = (r) => `
      <circle r="${r}" ${F.B}/><circle r="${r * .72}" ${F.D}/><circle r="${r * .42}" ${F.L2}/>
      ${Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4; return rivet(Math.cos(a) * r * .86, Math.sin(a) * r * .86, 1.4); }).join('')}
      <path d="M${-r * .7} ${-r * .3} A${r * .72} ${r * .72} 0 0 1 ${r * .3} ${-r * .7}" fill="none" stroke="#fff" stroke-width="1" opacity=".5"/>`;

    const base = `
      <ellipse cx="150" cy="504" rx="112" ry="9" fill="#000" opacity=".7" filter="url(#${id('soft')})"/>
      <!-- tracks -->
      ${[0, 1].map((side) => {
        const x = side ? 196 : 52;
        return `${path(`M${x} 470 L${x + 52} 470 C${x + 62} 470 ${x + 62} 500 ${x + 52} 500 L${x} 500 C${x - 10} 500 ${x - 10} 470 ${x} 470 Z`, F.M)}
          ${Array.from({ length: 9 }, (_, i) => `<rect x="${x - 4 + i * 7}" y="497" width="4" height="4" fill="#2c303a"/>`).join('')}
          ${[x + 4, x + 26, x + 48].map((cx) => `<circle cx="${cx}" cy="485" r="9" ${F.B}/><circle cx="${cx}" cy="485" r="3.4" ${F.D}/>`).join('')}`;
      }).join('')}
      <!-- chassis -->
      ${path('M60 440 L240 440 L248 474 L52 474 Z', F.B)}
      ${path('M150 440 L240 440 L248 474 L150 474 Z', F.B2)}
      ${haz('M58 462 L242 462 L245 474 L55 474 Z')}
      ${path('M74 446 L112 446 L112 458 L74 458 Z', F.D)}${[0, 1, 2, 3, 4].map((i) => `<rect x="${77 + i * 7}" y="448" width="4" height="8" fill="#0a0b0e"/>`).join('')}
      <rect x="190" y="446" width="30" height="12" rx="2" fill="#0a0c10" stroke="#14110a"/>
      <circle cx="198" cy="452" r="2.6" fill="#5cc28a" class="innerglow"/><circle cx="206" cy="452" r="2.6" fill="#e9c46a" class="blink"/><circle cx="214" cy="452" r="2.6" fill="#2a2e38"/>
      ${bolts([[64, 444], [236, 444], [120, 444], [180, 444]])}
      ${path('M60 441 L240 441', S.HI)}
      <!-- turntable -->
      ${path('M104 428 C104 420 196 420 196 428 L196 440 L104 440 Z', F.D)}
      <ellipse cx="150" cy="428" rx="46" ry="7" ${F.L2}/>
      ${Array.from({ length: 10 }, (_, i) => rivet(108 + i * 9.3, 432 + Math.sin(i / 9 * Math.PI) * 4, 1.2)).join('')}
      <!-- shoulder housing -->
      ${path('M120 426 L126 398 L174 398 L180 426 Z', F.L)}${path('M150 398 L174 398 L180 426 L150 426 Z', F.R)}
      ${haz('M122 418 L178 418 L180 426 L120 426 Z')}
      <!-- cable from base up the boom -->
      <path d="M180 440 C204 430 196 404 178 392" fill="none" stroke="#0a0b0e" stroke-width="6" stroke-linecap="round"/>
      <path d="M180 440 C204 430 196 404 178 392" fill="none" stroke="#3a3e48" stroke-width="3.6" stroke-linecap="round"/>`;

    // shoulder at (150,412): lower boom leans left ~ -20deg, length 160 -> elbow
    // elbow: forearm rotates to point up-right, length 120 -> wrist
    const arm = `
      <g class="de-shoulder">
        ${ram(176, 420, 120, 330)}
        <g transform="translate(150 412) rotate(-22)">
          ${boom(160, 34)}
          <!-- cable run with ties -->
          <path d="M14 -10 C22 -60 20 -110 12 -150" fill="none" stroke="#0a0b0e" stroke-width="5"/>
          <path d="M14 -10 C22 -60 20 -110 12 -150" fill="none" stroke="#2c303a" stroke-width="3"/>
          ${[-40, -80, -120].map((y) => `<rect x="14" y="${y}" width="8" height="3" rx="1" fill="#e9c46a" transform="rotate(4 18 ${y})"/>`).join('')}
          <g transform="translate(0 -160)">
            <g class="de-elbow">
              <g transform="rotate(70)">
                ${boom(130, 28)}
                ${ram(-10, -16, -8, -96, .5)}
                <g transform="translate(0 -130)">
                  <g class="de-wrist">
                    <!-- wrist motor, camera, gripper; points along local -y -->
                    <g transform="rotate(80)">
                      <rect x="-15" y="-34" width="30" height="30" rx="5" ${F.B}/>
                      ${path('M-15 -24 L15 -24', S.GROOVE)}${path('M-14 -31 L-14 -6', S.HI)}
                      ${bolts([[-10, -29], [10, -29], [-10, -9], [10, -9]], 1.3)}
                      <!-- camera -->
                      <g transform="translate(-14 -26)">
                        <rect x="-13" y="-8" width="16" height="15" rx="3" ${F.D}/>
                        <circle cx="-5" cy="-.5" r="5.5" fill="#0a0c10" stroke="#3a3e48"/>
                        <circle cx="-5" cy="-.5" r="2.8" fill="#7fd1ff" class="blink" filter="url(#${id('glow')})"/>
                        <circle cx="-6.2" cy="-1.8" r="1" fill="#fff"/>
                      </g>
                      <!-- gripper -->
                      <rect x="-11" y="-46" width="22" height="13" rx="2" ${F.L}/>${path('M-11 -40 L11 -40', S.GROOVE)}
                      <g class="de-fA" style="transform-origin:-6px -46px">
                        ${path('M-10 -46 L-3 -46 L-6 -66 L-2 -80 L-8 -82 L-14 -66 Z', F.C)}${path('M-12 -66 L-7 -80', 'stroke="#fff" stroke-width=".8"')}
                        ${[-56, -64, -72].map((y) => `<path d="M-6 ${y} L-3 ${y + 1}" stroke="#14110a" stroke-width="1"/>`).join('')}
                      </g>
                      <g class="de-fB" style="transform-origin:6px -46px">
                        ${path('M10 -46 L3 -46 L6 -66 L2 -80 L8 -82 L14 -66 Z', F.Cr)}
                        ${[-56, -64, -72].map((y) => `<path d="M6 ${y} L3 ${y + 1}" stroke="#14110a" stroke-width="1"/>`).join('')}
                      </g>
                    </g>
                    <g>${motor(15)}</g>
                  </g>
                </g>
              </g>
            </g>
            <g>${motor(22)}</g>
            <circle r="5" fill="#e9c46a" opacity=".85"/>
          </g>
        </g>
        <g transform="translate(150 412)">${motor(26)}</g>
      </g>`;

    return `<g transform="translate(150 505) scale(1.15) translate(-150 -505)">${base}${arm}</g>`;
  },
};
