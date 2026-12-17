// Friday in 3D: an engineer built from orange light with a faceted, low-poly scan look. Headset, light-strand
// ponytail and jacket; she types on a holographic keyboard between two floating screens of scrolling code.
export default {
  key: 'friday', name: 'Friday', role: 'Lead Engineer',
  colors: { rim: 0xf29e4c, rim2: 0xffd29c, haze: 0x6a3a14, bg: 0x0f0a06, under: 0xff9f43, sky: 0xd8a070 },
  cam: { target: [0, 1.2, 0], pos: [1.2, 1.5, 5.6] }, tile: { target: [0, 1.25, 0], pos: [0.5, 1.4, 6.6] },
  bloom: 0.55, bloomThreshold: 1.1, exposure: 0.9,
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring } = K;
    const O = 0xf29e4c, LIGHT = 0xffd29c;
    const M = {
      body: K.holo(O, { opacity: 0.26, intensity: 0.55 }),
      bodyHi: K.holo(0xffbe7d, { opacity: 0.32, intensity: 0.7 }),
      jacket: K.holo(0x8a3a0c, { opacity: 0.5, intensity: 0.5 }),
      hair: K.holo(0xe07a2f, { opacity: 0.42, intensity: 0.75 }),
      bright: K.holo(LIGHT, { opacity: 0.85, intensity: 1.1 }),
      core: K.glow(0xffe0bd, 2.4), eye: K.glow(0xfff4e6, 2.6), key: K.glow(0xffd29c, 1.4),
      frame: K.holo(0xffb35c, { opacity: 0.9, intensity: 1.2 }),
    };
    const fadeA = M.body.clone(); fadeA.opacity = 0.15; const fadeB = M.body.clone(); fadeB.opacity = 0.08;
    const lp = (r, w = 6, h = 4) => new THREE.SphereGeometry(r, w, h);     // low-poly sphere for facets

    const { root, rig } = K.humanoid({
      dims: { hipY: 1.0, shoulderX: 0.29, hipX: 0.1, chestY: 0.5, upper: 0.33, fore: 0.33, thigh: 0.46, shin: 0.45 },
      pose: (s) => ({ upper: [-0.32, 0, 0.12 * s], elbow: [-1.0, 0, -0.22 * s], wrist: [0.35, 0, 0] }),
      fingers: () => ({ mat: M.bodyHi, joint: M.bright, r: 0.008, lens: [0.04, 0.032, 0.028], curl: [-0.5, -0.4, -0.3], spread: 0.08, flex: 0.3 }),
      parts: {
        pelvis(g) {
          add(g, lp(0.15, 8, 5), M.body, [0, -0.02, 0], [0, 0, 0], [1.15, 0.7, 0.8]);
          add(g, RB(0.3, 0.04, 0.2, 0.015), M.frame, [0, 0.05, 0]);
          add(g, RB(0.05, 0.05, 0.02, 0.008), M.core, [0, 0.05, 0.105]);
          for (const s of [-1, 1]) add(g, RB(0.05, 0.08, 0.06, 0.012), M.jacket, [0.15 * s, 0.0, 0.03]);   // tool pouches
        },
        spine(g) {
          add(g, cyl(0.1, 0.12, 0.38, 7), M.body, [0, 0.2, 0], [0, 0, 0], [1.05, 1, 0.75]);
          for (const s of [-1, 1]) add(g, RB(0.07, 0.36, 0.17, 0.02), M.jacket, [0.1 * s, 0.22, 0.0], [0, 0, -0.08 * s]);
        },
        chest(g) {
          add(g, lp(0.2, 8, 6), M.body, [0, -0.01, -0.01], [0, 0, 0], [1.15, 0.95, 0.72]);
          for (const s of [-1, 1]) {
            add(g, RB(0.11, 0.3, 0.05, 0.015), M.jacket, [0.13 * s, -0.04, 0.12], [-0.1, -0.35 * s, 0.05 * s]);   // jacket fronts
            add(g, RB(0.04, 0.2, 0.02, 0.008), M.bodyHi, [0.06 * s, 0.04, 0.15], [-0.1, -0.2 * s, 0.25 * s]);       // lapels
          }
          add(g, cyl(0.035, 0.035, 0.012, 16), M.core, [0, 0.01, 0.16], [Math.PI / 2, 0, 0]);
          add(g, ring(0.045, 0.004, Math.PI * 2, 4, 24), M.bright, [0, 0.01, 0.165]);
        },
        neck(g) { add(g, cyl(0.04, 0.045, 0.15, 6), M.body, [0, 0.06, 0]); add(g, ring(0.07, 0.01, Math.PI * 1.4), M.jacket, [0, 0, 0], [Math.PI / 2, 0, Math.PI * 0.8]); },
        head(g) {
          add(g, lp(0.09, 9, 7), M.bodyHi, [0, 0.08, 0], [0, 0, 0], [0.92, 1.22, 1.05]);
          add(g, lp(0.06, 7, 5), M.bodyHi, [0, 0.01, 0.025]);
          // hair: crown, side-swept fringe, ponytail of light strands
          add(g, new THREE.SphereGeometry(0.096, 9, 6, 0, Math.PI * 2, 0, Math.PI * 0.55), M.hair, [0, 0.1, -0.01], [-0.25, 0, 0], [0.98, 1.15, 1.1]);
          add(g, RB(0.11, 0.035, 0.04, 0.015), M.hair, [0.02, 0.15, 0.075], [0.4, 0, -0.25]);
          const tail = K.curve([0, 0.16, -0.08], [0.01, 0.12, -0.16], [0.03, 0.0, -0.19], [0.05, -0.16, -0.15], [0.06, -0.3, -0.12]);
          add(g, K.taperTube(tail, 0.035, 0.008, 18, 6), M.hair);
          for (let i = 0; i < 5; i++) {
            const o = (i - 2) * 0.012;
            add(g, K.taperTube(K.curve([o, 0.16, -0.08], [o + 0.01, 0.1, -0.18], [o + 0.03, -0.05, -0.2], [o + 0.06, -0.3, -0.13]), 0.003, 0.001, 16, 4), M.bright);
          }
          for (const s of [-1, 1]) {
            add(g, new THREE.CapsuleGeometry(0.006, 0.018, 3, 6), M.eye, [0.03 * s, 0.075, 0.083], [0, 0.25 * s, Math.PI / 2]);
            add(g, RB(0.035, 0.006, 0.01, 0.003), M.bright, [0.03 * s, 0.092, 0.084], [0, 0.25 * s, -0.12 * s]);
            add(g, cyl(0.026, 0.026, 0.022, 10), M.jacket, [0.088 * s, 0.075, 0], [0, 0, Math.PI / 2]);   // ear cups
            add(g, ring(0.012, 0.003, Math.PI * 2, 4, 12), M.core, [0.1 * s, 0.075, 0], [0, Math.PI / 2, 0]);
          }
          add(g, ring(0.095, 0.006, Math.PI, 5, 20), M.jacket, [0, 0.085, 0], [0, 0, 0]);    // headband
          add(g, K.taperTube(K.curve([-0.09, 0.06, 0.01], [-0.08, 0.01, 0.06], [-0.03, -0.01, 0.09]), 0.004, 0.003, 10, 5), M.jacket);
          add(g, sph(0.008, 8, 6), M.core, [-0.03, -0.01, 0.092]);
          add(g, RB(0.03, 0.007, 0.01, 0.003), M.bright, [0, 0.018, 0.082]);   // lips
        },
        shoulder(g, s) { add(g, lp(0.075, 7, 5), M.jacket, [0.01 * s, 0, 0], [0, 0, 0], [1.1, 1, 1]); },
        upper(g) { add(g, cyl(0.055, 0.045, 0.3, 7), M.jacket, [0, -0.16, 0]); add(g, ring(0.05, 0.004, Math.PI * 2, 4, 16), M.bright, [0, -0.25, 0], [Math.PI / 2, 0, 0]); },
        forearm(g) {
          add(g, lp(0.045, 6, 4), M.jacket);
          add(g, cyl(0.045, 0.034, 0.3, 7), M.body, [0, -0.17, 0]);
          add(g, cyl(0.04, 0.04, 0.035, 7), M.jacket, [0, -0.3, 0]);
          add(g, sph(0.032, 7, 5), M.bodyHi, [0, -0.33, 0]);
        },
        hand(g) { add(g, RB(0.07, 0.085, 0.028, 0.01), M.bodyHi, [0, -0.045, 0]); },
        thigh(g) { add(g, cyl(0.085, 0.06, 0.44, 7), M.body, [0, -0.23, 0]); add(g, RB(0.08, 0.3, 0.03, 0.01), M.bodyHi, [0, -0.2, 0.06]); },
        shin(g) { add(g, lp(0.06, 6, 4), fadeA); add(g, cyl(0.058, 0.04, 0.42, 7), fadeA, [0, -0.22, 0]); add(g, RB(0.06, 0.26, 0.03, 0.01), fadeB, [0, -0.2, 0.05]); },
        foot(g) { add(g, RB(0.08, 0.05, 0.18, 0.02), fadeB, [0, -0.03, 0.04]); },
      },
    });
    const edgeMat = K.edges(root, LIGHT, 0.45, 12);

    // keyboard
    const kb = G(root, 0, 1.12, 0.36); kb.rotation.x = -0.15;
    add(kb, RB(0.62, 0.008, 0.2, 0.004), K.holo(O, { opacity: 0.25, intensity: 0.5 }));
    add(kb, ring(0.001, 0.001), M.bright);
    const keys = [];
    for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) {
      const k = add(kb, RB(0.038, 0.008, 0.035, 0.003), M.key.clone(), [-0.27 + c * 0.045 + (r % 2) * 0.01, 0.008, -0.07 + r * 0.045]);
      k.userData.noEdges = true; keys.push(k);
    }
    add(kb, RB(0.64, 0.004, 0.004, 0.002), M.bright, [0, 0.006, -0.1]); add(kb, RB(0.64, 0.004, 0.004, 0.002), M.bright, [0, 0.006, 0.1]);

    // two screens of scrolling code
    const codeTex = (seed) => K.liveTexture(256, 320, (g, w, h, t) => {
      g.fillStyle = 'rgba(40,14,2,0.85)'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#ffd29c'; g.fillRect(0, 0, w, 18); g.fillStyle = '#5a2406'; for (let i = 0; i < 3; i++) g.fillRect(8 + i * 12, 6, 7, 7);
      const r = K.rng(seed), off = (t * 26) % 14, cols = ['#ffd29c', '#ff9f43', '#fff4e6', '#ffb35c', '#8ad7ff'];
      for (let i = -1; i < 22; i++) {
        const line = Math.floor(t * 26 / 14) + i, rr = K.rng(seed * 100 + line); rr(); const indent = Math.floor(rr() * 4) * 14, wd = 40 + rr() * 130;
        g.fillStyle = cols[line % 5 < 0 ? 0 : line % 5]; g.fillRect(14 + indent, 26 + i * 14 - off, wd, 6);
        if (rr() > 0.6) { g.fillStyle = '#ff9f43'; g.fillRect(14 + indent + wd + 8, 26 + i * 14 - off, 20 + rr() * 40, 6); }
      }
      void r;
    });
    const screens = [];
    for (const s of [-1, 1]) {
      const t = codeTex(s > 0 ? 3 : 1);
      const scr = G(root, 0.78 * s, 1.5, 0.15); scr.rotation.y = -0.55 * s;
      const pl = add(scr, new THREE.PlaneGeometry(0.5, 0.62), new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.85, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
      pl.userData.noEdges = true;
      const fr = add(scr, new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.52, 0.64)), null);
      scr.remove(fr);
      scr.add(new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.PlaneGeometry(0.52, 0.64)), K.lineMat(0xffb35c, 0.95)));
      screens.push({ g: scr, t, base: 1.5, ph: s });
    }

    // floor rings and scan rungs
    add(root, ring(0.4, 0.008, Math.PI * 2, 6, 64), K.glow(O, 1.6), [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    add(root, ring(0.28, 0.005, Math.PI * 2, 6, 64), K.glow(LIGHT, 1.2), [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    const rungs = [];
    for (let i = 0; i < 5; i++) rungs.push(add(root, ring(0.2 - i * 0.012, 0.003, Math.PI * 2, 3, 40), M.bright, [0, 0.08 + i * 0.07, 0], [Math.PI / 2, 0, 0]));

    return {
      root,
      update(s, look, env) {
        K.idle(rig, s, look, { sway: 0.04, headTurn: 0.5 });
        // keep the forearms on the keys; tap the hands
        for (const a of rig.arms) { a.upper.rotation.x = a.base.upper.x; a.wrist.rotation.x = 0.35 + Math.max(0, Math.sin(s * 11 + a.s * 2)) * 0.12; }
        for (let i = 0; i < keys.length; i++) keys[i].material.emissiveIntensity = (Math.sin(s * 7 + i * 1.7) > 0.93) ? 3 : 0.9;
        for (const sc of screens) { sc.t.userData.redraw(s); sc.g.position.y = sc.base + Math.sin(s * 1.1 + sc.ph) * 0.02; }
        rungs.forEach((r, i) => { r.material.opacity = 0.3 + 0.5 * Math.max(0, Math.sin(s * 3 - i)); });
        const flick = Math.sin(s * 13) > 0.97 ? 0.55 : 1;
        M.body.opacity = 0.26 * flick; edgeMat.opacity = 0.45 * flick;
        if (env.under) env.under.intensity = 0.9;
      },
    };
  },
};
