/* مصبغة كان: shared header, footer, service cards, starch picker and order builder */
document.documentElement.classList.add('js');

/* Motion: full, or soft for people whose phone asks for less of it. Soft keeps every effect but swaps
   flying, spinning and sliding for fades. The visitor can switch, and the choice is remembered. */
const LESS = matchMedia('(prefers-reduced-motion: reduce)').matches;
let picked = null;
try { picked = localStorage.getItem('motion'); } catch { /* private browsing */ }
const SOFT = picked ? picked === 'soft' : LESS;
document.documentElement.classList.toggle('soft', SOFT);
const setMotion = (m) => { try { localStorage.setItem('motion', m); } catch { /* still reloads */ } location.reload(); };

const SHOP = {
  tel: '66841999',
  telShow: '6684 1999',
  tel2: '66859671',
  land: '23907007',
  wa: '96566841999',
  email: 'cannes.laundry@gmail.com',
  insta: 'https://www.instagram.com/cannes.laundry/',
  tiktok: 'https://www.tiktok.com/@cannes.laundry',
  maps: 'https://www.google.com/maps?ftid=0x3fcf0be69d488bbf:0x418b5a9d5c8f9150&hl=ar',
  address: 'الفنطاس، قطعة 1، شارع 1، مقابل مستشفى لندن',
  areas: ['الفنطاس', 'العقيلة', 'أبو فطيرة', 'المسايل'],
};

const ICON = {
  phone: '<path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A15 15 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  wa: '<path d="M4 20l1.3-4A8 8 0 1 1 8.300 18.800z"/><path d="M9 9.200c.2 3 2.800 5.600 5.800 5.800l1-1.700-2.100-1-.9.900a5 5 0 0 1-2-2l.9-.9-1-2.100z"/>',
  close: '<path d="M6 6l12 12M18 6L6 18"/>',
  check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>',
  tub: '<path d="M3 7l2 12h14l2-12"/><path d="M3 9c2-1.600 4-1.600 6 0s4 1.600 6 0 4-1.600 6 0"/>',
  iron: '<path d="M3 18h18l-2-9H9"/><path d="M3 18c0-4.500 3-6.500 7-6.500h9.500"/>',
  steam: '<path d="M7 20c-2-3 2-5 0-8s2-5 0-8M12 20c-2-3 2-5 0-8s2-5 0-8M17 20c-2-3 2-5 0-8s2-5 0-8"/>',
  hanger: '<path d="M12 9V7.500a2 2 0 1 0-2-2"/><path d="M12 9l9 7.500H3z"/>',
  hand: '<path d="M3 7l2 12h14l2-12"/><path d="M8 13l3-6 2 1-1.500 3H17"/>',
  dry: '<rect x="4" y="4" width="16" height="16"/><circle cx="12" cy="12" r="5"/>',
  brush: '<path d="M4 8h16v5H4zM6 13v5M10 13v5M14 13v5M18 13v5"/>',
};
const icon = (n, c = 'i') => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${ICON[n]}</svg>`;
const wa = (text) => `https://wa.me/${SHOP.wa}?text=${encodeURIComponent(text)}`;

const SERVICES = [
  { id: 'thobe', img: 'collar', name: 'الدشاديش والقمصان', tags: ['tub', 'iron', 'hanger'], alt: 'مكواة بخار على ياقة بيضاء',
    text: 'ياقة مضبوطة وكوي نظيف، تلبسها على طول.',
    more: 'نغسل الدشداشة ونهتم بالياقة والأكمام، ونكويها بالبخار ونعلقها لك جاهزة للدوام أو للجمعة.' },
  { id: 'ghutra', img: 'ghutra', name: 'الغتر والشماغ', tags: ['tub', 'iron'], alt: 'مكواة وغترة وشماغ وعقال',
    text: 'النشا على مزاجك: خفيف، وسط، أو ثقيل.',
    more: 'نغسل الغترة والشماغ وننشيهم مثل ما تحب، ونطويهم صح من أول مرة.' },
  { id: 'suit', img: 'uniforms', name: 'البدلات والصوف', tags: ['steam', 'hanger'], alt: 'بدلات رسمية معلقة مع بخار',
    text: 'بدلتك تطلع جاهزة للاجتماع.',
    more: 'الصوف والبدلات ما تنغسل بأي طريقة. نعتني بالقماش عشان يحافظ على شكله وملمسه طول الموسم.' },
  { id: 'dress', img: 'dress', name: 'الفساتين والمطرزات', tags: ['hand', 'steam', 'hanger'], alt: 'فستان سهرة مطرز على مانيكان',
    text: 'التطريز والخرز يحتاجون صبر، وعندنا الصبر.',
    more: 'فساتين السهرة والقطع المطرزة ناخذها قطعة قطعة، بدقة وهدوء، لأننا نعرف قيمتها عندك.' },
  { id: 'blanket', img: 'blankets', name: 'البطانيات واللحف', tags: ['tub', 'dry'], alt: 'بطانية رمادية ولحف مرتبة',
    text: 'غسيل عميق، وترجع لك دافية وريحتها حلوة.',
    more: 'البطانية الثقيلة ما تدخل غسالة البيت. نستلمها من بابك ونرجعها نظيفة ومطوية.' },
  { id: 'carpet', img: 'carpet', name: 'السجاد', tags: ['tub', 'brush'], alt: 'رغوة وماء أثناء غسيل سجادة',
    text: 'نطلع الغبار اللي ما ينشاف.',
    more: 'غسيل عميق يرجع للسجادة لونها ونعومتها. ناخذها من البيت ونرجعها جاهزة على الفرش.' },
];

/* Header and footer */
const page = document.body.dataset.page;
const NAV = [['index', 'الرئيسية'], ['services', 'خدماتنا'], ['business', 'للشركات'], ['contact', 'اطلب الاستلام']];
const LOGO = `<a class="logo" href="index.html" aria-label="مصبغة كان، الرئيسية"><svg viewBox="0 0 38 26" aria-hidden="true"><path d="M19 11V9a3 3 0 1 0-3-3"/><path d="M19 11l16 11.500H3z"/></svg><span><b>CANNES LAUNDRY</b><span>مصبغة كان</span></span></a>`;

document.body.insertAdjacentHTML('afterbegin', `
<a class="skip" href="#main">تجاوز إلى المحتوى</a>
<header class="hdr"><div class="wrap">${LOGO}
  <button class="burger" aria-label="افتح القائمة" aria-expanded="false" aria-controls="nav"><span class="bars" aria-hidden="true"><i></i><i></i><i></i></span></button>
  <nav class="nav" id="nav" aria-label="القائمة الرئيسية">${NAV.map(([p, t]) => `<a href="${p}.html"${p === 'contact' ? ' class="only-m"' : ''}${p === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="hdr-tel" href="tel:+965${SHOP.tel}">${icon('phone')}<span class="num">${SHOP.telShow}</span></a>
  <a class="btn btn-gold" href="contact.html">اطلب الاستلام</a>
</div></header>
<div class="scrim"></div>`);

document.body.insertAdjacentHTML('beforeend', `
<footer class="ftr"><div class="wrap">
  <div>${LOGO}<p style="margin-top:16px">${SHOP.address}<br>مفتوحين 24 ساعة</p></div>
  <div><h3>الموقع</h3><ul>${NAV.map(([p, t]) => `<li><a href="${p}.html">${t}</a></li>`).join('')}</ul></div>
  <div><h3>تواصل</h3><ul>
    <li><a href="tel:+965${SHOP.tel}"><span class="num">${SHOP.telShow}</span></a></li>
    <li><a href="${wa('السلام عليكم')}">واتساب</a></li>
    <li><a href="${SHOP.insta}">انستقرام</a></li>
    <li><a href="${SHOP.tiktok}">تيك توك</a></li></ul></div>
  <button class="motion" type="button">${SOFT ? 'شغّل الحركة الكاملة' : 'خفف الحركة'}</button>
  <p class="demo">هذا نموذج تصميم مقترح لمصبغة كان، ومو الموقع الرسمي للمصبغة.</p>
</div></footer>
<div class="bar-m">
  <a class="btn btn-wa" href="${wa('السلام عليكم، أبي أطلب استلام غسيل.')}">${icon('wa')}واتساب</a>
  <a class="btn btn-gold" href="tel:+965${SHOP.tel}">${icon('phone')}اتصل</a>
</div>`);

document.querySelector('.motion').addEventListener('click', () => setMotion(SOFT ? 'full' : 'soft'));
if (LESS && !picked) {
  document.querySelector('.scrim').insertAdjacentHTML('afterend', `<div class="less"><div class="wrap"><span>الحركة هادية حسب إعداد جهازك.</span><button type="button" data-m="full">شغّلها كاملة</button><button type="button" data-m="soft" aria-label="خلها هادية وسكر التنبيه">${icon('close')}</button></div></div>`);
  document.querySelector('.less').addEventListener('click', (e) => {
    const m = e.target.closest('button')?.dataset.m;
    if (m === 'full') setMotion('full');
    if (m === 'soft') { try { localStorage.setItem('motion', 'soft'); } catch { /* closes anyway */ } document.querySelector('.less').remove(); }
  });
}

const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');
const menu = (open) => {
  document.documentElement.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  burger.setAttribute('aria-label', open ? 'سكر القائمة' : 'افتح القائمة');
};
burger.addEventListener('click', () => menu(burger.getAttribute('aria-expanded') !== 'true'));
document.querySelector('.scrim').addEventListener('click', () => menu(false));
nav.addEventListener('click', (e) => { if (e.target.closest('[aria-current]')) { e.preventDefault(); menu(false); scrollTo({ top: 0, behavior: SOFT ? 'auto' : 'smooth' }); } });
addEventListener('keydown', (e) => { if (e.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { menu(false); burger.focus(); } });
matchMedia('(min-width: 861px)').addEventListener('change', () => menu(false));
addEventListener('pageshow', (e) => { if (e.persisted) menu(false); });

document.querySelectorAll('[data-icon]').forEach((e) => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)));
document.querySelectorAll('[data-wa]').forEach((e) => { e.href = wa(e.dataset.wa); });

/* Services */
const tag = (s) => `<span class="tag" aria-hidden="true">${s.tags.map((t) => icon(t, '')).join('')}</span>`;
const cards = document.querySelector('#svc');
if (cards) cards.innerHTML = SERVICES.map((s) => `<li class="hang"><a href="services.html#${s.id}" data-id="${s.id}" draggable="false"><svg class="hook" viewBox="0 0 120 74" aria-hidden="true"><path d="M60 40V28a10 10 0 1 0-10-10"/><path d="M60 40L114 68H6z"/></svg><figure><img src="img/${s.img}.jpg" alt="${s.alt}" loading="lazy" width="988" height="780" draggable="false"></figure>${tag(s)}<h3>${s.name}</h3><p>${s.text}</p></a></li>`).join('');
const rows = document.querySelector('#rows');
if (rows) {
  rows.innerHTML = SERVICES.map((s) => `<article class="row" id="${s.id}" data-aos><div class="pic"><img src="img/${s.img}.jpg" alt="${s.alt}" loading="lazy" width="988" height="780"></div><div>${tag(s)}<h2>${s.name}</h2><p>${s.more}</p><a class="more" href="contact.html?item=${s.id}">أضفها لطلبك</a></div></article>`).join('');
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView({ behavior: 'instant' });
}

/* Small garments for the order rail */
const WEAR = {
  thobe: '<path d="M24 24l6-2 6 2 10 5 6 28-6 1.500-5-17V80H19V41.500l-5 17L8 57l6-28z" fill="#f7f2e8"/><path d="M26 23.500q4 4 8 0M30 26v20M33.500 36h4.500v5h-4.500z" stroke="#b9ae9e" stroke-width="1.3"/>',
  ghutra: '<path d="M17 28l-8.500 9.500L44 76V28z" fill="#e4dfd6"/><path d="M17 28h27v30z" fill="#fdfbf7"/><path d="M17 28l27 30" stroke="#b9b1a4" stroke-width="1.300"/><path d="M12 37.500L43 71.500" stroke="#b9b1a4" stroke-width=".9" stroke-dasharray="2 1.600"/>',
  suit: '<path d="M24 24l6-2 6 2 10 5 5 28-6 1-4-16v22H19V42l-4 16-6-1 5-28z" fill="#4a4f5c"/><path d="M25.500 23.500L30 42l4.500-18.500L30 22z" fill="#f7f2e8"/><path d="M30 26v13" stroke="#cda65f" stroke-width="2"/><path d="M30 42v22" stroke="#343843"/>',
  dress: '<path d="M22 24l5 3h6l5-3 1 18 12 34H9l12-34z" fill="#9c5a63"/><path d="M21 42h18M30 46v28M25 48l-6 26M35 48l6 26" stroke="#e2c282" stroke-width="1.2"/>',
  blanket: '<path d="M11 28q19-9 38 0v38H11z" fill="#8c8375"/><path d="M11 58h38M11 62h38M30 24v42" stroke="#5d564c"/>',
  carpet: '<path d="M13 28q17-7 34 0v40H13z" fill="#7a3a2b"/><path d="M18 33h24v28H18zM30 38l7 9-7 9-7-9z" stroke="#e2c282" fill="none"/><path d="M15 68v5M20 68v5M25 68v5M30 68v5M35 68v5M40 68v5M45 68v5" stroke="#eee7da"/>',
};
const garment = (k) => `<svg viewBox="0 0 60 84" fill="none" stroke-linejoin="round" stroke-linecap="round" stroke-width="1.6"><path d="M30 17v-5a4 4 0 1 0-4-4" stroke="#cda65f" stroke-width="2"/><path d="M30 17l20 11H10z" stroke="#cda65f" stroke-width="2"/>${WEAR[k]}</svg>`;

/* Starch picker */
const STARCH = {
  'خفيف': 'ناعمة وخفيفة على الراس. تناسب اللبس اليومي.',
  'وسط': 'ثابتة ومريحة. الاختيار الآمن إذا مو متأكد.',
  'ثقيل': 'المرزام واقف من الصبح لليل. للمناسبات والدوام الطويل.',
};
const pick = document.querySelector('#pick');
if (pick) {
  const out = document.querySelector('#pick-out');
  const go = document.querySelector('#pick-go');
  const sync = () => {
    const v = pick.querySelector('[name=s]:checked').value;
    out.textContent = STARCH[v];
    pick.style.setProperty('--at', [...pick.querySelectorAll('[name=s]')].findIndex((r) => r.checked));
    go.href = `contact.html?item=ghutra&starch=${encodeURIComponent(v)}`;
  };
  pick.addEventListener('change', sync);
  sync();
}

/* Order builder: writes the WhatsApp message, the customer presses send */
const order = document.querySelector('#order');
if (order) {
  const ITEMS = [['thobe', 'دشداشة أو قميص'], ['ghutra', 'غترة أو شماغ'], ['suit', 'بدلة أو جاكيت'], ['dress', 'فستان أو قطعة مطرزة'], ['blanket', 'بطانية أو لحاف'], ['carpet', 'سجادة']];
  const q = new URLSearchParams(location.search);
  const n = Object.fromEntries(ITEMS.map(([k]) => [k, q.get('item') === k ? 1 : 0]));
  const list = order.querySelector('.items');
  list.innerHTML = ITEMS.map(([k, t]) => `<li><span>${t}</span><span class="qty"><button type="button" data-k="${k}" data-s="1" aria-label="زيد ${t}">+</button><output data-o="${k}">${n[k]}</output><button type="button" data-k="${k}" data-s="-1" aria-label="نقص ${t}">&minus;</button></span></li>`).join('');
  order.querySelector('#areas').innerHTML = [...SHOP.areas, 'منطقة ثانية'].map((a, i) => `<label><input type="radio" name="area" value="${a}"${i ? '' : ' checked'}><span>${a}</span></label>`).join('');
  const st = q.get('starch');
  if (st && STARCH[st]) order.querySelector(`[name=starch][value="${st}"]`).checked = true;
  const val = (name) => order.querySelector(`[name=${name}]:checked`)?.value;
  const bubble = document.querySelector('#bubble');
  const send = document.querySelector('#send');
  const mini = document.querySelector('#mini');
  const MAX = 9;
  const hangUp = () => {
    const all = ITEMS.flatMap(([k]) => Array.from({ length: n[k] }, (_, i) => `${k}-${i}`));
    const turn = (key) => Number(key.split('-')[1]);
    const keep = new Set([...all].sort((x, y) => turn(x) - turn(y)).slice(0, MAX)); // every kind gets a hanger before any kind repeats
    mini.querySelectorAll('.mh:not(.out)').forEach((e) => { if (!keep.has(e.dataset.key)) { e.classList.add('out'); setTimeout(() => e.remove(), 320); } });
    all.filter((key) => keep.has(key)).forEach((key) => {
      if (mini.querySelector(`.mh[data-key="${key}"]:not(.out)`)) return;
      const e = document.createElement('span');
      e.className = 'mh';
      e.dataset.key = key;
      e.innerHTML = garment(key.split('-')[0]);
      const after = [...mini.querySelectorAll('.mh:not(.out)')].find((x) => all.indexOf(x.dataset.key) > all.indexOf(key));
      mini.insertBefore(e, after || null);
    });
    mini.dataset.more = all.length > MAX ? `+${all.length - MAX}` : '';
    mini.classList.toggle('none', !all.length);
  };
  const draw = () => {
    ITEMS.forEach(([k]) => {
      const o = order.querySelector(`[data-o=${k}]`);
      if (o.textContent !== String(n[k])) { o.textContent = n[k]; o.classList.remove('pop'); void o.offsetWidth; o.classList.add('pop'); }
      o.closest('li').classList.toggle('has', n[k] > 0);
    });
    hangUp();
    order.querySelector('#starch').hidden = !n.ghutra;
    const lines = ITEMS.filter(([k]) => n[k]).map(([k, t]) => `• ${t}: ${n[k]}${k === 'ghutra' ? ` (نشا ${val('starch')})` : ''}`);
    const name = order.querySelector('[name=who]').value.trim();
    const text = ['السلام عليكم، أبي أطلب استلام غسيل.', ...(lines.length ? lines : ['• بأقول لكم القطع وقت الاستلام']), `المنطقة: ${val('area')}`, `الوقت: ${val('when')}`, ...(name ? [`الاسم: ${name}`] : [])].join('\n');
    bubble.textContent = text;
    send.href = wa(text);
  };
  list.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    n[b.dataset.k] = Math.min(99, Math.max(0, n[b.dataset.k] + Number(b.dataset.s)));
    draw();
  });
  order.addEventListener('input', draw);
  draw();
}

/* Business enquiry: same idea */
const biz = document.querySelector('#biz');
if (biz) {
  const bubble = document.querySelector('#bubble');
  const send = document.querySelector('#send');
  const draw = () => {
    const f = new FormData(biz);
    const text = ['السلام عليكم، نبي نتفق على غسيل دوري.', `النشاط: ${f.get('type')}`, ...(f.get('org').trim() ? [`الاسم: ${f.get('org').trim()}`] : []), `الاستلام: ${f.get('often')}`, ...(f.get('count') ? [`عدد القطع تقريباً: ${f.get('count')}`] : [])].join('\n');
    bubble.textContent = text;
    send.href = wa(text);
  };
  biz.addEventListener('input', draw);
  biz.addEventListener('submit', (e) => e.preventDefault());
  draw();
}

/* The time in Kuwait right now, for the closing line. The shop never closes. */
const nowEl = document.querySelector('#now');
if (nowEl) {
  const [h, m] = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuwait', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':').map(Number);
  const part = h < 3 ? 'بالليل' : h < 6 ? 'الفجر' : h < 12 ? 'الصبح' : h < 15 ? 'الظهر' : h < 18 ? 'العصر' : 'المسا';
  nowEl.innerHTML = `الحين الساعة <span class="num">${h % 12 || 12}:${String(m).padStart(2, '0')}</span> ${part}، والباب مفتوح.<br>`;
}

/* Page change: the picture you press travels to its place on the services page */
addEventListener('pageswap', (e) => {
  if (SOFT || !e.viewTransition || !e.activation?.entry?.url) return;
  const to = new URL(e.activation.entry.url);
  const pic = to.hash && document.querySelector(`.hang a[data-id="${to.hash.slice(1)}"] figure`);
  if (pic) pic.style.viewTransitionName = 'garment';
});
addEventListener('pagereveal', async (e) => {
  if (SOFT || !e.viewTransition) return;
  const row = location.hash && document.querySelector(`.row${location.hash}`);
  if (!row) return;
  row.classList.add('aos-animate', 'now');
  const pic = row.querySelector('.pic');
  pic.style.viewTransitionName = 'garment';
  await e.viewTransition.finished;
  pic.style.viewTransitionName = '';
});
addEventListener('pageshow', () => document.querySelectorAll('.hang figure').forEach((f) => { f.style.viewTransitionName = ''; }));

/* Reveal */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('aos-animate'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-aos]').forEach((e) => io.observe(e));
