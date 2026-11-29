(function () {
  const PF = globalThis.PF, U = PF.util, esc = U.esc;
  if (top !== self) { try { top.location = self.location; } catch (e) { /* ignore */ } document.documentElement.style.display = 'none'; return; }
  const root = document.getElementById('auth');
  const q = new URLSearchParams(location.search);
  const next = PF.auth.safeNext(q.get('next'));
  let timer;

  function go() { location.replace(next); }
  if (PF.auth.hasSession()) return go();

  function render() {
    clearInterval(timer);
    const has = PF.auth.hasAccount();
    root.innerHTML = '<div class="auth-card"><div class="logo">P</div>' +
      '<h1>' + (has ? 'Welcome back' : 'Create your login') + '</h1>' +
      '<p class="muted">' + (has ? 'Log in to edit your portfolio.' : 'Choose a username and password. They protect the editor in this browser.') + '</p>' +
      (q.get('expired') ? '<div class="notice warn" style="margin-top:1rem">You were logged out after a period of inactivity.</div>' : '') +
      (!PF.auth.supported() ? '<div class="notice err" style="margin-top:1rem">This browser cannot do secure password checks here. Use a current browser over https.</div>' : '') +
      '<form id="f" novalidate>' +
      '<div class="field"><label for="u"><span class="lbl">Username</span></label><input id="u" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" maxlength="32" required></div>' +
      '<div class="field"><label for="p"><span class="lbl">Password</span></label><input id="p" type="password" name="password" autocomplete="' + (has ? 'current-password' : 'new-password') + '" required>' +
      (has ? '' : '<div class="strength" aria-hidden="true"><i id="sbar"></i></div><div class="hint" id="shint">At least 10 characters, mixing letters, numbers or symbols.</div>') + '</div>' +
      (has ? '' : '<div class="field"><label for="p2"><span class="lbl">Confirm password</span></label><input id="p2" type="password" autocomplete="new-password" required></div>') +
      '<div class="err" id="err" role="alert" aria-live="assertive"></div>' +
      '<button class="btn primary" id="go" type="submit">' + (has ? 'Log in' : 'Create account & continue') + '</button></form>' +
      (has ? '' : '<p class="muted sm" style="margin-top:1rem">Your account is stored only in this browser, which keeps your data private. Download a backup in Settings so you can sign in on another device.</p>') +
      '<div class="auth-foot"><span><button type="button" id="restore">Restore from backup</button><input type="file" id="rfile" accept="application/json,.json" hidden></span>' + (has ? '<button type="button" id="forgot">Forgot password?</button>' : '<a href="../index.html" class="muted">← Back to site</a>') + '</div></div>';
    const f = document.getElementById('f'), err = document.getElementById('err'), btn = document.getElementById('go');
    const u = document.getElementById('u'), p = document.getElementById('p');
    u.focus();
    const fail = (m) => { err.textContent = m; };
    if (!has) {
      const bar = document.getElementById('sbar'), hint = document.getElementById('shint');
      p.addEventListener('input', () => {
        const c = PF.auth.checkPassword(p.value, u.value);
        bar.style.width = (p.value ? (c.score + 1) * 20 : 0) + '%';
        bar.style.background = ['#f08a8a', '#f08a8a', '#f0c674', '#7fd6a4', '#7fd6a4'][c.score] || '#f08a8a';
        hint.textContent = p.value ? (c.ok ? 'Strength: ' + c.label : c.msg) : 'At least 10 characters, mixing letters, numbers or symbols.';
      });
    }
    f.addEventListener('submit', async (e) => {
      e.preventDefault();
      fail('');
      if (btn.disabled) return;
      const user = u.value.trim();
      if (!user || !p.value) return fail('Enter your username and password.');
      btn.disabled = true;
      const label = btn.textContent;
      btn.textContent = 'Checking…';
      try {
        if (has) {
          const r = await PF.auth.login(user, p.value);
          if (r.ok) return go();
          if (r.locked) { lock(r.wait); return; }
          fail(r.msg);
        } else {
          if (p.value !== document.getElementById('p2').value) { fail('The two passwords do not match.'); }
          else { await PF.auth.createAccount(user, p.value); return go(); }
        }
      } catch (ex) { fail(ex.message || 'Something went wrong. Please try again.'); }
      btn.disabled = false; btn.textContent = label;
      if (has) p.value = '';
    });
    function lock(sec) {
      btn.disabled = true;
      const tick = () => {
        if (sec <= 0) { clearInterval(timer); btn.disabled = false; btn.textContent = 'Log in'; fail(''); return; }
        const m = Math.floor(sec / 60), s = sec % 60;
        fail('Too many attempts. Try again in ' + (m ? m + 'm ' : '') + s + 's.');
        btn.textContent = 'Locked';
        sec--;
      };
      tick(); timer = setInterval(tick, 1000);
    }
    if (has) { const f0 = JSON.parse(PF.store.lsGet('pf_fail') || '{}'); if (f0.until && f0.until > Date.now()) lock(Math.ceil((f0.until - Date.now()) / 1000)); }
    document.getElementById('restore').addEventListener('click', () => document.getElementById('rfile').click());
    document.getElementById('rfile').addEventListener('change', async (e) => {
      const file = e.target.files[0]; e.target.value = '';
      if (!file) return;
      if (file.size > 25 * 1024 * 1024) return fail('That file is too large to be a backup.');
      try {
        if (PF.auth.hasAccount() && !(await PF.ui.confirm('Restoring replaces the portfolio and login stored in this browser with the backup file.', { title: 'Restore backup?', ok: 'Restore', danger: true }))) return;
        const hadAcc = PF.auth.restoreBackup(await file.text());
        PF.ui.toast(hadAcc ? 'Backup restored. Log in with the username and password from the backup.' : 'Portfolio data restored. Create a login to continue.', 'ok');
        render();
      } catch (ex) { fail(ex.message); }
    });
    const fg = document.getElementById('forgot');
    if (fg) fg.addEventListener('click', async () => {
      const ok = await PF.ui.confirm('This site has no server, so passwords cannot be emailed. You can restore a backup file (see below), or reset: that erases the login AND the portfolio stored in this browser. Your published website is not affected.', { title: 'Forgot your password?', ok: 'Erase and start over', danger: true, type: 'RESET' });
      if (ok) { PF.auth.wipeAll(); PF.ui.toast('Reset complete. Create a new login.', 'ok'); render(); }
    });
  }
  render();
})();
