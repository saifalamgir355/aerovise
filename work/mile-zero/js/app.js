import { CARS, CREDITS, monthly, estMonthly, usd, num, TAX, DEALER_FEE, TAG_TITLE } from './data.js';
import { Odo } from './odo.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const MZ = (window.MZ = window.MZ || {});
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const io = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const seg = (p, a, b) => clamp((p - a) / (b - a), 0, 1);
const IMG = c => c.photo || `assets/cars/${c.slug}.webp`;
const byId = id => CARS.find(c => c.id === id);
const fullName = c => `${c.year} ${c.make} ${c.model}${c.trim ? ' ' + c.trim : ''}`;
const shortName = c => c.model.replace(' Spider', '').replace('Corvette ', '').replace(' Competition', '').replace(' Carrera', '');

/* ================= smooth scroll ================= */
let lenis = null;
if (window.Lenis && !reduce) {
  lenis = new window.Lenis({ lerp: 0.085, wheelMultiplier: 0.85, smoothWheel: true });
  MZ.lenis = lenis;
}
function go(sel) {
  const el = typeof sel === 'string' ? $(sel) : sel; if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 }); else el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' });
}
MZ.go = go;

/* ================= loader + intro ================= */
const heroImgs = ['#i1off', '#i1on', '#i2'].map(s => $(s));
let loaded = 0, started = false, introT0 = 0;
heroImgs.forEach(im => { const done = () => { loaded++; $('#ldBar').style.transform = `scaleX(${loaded / heroImgs.length})`; if (loaded === heroImgs.length) start(); }; if (im.complete && im.naturalWidth) done(); else { im.addEventListener('load', done, { once: true }); im.addEventListener('error', done, { once: true }); } });
setTimeout(() => { if (loaded < heroImgs.length) { loaded = heroImgs.length; start(); } }, 9000);
function start() {
  if (started) return; started = true;
  Promise.all(heroImgs.map(i => (i.decode ? i.decode().catch(() => 0) : 0))).then(() => {
    setTimeout(() => { $('#loader').classList.add('done'); introT0 = performance.now(); }, 250);
    if (window.gsap && !reduce) {
      gsap.fromTo('.hc h1 .split>span', { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, delay: 1.25 });
      gsap.fromTo(['.hc .lab', '.hc .lede', '.hc .cta'], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: 0.08, delay: 1.6, clearProps: 'transform' });
    }
  });
}

/* ================= hero engine ================= */
const stage = $('#stage'), hero = $('#top');
const S1 = { el: $('#s1'), imgs: [$('#i1off'), $('#i1on')], iw: 1920, ih: 1280 };
const S2 = { el: $('#s2'), imgs: [$('#i2')], iw: 1920, ih: 1280 };
const glows = [$('#gL'), $('#gR')];
const LAMPS = [[291, 667], [1047, 667]];
const scrimL = $('#scrimL'), hc = $('#hc'), ch1 = $('#ch1'), buy = $('#buy'), dark = $('#dark'), cue = $('#cue');
const specs = $$('.spec', stage).map(el => ({ el, at: el.dataset.at.split(',').map(Number), r: el.dataset.range.split(',').map(Number) }));
const prog = $$('#prog li').map(li => ({ li, at: +li.dataset.at }));
let W = innerWidth, H = innerHeight, narrow = W < 760;

// cover-fit camera: zoom z around image focal point (fx,fy) placed at screen anchor (ax,ay)
function frameOf(S, z, fx, fy, ax, ay) {
  const s = Math.max(W / S.iw, H / S.ih) * z;
  let tx = ax * W - fx * s, ty = ay * H - fy * s;
  tx = clamp(tx, W - S.iw * s, 0); ty = clamp(ty, H - S.ih * s, 0);
  return { s, tx, ty };
}
function apply(S, f) { const t = `translate3d(${f.tx.toFixed(2)}px,${f.ty.toFixed(2)}px,0) scale(${f.s.toFixed(5)})`; for (const im of S.imgs) im.style.transform = t; }
const toScreen = (f, x, y) => [f.tx + x * f.s, f.ty + y * f.s];

let pT = 0, p = 0;
function readScroll() { const max = hero.offsetHeight - H; pT = clamp((scrollY - hero.offsetTop) / max, 0, 1); }
addEventListener('scroll', readScroll, { passive: true });
function resize() { W = innerWidth; H = innerHeight; narrow = W < 760; readScroll(); hzSize(); }
addEventListener('resize', resize);

const mcap = document.createElement('div');
mcap.className = 'chapter'; mcap.style.cssText = 'top:auto;bottom:100px;transform:none'; stage.appendChild(mcap);
let mcapKey = '';
const heroMo = estMonthly(298500); $('#heroMo').textContent = usd(heroMo) + '/mo';

function heroFrame(now) {
  // intro: lights come on
  const it = introT0 ? (now - introT0) / 1000 : 0;
  let lamp = 0;
  if (introT0) {
    if (reduce) lamp = 1;
    else if (it < 0.55) lamp = 0;
    else if (it < 0.62) lamp = 0.7; else if (it < 0.72) lamp = 0.08; else if (it < 0.8) lamp = 0.9; else if (it < 0.88) lamp = 0.3;
    else lamp = Math.min(1, 0.3 + (it - 0.88) / 0.5);
  }
  const flare = introT0 && it > 0.8 ? Math.max(0, 1 - (it - 0.95) / 1.4) : 0;

  // scene 1: push into the right headlight
  const k1 = io(seg(p, 0.06, 0.44));
  const fx1 = lerp(narrow ? 870 : 700, 1047, k1), fy1 = lerp(narrow ? 667 : 640, 667, k1);
  const f1 = frameOf(S1, lerp(narrow ? 1.3 : 1.22, narrow ? 3.4 : 3.1, k1) + (1 - Math.min(1, it / 3.2)) * 0.06, fx1, fy1, lerp(narrow ? 0.5 : 0.66, narrow ? 0.5 : 0.7, k1), lerp(narrow ? 0.33 : 0.47, 0.5, k1));
  apply(S1, f1);
  S1.imgs[1].style.opacity = lamp.toFixed(3);
  glows.forEach((g, i) => {
    const [x, y] = toScreen(f1, ...LAMPS[i]);
    const sz = f1.s * 1.25;
    g.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sz.toFixed(3)})`;
    g.style.opacity = (lamp * (0.28 + flare * 0.6) + k1 * 0.35).toFixed(3);
  });

  // iris into scene 2 from the headlight
  const kIris = io(seg(p, 0.34, 0.47));
  const [lx, ly] = toScreen(f1, ...LAMPS[1]);
  const R = Math.hypot(Math.max(lx, W - lx), Math.max(ly, H - ly)) * 1.02;
  S2.el.style.clipPath = kIris >= 1 ? 'none' : `circle(${(kIris * R).toFixed(1)}px at ${lx.toFixed(1)}px ${ly.toFixed(1)}px)`;
  S1.el.style.visibility = kIris >= 1 ? 'hidden' : 'visible';

  // scene 2: pull back from the grille to the whole truck, then drift
  const k2 = io(seg(p, 0.36, 0.56));
  const kc = io(seg(p, 0.58, 0.66)), kb = io(seg(p, 0.8, 0.9));
  const ax2 = narrow ? 0.5 : lerp(lerp(lerp(0.5, 0.66, k2), 0.52, kc), 0.36, kb);
  const f2 = frameOf(S2, lerp(1.9, 1.12, k2) + seg(p, 0.56, 1) * 0.06, lerp(640, narrow ? 860 : 930, k2), lerp(720, 700, k2), ax2, 0.52);
  apply(S2, f2);

  // copy
  const h = seg(p, 0.015, 0.09);
  hc.style.opacity = (1 - h).toFixed(3); hc.style.transform = `translate3d(0,${(-h * 60).toFixed(1)}px,0)`;
  hc.style.visibility = h >= 1 ? 'hidden' : 'visible';
  const c = Math.min(seg(p, 0.48, 0.53), 1 - seg(p, 0.58, 0.62));
  ch1.style.opacity = c.toFixed(3); ch1.style.transform = narrow ? 'none' : `translate3d(0,calc(-50% + ${((1 - c) * 30).toFixed(1)}px),0)`;
  ch1.style.visibility = c <= 0 ? 'hidden' : 'visible';
  const chA = Math.min(seg(p, 0.14, 0.19), 1 - seg(p, 0.29, 0.34));
  scrimL.style.opacity = narrow ? Math.max(1 - seg(p, 0.015, 0.09), chA, c).toFixed(3) : Math.max(chA, c, (1 - seg(p, 0.015, 0.09)) * 0.7).toFixed(3);
  chapterA.style.opacity = chA.toFixed(3); chapterA.style.transform = narrow ? 'none' : `translate3d(0,calc(-50% + ${((1 - chA) * 30).toFixed(1)}px),0)`;
  chapterA.style.visibility = chA <= 0 ? 'hidden' : 'visible';

  // inspection specs pinned to the truck
  let active = null;
  for (const sp of specs) {
    const v = Math.min(seg(p, sp.r[0], sp.r[0] + 0.03), 1 - seg(p, sp.r[1] - 0.03, sp.r[1]));
    if (v > 0.5 && !active) active = sp;
    if (v <= 0) { if (sp.el.style.visibility !== 'hidden') sp.el.style.visibility = 'hidden'; continue; }
    const [x, y] = toScreen(f2, ...sp.at);
    sp.el.style.visibility = 'visible';
    sp.el.style.opacity = v.toFixed(3);
    sp.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    sp.el.querySelector('.ln').style.width = narrow ? '0px' : `${(90 * ease(v)).toFixed(1)}px`;
  }
  if (narrow) {
    const key = active ? active.el.dataset.at : '';
    if (key !== mcapKey) { mcapKey = key; mcap.innerHTML = active ? active.el.querySelector('.tx').innerHTML.replace('<b>', '<h2 style="font-size:40px">').replace('</b>', '</h2>').replace('<span>', '<p class="lede" style="margin-top:12px">').replace('</span>', '</p>') : ''; }
    mcap.style.opacity = active ? '1' : '0';
  } else mcap.style.opacity = '0';

  // price
  const b = seg(p, 0.82, 0.9);
  dark.style.opacity = (b * 0.45).toFixed(3);
  buy.style.opacity = b.toFixed(3); buy.style.transform = `translate3d(0,${((1 - b) * 30).toFixed(1)}px,0)`;
  buy.classList.toggle('live', b > 0.6);
  cue.style.opacity = (1 - seg(p, 0, 0.03)).toFixed(3);
  let cur = 0; prog.forEach((m, i) => { if (p >= m.at - 0.01) cur = i; });
  prog.forEach((m, i) => m.li.classList.toggle('on', i === cur));
}
const chapterA = document.createElement('div');
chapterA.className = 'chapter';
chapterA.innerHTML = '<p class="lab" style="margin-bottom:18px">How we buy</p><h2>We pass on four cars for every one we keep.</h2><p class="lede">Each one gets 187 checks, a paint-meter reading on every panel and a road test before it gets a price.</p>';
stage.insertBefore(chapterA, ch1);

/* ================= arrivals (horizontal) ================= */
const fresh = ['MZ-24224', 'MZ-24219', 'MZ-24211', 'MZ-24208', 'MZ-24195', 'MZ-24203'].map(byId);
const hzTrack = $('#hzTrack'), hzSec = $('#fresh');
hzTrack.innerHTML = fresh.map(c => `<article class="hz-item"><div class="hz-car"><img src="${IMG(c)}" alt="${fullName(c)} in ${c.ext}" loading="lazy" decoding="async"></div>
  <div class="hz-meta"><div><small>Arrived ${c.arrived}, ${num(c.miles)} miles</small><h3>${fullName(c)}</h3></div>
  <div class="r"><span class="pr tab">${usd(c.price)}</span><button class="btn btn-o" type="button" data-open="${c.id}">View</button></div></div></article>`).join('');
const hzImgs = $$('.hz-car img', hzTrack);
let hzW = 0;
function hzSize() { hzW = Math.max(0, hzTrack.scrollWidth - innerWidth); hzSec.style.height = `calc(100vh + ${hzW}px)`; }
hzSize();
function hzFrame() {
  const r = hzSec.getBoundingClientRect();
  if (r.bottom < -50 || r.top > H + 50) return;
  const span = hzSec.offsetHeight - H, k = span > 0 ? clamp(-r.top / span, 0, 1) : 0;
  hzTrack.style.transform = `translate3d(${(-k * hzW).toFixed(1)}px,0,0)`;
  hzImgs.forEach(im => { const b = im.parentElement.getBoundingClientRect(); const c = (b.left + b.width / 2 - W / 2) / W; im.style.transform = `translate3d(${(c * -70).toFixed(1)}px,0,0)`; });
  $('#hzCount').textContent = `${Math.min(fresh.length, Math.round(k * (fresh.length - 1)) + 1)} of ${fresh.length} arrivals`;
}

/* ================= nav ================= */
const nav = $('#nav'), burger = $('#burger'), menu = $('#menu');
let lastY = 0;
function navFrame() {
  const y = scrollY, end = hero.offsetTop + hero.offsetHeight - H;
  nav.classList.toggle('solid', y > end - 10);
  if (Math.abs(y - lastY) > 4) { nav.classList.toggle('hide', y > end + 300 && y > lastY && !menu.classList.contains('open')); lastY = y; }
}
function closeMenu() { menu.classList.remove('open'); burger.setAttribute('aria-expanded', 'false'); }
burger.addEventListener('click', () => { const o = menu.classList.toggle('open'); burger.setAttribute('aria-expanded', String(o)); });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a || a.classList.contains('card')) return;
  e.preventDefault(); closeMenu();
  if (a.hasAttribute('data-book')) { openVdp('MZ-24231', true); return; }
  go(a.getAttribute('href'));
});

/* ================= main loop ================= */
function loop(now) {
  if (lenis) lenis.raf(now);
  p += (pT - p) * (reduce ? 1 : 0.16);
  if (Math.abs(pT - p) < 0.00005) p = pT;
  const r = hero.getBoundingClientRect();
  if (r.bottom > 0) heroFrame(now);
  hzFrame(); navFrame();
  requestAnimationFrame(loop);
}
readScroll(); requestAnimationFrame(loop);
MZ.hero = { set(v) { pT = p = v; }, to(v) { pT = v; }, replay() { introT0 = performance.now(); if (window.gsap) { gsap.set(['.hc .lab', '.hc .lede', '.hc .cta'], { opacity: 0 }); gsap.set('.hc h1 .split>span', { yPercent: 110 }); gsap.fromTo('.hc h1 .split>span', { yPercent: 110 }, { yPercent: 0, duration: 1.4, ease: 'expo.out', stagger: 0.1, delay: 0.9 }); gsap.fromTo(['.hc .lab', '.hc .lede', '.hc .cta'], { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 1.2, ease: 'power3.out', stagger: 0.08, delay: 1.2, clearProps: 'transform' }); } } };

/* ================= showroom hours ================= */
const HOURS = { 0: [11, 17], 1: [9, 20], 2: [9, 20], 3: [9, 20], 4: [9, 20], 5: [9, 20], 6: [10, 19] };
const h12 = h => `${((h + 11) % 12) + 1} ${h < 12 ? 'AM' : 'PM'}`;
(function status() {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date()).map(x => [x.type, x.value]));
  const dow = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(parts.weekday);
  const hr = (+parts.hour % 24) + (+parts.minute) / 60, [o, c] = HOURS[dow];
  let hero, visit, open = false;
  if (hr >= o && hr < c) { open = true; hero = `Showroom open until ${h12(c)}`; visit = `Open now, until ${h12(c)}`; }
  else if (hr < o) { hero = `Showroom opens at ${h12(o)}`; visit = `Closed, opens ${h12(o)} today`; }
  else { const n = HOURS[(dow + 1) % 7][0]; hero = `Showroom opens tomorrow at ${h12(n)}`; visit = `Closed, opens ${h12(n)} tomorrow`; }
  $('#openNow').textContent = hero; $('#vSt span').textContent = visit; $('#vSt').classList.toggle('closed', !open);
  if (!open) $('#openDot').style.background = 'var(--lamp)';
})();

/* ================= combination lock ================= */
const RINGS = [
  { key: 'budget', label: 'Spend up to', r: 268, w: 56, opts: [75000, 100000, 125000, 150000, 200000, 250000, 300000, 350000], fmt: v => `$${v / 1000}k`, idx: 3 },
  { key: 'body', label: 'Body style', r: 198, w: 50, opts: ['Any', 'SUV', 'Coupe', 'Sedan', 'Convertible'], fmt: v => v, idx: 0 },
  { key: 'seats', label: 'Seats', r: 134, w: 46, opts: [2, 4, 5, 7], fmt: v => (v === 2 ? '2 seats' : `${v}+ seats`), idx: 0 },
];
const NS = 'http://www.w3.org/2000/svg';
const svg = $('#dial');
const mk = (t, a = {}) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); return e; };
svg.appendChild(mk('circle', { cx: 300, cy: 300, r: 298, fill: '#0b0c0e', stroke: 'rgba(255,255,255,.08)' }));
const defs = mk('defs'); defs.innerHTML = '<radialGradient id="hubg" cx="50%" cy="35%" r="70%"><stop offset="0" stop-color="#1c1d21"/><stop offset="1" stop-color="#08090a"/></radialGradient>'; svg.appendChild(defs);
RINGS.forEach(R => {
  const g = mk('g', { class: 'ring', tabindex: '0', role: 'slider', 'aria-label': R.label });
  R.g = g; R.step = 360 / R.opts.length; R.rot = -R.idx * R.step;
  g.appendChild(mk('circle', { class: 'band', cx: 300, cy: 300, r: R.r, 'stroke-width': R.w }));
  g.appendChild(mk('circle', { cx: 300, cy: 300, r: R.r + R.w / 2, fill: 'none', stroke: 'rgba(255,255,255,.07)' }));
  const ticks = R.key === 'budget' ? 120 : R.key === 'body' ? 60 : 48;
  for (let i = 0; i < ticks; i++) {
    const a = (i / ticks) * Math.PI * 2, maj = (i % (ticks / R.opts.length)) === 0;
    const r1 = R.r + R.w / 2 - 2, r2 = r1 - (maj ? 12 : 6);
    g.appendChild(mk('line', { class: 'tick' + (maj ? ' maj' : ''), x1: 300 + r1 * Math.sin(a), y1: 300 - r1 * Math.cos(a), x2: 300 + r2 * Math.sin(a), y2: 300 - r2 * Math.cos(a) }));
  }
  R.texts = R.opts.map((v, i) => {
    const a = i * R.step, rad = a * Math.PI / 180, rr = R.r - 6;
    const t = mk('text', { x: 300 + rr * Math.sin(rad), y: 300 - rr * Math.cos(rad), 'text-anchor': 'middle', 'dominant-baseline': 'middle', transform: `rotate(${a} ${300 + rr * Math.sin(rad)} ${300 - rr * Math.cos(rad)})` });
    t.textContent = R.fmt(v); g.appendChild(t); return t;
  });
  svg.appendChild(g);
});
svg.appendChild(mk('circle', { class: 'hub', cx: 300, cy: 300, r: 100, fill: 'url(#hubg)' }));
const hubN = mk('text', { class: 'dial-out tab', x: 300, y: 296, fill: '#f3f1ec', 'font-size': 52, 'font-weight': 400, 'letter-spacing': '-2' });
const hubL = mk('text', { class: 'dial-out', x: 300, y: 334, fill: '#8b8d93', 'font-size': 14 });
svg.appendChild(hubN); svg.appendChild(hubL);
svg.appendChild(mk('path', { class: 'notch', d: 'M300 6 l-9 -0 l9 14 l9 -14 z' }));
svg.appendChild(mk('line', { x1: 300, y1: 24, x2: 300, y2: 196, stroke: 'rgba(243,241,236,.5)', 'stroke-width': 1, 'stroke-dasharray': '2 5' }));

const ctrl = $('#ctrl');
ctrl.innerHTML = RINGS.map((R, i) => `<div class="r"><span>${R.label}</span><b class="tab" id="cv${i}"></b><div class="step"><button type="button" data-r="${i}" data-d="-1" aria-label="Previous ${R.label}"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M6.5 1.5 3 5l3.5 3.5"/></svg></button><button type="button" data-r="${i}" data-d="1" aria-label="Next ${R.label}"><svg width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.4"><path d="M3.5 1.5 7 5 3.5 8.5"/></svg></button></div></div>`).join('');
ctrl.addEventListener('click', e => { const b = e.target.closest('[data-r]'); if (b) turn(RINGS[+b.dataset.r], +b.dataset.d); });
function setRot(R) { R.g.style.transform = `rotate(${R.rot}deg)`; }
function turn(R, d) { R.idx = (R.idx + d + R.opts.length) % R.opts.length; R.rot -= d * R.step; setRot(R); lockUpdate(true); }
RINGS.forEach(R => {
  setRot(R);
  R.g.addEventListener('keydown', e => { if (e.key === 'ArrowRight' || e.key === 'ArrowUp') { e.preventDefault(); turn(R, 1); } if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') { e.preventDefault(); turn(R, -1); } });
  let sA = 0, sR = 0, drag = false, moved = 0;
  const ang = e => { const b = svg.getBoundingClientRect(); return Math.atan2(e.clientX - (b.left + b.width / 2), -(e.clientY - (b.top + b.height / 2))) * 180 / Math.PI; };
  R.g.addEventListener('pointerdown', e => { drag = true; moved = 0; sA = ang(e); sR = R.rot; R.g.classList.add('drag'); R.g.setPointerCapture(e.pointerId); lenis && lenis.stop(); });
  R.g.addEventListener('pointermove', e => { if (!drag) return; let d = ang(e) - sA; if (d > 180) d -= 360; if (d < -180) d += 360; sA = ang(e); sR += d; moved += Math.abs(d); R.rot = sR; setRot(R);
    const i = ((Math.round(-R.rot / R.step) % R.opts.length) + R.opts.length) % R.opts.length; if (i !== R.idx) { R.idx = i; lockUpdate(false); } });
  const up = () => { if (!drag) return; drag = false; R.g.classList.remove('drag'); lenis && lenis.start(); R.rot = -Math.round(-R.rot / R.step) * R.step; setRot(R); lockUpdate(true); };
  R.g.addEventListener('pointerup', up); R.g.addEventListener('pointercancel', up);
});
let pulled = null;
function lockUpdate(settled) {
  const [max, body, seats] = RINGS.map(R => R.opts[R.idx]);
  RINGS.forEach((R, i) => { R.texts.forEach((t, k) => t.classList.toggle('sel', k === R.idx)); $('#cv' + i).textContent = i === 0 ? usd(R.opts[R.idx]) : R.fmt(R.opts[R.idx]); R.g.setAttribute('aria-valuetext', R.fmt(R.opts[R.idx])); });
  const hits = CARS.filter(c => c.price <= max && (body === 'Any' || c.body === body) && c.seats >= seats).sort((a, b) => b.price - a.price);
  hubN.textContent = hits.length; hubL.textContent = hits.length === 1 ? 'car matches' : 'cars match';
  if (!settled) return;
  const top = hits[0], el = $('#pull');
  if (!top) {
    const near = CARS.filter(c => (body === 'Any' || c.body === body) && c.seats >= seats).sort((a, b) => a.price - b.price)[0];
    el.innerHTML = `<div><p class="who">No match on the floor</p><h3>Nothing under ${usd(max)} with that setup.</h3><p class="m">${near ? `Closest: ${fullName(near)} at ${usd(near.price)}.` : 'Try another body style.'}</p>${near ? `<button class="btn btn-o" type="button" data-open="${near.id}">View the ${shortName(near)}</button>` : ''}</div>`;
    pulled = null; return;
  }
  if (pulled === top.id) return; pulled = top.id;
  el.innerHTML = `<div><p class="who">Best of ${hits.length} ${hits.length === 1 ? 'match' : 'matches'}</p><h3>${fullName(top)}</h3><p class="m tab">${usd(top.price)}, ${num(top.miles)} mi, ${top.hp} hp</p><button class="btn btn-w" type="button" data-open="${top.id}">Pull this car</button></div><div class="ph"><img src="${IMG(top)}" alt="${fullName(top)}" style="${top.photo ? 'aspect-ratio:16/10;object-fit:cover;border-radius:10px' : ''}"></div>`;
  if (window.gsap && !reduce) gsap.fromTo('#pull .ph img', { x: 50, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out' });
}
lockUpdate(true);

/* ================= inventory ================= */
const grid = $('#grid');
const arrivedKey = c => { const [m, d] = c.arrived.split(' '); return (m === 'Nov' ? 11 : 10) * 100 + +d; };
function cardHTML(c, feat) {
  const tags = c.tags.slice(0, 2).map(t => `<span class="tag${t === 'Just in' ? ' new' : ''}">${t}</span>`).join('');
  return `<a class="card${feat ? ' feat' : ''}" href="#inventory" data-id="${c.id}" aria-label="${fullName(c)}, ${usd(c.price)}">
    <div class="ph"><div class="tags">${tags}</div><img src="${IMG(c)}" alt="${fullName(c)} in ${c.ext}" loading="lazy" decoding="async"></div>
    <div class="bd"><span class="yr">${c.year}, ${c.ext}</span><h3>${c.make} ${c.model}${c.trim ? ' ' + c.trim : ''}</h3>
    <div class="sp tab"><span>${num(c.miles)} mi</span><span>${c.hp} hp</span><span>${c.drive}</span><span>Arrived ${c.arrived}</span></div>
    <div class="ft"><span class="price tab">${usd(c.price)}</span><span class="mo">Est. <b class="tab">${usd(estMonthly(c.price))}</b>/mo</span></div></div></a>`;
}
function renderGrid() {
  const body = $('input[name=ib]:checked').value, sort = $('#sort').value;
  const s = { new: (a, b) => arrivedKey(b) - arrivedKey(a), low: (a, b) => a.price - b.price, high: (a, b) => b.price - a.price, miles: (a, b) => a.miles - b.miles, hp: (a, b) => b.hp - a.hp }[sort];
  const list = CARS.filter(c => body === 'All' || c.body === body).sort(s);
  let cells = 0;
  const html = list.map(c => { const f = !!c.photo && innerWidth > 640; cells += f ? 2 : 1; return cardHTML(c, f); }).join('');
  const cols = innerWidth > 1100 ? 3 : innerWidth > 640 ? 2 : 1;
  const fill = (cols - (cells % cols)) % cols;
  const filler = fill ? `<div class="card" style="grid-column:span ${fill};cursor:default;justify-content:center;padding:clamp(24px,3vw,40px);min-height:260px"><p class="lab" style="margin:0 0 14px">Not on the floor?</p><h3 style="font-size:28px;font-weight:400;max-width:16ch">Tell us the car. We&rsquo;ll find it in about 10 days.</h3><div style="margin-top:22px"><a class="btn btn-o" href="#visit">Talk to a specialist</a></div></div>` : '';
  grid.innerHTML = list.length ? html + filler : `<div class="empty">Nothing in that body style right now. New cars arrive every week.</div>`;
  $('#invCount').textContent = `${list.length} ${list.length === 1 ? 'car' : 'cars'}`;
  if (window.gsap && !reduce) gsap.fromTo('#grid .card', { opacity: 0.001 }, { opacity: 1, duration: 0.8, stagger: 0.03, ease: 'power2.out' });
}
$$('input[name=ib]').forEach(i => i.addEventListener('change', renderGrid));
$('#sort').addEventListener('change', renderGrid);
grid.addEventListener('click', e => { const a = e.target.closest('.card[data-id]'); if (!a) return; e.preventDefault(); openVdp(a.dataset.id); });
renderGrid();

/* ================= compare ================= */
const opts = [...CARS].sort((a, b) => a.make.localeCompare(b.make) || a.price - b.price).map(c => `<option value="${c.id}">${c.year} ${c.make} ${c.model}</option>`).join('');
$('#cmpA').innerHTML = opts; $('#cmpB').innerHTML = opts;
$('#cmpA').value = 'MZ-24098'; $('#cmpB').value = 'MZ-24203';
const MET = [['Price', c => c.price, 'low', usd], ['Horsepower', c => c.hp, 'high', v => `${v} hp`], ['0–60 mph', c => c.zero60, 'low', v => `${v.toFixed(1)} s`], ['Miles', c => c.miles, 'low', num], ['Seats', c => c.seats, 'high', v => v], ['Per month', c => estMonthly(c.price), 'low', usd]];
function renderCmp() {
  const A = byId($('#cmpA').value), B = byId($('#cmpB').value);
  const setImg = (el, c) => { el.src = IMG(c); el.alt = fullName(c); el.style.cssText = c.photo ? 'width:100%;height:100%;object-fit:cover;margin:0' : ''; };
  setImg($('#cmpAImg'), A); setImg($('#cmpBImg'), B);
  $('#cmpRows').innerHTML = MET.map(([k, f, better, fmt]) => {
    const a = f(A), b = f(B), mx = Math.max(a, b) || 1, aw = a !== b && (better === 'high' ? a > b : a < b), bw = a !== b && !aw;
    return `<div class="crow"><div class="cs a${aw ? ' win' : ''}"><span class="v tab">${fmt(a)}</span><span class="b"><i style="width:${(a / mx) * 100}%"></i></span></div><div class="k">${k}</div><div class="cs${bw ? ' win' : ''}"><span class="v tab">${fmt(b)}</span><span class="b"><i style="width:${(b / mx) * 100}%"></i></span></div></div>`;
  }).join('');
  if (A.id === B.id) { $('#verdict').textContent = 'Same car on both sides. Pick a different one.'; return; }
  const sA = shortName(A), sB = shortName(B), out = [];
  if (A.zero60 !== B.zero60) { const [n, d] = A.zero60 < B.zero60 ? [sA, B.zero60 - A.zero60] : [sB, A.zero60 - B.zero60]; out.push(`the ${n} reaches 60 ${d.toFixed(1)} s sooner`); }
  if (A.price !== B.price) { const [n, d] = A.price < B.price ? [sA, B.price - A.price] : [sB, A.price - B.price]; out.push(`the ${n} costs ${usd(d)} less`); }
  const [n, d] = A.miles < B.miles ? [sA, B.miles - A.miles] : [sB, A.miles - B.miles]; out.push(`the ${n} has ${num(d)} fewer miles`);
  let s = out.join(', ').replace(/, ([^,]*)$/, ', and $1'); $('#verdict').textContent = s.charAt(0).toUpperCase() + s.slice(1) + '.';
}
$('#cmpA').addEventListener('change', renderCmp); $('#cmpB').addEventListener('change', renderCmp); renderCmp();

/* ================= finance ================= */
const finCar = $('#finCar');
finCar.innerHTML = [...CARS].sort((a, b) => b.price - a.price).map(c => `<option value="${c.id}">${fullName(c)}, ${usd(c.price)}</option>`).join('');
finCar.value = 'MZ-24231';
const finOdo = new Odo($('#finOdo'), { money: true, invertLast: false });
const money = s => +String(s).replace(/[^\d.]/g, '') || 0;
const fill = r => r.style.setProperty('--fill', ((r.value - r.min) / (r.max - r.min)) * 100 + '%');
function renderFin() {
  const c = byId(finCar.value), dp = +$('#finDown').value / 100, term = +$('input[name=term]:checked').value, apr = +$('input[name=credit]:checked').value, trade = money($('#finTrade').value);
  fill($('#finDown'));
  const down = Math.round(c.price * dp), tax = c.price * TAX, fin = Math.max(0, c.price + tax + DEALER_FEE + TAG_TITLE - down - trade), pm = monthly(fin, apr, term);
  $('#finDownOut').textContent = `${usd(down)} (${Math.round(dp * 100)}%)`;
  finOdo.set(pm); $('#finApr').textContent = `${apr.toFixed(2)}% APR, ${term} months`;
  $('#finDl').innerHTML = `<dt>Vehicle</dt><dd>${usd(c.price)}</dd><dt>Sales tax, 7%</dt><dd>${usd(tax)}</dd><dt>Dealer fee</dt><dd>${usd(DEALER_FEE)}</dd><dt>Tag and title</dt><dd>${usd(TAG_TITLE)}</dd><dt>Down payment</dt><dd>&minus;${usd(down)}</dd>${trade ? `<dt>Trade-in</dt><dd>&minus;${usd(trade)}</dd>` : ''}<hr><dt>Amount financed</dt><dd>${usd(fin)}</dd><dt>Total interest</dt><dd>${usd(pm * term - fin)}</dd>`;
}
['#finDown', '#finCar', '#finTrade'].forEach(s => $(s).addEventListener('input', renderFin));
$$('#finForm input[type=radio]').forEach(i => i.addEventListener('change', renderFin));
$('#finTrade').addEventListener('blur', e => (e.target.value = usd(money(e.target.value))));
$('#finCta').addEventListener('click', () => openVdp(finCar.value, true));
renderFin();

/* ================= trade-in ================= */
const BASE = { 'Aston Martin': 190000, Audi: 70000, Bentley: 240000, BMW: 78000, Cadillac: 88000, Chevrolet: 58000, Ferrari: 300000, Ford: 56000, GMC: 70000, Jeep: 52000, Lamborghini: 270000, 'Land Rover': 100000, Lexus: 66000, McLaren: 260000, 'Mercedes-Benz': 84000, Porsche: 110000, 'Rolls-Royce': 400000, Tesla: 58000, Toyota: 46000, Other: 45000 };
$('#tMake').innerHTML = Object.keys(BASE).map(m => `<option${m === 'Porsche' ? ' selected' : ''}>${m}</option>`).join('');
$('#tYear').innerHTML = Array.from({ length: 17 }, (_, i) => 2026 - i).map(y => `<option${y === 2021 ? ' selected' : ''}>${y}</option>`).join('');
$('#tModel').value = 'Cayenne'; $('#tMiles').value = '24,000';
const tLo = new Odo($('#tLo'), { money: true, invertLast: false }), tHi = new Odo($('#tHi'), { money: true, invertLast: false });
function showTrade(note) {
  const y = +$('#tYear').value, mk = $('#tMake').value, mi = money($('#tMiles').value), cond = +$('#tCond').value, age = Math.max(0, 2026.9 - y);
  let v = BASE[mk] * Math.pow(0.885, age); v *= clamp(1 - ((mi - age * 11500) / 10000) * 0.035, 0.6, 1.12); v *= cond;
  tLo.set(Math.round(v * 0.95 / 100) * 100); tHi.set(Math.round(v * 1.03 / 100) * 100);
  if (note) $('#tWhat').textContent = `For your ${y} ${mk} ${$('#tModel').value.trim()} with ${num(mi)} miles.`;
}
$('#tradeForm').addEventListener('submit', e => {
  e.preventDefault(); const err = $('#tErr');
  if (!$('#tModel').value.trim()) { err.textContent = 'Add the model so we can price the right trim.'; $('#tModel').focus(); return; }
  if (!money($('#tMiles').value)) { err.textContent = 'Add the mileage from your odometer.'; $('#tMiles').focus(); return; }
  err.textContent = ''; showTrade(true);
  $('#tSent').innerHTML = `<div class="ok"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="8.5"/><path d="M6 10.3l2.6 2.5L14 7.6"/></svg><span>Range updated. Bring the car with its title or loan statement; the appraisal takes about 20 minutes.</span></div>`;
});
showTrade(false);

/* ================= vehicle drawer ================= */
const vdp = $('#vdp'), scrim = $('#scrim');
let lastFocus = null;
const seeded = (id, k) => { let h = 0; for (const ch of id + k) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return h; };
function openVdp(id, toBook) {
  const c = byId(id); if (!c) return;
  lastFocus = document.activeElement;
  $('#vdpStock').textContent = `Stock ${c.id}  VIN ${c.vin}`;
  const im = $('#vdpImg'); im.src = IMG(c); im.alt = `${fullName(c)} in ${c.ext}`; im.className = c.photo ? 'full' : '';
  const tread = 6 + (seeded(c.id, 't') % 4), brake = 70 + (seeded(c.id, 'b') % 26), paint = (3.9 + (seeded(c.id, 'p') % 8) / 10).toFixed(1);
  const days = []; for (let i = 1; i <= 7; i++) { const d = new Date(); d.setDate(d.getDate() + i); days.push(d); }
  $('#vdpBody').innerHTML = `
    <div><h2 id="vdpTitle">${fullName(c)}</h2><p class="sub">${c.ext} over ${c.int}. ${c.owners === 1 ? 'One owner' : c.owners + ' owners'}, arrived ${c.arrived}.</p></div>
    <div class="vprice"><strong class="tab">${usd(c.price)}</strong><span>Est. <b class="tab">${usd(estMonthly(c.price))}</b>/mo, 20% down, 72 mo</span></div>
    <dl class="specs"><div><dt>Miles</dt><dd class="tab">${num(c.miles)}</dd></div><div><dt>Engine</dt><dd>${c.engine}</dd></div><div><dt>Power</dt><dd class="tab">${c.hp} hp</dd></div><div><dt>0&ndash;60 mph</dt><dd class="tab">${c.zero60.toFixed(1)} s</dd></div><div><dt>Drive</dt><dd>${c.drive}</dd></div><div><dt>Transmission</dt><dd>${c.trans}</dd></div><div><dt>Exterior</dt><dd>${c.ext}</dd></div><div><dt>Interior</dt><dd>${c.int}</dd></div><div><dt>MPG city / hwy</dt><dd class="tab">${c.mpg}</dd></div></dl>
    <div><p class="lab" style="margin:0 0 12px">From our 187-point inspection</p><div class="insp tab"><div><b>187/187</b><span>Points passed</span></div><div><b>${tread}/32&Prime;</b><span>Lowest tread</span></div><div><b>${brake}%</b><span>Brake life</span></div><div><b>${paint} mils</b><span>Paint, average</span></div></div></div>
    <div><p class="lab" style="margin:0 0 6px">Highlights</p><ul class="feat">${c.features.map(f => `<li>${f}</li>`).join('')}</ul></div>
    <form class="book" id="book" novalidate>
      <h3>See it in person</h3>
      <div class="tog" role="group" aria-label="Request type"><button type="button" aria-pressed="true" data-kind="drive">Test drive</button><button type="button" aria-pressed="false" data-kind="hold">Hold for 72 hours</button></div>
      <p class="fine" id="kNote" style="margin:0;color:var(--mute)">Bring your license. Drives leave from the showroom and take about 30 minutes.</p>
      <div class="days">${days.map((d, i) => `<button type="button" aria-pressed="${i === 0}" data-d="${d.toISOString().slice(0, 10)}"><small>${d.toLocaleDateString('en-US', { weekday: 'short' })}</small><b class="tab">${d.getDate()}</b><small>${d.toLocaleDateString('en-US', { month: 'short' })}</small></button>`).join('')}</div>
      <div class="times" id="times"></div>
      <div class="two"><label>Name<input class="in" id="bName" autocomplete="name" placeholder="Full name"></label><label>Mobile<input class="in" id="bPhone" autocomplete="tel" inputmode="tel" placeholder="(305) 555-0100"></label></div>
      <span class="err" id="bErr"></span>
      <button class="btn btn-w" type="submit" id="bGo">Request a test drive</button>
      <div id="bDone"></div>
    </form>`;
  const book = $('#book'); let kind = 'drive', day = days[0], time = null;
  const times = () => { const [o, cl] = HOURS[day.getDay()]; const sl = []; for (let h = o; h < cl - 0.5; h += 1.5) sl.push(h); const taken = seeded(c.id, day.toDateString()) % sl.length;
    $('#times', book).innerHTML = sl.map((h, i) => { const hh = Math.floor(h), lab = `${((hh + 11) % 12) + 1}:${h % 1 ? '30' : '00'} ${hh < 12 ? 'AM' : 'PM'}`; return `<button type="button" aria-pressed="${lab === time}" ${i === taken ? `disabled aria-label="${lab}, booked"` : ''} data-t="${lab}">${lab}</button>`; }).join(''); };
  times();
  book.addEventListener('click', e => {
    const k = e.target.closest('[data-kind]'); if (k) { kind = k.dataset.kind; $$('[data-kind]', book).forEach(b => b.setAttribute('aria-pressed', String(b === k)));
      $('#kNote', book).textContent = kind === 'drive' ? 'Bring your license. Drives leave from the showroom and take about 30 minutes.' : 'A refundable $500 deposit holds the car for 72 hours. We take it at the showroom or by phone, never in this form.';
      $('#bGo', book).textContent = kind === 'drive' ? 'Request a test drive' : 'Request a 72-hour hold'; }
    const d = e.target.closest('.days button'); if (d) { day = new Date(d.dataset.d + 'T12:00'); time = null; $$('.days button', book).forEach(b => b.setAttribute('aria-pressed', String(b === d))); times(); }
    const t = e.target.closest('#times button'); if (t && !t.disabled) { time = t.dataset.t; $$('#times button', book).forEach(b => b.setAttribute('aria-pressed', String(b === t))); }
  });
  book.addEventListener('submit', e => {
    e.preventDefault(); const err = $('#bErr', book), name = $('#bName', book).value.trim(), ph = $('#bPhone', book).value.replace(/\D/g, '');
    if (!time) { err.textContent = 'Pick a time that works for you.'; return; }
    if (name.length < 2) { err.textContent = 'Add your name so we know who to expect.'; $('#bName', book).focus(); return; }
    if (ph.length < 10) { err.textContent = 'Add a 10-digit mobile number for the confirmation text.'; $('#bPhone', book).focus(); return; }
    err.textContent = '';
    $('#bDone', book).innerHTML = `<div class="ok"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="10" cy="10" r="8.5"/><path d="M6 10.3l2.6 2.5L14 7.6"/></svg><span>${kind === 'drive' ? 'Test drive' : 'Hold'} requested for ${day.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${time}. A specialist will text ${name.split(' ')[0]} to confirm.</span></div>`;
    $('#bGo', book).textContent = 'Requested';
  });
  vdp.classList.add('open'); scrim.classList.add('open'); vdp.setAttribute('aria-hidden', 'false'); vdp.scrollTop = 0;
  lenis && lenis.stop(); document.documentElement.style.overflow = 'hidden';
  setTimeout(() => { if (toBook) $('#book').scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' }); $('#vdpClose').focus({ preventScroll: true }); }, 400);
  if (finCar.value !== id) { finCar.value = id; renderFin(); }
}
function closeVdp() { vdp.classList.remove('open'); scrim.classList.remove('open'); vdp.setAttribute('aria-hidden', 'true'); document.documentElement.style.overflow = ''; lenis && lenis.start(); lastFocus && lastFocus.focus && lastFocus.focus({ preventScroll: true }); }
MZ.openVdp = openVdp;
$('#vdpClose').addEventListener('click', closeVdp); scrim.addEventListener('click', closeVdp);
addEventListener('keydown', e => { if (e.key === 'Escape' && vdp.classList.contains('open')) closeVdp(); });
document.addEventListener('click', e => { const o = e.target.closest('[data-open]'); if (o) { e.preventDefault(); openVdp(o.dataset.open, o.hasAttribute('data-drive') || /drive|Reserve/i.test(o.textContent)); } });

/* ================= misc ================= */
$$('[data-copy]').forEach(b => b.addEventListener('click', () => { const sel = () => { const r = document.createRange(); r.selectNodeContents(b.previousElementSibling); const s = getSelection(); s.removeAllRanges(); s.addRange(r); };
  try { navigator.clipboard.writeText(b.dataset.copy).then(() => { b.textContent = 'Copied'; setTimeout(() => (b.textContent = 'Copy'), 1600); }, sel); } catch { sel(); } }));
$('#creditList').innerHTML = CREDITS.map(([w, a, l]) => `<li>${w}: ${a}, ${l}${l.startsWith('CC') ? ', via Wikimedia Commons' : ''}</li>`).join('');
$('#creditsBtn').addEventListener('click', () => $('#credits').showModal());
$('#creditsClose').addEventListener('click', () => $('#credits').close());
