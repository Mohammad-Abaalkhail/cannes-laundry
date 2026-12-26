/* مصبغة كان: shared header, footer, service cards, starch picker and order builder */
document.documentElement.classList.add('js');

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
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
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
  <button class="burger" aria-label="القائمة" aria-expanded="false" aria-controls="nav">${icon('menu')}</button>
  <nav class="nav" id="nav" aria-label="القائمة الرئيسية">${NAV.map(([p, t]) => `<a href="${p}.html"${p === 'contact' ? ' class="only-m"' : ''}${p === page ? ' aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
  <a class="hdr-tel" href="tel:+965${SHOP.tel}">${icon('phone')}<span class="num">${SHOP.telShow}</span></a>
  <a class="btn btn-gold" href="contact.html">اطلب الاستلام</a>
</div></header>`);

document.body.insertAdjacentHTML('beforeend', `
<footer class="ftr"><div class="wrap">
  <div>${LOGO}<p style="margin-top:16px">${SHOP.address}<br>مفتوحين 24 ساعة</p></div>
  <div><h3>الموقع</h3><ul>${NAV.map(([p, t]) => `<li><a href="${p}.html">${t}</a></li>`).join('')}</ul></div>
  <div><h3>تواصل</h3><ul>
    <li><a href="tel:+965${SHOP.tel}"><span class="num">${SHOP.telShow}</span></a></li>
    <li><a href="${wa('السلام عليكم')}">واتساب</a></li>
    <li><a href="${SHOP.insta}">انستقرام</a></li>
    <li><a href="${SHOP.tiktok}">تيك توك</a></li></ul></div>
  <p class="demo">هذا نموذج تصميم مقترح لمصبغة كان، ومو الموقع الرسمي للمصبغة.</p>
</div></footer>
<div class="bar-m">
  <a class="btn btn-wa" href="${wa('السلام عليكم، أبي أطلب استلام غسيل.')}">${icon('wa')}واتساب</a>
  <a class="btn btn-gold" href="tel:+965${SHOP.tel}">${icon('phone')}اتصل</a>
</div>`);

const burger = document.querySelector('.burger');
const nav = document.querySelector('.nav');
burger.addEventListener('click', () => burger.setAttribute('aria-expanded', nav.classList.toggle('open')));

document.querySelectorAll('[data-icon]').forEach((e) => e.insertAdjacentHTML('afterbegin', icon(e.dataset.icon)));
document.querySelectorAll('[data-wa]').forEach((e) => { e.href = wa(e.dataset.wa); });

/* Services */
const tag = (s) => `<span class="tag" aria-hidden="true">${s.tags.map((t) => icon(t, '')).join('')}</span>`;
const cards = document.querySelector('#svc');
if (cards) cards.innerHTML = SERVICES.map((s, i) => `<li data-aos style="--d:${i % 3}"><a href="services.html#${s.id}"><figure><img src="img/${s.img}.jpg" alt="${s.alt}" loading="lazy" width="988" height="780"></figure>${tag(s)}<h3>${s.name}</h3><p>${s.text}</p></a></li>`).join('');
const rows = document.querySelector('#rows');
if (rows) {
  rows.innerHTML = SERVICES.map((s) => `<article class="row" id="${s.id}" data-aos><div class="pic"><img src="img/${s.img}.jpg" alt="${s.alt}" loading="lazy" width="988" height="780"></div><div>${tag(s)}<h2>${s.name}</h2><p>${s.more}</p><a class="more" href="contact.html?item=${s.id}">أضفها لطلبك</a></div></article>`).join('');
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
}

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
    const v = pick.querySelector(':checked').value;
    out.textContent = STARCH[v];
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
  const draw = () => {
    ITEMS.forEach(([k]) => { order.querySelector(`[data-o=${k}]`).textContent = n[k]; });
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

/* Reveal */
const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add('aos-animate'); io.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
document.querySelectorAll('[data-aos]').forEach((e) => io.observe(e));
