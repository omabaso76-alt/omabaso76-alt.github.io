(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc, G = PF.github;
  PF.shell.head('Publish', 'Make your portfolio live for the world to see.');
  const d = PF.store.load();
  const cfg = G.cfg();
  const site = G.siteUrl(cfg);
  const pub = PF.store.publicData(d);
  const hash = PF.store.contentHash(d);
  const live = !!d.meta.publishedAt;
  const changed = live && d.meta.publishedHash !== hash;
  const ins = PF.insights.compute(d, live);
  const missing = [];
  if (!d.profile.name.trim()) missing.push('your name');
  if (!d.experience.length) missing.push('at least one role');
  const hidden = [];
  if (d.profile.phone && !d.profile.showPhone) hidden.push('phone number');
  if (d.profile.email && !d.profile.showEmail) hidden.push('email');
  const shown = [];
  if (pub.profile.email) shown.push('email'); if (pub.profile.phone) shown.push('phone number'); if (pub.profile.photo) shown.push('photo');

  PF.shell.main.insertAdjacentHTML('beforeend',
    '<section class="card stack"><div class="row"><h2 style="margin-right:auto">Status</h2><span class="badge ' + (live ? (changed ? 'warn' : 'ok') : '') + '">' + (live ? (changed ? 'Unpublished changes' : 'Live and up to date') : 'Not published yet') + '</span></div>' +
    '<p class="muted">Your site address: <a href="' + esc(site) + '" target="_blank" rel="noopener">' + esc(site) + '</a><br>Last published: ' + esc(U.fmtWhen(d.meta.publishedAt)) + ' · Strength score: ' + ins.score + '/100</p>' +
    (missing.length ? '<div class="notice err">Before publishing, add ' + esc(missing.join(' and ')) + '. <a href="' + (d.experience.length ? 'profile' : 'import') + '.html">Fix it</a></div>' : '') +
    '<div class="notice"><b>What will be public</b><ul><li>Everything you see on the <a href="preview.html">Preview</a> page.</li>' + (shown.length ? '<li>Includes your ' + esc(shown.join(', ')) + '.</li>' : '') + (hidden.length ? '<li>Kept private: your ' + esc(hidden.join(' and ')) + '.</li>' : '') + '<li>Never published: your login, interview notes, and anything you skipped on import.</li></ul></div></section>' +

    '<section class="card stack"><div><h2>Option 1 · Publish from here</h2><p class="muted sm" style="margin-top:.3rem">Pushes your portfolio to GitHub in one click. It goes live within about a minute.</p></div>' +
    '<details' + (sessionStorage.getItem('pf_token') ? '' : ' open') + '><summary class="muted" style="cursor:pointer">How to create the access token (one time, 2 minutes)</summary><ol class="steps" style="margin-top:.8rem"><li>On GitHub open <b>Settings → Developer settings → Personal access tokens → Fine-grained tokens → Generate new token</b>.</li><li>Under <b>Repository access</b> choose <b>Only select repositories</b> and pick <code>' + esc(cfg.repo) + '</code>.</li><li>Under <b>Permissions → Repository permissions</b> set <b>Contents</b> to <b>Read and write</b>.</li><li>Generate, copy the token and paste it below. It is kept only for this browser session unless you tick “remember”.</li></ol></details>' +
    '<div class="grid">' + PF.ui.fieldHTML({ k: 'token', type: 'password', label: 'GitHub access token', max: 255, hint: 'Never share this token. It can edit your repository.' }, sessionStorage.getItem('pf_token') || '', 'pb') +
    '<label class="check"><input type="checkbox" id="remember"' + (PF.store.lsGet('pf_tok') ? ' checked' : '') + '><span>Remember the token on this device <span class="muted">(less safe on shared computers)</span></span></label></div>' +
    '<div class="row"><button type="button" class="btn primary lg" id="go"' + (missing.length ? ' disabled' : '') + '>Publish now</button><button type="button" class="btn ghost" id="unpub"' + (live ? '' : ' disabled') + '>Unpublish (hide site)</button></div><div id="out" aria-live="polite"></div></section>' +

    '<section class="card stack"><div><h2>Option 2 · Download and send to Claude</h2><p class="muted sm" style="margin-top:.3rem">No token needed. Download the file and attach it in your chat with Claude, who will publish it for you.</p></div><div><button type="button" class="btn secondary" id="dl"' + (missing.length ? ' disabled' : '') + '>Download portfolio.json</button></div></section>');

  const $ = (id) => document.getElementById(id);
  try { const t = PF.store.lsGet('pf_tok'); if (t && !sessionStorage.getItem('pf_token')) $('pb-token').value = t; } catch (e) { /* ignore */ }
  const out = (html, kind) => { $('out').innerHTML = html ? '<div class="notice ' + (kind || '') + '" style="margin-top:.8rem">' + html + '</div>' : ''; };

  async function run(text, kindLabel, markPublished) {
    const token = $('pb-token').value.trim();
    if (!token) { PF.ui.setErr(PF.shell.main, 'token', 'Paste your GitHub token first.'); return; }
    PF.ui.setErr(PF.shell.main, 'token', '');
    $('go').disabled = true; $('unpub').disabled = true;
    out('Publishing…');
    try {
      await G.putFile({ token, owner: cfg.owner, repo: cfg.repo, branch: cfg.branch, path: PF.config.dataPath, text, message: kindLabel + ' via Portfolio Studio' });
      if ($('remember').checked) PF.store.lsSet('pf_tok', token); else PF.store.lsDel('pf_tok');
      try { sessionStorage.setItem('pf_token', token); } catch (e) { /* ignore */ }
      PF.store.update((x) => { x.meta.publishedAt = markPublished ? new Date().toISOString() : ''; x.meta.publishedHash = markPublished ? hash : ''; });
      out(markPublished ? '<b>Published ✓</b> GitHub is building your site. It usually appears within a minute (refresh if you see the old version).<br><a class="btn primary sm" style="margin-top:.7rem" href="' + esc(site) + '" target="_blank" rel="noopener">Open my live site ↗</a>' : '<b>Site hidden.</b> Visitors now see a “Coming soon” page. Publish again any time.', 'ok');
      PF.ui.toast(markPublished ? 'Published ✓' : 'Site hidden', 'ok');
      $('unpub').disabled = !markPublished;
    } catch (e) {
      out(esc(e.message), 'err');
      $('unpub').disabled = !live;
    } finally { $('go').disabled = !!missing.length; }
  }
  $('go').addEventListener('click', async () => {
    if (!(await PF.ui.confirm('Your portfolio will be visible to anyone with the link' + (shown.length ? ', including your ' + shown.join(', ') : '') + '.', { title: 'Publish your portfolio?', ok: 'Publish' }))) return;
    run(JSON.stringify(PF.store.snapshot(PF.store.load()), null, 1) + '\n', 'Publish portfolio', true);
  });
  $('unpub').addEventListener('click', async () => {
    if (await PF.ui.confirm('Visitors will see a “Coming soon” page until you publish again.', { title: 'Hide your site?', ok: 'Hide site', danger: true })) run('{"published":false}\n', 'Unpublish portfolio', false);
  });
  $('dl').addEventListener('click', () => { U.download('portfolio.json', JSON.stringify(PF.store.snapshot(PF.store.load()), null, 1) + '\n'); PF.ui.toast('Downloaded. Attach it in your chat with Claude.', 'ok'); });
})();
