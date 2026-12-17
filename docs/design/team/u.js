// U: QA and test. A slim white precision arm on a round pedestal with green joint rings, probing a circuit board
// on a test stand. A status panel on the pedestal ticks off results as the probe moves.
VQArt.characters.u = {
  name: 'U', role: 'QA & Test', order: 6,
  bust: '140 180 170 170', tileBust: '160 196 120 150',
  desc: 'A slim white precision arm on a round pedestal, with green joint rings, cable sleeves and a multi-tool head. Its probe tests a circuit board on a stand while a panel on the pedestal ticks off the results.',
  bustDesc: 'The tool head with its probe and scanner, the board under test and the trace lights.',
  notes: ['Smooth white shells with green rings: clean and clinical, unlike Dum-E', 'The probe moves between test points; board LEDs answer', 'The status panel shows pass, pass, fail'],
  tileFull: '0 0 300 520',
  palette: {
    rim: '#5cc28a', glow: '#9dffc8', haze: '#5cc28a', ink: '#0e1612', black: '#0c120f',
    hi: '#ffffff', glint: '#e6f6ee', seed: 52, smoke: [0.45, 0.6, 0.52],
    grad: {
      L: ['#ffffff', '#eef3f0', '#b9c6bf', '#cdd8d2', '#f6faf8'],
      L2: ['#e2ebe6', '#a4b2ab', '#6a7a72'],
      R: ['#d2ddd7', '#8a9a92', '#5e6c66', '#7dffb4'],
      R2: ['#a4b2ab', '#56645e', '#5cc28a'],
      D: ['#3a4a44', '#0e1612'],
      Mech: ['#1a2420', '#26332e', '#0c120f'],
      Chrome: ['#ffffff', '#c9d6d0', '#5a6a64', '#b8c8c0', '#eef6f2'],
      ChromeR: ['#c9d6d0', '#4a5a54', '#26332e', '#7dffb4'],
      A: ['#c8ffe0', '#5cc28a', '#2a7a52', '#1a5a3a', '#7ee0a8'],
      A2: ['#5cc28a', '#1a5a3a', '#0c2a1c'],
      B: ['#4a5a54', '#26332e', '#121a16', '#1a2420', '#3a4a44'],
      B2: ['#2e3c36', '#121a16', '#3a8a62'],
      Core: ['#ffffff', '#c8ffe0', '#5cc28a', '#0c2a1c'],
      Bg: ['#1e3229', '#0c1612', '#040806'],
    },
    extraDefs: (p) => `
      <pattern id="${p}pcb" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M0 4 L6 4 L9 7 L14 7 M4 14 L4 10 L8 10" fill="none" stroke="#7ee0a8" stroke-width=".6" opacity=".5"/><circle cx="9" cy="7" r=".9" fill="#d8c070"/></pattern>`,
  },
  css: `
    .u-sh { transform-origin: 112px 410px; animation: uS 6s ease-in-out infinite; }
    .u-el { animation: uE 6s ease-in-out infinite; }
    .u-wr { animation: uW 6s ease-in-out infinite; }
    @keyframes uS { 0%,100% { transform: rotate(0); } 50% { transform: rotate(4deg); } }
    @keyframes uE { 0%,100% { transform: rotate(0); } 50% { transform: rotate(-7deg); } }
    @keyframes uW { 0%,100% { transform: rotate(0); } 50% { transform: rotate(5deg); } }
    .u-led { animation: blink 1.3s steps(1) infinite; }
  `,
  draw(c) {
    const { F, S, u, id, path, groove, rivet } = c;
    // a rounded shell segment pointing up from (0,0)
    const shell = (len, w0, w1) => {
      const a = w0 / 2, b = w1 / 2;
      return `
        ${path(`M${-a} 0 C${-a - 2} ${-len * .4} ${-b - 2} ${-len * .7} ${-b} ${-len} L${b} ${-len} C${b + 2} ${-len * .7} ${a + 2} ${-len * .4} ${a} 0 Z`, F.L)}
        ${path(`M${a * .25} 0 C${b * .3} ${-len * .5} ${b * .3} ${-len * .8} ${b * .25} ${-len} L${b} ${-len} C${b + 2} ${-len * .7} ${a + 2} ${-len * .4} ${a} 0 Z`, F.R)}
        ${path(`M${-a + 4} -10 C${-a + 2} ${-len * .4} ${-b + 2} ${-len * .7} ${-b + 3} ${-len + 10}`, S.HI)}
        ${path(`M${a - 1} -8 C${a + 1} ${-len * .4} ${b + 1} ${-len * .7} ${b - 1} ${-len + 8}`, S.RIM)}
        ${groove(`M${-a + 3} ${-len * .3} L${a * .2} ${-len * .3}`)}${groove(`M${-b + 3} ${-len * .72} L${b * .2} ${-len * .72}`)}
        <rect x="${-a * .55}" y="${-len * .62}" width="${a * .6}" height="${len * .22}" rx="2" ${F.L2}/>
        ${[0, 1, 2].map((i) => `<rect x="${-a * .5 + 2}" y="${-len * .6 + 3 + i * len * .065}" width="${a * .45}" height="1.6" rx=".8" fill="#2e3c36" opacity=".7"/>`).join('')}`;
    };
    const ring = (r) => `
      <circle r="${r}" ${F.B}/><circle r="${r - 3}" fill="none" stroke="${u('A')}" stroke-width="3.2"/>
      <circle r="${r - 3}" fill="none" stroke="#c8ffe0" stroke-width=".7" stroke-dasharray="3 5" class="innerglow"/>
      <circle r="${r * .45}" ${F.L2}/><circle r="${r * .18}" fill="#0c120f"/>
      <path d="M${-r * .8} ${-r * .3} A${r * .85} ${r * .85} 0 0 1 ${r * .2} ${-r * .82}" fill="none" stroke="#fff" stroke-width="1" opacity=".6"/>`;

    const stand = `
      <!-- test stand and board under test -->
      ${path('M196 470 L276 470 L272 500 L200 500 Z', F.B)}${path('M226 470 L232 340 L240 340 L248 470 Z', F.B2)}
      ${path('M196 471 L276 471', S.HI)}
      <g transform="translate(220 334) rotate(-6)">
        <rect x="-48" y="-14" width="96" height="22" rx="2" fill="#0f3d28" stroke="#06140d" stroke-width="1.2"/>
        <rect x="-48" y="-14" width="96" height="22" rx="2" fill="url(#${id('pcb')})"/>
        <rect x="-38" y="-10" width="18" height="12" rx="1" fill="#1a1e24" stroke="#000"/>${[0, 1, 2, 3].map((i) => `<rect x="${-37 + i * 4.4}" y="2" width="1.4" height="3" fill="#c9c9c9"/>`).join('')}
        <rect x="-12" y="-9" width="12" height="10" rx="1" fill="#1a1e24" stroke="#000"/>
        <rect x="8" y="-8" width="6" height="8" rx="1" fill="#3a4a7a"/><rect x="18" y="-8" width="6" height="8" rx="1" fill="#7a3a3a"/>
        <circle cx="34" cy="-6" r="2.2" fill="#5cc28a" class="u-led"/><circle cx="40" cy="-6" r="2.2" fill="#e5383b" class="u-led" style="animation-delay:-.65s"/>
        ${[-30, -6, 20].map((x) => `<circle cx="${x}" cy="5" r="1.4" fill="#d8c070" stroke="#5a4a10" stroke-width=".4"/>`).join('')}
      </g>
      `;

    const pedestal = `
      <ellipse cx="112" cy="504" rx="80" ry="9" fill="#000" opacity=".7" filter="url(#${id('soft')})"/>
      ${path('M50 470 C50 460 174 460 174 470 L176 496 C176 506 48 506 48 496 Z', F.B)}
      <ellipse cx="112" cy="468" rx="62" ry="8" ${F.L2}/>
      ${path('M74 404 L150 404 L156 466 L68 466 Z', F.L)}${path('M112 404 L150 404 L156 466 L112 466 Z', F.R)}
      ${path('M76 408 L72 462', S.HI)}${path('M152 408 L156 462', S.RIM)}
      <!-- status panel -->
      <rect x="80" y="422" width="40" height="34" rx="3" fill="#06100b" stroke="#0e1612"/>
      ${[0, 1, 2].map((i) => `<rect x="85" y="${427 + i * 9}" width="18" height="3" rx="1.5" fill="#5cc28a" opacity=".55"/>`).join('')}
      <path d="M107 428 L109.5 430.5 L114 426" fill="none" stroke="#7dffb4" stroke-width="1.4"/>
      <path d="M107 437 L109.5 439.5 L114 435" fill="none" stroke="#7dffb4" stroke-width="1.4"/>
      <path d="M107 444 L113 450 M113 444 L107 450" stroke="#e5383b" stroke-width="1.4" class="u-led"/>
      ${[[78, 410], [146, 410], [74, 460], [150, 460]].map(([x, y]) => rivet(x, y, 1.4)).join('')}
      <!-- cable sleeve up the arm -->
      <path d="M150 440 C176 430 172 400 150 388" fill="none" stroke="#0c120f" stroke-width="6" stroke-linecap="round"/>
      <path d="M150 440 C176 430 172 400 150 388" fill="none" stroke="#3a8a62" stroke-width="3.6" stroke-linecap="round" stroke-dasharray="3 2"/>`;

    // shoulder at (112,410): upper shell leans right slightly, length 150 -> elbow; forearm points right/down to the board
    const arm = `
      <g class="u-sh">
        <g transform="translate(112 410) rotate(8)">
          ${shell(200, 34, 24)}
          <g transform="translate(0 -200)">
            <g class="u-el">
              <g transform="rotate(118)">
                ${shell(80, 24, 16)}
                <path d="M10 -8 C14 -30 13 -56 8 -72" fill="none" stroke="#3a8a62" stroke-width="2.4" stroke-dasharray="3 2"/>
                <g transform="translate(0 -80)">
                  <g class="u-wr">
                    <g transform="rotate(40)">
                      <!-- tool head: housing, scanner, probe -->
                      <rect x="-12" y="-26" width="24" height="24" rx="6" ${F.L}/>
                      ${path('M2 -26 L12 -26 L12 -2 L2 -2 Z', F.R)}
                      ${groove('M-10 -14 L10 -14')}
                      <rect x="-10" y="-36" width="9" height="11" rx="2" ${F.D}/><circle cx="-5.5" cy="-31" r="2.2" fill="#9dffc8" class="blink" filter="url(#${id('glow')})"/>
                      <rect x="1" y="-42" width="8" height="17" rx="2" ${F.L2}/>
                      ${path('M3 -42 L5 -62 L7 -42 Z', F.C)}
                      <path d="M5 -62 L5 -70" stroke="#c8ffe0" stroke-width="1.2"/>
                      <circle cx="5" cy="-71" r="2.4" fill="#9dffc8" filter="url(#${id('glow')})" class="innerglow"/>
                      <path d="M-5.5 -33 L-26 -80 L10 -84 Z" fill="#9dffc8" opacity=".12"/>
                    </g>
                    ${ring(13)}
                  </g>
                </g>
              </g>
            </g>
            ${ring(18)}
          </g>
        </g>
        <g transform="translate(112 410)">${ring(24)}</g>
      </g>`;

    return `<g transform="translate(150 505) scale(1.1) translate(-150 -505)">${stand}${pedestal}${arm}</g>`;
  },
};
