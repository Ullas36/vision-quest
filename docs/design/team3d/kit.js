// Shared 3D kit for the Vision Quest cast: geometry helpers, procedural textures, material presets,
// a jointed humanoid rig and the idle motion every humanoid shares. Units are metres; figures stand ~2 m tall.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };

// ---------- geometry ----------
export const G = (parent, x = 0, y = 0, z = 0) => { const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g; };
export function add(parent, geo, mat, p = [0, 0, 0], r = [0, 0, 0], s = [1, 1, 1]) {
  const m = new THREE.Mesh(geo, mat); m.position.set(...p); m.rotation.set(...r); m.scale.set(...s); parent.add(m); return m;
}
export const RB = (w, h, d, rad = 0.012) => new RoundedBoxGeometry(w, h, d, 3, Math.min(rad, w / 2.2, h / 2.2, d / 2.2));
export const cyl = (rt, rb, h, seg = 16, open = false, t0 = 0, tl = Math.PI * 2) => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open, t0, tl);
export const sph = (r, ws = 24, hs = 18) => new THREE.SphereGeometry(r, ws, hs);
export const ring = (r, t, arc = Math.PI * 2, rs = 8, ts = 40) => new THREE.TorusGeometry(r, t, rs, ts, arc);
export const cone = (r, h, seg = 12) => new THREE.ConeGeometry(r, h, seg);

/** Extrude a 2D outline. Points are [x,y] (line) or [cx,cy,x,y] (quadratic curve). Optional holes in the same format. */
export function fin(points, depth, bevel = 0.004, holes = []) {
  const toPath = (pts, P) => { P.moveTo(...pts[0]); for (let i = 1; i < pts.length; i++) { const p = pts[i]; p.length === 4 ? P.quadraticCurveTo(p[0], p[1], p[2], p[3]) : P.lineTo(p[0], p[1]); } P.closePath(); return P; };
  const s = toPath(points, new THREE.Shape());
  for (const h of holes) s.holes.push(h instanceof THREE.Path ? h : toPath(h, new THREE.Path()));
  const g = new THREE.ExtrudeGeometry(s, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 18 });
  g.translate(0, 0, -depth / 2);
  return g;
}
export function circlePath(x, y, r) { const p = new THREE.Path(); p.absarc(x, y, r, 0, Math.PI * 2, true); return p; }

/** A tube along a curve whose radius tapers from r0 to r1 (horns, claws, hair strands, cables). */
export function taperTube(curve, r0, r1, seg = 24, rad = 10, ease = (t) => t) {
  const frames = curve.computeFrenetFrames(seg, false);
  const pos = [], idx = [];
  for (let i = 0; i <= seg; i++) {
    const t = i / seg, c = curve.getPointAt(t), r = r0 + (r1 - r0) * ease(t);
    const N = frames.normals[i], B = frames.binormals[i];
    for (let j = 0; j <= rad; j++) {
      const a = (j / rad) * Math.PI * 2, cs = Math.cos(a), sn = Math.sin(a);
      pos.push(c.x + r * (cs * N.x + sn * B.x), c.y + r * (cs * N.y + sn * B.y), c.z + r * (cs * N.z + sn * B.z));
    }
  }
  for (let i = 0; i < seg; i++) for (let j = 0; j < rad; j++) {
    const a = i * (rad + 1) + j, b = a + rad + 1;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
  return g;
}
export const curve = (...pts) => new THREE.CatmullRomCurve3(pts.map((p) => new THREE.Vector3(...p)));

/** A curved sheet (cape, coat tail) hanging from an arc: width, height, curvature, segments. Returns geometry with base positions stored for waving. */
export function sheet(w, h, bend = 0.4, flare = 0.3, sx = 18, sy = 24) {
  const g = new THREE.PlaneGeometry(w, h, sx, sy);
  const p = g.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i), t = (h / 2 - y) / h;        // t = 0 at top, 1 at bottom
    const xx = x * (1 + flare * t);
    const z = -Math.pow(Math.abs(xx) / (w / 2), 2) * bend * (0.5 + t * 0.5);
    p.setXYZ(i, xx, y - h / 2, z);
  }
  g.computeVertexNormals();
  g.userData.base = Float32Array.from(p.array);
  return g;
}
export function waveSheet(geo, time, amp = 0.03, speed = 1.6) {
  const p = geo.attributes.position, b = geo.userData.base;
  let minY = Infinity; for (let i = 1; i < b.length; i += 3) minY = Math.min(minY, b[i]);
  for (let i = 0; i < p.count; i++) {
    const x = b[i * 3], y = b[i * 3 + 1], z = b[i * 3 + 2], t = y / minY;
    p.setZ(i, z - Math.sin(time * speed + x * 3 + t * 4) * amp * t * t);
    p.setX(i, x + Math.sin(time * speed * 0.7 + t * 3) * amp * 0.4 * t * t);
  }
  p.needsUpdate = true; geo.computeVertexNormals();
}

// ---------- textures ----------
const canvasTex = (w, h, draw, repeat = [1, 1], color = false) => {
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat);
  if (color) t.colorSpace = THREE.SRGBColorSpace;
  t.userData.canvas = c; return t;
};
export const rng = (seed) => { let s = seed; return () => ((s = (s * 16807) % 2147483647) / 2147483647); };

export function panelTexture(seed = 7, repeat = 2) {
  return canvasTex(512, 512, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512); const r = rng(seed);
    for (let i = 0; i < 70; i++) {
      const x = r() * 512, y = r() * 512, hz = r() > 0.45, len = 40 + r() * 220;
      g.strokeStyle = '#2e2e2e'; g.lineWidth = 2 + r() * 2; g.beginPath(); g.moveTo(x, y); hz ? g.lineTo(x + len, y) : g.lineTo(x, y + len); g.stroke();
      g.strokeStyle = '#b4b4b4'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 1.5, y + 1.5); hz ? g.lineTo(x + len, y + 1.5) : g.lineTo(x + 1.5, y + len); g.stroke();
    }
    for (let i = 0; i < 60; i++) { g.fillStyle = '#3a3a3a'; g.beginPath(); g.arc(r() * 512, r() * 512, 2.2, 0, 7); g.fill(); }
  }, [repeat, repeat]);
}
export function roughTexture(repeat = 3) {
  return canvasTex(256, 256, (g) => {
    const img = g.createImageData(256, 256);
    for (let i = 0; i < img.data.length; i += 4) { const y = (i / 4 / 256) | 0; const v = 95 + Math.sin(y * 0.9) * 18 + Math.random() * 30; img.data[i] = img.data[i + 1] = img.data[i + 2] = v; img.data[i + 3] = 255; }
    g.putImageData(img, 0, 0);
  }, [repeat, repeat]);
}
export function hexTexture(line = '#bff0ff', repeat = 4) {
  return canvasTex(256, 222, (g) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, 256, 222); g.strokeStyle = line; g.lineWidth = 3;
    const R = 32, H = Math.sqrt(3) * R;
    for (let col = -1; col < 6; col++) for (let row = -1; row < 4; row++) {
      const cx = col * R * 1.5, cy = row * H + (col % 2 ? H / 2 : 0);
      g.beginPath(); for (let k = 0; k < 6; k++) { const a = (k / 6) * Math.PI * 2; g.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); } g.closePath(); g.stroke();
    }
  }, [repeat, repeat]);
}
export function meshTexture(repeat = 6) {
  return canvasTex(64, 64, (g) => {
    g.fillStyle = '#7a7a7a'; g.fillRect(0, 0, 64, 64); g.strokeStyle = '#3a3a3a'; g.lineWidth = 3;
    g.beginPath(); g.moveTo(0, 0); g.lineTo(64, 64); g.moveTo(64, 0); g.lineTo(0, 64); g.stroke();
    g.strokeStyle = '#b0b0b0'; g.lineWidth = 1; g.beginPath(); g.moveTo(2, 0); g.lineTo(64, 62); g.stroke();
  }, [repeat, repeat]);
}
export function scaleTexture(repeat = 6) {
  return canvasTex(64, 64, (g) => {
    g.fillStyle = '#808080'; g.fillRect(0, 0, 64, 64);
    for (let row = -1; row < 5; row++) for (let col = -1; col < 5; col++) {
      const x = col * 16 + (row % 2 ? 8 : 0), y = row * 14;
      const gr = g.createRadialGradient(x + 8, y + 2, 1, x + 8, y + 4, 12); gr.addColorStop(0, '#d0d0d0'); gr.addColorStop(1, '#303030');
      g.fillStyle = gr; g.beginPath(); g.arc(x + 8, y + 2, 9, 0, Math.PI); g.fill();
    }
  }, [repeat, repeat]);
}
export function stripeTexture(a = '#f2c84a', b = '#16140c', repeat = [6, 1]) {
  return canvasTex(64, 64, (g) => {
    g.fillStyle = a; g.fillRect(0, 0, 64, 64); g.fillStyle = b;
    for (let x = -64; x < 128; x += 32) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x + 16, 64); g.lineTo(x + 80, 0); g.lineTo(x + 64, 0); g.fill(); }
  }, repeat, true);
}
export function scanTexture() {
  return canvasTex(4, 64, (g) => { g.fillStyle = '#000'; g.fillRect(0, 0, 4, 64); g.fillStyle = '#fff'; for (let y = 0; y < 64; y += 4) g.fillRect(0, y, 4, 1.5); }, [1, 60]);
}
/** A canvas texture you can redraw each frame (screens, HUDs). draw(g, w, h, t). */
export function liveTexture(w, h, draw) {
  const t = canvasTex(w, h, (g) => draw(g, w, h, 0), [1, 1], true);
  t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  t.userData.redraw = (time) => { draw(t.userData.canvas.getContext('2d'), w, h, time); t.needsUpdate = true; };
  return t;
}
export function smokeTexture() {
  return canvasTex(128, 128, (g) => {
    const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
    r.addColorStop(0, 'rgba(255,255,255,0.55)'); r.addColorStop(0.5, 'rgba(255,255,255,0.18)'); r.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  });
}
export function beamTexture() {
  return canvasTex(8, 128, (g) => { const gr = g.createLinearGradient(0, 0, 0, 128); gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(255,255,255,1)'); g.fillStyle = gr; g.fillRect(0, 0, 8, 128); });
}

// ---------- materials ----------
const shared = {};
const once = (k, f) => shared[k] || (shared[k] = f());
export const tex = {
  panel: () => once('panel', () => panelTexture(7)),
  rough: () => once('rough', () => roughTexture()),
  hex: () => once('hex', () => hexTexture()),
  mesh: () => once('mesh', () => meshTexture()),
  scale: () => once('scale', () => scaleTexture()),
  scan: () => once('scan', () => scanTexture()),
  beam: () => once('beam', () => beamTexture()),
  smoke: () => once('smoke', () => smokeTexture()),
};

/** Painted metal: color, metalness, roughness, bump amount, env intensity. */
export function metal(color, { metalness = 1, roughness = 0.38, bump = 0.3, env = 0.5, clearcoat = 0.25, map = 'panel', rmap = true } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, metalness, roughness, roughnessMap: rmap ? tex.rough() : null, bumpMap: bump ? tex[map]() : null, bumpScale: bump, clearcoat, clearcoatRoughness: 0.3 });
  m.envMapIntensity = env; return m;
}
export function glow(color, intensity = 3) {
  return new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: intensity, roughness: 0.4 });
}
export function skin(color, { sheen = 0x000000, roughness = 0.55, clearcoat = 0.15, env = 0.4 } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0.05, clearcoat, clearcoatRoughness: 0.5, sheen: 0.5, sheenColor: new THREE.Color(sheen), sheenRoughness: 0.6 });
  m.envMapIntensity = env; return m;
}
export function cloth(color, { map = null, bump = 0.25, roughness = 0.75, sheen = 0x222222, side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color, roughness, metalness: 0.0, sheen: 1, sheenColor: new THREE.Color(sheen), sheenRoughness: 0.5, bumpMap: map ? tex[map]() : null, bumpScale: bump, side });
  m.envMapIntensity = 0.3; return m;
}
/** See-through light: a hologram panel. Additive, double sided, no depth write so layers glow through each other. */
export function holo(color, { opacity = 0.35, map = null, intensity = 1.2 } = {}) {
  return new THREE.MeshStandardMaterial({
    color: 0x000000, emissive: color, emissiveIntensity: intensity, emissiveMap: map, transparent: true, opacity,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
  });
}
export const lineMat = (color, opacity = 0.8) => new THREE.LineBasicMaterial({ color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false });

/** Draw bright edges over every mesh in a group (holograms, faceted looks). */
export function edges(root, color, opacity = 0.7, angle = 25) {
  const lm = lineMat(color, opacity), list = [];
  root.traverse((o) => { if (o.isMesh && !o.userData.noEdges) list.push(o); });
  for (const o of list) { const l = new THREE.LineSegments(new THREE.EdgesGeometry(o.geometry, angle), lm); l.userData.noEdges = true; o.add(l); }
  return lm;
}

// ---------- humanoid rig ----------
/**
 * Builds a jointed body and calls the character's part painters to dress each joint.
 * opts.dims: proportions. opts.parts: { pelvis, spine, chest, neck, head, shoulder, upper, forearm, hand, thigh, shin, foot } painters,
 * each called as painter(group, side, K) where side is -1 (character's right, screen left) or +1.
 * opts.fingers: { mat, tip, claw, r, lens } per side via function(side). opts.pose: initial joint angles.
 */
export function humanoid(opts) {
  const d = Object.assign({ hipY: 1.02, chestY: 0.52, neckY: 0.2, headY: 0.17, shoulderX: 0.37, shoulderY: 0.07, upper: 0.37, fore: 0.39, hipX: 0.13, thigh: 0.47, shin: 0.46 }, opts.dims || {});
  const P = opts.parts, root = new THREE.Group(), rig = { arms: [], legs: [], d };
  const call = (k, g, s) => P[k] && P[k](g, s);
  rig.pelvis = G(root, 0, d.hipY, 0); call('pelvis', rig.pelvis, 0);
  rig.spine = G(rig.pelvis, 0, 0.08, 0); call('spine', rig.spine, 0);
  rig.chest = G(rig.spine, 0, d.chestY, 0); call('chest', rig.chest, 0);
  rig.neck = G(rig.chest, 0, d.neckY, 0); call('neck', rig.neck, 0);
  rig.head = G(rig.neck, 0, d.headY, 0); call('head', rig.head, 0);
  for (const s of [-1, 1]) {
    const pose = (opts.pose && opts.pose(s)) || {};
    const shoulder = G(rig.chest, d.shoulderX * s, d.shoulderY, -0.02); call('shoulder', shoulder, s);
    const upper = G(shoulder, 0, -0.02, 0); upper.rotation.set(...(pose.upper || [0.05, 0, 0.18 * s])); call('upper', upper, s);
    const elbow = G(upper, 0, -d.upper, 0); elbow.rotation.set(...(pose.elbow || [-0.3, 0, -0.05 * s])); call('forearm', elbow, s);
    const wrist = G(elbow, 0, -d.fore, 0); wrist.rotation.set(...(pose.wrist || [-0.1, 0, 0]));
    const hand = G(wrist, 0, -0.03, 0); call('hand', hand, s);
    const fingers = [], F = Object.assign({ r: 0.011, lens: [0.05, 0.042, 0.04], claw: false, curl: [-0.3, -0.35, -0.3], spread: 0.12, flex: 0.15 }, (opts.fingers && opts.fingers(s)) || {});
    for (let f = 0; f < 4; f++) {
      const base = G(hand, -0.036 + f * 0.024, -0.1, 0.005); base.rotation.z = (f - 1.5) * F.spread;
      let p = base; const joints = [];
      F.lens.forEach((l0, k) => {
        const l = l0 * (f === 0 || f === 3 ? 0.88 : 1);
        const j = k === 0 ? p : G(p, 0, -F.lens[k - 1] * (f === 0 || f === 3 ? 0.88 : 1), 0); joints.push(j);
        const last = k === F.lens.length - 1;
        if (last && F.claw) add(j, cone(F.r, l * 1.3, 8), F.tip, [0, -l * 0.65, 0], [Math.PI, 0, 0]);
        else { add(j, cyl(F.r * (1 - k * 0.08), F.r * (1.05 - k * 0.08), l, 8), F.mat, [0, -l / 2, 0]); add(j, sph(F.r * 1.12, 10, 8), F.joint || F.mat); if (last) add(j, sph(F.r * 0.95, 10, 8), F.mat, [0, -l, 0]); }
        p = j;
      });
      fingers.push({ joints, curl: F.curl });
    }
    const tb = G(hand, -0.055 * s, -0.04, 0.02); tb.rotation.set(-0.4, 0, (F.thumb ?? 0.7) * -s);
    add(tb, cyl(F.r * 1.1, F.r * 1.2, 0.045, 8), F.mat, [0, -0.022, 0]);
    F.claw ? add(tb, cone(F.r * 1.05, 0.055, 8), F.tip, [0, -0.07, 0], [Math.PI, 0, 0]) : add(tb, cyl(F.r, F.r * 1.05, 0.04, 8), F.mat, [0, -0.065, 0]);
    rig.arms.push({ s, shoulder, upper, elbow, wrist, hand, fingers, flex: F.flex, base: { upper: upper.rotation.clone(), elbow: elbow.rotation.clone() } });

    const hip = G(rig.pelvis, d.hipX * s, -0.05, 0); hip.rotation.z = 0.06 * s; call('thigh', hip, s);
    const knee = G(hip, 0, -d.thigh, 0); knee.rotation.set(0.06, 0, -0.04 * s); call('shin', knee, s);
    const ankle = G(knee, 0, -d.shin, 0); ankle.rotation.set(-0.06, 0, -0.02 * s); call('foot', ankle, s);
    rig.legs.push({ hip, knee, ankle });
  }
  root.traverse((o) => { if (o.isMesh) { o.castShadow = !o.material.transparent; o.receiveShadow = true; } });
  return { root, rig };
}

/** Idle motion shared by every humanoid: breathing, a slow weight shift, head follows the pointer, arms drift, fingers flex. */
export function idle(rig, s, look, { sway = 0.08, headTurn = 0.7 } = {}) {
  const breathe = Math.sin(s * 1.4);
  rig.spine.rotation.x = breathe * 0.015;
  rig.chest.scale.set(1 + breathe * 0.008, 1 + breathe * 0.006, 1 + breathe * 0.01);
  rig.pelvis.rotation.y = Math.sin(s * 0.35) * sway;
  rig.pelvis.position.y = rig.d.hipY + breathe * 0.004;
  rig.head.rotation.y += ((look[0] * headTurn) - rig.head.rotation.y) * 0.08;
  rig.head.rotation.x += ((look[1] * 0.35 - 0.05) - rig.head.rotation.x) * 0.08;
  rig.head.rotation.z = Math.sin(s * 0.6) * 0.03;
  for (const a of rig.arms) {
    a.upper.rotation.x = a.base.upper.x + Math.sin(s * 0.9 + a.s) * 0.03;
    a.upper.rotation.z = a.base.upper.z + Math.sin(s * 0.7 + a.s) * 0.02;
    a.fingers.forEach((f, i) => {
      const flex = (Math.sin(s * 1.6 + i * 0.6 + a.s * 2) * 0.5 + 0.5) * a.flex;
      f.joints.forEach((j, k) => { j.rotation.x = f.curl[k] - flex; });
    });
  }
}
