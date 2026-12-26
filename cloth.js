/* A ghutra the way it comes back from the laundry: folded corner to corner into a triangle, then laid
   over the trouser bar of a wooden hanger. Simulated as real cloth; the starch level sets the stiffness. */
import * as T from './vendor/three.module.min.js';

const LITE = !matchMedia('(hover: hover) and (pointer: fine)').matches; // phones get a lighter cloth
const n = LITE ? 46 : 64;         // threads along each short side of the triangle
const FOLD = 3.46;               // length of the long folded edge, the one that hangs straight
const R = FOLD / (2 * n);        // half a diagonal step
const H = R * Math.SQRT2;
const C = 2 * Math.round(0.18 / R);  // the bar sits off centre: short flap in front, long one behind
const RIGHT = 0.69;              // where the straight edge hangs
const PASSES = LITE ? 9 : 12;
const LEVEL = {
  'خفيف': { shear: 0.32, near: 0.045, wide: 0, memory: 0, wind: 0.8, gather: 0.9, damp: 0.976 },
  'وسط': { shear: 0.6, near: 0.28, wide: 0.03, memory: 0.004, wind: 0.5, gather: 0.98, damp: 0.972 },
  'ثقيل': { shear: 0.98, near: 0.95, wide: 0.9, memory: 0.03, wind: 0.1, gather: 1, damp: 0.95 },
};

/* The real layout of the cloth: linked field in the middle, zigzag border, bands that cross at the corners */
function weave(kind) {
  const W = LITE ? 1024 : 1536;
  const c = document.createElement('canvas');
  c.width = c.height = W;
  const g = c.getContext('2d');
  const red = kind === 'red';
  if (!red) {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, W);
    const m = W / 1024;
    g.fillStyle = 'rgba(96,92,110,.10)'; g.fillRect(0, 0, W, 15 * m); g.fillRect(0, 0, 15 * m, W);
    g.strokeStyle = 'rgba(80,76,96,.42)'; g.lineWidth = 1.7 * m; g.setLineDash([5 * m, 2.6 * m]);
    g.beginPath(); g.moveTo(0, 15 * m); g.lineTo(W, 15 * m); g.moveTo(15 * m, 0); g.lineTo(15 * m, W); g.stroke();
    const p = new T.CanvasTexture(c);
    p.colorSpace = T.SRGBColorSpace; p.anisotropy = 8; p.flipY = false;
    return p;
  }
  const ink = '#ad1f2c';
  const band = '#a51b28';
  g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, W, W);
  const u = W / 1024;
  const A1 = 44 * u, B0 = 62 * u, B1 = 170 * u, F = 214 * u; // hem line, zigzag border, field
  g.strokeStyle = g.fillStyle = ink;
  /* field */
  const q = 13.5 * u;
  g.save(); g.beginPath(); g.rect(F, F, W - 2 * F, W - 2 * F); g.clip();
  g.lineWidth = q * 0.26;
  g.beginPath();
  for (let y = F; y < W - F; y += q) for (let x = F; x < W - F; x += q) { g.rect(x + q * 0.16, y + q * 0.16, q * 0.62, q * 0.62); }
  g.fill();
  g.beginPath();
  for (let y = F; y < W - F; y += q) for (let x = F; x < W - F; x += q) { g.moveTo(x + q * 0.7, y + q * 0.26); g.lineTo(x + q * 1.24, y - q * 0.28); }
  g.stroke(); g.restore();
  /* zigzag border, in blocks */
  const zig = (x, y, w, h) => {
    g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.lineWidth = 3.4 * u; g.beginPath();
    const p = 9 * u;
    for (let yy = y - p; yy < y + h + p; yy += 7.6 * u) { g.moveTo(x - p, yy); for (let xx = x - p, k = 0; xx < x + w + p; xx += p, k++) g.lineTo(xx, yy + (k % 2 ? p * 0.8 : 0)); }
    g.stroke(); g.restore();
  };
  const run = (W - 2 * F) / 6;
  for (let k = 0; k < 6; k++) {
    const a = F + k * run + run * 0.07, l = run * 0.86;
    zig(a, B0, l, B1 - B0); zig(a, W - B1, l, B1 - B0); zig(B0, a, B1 - B0, l); zig(W - B1, a, B1 - B0, l);
  }
  [[B0, B0], [W - B1, B0], [B0, W - B1], [W - B1, W - B1]].forEach(([x, y]) => zig(x, y, B1 - B0, B1 - B0));
  /* bands run edge to edge and cross at the corners */
  g.strokeStyle = band;
  const line = (at, w) => { g.lineWidth = w * u; g.beginPath(); [at, W - at].forEach((p) => { g.moveTo(p, 0); g.lineTo(p, W); g.moveTo(0, p); g.lineTo(W, p); }); g.stroke(); };
  g.globalAlpha = 0.92;
  line(178 * u, 3); line(192 * u, 13); line(206 * u, 3); line(A1 - 6 * u, 3); line(A1 + 5 * u, 7);
  g.globalAlpha = 1;
  g.strokeStyle = 'rgba(120,108,90,.28)'; g.lineWidth = 2 * u; g.strokeRect(11 * u, 11 * u, W - 22 * u, W - 22 * u);
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; t.flipY = false;
  return t;
}
function grain() {
  const c = document.createElement('canvas');
  c.width = 1024; c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#69452e'; g.fillRect(0, 0, 1024, 256);
  for (let i = 0; i < 260; i++) {
    const y = (i * 61.7) % 256, a = 0.05 + ((i * 7) % 10) / 70, w = 0.6 + ((i * 13) % 7) / 3;
    g.strokeStyle = i % 3 ? `rgba(34,20,12,${a * 1.3})` : `rgba(188,140,100,${a})`; g.lineWidth = w;
    g.beginPath(); g.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) g.lineTo(x, y + Math.sin(x * 0.006 + i) * 5 + Math.sin(x * 0.021 + i * 2) * 1.6);
    g.stroke();
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(0.62, 2.2); t.anisotropy = 8;
  return t;
}
function thread() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) { const v = ((x + y) / 4) % 2 ? 150 : 105; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(46, 46);
  return t;
}
function puffMap() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  for (let i = 0; i < 46; i++) {
    const a = i * 2.4, r = Math.sqrt(i / 46) * 74, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r, s = 24 + ((i * 17) % 26);
    const q = g.createRadialGradient(x, y, 0, x, y, s);
    q.addColorStop(0, 'rgba(255,232,198,.11)'); q.addColorStop(1, 'rgba(255,232,198,0)');
    g.fillStyle = q; g.fillRect(0, 0, 256, 256);
  }
  return new T.CanvasTexture(c);
}

export function mount(el, { job, page, fine, soft }) {
  const gl = new T.WebGLRenderer({ antialias: true, alpha: true });
  gl.setPixelRatio(Math.min(devicePixelRatio || 1, LITE ? 1.75 : 2));
  gl.toneMapping = T.ACESFilmicToneMapping;
  gl.toneMappingExposure = 1.05;
  gl.shadowMap.enabled = true;
  gl.shadowMap.type = T.PCFShadowMap;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(30, 1, 0.1, 30);

  /* Warm studio for the gold to reflect */
  const studio = new T.Scene();
  const card = (w, h, x, y, z, col, k) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ color: new T.Color(col).multiplyScalar(k), side: T.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  studio.background = new T.Color('#0d0b09');
  card(3, 5, 5, 3, 3, '#ffe3b4', 9); card(1.2, 6, -5, 1, 2, '#ffc877', 6); card(6, 2, 0, 6, 0, '#fff1da', 4); card(5, 3, 0, -2, -6, '#c98d3d', 3);
  const pm = new T.PMREMGenerator(gl);
  const env = pm.fromScene(studio, 0.03).texture;

  const swing = new T.Group();
  swing.position.y = 0.757;
  scene.add(swing);
  const rig = new T.Group();
  rig.position.y = -0.757;
  swing.add(rig);

  /* Hanger */
  const gold = new T.MeshStandardMaterial({ color: '#d9ab5c', metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.25 });
  const v = (x, y, z = 0) => new T.Vector3(x, y, z);
  const tube = (pts, r) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.35), 120, r, 14), gold); m.castShadow = true; rig.add(m); return m; };
  const LOW = 0.036; // the bar sits just under the fold
  const TOP = 0.5;
  const top = [[0.137, 0.507], [0.172, 0.47], [0.247, 0.38], [0.395, 0.296], [0.645, 0.186], [0.645, 0.186]].slice(0, 5);
  const tip = [[0.655, 0.156], [0.676, 0.146], [0.697, 0.15], [0.705, 0.164], [0.8, 0.12], [0.858, 0.045]]; // the notch, then the rounded end
  const low = [[0.842, 0.016], [0.69, 0.066], [0.395, 0.196], [0.21, 0.296], [0, 0.34]];
  const side = (m, a) => a.map(([x, y]) => new T.Vector2(x * m, y));
  const wood = new T.Shape();
  wood.moveTo(0, 0.507); wood.lineTo(0.137, 0.507);
  wood.splineThru(side(1, top.slice(1))); wood.splineThru(side(1, tip)); wood.splineThru(side(1, low));
  wood.splineThru(side(-1, [...low].reverse().slice(1))); wood.splineThru(side(-1, [...tip].reverse())); wood.splineThru(side(-1, [...top].reverse()));
  wood.lineTo(0, 0.507);
  const body = new T.Mesh(new T.ExtrudeGeometry(wood, { depth: 0.05, bevelEnabled: true, bevelThickness: 0.022, bevelSize: 0.016, bevelOffset: -0.012, bevelSegments: 5, curveSegments: 20 }), new T.MeshPhysicalMaterial({ map: grain(), roughness: 0.42, clearcoat: 0.4, clearcoatRoughness: 0.3, envMap: env, envMapIntensity: 0.75 }));
  body.position.z = -0.025; body.castShadow = body.receiveShadow = true;
  rig.add(body);
  const seam = new T.Mesh(new T.PlaneGeometry(0.005, 0.16), new T.MeshBasicMaterial({ color: '#24150c', transparent: true, opacity: 0.75 }));
  seam.position.set(0, 0.424, 0.0485); rig.add(seam);
  tube([v(-0.722, 0.1), v(-0.722, 0.02), v(-0.715, -LOW + 0.018), v(-0.69, -LOW), v(-0.6, -LOW)], 0.0165);
  tube([v(-0.6, -LOW), v(0, -LOW), v(0.6, -LOW)], 0.0165);
  tube([v(0.722, 0.1), v(0.722, 0.02), v(0.715, -LOW + 0.018), v(0.69, -LOW), v(0.6, -LOW)], 0.0165);
  const hook = [v(0, TOP - 0.02), v(0, TOP + 0.04), v(0, TOP + 0.075)];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI * 1.36; hook.push(v(Math.cos(a) * 0.115, TOP + 0.2 + Math.sin(a) * 0.115)); }
  tube(hook, 0.019);
  const rod = new T.Mesh(new T.CylinderGeometry(0.03, 0.03, 9, 24), gold);
  rod.rotation.z = Math.PI / 2; rod.position.set(0, 0.765, -0.052);
  scene.add(rod);

  /* Cloth: i and j count threads from the square corner of the triangle; i + j = n is the long folded edge.
     U is the distance from that edge, D the steps down from the bar (front is positive). */
  const ids = new Map();
  const I = [], J = [];
  for (let j = 0; j <= n; j++) for (let i = 0; i + j <= n; i++) { ids.set(j * 1000 + i, I.length); I.push(i); J.push(j); }
  const N = I.length;
  const id = (i, j) => (i < 0 || j < 0 || i + j > n ? -1 : ids.get(j * 1000 + i));
  const pos = new Float32Array(N * 3);
  const old = new Float32Array(N * 3);
  const pin = new Uint8Array(N);
  const U = new Float32Array(N);
  const D = new Int16Array(N);
  const near = new Float32Array(N); // closest a thread may come to the middle
  const hold = new Float32Array(N); // the narrow bottom tip keeps its shape even when soft
  const flat = new Float32Array(N); // where a freshly pressed layer lies
  for (let k = 0; k < N; k++) {
    U[k] = (n - I[k] - J[k]) * R; D[k] = I[k] - J[k] - C;
    const d = D[k], g = Math.sign(d);
    const y = Math.abs(d) * R, ease = Math.min(1, y / 0.5);
    near[k] = d > 0 ? 0.021 + 0.055 * ease : d < 0 ? -0.021 - 0.012 * ease : 0;
    flat[k] = near[k] + ease * (0.012 + g * 0.014 * Math.sin(U[k] * 3.4 + y * 1.9 + g) + g * 0.009 * Math.sin(y * 5.2 - U[k] * 2.3)) * (d > 0 ? 1 : 0.6);
    hold[k] = d < 0 ? 0.006 * Math.min(1, Math.max(0, y - 1.35) / 0.5) : 0;
    pin[k] = d === 0 ? 1 : 0;
    pos[k * 3] = RIGHT - U[k]; pos[k * 3 + 1] = -Math.abs(d) * R; pos[k * 3 + 2] = flat[k];
  }
  old.set(pos);
  const A = [], B = [], L = [], K = [];
  const link = (a, i, j, l, k) => { const b = id(i, j); if (b < 0 || (k > 1 && D[a] * D[b] < 0)) return; A.push(a); B.push(b); L.push(l); K.push(k); };
  for (let k = 0; k < N; k++) {
    const i = I[k], j = J[k];
    link(k, i + 1, j, H, 0); link(k, i, j + 1, H, 0);
    link(k, i + 1, j + 1, 2 * R, 1); link(k, i + 1, j - 1, 2 * R, 1);
    [[2, 2], [7, 3]].forEach(([m, ty]) => { link(k, i + m, j, H * m, ty); link(k, i, j + m, H * m, ty); link(k, i + m, j + m, 2 * R * m, ty); link(k, i + m, j - m, 2 * R * m, ty); });
  }
  const M = A.length, a = Int32Array.from(A), b = Int32Array.from(B), len = Float32Array.from(L), kind = Uint8Array.from(K);

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const uv = new Float32Array(N * 2);
  for (let k = 0; k < N; k++) { uv[k * 2] = I[k] / n; uv[k * 2 + 1] = J[k] / n; }
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const ix = [];
  for (let k = 0; k < N; k++) { const q = id(I[k] + 1, J[k]), r = id(I[k], J[k] + 1), t = id(I[k] + 1, J[k] + 1); if (q < 0 || r < 0) continue; if (D[k] === 0 && t >= 0) ix.push(k, q, t, k, r, t); else if (D[k] >= 0) { ix.push(k, q, r); if (t >= 0) ix.push(q, t, r); } else { ix.push(k, r, q); if (t >= 0) ix.push(q, r, t); } } // both halves face the viewer
  geo.setIndex(ix);
  /* The triangle is two layers; the second one shows as the double hem along the long diagonal */
  const under = new Float32Array(N * 3);
  const geo2 = new T.BufferGeometry();
  geo2.setAttribute('position', new T.BufferAttribute(under, 3));
  geo2.setAttribute('uv', geo.attributes.uv);
  geo2.setIndex(ix);
  const layer = () => {
    for (let k = 0; k < N; k++) {
      const p = k * 3, w = Math.min(1, U[k] / 0.25), d = D[k], e = Math.min(1, Math.abs(d) / 6);
      under[p] = pos[p] + 0.013 * w * e; under[p + 1] = pos[p + 1] + (d ? 0.017 * w * e : 0) - 0.008 * (1 - e); under[p + 2] = pos[p + 2] - Math.sign(d) * 0.011;
    }
    geo2.attributes.position.needsUpdate = true;
    geo2.computeVertexNormals();
  };
  const looks = { white: weave('white') };
  const fabric = new T.MeshPhysicalMaterial({ map: looks.white, bumpMap: thread(), bumpScale: 0.35, roughness: 0.92, metalness: 0, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new T.Color('#fff0d8'), side: T.DoubleSide, envMap: env, envMapIntensity: 0.16 });
  const cloth = new T.Mesh(geo, fabric);
  const cloth2 = new T.Mesh(geo2, fabric);
  [cloth, cloth2].forEach((m) => { m.castShadow = m.receiveShadow = true; m.frustumCulled = false; rig.add(m); });

  /* Light: warm key from the side, gold rim from behind, like the shop's own photos */
  const key = new T.DirectionalLight('#fffaf4', 3.7);
  key.position.set(3.7, 2.3, 2.7); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.022; key.shadow.radius = 4; key.shadow.intensity = 0.8;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 1.5, bottom: -3, near: 1, far: 9 });
  const rim = new T.DirectionalLight('#ffd08a', 0.9); rim.position.set(-3, 1.4, -2.6);
  const fill = new T.DirectionalLight('#e9e6ee', 1.05); fill.position.set(-3.4, 0.4, 3.2);
  scene.add(key, rim, fill, new T.HemisphereLight('#fff4e4', '#4a3c2c', 0.85));

  /* Steam puffs */
  const smoke = puffMap();
  const puffs = Array.from({ length: 14 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: smoke, transparent: true, depthWrite: false, opacity: 0, color: '#ffd9a0' })); s.userData = { age: i < 6 ? i * 0.9 : 99, front: i >= 6 }; scene.add(s); return s; });
  const puffAt = (s, front) => { s.userData.age = 0; s.userData.x = (Math.random() - 0.5) * 2.4; s.userData.z = front ? 0.55 : -0.9; s.userData.y = front ? -1.5 : -2; };
  puffs.forEach((s) => puffAt(s, s.userData.front));
  puffs.forEach((s, i) => { s.userData.age = i < 6 ? i * 0.9 : 99; });

  const now = { ...LEVEL['وسط'] };
  let want = LEVEL['وسط'];
  const poke = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
  let sway = 0, swayV = 0, yaw = 0, wantYaw = -0.2, clock = 0, left = 0;

  function step(h) {
    clock += h;
    for (const k in now) now[k] += (want[k] - now[k]) * 0.05;
    const g = -9.4 * h * h, dmp = now.damp;
    const gust = 0.55 + 0.45 * Math.sin(clock * 0.7) * Math.sin(clock * 0.31 + 2);
    for (let k = 0; k < N; k++) {
      const p = k * 3;
      if (pin[k]) { pos[p] = RIGHT - 0.02 - (U[k] - 0.02) * now.gather; pos[p + 1] = 0.012; pos[p + 2] = 0; continue; }
      const x = pos[p], y = pos[p + 1], z = pos[p + 2];
      const w = now.wind * (soft ? 0.35 : 1) * gust * h * h * 2.6 * Math.min(1, -y * 0.8 + 0.1);
      let fx = Math.sin(clock * 1.3 + y * 2.2) * 0.35 * w, fz = (Math.sin(clock * 1.9 + x * 3.1 + y * 1.7) + 0.5 * Math.sin(clock * 3.1 - x * 5.3 + y * 2.9)) * w;
      if (poke.on > 0.01) { const dx = x - poke.x, dy = y - poke.y, f = Math.exp(-(dx * dx + dy * dy) * 9) * poke.on; fx += poke.vx * f * h * 0.05; fz -= (Math.abs(poke.vx) + Math.abs(poke.vy)) * f * h * 0.05; }
      const keep = Math.max(now.memory, hold[k]);
      if (keep > 0.0003) { fz += (flat[k] - z) * keep; fx += (RIGHT - U[k] - x) * now.memory; }
      pos[p] = x + (x - old[p]) * dmp + fx; pos[p + 1] = y + (y - old[p + 1]) * dmp + g; pos[p + 2] = z + (z - old[p + 2]) * dmp + fz;
      old[p] = x; old[p + 1] = y; old[p + 2] = z;
    }
    const st = [1, now.shear, now.near, now.wide];
    for (let n = 0; n < PASSES; n++) {
      for (let m = 0; m < M; m++) {
        const ty = kind[m], s = st[ty];
        if (s < 0.004) continue;
        const p = a[m] * 3, q = b[m] * 3;
        const dx = pos[q] - pos[p], dy = pos[q + 1] - pos[p + 1], dz = pos[q + 2] - pos[p + 2];
        const d = Math.sqrt(dx * dx + dy * dy + dz * dz) || 1e-6;
        if (ty > 1 && d > len[m]) continue;
        const wa = pin[a[m]] ? 0 : 1, wb = pin[b[m]] ? 0 : 1, ws = wa + wb;
        if (!ws) continue;
        const f = ((d - len[m]) / d) * s / ws;
        pos[p] += dx * f * wa; pos[p + 1] += dy * f * wa; pos[p + 2] += dz * f * wa;
        pos[q] -= dx * f * wb; pos[q + 1] -= dy * f * wb; pos[q + 2] -= dz * f * wb;
      }
      for (let k = 0; k < N; k++) { if (pin[k]) continue; const z = k * 3 + 2; if (D[k] > 0 ? pos[z] < near[k] : pos[z] > near[k]) pos[z] = near[k]; }
    }
  }
  for (let i = 0; i < (LITE ? 60 : 120); i++) step(1 / 60);

  const size = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    const fit = Math.max(1, 0.86 / cam.aspect);
    cam.position.set(-0.1, -0.5, 7 * fit);
    cam.lookAt(-0.1, -0.64, 0);
    cam.updateProjectionMatrix();
  };
  gl.domElement.className = 'cloth-gl';
  el.append(gl.domElement);
  size();
  new ResizeObserver(size).observe(el);

  const ray = new T.Raycaster(), plane = new T.Plane(new T.Vector3(0, 0, 1), 0), hit = new T.Vector3(), nd = new T.Vector2();
  let lx = 0, ly = 0, lt = 0;
  el.addEventListener('pointermove', (e) => {
    const r = el.getBoundingClientRect();
    nd.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(nd, cam);
    if (!ray.ray.intersectPlane(plane, hit)) return;
    const d = Math.max(8, e.timeStamp - lt) / 1000;
    if (d < 0.2) { poke.vx = T.MathUtils.clamp((hit.x - lx) / d, -9, 9); poke.vy = T.MathUtils.clamp((hit.y - ly) / d, -9, 9); poke.on = 1; }
    lx = hit.x; ly = hit.y; lt = e.timeStamp; poke.x = lx; poke.y = ly;
    if (fine) wantYaw = -0.2 + nd.x * 0.24;
  }, { passive: true });
  el.addEventListener('pointerleave', () => { wantYaw = -0.2; });

  job(el, (t, dt) => {
    left = Math.min(left + dt, 2.01 / 60);
    while (left >= 1 / 60) { step(1 / 60); left -= 1 / 60; poke.on *= 0.9; }
    swayV += (-sway * 16 - swayV * 1.3 + T.MathUtils.clamp(page.v, -2500, 2500) * 0.0006) * dt;
    sway += swayV * dt;
    yaw += (wantYaw + Math.sin(t * 0.4) * 0.08 - yaw) * Math.min(1, dt * 2.4);
    if (soft) swing.rotation.set(0, -0.2, 0);
    else swing.rotation.set(0, yaw, sway * 0.5);
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
    layer();
    puffs.forEach((s, i) => {
      const u = s.userData;
      u.age += dt;
      const life = u.front ? 2.6 : 6;
      const q = u.age / life;
      if (q >= 1) { s.visible = false; if (!u.front) puffAt(s, false); return; }
      s.visible = true;
      s.position.set(u.x + Math.sin(u.age + i) * 0.14, u.y + q * (u.front ? 1.8 : 2.8), u.z);
      s.scale.setScalar((u.front ? 1 : 1.7) + q * 1.7);
      s.material.rotation = i + q * 0.8;
      s.material.opacity = Math.sin(Math.PI * Math.min(1, q)) * (u.front ? 0.6 : 0.42);
    });
    gl.render(scene, cam);
  });

  const api = {
    level(name) { want = LEVEL[name] || want; swayV += 0.5; puffs.filter((s) => s.userData.front).forEach((s) => puffAt(s, true)); for (let k = 0; k < N; k++) old[k * 3 + 2] -= 0.02 * Math.sin(k); },
    look(name) { looks[name] ??= weave(name); fabric.map = looks[name]; swayV -= 0.5; },
  };
  const form = document.querySelector('#pick');
  form.addEventListener('change', (e) => { if (e.target.name === 's') api.level(e.target.value); if (e.target.name === 'cloth') api.look(e.target.value); });
  const lv = form.querySelector('[name=s]:checked').value;
  want = LEVEL[lv];
  const lk = form.querySelector('[name=cloth]:checked');
  if (lk && lk.value !== 'white') api.look(lk.value);
  el.classList.add('live');
  return api;
}
