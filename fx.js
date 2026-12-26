/* مصبغة كان: motion and depth. The site works without this file; it only adds movement. */
const soft = document.documentElement.classList.contains('soft'); // see app.js: same effects, no big movement
const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a, b, t) => a + (b - a) * t;

/* One clock for everything. A job only runs while its element is on screen. */
const jobs = new Map();
const seen = new IntersectionObserver((es) => es.forEach((e) => { const j = jobs.get(e.target); if (j) j.on = e.isIntersecting; }), { rootMargin: '80px' });
const job = (el, fn) => {
  const old = jobs.get(el);
  if (old) { old.fns.push(fn); return; }
  jobs.set(el, { on: false, fns: [fn] });
  seen.observe(el);
};
const ptr = { x: 0, y: 0, tx: 0, ty: 0 };
const page = { y: scrollY, v: 0 };
if (fine) addEventListener('pointermove', (e) => { ptr.tx = (e.clientX / innerWidth) * 2 - 1; ptr.ty = (e.clientY / innerHeight) * 2 - 1; }, { passive: true });

let last = 0;
const hdr = $('.hdr');
const tick = (now) => {
  requestAnimationFrame(tick);
  const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
  last = now;
  const k = 1 - Math.exp(-dt * 5);
  ptr.x += (ptr.tx - ptr.x) * k;
  ptr.y += (ptr.ty - ptr.y) * k;
  const y = scrollY;
  page.v = mix(page.v, (y - page.y) / dt, 0.25);
  page.y = y;
  hdr.style.setProperty('--read', clamp(y / Math.max(1, document.documentElement.scrollHeight - innerHeight)).toFixed(4));
  jobs.forEach((j) => { if (j.on) j.fns.forEach((f) => f(now / 1000, dt)); });
};

/* Living photo: the picture gets depth, drifting steam and, for the washer, a turning drum */
const VERT = 'attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
const FRAG = `precision highp float;
uniform sampler2D img,dep;uniform vec2 res,foc,ptr;uniform float ia,t,spin,steam;uniform vec4 drum;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*n(p);p=mat2(1.6,1.2,-1.2,1.6)*p+7.;a*=.5;}return s;}
void main(){
  vec2 uv=gl_FragCoord.xy/res;uv.y=1.-uv.y;
  float ca=res.x/res.y;vec2 sc=ca>ia?vec2(1.,ia/ca):vec2(ca/ia,1.);
  vec2 q=uv*sc+foc*(1.-sc);
  q=(q-.5)/1.05+.5;
  float d=texture2D(dep,q).r;
  q-=ptr*(d-.3)*vec2(.026,.014);
  d=texture2D(dep,q).r;
  vec3 c=texture2D(img,q).rgb;
  if(drum.z>0.){
    vec2 e=(q-drum.xy)/drum.zw;float l=length(e);
    if(l<1.){
      vec3 s=vec3(0.);
      for(int i=0;i<6;i++){float a=-spin-float(i)*.02;vec2 r=mat2(cos(a),-sin(a),sin(a),cos(a))*e;s+=texture2D(img,drum.xy+r*drum.zw).rgb;}
      s/=6.;s*=.86+.3*smoothstep(.9,-.9,e.y);
      c=mix(c,s,smoothstep(1.,.88,l));
    }
  }
  vec2 w=vec2(q.x*ia,q.y)*2.6;
  float a=fbm(w+vec2(t*.03,t*.16));
  float b=fbm(w*1.5+vec2(a*2.2-t*.05+ptr.x*.25,a*1.6+t*.26));
  float m=smoothstep(.34,.78,b)*smoothstep(1.02,.55,q.y+a*.12);
  m*=mix(1.,.42,smoothstep(.1,.8,d))*steam;
  vec3 sm=mix(vec3(.72,.5,.25),vec3(1.,.9,.74),b)*m;
  gl_FragColor=vec4(1.-(1.-c)*(1.-sm*.78),1.);
}`;
const load = (src) => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = src; });

async function livePhoto(el) {
  const still = $('img', el);
  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'low-power' });
  if (!gl) return;
  const [img, dep] = await Promise.all([load(still.currentSrc || still.src), load(el.dataset.depth)]);
  const pr = gl.createProgram();
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(pr, s);
  }
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(pr, 'p');
  gl.enableVertexAttribArray(at);
  gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  const u = (n) => gl.getUniformLocation(pr, n);
  [img, dep].forEach((im, i) => {
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
    for (const [k, v] of [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  });
  gl.uniform1i(u('img'), 0); gl.uniform1i(u('dep'), 1);
  gl.uniform1f(u('ia'), img.naturalWidth / img.naturalHeight);
  gl.uniform4fv(u('drum'), (el.dataset.drum || '0,0,0,0').split(',').map(Number));
  const U = { res: u('res'), foc: u('foc'), ptr: u('ptr'), t: u('t'), spin: u('spin'), steam: u('steam') };
  const size = () => {
    const r = Math.min(devicePixelRatio || 1, 1.6);
    cv.width = Math.max(1, Math.round(el.clientWidth * r)); cv.height = Math.max(1, Math.round(el.clientHeight * r));
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.res, cv.width, cv.height);
    const f = getComputedStyle(still).objectPosition.split(' ').map((v) => parseFloat(v) / 100);
    gl.uniform2f(U.foc, f[0], f[1]);
  };
  size();
  new ResizeObserver(size).observe(el);
  el.append(cv);
  let t0;
  job(el, (t) => {
    t0 ??= t;
    gl.uniform1f(U.t, (t - t0) * (soft ? 0.6 : 1) + 20);
    gl.uniform1f(U.spin, (t - t0) * (soft ? 0.3 : 2.3));
    gl.uniform1f(U.steam, clamp((t - t0) / 2.2));
    if (soft) gl.uniform2f(U.ptr, 0, 0);
    else gl.uniform2f(U.ptr, fine ? ptr.x : Math.sin(t * 0.5) * 0.7, fine ? ptr.y : clamp(page.y / innerHeight) * 1.6);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  requestAnimationFrame(() => cv.classList.add('on'));
}

/* Phone: turns toward the pointer on desktop, sways and leans with the scroll on touch */
function phone(el) {
  if (soft) return; // stays at its resting angle, the chat inside still plays
  const body = $('.ph', el);
  job(el, (t) => {
    const s = clamp(page.y / innerHeight);
    const x = fine ? ptr.x : Math.sin(t * 0.7) * 0.5;
    const y = fine ? ptr.y : Math.cos(t * 0.6) * 0.35;
    body.style.transform = `translateY(${(Math.sin(t * 1.1) * 5 - s * 46).toFixed(2)}px) rotateZ(${(-3 + s * 5).toFixed(2)}deg) rotateX(${(5 - y * 7 - s * 10).toFixed(2)}deg) rotateY(${(17 + x * 13 - s * 30).toFixed(2)}deg)`;
    body.style.setProperty('--glare', `${(50 - x * 45 + s * 60).toFixed(1)}%`);
  });
}
function chat(el) {
  const steps = [500, 1700, 1500, 1600, 1500, 5200];
  let i = 0;
  let timer;
  const next = () => {
    el.dataset.at = i;
    timer = setTimeout(next, steps[i]);
    i = (i + 1) % steps.length;
  };
  new IntersectionObserver(([e]) => { clearTimeout(timer); if (e.isIntersecting) next(); }).observe(el);
}

/* Garment rail: cards hang from hooks, turn away at the edges and swing when moved */
function rail(box) {
  const sc = $('.rail', box);
  const cards = $$('.hang', sc);
  if (!cards.length) return;
  const hung = cards.map((c) => c.firstElementChild); // the slot stays still for scroll snapping, the garment moves
  const st = cards.map((_, i) => ({ a: 0, v: 0, g: 0.75 + ((i * 37) % 10) / 20, x: 0, w: 0 }));
  const measure = () => cards.forEach((c, i) => { st[i].x = c.offsetLeft; st[i].w = c.offsetWidth; });
  measure();
  new ResizeObserver(measure).observe(sc);
  let px = sc.scrollLeft;
  let glide = 0;
  let drag = null;
  job(box, (t, dt) => {
    if (!drag && Math.abs(glide) > 8) { sc.scrollLeft -= glide * dt; glide *= Math.exp(-dt * 3.2); } else if (!drag && glide) { glide = 0; sc.classList.remove('drag'); }
    const x = sc.scrollLeft;
    const vx = (x - px) / dt;
    px = x;
    const half = sc.clientWidth / 2;
    hung.forEach((c, i) => {
      const s = st[i];
      const push = clamp(vx, -2400, 2400) * 0.026 + clamp(page.v, -2200, 2200) * 0.0042;
      s.v += ((push * s.g + Math.sin(t * 0.9 + i * 1.7) * 0.7 - s.a) * 42 - s.v * 3.4) * dt;
      s.a = soft ? 0 : clamp(s.a + s.v * dt, -17, 17);
      const p = clamp((s.x - x + s.w / 2 - half) / half, -1.4, 1.4);
      const e = Math.sign(p) * Math.max(0, Math.abs(p) - 0.35);
      c.style.transform = `perspective(1300px) translateZ(${(-Math.abs(e) * (soft ? 60 : 190)).toFixed(1)}px) rotateY(${(-e * (soft ? 14 : 34)).toFixed(2)}deg) rotateZ(${s.a.toFixed(2)}deg)`;
      c.style.setProperty('--dim', (1 - Math.abs(e) * 0.45).toFixed(3));
    });
  });
  if (fine) {
    sc.addEventListener('pointerdown', (e) => { if (e.button === 0) { drag = { x: e.clientX, at: e.timeStamp, far: 0 }; glide = 0; } });
    addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x;
      drag.far += Math.abs(dx);
      if (drag.far > 5) sc.classList.add('drag');
      sc.scrollLeft -= dx;
      glide = mix(glide, (dx / Math.max(1, e.timeStamp - drag.at)) * 1000, 0.4);
      drag.x = e.clientX; drag.at = e.timeStamp;
    });
    const drop = () => { if (!drag) return; const far = drag.far; drag = null; if (far > 5) addEventListener('click', (e) => { e.preventDefault(); e.stopPropagation(); }, { capture: true, once: true }); setTimeout(() => { if (!glide) sc.classList.remove('drag'); }, 60); };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    sc.addEventListener('dragstart', (e) => e.preventDefault());
  }
}

/* Three steps: while the scene is pinned, the scroll moves from one step to the next */
function story(box) {
  const items = $$('.steps li', box);
  const shots = $$('.deck > *', box);
  const list = $('.steps', box);
  const inner = $('.split', box);
  job(box, () => {
    const room = box.offsetHeight - inner.offsetHeight;
    const p = room > 200 ? clamp((hdr.offsetHeight - box.getBoundingClientRect().top) / room) : 0;
    const at = Math.min(items.length - 1, Math.floor(p * items.length * 1.02));
    if (box.dataset.at !== String(at)) {
      box.dataset.at = at;
      items.forEach((li, i) => li.classList.toggle('on', i === at));
      shots.forEach((s, i) => { s.dataset.pos = clamp(i - at, -1, 2); });
    }
    list.style.setProperty('--fill', p.toFixed(4));
  });
}

/* Pictures drift inside their frames */
function drift(frame) {
  const im = $('img', frame);
  im.classList.add('drift');
  job(frame, () => {
    const r = frame.getBoundingClientRect();
    const p = clamp((r.top + r.height / 2 - innerHeight / 2) / innerHeight, -1, 1);
    im.style.transform = `translate3d(0, ${(p * 7).toFixed(2)}%, 0) scale(1.16)`;
  });
}

/* Words light up as the quote is read */
function readout(q) {
  const cite = $('cite', q);
  const text = q.firstChild;
  const words = text.textContent.trim().split(/\s+/).map((w) => { const s = document.createElement('span'); s.className = 'rd'; s.textContent = w; return s; });
  text.remove();
  words.forEach((w) => { q.insertBefore(w, cite); q.insertBefore(document.createTextNode(' '), cite); });
  job(q, () => {
    const r = q.getBoundingClientRect();
    const p = clamp((innerHeight * 0.88 - r.top) / (innerHeight * 0.42)) * (words.length + 1);
    words.forEach((w, i) => { w.style.opacity = clamp(p - i, 0.16, 1).toFixed(2); });
  });
}

function count(el) {
  const end = Number(el.dataset.count);
  const dec = (el.dataset.count.split('.')[1] || '').length;
  el.textContent = (0).toFixed(dec);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return;
    o.disconnect();
    const t0 = performance.now();
    const run = (t) => { const p = clamp((t - t0) / 1300); el.textContent = (end * (1 - (1 - p) ** 4)).toFixed(dec); if (p < 1) requestAnimationFrame(run); };
    requestAnimationFrame(run);
  }, { threshold: 0.6 }).observe(el);
}

/* Rail arrows work with or without motion */
$$('.svc-sec').forEach((box) => {
  const sc = $('.rail', box);
  const [back, fwd] = $$('.rail-btns button', box);
  const step = () => $('.hang', sc).offsetWidth + 28;
  back.addEventListener('click', () => sc.scrollBy({ left: step(), behavior: soft ? 'auto' : 'smooth' }));
  fwd.addEventListener('click', () => sc.scrollBy({ left: -step(), behavior: soft ? 'auto' : 'smooth' }));
  const ends = () => { const p = Math.abs(sc.scrollLeft); back.disabled = p < 4; fwd.disabled = p > sc.scrollWidth - sc.clientWidth - 4; };
  sc.addEventListener('scroll', ends, { passive: true });
  new ResizeObserver(ends).observe(sc);
});

document.documentElement.classList.add('fx');
$$('[data-depth]').forEach((e) => livePhoto(e).catch(() => {}));
$$('.ph-wrap').forEach(phone);
$$('.svc-sec').forEach(rail);
$$('.story').forEach(story);
if (!soft) $$('.pic').forEach(drift);
$$('.rate blockquote').forEach(readout);
$$('[data-count]').forEach(count);
$$('.end').forEach((e) => new IntersectionObserver(([x], o) => { if (x.isIntersecting) { e.classList.add('lit'); o.disconnect(); } }, { threshold: 0.45 }).observe(e));
requestAnimationFrame(tick);

/* 3D ghutra: loaded only when the visitor gets near it */
const cloth = $('#cloth');
if (cloth) new IntersectionObserver(([e], o) => {
  if (!e.isIntersecting) return;
  o.disconnect();
  import('./cloth.js').then((m) => m.mount(cloth, { job, page, fine, soft })).catch(() => {});
}, { rootMargin: '900px' }).observe(cloth);
$$('.ph-wrap').forEach((e) => chat($('.chat', e)));
