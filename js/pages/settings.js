(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc, G = PF.github;
  PF.shell.head('Settings', 'Password, backups and publishing target.');
  const cfg = G.cfg();
  PF.shell.main.insertAdjacentHTML('beforeend',
    '<section class="card stack"><h2>Change password</h2><form id="pw" class="grid" novalidate>' +
    PF.ui.fieldHTML({ k: 'old', type: 'password', label: 'Current password' }, '', 'pw') + PF.ui.fieldHTML({ k: 'n1', type: 'password', label: 'New password', hint: 'At least 10 characters, mixing letters, numbers or symbols.' }, '', 'pw') + PF.ui.fieldHTML({ k: 'n2', type: 'password', label: 'Confirm new password' }, '', 'pw') +
    '<div style="grid-column:1/-1"><button class="btn secondary" type="submit" id="pwb">Update password</button></div></form></section>' +

    '<section class="card stack"><div><h2>Backup & restore</h2><p class="muted sm" style="margin-top:.3rem">Your portfolio and login live only in this browser. Download a backup to move to another device or to be safe. <b>The file contains your portfolio data and your login (password hash), so keep it private.</b></p></div><div class="row"><button class="btn secondary" id="bk" type="button">Download backup</button><label class="btn ghost" for="rs">Restore from backup…</label><input id="rs" type="file" accept="application/json,.json" hidden></div></section>' +

    '<section class="card stack"><div><h2>Publishing target</h2><p class="muted sm" style="margin-top:.3rem">The GitHub repository your portfolio is published to. Change only if you move to a different repository.</p></div><form id="tg" class="grid" novalidate>' +
    PF.ui.fieldHTML({ k: 'owner', label: 'GitHub username', max: 100, cls: 'half' }, cfg.owner, 'tg') + PF.ui.fieldHTML({ k: 'repo', label: 'Repository', max: 100, cls: 'half' }, cfg.repo, 'tg') + PF.ui.fieldHTML({ k: 'branch', label: 'Branch', max: 100, cls: 'half' }, cfg.branch, 'tg') +
    '<div style="grid-column:1/-1" class="row"><button class="btn secondary" type="submit">Save target</button><button class="btn ghost" type="button" id="tgr">Reset to default</button></div></form></section>' +

    '<section class="card stack"><h2 style="color:var(--danger)">Danger zone</h2><p class="muted sm">Erases the portfolio, login and settings stored in this browser. Your published website is not changed.</p><div><button class="btn danger-ghost" id="wipe" type="button">Erase everything in this browser</button></div></section>');
  const $ = (id) => document.getElementById(id);
  const scope = PF.shell.main;

  $('pw').addEventListener('submit', async (e) => {
    e.preventDefault();
    const v = { old: $('pw-old').value, n1: $('pw-n1').value, n2: $('pw-n2').value };
    ['old', 'n1', 'n2'].forEach((k) => PF.ui.setErr(scope, k, ''));
    if (!v.old) return PF.ui.setErr(scope, 'old', 'Enter your current password.');
    const c = PF.auth.checkPassword(v.n1, PF.auth.username());
    if (!c.ok) return PF.ui.setErr(scope, 'n1', c.msg);
    if (v.n1 !== v.n2) return PF.ui.setErr(scope, 'n2', 'The two passwords do not match.');
    const b = $('pwb'); b.disabled = true;
    try { await PF.auth.changePassword(v.old, v.n1); ['pw-old', 'pw-n1', 'pw-n2'].forEach((id) => { $(id).value = ''; }); PF.ui.toast('Password updated ✓', 'ok'); }
    catch (ex) { PF.ui.setErr(scope, 'old', ex.message); }
    finally { b.disabled = false; }
  });
  $('bk').addEventListener('click', () => { U.download('portfolio-backup-' + new Date().toISOString().slice(0, 10) + '.json', PF.auth.exportBackup()); PF.ui.toast('Backup downloaded. Keep it private.', 'ok'); });
  $('rs').addEventListener('change', async (e) => {
    const f = e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (f.size > 25 * 1024 * 1024) return PF.ui.toast('That file is too large to be a backup.', 'error');
    if (!(await PF.ui.confirm('This replaces the portfolio (and login, if included) stored in this browser.', { title: 'Restore backup?', ok: 'Restore', danger: true }))) return;
    try { const hadAcc = PF.auth.restoreBackup(await f.text()); PF.ui.setDirty(false); PF.ui.toast(hadAcc ? 'Restored. Please log in again.' : 'Portfolio restored.', 'ok'); setTimeout(() => { if (hadAcc) { PF.auth.logout(); location.href = 'login.html'; } else location.reload(); }, 900); }
    catch (ex) { PF.ui.toast(ex.message, 'error'); }
  });
  $('tg').addEventListener('submit', (e) => {
    e.preventDefault();
    const v = { owner: $('tg-owner').value.trim(), repo: $('tg-repo').value.trim(), branch: $('tg-branch').value.trim() };
    let ok = true;
    if (!G.NAME_RE.test(v.owner)) { PF.ui.setErr(scope, 'owner', 'Letters, numbers, dot, dash or underscore only.'); ok = false; } else PF.ui.setErr(scope, 'owner', '');
    if (!G.NAME_RE.test(v.repo)) { PF.ui.setErr(scope, 'repo', 'Letters, numbers, dot, dash or underscore only.'); ok = false; } else PF.ui.setErr(scope, 'repo', '');
    if (!G.BRANCH_RE.test(v.branch)) { PF.ui.setErr(scope, 'branch', 'Enter a valid branch name.'); ok = false; } else PF.ui.setErr(scope, 'branch', '');
    if (!ok) return;
    G.saveCfg(v); PF.ui.toast('Publishing target saved ✓', 'ok');
  });
  $('tgr').addEventListener('click', () => { PF.store.lsDel('pf_cfg'); const c = G.cfg(); $('tg-owner').value = c.owner; $('tg-repo').value = c.repo; $('tg-branch').value = c.branch; PF.ui.toast('Reset to default.', 'ok'); });
  $('wipe').addEventListener('click', async () => {
    if (await PF.ui.confirm('This permanently erases your portfolio, login and settings from this browser. Download a backup first if you might need them.', { title: 'Erase everything?', ok: 'Erase everything', danger: true, type: 'ERASE' })) { PF.ui.setDirty(false); PF.auth.wipeAll(); location.href = 'login.html'; }
  });
})();
