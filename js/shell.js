(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const S = (PF.shell = { ok: false });
  if (top !== self) { try { top.location = self.location; } catch (e) { /* ignore */ } document.documentElement.style.display = 'none'; return; }
  if (!PF.auth.requireSession()) return;
  S.ok = true;

  const IC = {
    dash: 'M3 3h7v9H3zM14 3h7v5h-7zM14 12h7v9h-7zM3 16h7v5H3z', up: 'M12 16V4m0 0L7 9m5-5 5 5M4 20h16',
    chat: 'M21 12a8 8 0 0 1-11.6 7.1L4 20l1-4.6A8 8 0 1 1 21 12z', user: 'M20 21a8 8 0 0 0-16 0M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
    brief: 'M3 7h18v13H3zM8 7V4h8v3', grad: 'M2 9l10-5 10 5-10 5zM6 11v5c3 2.5 9 2.5 12 0v-5',
    spark: 'M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z', star: 'M12 3l2.8 5.7 6.2.9-4.5 4.4 1 6.2L12 17.3 6.5 20.2l1-6.2L3 9.6l6.2-.9z',
    pal: 'M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2s0-2 1.5-2h2a4 4 0 0 0 4-4 9 9 0 0 0-9-10zM7.5 11h.01M10 7h.01M15 7h.01',
    eye: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z', rocket: 'M5 15c-1 1-2 4-2 4s3-1 4-2M14 4c3-1 6-1 6-1s0 3-1 6l-6 6-5-5zM9 15l-1 4 4-1',
    gear: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z',
    dl: 'M12 4v11m0 0l-5-5m5 5l5-5M4 20h16', out: 'M9 21H5V3h4M16 17l5-5-5-5M21 12H9', menu: 'M4 7h16M4 12h16M4 17h16'
  };
  const svg = (n) => '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + IC[n] + '"/></svg>';
  const NAV = [
    ['index', 'Dashboard', 'dash'], ['import', 'Import CV', 'up'], ['interview', 'Interview', 'chat'], ['profile', 'Profile', 'user'],
    ['experience', 'Experience', 'brief'], ['education', 'Education', 'grad'], ['skills', 'Skills', 'spark'], ['projects', 'Projects', 'star'],
    ['design', 'Design', 'pal'], ['preview', 'Preview', 'eye'], ['pdf', 'Download PDF', 'dl'], ['publish', 'Publish', 'rocket'], ['settings', 'Settings', 'gear']
  ];
  const page = document.body.dataset.page;
  const cur = NAV.find((n) => n[0] === page);
  document.getElementById('shell').innerHTML =
    '<aside class="side" id="side"><div class="side-brand"><span class="logo">P</span><div><b>Portfolio Studio</b><small>Private editor</small></div></div>' +
    '<nav aria-label="Editor">' + NAV.map((n) => '<a href="' + (n[0] === 'index' ? 'index' : n[0]) + '.html"' + (n[0] === page ? ' aria-current="page"' : '') + '>' + svg(n[2]) + '<span>' + n[1] + '</span></a>').join('') + '</nav>' +
    '<div class="side-foot"><a class="live" href="../index.html" target="_blank" rel="noopener">View live site ↗</a><div class="who"><span>' + PF.util.esc(PF.auth.username()) + '</span><button type="button" id="logout" class="linkbtn">' + svg('out') + ' Log out</button></div></div></aside>' +
    '<div class="backdrop" id="backdrop"></div>' +
    '<div class="main-col"><header class="topbar"><button type="button" class="iconbtn" id="menu" aria-label="Open menu" aria-controls="side" aria-expanded="false">' + svg('menu') + '</button><b>' + PF.util.esc(cur ? cur[1] : 'Editor') + '</b></header>' +
    (PF.store.persistent ? '' : '<div class="banner warn">Your browser is blocking storage, so changes will be lost when you close this tab. Allow site data, or avoid private browsing.</div>') +
    '<main id="main" class="content" tabindex="-1"></main></div>';
  S.main = document.getElementById('main');
  S.head = (title, sub) => { const h = document.createElement('div'); h.className = 'page-head'; h.innerHTML = '<h1>' + PF.util.esc(title) + '</h1>' + (sub ? '<p>' + PF.util.esc(sub) + '</p>' : ''); S.main.prepend(h); };

  const body = document.body;
  const setNav = (o) => { body.classList.toggle('nav-open', o); document.getElementById('menu').setAttribute('aria-expanded', String(o)); };
  document.getElementById('menu').addEventListener('click', () => setNav(!body.classList.contains('nav-open')));
  document.getElementById('backdrop').addEventListener('click', () => setNav(false));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setNav(false); });
  document.getElementById('side').addEventListener('click', (e) => { if (e.target.closest('nav a')) setNav(false); });
  document.getElementById('logout').addEventListener('click', async () => {
    if (PF.ui.isDirty() && !(await PF.ui.confirm('You have unsaved changes. Log out anyway?', { ok: 'Log out', danger: true }))) return;
    PF.ui.setDirty(false);
    PF.auth.logout();
    location.href = 'login.html';
  });
  let last = 0;
  const act = () => { const n = Date.now(); if (n - last > 20000) { last = n; PF.auth.touch(); } };
  ['click', 'keydown', 'pointerdown', 'scroll'].forEach((ev) => document.addEventListener(ev, act, { passive: true }));
  setInterval(() => { if (!PF.auth.hasSession()) { PF.ui.setDirty(false); location.href = 'login.html?expired=1'; } }, 15000);
})();
