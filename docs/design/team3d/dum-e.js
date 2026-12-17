// Dum-E in 3D: a heavy industrial arm on a tracked base. Twin-plate yellow booms with lightening holes,
// hydraulic rams, cable runs with ties, hazard stripes, a wrist camera and a two-finger gripper.
export default {
  key: 'dum-e', name: 'Dum-E', role: 'Platform & Release',
  colors: { rim: 0xe9c46a, rim2: 0x7fd1ff, haze: 0x5a4a20, bg: 0x0d0b07, under: 0xffd27a, sky: 0xc8b890 },
  cam: { target: [0, 1.0, 0], pos: [1.6, 1.5, 5.6] }, tile: { target: [0, 1.05, 0], pos: [0.8, 1.3, 6.6] },
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring, fin } = K;
    const M = {
      yellow: K.metal(0xe0b030, { metalness: 0.35, roughness: 0.45, bump: 0.25, env: 0.5, clearcoat: 0.5 }),
      yellowDark: K.metal(0xa8801c, { metalness: 0.35, roughness: 0.5, bump: 0.2, env: 0.4 }),
      steel: K.metal(0x5a606e, { roughness: 0.4, bump: 0.3, env: 0.5 }),
      dark: K.metal(0x1c1f26, { metalness: 0.7, roughness: 0.5, bump: 0.2, env: 0.3, clearcoat: 0 }),
      rubber: new THREE.MeshStandardMaterial({ color: 0x121317, roughness: 0.9 }),
      chrome: K.metal(0xc9d0dc, { roughness: 0.18, bump: 0, env: 0.6, clearcoat: 0.6, rmap: false }),
      hazard: new THREE.MeshStandardMaterial({ map: K.stripeTexture('#f2c84a', '#16140c', [8, 1]), roughness: 0.6 }),
      lens: K.glow(0x7fd1ff, 3), ledG: K.glow(0x5cc28a, 2.5), ledY: K.glow(0xe9c46a, 2.5), tie: K.glow(0xe9c46a, 0.2),
    };
    const root = new THREE.Group();
    const bolt = (p, pos, r = 0.012, rot = [Math.PI / 2, 0, 0]) => add(p, cyl(r, r, 0.012, 6), M.steel, pos, rot);

    // ---- tracked base ----
    const base = G(root);
    add(base, RB(1.05, 0.26, 0.72, 0.04), M.steel, [0, 0.33, 0]);
    add(base, RB(1.06, 0.08, 0.73, 0.02), M.hazard, [0, 0.24, 0]);
    add(base, RB(0.24, 0.09, 0.02, 0.01), M.dark, [-0.28, 0.38, 0.365]);
    for (let i = 0; i < 6; i++) add(base, RB(0.025, 0.07, 0.02, 0.005), M.rubber, [-0.38 + i * 0.04, 0.38, 0.372]);
    add(base, RB(0.2, 0.07, 0.02, 0.01), M.dark, [0.3, 0.38, 0.365]);
    const leds = [add(base, sph(0.015, 10, 8), M.ledG, [0.25, 0.38, 0.38]), add(base, sph(0.015, 10, 8), M.ledY, [0.3, 0.38, 0.38]), add(base, sph(0.015, 10, 8), M.dark, [0.35, 0.38, 0.38])];
    for (const x of [-0.48, 0.48]) for (const z of [-0.33, 0.33]) bolt(base, [x, 0.44, z], 0.014, [0, 0, 0]);
    for (const s of [-1, 1]) {
      const tr = G(base, 0, 0, 0.44 * s);
      add(tr, RB(1.18, 0.2, 0.16, 0.09), M.rubber, [0, 0.12, 0]);
      for (let i = 0; i < 15; i++) add(tr, RB(0.035, 0.012, 0.17, 0.004), M.dark, [-0.52 + i * 0.075, 0.226, 0]);
      for (const x of [-0.45, -0.15, 0.15, 0.45]) { add(tr, cyl(0.075, 0.075, 0.17, 24), M.steel, [x, 0.12, 0], [Math.PI / 2, 0, 0]); add(tr, cyl(0.03, 0.03, 0.18, 12), M.dark, [x, 0.12, 0], [Math.PI / 2, 0, 0]); }
    }
    // turntable and shoulder housing
    add(base, cyl(0.3, 0.32, 0.06, 40), M.dark, [0, 0.49, 0]);
    add(base, cyl(0.27, 0.27, 0.03, 40), M.yellowDark, [0, 0.535, 0]);
    for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; bolt(base, [Math.cos(a) * 0.29, 0.523, Math.sin(a) * 0.29], 0.01, [0, 0, 0]); }
    add(base, RB(0.36, 0.2, 0.3, 0.03), M.yellow, [0, 0.64, 0]);
    add(base, RB(0.365, 0.05, 0.305, 0.01), M.hazard, [0, 0.57, 0]);
    // cable from base into the arm
    add(base, K.taperTube(K.curve([0.2, 0.47, 0.25], [0.34, 0.6, 0.22], [0.25, 0.8, 0.14], [0.1, 0.92, 0.1]), 0.022, 0.022, 24, 8), M.rubber);

    // A motor drum on the z axis
    const motor = (p, r, w = 0.26) => {
      const g = G(p);
      add(g, cyl(r, r, w, 32), M.dark, [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) {
        add(g, cyl(r * 0.78, r * 0.78, 0.02, 32), M.steel, [0, 0, (w / 2 + 0.005) * s], [Math.PI / 2, 0, 0]);
        add(g, cyl(r * 0.38, r * 0.38, 0.03, 24), M.yellow, [0, 0, (w / 2 + 0.015) * s], [Math.PI / 2, 0, 0]);
        for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; bolt(g, [Math.cos(a) * r * 0.62, Math.sin(a) * r * 0.62, (w / 2 + 0.017) * s], 0.009); }
      }
      return g;
    };
    // A twin-plate boom along +y of length L
    const boom = (p, L, w) => {
      const g = G(p);
      const holes = []; for (let y = 0.2; y < L - 0.16; y += 0.17) holes.push(K.circlePath(0, y, w * 0.28));
      const plate = fin([[-w / 2, 0], [-w / 2 + 0.02, L], [w / 2 - 0.02, L], [w / 2, 0]], 0.03, 0.006, holes);
      for (const s of [-1, 1]) add(g, plate, M.yellow, [0, 0, 0.085 * s]);
      add(g, RB(w * 0.5, L - 0.1, 0.13, 0.02), M.dark, [0, L / 2, 0]);
      for (const s of [-1, 1]) add(g, RB(0.02, L - 0.04, 0.2, 0.008), M.yellowDark, [(w / 2 - 0.01) * s, L / 2, 0]);
      for (const y of [0.06, L - 0.06]) for (const s of [-1, 1]) for (const x of [-1, 1]) bolt(g, [x * w * 0.3, y, 0.103 * s], 0.01);
      return g;
    };
    const ram = (p, a, b, split = 0.55) => {
      const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), mid = A.clone().lerp(B, split);
      const seg = (u, v, r, mat) => {
        const len = u.distanceTo(v), m = add(p, cyl(r, r, len, 16), mat);
        m.position.copy(u).lerp(v, 0.5); m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.clone().sub(u).normalize());
      };
      seg(A, mid, 0.032, M.dark); seg(mid, B, 0.016, M.chrome);
      add(p, sph(0.035, 12, 8), M.steel, a); add(p, sph(0.025, 12, 8), M.steel, b);
    };

    // ---- arm ----
    const shoulder = G(base, 0, 0.66, 0);
    motor(shoulder, 0.13, 0.32);
    const lower = G(shoulder); lower.rotation.z = 0.38;
    boom(lower, 0.95, 0.2);
    ram(lower, [0.16, 0.05, 0.16], [0.07, 0.62, 0.16]);
    add(lower, K.taperTube(K.curve([-0.12, 0.08, 0.13], [-0.14, 0.45, 0.13], [-0.12, 0.88, 0.13]), 0.016, 0.016, 20, 8), M.rubber);
    for (const y of [0.3, 0.55, 0.78]) add(lower, RB(0.045, 0.012, 0.045, 0.004), M.tie, [-0.135, y, 0.13]);
    const elbow = G(lower, 0, 0.95, 0);
    motor(elbow, 0.1, 0.26);
    const fore = G(elbow); fore.rotation.z = -1.45;
    boom(fore, 0.72, 0.16);
    ram(fore, [-0.12, 0.08, 0.14], [-0.06, 0.48, 0.14], 0.5);
    add(fore, K.taperTube(K.curve([0.1, 0.06, 0.12], [0.11, 0.36, 0.12], [0.09, 0.66, 0.12]), 0.013, 0.013, 16, 8), M.rubber);
    const wrist = G(fore, 0, 0.72, 0);
    motor(wrist, 0.075, 0.2);
    const head = G(wrist); head.rotation.z = -1.2;
    add(head, RB(0.15, 0.16, 0.16, 0.03), M.steel, [0, 0.12, 0]);
    add(head, RB(0.155, 0.03, 0.165, 0.008), M.hazard, [0, 0.06, 0]);
    for (const x of [-1, 1]) for (const y of [0.08, 0.17]) bolt(head, [x * 0.05, y, 0.082], 0.008);
    // camera on the side of the wrist
    const cam = G(head, -0.1, 0.15, 0.02);
    add(cam, RB(0.07, 0.08, 0.1, 0.015), M.dark);
    add(cam, cyl(0.026, 0.03, 0.03, 24), M.steel, [-0.045, 0, 0], [0, 0, Math.PI / 2]);
    const lens = add(cam, sph(0.019, 16, 12), M.lens, [-0.06, 0, 0]);
    const camLight = new THREE.PointLight(0x7fd1ff, 0.6, 0.6); camLight.position.set(-0.1, 0, 0); cam.add(camLight);
    // gripper
    add(head, RB(0.12, 0.06, 0.12, 0.012), M.yellow, [0, 0.23, 0]);
    const fingers = [];
    for (const s of [-1, 1]) {
      const f = G(head, 0.035 * s, 0.26, 0);
      add(f, fin([[-0.015, 0], [0.015, 0], [0.02 * s + 0.01, 0.12], [-0.005 * s, 0.2], [-0.02, 0.12]], 0.05, 0.004), M.chrome);
      for (const y of [0.06, 0.1, 0.14]) add(f, RB(0.008, 0.008, 0.052, 0.002), M.dark, [-0.012 * s, y, 0]);
      fingers.push({ f, s });
    }
    root.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });

    return {
      root,
      update(s, look, env) {
        lower.rotation.z = 0.38 + Math.sin(s * 0.9) * 0.06;
        fore.rotation.z = -1.45 + Math.sin(s * 0.9 + 0.7) * 0.1;
        head.rotation.z = -1.2 + Math.sin(s * 1.3) * 0.18 + look[0] * 0.15;
        base.rotation.y = look[0] * 0.15 + Math.sin(s * 0.4) * 0.08;
        const open = (Math.sin(s * 2.4) * 0.5 + 0.5) * 0.35;
        for (const { f, s: side } of fingers) f.rotation.z = -open * side;
        const blink = Math.sin(s * 3.1) > 0.92 ? 0.2 : 1;
        M.lens.emissiveIntensity = 3 * blink; camLight.intensity = 0.6 * blink;
        M.ledY.emissiveIntensity = Math.sin(s * 4) > 0 ? 2.5 : 0.3;
        if (env.under) env.under.intensity = 0.3;
        void leds;
      },
    };
  },
};
