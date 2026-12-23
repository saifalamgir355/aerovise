/* Aerovise v7 — dependency-free interactions */
(() => {
  'use strict';
  const CONFIG = {
    email: 'aerovise9@gmail.com',
    whatsapp: '8801978897347',
    waText: 'Hi Aerovise, I would like to talk about a website for my business.',
    formEndpoint: 'https://api.web3forms.com/submit',
    formKey: 'b295c548-bc36-4d89-b81b-8d1656991019' // Web3Forms public access key (safe in client code)
  };
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const root = document.documentElement;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

  /* ---------- Contact links, year ---------- */
  const wa = 'https://wa.me/' + CONFIG.whatsapp + '?text=' + encodeURIComponent(CONFIG.waText);
  $$('[data-wa]').forEach((a) => { a.href = wa; a.target = '_blank'; a.rel = 'noopener'; });
  $$('[data-email]').forEach((a) => (a.href = 'mailto:' + CONFIG.email));
  $$('[data-year]').forEach((e) => (e.textContent = new Date().getFullYear()));

  /* ---------- Theme ---------- */
  const themeBtn = $('#theme');
  const setLabel = () => themeBtn && themeBtn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  setLabel();
  const applyTheme = (t) => {
    root.dataset.theme = t;
    try { localStorage.setItem('av-theme', t); } catch (e) {}
    setLabel();
    document.dispatchEvent(new CustomEvent('themechange'));
  };
  if (themeBtn) themeBtn.addEventListener('click', (e) => {
    const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
    if (!document.startViewTransition || reduce) { applyTheme(next); return; }
    const r = themeBtn.getBoundingClientRect();
    const x = r.left + r.width / 2, y = r.top + r.height / 2;
    const rad = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    const vt = document.startViewTransition(() => applyTheme(next));
    vt.ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${rad}px at ${x}px ${y}px)`] },
        { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', pseudoElement: '::view-transition-new(root)' });
    }).catch(() => {});
  });
  window.matchMedia('(prefers-color-scheme: dark)').addEventListener?.('change', (e) => {
    let saved = null; try { saved = localStorage.getItem('av-theme'); } catch (_) {}
    if (!saved) { root.dataset.theme = e.matches ? 'dark' : 'light'; setLabel(); document.dispatchEvent(new CustomEvent('themechange')); }
  });

  /* ---------- Header, progress, floating WhatsApp ---------- */
  const hd = $('#hd'), bar = $('#progress'), waf = $('#wa-float'), hero = $('.hero');
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY, max = document.documentElement.scrollHeight - innerHeight;
    hd.classList.toggle('scrolled', y > 8);
    if (bar) bar.style.transform = `scaleX(${max > 0 ? y / max : 0})`;
    if (waf && hero) waf.classList.toggle('show', y > hero.offsetHeight * 0.7);
    steps();
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });

  /* ---------- Mobile menu ---------- */
  const mbtn = $('.menu-btn'), menu = $('#menu');
  const setMenu = (open) => {
    menu.classList.toggle('open', open);
    mbtn.setAttribute('aria-expanded', String(open));
    mbtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    document.body.style.overflow = open ? 'hidden' : '';
  };
  mbtn.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach((a) => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && menu.classList.contains('open')) { setMenu(false); mbtn.focus(); } });
  addEventListener('resize', () => { if (innerWidth > 1100 && menu.classList.contains('open')) setMenu(false); });

  /* ---------- Current section in nav ---------- */
  const navLinks = $$('.nav a');
  if ('IntersectionObserver' in window) {
    const map = new Map(navLinks.map((a) => [a.getAttribute('href').slice(1), a]));
    const navIO = new IntersectionObserver((ents) => ents.forEach((en) => {
      const a = map.get(en.target.id);
      if (a && en.isIntersecting) { navLinks.forEach((l) => l.removeAttribute('aria-current')); a.setAttribute('aria-current', 'true'); }
    }), { rootMargin: '-45% 0px -50% 0px' });
    map.forEach((_, id) => { const s = document.getElementById(id); if (s) navIO.observe(s); });
  }

  /* ---------- Scramble on nav hover ---------- */
  const glyphs = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/<>#*';
  if (!reduce) $$('[data-scramble]').forEach((el) => {
    const text = el.textContent; let raf = 0;
    el.addEventListener('mouseenter', () => {
      cancelAnimationFrame(raf); let f = 0;
      const run = () => {
        f++;
        el.textContent = text.split('').map((c, i) => (i < f / 2 ? c : glyphs[(Math.random() * glyphs.length) | 0])).join('');
        if (f / 2 < text.length) raf = requestAnimationFrame(run); else el.textContent = text;
      };
      run();
    });
  });

  /* ---------- Split headings + reveals ---------- */
  const split = (el) => {
    let n = 0;
    const walk = (node, grad) => {
      [...node.childNodes].forEach((ch) => {
        if (ch.nodeType === 3) {
          const parts = ch.textContent.split(/(\s+)/);
          const frag = document.createDocumentFragment();
          parts.forEach((p) => {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(document.createTextNode(p)); return; }
            const o = document.createElement('span'); o.className = 'sw';
            const i = document.createElement('span'); i.textContent = p; if (grad) i.className = 'grad';
            i.style.transitionDelay = (n++ * 55) + 'ms';
            o.appendChild(i); frag.appendChild(o);
          });
          ch.replaceWith(frag);
        } else if (ch.nodeType === 1 && ch.hasAttribute('data-rot')) {
          const o = document.createElement('span'); o.className = 'sw';
          const i = document.createElement('span'); i.style.transitionDelay = (n++ * 55) + 'ms';
          ch.replaceWith(o); i.appendChild(ch); o.appendChild(i);
        } else if (ch.nodeType === 1) {
          const g = grad || ch.classList.contains('grad');
          if (ch.classList.contains('grad')) ch.classList.remove('grad');
          walk(ch, g);
        }
      });
    };
    walk(el, false);
  };
  const revealEls = $$('.reveal');
  $$('[data-split]').forEach((el) => { if (!reduce) split(el); });
  revealEls.forEach((el) => { if (el.dataset.delay) el.style.transitionDelay = el.dataset.delay + 'ms'; });
  if ('IntersectionObserver' in window && !reduce) {
    const rio = new IntersectionObserver((ents) => ents.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.add('in'); rio.unobserve(en.target); }
    }), { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    [...$$('[data-split]'), ...revealEls].forEach((el) => rio.observe(el));
  } else {
    [...$$('[data-split]'), ...revealEls].forEach((el) => el.classList.add('in'));
  }

  /* ---------- Rotating word in the hero ---------- */
  const rot = $('[data-rot]');
  if (rot && !reduce) {
    const words = rot.dataset.rot.split(',');
    let idx = 0, cur = $('.rot-w', rot);
    const start = () => {
      rot.style.width = cur.getBoundingClientRect().width + 'px';
      rot.style.height = rot.getBoundingClientRect().height + 'px';
      rot.classList.add('live');
      setInterval(() => {
        if (document.hidden) return;
        idx = (idx + 1) % words.length;
        const nx = document.createElement('span');
        nx.className = 'rot-w grad enter'; nx.textContent = words[idx];
        rot.appendChild(nx);
        rot.style.width = nx.getBoundingClientRect().width + 'px';
        nx.getBoundingClientRect();
        cur.classList.add('leave'); nx.classList.remove('enter');
        const old = cur; cur = nx;
        setTimeout(() => old.remove(), 800);
      }, 2300);
    };
    (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(start, 1400));
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduce) $$('[data-magnet]').forEach((b) => {
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      b.style.transform = `translate(${dx * 0.22}px, ${dy * 0.35}px)`;
    });
    b.addEventListener('pointerleave', () => { b.style.transform = ''; });
  });

  /* ---------- Cursor ring ---------- */
  const cur = $('#cursor');
  if (cur && fine && !reduce) {
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy, live = false;
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY;
      if (!live) { live = true; cx = tx; cy = ty; cur.classList.add('on'); loop(); }
      const t = e.target.closest && e.target.closest('a, button, .tilt, summary, label, .stage');
      cur.classList.toggle('big', !!t);
    }, { passive: true });
    document.addEventListener('pointerleave', () => cur.classList.remove('on'));
    document.addEventListener('pointerenter', () => cur.classList.add('on'));
    const loop = () => {
      cx += (tx - cx) * 0.2; cy += (ty - cy) * 0.2;
      cur.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
      requestAnimationFrame(loop);
    };
  }

  /* ---------- Tilt cards ---------- */
  if (fine && !reduce) $$('.tilt').forEach((t) => {
    const inner = $('.tilt-in', t);
    t.addEventListener('pointermove', (e) => {
      const r = t.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
      t.classList.add('active');
      inner.style.setProperty('--ry', ((px - 0.5) * 9).toFixed(2) + 'deg');
      inner.style.setProperty('--rx', ((0.5 - py) * 7).toFixed(2) + 'deg');
      inner.style.setProperty('--gx', (px * 100).toFixed(1) + '%');
      inner.style.setProperty('--gy', (py * 100).toFixed(1) + '%');
    });
    t.addEventListener('pointerleave', () => {
      t.classList.remove('active');
      inner.style.setProperty('--rx', '0deg'); inner.style.setProperty('--ry', '0deg');
    });
  });

  /* ---------- Spotlight cards ---------- */
  if (fine) $$('.spot').forEach((c) => c.addEventListener('pointermove', (e) => {
    const r = c.getBoundingClientRect();
    c.style.setProperty('--mx', e.clientX - r.left + 'px');
    c.style.setProperty('--my', e.clientY - r.top + 'px');
  }));

  /* ---------- Footer wordmark light ---------- */
  const big = $('#ft-big');
  if (big && fine) big.addEventListener('pointermove', (e) => {
    const r = big.getBoundingClientRect();
    big.style.setProperty('--fx', ((e.clientX - r.left) / r.width * 100).toFixed(1) + '%');
    big.style.setProperty('--fy', ((e.clientY - r.top) / r.height * 100).toFixed(1) + '%');
  });

  /* ---------- Work filter with FLIP ---------- */
  const works = $$('.work');
  const count = (k) => works.filter((w) => k === 'all' || w.dataset.kind === k).length;
  $$('[data-count]').forEach((s) => (s.textContent = count(s.dataset.count)));
  $$('[data-filter]').forEach((b) => b.addEventListener('click', () => {
    const k = b.dataset.filter;
    $$('[data-filter]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    const before = new Map(works.filter((w) => !w.hidden).map((w) => [w, w.getBoundingClientRect()]));
    works.forEach((w) => (w.hidden = !(k === 'all' || w.dataset.kind === k)));
    if (reduce) return;
    works.filter((w) => !w.hidden).forEach((w, i) => {
      const a = before.get(w), b2 = w.getBoundingClientRect();
      if (a) {
        const dx = a.left - b2.left, dy = a.top - b2.top;
        if (dx || dy) w.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 650, easing: 'cubic-bezier(.16,1,.3,1)' });
      } else {
        w.animate([{ opacity: 0, transform: 'translateY(30px) scale(.97)' }, { opacity: 1, transform: 'none' }], { duration: 600, delay: i * 50, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' });
      }
    });
  }));

  /* ---------- Showcase wall: pause offscreen ---------- */
  const wall = $('#wall');
  if (wall && 'IntersectionObserver' in window) new IntersectionObserver((ents) => ents.forEach((en) => wall.classList.toggle('off', !en.isIntersecting))).observe(wall);

  /* ---------- Process track ---------- */
  const stepsEl = $('#steps'), track = stepsEl && $('.track i', stepsEl), stepLis = stepsEl ? $$('li', stepsEl) : [];
  function steps() {
    if (!stepsEl) return;
    const r = stepsEl.getBoundingClientRect();
    const p = clamp((innerHeight * 0.85 - r.top) / (innerHeight * 0.55), 0, 1);
    if (track) track.style.setProperty('--p', p.toFixed(3));
    stepLis.forEach((li, i) => li.classList.toggle('lit', reduce || p >= i / stepLis.length + 0.02 || (innerWidth <= 1100 && li.getBoundingClientRect().top < innerHeight * 0.8)));
  }
  onScroll();

  /* ---------- Video reels ---------- */
  const vbtns = $$('.vphone');
  if (vbtns.length) {
    const cards = vbtns.map((btn) => ({ btn, v: $('video', btn), use: $('.vtap use', btn), label: $('.vtap span', btn), seen: false }));
    const load = (c) => { if (!c.v.src) c.v.src = c.v.dataset.src; };
    const setSound = (c, on) => {
      c.v.muted = !on;
      c.btn.setAttribute('aria-pressed', String(on));
      c.use.setAttribute('href', on ? '#i-vol' : '#i-mute');
      c.label.textContent = on ? 'Sound on' : 'Tap for sound';
    };
    const sync = (c) => {
      if (c.seen && (!reduce || !c.v.muted)) { load(c); c.v.play().catch(() => {}); }
      else { c.v.pause(); if (!c.v.muted && !c.seen) setSound(c, false); }
    };
    if ('IntersectionObserver' in window) {
      const io = new IntersectionObserver((ents) => ents.forEach((en) => {
        const c = cards.find((x) => x.v === en.target);
        c.seen = en.intersectionRatio >= 0.6;
        sync(c);
      }), { threshold: [0, 0.6, 1] });
      cards.forEach((c) => io.observe(c.v));
    }
    cards.forEach((c) => c.btn.addEventListener('click', () => {
      load(c);
      if (c.v.muted) {
        cards.forEach((o) => { if (o !== c && !o.v.muted) { setSound(o, false); sync(o); } });
        setSound(c, true);
        c.v.currentTime = 0;
        c.v.play().catch(() => { setSound(c, false); sync(c); });
      } else {
        setSound(c, false);
        sync(c);
      }
    }));
    document.addEventListener('visibilitychange', () => { if (document.hidden) cards.forEach((c) => c.v.pause()); else cards.forEach(sync); });
  }

  /* ---------- Prefill brief from CTAs ---------- */
  $$('[data-need]').forEach((a) => a.addEventListener('click', () => {
    const r = $(`input[name="need"][value="${a.dataset.need}"]`);
    if (r) r.checked = true;
  }));

  /* ---------- Live code lab ---------- */
  const codeEl = $('#code'), pv = $('#pv'), labBars = $$('#lab-steps i');
  if (codeEl && pv) {
    const S = [
      { cls: '', seg: [['c', '/* 1. Start with plain HTML */\n'], ['k', '<div'], ['', ' class='], ['s', '"hero"'], ['k', '>'], ['', '\n  '], ['k', '<h4>'], ['', 'Your brand, online.'], ['k', '</h4>'], ['', '\n'], ['k', '</div>'], ['', '\n\n']] },
      { cls: 's1', seg: [['c', '/* 2. Real type */\n'], ['k', '.hero h4'], ['', ' { '], ['p', 'font'], ['', ': 640 40px/1 '], ['s', '"Mona Sans"'], ['', '; }\n\n']] },
      { cls: 's2', seg: [['c', '/* 3. Brand colour */\n'], ['k', '.hero h4'], ['', ' { '], ['p', 'background'], ['', ': '], ['s', 'linear-gradient(#544cb7, #8179df)'], ['', ';\n  '], ['p', 'background-clip'], ['', ': text; }\n\n']] },
      { cls: 's3', seg: [['c', '/* 4. A card with depth */\n'], ['k', '.hero'], ['', ' { '], ['p', 'border-radius'], ['', ': 22px; '], ['p', 'box-shadow'], ['', ': '], ['s', '0 30px 60px #544cb780'], ['', '; }\n\n']] },
      { cls: 's4', seg: [['c', '/* 5. Into 3D */\n'], ['k', '.hero'], ['', ' { '], ['p', 'transform'], ['', ': '], ['s', 'rotateX(10deg) rotateY(-16deg)'], ['', '; }\n\n']] },
      { cls: 's5', seg: [['c', '/* 6. Make it breathe */\n'], ['k', '@keyframes'], ['', ' float { 50% { '], ['p', 'translate'], ['', ': 0 -12px; } }\n\n']] },
      { cls: 's6', seg: [['c', '/* 7. The button that books */\n'], ['k', '.cta'], ['', ' { '], ['p', 'padding'], ['', ': 12px 20px; '], ['p', 'border-radius'], ['', ': 999px; }']] }
    ];
    const esc = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    let done = '', running = false, timer = 0, visible = false;
    const render = (partial) => { codeEl.innerHTML = done + partial + '<span class="caret"></span>'; codeEl.scrollTop = codeEl.scrollHeight; };
    const wrap = (k, t) => (k ? `<span class="${k}">${esc(t)}</span>` : esc(t));
    const showAll = () => {
      done = S.map((s) => s.seg.map(([k, t]) => wrap(k, t)).join('')).join('');
      render(''); pv.className = 'pv ' + S.map((s) => s.cls).join(' '); labBars.forEach((b) => b.classList.add('done'));
    };
    const play = async () => {
      if (running) return; running = true;
      const sleep = (ms) => new Promise((r) => (timer = setTimeout(r, ms)));
      while (visible) {
        done = ''; pv.className = 'pv'; labBars.forEach((b) => b.classList.remove('done')); render('');
        await sleep(600);
        for (let si = 0; si < S.length && visible; si++) {
          const s = S[si];
          for (const [k, t] of s.seg) {
            let acc = '';
            for (const ch of t) {
              if (!visible) break;
              acc += ch; render(wrap(k, acc));
              await sleep(ch === '\n' ? 90 : 16 + Math.random() * 26);
            }
            done += wrap(k, acc);
          }
          if (s.cls) pv.classList.add(s.cls);
          labBars[si] && labBars[si].classList.add('done');
          await sleep(900);
        }
        await sleep(3800);
      }
      running = false;
    };
    // Keep the code panel short: it shows the newest lines
    codeEl.style.overflow = 'hidden';
    if (reduce) showAll();
    else if ('IntersectionObserver' in window) new IntersectionObserver((ents) => ents.forEach((en) => {
      visible = en.isIntersecting;
      if (visible) play(); else clearTimeout(timer);
    }), { threshold: 0.25 }).observe(codeEl);
    else showAll();
  }

  /* ---------- Brief form -> email (Web3Forms) ---------- */
  const form = $('#brief');
  if (form) {
    const btn = $('#send'), errBox = $('#form-error');
    const field = (id) => $(id);
    const setErr = (el, box, msg) => { $(box).textContent = msg; if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid'); return !msg; };
    const fallback = (msg) => {
      errBox.innerHTML = '';
      errBox.append(msg + ' ');
      const a = document.createElement('a'); a.className = 'link'; a.href = 'mailto:' + CONFIG.email + '?subject=' + encodeURIComponent('Project brief') + '&body=' + encodeURIComponent(summary()); a.textContent = 'Email it instead';
      const w = document.createElement('a'); w.className = 'link'; w.href = wa; w.target = '_blank'; w.rel = 'noopener'; w.textContent = 'send it on WhatsApp';
      errBox.append(a, ' or ', w, '.');
    };
    const data = () => {
      const fd = new FormData(form);
      return {
        name: (fd.get('name') || '').toString().trim(),
        email: (fd.get('email') || '').toString().trim(),
        business: (fd.get('business') || '').toString().trim() || '—',
        phone: (fd.get('phone') || '').toString().trim() || '—',
        need: (fd.get('need') || '').toString(),
        budget: (fd.get('budget') || '').toString(),
        timeline: (fd.get('timeline') || '').toString(),
        website: (fd.get('website') || '').toString().trim() || '—',
        message: (fd.get('message') || '').toString().trim(),
        _honey: (fd.get('_honey') || '').toString()
      };
    };
    const summary = () => { const d = data(); return `Name: ${d.name}\nEmail: ${d.email}\nBusiness: ${d.business}\nPhone: ${d.phone}\nNeed: ${d.need}\nBudget: ${d.budget}\nTimeline: ${d.timeline}\nWebsite: ${d.website}\n\n${d.message}`; };
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      errBox.textContent = '';
      const n = field('#f-name'), m = field('#f-email'), msg = field('#f-msg');
      const ok = [
        setErr(n, '#e-name', n.value.trim() ? '' : 'Enter your name.'),
        setErr(m, '#e-email', /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m.value.trim()) ? '' : 'Enter an email address we can reply to.'),
        setErr(msg, '#e-msg', msg.value.trim().length >= 10 ? '' : 'Tell us a little about the project (a sentence is enough).')
      ];
      if (ok.includes(false)) { [n, m, msg][ok.indexOf(false)].focus(); return; }
      const d = data();
      if (d._honey) return; // bot
      btn.classList.add('busy'); $('.lbl', btn).textContent = 'Sending…';
      try {
        const ctrl = new AbortController(); const to = setTimeout(() => ctrl.abort(), 20000);
        const res = await fetch(CONFIG.formEndpoint, {
          method: 'POST', signal: ctrl.signal,
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({
            access_key: CONFIG.formKey,
            subject: `New project brief: ${d.name}${d.business !== '—' ? ' (' + d.business + ')' : ''}`,
            from_name: 'Aerovise website',
            replyto: d.email,
            name: d.name, email: d.email, business: d.business, 'whatsapp / phone': d.phone,
            need: d.need, budget: d.budget, timeline: d.timeline, 'current website': d.website, message: d.message,
            'sent from': location.href,
            botcheck: ''
          })
        });
        clearTimeout(to);
        const j = await res.json().catch(() => ({}));
        const success = res.ok && (j.success === true || j.success === 'true');
        if (!success) throw new Error(j.message || 'Send failed');
        $('#sent-msg').textContent = `Thanks, ${d.name.split(' ')[0]}. It’s in our inbox, and we’ll reply to ${d.email} within 24 hours.`;
        form.classList.add('done');
        $('#again').focus();
      } catch (err) {
        fallback('The brief didn’t send.');
      } finally {
        btn.classList.remove('busy'); $('.lbl', btn).textContent = 'Send brief';
      }
    });
    $('#again').addEventListener('click', () => { form.reset(); form.classList.remove('done'); field('#f-name').focus(); });
  }

  /* ---------- Studio time ---------- */
  const lt = $('#local-time');
  if (lt) {
    const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dhaka', hour: '2-digit', minute: '2-digit', hour12: true });
    const tick = () => (lt.textContent = fmt.format(new Date()).toUpperCase() + ' (GMT+6)');
    tick(); setInterval(tick, 30000);
  }

  /* ---------- Hero: 3D particle logo ---------- */
  const stage = $('#stage'), cv = $('#orb');
  if (stage && cv && cv.getContext) {
    const ctx = cv.getContext('2d');
    const tagEls = $$('#tags span');
    const small = innerWidth < 760;
    const N = small ? 1700 : 2400;
    const TOP = [[122, 0], [0, 217], [122, 180], [244, 217]];
    const BOT = [[0, 217], [122, 180], [244, 217], [122, 430]];
    const inPoly = (x, y, p) => { let c = false; for (let i = 0, j = p.length - 1; i < p.length; j = i++) { const [xi, yi] = p[i], [xj, yj] = p[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
    const pts = [];
    const rnd = (a, b) => a + Math.random() * (b - a);
    const edge = (poly, g, count) => {
      for (let k = 0; k < count; k++) {
        const i = (Math.random() * poly.length) | 0, a = poly[i], b = poly[(i + 1) % poly.length], t = Math.random();
        const z = Math.random() < 0.5 ? -26 : 26;
        pts.push({ g, tx: a[0] + (b[0] - a[0]) * t - 122, ty: a[1] + (b[1] - a[1]) * t - 215, tz: z, edge: 1 });
      }
    };
    edge(TOP, 0, N * 0.14); edge(BOT, 1, N * 0.14);
    while (pts.length < N) {
      const x = rnd(0, 244), y = rnd(0, 430);
      const g = inPoly(x, y, TOP) ? 0 : inPoly(x, y, BOT) ? 1 : -1;
      if (g < 0) continue;
      pts.push({ g, tx: x - 122, ty: y - 215, tz: rnd(-26, 26), edge: 0 });
    }
    const RING = small ? 120 : 220;
    for (let i = 0; i < RING; i++) {
      const a = (i / RING) * Math.PI * 2;
      pts.push({ g: 2, ring: 1, ang: a, tx: 0, ty: 0, tz: 0, edge: 0 });
    }
    pts.forEach((p) => {
      const th = Math.random() * Math.PI * 2, ph = Math.acos(rnd(-1, 1)), r = rnd(250, 520);
      p.x = r * Math.sin(ph) * Math.cos(th); p.y = r * Math.sin(ph) * Math.sin(th); p.z = r * Math.cos(ph);
      p.ox = 0; p.oy = 0; p.d = Math.random() * 0.6;
    });

    let W = 0, H = 0, DPR = 1, scale = 1;
    const size = () => {
      const r = stage.getBoundingClientRect();
      DPR = Math.min(devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      cv.width = Math.round(W * DPR); cv.height = Math.round(H * DPR);
      scale = Math.min(W, H) / 430 * (small ? 0.9 : 0.8);
      draw(performance.now(), true);
    };

    let colors;
    const readColors = () => {
      const dark = root.dataset.theme === 'dark';
      colors = dark
        ? { a: [129, 121, 223], b: [190, 184, 250], c: [143, 211, 255], blend: 'lighter', alpha: 0.85 }
        : { a: [84, 76, 183], b: [129, 121, 223], c: [70, 140, 225], blend: 'source-over', alpha: 0.95 };
    };
    readColors();
    document.addEventListener('themechange', () => { readColors(); draw(performance.now(), true); });

    let rotY = -0.5, rotX = 0.12, vel = 0.0035, tRotX = 0.12;
    let mx = -9999, my = -9999, dragging = false, lastX = 0, moved = 0, born = performance.now();
    const scatter = () => {
      pts.forEach((p) => { if (p.ring) return; const a = Math.random() * Math.PI * 2, r = rnd(120, 340); p.x += Math.cos(a) * r; p.y += Math.sin(a) * r; p.z += rnd(-200, 200); });
    };
    stage.addEventListener('pointerdown', (e) => { dragging = true; moved = 0; lastX = e.clientX; stage.classList.add('drag'); if (e.pointerType === 'mouse') stage.setPointerCapture(e.pointerId); });
    stage.addEventListener('pointermove', (e) => {
      const r = stage.getBoundingClientRect();
      if (e.pointerType === 'mouse') {
        mx = e.clientX - r.left; my = e.clientY - r.top;
        tRotX = 0.12 + ((my / r.height) - 0.5) * 0.5;
      }
      if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); rotY += dx * 0.008; vel = dx * 0.0012; }
    });
    const end = () => { if (dragging && moved < 6) scatter(); dragging = false; stage.classList.remove('drag'); };
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', () => { dragging = false; stage.classList.remove('drag'); });
    stage.addEventListener('pointerleave', () => { mx = my = -9999; tRotX = 0.12; if (dragging) end(); });

    if (small) tagEls.slice(6).forEach((el) => (el.style.display = 'none'));
    const tagUse = small ? tagEls.slice(0, 6) : tagEls;
    const tags = tagUse.map((el, i) => ({ el, a: (i / tagUse.length) * Math.PI * 2, y: (i % 2 ? 1 : -1) * (small ? 36 + (i * 41) % 96 : 40 + (i * 37) % 120), r: small ? 205 + (i % 3) * 14 : 215 + (i % 3) * 26 }));
    const buckets = Array.from({ length: 9 }, () => []);
    let visibleHero = true, raf = 0;

    function draw(now, still) {
      const t = (now - born) / 1000;
      if (!still) {
        rotY += vel; vel += (0.0035 - vel) * 0.02;
        rotX += (tRotX - rotX) * 0.06;
      }
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cx = Math.cos(rotX), sx = Math.sin(rotX);
      const f = 780, ox = W / 2, oy = H / 2 + (small ? 0 : 6);
      buckets.forEach((b) => (b.length = 0));
      for (let i = 0; i < pts.length; i++) {
        const p = pts[i];
        let tx = p.tx, ty = p.ty, tz = p.tz;
        if (p.ring) { const a = p.ang + t * 0.35; tx = Math.cos(a) * 200; tz = Math.sin(a) * 200; ty = Math.sin(a * 2 + t) * 6 + 30; }
        const k = t > p.d ? 0.055 : 0;
        p.x += (tx - p.x) * k; p.y += (ty - p.y) * k; p.z += (tz - p.z) * k;
        if (reduce) { p.x = tx; p.y = ty; p.z = tz; }
        // rotate
        let X = p.x * cy - p.z * sy, Z = p.x * sy + p.z * cy, Y = p.y;
        const Y2 = Y * cx - Z * sx; Z = Y * sx + Z * cx; Y = Y2;
        const s = f / (f + Z * scale) * scale;
        let px = ox + X * s, py = oy + Y * s;
        // cursor repel
        const dx = px - mx, dy = py - my, dd = dx * dx + dy * dy;
        let wx = 0, wy = 0;
        if (dd < 8100) { const dist = Math.sqrt(dd) || 1, fo = (1 - dist / 90); wx = dx / dist * fo * fo * 46; wy = dy / dist * fo * fo * 46; }
        p.ox += (wx - p.ox) * 0.18; p.oy += (wy - p.oy) * 0.18;
        px += p.ox; py += p.oy;
        const depth = clamp((Z + 240) / 480, 0, 1); // 0 near, 1 far
        const lvl = Math.min(2, (depth * 3) | 0);
        buckets[p.g * 3 + lvl].push(px, py, (p.edge ? 2.6 : p.ring ? 1.7 : 1.9) * (1.25 - depth * 0.6) * DPR * (small ? 1.1 : 1));
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, cv.width, cv.height);
      ctx.globalCompositeOperation = colors.blend;
      const pal = [colors.a, colors.b, colors.c];
      for (let g = 0; g < 3; g++) for (let l = 0; l < 3; l++) {
        const b = buckets[g * 3 + l]; if (!b.length) continue;
        const c = pal[g];
        ctx.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${(colors.alpha * (1 - l * 0.28)).toFixed(2)})`;
        ctx.beginPath();
        for (let i = 0; i < b.length; i += 3) { const r = b[i + 2]; ctx.rect(b[i] * DPR - r / 2, b[i + 1] * DPR - r / 2, r, r); }
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      // orbiting tags
      for (const tg of tags) {
        const a = tg.a + t * 0.18 + rotY * 0.6;
        let X = Math.cos(a) * tg.r, Z = Math.sin(a) * tg.r, Y = tg.y;
        const Y2 = Y * cx - Z * sx; Z = Y * sx + Z * cx; Y = Y2;
        const s = f / (f + Z * scale) * scale;
        const depth = clamp((Z + 240) / 480, 0, 1);
        tg.el.style.transform = `translate3d(${(ox + X * s).toFixed(1)}px, ${(oy + Y * s).toFixed(1)}px, 0) translate(-50%, -50%) scale(${(1.08 - depth * 0.3).toFixed(3)})`;
        tg.el.style.opacity = ((1 - depth * 0.75) * (small ? 0.9 : 1)).toFixed(2);
        tg.el.style.zIndex = depth < 0.5 ? 2 : 0;
      }
    }
    const loop = (now) => { draw(now, false); raf = visibleHero && !document.hidden ? requestAnimationFrame(loop) : 0; };
    const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(stage); else addEventListener('resize', size);
    size();
    if (reduce) { draw(performance.now() + 9999, true); }
    else {
      if ('IntersectionObserver' in window) new IntersectionObserver((ents) => { visibleHero = ents[0].isIntersecting; if (visibleHero) start(); }).observe(stage);
      document.addEventListener('visibilitychange', () => { if (!document.hidden) start(); });
      start();
    }
  }
})();
