(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const ACC = 'pf_account', FAIL = 'pf_fail', SESS = 'pf_session';
  const ITER = 600000, IDLE = 30 * 60 * 1000, MAXAGE = 8 * 60 * 60 * 1000;
  const enc = new TextEncoder();
  const b64 = (u8) => { let s = ''; u8.forEach((x) => (s += String.fromCharCode(x))); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));

  function supported() { return !!(globalThis.crypto && crypto.subtle && crypto.getRandomValues); }
  async function derive(pw, salt, iter) {
    const k = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    return new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: iter }, k, 256));
  }
  function same(a, b) {
    if (a.length !== b.length) return false;
    let r = 0;
    for (let i = 0; i < a.length; i++) r |= a[i] ^ b[i];
    return r === 0;
  }
  const getAcc = () => { try { const a = JSON.parse(PF.store.lsGet(ACC) || 'null'); return a && a.user && a.salt && a.hash && a.iter ? a : null; } catch (e) { return null; } };
  const normUser = (u) => String(u || '').trim().toLowerCase();
  const USER_RE = /^[a-z0-9._-]{3,32}$/;

  const COMMON = ['password', 'qwerty', 'letmein', 'welcome', 'admin', 'iloveyou', 'abc123', '123456', '111111', '000000', 'passw0rd', 'football', 'monkey', 'dragon', 'master', 'login', 'secret', 'portfolio', 'changeme'];
  function checkPassword(pw, user) {
    pw = String(pw || '');
    const classes = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter((r) => r.test(pw)).length;
    const score = (pw.length >= 10) + (pw.length >= 14) + (classes >= 3) + (classes === 4 || pw.length >= 18);
    const label = ['Too weak', 'Weak', 'Okay', 'Strong', 'Excellent'][pw.length < 10 ? Math.min(score, 1) : score];
    if (pw.length < 10) return { ok: false, msg: 'Use at least 10 characters.', score: Math.min(score, 1), label };
    if (classes < 3 && pw.length < 16) return { ok: false, msg: 'Mix at least three of: lowercase, UPPERCASE, numbers, symbols (or use 16+ characters).', score, label };
    const low = pw.toLowerCase();
    if (COMMON.some((c) => low.includes(c))) return { ok: false, msg: 'That is too predictable. Avoid common words like "password".', score: 1, label: 'Weak' };
    const u = normUser(user);
    if (u.length >= 3 && low.includes(u)) return { ok: false, msg: 'Your password must not contain your username.', score: 1, label: 'Weak' };
    return { ok: true, msg: '', score, label };
  }

  async function createAccount(user, pw) {
    if (!supported()) throw new Error('This browser blocks secure password storage. Open the site over https in a current browser.');
    const u = normUser(user);
    if (!USER_RE.test(u)) throw new Error('Username: 3–32 characters, letters, numbers, dot, dash or underscore.');
    const c = checkPassword(pw, u);
    if (!c.ok) throw new Error(c.msg);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const hash = await derive(pw, salt, ITER);
    if (!PF.store.lsSet(ACC, JSON.stringify({ user: u, salt: b64(salt), hash: b64(hash), iter: ITER, created: new Date().toISOString() }))) throw new Error('Could not save your account (browser storage is full or blocked).');
    startSession(u);
    return true;
  }

  function startSession(u) {
    const now = Date.now();
    try { sessionStorage.setItem(SESS, JSON.stringify({ u, t: now, last: now })); } catch (e) { PF._memSess = { u, t: now, last: now }; }
  }
  function getSess() {
    let s = null;
    try { s = JSON.parse(sessionStorage.getItem(SESS) || 'null'); } catch (e) { /* ignore */ }
    if (!s) s = PF._memSess || null;
    if (!s) return null;
    const now = Date.now();
    if (now - s.last > IDLE || now - s.t > MAXAGE) { logout(); return null; }
    const acc = getAcc();
    if (!acc || acc.user !== s.u) { logout(); return null; }
    return s;
  }
  function touch() {
    const s = getSess();
    if (!s) return;
    s.last = Date.now();
    try { sessionStorage.setItem(SESS, JSON.stringify(s)); } catch (e) { PF._memSess = s; }
  }
  function logout() { try { sessionStorage.removeItem(SESS); } catch (e) { /* ignore */ } PF._memSess = null; }

  function failState() { try { return JSON.parse(PF.store.lsGet(FAIL) || '{}') || {}; } catch (e) { return {}; } }

  async function login(user, pw) {
    if (!supported()) return { ok: false, msg: 'This browser blocks secure password checks. Use https and a current browser.' };
    const f = failState();
    if (f.until && f.until > Date.now()) return { ok: false, locked: true, wait: Math.ceil((f.until - Date.now()) / 1000) };
    const acc = getAcc();
    if (!acc) return { ok: false, msg: 'No account on this browser yet.' };
    // Always do the expensive derivation so timing doesn't reveal whether the username exists.
    const hash = await derive(String(pw || ''), unb64(acc.salt), acc.iter);
    const good = same(hash, unb64(acc.hash)) && normUser(user) === acc.user;
    if (good) { PF.store.lsDel(FAIL); startSession(acc.user); return { ok: true }; }
    const n = (f.n || 0) + 1;
    const next = { n };
    if (n >= 5) next.until = Date.now() + Math.min(900, 30 * Math.pow(2, n - 5)) * 1000;
    PF.store.lsSet(FAIL, JSON.stringify(next));
    return { ok: false, msg: 'Incorrect username or password.', locked: !!next.until, wait: next.until ? Math.ceil((next.until - Date.now()) / 1000) : 0 };
  }

  async function changePassword(oldPw, newPw) {
    const acc = getAcc();
    if (!acc || !getSess()) throw new Error('Please log in again.');
    const hash = await derive(String(oldPw || ''), unb64(acc.salt), acc.iter);
    if (!same(hash, unb64(acc.hash))) throw new Error('Your current password is incorrect.');
    const c = checkPassword(newPw, acc.user);
    if (!c.ok) throw new Error(c.msg);
    const salt = crypto.getRandomValues(new Uint8Array(16));
    const nh = await derive(newPw, salt, ITER);
    acc.salt = b64(salt); acc.hash = b64(nh); acc.iter = ITER;
    PF.store.lsSet(ACC, JSON.stringify(acc));
    return true;
  }

  function requireSession() {
    if (getSess()) return getSess();
    const here = location.pathname.split('/').pop() || 'index.html';
    location.replace('login.html?next=' + encodeURIComponent(here));
    return null;
  }
  const safeNext = (n) => (/^[a-z-]+\.html$/.test(n || '') && n !== 'login.html' ? n : 'index.html');

  function exportBackup() {
    return JSON.stringify({ kind: 'portfolio-backup', v: 1, exportedAt: new Date().toISOString(), account: getAcc(), data: PF.store.load() }, null, 1);
  }
  function restoreBackup(text) {
    let j;
    try { j = JSON.parse(text); } catch (e) { throw new Error('That file is not a valid backup.'); }
    if (!j || j.kind !== 'portfolio-backup' || !j.data) throw new Error('That file is not a portfolio backup.');
    const a = j.account;
    if (a) {
      const okAcc = a && typeof a.user === 'string' && USER_RE.test(a.user) && typeof a.salt === 'string' && typeof a.hash === 'string' && Number.isInteger(a.iter) && a.iter >= 100000 && a.iter <= 5000000;
      if (!okAcc) throw new Error('The account details in this backup are damaged.');
      try { unb64(a.salt); unb64(a.hash); } catch (e) { throw new Error('The account details in this backup are damaged.'); }
      PF.store.lsSet(ACC, JSON.stringify({ user: a.user, salt: a.salt, hash: a.hash, iter: a.iter, created: a.created || '' }));
    }
    PF.store.save(PF.store.normalize(j.data));
    PF.store.lsDel(FAIL);
    return !!a;
  }
  function wipeAll() { PF.store.lsDel(ACC); PF.store.lsDel(FAIL); PF.store.remove(); PF.store.lsDel('pf_cfg'); logout(); try { sessionStorage.removeItem('pf_token'); } catch (e) { /* ignore */ } }

  PF.auth = {
    supported, hasAccount: () => !!getAcc(), username: () => (getAcc() || {}).user || '', hasSession: () => !!getSess(),
    createAccount, login, logout, touch, requireSession, changePassword, checkPassword, safeNext, exportBackup, restoreBackup, wipeAll, normUser
  };
})();
