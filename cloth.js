/* A ghutra on a gold hanger, simulated as real cloth. The starch level changes how stiff it is. */
import * as T from './vendor/three.module.min.js';

const LITE = !matchMedia('(hover: hover) and (pointer: fine)').matches; // phones get a lighter cloth
const NX = LITE ? 31 : 41;
const NF = LITE ? 27 : 36; // rows in front of the shoulder line
const NB = LITE ? 23 : 31; // rows behind it
const PASSES = LITE ? 7 : 9;
const NY = NF + NB + 1;
const N = NX * NY;
const WIDE = 2.24;
const DX = WIDE / (NX - 1);
const DY = 1.872 / NF;
const ARM = 0.82;       // half width of the hanger
const SLOPE = 0.36;
const LEVEL = {
  'خفيف': { shear: 0.14, b2: 0.05, b4: 0, b8: 0, wind: 1, pinch: 0.8, damp: 0.978 },
  'وسط': { shear: 0.4, b2: 0.35, b4: 0.1, b8: 0, wind: 0.7, pinch: 0.86, damp: 0.975 },
  'ثقيل': { shear: 0.95, b2: 0.9, b4: 0.9, b8: 0.85, wind: 0.3, pinch: 1, damp: 0.965 },
};

function weave(kind) {
  const W = 1024, H = 1520;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d');
  const frame = (at, w, col) => { g.strokeStyle = col; g.lineWidth = w; g.strokeRect(at, at, W - at * 2, H - at * 2); };
  g.fillStyle = '#fbf8f2'; g.fillRect(0, 0, W, H);
  if (kind === 'red') {
    const u = 3, s = u * 8;
    g.fillStyle = '#b3202d';
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) {
      g.fillRect(x, y, u * 4, u * 4);
      for (let k = 0; k < 4; k++) { g.fillRect(x + (4 + k) * u, y + (3 - k) * u, u * 1.4, u * 1.4); g.fillRect(x + k * u, y + (7 - k) * u, u * 1.4, u * 1.4); }
    }
    frame(14, 30, '#fbf8f2'); frame(36, 7, '#b3202d'); frame(50, 5, '#fbf8f2');
  } else {
    frame(34, 3, 'rgba(150,135,110,.3)'); frame(48, 11, 'rgba(150,135,110,.2)'); frame(62, 3, 'rgba(150,135,110,.3)');
  }
  const t = new T.CanvasTexture(c);
  t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8;
  return t;
}
function thread() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  for (let y = 0; y < 64; y += 4) for (let x = 0; x < 64; x += 4) { const v = ((x + y) / 4) % 2 ? 150 : 105; g.fillStyle = `rgb(${v},${v},${v})`; g.fillRect(x, y, 4, 4); }
  const t = new T.CanvasTexture(c);
  t.wrapS = t.wrapT = T.RepeatWrapping; t.repeat.set(26, 42);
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

export function mount(el, { job, page, fine }) {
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
  swing.position.y = 1.02;
  scene.add(swing);
  const rig = new T.Group();
  rig.position.y = -1.02;
  swing.add(rig);

  /* Hanger */
  const gold = new T.MeshStandardMaterial({ color: '#d9ab5c', metalness: 1, roughness: 0.22, envMap: env, envMapIntensity: 1.25 });
  const v = (x, y, z = 0) => new T.Vector3(x, y, z);
  const tube = (pts, r) => { const m = new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts, false, 'catmullrom', 0.35), 120, r, 14), gold); m.castShadow = true; rig.add(m); return m; };
  const LOW = 0.068; // the wire sits just under the fold so it never shows through
  tube([v(-ARM, -ARM * SLOPE - LOW), v(-0.4, -0.4 * SLOPE - LOW), v(-0.06, -0.022 - LOW), v(0, -0.008 - LOW), v(0.06, -0.022 - LOW), v(0.4, -0.4 * SLOPE - LOW), v(ARM, -ARM * SLOPE - LOW)], 0.021);
  const hook = [v(0, -0.05), v(0, 0.1), v(0, 0.2)];
  for (let i = 0; i <= 12; i++) { const a = -Math.PI / 2 + (i / 12) * Math.PI * 1.32; hook.push(v(Math.cos(a) * 0.115 + 0.0, 0.36 + Math.sin(a) * 0.115)); }
  tube(hook, 0.019);
  [-1, 1].forEach((s) => { const b = new T.Mesh(new T.SphereGeometry(0.03, 20, 14), gold); b.position.set(s * ARM, -ARM * SLOPE - LOW, 0); rig.add(b); });
  const rod = new T.Mesh(new T.CylinderGeometry(0.034, 0.034, 9, 24), gold);
  rod.rotation.z = Math.PI / 2; rod.position.set(0, 0.425, 0);
  scene.add(rod);

  /* Cloth: particles and links */
  const pos = new Float32Array(N * 3);
  const old = new Float32Array(N * 3);
  const pin = new Uint8Array(N);
  const home = new Float32Array(N);
  const id = (i, j) => j * NX + i;
  const mid = NB;
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = id(i, j), x = i * DX - WIDE / 2, d = j - mid;
    home[k] = x / Math.hypot(1, SLOPE);
    pos[k * 3] = home[k];
    pos[k * 3 + 1] = -Math.abs(home[k]) * SLOPE - Math.abs(d) * DY;
    pos[k * 3 + 2] = Math.sign(d) * 0.045 + Math.sin(i * 0.9 + j * 0.13) * 0.012;
    pin[k] = d === 0 && Math.abs(home[k]) <= 0.95 ? 1 : 0;
  }
  old.set(pos);
  const A = [], B = [], L = [], K = [];
  const link = (a, b, l, k) => { A.push(a); B.push(b); L.push(l); K.push(k); };
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) {
    const k = id(i, j);
    if (i + 1 < NX) link(k, id(i + 1, j), DX, 0);
    if (j + 1 < NY) link(k, id(i, j + 1), DY, 0);
    if (i + 1 < NX && j + 1 < NY) { const l = Math.hypot(DX, DY); link(k, id(i + 1, j + 1), l, 1); link(id(i + 1, j), id(i, j + 1), l, 1); }
    [[2, 2], [4, 3], [8, 4]].forEach(([s, ty]) => {
      if (i + s < NX) link(k, id(i + s, j), DX * s, ty);
      if (j + s < NY && !(j < mid && j + s > mid)) link(k, id(i, j + s), DY * s, ty);
    });
  }
  const M = A.length, a = Int32Array.from(A), b = Int32Array.from(B), len = Float32Array.from(L), kind = Uint8Array.from(K);

  const geo = new T.BufferGeometry();
  geo.setAttribute('position', new T.BufferAttribute(pos, 3));
  const uv = new Float32Array(N * 2);
  for (let j = 0; j < NY; j++) for (let i = 0; i < NX; i++) { uv[id(i, j) * 2] = i / (NX - 1); uv[id(i, j) * 2 + 1] = 1 - j / (NY - 1); }
  geo.setAttribute('uv', new T.BufferAttribute(uv, 2));
  const ix = [];
  for (let j = 0; j + 1 < NY; j++) for (let i = 0; i + 1 < NX; i++) { const p = id(i, j), q = id(i + 1, j), r = id(i, j + 1), s = id(i + 1, j + 1); ix.push(p, r, q, q, r, s); }
  geo.setIndex(ix);
  const looks = { white: weave('white') };
  const fabric = new T.MeshPhysicalMaterial({ map: looks.white, bumpMap: thread(), bumpScale: 0.35, roughness: 0.92, metalness: 0, sheen: 0.35, sheenRoughness: 0.6, sheenColor: new T.Color('#fff0d8'), side: T.DoubleSide, envMap: env, envMapIntensity: 0.16 });
  const cloth = new T.Mesh(geo, fabric);
  cloth.castShadow = cloth.receiveShadow = true;
  cloth.frustumCulled = false;
  rig.add(cloth);

  /* Light: warm key from the side, gold rim from behind, like the shop's own photos */
  const key = new T.DirectionalLight('#fff3e0', 3.2);
  key.position.set(3.7, 2.3, 2.7); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; key.shadow.normalBias = 0.022; key.shadow.radius = 5; key.shadow.intensity = 0.55;
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 1.6, bottom: -2.8, near: 1, far: 9 });
  const rim = new T.DirectionalLight('#f0a94a', 2.1); rim.position.set(-3, 1.4, -2.6);
  const fill = new T.DirectionalLight('#e2cdb0', 0.62); fill.position.set(-3.4, 0.4, 3.2);
  scene.add(key, rim, fill, new T.HemisphereLight('#ffe8c8', '#3a2a18', 0.6));

  /* Steam puffs */
  const smoke = puffMap();
  const puffs = Array.from({ length: 14 }, (_, i) => { const s = new T.Sprite(new T.SpriteMaterial({ map: smoke, transparent: true, depthWrite: false, opacity: 0, color: '#ffd9a0' })); s.userData = { age: i < 6 ? i * 0.9 : 99, front: i >= 6 }; scene.add(s); return s; });
  const puffAt = (s, front) => { s.userData.age = 0; s.userData.x = (Math.random() - 0.5) * 2.4; s.userData.z = front ? 0.55 : -0.9; s.userData.y = front ? -1.5 : -2; };
  puffs.forEach((s) => puffAt(s, s.userData.front));
  puffs.forEach((s, i) => { s.userData.age = i < 6 ? i * 0.9 : 99; });

  const now = { ...LEVEL['وسط'] };
  let want = LEVEL['وسط'];
  const poke = { x: 0, y: 0, vx: 0, vy: 0, on: 0 };
  let sway = 0, swayV = 0, yaw = 0, wantYaw = -0.32, clock = 0, left = 0;

  function step(h) {
    clock += h;
    for (const k in now) now[k] += (want[k] - now[k]) * 0.05;
    const g = -9.4 * h * h, dmp = now.damp;
    const gust = 0.55 + 0.45 * Math.sin(clock * 0.7) * Math.sin(clock * 0.31 + 2);
    for (let k = 0; k < N; k++) {
      const p = k * 3;
      if (pin[k]) {
        const x = home[k] * now.pinch;
        pos[p] = x; pos[p + 1] = -Math.abs(x) * SLOPE + 0.016; pos[p + 2] = 0;
        continue;
      }
      const x = pos[p], y = pos[p + 1], z = pos[p + 2];
      const w = now.wind * gust * h * h * 2.6 * Math.min(1, -y * 0.8 + 0.1);
      let fx = Math.sin(clock * 1.3 + y * 2.2) * 0.35 * w, fz = (Math.sin(clock * 1.9 + x * 3.1 + y * 1.7) + 0.5 * Math.sin(clock * 3.1 - x * 5.3 + y * 2.9)) * w;
      if (poke.on > 0.01) { const dx = x - poke.x, dy = y - poke.y, f = Math.exp(-(dx * dx + dy * dy) * 9) * poke.on; fx += poke.vx * f * h * 0.05; fz -= (Math.abs(poke.vx) + Math.abs(poke.vy)) * f * h * 0.05; }
      pos[p] = x + (x - old[p]) * dmp + fx; pos[p + 1] = y + (y - old[p + 1]) * dmp + g; pos[p + 2] = z + (z - old[p + 2]) * dmp + fz;
      old[p] = x; old[p + 1] = y; old[p + 2] = z;
    }
    const st = [1, now.shear, now.b2, now.b4, now.b8];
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
      for (let j = 0; j < NY; j++) { if (j === mid) continue; const front = j > mid ? 1 : -1; for (let i = 0; i < NX; i++) { const z = id(i, j) * 3 + 2; if (pos[z] * front < 0.036) pos[z] = 0.036 * front; } }
    }
  }
  for (let i = 0; i < (LITE ? 60 : 120); i++) step(1 / 60);

  const size = () => {
    const w = el.clientWidth, h = el.clientHeight;
    if (!w || !h) return;
    gl.setSize(w, h, false);
    cam.aspect = w / h;
    const fit = Math.max(1, 0.86 / cam.aspect);
    cam.position.set(0, -0.56, 6.9 * fit);
    cam.lookAt(0, -0.78, 0);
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
    if (fine) wantYaw = -0.32 + nd.x * 0.3;
  }, { passive: true });
  el.addEventListener('pointerleave', () => { wantYaw = -0.32; });

  job(el, (t, dt) => {
    left = Math.min(left + dt, 2.01 / 60);
    while (left >= 1 / 60) { step(1 / 60); left -= 1 / 60; poke.on *= 0.9; }
    swayV += (-sway * 16 - swayV * 1.3 + T.MathUtils.clamp(page.v, -2500, 2500) * 0.0006) * dt;
    sway += swayV * dt;
    yaw += (wantYaw + Math.sin(t * 0.4) * 0.1 - yaw) * Math.min(1, dt * 2.4);
    swing.rotation.set(0, yaw, sway * 0.5);
    geo.attributes.position.needsUpdate = true;
    geo.computeVertexNormals();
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
