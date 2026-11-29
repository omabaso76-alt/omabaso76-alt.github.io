(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const root = document.documentElement;
  root.classList.add('js');
  const app = document.getElementById('app');
  const isCV = document.body.dataset.view === 'cv';
  const preview = /[?&]preview=1\b/.test(location.search) && PF.auth.hasSession();

  function empty(title, text) {
    app.innerHTML = '<main class="empty-state" id="main"><div><p class="eyebrow">Portfolio</p><h1 class="display">' + PF.util.esc(title) + '</h1><p class="muted">' + PF.util.esc(text) + '</p>' +
      '<p class="owner"><a href="admin/login.html">Owner login</a></p></div></main>';
  }
  function setMeta(d) {
    const p = d.profile;
    document.title = p.name ? p.name + (p.headline ? ' — ' + p.headline : '') + (isCV ? ' · CV' : '') : 'Portfolio';
    const desc = PF.render.teaser(p.bio) || p.headline || 'Professional portfolio';
    const m = document.querySelector('meta[name=description]');
    if (m) m.setAttribute('content', desc);
  }
  function enhance() {
    const nav = document.getElementById('nav');
    const tg = document.getElementById('navToggle');
    const links = document.getElementById('navLinks');
    if (tg && links) {
      const close = () => { tg.setAttribute('aria-expanded', 'false'); links.classList.remove('open'); };
      tg.addEventListener('click', () => { const o = tg.getAttribute('aria-expanded') !== 'true'; tg.setAttribute('aria-expanded', String(o)); links.classList.toggle('open', o); });
      links.addEventListener('click', (e) => { if (e.target.closest('a')) close(); });
      document.addEventListener('keydown', (e) => { if (e.key === 'Escape') close(); });
    }
    const onScroll = () => nav && nav.classList.toggle('scrolled', window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    const els = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) { els.forEach((e) => e.classList.add('in')); return; }
    const io = new IntersectionObserver((es) => es.forEach((x) => { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }), { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    els.forEach((e) => io.observe(e));
    setTimeout(() => els.forEach((e) => e.classList.add('in')), 4000); // safety net
    const secs = [...document.querySelectorAll('main section[id]')];
    const anchors = [...document.querySelectorAll('#navLinks a[href^="#"]')];
    if (secs.length && anchors.length) {
      const spy = new IntersectionObserver((es) => es.forEach((x) => {
        if (x.isIntersecting) anchors.forEach((a) => a.toggleAttribute('aria-current', a.getAttribute('href') === '#' + x.target.id));
      }), { rootMargin: '-45% 0px -50% 0px' });
      secs.forEach((s) => spy.observe(s));
    }
  }

  async function boot() {
    let d = null;
    if (preview) d = PF.store.load();
    else {
      try {
        const r = await fetch('data/portfolio.json?t=' + Math.floor(Date.now() / 60000), { cache: 'no-cache' });
        if (!r.ok) throw new Error('http ' + r.status);
        const j = await r.json();
        if (j && j.published === true && j.data) d = PF.store.normalize(j.data);
      } catch (e) {
        empty('Portfolio unavailable', 'This page could not load right now. Please refresh in a moment.');
        return;
      }
    }
    if (!d || !d.profile.name) { empty('Coming soon', 'This portfolio is being prepared. Please check back shortly.'); return; }
    if (preview) d = PF.store.publicData(d); // preview = exactly what visitors will see
    PF.render.applyDesign(d);
    setMeta(d);
    if (isCV) {
      app.innerHTML = '<div class="cv-bar"><a href="index.html">← Portfolio</a><button class="btn primary" id="print" type="button">Print / Save as PDF</button></div>' + PF.render.renderCV(d);
      document.getElementById('print').addEventListener('click', () => window.print());
      return;
    }
    app.innerHTML = PF.render.renderSite(d);
    if (preview) {
      const b = document.createElement('div');
      b.className = 'preview-flag';
      b.textContent = 'Preview: not published yet';
      document.body.appendChild(b);
    }
    enhance();
  }
  boot();
})();
