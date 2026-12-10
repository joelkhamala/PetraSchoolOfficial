/* Petra Education Centre – site scripts */
(() => {
  // Page loader: hide when the page has loaded, or after 3 s at most
  const root = document.documentElement, loader = document.querySelector('.loader');
  const hideLoader = () => {
    if (!root.classList.contains('js-loading')) return;
    if (loader) { loader.classList.add('done'); setTimeout(() => root.classList.remove('js-loading'), 500); }
    else root.classList.remove('js-loading');
  };
  if (document.readyState === 'complete') hideLoader(); else window.addEventListener('load', hideLoader, { once: true });
  setTimeout(hideLoader, 3000);
  window.addEventListener('pageshow', e => { if (e.persisted) hideLoader(); });

  // WhatsApp enquiries go to the first number on the 2027 posters. Change here if needed.
  const WHATSAPP = '254726891072';
  const waLink = text => `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  document.querySelectorAll('.js-wa').forEach(a => {
    a.href = waLink(a.dataset.msg || 'Hello Petra Education Centre, I would like to make an enquiry.');
    a.target = '_blank'; a.rel = 'noopener';
  });

  // Mobile menu
  const toggle = document.querySelector('.toggle'), menu = document.getElementById('menu');
  if (toggle && menu) {
    const setMenu = open => { menu.classList.toggle('open', open); toggle.setAttribute('aria-expanded', open); toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); };
    toggle.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
    menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });
  }

  // Scroll reveal
  const io = 'IntersectionObserver' in window
    ? new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } }), { threshold: .12 })
    : null;
  document.querySelectorAll('.reveal').forEach(el => io ? io.observe(el) : el.classList.add('in'));

  // Gallery filters
  const filterBar = document.querySelector('.filters');
  if (filterBar) {
    const figs = [...document.querySelectorAll('.gallery-grid figure')];
    filterBar.addEventListener('click', e => {
      const btn = e.target.closest('button'); if (!btn) return;
      filterBar.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b === btn));
      const f = btn.dataset.filter;
      figs.forEach(fig => { fig.hidden = f !== 'all' && !(fig.dataset.cat || '').split(' ').includes(f); });
    });
  }

  // Lightbox for every [data-gallery] group
  const lb = document.getElementById('lightbox');
  if (lb) {
    const lbImg = lb.querySelector('img'), lbCap = lb.querySelector('.lb-cap');
    const prev = lb.querySelector('.lb-prev'), next = lb.querySelector('.lb-next');
    let items = [], idx = 0, lastFocus = null;
    const show = i => {
      idx = (i + items.length) % items.length;
      lbImg.src = items[idx].dataset.full || items[idx].src; lbImg.alt = items[idx].alt;
      lbCap.textContent = items[idx].closest('figure')?.querySelector('figcaption')?.textContent || '';
    };
    const open = (group, img) => {
      items = [...group.querySelectorAll('figure:not([hidden]) img')];
      lastFocus = document.activeElement;
      prev.hidden = next.hidden = items.length < 2;
      show(items.indexOf(img)); lb.classList.add('open'); lb.querySelector('.lb-close').focus();
    };
    document.querySelectorAll('[data-gallery]').forEach(group => {
      group.querySelectorAll('figure').forEach(fig => {
        fig.tabIndex = 0; fig.setAttribute('role', 'button');
        fig.setAttribute('aria-label', 'Enlarge: ' + (fig.querySelector('figcaption')?.textContent || 'image'));
      });
      group.addEventListener('click', e => { const img = e.target.closest('figure')?.querySelector('img'); if (img) open(group, img); });
      group.addEventListener('keydown', e => {
        if (e.key !== 'Enter' && e.key !== ' ') return;
        const img = e.target.closest('figure')?.querySelector('img'); if (img) { e.preventDefault(); open(group, img); }
      });
    });
    const close = () => { lb.classList.remove('open'); lastFocus?.focus(); };
    lb.querySelector('.lb-close').onclick = close;
    prev.onclick = () => show(idx - 1);
    next.onclick = () => show(idx + 1);
    lb.addEventListener('click', e => { if (e.target === lb) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(idx - 1); else if (e.key === 'ArrowRight') show(idx + 1);
    });
  }

  // Enquiry forms -> WhatsApp message to the school
  document.querySelectorAll('form.enquiry-form').forEach(form => {
    const msg = form.querySelector('.form-msg');
    const fail = t => { msg.textContent = t; msg.className = 'form-msg err'; msg.style.display = 'block'; };
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      const phoneDigits = (d.phone || '').replace(/[\s\-()]/g, '');
      if (!d.name?.trim()) return fail('Please enter your name.');
      if (!/^(\+?254|0)?[17]\d{8}$/.test(phoneDigits)) return fail('Please enter a valid Kenyan phone number, e.g. 0712 345 678.');
      if (!d.grade || !d.mode) return fail('Please choose the level and whether your child will be a day scholar or boarder.');
      const text = [
        'Hello Petra Education Centre, I would like to enquire about admission for 2027.',
        `Parent/guardian: ${d.name.trim()}`,
        `Phone: ${d.phone.trim()}`,
        d.child?.trim() ? `Child: ${d.child.trim()}` : null,
        `Level: ${d.grade}`,
        `Day/Boarding: ${d.mode}`,
        d.message?.trim() ? `Message: ${d.message.trim()}` : null
      ].filter(Boolean).join('\n');
      window.open(waLink(text), '_blank', 'noopener');
      msg.textContent = 'Thank you! WhatsApp should open with your enquiry ready to send.';
      msg.className = 'form-msg'; msg.style.display = 'block'; form.reset();
    });
  });

  // ---------- Motion preferences ----------
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ---------- Home hero slideshow ----------
  document.querySelectorAll('.hero-slider').forEach(hero => {
    const slides = [...hero.querySelectorAll('.hs-slide')];
    const dots = [...hero.querySelectorAll('.hs-dot')];
    const pauseBtn = hero.querySelector('.hs-pause');
    if (slides.length < 2) return;
    const DUR = 6500; hero.style.setProperty('--hs-dur', DUR + 'ms');
    let cur = 0, timer = null, userPaused = reduceMotion, hoverPaused = false;
    if (reduceMotion) { hero.classList.add('static'); pauseBtn.setAttribute('aria-pressed', 'true'); pauseBtn.setAttribute('aria-label', 'Play slideshow'); }
    const show = n => {
      const next = (n + slides.length) % slides.length;
      if (next === cur) return;
      slides[cur].classList.remove('is-active'); slides[cur].setAttribute('aria-hidden', 'true'); slides[cur].inert = true;
      dots[cur].classList.remove('is-active'); dots[cur].removeAttribute('aria-current');
      cur = next;
      const img = slides[cur].querySelector('img'); if (img && img.loading === 'lazy') img.loading = 'eager';
      slides[cur].classList.add('is-active'); slides[cur].removeAttribute('aria-hidden'); slides[cur].inert = false;
      // restart the dot progress animation
      dots[cur].classList.remove('is-active'); void dots[cur].offsetWidth; dots[cur].classList.add('is-active'); dots[cur].setAttribute('aria-current', 'true');
      schedule();
    };
    const running = () => !userPaused && !hoverPaused && !document.hidden;
    const schedule = () => { clearTimeout(timer); hero.classList.toggle('paused', !running()); if (running()) timer = setTimeout(() => show(cur + 1), DUR); };
    // preload the next slide's photo after the page has loaded
    window.addEventListener('load', () => setTimeout(() => slides.forEach(s => { const i = s.querySelector('img'); if (i) i.loading = 'eager'; }), 1500));
    hero.querySelector('.hs-next')?.addEventListener('click', () => show(cur + 1));
    hero.querySelector('.hs-prev')?.addEventListener('click', () => show(cur - 1));
    dots.forEach((d, i) => d.addEventListener('click', () => show(i)));
    pauseBtn.addEventListener('click', () => {
      userPaused = !userPaused; hero.classList.toggle('static', false);
      pauseBtn.setAttribute('aria-pressed', String(userPaused));
      pauseBtn.setAttribute('aria-label', userPaused ? 'Play slideshow' : 'Pause slideshow');
      if (!userPaused) { dots[cur].classList.remove('is-active'); void dots[cur].offsetWidth; dots[cur].classList.add('is-active'); }
      schedule();
    });
    hero.addEventListener('mouseenter', () => { hoverPaused = true; schedule(); });
    hero.addEventListener('mouseleave', () => { hoverPaused = false; schedule(); });
    hero.addEventListener('focusin', () => { hoverPaused = true; schedule(); });
    hero.addEventListener('focusout', e => { if (!hero.contains(e.relatedTarget)) { hoverPaused = false; schedule(); } });
    document.addEventListener('visibilitychange', schedule);
    hero.addEventListener('keydown', e => { if (e.key === 'ArrowRight') show(cur + 1); if (e.key === 'ArrowLeft') show(cur - 1); });
    // swipe
    let sx = null, sy = null;
    hero.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    hero.addEventListener('touchend', e => {
      if (sx === null) return;
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.3) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    schedule();
  });

  // ---------- Moving announcements: steady speed whatever the text length ----------
  document.querySelectorAll('.ticker .tk-move').forEach(m => {
    const set = () => { const w = m.firstElementChild?.scrollWidth || 1200; m.style.setProperty('--tk-dur', Math.max(20, w / 55) + 's'); };
    set(); window.addEventListener('load', set);
  });

  // ---------- Smoother scrolling: progress line, staggered reveals, gentle hero parallax ----------
  if (!reduceMotion) {
    const bar = document.createElement('div'); bar.className = 'scroll-progress'; bar.setAttribute('aria-hidden', 'true'); document.body.appendChild(bar);
    const media = [...document.querySelectorAll('.hs-media, .page-hero > img')];
    let ticking = false;
    const onScroll = () => {
      ticking = false;
      const y = window.scrollY, max = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      if (y < innerHeight * 1.2) media.forEach(m => { m.style.transform = `translate3d(0,${(y * 0.28).toFixed(1)}px,0)`; });
    };
    window.addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
    onScroll();
    // stagger items that reveal together in the same row/grid
    const groups = new Map();
    document.querySelectorAll('.reveal').forEach(el => { const p = el.parentElement; if (!groups.has(p)) groups.set(p, []); groups.get(p).push(el); });
    groups.forEach(list => { if (list.length > 1) list.forEach((el, i) => el.style.setProperty('--rd', Math.min(i, 6) * 0.09 + 's')); });
  }

  // ---------- Shared helpers for intake forms ----------
  const validPhone = v => /^(\+?254|0)?[17]\d{8}$/.test((v || '').replace(/[\s\-()]/g, ''));
  const showMsg = (el, t, err) => { if (!el) return; el.textContent = t; el.className = 'form-msg' + (err ? ' err' : ''); el.style.display = t ? 'block' : 'none'; };

  // ---------- Multi-step admission form ----------
  document.querySelectorAll('form.admission-form').forEach(form => {
    document.documentElement.classList.add('js');
    const steps = [...form.querySelectorAll('.ms-step')];
    const review = form.querySelector('.ms-review');
    const sum = form.querySelector('.ms-sum');
    const back = form.querySelector('[data-ms="back"]');
    const next = form.querySelector('[data-ms="next"]');
    const dots = [...form.querySelectorAll('.ms-progress li')];
    const msg = form.querySelector('.form-msg');
    const dateIn = form.querySelector('input[name="date"]');
    const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
    if (dateIn) { const t = new Date(); t.setDate(t.getDate() + 1); dateIn.min = iso(t); const m = new Date(); m.setMonth(m.getMonth() + 6); dateIn.max = iso(m); }
    let cur = 0;
    const data = () => Object.fromEntries(new FormData(form));
    const fmtDate = v => { if (!v) return ''; const d = new Date(v + 'T00:00:00'); return d.toLocaleDateString('en-KE', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }); };
    const lines = d => [
      ['Parent/guardian', d.name], ['Phone', d.phone], ['Relationship', d.relation], ['Lives in', d.area],
      ['Child', d.child], ['Grade (2027)', d.grade], ['Day/Boarding', d.mode], ['Current school', d.school],
      ['Interview', [fmtDate(d.date), d.time].filter(Boolean).join(', ')], ['Heard about us', d.source], ['Notes', d.message]
    ].filter(([, v]) => v && String(v).trim());
    const checkStep = i => {
      const d = data();
      if (i === 0) {
        if (!d.name?.trim()) return 'Please enter your name.';
        if (!validPhone(d.phone)) return 'Please enter a valid Kenyan phone number, e.g. 0712 345 678.';
      }
      if (i === 1 && (!d.grade || !d.mode)) return 'Please choose the grade and whether your child will be a day scholar or boarder.';
      if (i === 2) {
        if (!d.date) return 'Please choose a preferred interview date.';
        if (dateIn.min && d.date < dateIn.min) return 'Please choose a date from tomorrow onwards.';
        const day = new Date(d.date + 'T00:00:00').getDay();
        if (day === 0 || day === 6) return 'Please choose a weekday (Monday to Friday).';
        if (!d.time) return 'Please choose morning or afternoon.';
        if (!d.consent) return 'Please tick the box to agree that the school may contact you.';
      }
      return '';
    };
    const render = () => {
      steps.forEach((s, i) => s.classList.toggle('active', i === cur));
      review.hidden = cur !== steps.length;
      back.hidden = cur === 0;
      next.hidden = cur === steps.length;
      next.textContent = cur === steps.length - 1 ? 'Review →' : 'Next →';
      dots.forEach((li, i) => li.classList.toggle('on', i <= cur));
      if (cur === steps.length) {
        sum.innerHTML = '';
        lines(data()).forEach(([k, v]) => { const dt = document.createElement('dt'); dt.textContent = k; const dd = document.createElement('dd'); dd.textContent = v; sum.append(dt, dd); });
      }
    };
    const go = n => { cur = n; showMsg(msg, ''); render(); const top = form.getBoundingClientRect().top + window.scrollY - 90; if (window.scrollY > top) window.scrollTo({ top, behavior: 'smooth' }); };
    next.addEventListener('click', () => { const e = checkStep(cur); if (e) return showMsg(msg, e, true); go(cur + 1); });
    back.addEventListener('click', () => go(cur - 1));
    form.addEventListener('submit', e => { e.preventDefault(); next.click(); });
    const text = () => ['Hello Petra Education Centre, I would like to apply for admission for 2027 and book an interview.', '']
      .concat(lines(data()).map(([k, v]) => `${k}: ${String(v).trim()}`)).join('\n');
    form.querySelector('[data-send="wa"]').addEventListener('click', () => {
      window.open(waLink(text()), '_blank', 'noopener');
      showMsg(msg, 'Thank you! WhatsApp should open with your application ready to send. Press send in WhatsApp to submit it.');
    });
    form.querySelector('[data-send="mail"]').addEventListener('click', e => {
      e.currentTarget.href = 'mailto:info@petraschoolsirisia.sc.ke?cc=petraschoolke@gmail.com&subject=' +
        encodeURIComponent('Admission application 2027: ' + (data().grade || '')) + '&body=' + encodeURIComponent(text());
      showMsg(msg, 'Your email app should open with the application ready to send.');
    });
    render();
  });

  // ---------- Fee structure request (no gate: fees stay visible on the page) ----------
  document.querySelectorAll('form.fee-form').forEach(form => {
    const msg = form.querySelector('.form-msg');
    form.addEventListener('submit', e => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(form));
      if (!d.name?.trim()) return showMsg(msg, 'Please enter your name.', true);
      if (!validPhone(d.phone)) return showMsg(msg, 'Please enter a valid Kenyan phone number, e.g. 0712 345 678.', true);
      if (!d.grade || !d.mode) return showMsg(msg, 'Please choose the grade and day or boarding.', true);
      const t = [`Hello Petra Education Centre, please send me the 2027 fee structure for ${d.grade} (${d.mode}).`,
        `Name: ${d.name.trim()}`, `Phone: ${d.phone.trim()}`, d.visit ? 'I would also like to book a school visit or interview.' : null].filter(Boolean).join('\n');
      window.open(waLink(t), '_blank', 'noopener');
      showMsg(msg, 'Thank you! WhatsApp should open with your request ready to send.');
    });
  });

  // Copy buttons (account numbers)
  document.querySelectorAll('[data-copy]').forEach(btn => btn.addEventListener('click', async () => {
    const text = btn.dataset.copy;
    try { await navigator.clipboard.writeText(text); }
    catch { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); try { document.execCommand('copy'); } catch {} ta.remove(); }
    const old = btn.textContent; btn.textContent = 'Copied'; setTimeout(() => { btn.textContent = old; }, 1500);
  }));

  // Back-to-top button
  const top = document.querySelector('.to-top');
  if (top) {
    const onScroll = () => top.classList.toggle('show', window.scrollY > 700);
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    top.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  const yr = document.getElementById('yr'); if (yr) yr.textContent = new Date().getFullYear();
})();
