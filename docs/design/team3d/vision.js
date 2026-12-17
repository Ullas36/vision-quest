// Vision in 3D: a synthetic man hovering off the floor. Crimson-violet skin with engraved channels, a woven
// violet suit, a gold high collar and cape that moves, a brow gem, and light gathered in his raised hand.
export default {
  key: 'vision', name: 'Vision', role: 'Research & Architecture',
  colors: { rim: 0xffd36b, rim2: 0x9b7bd4, haze: 0x5a3a8a, bg: 0x0c0a16, under: 0xffd36b, sky: 0xb09ad8 },
  cam: { target: [0, 1.2, 0], pos: [0.9, 1.35, 5.8] }, tile: { target: [0, 1.25, 0], pos: [0.4, 1.35, 6.6] },
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring } = K;
    const skinMat = (c, bump = 0.5) => { const m = new THREE.MeshPhysicalMaterial({ color: c, roughness: 0.42, metalness: 0.15, clearcoat: 0.35, clearcoatRoughness: 0.35, sheen: 0.6, sheenColor: new THREE.Color(0xff8fb8), bumpMap: K.tex.panel(), bumpScale: bump }); m.envMapIntensity = 0.5; return m; };
    const M = {
      skin: skinMat(0xa8325f), skinDeep: skinMat(0x7a2048, 0.3),
      suit: K.cloth(0x4b3598, { map: 'mesh', bump: 0.6, roughness: 0.6, sheen: 0x9b7bd4 }),
      suitDark: K.cloth(0x2a1d5a, { map: 'mesh', bump: 0.5, roughness: 0.65, sheen: 0x6c54bc }),
      gold: K.metal(0xd9a63a, { roughness: 0.3, bump: 0, env: 0.8, clearcoat: 0.5, rmap: false }),
      cape: new THREE.MeshPhysicalMaterial({ color: 0xc8901f, roughness: 0.5, metalness: 0.35, sheen: 1, sheenColor: new THREE.Color(0xffe08a), side: THREE.DoubleSide }),
      capeIn: new THREE.MeshStandardMaterial({ color: 0x3a2408, roughness: 0.8, side: THREE.BackSide }),
      gem: K.glow(0xffd23f, 3), eye: K.glow(0xe8f6ff, 2.5), orb: K.glow(0xffe17a, 6),
      dark: new THREE.MeshStandardMaterial({ color: 0x1a0a14, roughness: 0.6 }),
    };
    M.cape.envMapIntensity = 0.6;

    const { root, rig } = K.humanoid({
      dims: { hipY: 1.08, shoulderX: 0.34, chestY: 0.5 },
      pose: (s) => s < 0
        ? { upper: [0.1, 0.2, -1.15], elbow: [0, 0, -1.25], wrist: [0, 0.4, 0.2] }        // raised, palm out, holding light
        : { upper: [0.08, 0, 0.16], elbow: [-0.25, 0, -0.06], wrist: [-0.1, 0, 0] },
      fingers: (s) => ({ mat: M.skin, r: 0.01, curl: s < 0 ? [-0.05, -0.1, -0.1] : [-0.35, -0.4, -0.3], spread: s < 0 ? 0.2 : 0.1, flex: 0.12, thumb: s < 0 ? 1.1 : 0.6 }),
      parts: {
        pelvis(g) {
          add(g, RB(0.3, 0.16, 0.2, 0.06), M.suit);
          add(g, RB(0.32, 0.05, 0.22, 0.02), M.gold, [0, 0.07, 0]);
          add(g, cyl(0.035, 0.035, 0.02, 6), M.gold, [0, 0.07, 0.115], [Math.PI / 2, 0, 0]);
          for (const s of [-1, 1]) add(g, RB(0.1, 0.12, 0.04, 0.02), M.suitDark, [0.13 * s, -0.04, 0.09], [0.1, 0.3 * s, 0.2 * s]);
        },
        spine(g) {
          add(g, cyl(0.13, 0.135, 0.4, 20), M.suit, [0, 0.2, 0], [0, 0, 0], [1.1, 1, 0.8]);
          // abdomen: skin segments with engraved gaps
          for (let i = 0; i < 3; i++) for (const s of [-1, 1]) add(g, RB(0.085, 0.07, 0.04, 0.02), M.skin, [0.045 * s, 0.1 + i * 0.085, 0.1], [0, 0.15 * s, 0]);
          add(g, RB(0.012, 0.26, 0.02, 0.004), M.dark, [0, 0.19, 0.12]);
        },
        chest(g) {
          add(g, sph(0.24, 28, 20), M.suit, [0, 0, -0.03], [0, 0, 0], [1.25, 0.95, 0.68]);
          for (const s of [-1, 1]) {
            add(g, RB(0.17, 0.15, 0.05, 0.035), M.skin, [0.09 * s, 0.03, 0.13], [-0.12, -0.32 * s, 0.1 * s]);
            add(g, RB(0.15, 0.06, 0.04, 0.02), M.skinDeep, [0.1 * s, -0.06, 0.12], [0.1, -0.3 * s, 0.18 * s]);
            add(g, RB(0.16, 0.02, 0.03, 0.008), M.gold, [0.1 * s, -0.1, 0.17], [0, -0.3 * s, 0.25 * s]);   // gold edge under the pectorals
          }
          add(g, RB(0.012, 0.2, 0.02, 0.004), M.dark, [0, 0, 0.2]);
          add(g, sph(0.13, 20, 14), M.skin, [0, 0.13, -0.04], [0, 0, 0], [1.6, 0.5, 0.9]);   // trapezius
        },
        neck(g) {
          add(g, cyl(0.052, 0.06, 0.16, 16), M.skin, [0, 0.06, 0]);
          // high standing collar wrapping behind the neck
          add(g, cyl(0.21, 0.13, 0.22, 32, true, Math.PI * 0.45, Math.PI * 1.1), M.cape, [0, 0.04, -0.03]);
          add(g, cyl(0.21, 0.13, 0.22, 32, true, Math.PI * 0.45, Math.PI * 1.1), M.capeIn, [0, 0.04, -0.03], [0, 0, 0], [0.98, 1, 0.98]);
          add(g, ring(0.21, 0.008, Math.PI * 1.1), M.gold, [0, 0.15, -0.03], [Math.PI / 2, 0, Math.PI * 0.45 - Math.PI / 2]);
        },
        head(g) {
          add(g, sph(0.105, 32, 24), M.skin, [0, 0.085, 0], [0, 0, 0], [0.92, 1.3, 1.08]);
          add(g, sph(0.07, 20, 14), M.skin, [0, 0.0, 0.03], [0, 0, 0], [1, 0.9, 1]);     // jaw
          for (const s of [-1, 1]) {
            add(g, RB(0.05, 0.012, 0.02, 0.005), M.skinDeep, [0.035 * s, 0.1, 0.1], [0, 0.25 * s, 0.12 * s]);   // brow
            add(g, new THREE.CapsuleGeometry(0.007, 0.022, 4, 8), M.eye, [0.034 * s, 0.083, 0.102], [0, 0.25 * s, Math.PI / 2]);
            add(g, sph(0.01, 8, 6), M.skinDeep, [0.1 * s, 0.08, 0], [0, 0, 0], [0.5, 1.4, 1]);   // ear
            add(g, ring(0.07, 0.003, Math.PI * 0.6), M.dark, [0.0 * s, 0.11, 0.02], [0, Math.PI / 2 * s, 0.3]);  // engraved channel
          }
          add(g, RB(0.016, 0.05, 0.03, 0.006), M.skin, [0, 0.055, 0.12], [-0.15, 0, 0]);   // nose
          add(g, RB(0.04, 0.008, 0.012, 0.004), M.skinDeep, [0, 0.012, 0.11]);             // lips
          const gem = add(g, new THREE.OctahedronGeometry(0.022, 0), M.gem, [0, 0.145, 0.1], [0, 0, 0], [0.8, 1, 0.5]);
          for (const s of [-1, 1]) add(g, RB(0.02, 0.004, 0.006, 0.002), M.gold, [0.03 * s, 0.145, 0.098], [0, 0, 0.3 * s]);
          const l = new THREE.PointLight(0xffd23f, 0.12, 0.3); l.position.set(0, 0.17, 0.16); g.add(l);
          g.userData.gem = gem;
        },
        shoulder(g, s) {
          add(g, sph(0.1, 20, 14), M.skin, [0.01 * s, 0.0, 0], [0, 0, 0], [1.1, 1, 1]);
          add(g, ring(0.09, 0.008, Math.PI), M.gold, [0.01 * s, -0.02, 0], [0, Math.PI / 2, 0]);
        },
        upper(g) {
          add(g, cyl(0.062, 0.05, 0.34, 18), M.skin, [0, -0.18, 0]);
          add(g, sph(0.06, 14, 10), M.skin, [0, -0.12, 0.025], [0, 0, 0], [1, 1.4, 0.8]);  // bicep
          add(g, cyl(0.064, 0.064, 0.012, 18), M.dark, [0, -0.22, 0]);
        },
        forearm(g) {
          add(g, sph(0.05, 14, 10), M.skinDeep);
          add(g, cyl(0.055, 0.042, 0.36, 18), M.suitDark, [0, -0.2, 0]);
          add(g, RB(0.07, 0.24, 0.03, 0.012), M.skin, [0, -0.18, 0.045]);
          add(g, cyl(0.05, 0.05, 0.03, 18), M.gold, [0, -0.35, 0]);
          add(g, sph(0.04, 14, 10), M.skin, [0, -0.4, 0]);
        },
        hand(g) { add(g, RB(0.085, 0.1, 0.035, 0.016), M.skin, [0, -0.05, 0]); },
        thigh(g, s) {
          add(g, cyl(0.09, 0.07, 0.44, 18), M.suit, [0, -0.24, 0]);
          add(g, RB(0.09, 0.28, 0.04, 0.025), M.skin, [0.0, -0.2, 0.07], [0.04, 0, 0]);
          add(g, RB(0.012, 0.3, 0.02, 0.004), M.gold, [0.075 * s, -0.22, 0.03]);
        },
        shin(g) {
          add(g, RB(0.1, 0.1, 0.06, 0.03), M.skin, [0, 0, 0.055], [-0.2, 0, 0]);
          add(g, cyl(0.068, 0.045, 0.42, 18), M.suit, [0, -0.23, 0]);
          add(g, RB(0.06, 0.3, 0.035, 0.02), M.skin, [0, -0.2, 0.05], [0.05, 0, 0]);
        },
        foot(g) {
          g.rotation.x = 0.7;   // hovering, toes pointed
          add(g, RB(0.09, 0.06, 0.2, 0.03), M.suitDark, [0, -0.03, 0.05]);
          add(g, RB(0.095, 0.015, 0.03, 0.006), M.gold, [0, 0.0, -0.02]);
        },
      },
    });

    // cape hanging from the shoulders
    const capeGeo = K.sheet(0.78, 1.55, -0.35, 0.55, 20, 28);
    const cape = add(rig.chest, capeGeo, M.cape, [0, 0.12, -0.2], [0.1, 0, 0]);
    // light gathered in the raised hand
    const left = rig.arms[0];
    const orb = add(left.hand, sph(0.035, 18, 12), M.orb, [0, -0.13, 0.08]);
    const halo = add(left.hand, sph(0.07, 18, 12), new THREE.MeshBasicMaterial({ color: 0xffd36b, transparent: true, opacity: 0.18, blending: THREE.AdditiveBlending, depthWrite: false }), [0, -0.13, 0.08]);
    const orbLight = new THREE.PointLight(0xffe17a, 1.2, 1.4); orbLight.position.set(0, -0.13, 0.12); left.hand.add(orbLight);
    // faint gold ring under his feet
    add(root, ring(0.32, 0.006, Math.PI * 2, 6, 64), K.glow(0xffd36b, 1.5), [0, 0.02, 0], [Math.PI / 2, 0, 0]);
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

    return {
      root,
      update(s, look, env) {
        K.idle(rig, s, look, { sway: 0.05 });
        root.position.y = 0.12 + Math.sin(s * 1.2) * 0.025;
        K.waveSheet(capeGeo, s, 0.035, 1.3);
        const p = 0.8 + 0.2 * Math.sin(s * 2.4);
        M.gem.emissiveIntensity = 3 * p; M.orb.emissiveIntensity = 6 * p; orbLight.intensity = 1.2 * p;
        halo.scale.setScalar(0.9 + 0.2 * Math.sin(s * 3));
        if (env.under) env.under.intensity = 0.25;
      },
    };
  },
};
