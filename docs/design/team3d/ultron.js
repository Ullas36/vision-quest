// Ultron in 3D: gunmetal armour lit red from inside, layered pauldrons, rib arcs over a glowing core,
// a skull-like face, an open left hand, a clawed right hand and forearm blades.
export default {
  key: 'ultron', name: 'Ultron', role: 'Red Team',
  colors: { rim: 0xff3a24, rim2: 0x7f9cff, haze: 0x6a2a2a, bg: 0x0b0c10, under: 0xff2a14 },
  cam: { target: [0, 1.15, 0], pos: [0.9, 1.3, 5.6] }, tile: { target: [0, 1.22, 0], pos: [0.4, 1.3, 6.2] },
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring, fin } = K;
    const M = {
      armour: K.metal(0x58627a, { roughness: 0.38, bump: 0.35, env: 0.55 }),
      plate: K.metal(0x737e96, { roughness: 0.34, bump: 0.3, env: 0.5, clearcoat: 0.3 }),
      chrome: K.metal(0x8a93a3, { roughness: 0.32, bump: 0, env: 0.45, clearcoat: 0.4, rmap: false }),
      dark: new THREE.MeshStandardMaterial({ color: 0x0b0d12, metalness: 0.8, roughness: 0.5 }),
      inner: K.metal(0x151820, { metalness: 0.9, roughness: 0.4, bump: 0.4, env: 0.25, clearcoat: 0, rmap: false }),
      glow: K.glow(0xff2410, 4), eye: K.glow(0xff3018, 7),
    };
    M.dark.envMapIntensity = 0.25;

    const { root, rig } = K.humanoid({
      dims: { shoulderX: 0.37 },
      pose: (s) => ({ upper: [0.05, 0, 0.3 * s], elbow: [-0.3, 0, -0.08 * s], wrist: [-0.1, 0, -0.05 * s] }),
      fingers: (s) => s < 0
        ? { mat: M.armour, joint: M.dark, tip: M.chrome, claw: true, curl: [-0.25, -0.35, -0.45], spread: 0.18, flex: 0.25, thumb: 0.9, lens: [0.05, 0.042, 0.06] }
        : { mat: M.armour, joint: M.dark, tip: M.chrome, claw: true, curl: [-0.9, -0.9, -0.7], spread: 0.06, flex: 0.12, thumb: 0.5, lens: [0.05, 0.042, 0.06] },
      parts: {
        pelvis(g) {
          add(g, RB(0.34, 0.15, 0.22, 0.04), M.armour);
          add(g, RB(0.12, 0.16, 0.05, 0.015), M.plate, [0, -0.04, 0.11], [0.15, 0, 0]);
          for (const s of [-1, 1]) add(g, RB(0.13, 0.12, 0.05, 0.015), M.plate, [0.13 * s, -0.03, 0.1], [0.1, 0.35 * s, 0.25 * s]);
        },
        spine(g) {
          add(g, cyl(0.09, 0.1, 0.36, 16), M.glow, [0, 0.2, -0.01]);
          add(g, cyl(0.06, 0.06, 0.4, 10), M.dark, [0, 0.2, -0.07]);
          for (let i = 0; i < 6; i++) { const y = 0.05 + i * 0.058, r = 0.13 + Math.sin((i / 5) * Math.PI) * 0.015; add(g, ring(r, 0.021, Math.PI * 1.25), M.armour, [0, y, 0], [Math.PI / 2, 0, -Math.PI * 0.125], [1.15, 0.85, 1]); }
          add(g, RB(0.04, 0.36, 0.05, 0.012), M.plate, [0, 0.2, 0.135]);
          for (const s of [-1, 1]) add(g, RB(0.05, 0.32, 0.16, 0.02), M.armour, [0.15 * s, 0.2, -0.02], [0, 0, -0.08 * s]);
        },
        chest(g) {
          add(g, sph(0.25, 28, 20), M.armour, [0, 0, -0.02], [0, 0, 0], [1.38, 1.0, 0.82]);
          add(g, sph(0.22, 20, 14), M.inner, [0, -0.1, 0], [0, 0, 0], [1.05, 0.7, 0.85]);
          for (const s of [-1, 1]) {
            const pec = add(g, RB(0.25, 0.22, 0.05, 0.02), M.plate, [0.14 * s, 0.03, 0.19], [-0.15, -0.42 * s, 0.2 * s]);
            add(pec, RB(0.18, 0.06, 0.02, 0.008), M.armour, [0.01 * s, -0.04, 0.03]);
            add(g, RB(0.2, 0.012, 0.012, 0.004), M.glow, [0.12 * s, -0.11, 0.18], [0, -0.42 * s, 0.32 * s]);
            add(g, RB(0.012, 0.16, 0.012, 0.004), M.glow, [0.035 * s, 0, 0.225]);
            add(g, RB(0.08, 0.2, 0.18, 0.02), M.armour, [0.3 * s, 0.02, -0.02], [0, 0, 0.3 * s]);
          }
          add(g, RB(0.05, 0.3, 0.06, 0.015), M.chrome, [0, -0.02, 0.23], [-0.08, 0, 0]);
          add(g, RB(0.36, 0.16, 0.1, 0.03), M.armour, [0, -0.02, -0.2]);
        },
        neck(g) {
          add(g, cyl(0.035, 0.04, 0.16, 10), M.glow, [0, 0.06, 0]);
          for (let a = 0; a < 6; a++) { const ang = (a / 6) * Math.PI * 2; add(g, cyl(0.014, 0.017, 0.18, 8), M.plate, [Math.sin(ang) * 0.05, 0.06, Math.cos(ang) * 0.05], [Math.cos(ang) * 0.12, 0, -Math.sin(ang) * 0.12]); }
          add(g, ring(0.07, 0.014), M.armour, [0, -0.01, 0], [Math.PI / 2, 0, 0]);
        },
        head(g) {
          add(g, sph(0.11, 28, 22), M.armour, [0, 0.08, -0.01], [0, 0, 0], [0.95, 1.38, 1.22]);
          add(g, fin([[0.14, 0.02], [0.13, 0.12, 0.02, 0.2], [-0.12, 0.2, -0.22, 0.08], [-0.16, 0.08], [-0.05, 0.13, 0.06, 0.08]], 0.03), M.plate, [0, 0.1, 0.02], [0, -Math.PI / 2, 0]);
          for (const s of [-1, 1]) {
            add(g, fin([[0.12, 0], [0.1, 0.11, -0.04, 0.15], [-0.18, 0.06], [-0.2, -0.02], [-0.04, 0.06, 0.08, -0.03]], 0.012), M.plate, [0.066 * s, 0.1, 0.01], [0, -Math.PI / 2, 0.18 * s]);
            add(g, RB(0.06, 0.09, 0.03, 0.01), M.armour, [0.075 * s, -0.01, 0.08], [0.1, 0.5 * s, 0.12 * s]);
          }
          add(g, RB(0.12, 0.09, 0.05, 0.02), M.dark, [0, 0.03, 0.1], [0.1, 0, 0]);
          for (const s of [-1, 1]) {
            add(g, RB(0.06, 0.012, 0.03, 0.005), M.armour, [0.035 * s, 0.075, 0.125], [0, 0.2 * s, 0.32 * s]);
            add(g, new THREE.CapsuleGeometry(0.008, 0.032, 4, 8), M.eye, [0.034 * s, 0.058, 0.128], [0, 0.2 * s, Math.PI / 2 + 0.3 * s]);
          }
          add(g, RB(0.05, 0.03, 0.02, 0.006), M.glow, [0, -0.015, 0.123]);
          for (let i = -2; i <= 2; i++) add(g, RB(0.005, 0.034, 0.025, 0.002), M.dark, [i * 0.0095, -0.015, 0.128]);
          add(g, RB(0.06, 0.04, 0.04, 0.012), M.plate, [0, -0.06, 0.09], [0.35, 0, 0]);
          const l = new THREE.PointLight(0xff2a14, 0.5, 0.6); l.position.set(0, 0.06, 0.22); g.add(l); g.userData.eyeLight = l;
        },
        shoulder(g, s) {
          add(g, new THREE.SphereGeometry(0.15, 28, 20, 0, Math.PI * 2, 0, Math.PI * 0.62), M.plate, [0.02 * s, 0.02, 0], [0, 0, -0.35 * s], [1.15, 1, 1.05]);
          for (let k = 0; k < 3; k++) add(g, ring(0.15 - k * 0.025, 0.008, Math.PI * 1.2), M.armour, [0.02 * s, 0.02 + k * 0.03, 0], [Math.PI / 2 - 0.2, 0, -0.35 * s + Math.PI * 0.4], [1.15, 1.05, 1]);
        },
        upper(g, s) {
          add(g, cyl(0.07, 0.06, 0.34, 16), M.armour, [0, -0.18, 0]);
          add(g, RB(0.1, 0.26, 0.05, 0.02), M.plate, [0.03 * s, -0.17, 0.045], [0, 0.35 * s, 0]);
          for (let k = 0; k < 4; k++) add(g, ring(0.066, 0.008), M.armour, [0, -0.08 - k * 0.06, 0], [Math.PI / 2, 0, 0]);
        },
        forearm(g, s) {
          add(g, sph(0.058), M.dark); add(g, ring(0.06, 0.007), M.glow, [0, 0, 0], [0, Math.PI / 2, 0]);
          add(g, sph(0.05, 16, 12), M.plate, [0, 0, -0.04], [0, 0, 0], [1, 1.2, 0.8]);
          add(g, cyl(0.075, 0.062, 0.36, 16), M.armour, [0, -0.2, 0]);
          add(g, RB(0.13, 0.28, 0.06, 0.02), M.plate, [0, -0.18, 0.05], [0.05, 0, 0]);
          add(g, RB(0.06, 0.3, 0.11, 0.02), M.plate, [0.065 * s, -0.19, 0], [0, 0, 0.04 * s]);
          for (let k = 0; k < 3; k++) add(g, RB(0.14, 0.012, 0.13, 0.004), M.dark, [0, -0.1 - k * 0.07, 0]);
          if (s > 0) {
            add(g, fin([[0, 0], [0.16, -0.12, 0.09, -0.46], [0.05, -0.4], [0.07, -0.18, 0, -0.08]], 0.012, 0.003), M.chrome, [0.09, -0.02, 0]);
            add(g, fin([[0, 0], [0.1, -0.08, 0.06, -0.3], [0.03, -0.25], [0.04, -0.12, 0, -0.06]], 0.01, 0.003), M.chrome, [0.07, -0.1, 0.045]);
          }
          add(g, sph(0.04, 14, 10), M.dark, [0, -0.39, 0]);
        },
        hand(g) { add(g, RB(0.1, 0.1, 0.045, 0.015), M.armour, [0, -0.05, 0]); add(g, RB(0.09, 0.07, 0.015, 0.006), M.plate, [0, -0.05, 0.025]); },
        thigh(g, s) {
          add(g, sph(0.07, 16, 12), M.dark);
          add(g, cyl(0.1, 0.075, 0.44, 16), M.armour, [0, -0.24, 0]);
          add(g, RB(0.13, 0.32, 0.06, 0.025), M.plate, [0, -0.22, 0.07], [0.05, 0, 0]);
          add(g, RB(0.06, 0.3, 0.14, 0.02), M.plate, [0.08 * s, -0.22, 0], [0, 0, 0.05 * s]);
          for (let k = 0; k < 3; k++) add(g, RB(0.2, 0.01, 0.17, 0.004), M.dark, [0, -0.12 - k * 0.1, 0]);
        },
        shin(g) {
          add(g, sph(0.065, 16, 12), M.dark); add(g, ring(0.066, 0.007), M.glow, [0, 0, 0], [0, Math.PI / 2, 0]);
          add(g, RB(0.1, 0.12, 0.06, 0.025), M.plate, [0, 0, 0.06], [-0.2, 0, 0]);
          add(g, cyl(0.075, 0.055, 0.42, 16), M.armour, [0, -0.23, 0]);
          add(g, RB(0.1, 0.3, 0.07, 0.025), M.plate, [0, -0.2, 0.045], [0.06, 0, 0]);
          add(g, RB(0.05, 0.22, 0.1, 0.02), M.armour, [0, -0.16, -0.06], [-0.1, 0, 0]);
        },
        foot(g) {
          add(g, sph(0.045, 14, 10), M.dark);
          add(g, RB(0.12, 0.07, 0.24, 0.025), M.armour, [0, -0.035, 0.05]);
          add(g, RB(0.1, 0.05, 0.1, 0.02), M.plate, [0, -0.03, 0.19], [0.25, 0, 0]);
          add(g, RB(0.1, 0.03, 0.06, 0.012), M.plate, [0, -0.06, -0.08]);
        },
      },
    });

    return {
      root,
      update(s, look, env) {
        K.idle(rig, s, look);
        const flick = Math.sin(s * 23) > 0.985 ? 0.35 : 1;
        const pulse = (0.75 + 0.25 * Math.sin(s * 2.2)) * flick;
        M.glow.emissiveIntensity = 3.2 * pulse; M.eye.emissiveIntensity = 7 * flick * (0.85 + 0.15 * Math.sin(s * 3.1));
        rig.head.userData.eyeLight.intensity = 0.5 * flick;
        if (env.under) env.under.intensity = 1.4 * pulse;
      },
    };
  },
};
