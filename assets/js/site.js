/* Aerovise v6 — small, dependency-free */
(() => {
  const CONFIG = {
    email: 'aerovise9@gmail.com',
    whatsapp: '8801978897347',
    waText: 'Hi Aerovise, I would like to talk about a website for my business.'
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];

  // Contact links
  const wa = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(CONFIG.waText);
  $$('[data-wa]').forEach((a) => { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-email]').forEach((a) => (a.href = 'mailto:' + CONFIG.email));
  $$('[data-year]').forEach((e) => (e.textContent = new Date().getFullYear()));

  // Header + floating WhatsApp
  const hd = $('#hd'), waf = $('#wa-float'), hero = $('.hero');
  const onScroll = () => {
    const y = window.scrollY;
    hd.classList.toggle('scrolled', y > 8);
    if (waf && hero) waf.classList.toggle('show', y > hero.offsetHeight * 0.75);
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // Mobile menu
  const btn = $('.menu-btn'), menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  btn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); btn.focus(); } });
  window.addEventListener('resize', () => { if (window.innerWidth > 1060 && menu.classList.contains('open')) setMenu(false); });

  // Current section in nav
  const links = $$('.nav a');
  if ('IntersectionObserver' in window) {
    const map = new Map(links.map((a) => [a.getAttribute('href').slice(1), a]));
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        const a = map.get(en.target.id);
        if (a && en.isIntersecting) { links.forEach((l) => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) io.observe(s); });
  }

  // Work filter
  const works = $$('.work');
  const count = (k) => works.filter((w) => k === 'all' || w.dataset.kind === k).length;
  $$('[data-count]').forEach((s) => (s.textContent = count(s.dataset.count)));
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.filter;
    $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    works.forEach((w) => (w.hidden = !(k === 'all' || w.dataset.kind === k)));
  }));

  // Project brief -> email
  const form = $('#brief');
  if (form) form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = $('#f-name'), email = $('#f-email');
    let ok = true;
    const set = (el, err, msg) => { $(err).textContent = msg; if (msg) { el.setAttribute('aria-invalid', 'true'); ok = false; } else el.removeAttribute('aria-invalid'); };
    set(name, '#e-name', name.value.trim() ? '' : 'Enter your name.');
    set(email, '#e-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.value.trim()) ? '' : 'Enter an email address we can reply to.');
    if (!ok) { (name.value.trim() ? email : name).focus(); return; }
    const v = (id) => $(id).value.trim();
    const subject = 'Project brief from ' + v('#f-name');
    const body = [
      'Name: ' + v('#f-name'),
      'Email: ' + v('#f-email'),
      'I need: ' + v('#f-type'),
      'Budget: ' + v('#f-budget'),
      'Current website: ' + (v('#f-site') || 'none'),
      '',
      v('#f-msg') || '(no details yet)'
    ].join('\n');
    window.location.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    $('#brief-status').textContent = 'Your email app should open with the brief filled in. If it doesn’t, email ' + CONFIG.email + '.';
  });

  // Studio time
  const t = $('#local-time');
  if (t) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hour12: true });
    const tick = () => (t.textContent = fmt.format(new Date()).toUpperCase() + ' (GMT+6)');
    tick(); setInterval(tick, 30000);
  }
})();
