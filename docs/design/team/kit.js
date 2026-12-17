// Vision Quest character art kit: shading, grooves, rivets, jointed fingers and the scene around each figure.
// Every character draws in a 300 x 520 frame, facing the viewer, lit from the upper left with a coloured rim light on the right.
(function (global) {
  const NUM_PAIR = /(-?\d+(?:\.\d+)?)[ ,](-?\d+(?:\.\d+)?)/g;
  const mirD = (d) => d.replace(NUM_PAIR, (_, x, y) => `${+(300 - +x).toFixed(2)} ${y}`);
  const shift = (d, dx, dy) => d.replace(NUM_PAIR, (_, x, y) => `${+(+x + dx).toFixed(2)} ${+(+y + dy).toFixed(2)}`);
  const path = (d, a) => `<path d="${d}" ${a}/>`;
  const f2 = (v) => v.toFixed(2);

  const stop = (c, i, n) => {
    const [col, op] = Array.isArray(c) ? c : [c, 1];
    return `<stop offset="${f2(i / (n - 1))}" stop-color="${col}" stop-opacity="${op}"/>`;
  };
  const lin = (id, stops, x2 = 1, y2 = 1) =>
    `<linearGradient id="${id}" x1="0" y1="0" x2="${x2}" y2="${y2}">${stops.map((c, i) => stop(c, i, stops.length)).join('')}</linearGradient>`;
  const rad = (id, stops, cx = 0.5, cy = 0.5, r = 0.65) =>
    `<radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map((c, i) => stop(c, i, stops.length)).join('')}</radialGradient>`;

  /**
   * A drawing context for one character. `p` prefixes every gradient id so eight characters can share a page.
   * `pal` is the character's palette (see the character files for examples).
   */
  function ctx(p, pal) {
    const u = (n) => `url(#${p}${n})`;
    const SK = `stroke="${pal.ink || '#05060a'}" stroke-width="1.1" stroke-linejoin="round"`;
    const F = {
      L: `fill="${u('L')}" ${SK}`, R: `fill="${u('R')}" ${SK}`,
      L2: `fill="${u('L2')}" ${SK}`, R2: `fill="${u('R2')}" ${SK}`,
      D: `fill="${u('D')}" ${SK}`, K: `fill="${pal.black || '#0a0c11'}" ${SK}`, M: `fill="${u('Mech')}" ${SK}`,
      C: `fill="${u('Chrome')}" ${SK}`, Cr: `fill="${u('ChromeR')}" ${SK}`,
      A: `fill="${u('A')}" ${SK}`, A2: `fill="${u('A2')}" ${SK}`,   // accent material (gold, cloth, skin...)
      B: `fill="${u('B')}" ${SK}`, B2: `fill="${u('B2')}" ${SK}`,   // second accent
      Core: `fill="${u('Core')}"`,
    };
    const S = {
      GROOVE: `fill="none" stroke="${pal.ink || '#06070b'}" stroke-width="1" stroke-linecap="round"`,
      GLINT: `fill="none" stroke="${pal.glint || '#c9d2e3'}" stroke-width=".7" stroke-linecap="round" opacity=".55"`,
      HI: `fill="none" stroke="${pal.hi || '#eef3fb'}" stroke-width="1.2" stroke-linecap="round" opacity=".8"`,
      RIM: `fill="none" stroke="${pal.rim}" stroke-width="1.5" stroke-linecap="round" opacity=".9"`,
      GLOW: `fill="none" stroke="${pal.glow}" stroke-width="1.3" stroke-linecap="round" class="innerglow"`,
      GLOWF: `fill="${pal.glow}" class="innerglow"`,
    };
    const pair = (d, l, r) => path(d, l) + path(mirD(d), r ?? l);
    const groove = (d) => path(d, S.GROOVE) + path(shift(d, 0.7, 0.7), S.GLINT);
    const grooves = (d) => groove(d) + groove(mirD(d));
    const circ = (x, y, r, a) => `<circle cx="${x}" cy="${y}" r="${r}" ${a}/><circle cx="${300 - x}" cy="${y}" r="${r}" ${a}/>`;
    const rivet = (x, y, r = 1.3) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${u('Rivet')}" stroke="${pal.ink || '#05060a'}" stroke-width=".5"/>`;
    const rivets = (pts, r) => pts.map(([x, y]) => rivet(x, y, r) + rivet(300 - x, y, r)).join('');

    // A jointed finger: base point, angle in degrees (0 = right, 90 = down), segment lengths, width, curl per joint.
    // The last segment is a claw (chrome) unless `tip` is 'round'.
    function finger(bx, by, ang, lens, w, curl, lit, tip = 'claw', fills) {
      const fs = fills || (lit ? [F.L, F.C] : [F.R, F.Cr]);
      let x = bx, y = by, a = (ang * Math.PI) / 180, out = '';
      lens.forEach((l, i) => {
        const w1 = w * (1 - 0.1 * i), w2 = w * (1 - 0.1 * (i + 1));
        const ex = x + Math.cos(a) * l, ey = y + Math.sin(a) * l;
        const nx = -Math.sin(a), ny = Math.cos(a);
        if (i < lens.length - 1 || tip === 'round') {
          const q = [[x + nx * w1 / 2, y + ny * w1 / 2], [ex + nx * w2 / 2, ey + ny * w2 / 2], [ex - nx * w2 / 2, ey - ny * w2 / 2], [x - nx * w1 / 2, y - ny * w1 / 2]];
          out += `<polygon points="${q.map((pt) => pt.map(f2).join(',')).join(' ')}" ${fs[0]}/>`;
          out += `<circle cx="${f2(ex)}" cy="${f2(ey)}" r="${f2(w2 * (tip === 'round' && i === lens.length - 1 ? 0.5 : 0.42))}" ${tip === 'round' && i === lens.length - 1 ? fs[0] : `fill="${pal.black || '#0a0c11'}"`}/>`;
        } else {
          const a2 = a + ((curl * Math.PI) / 180) * 1.4;
          const tx = x + Math.cos(a2) * l * 1.35, ty = y + Math.sin(a2) * l * 1.35;
          const cx1 = x + Math.cos(a) * l * 0.8 + nx * w1 * 0.5, cy1 = y + Math.sin(a) * l * 0.8 + ny * w1 * 0.5;
          const cx2 = x + Math.cos(a) * l * 0.7 - nx * w1 * 0.2, cy2 = y + Math.sin(a) * l * 0.7 - ny * w1 * 0.2;
          out += `<path d="M${f2(x + nx * w1 / 2)} ${f2(y + ny * w1 / 2)} Q${f2(cx1)} ${f2(cy1)} ${f2(tx)} ${f2(ty)} Q${f2(cx2)} ${f2(cy2)} ${f2(x - nx * w1 / 2)} ${f2(y - ny * w1 / 2)} Z" ${fs[1]}/>`;
          out += `<path d="M${f2(x)} ${f2(y)} Q${f2((cx1 + cx2) / 2)} ${f2((cy1 + cy2) / 2)} ${f2(tx)} ${f2(ty)}" fill="none" stroke="#fff" stroke-width=".5" opacity=".55"/>`;
        }
        x = ex; y = ey; a += (curl * Math.PI) / 180;
      });
      return out;
    }

    const g = pal.grad;
    const defs = `<defs>
      ${lin(p + 'L', g.L)}${lin(p + 'L2', g.L2)}${lin(p + 'R', g.R)}${lin(p + 'R2', g.R2)}
      ${lin(p + 'D', g.D)}${lin(p + 'Mech', g.Mech, 0, 1)}${lin(p + 'Chrome', g.Chrome)}${lin(p + 'ChromeR', g.ChromeR)}
      ${lin(p + 'A', g.A || g.L)}${lin(p + 'A2', g.A2 || g.L2)}${lin(p + 'B', g.B || g.L)}${lin(p + 'B2', g.B2 || g.L2)}
      ${rad(p + 'Rivet', g.Rivet || ['#e6ecf6', '#6b7488', '#1a1d25'], 0.35, 0.35, 0.7)}
      ${rad(p + 'Core', g.Core, 0.5, 0.45, 0.65)}
      ${rad(p + 'Bg', g.Bg, 0.55, 0.35, 0.85)}
      ${rad(p + 'Haze', [[pal.haze, 0.32], [pal.haze, 0]], 0.5, 0.5, 0.5)}
      ${pal.extraDefs ? pal.extraDefs(p) : ''}
      <filter id="${p}glow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="1.8" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="${p}bigglow" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      <filter id="${p}blur"><feGaussianBlur stdDeviation="3"/></filter>
      <filter id="${p}smoke" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".012 .02" numOctaves="4" seed="${pal.seed || 9}"/><feColorMatrix values="0 0 0 0 ${pal.smoke?.[0] ?? 0.55}  0 0 0 0 ${pal.smoke?.[1] ?? 0.58}  0 0 0 0 ${pal.smoke?.[2] ?? 0.64}  0 0 0 1.2 -.5"/><feGaussianBlur stdDeviation="2"/></filter>
      <filter id="${p}soft"><feGaussianBlur stdDeviation="6"/></filter>
    </defs>`;

    return { p, pal, u, id: (n) => p + n, lin, rad, F, S, path, pair, groove, grooves, circ, rivet, rivets, finger, mirD, shift, defs };
  }

  /** The full scene: background, smoke, haze, the figure and foreground haze. `plain` drops the backdrop (for Lab tiles). */
  function scene(c, figure, viewBox, plain) {
    const { u, p } = c;
    const bg = plain ? '' : `
      <g data-depth=".1"><rect x="-40" y="-40" width="380" height="600" fill="${u('Bg')}"/></g>
      <g data-depth=".25"><rect class="fog" x="-60" y="-20" width="420" height="560" filter="url(#${p}smoke)" opacity=".5"/></g>
      <g data-depth=".45"><ellipse cx="150" cy="240" rx="125" ry="180" fill="${u('Haze')}"/></g>`;
    const fore = plain ? '' : `<g data-depth="1.2"><rect class="fog f2" x="-60" y="390" width="420" height="160" filter="url(#${p}smoke)" opacity=".28"/></g>`;
    return `<svg viewBox="${viewBox}" preserveAspectRatio="xMidYMid ${plain ? 'meet' : 'slice'}" role="img" aria-label="${c.name || ''}">${c.defs}${bg}<g data-depth=".8">${figure}</g>${fore}</svg>`;
  }

  /** Pointer parallax for one host element containing a scene. */
  function parallax(host) {
    if (host.dataset.parallax) return;   // one loop per host; layers are looked up each frame so re-renders just work
    host.dataset.parallax = '1';
    let target = [0, 0], cur = [0, 0], over = false;
    host.addEventListener('pointermove', (e) => { const r = host.getBoundingClientRect(); target = [(e.clientX - r.left) / r.width - 0.5, (e.clientY - r.top) / r.height - 0.5]; over = true; });
    host.addEventListener('pointerleave', () => { over = false; });
    const reduce = global.matchMedia && global.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const tick = (t) => {
      const tg = over ? target : [Math.sin(t / 2600) * 0.25, Math.sin(t / 3400) * 0.1];
      cur = [cur[0] + (tg[0] - cur[0]) * 0.06, cur[1] + (tg[1] - cur[1]) * 0.06];
      for (const l of host.querySelectorAll('[data-depth]')) { const d = +l.dataset.depth; l.setAttribute('transform', `translate(${f2(-cur[0] * 22 * d)} ${f2(-cur[1] * 12 * d)})`); }
      if (!reduce) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }

  global.VQArt = { ctx, scene, parallax, mirD, shift, path, lin, rad, characters: {} };
})(window);
