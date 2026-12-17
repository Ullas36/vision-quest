// Loki in 3D: long green-and-black leather coat with gold trim, a scaled chest panel and strap, gold shoulder
// guards, a one-sided cape, a gold helmet with long sweeping horns, a sceptre with a green stone, and green magic.
export default {
  key: 'loki', name: 'Loki', role: 'UX, UI & Motion',
  colors: { rim: 0x3fbf7f, rim2: 0xd4a72c, haze: 0x1f5c3e, bg: 0x060a08, under: 0x6dffa8, sky: 0x9ac8b0 },
  cam: { target: [0, 1.25, 0], pos: [0.9, 1.4, 6.0] }, tile: { target: [0, 1.3, 0], pos: [0.4, 1.35, 6.9] },
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring } = K;
    const leather = (c, sheen = 0x2f8a5e) => { const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.48, metalness: 0.1, clearcoat: 0.45, clearcoatRoughness: 0.4, sheen: 0.6, sheenColor: new THREE.Color(sheen), bumpMap: K.tex.rough(), bumpScale: 0.15, side: THREE.DoubleSide }); m.envMapIntensity = 0.5; return m; };
    const M = {
      green: leather(0x1d5c3e), greenDark: leather(0x0d2a1c), black: leather(0x14171c, 0x3a404c),
      scale: (() => { const m = leather(0x22704a); m.bumpMap = K.tex.scale(); m.bumpScale = 0.9; return m; })(),
      gold: K.metal(0xd4a72c, { roughness: 0.28, bump: 0, env: 0.8, clearcoat: 0.5, rmap: false }),
      skin: K.skin(0xe8d2bf, { sheen: 0xffc8a8, roughness: 0.5 }),
      hair: new THREE.MeshPhysicalMaterial({ color: 0x0c0d10, roughness: 0.35, sheen: 1, sheenColor: new THREE.Color(0x4a5060) }),
      eye: K.glow(0x2fbf6a, 2.4), stone: K.glow(0x6dffa8, 2.2), magic: K.glow(0x8dffb5, 5),
      dark: new THREE.MeshStandardMaterial({ color: 0x050607, roughness: 0.6 }),
    };

    const { root, rig } = K.humanoid({
      dims: { hipY: 1.04, shoulderX: 0.33, chestY: 0.5 },
      pose: (s) => s < 0
        ? { upper: [-0.35, 0, -0.38], elbow: [-0.95, 0.2, 0.1], wrist: [0.4, 0, 0.2] }      // palm up, magic
        : { upper: [-0.12, 0, 0.16], elbow: [-1.2, 0, 0.0], wrist: [0, 0, 0] },              // holds the sceptre
      fingers: (s) => ({ mat: M.skin, r: 0.0095, curl: s < 0 ? [-0.5, -0.5, -0.4] : [-1.2, -1.3, -1.0], spread: s < 0 ? 0.18 : 0.04, flex: s < 0 ? 0.25 : 0.03, thumb: s < 0 ? 1.0 : 0.3 }),
      parts: {
        pelvis(g) {
          add(g, RB(0.3, 0.16, 0.2, 0.05), M.black);
          add(g, RB(0.32, 0.05, 0.22, 0.015), M.black, [0, 0.06, 0]);
          add(g, RB(0.06, 0.07, 0.02, 0.008), M.gold, [0, 0.06, 0.115]);
          add(g, RB(0.025, 0.035, 0.01, 0.004), M.stone, [0, 0.06, 0.127]);
          // coat tails, open at the front
          add(g, cyl(0.2, 0.33, 0.78, 36, true, Math.PI * 0.1, Math.PI * 1.8), M.green, [0, -0.42, -0.01]);
          add(g, cyl(0.2, 0.33, 0.78, 36, true, Math.PI * 0.1, Math.PI * 1.8), M.greenDark, [0, -0.42, -0.01], [0, 0, 0], [0.97, 1, 0.97]);
          for (const a of [Math.PI * 0.1, Math.PI * 1.9]) add(g, cyl(0.006, 0.006, 0.78, 6), M.gold, [Math.sin(a) * 0.265, -0.42, Math.cos(a) * 0.265 - 0.01], [0, 0, (a < Math.PI ? -1 : 1) * 0.16]);
          add(g, ring(0.33, 0.006, Math.PI * 1.8, 6, 48), M.gold, [0, -0.81, -0.01], [Math.PI / 2, 0, Math.PI * 0.1 - Math.PI / 2]);
        },
        spine(g) {
          add(g, cyl(0.13, 0.135, 0.4, 20), M.black, [0, 0.2, 0], [0, 0, 0], [1.1, 1, 0.8]);
          for (let i = 0; i < 3; i++) {
            add(g, RB(0.2 - i * 0.01, 0.07, 0.05, 0.02), i % 2 ? M.greenDark : M.green, [0, 0.08 + i * 0.09, 0.09]);
            add(g, RB(0.2 - i * 0.01, 0.008, 0.052, 0.003), M.gold, [0, 0.045 + i * 0.09, 0.09]);
          }
        },
        chest(g) {
          add(g, sph(0.24, 28, 20), M.black, [0, 0, -0.03], [0, 0, 0], [1.25, 0.95, 0.7]);
          add(g, RB(0.2, 0.26, 0.05, 0.03), M.scale, [0, -0.01, 0.14], [-0.08, 0, 0]);
          for (const s of [-1, 1]) {
            add(g, RB(0.008, 0.26, 0.055, 0.003), M.gold, [0.1 * s, -0.01, 0.14], [-0.08, 0, 0]);
            add(g, RB(0.12, 0.28, 0.05, 0.02), M.green, [0.17 * s, -0.03, 0.1], [-0.05, -0.5 * s, 0.05 * s]);
          }
          add(g, RB(0.05, 0.5, 0.02, 0.008), M.black, [0, -0.03, 0.18], [0, 0, 0.75]);      // strap
          for (const t of [-0.15, 0, 0.15]) add(g, sph(0.008, 8, 6), M.gold, [t * 0.68, -0.03 + t * -0.93 * 0.8, 0.192]);
          // high collar
          add(g, cyl(0.15, 0.12, 0.14, 24, true, Math.PI * 0.2, Math.PI * 1.6), M.green, [0, 0.2, -0.02]);
          add(g, ring(0.15, 0.006, Math.PI * 1.6), M.gold, [0, 0.27, -0.02], [Math.PI / 2, 0, Math.PI * 0.2 - Math.PI / 2]);
        },
        neck(g) { add(g, cyl(0.048, 0.055, 0.15, 16), M.skin, [0, 0.06, 0]); },
        head(g) {
          add(g, sph(0.1, 32, 24), M.skin, [0, 0.08, 0], [0, 0, 0], [0.88, 1.2, 1.02]);
          add(g, sph(0.065, 20, 14), M.skin, [0, 0.0, 0.03], [0, 0, 0], [0.95, 1, 1]);
          // hair: crown and long back fall to the shoulders
          add(g, new THREE.SphereGeometry(0.104, 28, 18, 0, Math.PI * 2, 0, Math.PI * 0.6), M.hair, [0, 0.085, -0.006], [-0.35, 0, 0], [0.92, 1.25, 1.06]);
          const fall = K.sheet(0.2, 0.3, -0.1, 0.5, 8, 8);
          add(g, fall, M.hair, [0, 0.12, -0.07], [0.15, 0, 0]);
          for (const s of [-1, 1]) add(g, RB(0.025, 0.2, 0.05, 0.012), M.hair, [0.085 * s, 0.0, 0.0], [0.05, 0, 0.12 * s]);
          for (const s of [-1, 1]) {
            add(g, RB(0.042, 0.009, 0.016, 0.004), M.dark, [0.033 * s, 0.103, 0.093], [0, 0.25 * s, -0.22 * s]);   // sharp brows
            add(g, sph(0.009, 10, 8), new THREE.MeshStandardMaterial({ color: 0xf4f8f6, roughness: 0.3 }), [0.032 * s, 0.083, 0.088]);
            add(g, sph(0.0055, 8, 6), M.eye, [0.032 * s, 0.083, 0.095]);
          }
          add(g, RB(0.014, 0.045, 0.025, 0.006), M.skin, [0, 0.055, 0.1], [-0.18, 0, 0]);
          add(g, RB(0.04, 0.006, 0.01, 0.003), new THREE.MeshStandardMaterial({ color: 0x7a3a30, roughness: 0.5 }), [0.004, 0.015, 0.095], [0, 0, -0.12]);  // smirk
          // helmet: brow band, cheek guards, nose guard
          add(g, cyl(0.1, 0.104, 0.035, 32, true, -Math.PI * 0.62, Math.PI * 1.24), M.gold, [0, 0.13, 0], [0.1, 0, 0], [0.95, 1, 1.05]);
          add(g, RB(0.016, 0.06, 0.014, 0.005), M.gold, [0, 0.11, 0.105], [-0.1, 0, 0]);
          add(g, new THREE.OctahedronGeometry(0.012, 0), M.stone, [0, 0.145, 0.11]);
          for (const s of [-1, 1]) {
            add(g, RB(0.022, 0.08, 0.04, 0.008), M.gold, [0.088 * s, 0.07, 0.04], [0, 0.3 * s, 0.05 * s]);
            // horn: tapering tube sweeping up, out and back
            const horn = K.curve([0.06 * s, 0.15, 0.06], [0.1 * s, 0.24, 0.03], [0.14 * s, 0.38, -0.05], [0.13 * s, 0.52, -0.16], [0.09 * s, 0.6, -0.26]);
            add(g, K.taperTube(horn, 0.028, 0.004, 40, 12, (t) => t * t * 0.4 + t * 0.6), M.gold);
            for (let k = 1; k < 4; k++) { const p = horn.getPointAt(k * 0.16); add(g, ring(0.026 - k * 0.003, 0.003, Math.PI * 2, 4, 16), M.dark, p.toArray(), [Math.PI / 2 - 0.5, 0.4 * s, 0]); }
          }
        },
        shoulder(g, s) {
          add(g, new THREE.SphereGeometry(0.12, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.55), M.gold, [0.01 * s, 0.01, 0], [0, 0, -0.35 * s], [1.15, 0.9, 1.05]);
          add(g, new THREE.SphereGeometry(0.1, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.5), M.green, [0.025 * s, -0.035, 0], [0, 0, -0.5 * s], [1.2, 0.8, 1.05]);
          for (const z of [-0.05, 0.05]) add(g, sph(0.008, 8, 6), M.dark, [0.06 * s, 0.07, z]);
        },
        upper(g) { add(g, cyl(0.058, 0.05, 0.34, 18), M.green, [0, -0.18, 0]); add(g, RB(0.05, 0.28, 0.02, 0.008), M.greenDark, [0, -0.18, 0.05]); },
        forearm(g) {
          add(g, sph(0.05, 14, 10), M.black);
          add(g, cyl(0.052, 0.04, 0.34, 18), M.green, [0, -0.19, 0]);
          add(g, cyl(0.05, 0.048, 0.08, 18), M.gold, [0, -0.33, 0]);
          for (let k = 0; k < 3; k++) add(g, ring(0.051, 0.003, Math.PI * 2, 4, 20), M.dark, [0, -0.305 - k * 0.025, 0], [Math.PI / 2, 0, 0]);
          add(g, sph(0.036, 12, 8), M.skin, [0, -0.39, 0]);
        },
        hand(g) { add(g, RB(0.08, 0.095, 0.032, 0.014), M.skin, [0, -0.05, 0]); },
        thigh(g) { add(g, cyl(0.09, 0.068, 0.44, 18), M.black, [0, -0.24, 0]); },
        shin(g) {
          add(g, cyl(0.07, 0.06, 0.44, 18), M.black, [0, -0.22, 0]);
          add(g, cyl(0.072, 0.072, 0.02, 18), M.gold, [0, -0.04, 0]);
          add(g, RB(0.08, 0.04, 0.03, 0.01), M.gold, [0, -0.12, 0.06]);
        },
        foot(g) { add(g, RB(0.1, 0.07, 0.24, 0.03), M.black, [0, -0.035, 0.05]); add(g, RB(0.104, 0.012, 0.244, 0.004), M.gold, [0, -0.066, 0.05]); },
      },
    });

    // one-sided cape from the right shoulder (screen left)
    const capeGeo = K.sheet(0.5, 1.7, -0.25, 0.6, 14, 28);
    add(rig.chest, capeGeo, M.green, [-0.2, 0.12, -0.16], [0.06, 0.25, 0]);
    // sceptre in the left hand (screen right): vertical staff, prongs and stone
    const R = rig.arms[1];
    const st = G(R.hand, 0, -0.06, 0.02); st.rotation.set(1.32, 0, 0.22);
    add(st, cyl(0.012, 0.012, 1.8, 12), M.gold, [0, 0.12, 0]);
    for (const y of [-0.5, -0.2, 0.45, 0.75]) add(st, cyl(0.018, 0.018, 0.03, 12), M.gold, [0, y, 0]);
    const top = G(st, 0, 1.02, 0);
    add(top, cyl(0.025, 0.018, 0.08, 12), M.gold);
    for (const s of [-1, 1]) add(top, K.taperTube(K.curve([0, 0.02, 0], [0.06 * s, 0.07, 0], [0.07 * s, 0.15, 0], [0.03 * s, 0.22, 0]), 0.012, 0.003, 20, 8), M.gold);
    const stone = add(top, new THREE.OctahedronGeometry(0.035, 0), M.stone, [0, 0.13, 0], [0, 0, 0], [0.7, 1.2, 0.7]);
    add(top, new THREE.ConeGeometry(0.02, 0.1, 4), M.gold, [0, 0.27, 0]);
    const sl = new THREE.PointLight(0x6dffa8, 0.4, 1.0); sl.position.set(0, 0.13, 0.05); top.add(sl);
    // green magic over the right palm
    const L = rig.arms[0];
    const mg = G(L.hand, 0, -0.12, 0.06);
    const core = add(mg, sph(0.03, 16, 12), M.magic);
    const aura = add(mg, sph(0.08, 16, 12), new THREE.MeshBasicMaterial({ color: 0x3fbf7f, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }));
    const wisps = [];
    for (let i = 0; i < 3; i++) {
      const w = add(mg, K.taperTube(K.curve([0, 0, 0], [0.06, 0.05 + i * 0.02, 0.02], [0.02, 0.12, -0.04], [-0.06, 0.1 + i * 0.03, 0.02], [-0.04, 0.2, 0]), 0.006, 0.001, 24, 5),
        new THREE.MeshBasicMaterial({ color: 0x8dffb5, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }));
      w.rotation.y = (i / 3) * Math.PI * 2; wisps.push(w);
    }
    const ml = new THREE.PointLight(0x6dffa8, 1.4, 1.4); mg.add(ml);
    root.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });

    return {
      root,
      update(s, look, env) {
        K.idle(rig, s, look, { sway: 0.06 });
        K.waveSheet(capeGeo, s, 0.04, 1.2);
        const p = 0.75 + 0.25 * Math.sin(s * 2.6);
        M.magic.emissiveIntensity = 5 * p; ml.intensity = 1.4 * p; aura.scale.setScalar(0.85 + 0.25 * Math.sin(s * 3.1));
        wisps.forEach((w, i) => { w.rotation.y = s * (1.2 + i * 0.3) + i * 2; });
        M.stone.emissiveIntensity = 2.2 + Math.sin(s * 1.8) * 0.5; stone.rotation.y = s * 0.8;
        if (env.under) env.under.intensity = 0.4;
      },
    };
  },
};
