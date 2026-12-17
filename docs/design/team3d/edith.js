// Edith in 3D: tactical glasses floating over the work. Machined gunmetal frames with sensors, vents and hinge
// screws, a live HUD in each lens, a floating review panel, two patrol drones and a scan beam reading a code page.
export default {
  key: 'edith', name: 'Edith', role: 'Principal Reviewer',
  colors: { rim: 0x56cfe1, rim2: 0x7f9cff, haze: 0x1a4a56, bg: 0x05090c, under: 0x56cfe1, sky: 0x9ab8c8 },
  cam: { target: [0, 1.1, 0], pos: [0.9, 1.7, 5.4] }, tile: { target: [0, 1.15, 0], pos: [0.3, 1.5, 6.2] },
  build(K) {
    const { THREE, G, add, RB, cyl, sph, ring, fin } = K;
    const CY = '#bff3fa';
    const M = {
      frame: K.metal(0x3a4652, { roughness: 0.32, bump: 0.25, env: 0.6, clearcoat: 0.5 }),
      frameDark: K.metal(0x161c22, { metalness: 0.8, roughness: 0.45, bump: 0.2, env: 0.35, clearcoat: 0 }),
      chrome: K.metal(0xc8d4dc, { roughness: 0.16, bump: 0, env: 0.7, clearcoat: 0.6, rmap: false }),
      vent: K.glow(0x56cfe1, 2), sensor: K.glow(0x56cfe1, 3), red: K.glow(0xe5383b, 3),
      drone: K.metal(0x5c6c78, { roughness: 0.35, bump: 0.2, env: 0.5 }),
    };
    const root = new THREE.Group();
    const hud = (side) => K.liveTexture(256, 160, (g, w, h, t) => {
      g.clearRect(0, 0, w, h);
      g.fillStyle = 'rgba(20,90,110,0.35)'; g.fillRect(0, 0, w, h);
      g.strokeStyle = CY; g.fillStyle = CY; g.lineWidth = 3;
      if (side < 0) {   // targeting reticle and threat bars
        const cx = 140, cy = 82;
        g.save(); g.translate(cx, cy); g.rotate(t * 0.9);
        g.setLineDash([22, 10, 6, 10]); g.beginPath(); g.arc(0, 0, 46, 0, 7); g.stroke(); g.restore(); g.setLineDash([]);
        g.beginPath(); g.arc(cx, cy, 22, 0, 7); g.stroke();
        g.beginPath(); g.moveTo(cx, cy - 40); g.lineTo(cx, cy - 26); g.moveTo(cx, cy + 26); g.lineTo(cx, cy + 40); g.moveTo(cx - 40, cy); g.lineTo(cx - 26, cy); g.moveTo(cx + 26, cy); g.lineTo(cx + 40, cy); g.stroke();
        g.fillStyle = Math.sin(t * 6) > 0 ? '#e5383b' : '#5a1416'; g.beginPath(); g.arc(cx, cy, 5, 0, 7); g.fill();
        for (let i = 0; i < 4; i++) { g.fillStyle = i === 3 ? '#e5383b' : '#56cfe1'; g.fillRect(18, 40 + i * 22, 16 + i * 10, 9); }
        g.fillStyle = CY; g.fillRect(200, 30, 40, 6); g.fillRect(200, 124, 34, 6);
      } else {           // review checklist and trend line
        for (let i = 0; i < 4; i++) {
          g.fillStyle = 'rgba(191,243,250,.7)'; g.fillRect(20, 26 + i * 28, 120 - (i % 2) * 30, 8);
          g.lineWidth = 5; g.beginPath();
          if (i === 2) { g.strokeStyle = '#e5383b'; g.moveTo(186, 20 + i * 28); g.lineTo(202, 36 + i * 28); g.moveTo(202, 20 + i * 28); g.lineTo(186, 36 + i * 28); }
          else { g.strokeStyle = '#5cc28a'; g.moveTo(184, 30 + i * 28); g.lineTo(192, 38 + i * 28); g.lineTo(208, 18 + i * 28); }
          g.stroke();
        }
        g.strokeStyle = '#56cfe1'; g.lineWidth = 2; g.beginPath();
        for (let x = 0; x <= 200; x += 10) g.lineTo(20 + x, 146 - 12 - Math.sin(x / 20 + t) * 8 - x * 0.05);
        g.stroke();
      }
      const sy = ((t * 50) % (h + 20)) - 10; g.fillStyle = 'rgba(230,251,255,.55)'; g.fillRect(0, sy, w, 3);
    });

    // ---- glasses ----
    const glasses = G(root, 0, 1.32, 0); glasses.scale.setScalar(1.35);
    const lensPts = [[-0.17, 0.08], [-0.17, 0.11, -0.13, 0.11], [0.13, 0.11], [0.17, 0.11, 0.17, 0.07], [0.15, -0.06], [0.14, -0.11, 0.08, -0.11], [-0.11, -0.11], [-0.17, -0.11, -0.17, -0.06]];
    const scaleP = (pts, k) => pts.map((p) => p.map((v) => v * k));
    const huds = [];
    for (const s of [-1, 1]) {
      const side = G(glasses, 0.22 * s, 0, 0); side.scale.x = s;
      const holePath = new THREE.Path(); const lp = scaleP(lensPts, 0.92);
      holePath.moveTo(...lp[0]); for (let i = 1; i < lp.length; i++) { const p = lp[i]; p.length === 4 ? holePath.quadraticCurveTo(...p) : holePath.lineTo(...p); } holePath.closePath();
      add(side, fin(scaleP(lensPts, 1.12), 0.045, 0.01, [holePath]), s < 0 ? M.frame : M.frame);
      // lens with HUD
      const t = hud(s); huds.push(t);
      const lensGeo = new THREE.ShapeGeometry((() => { const sh = new THREE.Shape(); sh.moveTo(...lp[0]); for (let i = 1; i < lp.length; i++) { const p = lp[i]; p.length === 4 ? sh.quadraticCurveTo(...p) : sh.lineTo(...p); } sh.closePath(); return sh; })(), 16);
      const uv = lensGeo.attributes.uv, pos = lensGeo.attributes.position;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) * s) / 0.34 + 0.5, pos.getY(i) / 0.22 + 0.5);
      add(side, lensGeo, new THREE.MeshBasicMaterial({ map: t, transparent: true, opacity: 0.95, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }), [0, 0, 0.004]);
      add(side, lensGeo, new THREE.MeshPhysicalMaterial({ color: 0x0a2a32, transparent: true, opacity: 0.35, roughness: 0.05, metalness: 0, clearcoat: 1, side: THREE.DoubleSide, depthWrite: false }), [0, 0, -0.004]);
      // brow bar with vents, sensors, hinges, temple arms
      add(side, RB(0.36, 0.035, 0.06, 0.012), M.frameDark, [0, 0.135, 0.005]);
      for (let i = 0; i < 5; i++) add(side, RB(0.025, 0.006, 0.01, 0.002), M.vent, [-0.08 + i * 0.04, 0.137, 0.036]);
      add(side, cyl(0.016, 0.016, 0.02, 16), M.frameDark, [0.19, 0.06, 0.02], [Math.PI / 2, 0, 0]);
      add(side, sph(0.008, 10, 8), M.sensor, [0.19, 0.06, 0.032]);
      add(side, RB(0.05, 0.09, 0.06, 0.012), M.frameDark, [0.2, 0.0, -0.01]);
      for (const y of [-0.025, 0.025]) add(side, cyl(0.007, 0.007, 0.064, 8), M.chrome, [0.2, y, -0.01], [Math.PI / 2, 0, 0]);
      const arm = G(side, 0.215, 0.02, -0.04); arm.rotation.set(0.12, -0.08, 0);
      add(arm, RB(0.022, 0.035, 0.42, 0.01), M.frame, [0, 0, -0.21]);
      add(arm, RB(0.024, 0.012, 0.3, 0.004), M.frameDark, [0, 0.012, -0.2]);
      add(arm, RB(0.022, 0.08, 0.06, 0.012), M.frame, [0, -0.04, -0.43], [0.6, 0, 0]);
    }
    // bridge
    add(glasses, K.taperTube(K.curve([-0.05, 0.03, 0.01], [0, 0.065, 0.02], [0.05, 0.03, 0.01]), 0.016, 0.016, 16, 10), M.chrome);
    add(glasses, RB(0.06, 0.02, 0.04, 0.008), M.frameDark, [0, 0.12, 0.01]);
    for (const s of [-1, 1]) add(glasses, RB(0.014, 0.03, 0.03, 0.005), M.frameDark, [0.035 * s, -0.03, 0.02], [0.3, 0, 0.3 * s]);

    // ---- floating review panel ----
    const panelTex = K.liveTexture(320, 200, (g, w, h, t) => {
      g.fillStyle = 'rgba(10,40,50,.75)'; g.fillRect(0, 0, w, h);
      g.fillStyle = 'rgba(86,207,225,.25)'; g.fillRect(0, 0, w, 26); g.fillStyle = CY; g.fillRect(12, 10, 80, 6); g.fillRect(250, 10, 56, 6);
      for (let i = 0; i < 6; i++) {
        const y = 42 + i * 25;
        if (i === 3) { g.fillStyle = 'rgba(229,56,59,.22)'; g.fillRect(8, y - 8, 250, 20); }
        g.fillStyle = 'rgba(191,243,250,.6)'; g.fillRect(16, y, 60 + ((i * 47) % 120), 6);
        g.lineWidth = 4; g.beginPath();
        if (i === 3) { if (Math.sin(t * 5) > 0) { g.strokeStyle = '#e5383b'; g.moveTo(276, y - 6); g.lineTo(292, y + 10); g.moveTo(292, y - 6); g.lineTo(276, y + 10); } }
        else { g.strokeStyle = '#5cc28a'; g.moveTo(274, y + 2); g.lineTo(282, y + 9); g.lineTo(296, y - 6); }
        g.stroke();
      }
      const sy = ((t * 40) % h); g.fillStyle = 'rgba(191,243,250,.5)'; g.fillRect(0, sy, w, 2);
      g.strokeStyle = '#56cfe1'; g.lineWidth = 3; g.strokeRect(1.5, 1.5, w - 3, h - 3);
    });
    const panel = G(root, 0, 2.05, -0.2);
    add(panel, new THREE.PlaneGeometry(0.8, 0.5), new THREE.MeshBasicMaterial({ map: panelTex, transparent: true, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending }));
    add(panel, cyl(0.002, 0.002, 0.42, 6), new THREE.MeshBasicMaterial({ color: 0x56cfe1, transparent: true, opacity: 0.4 }), [0, -0.45, 0.1]);

    // ---- code page on the floor and the reading beam ----
    const pageTex = K.liveTexture(256, 256, (g, w, h, t) => {
      g.fillStyle = '#0b1620'; g.fillRect(0, 0, w, h);
      for (let i = 0; i < 14; i++) { g.fillStyle = i === 8 ? '#e5383b' : 'rgba(86,207,225,.55)'; g.fillRect(20 + (i * 13 % 4) * 12, 16 + i * 16, 60 + (i * 37 % 120), 7); }
      const sy = (t * 60) % h; g.fillStyle = 'rgba(191,243,250,.35)'; g.fillRect(0, sy, w, 10);
      g.strokeStyle = '#2a4a56'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
    });
    add(root, new THREE.PlaneGeometry(0.9, 0.9), new THREE.MeshStandardMaterial({ map: pageTex, emissive: 0xffffff, emissiveMap: pageTex, emissiveIntensity: 0.6, roughness: 0.6 }), [0, 0.005, 0.25], [-Math.PI / 2, 0, 0]);
    const beamMat = new THREE.MeshBasicMaterial({ color: 0x56cfe1, map: K.tex.beam(), transparent: true, opacity: 0.13, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
    add(root, cyl(0.24, 0.46, 1.16, 4, true, Math.PI / 4), beamMat, [0, 0.66, 0.16], [0.08, 0, 0], [1.3, 1, 0.75]);

    // ---- drones ----
    const drone = (x, y, z) => {
      const d = G(root, x, y, z), rotors = [];
      add(d, sph(0.07, 24, 16), M.drone, [0, 0, 0], [0, 0, 0], [1, 0.6, 1]);
      add(d, ring(0.07, 0.008, Math.PI * 2, 8, 32), M.frameDark, [0, 0, 0], [Math.PI / 2, 0, 0]);
      add(d, cyl(0.03, 0.03, 0.02, 20), M.frameDark, [0, -0.01, 0.06], [Math.PI / 2, 0, 0]);
      add(d, sph(0.016, 12, 8), M.sensor, [0, -0.01, 0.072]);
      for (let i = 0; i < 4; i++) {
        const a = (i / 4) * Math.PI * 2 + Math.PI / 4, ax = Math.cos(a) * 0.13, az = Math.sin(a) * 0.13;
        add(d, RB(0.12, 0.012, 0.02, 0.005), M.frameDark, [ax / 2, 0.01, az / 2], [0, -a, 0]);
        add(d, cyl(0.016, 0.016, 0.03, 12), M.frameDark, [ax, 0.02, az]);
        const r = G(d, ax, 0.04, az); add(r, RB(0.12, 0.003, 0.016, 0.002), M.chrome); add(r, RB(0.12, 0.003, 0.016, 0.002), M.chrome, [0, 0, 0], [0, Math.PI / 2, 0]);
        rotors.push(r);
      }
      for (const s of [-1, 1]) add(d, RB(0.008, 0.05, 0.008, 0.003), M.frameDark, [0.035 * s, -0.06, 0]);
      const l = new THREE.PointLight(0x56cfe1, 0.4, 0.6); l.position.set(0, -0.02, 0.12); d.add(l);
      return { d, rotors, base: [x, y, z] };
    };
    const drones = [drone(-0.75, 0.95, 0.3), drone(0.72, 1.05, 0.2)];
    root.traverse((o) => { if (o.isMesh && !o.material.transparent) { o.castShadow = true; o.receiveShadow = true; } });

    return {
      root,
      update(s, look, env) {
        glasses.position.y = 1.32 + Math.sin(s * 1.2) * 0.03;
        glasses.rotation.y += (look[0] * 0.45 - glasses.rotation.y) * 0.06;
        glasses.rotation.x += (look[1] * 0.25 - glasses.rotation.x) * 0.06;
        for (const t of huds) t.userData.redraw(s);
        panelTex.userData.redraw(s); pageTex.userData.redraw(s);
        panel.position.y = 2.05 + Math.sin(s * 0.9) * 0.02;
        drones.forEach((D, i) => {
          D.d.position.set(D.base[0] + Math.sin(s * 0.6 + i * 2) * 0.08, D.base[1] + Math.sin(s * 1.5 + i) * 0.04, D.base[2] + Math.cos(s * 0.6 + i * 2) * 0.08);
          D.d.rotation.y = Math.sin(s * 0.5 + i) * 0.5;
          D.rotors.forEach((r) => { r.rotation.y = s * 40; });
        });
        M.sensor.emissiveIntensity = Math.sin(s * 3) > 0.5 ? 4 : 1.5;
        if (env.under) env.under.intensity = 0.5;
      },
    };
  },
};
