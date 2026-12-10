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
  const WHATSAPP = '254729351421';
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
