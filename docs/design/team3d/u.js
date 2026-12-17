// U in 3D: a slim white precision arm on a round pedestal with green joint rings and cable sleeves, probing a
// circuit board on a test stand. The pedestal screen ticks off results; board LEDs answer the probe.
export default {
  key: 'u', name: 'U', role: 'QA & Test',
  colors: { rim: 0x5cc28a, rim2: 0x9dffc8, haze: 0x1f4a36, bg: 0x060a08, under: 0x9dffc8, sky: 0xa8d8c0 },
  cam: { target: [0, 1.0, 0], pos: [1.2, 1.5, 5.4] }, tile: { target: [0, 1.0, 0], pos: [0.6, 1.3, 6.2] },
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring } = K;
    const shell = new THREE.MeshPhysicalMaterial({ color: 0xeef3f0, roughness: 0.28, metalness: 0.05, clearcoat: 1, clearcoatRoughness: 0.15 }); shell.envMapIntensity = 0.7;
    const M = {
      shell, shellGrey: (() => { const m = shell.clone(); m.color.set(0xb9c6bf); return m; })(),
      dark: K.metal(0x1a2420, { metalness: 0.6, roughness: 0.5, bump: 0.2, env: 0.3, clearcoat: 0 }),
      steel: K.metal(0x8a9a92, { roughness: 0.35, bump: 0, env: 0.5, rmap: false }),
      chrome: K.metal(0xd8e4de, { roughness: 0.15, bump: 0, env: 0.7, clearcoat: 0.6, rmap: false }),
      green: K.glow(0x5cc28a, 1.4), greenHi: K.glow(0x9dffc8, 3),
      sleeve: new THREE.MeshStandardMaterial({ color: 0x2a6a4a, roughness: 0.6 }),
      pcb: new THREE.MeshStandardMaterial({ color: 0x0f3d28, roughness: 0.5, metalness: 0.2, bumpMap: K.tex.panel(), bumpScale: 0.6 }),
      chip: new THREE.MeshStandardMaterial({ color: 0x15181d, roughness: 0.4 }),
      solder: K.metal(0xd8c070, { roughness: 0.3, bump: 0, env: 0.6, rmap: false }),
      ledG: K.glow(0x5cc28a, 3), ledR: K.glow(0xe5383b, 3),
    };
    const root = new THREE.Group();
    const status = K.liveTexture(160, 120, (g, w, h, t) => {
      g.fillStyle = '#06100b'; g.fillRect(0, 0, w, h);
      const rows = [['pass', '#7dffb4'], ['pass', '#7dffb4'], ['fail', '#e5383b']];
      rows.forEach(([r, c], i) => {
        g.fillStyle = 'rgba(92,194,138,.5)'; g.fillRect(12, 18 + i * 32, 80, 8);
        g.strokeStyle = c; g.lineWidth = 5; g.beginPath();
        if (r === 'pass') { g.moveTo(112, 22 + i * 32); g.lineTo(122, 32 + i * 32); g.lineTo(142, 12 + i * 32); }
        else if (Math.sin(t * 5) > 0) { g.moveTo(114, 12 + i * 32); g.lineTo(140, 34 + i * 32); g.moveTo(140, 12 + i * 32); g.lineTo(114, 34 + i * 32); }
        g.stroke();
      });
    });

    // ---- pedestal ----
    const P = G(root, -0.35, 0, 0);
    add(P, cyl(0.42, 0.45, 0.08, 48), M.dark, [0, 0.04, 0]);
    add(P, cyl(0.4, 0.4, 0.02, 48), M.shellGrey, [0, 0.09, 0]);
    add(P, cyl(0.24, 0.3, 0.48, 40), M.shell, [0, 0.34, 0]);
    add(P, ring(0.245, 0.012, Math.PI * 2, 8, 48), M.green, [0, 0.58, 0], [Math.PI / 2, 0, 0]);
    const scr = add(P, new THREE.PlaneGeometry(0.2, 0.15), new THREE.MeshBasicMaterial({ map: status }), [0, 0.32, 0.285], [-0.08, 0, 0]);
    add(P, RB(0.23, 0.18, 0.01, 0.01), M.dark, [0, 0.32, 0.276], [-0.08, 0, 0]);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; add(P, cyl(0.012, 0.012, 0.012, 6), M.steel, [Math.cos(a) * 0.4, 0.086, Math.sin(a) * 0.4]); }
    add(P, K.taperTube(K.curve([0.22, 0.12, 0.2], [0.38, 0.3, 0.12], [0.26, 0.55, 0.1], [0.1, 0.66, 0.08]), 0.02, 0.02, 24, 8), M.sleeve);

    // ring joint on the z axis
    const joint = (p, r) => {
      const g = G(p);
      add(g, cyl(r, r, 0.2, 40), M.dark, [0, 0, 0], [Math.PI / 2, 0, 0]);
      for (const s of [-1, 1]) {
        add(g, ring(r * 0.86, r * 0.12, Math.PI * 2, 10, 40), M.green, [0, 0, 0.1 * s]);
        add(g, cyl(r * 0.55, r * 0.55, 0.02, 32), M.shellGrey, [0, 0, 0.105 * s], [Math.PI / 2, 0, 0]);
        add(g, cyl(r * 0.2, r * 0.2, 0.03, 16), M.dark, [0, 0, 0.11 * s], [Math.PI / 2, 0, 0]);
      }
      return g;
    };
    // a smooth tapered shell along +y
    const seg = (p, L, r0, r1) => {
      const g = G(p);
      const pts = []; const n = 16;
      for (let i = 0; i <= n; i++) { const t = i / n, y = t * L; const r = (r0 + (r1 - r0) * t) * (1 - Math.pow(Math.abs(t - 0.5) * 2, 6) * 0.25); pts.push(new THREE.Vector2(r, y)); }
      add(g, new THREE.LatheGeometry(pts, 32), M.shell, [0, 0, 0], [0, 0, 0], [1, 1, 0.82]);
      add(g, RB(r0 * 0.7, L * 0.22, 0.02, 0.008), M.shellGrey, [0, L * 0.5, r0 * 0.72]);
      for (let k = 0; k < 3; k++) add(g, RB(r0 * 0.5, 0.008, 0.01, 0.003), M.dark, [0, L * 0.44 + k * 0.025, r0 * 0.74]);
      return g;
    };

    const sh = G(P, 0, 0.66, 0); joint(sh, 0.12);
    const upper = G(sh); upper.rotation.z = -0.14;
    seg(upper, 1.0, 0.1, 0.075);
    add(upper, K.taperTube(K.curve([0.1, 0.1, 0.06], [0.11, 0.5, 0.06], [0.08, 0.92, 0.05]), 0.013, 0.013, 20, 8), M.sleeve);
    const el = G(upper, 0, 1.0, 0); joint(el, 0.09);
    const fore = G(el); fore.rotation.z = -2.05;
    seg(fore, 0.65, 0.07, 0.05);
    const wr = G(fore, 0, 0.65, 0); joint(wr, 0.06);
    const tool = G(wr); tool.rotation.z = -0.95;
    add(tool, RB(0.1, 0.11, 0.1, 0.025), M.shell, [0, 0.07, 0]);
    add(tool, RB(0.05, 0.11, 0.06, 0.01), M.shellGrey, [0.035, 0.07, 0]);
    add(tool, RB(0.04, 0.05, 0.05, 0.008), M.dark, [-0.05, 0.14, 0]);
    const scanner = add(tool, sph(0.012, 10, 8), M.greenHi, [-0.05, 0.17, 0]);
    add(tool, cyl(0.016, 0.022, 0.06, 16), M.steel, [0.02, 0.15, 0]);
    add(tool, cone(0.012, 0.08), M.chrome, [0.02, 0.22, 0]);
    const tip = add(tool, sph(0.008, 10, 8), M.greenHi, [0.02, 0.265, 0]);
    const tipLight = new THREE.PointLight(0x9dffc8, 0.6, 0.5); tipLight.position.set(0.02, 0.27, 0); tool.add(tipLight);
    const beam = add(tool, new THREE.ConeGeometry(0.06, 0.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0x9dffc8, transparent: true, opacity: 0.08, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), [-0.05, 0.27, 0], [Math.PI, 0, 0]);
    function cone(r, h) { return new THREE.ConeGeometry(r, h, 16); }

    // ---- test stand and board ----
    const S = G(root, 0.42, 0, 0.02);
    add(S, RB(0.34, 0.06, 0.3, 0.02), M.dark, [0, 0.03, 0]);
    add(S, cyl(0.025, 0.03, 0.86, 16), M.steel, [0, 0.49, 0]);
    const B = G(S, -0.08, 0.93, 0); B.rotation.set(0.45, 0, 0.06);
    add(B, RB(0.42, 0.02, 0.24, 0.006), M.pcb);
    for (let i = 0; i < 9; i++) add(B, RB(0.36 * Math.random() + 0.05, 0.002, 0.005, 0.001), M.solder, [-0.1 + Math.random() * 0.2, 0.011, -0.1 + i * 0.025]);
    add(B, RB(0.08, 0.018, 0.06, 0.004), M.chip, [-0.12, 0.018, -0.03]);
    for (let i = 0; i < 5; i++) for (const s of [-1, 1]) add(B, RB(0.006, 0.004, 0.012, 0.001), M.solder, [-0.15 + i * 0.015, 0.012, -0.03 + 0.036 * s]);
    add(B, RB(0.05, 0.014, 0.05, 0.004), M.chip, [0.0, 0.016, 0.04]);
    add(B, cyl(0.012, 0.012, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x3a4a7a, roughness: 0.4 }), [0.08, 0.025, -0.05]);
    add(B, cyl(0.012, 0.012, 0.03, 12), new THREE.MeshStandardMaterial({ color: 0x7a3a3a, roughness: 0.4 }), [0.11, 0.025, -0.05]);
    const lg = add(B, sph(0.01, 10, 8), M.ledG, [0.16, 0.018, 0.07]), lr = add(B, sph(0.01, 10, 8), M.ledR, [0.18, 0.018, 0.07]);
    for (const [x, z] of [[-0.06, 0.06], [0.03, -0.07], [0.12, 0.03]]) add(B, cyl(0.008, 0.008, 0.004, 12), M.solder, [x, 0.012, z]);
    root.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });
    void scr; void tip; void beam;

    return {
      root,
      update(s, look, env) {
        upper.rotation.z = -0.14 + Math.sin(s * 0.8) * 0.04;
        fore.rotation.z = -2.05 + Math.sin(s * 0.8 + 0.6) * 0.06;
        tool.rotation.z = -0.95 + Math.sin(s * 1.1) * 0.1;
        P.rotation.y = look[0] * 0.2;
        status.userData.redraw(s);
        const touch = Math.sin(s * 2.2) > 0.6;
        M.greenHi.emissiveIntensity = touch ? 5 : 2; tipLight.intensity = touch ? 1 : 0.3;
        M.ledG.emissiveIntensity = Math.sin(s * 3) > 0 ? 3 : 0.4; M.ledR.emissiveIntensity = Math.sin(s * 3 + 2) > 0.5 ? 3 : 0.3;
        scanner.material = M.greenHi;
        if (env.under) env.under.intensity = 0.3;
        void lg; void lr;
      },
    };
  },
};
