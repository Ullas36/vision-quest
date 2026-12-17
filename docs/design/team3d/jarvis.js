// Jarvis in 3D: a hologram sentinel in the beam of a floor projector. See-through blue armour panels with
// bright edges and hex cells, a halo, a hex-cell shield on the left arm and a lock glyph turning over the right palm.
export default {
  key: 'jarvis', name: 'Jarvis', role: 'Security & Release',
  colors: { rim: 0x4ea8de, rim2: 0x7fe3ff, haze: 0x2a5a8a, bg: 0x070d16, under: 0x7fd6ff, sky: 0x6f9cd8 },
  cam: { target: [0, 1.15, 0], pos: [1.1, 1.35, 5.6] }, tile: { target: [0, 1.2, 0], pos: [0.4, 1.3, 6.4] },
  bloom: 0.55, bloomThreshold: 1.1, exposure: 0.9,
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring, fin } = K;
    const C = 0x4ea8de, LIGHT = 0xbff0ff;
    const hexMap = K.hexTexture('#bff0ff', 3);
    const M = {
      panel: K.holo(C, { opacity: 0.22, intensity: 0.45 }),
      plate: K.holo(0x7cc4f0, { opacity: 0.3, intensity: 0.6, map: hexMap }),
      solid: K.holo(0x2b77b4, { opacity: 0.18, intensity: 0.35 }),
      bright: K.holo(LIGHT, { opacity: 0.8, intensity: 1.1 }),
      core: K.glow(0xbff0ff, 2.2),
      visor: K.glow(0xd8f6ff, 3),
      base: K.metal(0x1a2433, { roughness: 0.4, bump: 0.25, env: 0.4 }),
      baseDark: new THREE.MeshStandardMaterial({ color: 0x080c12, metalness: 0.8, roughness: 0.5 }),
      emit: K.glow(0x7fe3ff, 1.8),
    };
    const lower = (m, o) => { const c = m.clone(); c.opacity = o; return c; };
    const fade = [lower(M.panel, 0.18), lower(M.panel, 0.1), lower(M.plate, 0.12)];

    const { root, rig } = K.humanoid({
      dims: { hipY: 1.1, shoulderX: 0.36 },
      pose: (s) => s < 0
        ? { upper: [-0.25, 0, -0.32], elbow: [-1.1, 0, 0.1], wrist: [0, 0, 0] }             // braces the shield
        : { upper: [-0.2, 0, 0.42], elbow: [-1.9, 0.3, -0.2], wrist: [0.3, 0, 0] },          // palm up, forward
      fingers: () => ({ mat: M.panel, joint: M.bright, r: 0.011, curl: [-0.15, -0.2, -0.15], spread: 0.14, flex: 0.1 }),
      parts: {
        pelvis(g) {
          add(g, RB(0.32, 0.14, 0.21, 0.04), M.panel);
          add(g, RB(0.12, 0.16, 0.05, 0.015), M.plate, [0, -0.05, 0.11], [0.15, 0, 0]);
          for (const s of [-1, 1]) add(g, RB(0.12, 0.12, 0.04, 0.015), M.plate, [0.13 * s, -0.04, 0.1], [0.1, 0.35 * s, 0.25 * s]);
          add(g, RB(0.34, 0.03, 0.22, 0.01), M.bright, [0, 0.06, 0]);
        },
        spine(g) {
          for (let i = 0; i < 4; i++) add(g, RB(0.2 - i * 0.01, 0.065, 0.16, 0.02), i % 2 ? M.plate : M.panel, [0, 0.07 + i * 0.08, 0.02]);
          for (let i = 0; i < 3; i++) add(g, RB(0.19, 0.006, 0.165, 0.002), M.bright, [0, 0.11 + i * 0.08, 0.02]);
          for (const s of [-1, 1]) for (let i = 0; i < 3; i++) add(g, ring(0.13, 0.012, Math.PI * 0.55), M.panel, [0, 0.12 + i * 0.09, 0], [Math.PI / 2, 0, s > 0 ? -0.2 : Math.PI - 0.95]);
        },
        chest(g) {
          add(g, sph(0.24, 6, 4), M.solid, [0, 0, -0.02], [0, Math.PI / 6, 0], [1.4, 1.0, 0.8]);
          for (const s of [-1, 1]) {
            add(g, RB(0.24, 0.2, 0.04, 0.02), M.plate, [0.14 * s, 0.04, 0.18], [-0.15, -0.4 * s, 0.18 * s]);
            add(g, RB(0.22, 0.13, 0.04, 0.02), M.panel, [0.13 * s, -0.12, 0.16], [0.1, -0.35 * s, 0.25 * s]);
          }
          // hexagonal lock core
          add(g, cyl(0.085, 0.085, 0.03, 6), M.core, [0, -0.02, 0.2], [Math.PI / 2, Math.PI / 6, 0]);
          add(g, ring(0.095, 0.006, Math.PI * 2, 6, 6), M.bright, [0, -0.02, 0.215], [0, 0, Math.PI / 6]);
          add(g, RB(0.05, 0.04, 0.02, 0.005), M.baseDark, [0, -0.035, 0.22]);
          add(g, ring(0.017, 0.005, Math.PI), M.baseDark, [0, -0.012, 0.222]);
          add(g, RB(0.36, 0.14, 0.08, 0.03), M.panel, [0, 0, -0.19]);
          const l = new THREE.PointLight(LIGHT, 0.3, 0.8); l.position.set(0, -0.02, 0.32); g.add(l);
        },
        neck(g) {
          for (let i = 0; i < 3; i++) add(g, cyl(0.05 - i * 0.004, 0.052 - i * 0.004, 0.035, 8), i % 2 ? M.plate : M.panel, [0, 0.02 + i * 0.045, 0]);
        },
        head(g) {
          add(g, sph(0.11, 10, 8), K.holo(0x7cc4f0, { opacity: 0.4, intensity: 0.8 }), [0, 0.08, 0], [0, 0, 0], [0.95, 1.3, 1.15]);
          add(g, fin([[0.1, 0], [0.09, 0.1, -0.02, 0.15], [-0.12, 0.15, -0.16, 0.04], [-0.12, 0], [0, 0.07, 0.08, 0.02]], 0.02), M.plate, [0, 0.1, 0.01], [0, -Math.PI / 2, 0]);
          for (const s of [-1, 1]) {
            add(g, fin([[0.1, 0], [0.08, 0.1, -0.06, 0.12], [-0.14, 0.04], [-0.12, -0.04]], 0.01), M.plate, [0.07 * s, 0.1, 0], [0, -Math.PI / 2, 0.2 * s]);
            add(g, RB(0.055, 0.08, 0.03, 0.01), M.panel, [0.07 * s, -0.01, 0.08], [0.1, 0.5 * s, 0.1 * s]);
            add(g, cyl(0.022, 0.022, 0.02, 12), M.bright, [0.105 * s, 0.05, 0], [0, 0, Math.PI / 2]);
          }
          add(g, RB(0.15, 0.03, 0.06, 0.01), M.visor, [0, 0.055, 0.1], [0.05, 0, 0]);
          add(g, RB(0.07, 0.06, 0.03, 0.012), M.panel, [0, -0.04, 0.1], [0.25, 0, 0]);
          const halo = G(g, 0, 0.12, 0); halo.rotation.x = 0.2; g.userData.halo = halo;
          add(halo, ring(0.2, 0.004, Math.PI * 2, 6, 64), M.bright, [0, 0, 0], [Math.PI / 2, 0, 0]);
          add(halo, sph(0.01, 8, 6), M.core, [0.2, 0, 0]); add(halo, sph(0.007, 8, 6), M.core, [-0.2, 0, 0]);
        },
        shoulder(g, s) {
          for (let k = 0; k < 4; k++) add(g, new THREE.SphereGeometry(0.15 - k * 0.018, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), k % 2 ? M.panel : M.plate, [0.02 * s, 0.02 - k * 0.03, 0], [0, 0, -0.35 * s], [1.15, 1, 1.05]);
        },
        upper(g, s) {
          add(g, cyl(0.065, 0.055, 0.33, 8), M.panel, [0, -0.18, 0]);
          add(g, RB(0.09, 0.25, 0.04, 0.02), M.plate, [0.025 * s, -0.17, 0.045], [0, 0.35 * s, 0]);
          for (let k = 0; k < 3; k++) add(g, ring(0.062, 0.004, Math.PI * 2, 4, 24), M.bright, [0, -0.08 - k * 0.08, 0], [Math.PI / 2, 0, 0]);
        },
        forearm(g, s) {
          add(g, sph(0.055, 8, 6), M.bright, [0, 0, 0], [0, 0, 0], [0.7, 0.7, 0.7]);
          add(g, cyl(0.068, 0.056, 0.36, 8), M.panel, [0, -0.2, 0]);
          add(g, RB(0.11, 0.26, 0.04, 0.02), M.plate, [0, -0.18, 0.05]);
          add(g, RB(0.13, 0.03, 0.12, 0.01), M.bright, [0, -0.35, 0]);
          if (s < 0) {
            // hex-cell shield strapped to the forearm, facing out to the side and forward
            const sh = G(g, -0.06, -0.2, 0.1); sh.rotation.set(1.1, -0.35, 0.3);
            const shape = [[0, 0.34], [0.2, 0.25], [0.2, -0.05], [0.18, -0.2, 0, -0.34], [-0.18, -0.2, -0.2, -0.05], [-0.2, 0.25]];
            add(sh, fin(shape, 0.02, 0.006), K.holo(0x7cc4f0, { opacity: 0.45, intensity: 0.8 }));
            add(sh, fin(shape, 0.004, 0), K.holo(LIGHT, { opacity: 0.5, intensity: 1.5, map: hexMap }), [0, 0, 0.016]);
            add(sh, cyl(0.07, 0.07, 0.02, 6), M.core, [0, 0.05, 0.03], [Math.PI / 2, 0, 0]);
            add(sh, RB(0.018, 0.4, 0.01, 0.004), M.bright, [0, 0, 0.022]); add(sh, RB(0.36, 0.014, 0.01, 0.004), M.bright, [0, 0.12, 0.022]);
          }
        },
        hand(g) { add(g, RB(0.095, 0.1, 0.04, 0.015), M.panel, [0, -0.05, 0]); add(g, RB(0.085, 0.07, 0.012, 0.005), M.plate, [0, -0.05, 0.024]); },
        thigh(g, s) {
          add(g, cyl(0.095, 0.072, 0.44, 8), M.panel, [0, -0.24, 0]);
          add(g, RB(0.12, 0.3, 0.05, 0.025), M.plate, [0, -0.22, 0.07], [0.05, 0, 0]);
          add(g, RB(0.05, 0.28, 0.13, 0.02), M.panel, [0.08 * s, -0.22, 0], [0, 0, 0.05 * s]);
          add(g, ring(0.08, 0.005, Math.PI * 2, 4, 24), M.bright, [0, -0.42, 0], [Math.PI / 2, 0, 0]);
        },
        shin(g) {   // dissolves into the beam
          add(g, RB(0.1, 0.11, 0.06, 0.025), fade[2], [0, 0, 0.06], [-0.2, 0, 0]);
          add(g, cyl(0.07, 0.05, 0.42, 8), fade[0], [0, -0.23, 0]);
          add(g, RB(0.09, 0.28, 0.05, 0.02), fade[1], [0, -0.2, 0.045]);
        },
      },
    });
    // hologram edges over the whole body
    const edgeMat = K.edges(root, LIGHT, 0.4);

    // projector, beam, rising motes
    const base = G(root);
    add(base, cyl(0.62, 0.66, 0.1, 48), M.base, [0, 0.05, 0]);
    add(base, cyl(0.5, 0.56, 0.06, 48), M.baseDark, [0, 0.12, 0]);
    add(base, ring(0.46, 0.012, Math.PI * 2, 8, 64), M.emit, [0, 0.155, 0], [Math.PI / 2, 0, 0]);
    add(base, ring(0.3, 0.008, Math.PI * 2, 8, 64), M.emit, [0, 0.155, 0], [Math.PI / 2, 0, 0]);
    add(base, cyl(0.14, 0.14, 0.02, 32), M.core, [0, 0.16, 0]);
    for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; add(base, RB(0.05, 0.02, 0.02, 0.006), M.emit, [Math.cos(a) * 0.63, 0.07, Math.sin(a) * 0.63], [0, -a, 0]); }
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x4ea8de, map: K.tex.beam(), transparent: true, opacity: 0.1, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    const beam = add(root, cyl(0.42, 0.5, 2.3, 48, true), beamMat, [0, 1.3, 0]); beam.userData.noEdges = true;
    beam.geometry.attributes.uv.array.forEach((v, i, a) => { if (i % 2) a[i] = 1 - v; });  // bright at the floor
    const scan = add(root, ring(0.36, 0.006, Math.PI * 2, 4, 64), M.bright, [0, 1, 0], [Math.PI / 2, 0, 0]);
    const motes = [];
    for (let i = 0; i < 26; i++) { const m = add(root, sph(0.008, 6, 4), M.core, [(Math.random() - 0.5) * 0.7, Math.random() * 1.2, (Math.random() - 0.5) * 0.5]); m.userData.v = 0.2 + Math.random() * 0.4; motes.push(m); }

    // lock glyph over the right palm
    const glyph = G(root, 0.5, 1.48, 0.42);
    const gRing = add(glyph, ring(0.13, 0.005, Math.PI * 1.7, 4, 48), M.bright);
    const gHex = add(glyph, ring(0.09, 0.008, Math.PI * 2, 4, 6), M.bright, [0, 0, 0], [0, 0, Math.PI / 6]);
    add(glyph, RB(0.09, 0.07, 0.02, 0.01), M.core, [0, -0.02, 0]);
    add(glyph, ring(0.028, 0.009, Math.PI, 6, 16), M.core, [0, 0.015, 0]);
    add(glyph, sph(0.008, 8, 6), M.baseDark, [0, -0.015, 0.012]);
    const gl = new THREE.PointLight(LIGHT, 0.4, 1); glyph.add(gl);

    return {
      root,
      update(s, look, env) {
        K.idle(rig, s, look, { sway: 0.05 });
        root.position.y = Math.sin(s * 1.1) * 0.015;
        rig.head.userData.halo.rotation.y = s * 0.8;
        gRing.rotation.z = s * 1.4; gHex.rotation.y = s * 1.1; glyph.position.y = 1.48 + Math.sin(s * 1.7) * 0.02;
        scan.position.y = 0.3 + ((s * 0.35) % 1) * 1.7;
        for (const m of motes) { m.position.y += m.userData.v * 0.006; if (m.position.y > 1.3) m.position.y = 0.15; }
        const flick = Math.sin(s * 17) > 0.97 ? 0.5 : 1;
        M.panel.opacity = 0.22 * flick; M.plate.opacity = 0.3 * flick; edgeMat.opacity = 0.4 * flick;
        M.core.emissiveIntensity = 2.2 + Math.sin(s * 2.2) * 0.6;
        if (env.under) env.under.intensity = 1.2 + Math.sin(s * 2.2) * 0.3;
      },
    };
  },
};
