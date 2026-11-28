(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const clone = (o) => JSON.parse(JSON.stringify(o));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const DATE_RE = /^\d{4}(-(0[1-9]|1[0-2]))?$/;
  function validDate(s) {
    if (typeof s !== 'string' || !DATE_RE.test(s)) return false;
    const y = +s.slice(0, 4);
    return y >= 1950 && y <= 2100;
  }
  function fmtDate(s) {
    if (!validDate(s)) return '';
    return s.length === 4 ? s : MON[+s.slice(5) - 1] + ' ' + s.slice(0, 4);
  }
  function monthIdx(s, end) {
    const y = +s.slice(0, 4);
    return s.length === 7 ? y * 12 + (+s.slice(5) - 1) : y * 12 + (end ? 11 : 0);
  }
  function range(e, now) {
    if (!e || !validDate(e.start)) return null;
    const nowIdx = now.getFullYear() * 12 + now.getMonth();
    const s = monthIdx(e.start, false);
    let en;
    if (e.current) en = nowIdx;
    else if (validDate(e.end)) en = monthIdx(e.end, true);
    else en = s;
    if (en < s) return null;
    return [s, en];
  }
  function yearsExperience(list, now) {
    now = now || new Date();
    const r = (list || []).map((e) => range(e, now)).filter(Boolean).sort((a, b) => a[0] - b[0]);
    let total = 0, cur = null;
    for (const x of r) {
      if (!cur) cur = x.slice();
      else if (x[0] <= cur[1] + 1) cur[1] = Math.max(cur[1], x[1]);
      else { total += cur[1] - cur[0] + 1; cur = x.slice(); }
    }
    if (cur) total += cur[1] - cur[0] + 1;
    return Math.floor(total / 12);
  }
  function dateLabel(e) {
    const a = fmtDate(e.start);
    if (!a) return '';
    if (e.current) return a + ' – Present';
    const b = fmtDate(e.end);
    return b ? a + ' – ' + b : a;
  }
  function duration(e, now) {
    now = now || new Date();
    if (!e || !validDate(e.start) || e.start.length !== 7) return '';
    if (!e.current && !(validDate(e.end) && e.end.length === 7)) return '';
    const r = range(e, now);
    if (!r) return '';
    const m = r[1] - r[0] + 1;
    const y = Math.floor(m / 12), mo = m % 12;
    const parts = [];
    if (y) parts.push(y + (y === 1 ? ' yr' : ' yrs'));
    if (mo) parts.push(mo + (mo === 1 ? ' mo' : ' mos'));
    return parts.join(' ');
  }

  function safeUrl(u) {
    if (typeof u !== 'string') return '';
    u = u.trim();
    if (!u || u.length > 300) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u.replace(/^\/+/, '');
    try {
      const x = new URL(u);
      if (x.protocol !== 'https:' && x.protocol !== 'http:') return '';
      if (!x.hostname.includes('.')) return '';
      return x.href;
    } catch (e) { return ''; }
  }
  const EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;
  const isEmail = (s) => typeof s === 'string' && EMAIL_RE.test(s.trim());
  function telHref(p) {
    const d = String(p || '').replace(/[^\d+]/g, '');
    return d.replace(/\D/g, '').length >= 7 && d.length <= 16 ? 'tel:' + d : '';
  }
  function initials(name) {
    const w = String(name || '').trim().split(/\s+/).filter(Boolean);
    if (!w.length) return '·';
    return ((w[0][0] || '') + (w.length > 1 ? w[w.length - 1][0] : '')).toUpperCase();
  }
  function debounce(fn, ms) {
    let t;
    return function () { const a = arguments; clearTimeout(t); t = setTimeout(() => fn.apply(null, a), ms); };
  }
  function b64utf8(s) {
    const b = new TextEncoder().encode(s);
    let bin = '';
    for (let i = 0; i < b.length; i += 0x8000) bin += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return btoa(bin);
  }
  function hashStr(s) {
    let h = 0x811c9dc5;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h.toString(16).padStart(8, '0');
  }
  function download(name, text, type) {
    const url = URL.createObjectURL(new Blob([text], { type: type || 'application/json' }));
    const a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  }
  const paras = (s) => String(s || '').split(/\n{2,}/).map((x) => x.trim()).filter(Boolean);
  const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);
  const fmtWhen = (iso) => {
    if (!iso) return 'never';
    const d = new Date(iso);
    return isNaN(d) ? 'never' : d.toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
  };

  PF.util = { esc, uid, clone, validDate, fmtDate, yearsExperience, dateLabel, duration, safeUrl, isEmail, telHref, initials, debounce, b64utf8, hashStr, download, paras, cap, fmtWhen };
})();
