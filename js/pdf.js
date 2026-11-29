// Dependency-free PDF writer: turns portfolio data into a styled, multi-page A4 PDF entirely in the browser.
(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const U = PF.util;
  const W = {
    h: [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584,761,556,556,222,556,333,1000,556,556,333,1000,667,333,1000,556,611,556,556,222,222,333,333,350,556,1000,333,1000,500,333,944,556,500,667,278,333,556,556,556,556,260,556,333,737,370,556,584,333,737,333,400,584,333,333,333,556,537,278,333,333,365,556,834,834,834,611,667,667,667,667,667,667,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,500,556,556,556,556,278,278,278,278,556,556,556,556,556,556,556,584,611,556,556,556,556,500,556,500],
    hb: [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584,761,556,556,278,556,500,1000,556,556,333,1000,667,333,1000,556,611,556,556,278,278,500,500,350,556,1000,333,1000,556,333,944,556,500,667,278,333,556,556,556,556,280,556,333,737,370,556,584,333,737,333,400,584,333,333,333,611,556,278,333,333,365,556,834,834,834,611,722,722,722,722,722,722,1000,722,667,667,667,667,278,278,278,278,722,722,778,778,778,778,778,584,778,722,722,722,722,667,667,611,556,556,556,556,556,556,889,556,556,556,556,556,278,278,278,278,611,611,611,611,611,611,611,584,611,611,611,611,611,556,611,556],
    tb: [250,333,555,500,500,1000,833,278,333,333,500,570,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,570,570,570,500,930,722,667,722,722,667,611,778,778,389,500,778,667,944,722,778,611,778,722,556,667,722,722,1000,722,722,667,333,278,333,581,500,333,500,556,444,556,444,333,500,556,278,333,556,278,833,556,500,556,556,444,389,333,556,500,722,500,500,444,394,220,394,520,761,500,556,333,500,500,1000,500,500,333,1000,556,333,1000,556,667,556,556,333,333,500,500,350,500,1000,333,1000,389,333,722,556,444,722,250,333,500,500,500,500,220,500,333,747,300,500,570,333,747,333,400,570,300,300,333,556,540,250,333,300,330,500,750,750,750,500,722,722,722,722,722,722,1000,722,667,667,667,667,389,389,389,389,722,722,778,778,778,778,778,570,778,722,722,722,722,722,611,556,500,500,500,500,500,500,722,444,444,444,444,444,278,278,278,278,500,556,500,500,500,500,500,570,500,556,556,556,556,500,556,500],
    ti: [250,333,420,500,500,833,778,214,333,333,500,675,250,333,250,278,500,500,500,500,500,500,500,500,500,500,333,333,675,675,675,500,920,611,611,667,722,611,611,722,722,333,444,667,556,833,667,722,611,722,611,500,556,722,611,833,611,556,556,389,278,389,422,500,333,500,500,444,500,444,278,500,500,278,278,444,278,722,500,500,500,500,389,389,278,500,444,667,444,444,389,400,275,400,541,761,500,556,333,500,556,889,500,500,333,1000,500,333,944,556,556,556,556,333,333,556,556,350,500,889,333,980,389,333,667,556,389,556,250,389,500,500,500,500,275,500,333,760,276,500,675,333,760,333,400,675,300,300,333,500,523,250,333,300,310,500,750,750,750,500,611,611,611,611,611,611,889,667,611,611,611,611,333,333,333,333,722,667,722,722,722,722,722,675,722,722,722,722,722,556,611,500,500,500,500,500,500,500,667,444,444,444,444,444,278,278,278,278,500,500,500,500,500,500,500,675,500,500,500,500,500,444,500,444]
  };
  const BASE = { h: 'Helvetica', hb: 'Helvetica-Bold', tb: 'Times-Bold', ti: 'Times-Italic' };
  const FK = ['h', 'hb', 'tb', 'ti'];
  const CP = { 0x20AC: 128, 0x201A: 130, 0x0192: 131, 0x201E: 132, 0x2026: 133, 0x2020: 134, 0x2021: 135, 0x02C6: 136, 0x2030: 137, 0x0160: 138, 0x2039: 139, 0x0152: 140, 0x017D: 142, 0x2018: 145, 0x2019: 146, 0x201C: 147, 0x201D: 148, 0x2022: 149, 0x2013: 150, 0x2014: 151, 0x02DC: 152, 0x2122: 153, 0x0161: 154, 0x203A: 155, 0x0153: 156, 0x017E: 158, 0x0178: 159 };
  const THEMES = {
    midnight: { bg: '#0a0e1a', hl: '#d4b26f', bar: '#b8943f', head: '#f3efe6', sub: '#b9c0d2' },
    ivory: { bg: '#0f5c4d', hl: '#f1dfa4', bar: '#0f5c4d', head: '#ffffff', sub: '#cfe6df' },
    royal: { bg: '#0e0a1f', hl: '#b8a0ff', bar: '#7c5cf0', head: '#f3f0fb', sub: '#b9b1d8' },
    copper: { bg: '#14100e', hl: '#dc9462', bar: '#c4733a', head: '#f6efe7', sub: '#b9ada1' }
  };
  const INK = '#1f2430', MUTED = '#5b6072', RULE = '#dedad0', CHIP = '#f2efe8', LINK = '#1d4ed8';

  // Text -> WinAnsi byte string (each char = one byte). Unsupported characters are simplified or dropped.
  function enc(s) {
    s = String(s == null ? '' : s).replace(/[\u2192\u21D2]/g, '->').replace(/\u2190/g, '<-').replace(/[\u00A0\u2009\u202F\u2007\t]/g, ' ')
      .replace(/[\u200B-\u200D\uFEFF]/g, '').replace(/\u2212/g, '-').replace(/[\u2010\u2011]/g, '-').replace(/[\r\n]+/g, ' ');
    let out = '';
    for (const ch of s) {
      const c = ch.codePointAt(0);
      if (c >= 32 && c <= 126) out += ch;
      else if (c >= 160 && c <= 255) out += String.fromCharCode(c);
      else if (CP[c]) out += String.fromCharCode(CP[c]);
      else if (c > 0xFFFF || c < 32 || (c >= 127 && c <= 159)) continue;
      else { const b = ch.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); const c2 = b.codePointAt(0); out += c2 >= 32 && c2 <= 126 ? String.fromCharCode(c2) : '?'; }
    }
    return out;
  }
  const hex = (s) => { let o = ''; for (let i = 0; i < s.length; i++) o += s.charCodeAt(i).toString(16).padStart(2, '0'); return o; };
  const utf16 = (s) => { let o = 'FEFF'; for (let i = 0; i < s.length; i++) o += s.charCodeAt(i).toString(16).padStart(4, '0'); return o; };
  const wid = (s, f, size) => { let t = 0; const w = W[f]; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); t += c >= 32 ? w[c - 32] || 556 : 0; } return (t * size) / 1000; };
  const num = (n) => (Math.round(n * 100) / 100).toString();
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return num(((n >> 16) & 255) / 255) + ' ' + num(((n >> 8) & 255) / 255) + ' ' + num((n & 255) / 255); };

  function wrap(s, f, size, maxW) {
    const words = enc(s).split(/ +/).filter(Boolean), lines = [];
    let cur = '';
    const push = () => { if (cur) lines.push(cur); cur = ''; };
    words.forEach((w) => {
      while (wid(w, f, size) > maxW) { // break very long words
        let k = w.length; while (k > 1 && wid(w.slice(0, k), f, size) > maxW) k--;
        push(); lines.push(w.slice(0, k)); w = w.slice(k);
      }
      const t = cur ? cur + ' ' + w : w;
      if (wid(t, f, size) <= maxW) cur = t; else { push(); cur = w; }
    });
    push();
    return lines;
  }
  function jpegInfo(b) {
    if (!b || b[0] !== 0xFF || b[1] !== 0xD8) return null;
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xFF) { i++; continue; }
      const m = b[i + 1];
      if (m === 0xFF) { i++; continue; }
      if (m >= 0xC0 && m <= 0xCF && m !== 0xC4 && m !== 0xC8 && m !== 0xCC) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8], n: b[i + 9] };
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
    return null;
  }
  const shortUrl = (u) => String(u).replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
  const uriSafe = (u) => encodeURI(String(u)).replace(/[()\\]/g, (c) => '%' + c.charCodeAt(0).toString(16).toUpperCase()).replace(/[^\x21-\x7E]/g, '');

  function build(d, opt) {
    opt = opt || {};
    const th = THEMES[d.design && d.design.theme] || THEMES.midnight;
    const p = d.profile;
    const PW = 595.28, PH = 841.89, M = 46, CW = PW - 2 * M, BOTTOM = PH - 56;
    const pages = [];
    let pg = null, y = 0;
    const newPage = () => {
      pg = { ops: [], links: [] }; pages.push(pg); y = M;
      if (pages.length > 1) { fillRect(0, 0, PW, 7, th.bg); fillRect(0, 7, PW, 1.5, th.hl); y = M - 6; }
    };
    const ops = (s) => pg.ops.push(s);
    function fillRect(x, top, w, h, col) { ops(rgb(col) + ' rg ' + num(x) + ' ' + num(PH - top - h) + ' ' + num(w) + ' ' + num(h) + ' re f'); }
    function rrPath(x, top, w, h, r) {
      const k = 0.5523 * r, b = PH - top - h, R = x + w, T = b + h;
      return num(x + r) + ' ' + num(b) + ' m ' + num(R - r) + ' ' + num(b) + ' l ' + num(R - r + k) + ' ' + num(b) + ' ' + num(R) + ' ' + num(b + r - k) + ' ' + num(R) + ' ' + num(b + r) + ' c ' +
        num(R) + ' ' + num(T - r) + ' l ' + num(R) + ' ' + num(T - r + k) + ' ' + num(R - r + k) + ' ' + num(T) + ' ' + num(R - r) + ' ' + num(T) + ' c ' +
        num(x + r) + ' ' + num(T) + ' l ' + num(x + r - k) + ' ' + num(T) + ' ' + num(x) + ' ' + num(T - r + k) + ' ' + num(x) + ' ' + num(T - r) + ' c ' +
        num(x) + ' ' + num(b + r) + ' l ' + num(x) + ' ' + num(b + r - k) + ' ' + num(x + r - k) + ' ' + num(b) + ' ' + num(x + r) + ' ' + num(b) + ' c h';
    }
    function fillRound(x, top, w, h, r, col) { ops(rgb(col) + ' rg ' + rrPath(x, top, w, h, r) + ' f'); }
    function hline(x1, x2, top, col, wd) { ops(rgb(col) + ' RG ' + num(wd || 0.7) + ' w ' + num(x1) + ' ' + num(PH - top) + ' m ' + num(x2) + ' ' + num(PH - top) + ' l S'); }
    function text(x, base, s, f, size, col) { if (!s) return; ops('BT /F' + (FK.indexOf(f) + 1) + ' ' + num(size) + ' Tf ' + rgb(col) + ' rg ' + num(x) + ' ' + num(PH - base) + ' Td <' + hex(s) + '> Tj ET'); }
    function link(x, top, w, h, uri) { if (uri) pg.links.push({ x, y: PH - top - h, w, h, uri }); }
    const ensure = (h) => { if (y + h > BOTTOM) newPage(); };

    function para(s, f, size, lead, col, x, w) {
      wrap(s, f, size, w).forEach((ln) => { ensure(lead); text(x, y + size, ln, f, size, col); y += lead; });
    }
    // Items separated by a bullet, wrapped over rows; items may carry links.
    function inline(items, x, w, f, size, lead, col, lcol) {
      const sep = ' ' + String.fromCharCode(149) + ' ', sw = wid(sep, f, size);
      let cx = x;
      items.forEach((it, i) => {
        const t = enc(it.t), tw = wid(t, f, size);
        if (cx > x && cx + tw > x + w) { cx = x; y += lead; }
        text(cx, y + size, t, f, size, it.uri ? lcol || col : col);
        if (it.uri) link(cx, y, tw, size + 2, it.uri);
        cx += tw;
        if (i < items.length - 1) { const nx = enc(items[i + 1].t); if (cx + sw + wid(nx, f, size) > x + w) { /* wrap before next */ } else { text(cx, y + size, sep, f, size, col); cx += sw; } }
      });
      y += lead;
    }

    newPage();
    // ---------- cover header ----------
    const bandIdx = pg.ops.length; ops('');
    let photo = null;
    const m = /^data:image\/jpeg;base64,([A-Za-z0-9+/=]+)$/.exec(p.photo || '');
    if (m) { try { const bin = atob(m[1]); const bytes = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i); const inf = jpegInfo(bytes); if (inf && (inf.n === 3 || inf.n === 1)) photo = { bytes, w: inf.w, h: inf.h, n: inf.n }; } catch (e) { photo = null; } }
    const PS = 104, textW = CW - (photo ? PS + 22 : 0);
    let hy = 42;
    let nameSize = 32, nameLines = wrap(p.name || 'Portfolio', 'tb', nameSize, textW);
    while (nameLines.length > 2 && nameSize > 20) { nameSize -= 2; nameLines = wrap(p.name, 'tb', nameSize, textW); }
    nameLines.forEach((ln) => { text(M, hy + nameSize, ln, 'tb', nameSize, th.head); hy += nameSize * 1.12; });
    hy += 6;
    if (p.headline) wrap(p.headline, 'h', 12.5, textW).forEach((ln) => { text(M, hy + 12, ln, 'h', 12.5, th.hl); hy += 17; });
    hy += 8;
    const contact = [];
    if (p.email && opt.email !== false) contact.push({ t: p.email, uri: 'mailto:' + uriSafe(p.email) });
    if (p.phone && opt.phone !== false) { const tel = U.telHref ? U.telHref(p.phone) : ''; contact.push({ t: p.phone, uri: tel ? 'tel:' + uriSafe(String(tel).replace(/^tel:/, '')) : '' }); }
    if (p.location) contact.push({ t: p.location });
    const saveY = y; y = hy; if (contact.length) inline(contact, M, textW, 'h', 9.5, 14, th.sub, th.head); hy = y;
    const links = [];
    [['LinkedIn', p.links && p.links.linkedin], ['GitHub', p.links && p.links.github], ['Website', p.links && p.links.website]].forEach((a) => { const u = a[1] && U.safeUrl(a[1]); if (u) links.push({ t: shortUrl(u), uri: uriSafe(u) }); });
    y = hy; if (links.length) inline(links, M, textW, 'h', 9.5, 14, th.sub, th.head); hy = y; y = saveY;
    let bandH = Math.max(hy + 26, photo ? 34 + PS + 30 : 0, 140);
    pg.ops[bandIdx] = rgb(th.bg) + ' rg 0 ' + num(PH - bandH) + ' ' + num(PW) + ' ' + num(bandH) + ' re f ' + rgb(th.hl) + ' rg 0 ' + num(PH - bandH - 3) + ' ' + num(PW) + ' 3 re f';
    if (photo) {
      const px = PW - M - PS, ptop = Math.max(34, (bandH - PS) / 2), rad = p.photoShape === 'rounded' || (d.design && d.design.photoShape === 'rounded') ? 18 : PS / 2;
      ops('q ' + rrPath(px, ptop, PS, PS, rad) + ' W n ' + num(PS) + ' 0 0 ' + num(PS) + ' ' + num(px) + ' ' + num(PH - ptop - PS) + ' cm /Im1 Do Q');
      ops(rgb(th.hl) + ' RG 1.6 w ' + rrPath(px, ptop, PS, PS, rad) + ' S');
    }
    y = bandH + 26;

    // ---------- sections ----------
    function heading(t) {
      ensure(120); y += 8;
      fillRect(M, y + 2, 4, 16, th.bar);
      text(M + 13, y + 15, enc(t), 'tb', 16, INK);
      hline(M, PW - M, y + 26, RULE, 0.8);
      y += 38;
    }
    const years = U.yearsExperience(d.experience);
    const SEC = {
      highlights() {
        let items = d.highlights.filter((h) => h.value && h.label).slice(0, 4);
        if (!items.length) { if (years > 0) items.push({ value: years + '+', label: 'Years of experience' }); if (d.experience.length > 1) items.push({ value: String(d.experience.length), label: 'Roles held' }); if (d.skills.length >= 4) items.push({ value: String(d.skills.length), label: 'Skills' }); }
        if (!items.length) return;
        ensure(86); const gap = 10, bw = (CW - gap * (items.length - 1)) / items.length;
        items.forEach((it, i) => {
          const x = M + i * (bw + gap);
          fillRound(x, y, bw, 74, 6, CHIP); fillRect(x, y + 6, 3, 62, th.bar);
          let sz = 25, v = enc(it.value); while (wid(v, 'tb', sz) > bw - 26 && sz > 12) sz--;
          text(x + 14, y + 12 + sz * 0.85, v, 'tb', sz, INK);
          wrap(it.label, 'h', 8.8, bw - 26).slice(0, 2).forEach((ln, j) => text(x + 14, y + 52 + j * 11, ln, 'h', 8.8, MUTED));
        });
        y += 74 + 16;
      },
      about() {
        const paras = U.paras(p.bio);
        const meta = [];
        if (p.strengths && p.strengths.length) meta.push(['Core strengths', p.strengths.join(', ')]);
        if (p.openTo) meta.push(['Open to', p.openTo]);
        if (p.availability) meta.push(['Availability', p.availability]);
        if (!paras.length && !meta.length) return;
        heading('Profile');
        paras.forEach((t) => { para(t, 'h', 10.5, 15.5, INK, M, CW); y += 5; });
        meta.forEach((a) => { ensure(18); text(M, y + 10, enc(a[0] + ':'), 'hb', 10, INK); const lx = M + wid(enc(a[0] + ':'), 'hb', 10) + 6; const lines = wrap(a[1], 'h', 10, CW - (lx - M)); lines.forEach((ln, i) => { ensure(15); text(lx, y + 10, ln, 'h', 10, INK); y += 15; }); y += 1; });
        y += 6;
      },
      experience() {
        if (!d.experience.length) return;
        heading('Experience');
        d.experience.forEach((e) => {
          const dates = enc(U.dateLabel(e)), dw = dates ? wid(dates, 'h', 9.5) : 0;
          const rl = wrap(e.role || 'Role', 'hb', 11.5, CW - dw - 14);
          ensure(rl.length * 15 + 44);
          const top = y;
          rl.forEach((ln) => { text(M, y + 11.5, ln, 'hb', 11.5, INK); y += 15; });
          if (dates) text(PW - M - dw, top + 11, dates, 'h', 9.5, MUTED);
          const sub = [e.company, e.location].filter(Boolean).join('  ' + String.fromCharCode(149) + '  ');
          if (sub) { text(M, y + 10, enc(sub), 'h', 10, MUTED); y += 15; }
          if (e.summary) { y += 2; para(e.summary, 'ti', 10, 14, MUTED, M, CW); }
          y += 3;
          e.bullets.forEach((b) => {
            const ls = wrap(b, 'h', 10, CW - 16);
            ensure(14 * Math.min(2, ls.length) + 2);
            text(M + 3, y + 10, String.fromCharCode(149), 'h', 10, th.bar);
            ls.forEach((ln) => { ensure(13.5); text(M + 16, y + 10, ln, 'h', 10, INK); y += 13.5; });
            y += 2.5;
          });
          y += 11;
        });
      },
      skills() {
        const groups = [];
        d.skills.forEach((s) => { const g = s.group || ''; let o = groups.find((x) => x.n === g); if (!o) groups.push((o = { n: g, a: [] })); o.a.push(s.name); });
        if (d.languages.length) groups.push({ n: 'Languages', a: d.languages.map((l) => l.name + (l.level ? ' (' + l.level + ')' : '')) });
        if (!groups.length) return;
        heading('Skills');
        groups.forEach((g) => {
          ensure(50);
          if (g.n) { text(M, y + 9, enc(g.n.toUpperCase()), 'hb', 8.5, MUTED); y += 16; }
          const sz = 9.5, ch = 21, gap = 6; let cx = M;
          g.a.forEach((s) => {
            const t = enc(s), w = wid(t, 'h', sz) + 18;
            if (cx > M && cx + w > PW - M) { cx = M; y += ch + gap; ensure(ch + 4); }
            fillRound(cx, y, w, ch, 10.5, CHIP); text(cx + 9, y + 14.2, t, 'h', sz, INK); cx += w + gap;
          });
          y += ch + 14;
        });
      },
      projects() {
        if (!d.projects.length) return;
        heading('Projects');
        d.projects.forEach((e) => {
          ensure(60);
          wrap(e.title || 'Project', 'hb', 11.5, CW).forEach((ln) => { text(M, y + 11.5, ln, 'hb', 11.5, INK); y += 15; });
          if (e.summary) para(e.summary, 'h', 10, 14, INK, M, CW);
          if (e.result) { ensure(16); const lab = 'Result: '; text(M, y + 10, lab, 'hb', 10, th.bar); const lx = M + wid(lab, 'hb', 10); const ls = wrap(e.result, 'ti', 10, CW - (lx - M)); ls.forEach((ln) => { ensure(14); text(lx, y + 10, ln, 'ti', 10, INK); y += 14; }); }
          const u = e.link && U.safeUrl(e.link);
          if (u) { ensure(16); const t = enc(shortUrl(u)); text(M, y + 10, t, 'h', 9.5, LINK); link(M, y, wid(t, 'h', 9.5), 12, uriSafe(u)); y += 14; }
          y += 9;
        });
      },
      education() {
        if (!d.education.length && !d.certifications.length) return;
        heading('Education & certifications');
        d.education.forEach((e) => {
          ensure(46);
          const yr = enc(e.year), yw = yr ? wid(yr, 'h', 9.5) : 0, top = y;
          wrap(e.qualification, 'hb', 11, CW - yw - 14).forEach((ln) => { text(M, y + 11, ln, 'hb', 11, INK); y += 15; });
          if (yr) text(PW - M - yw, top + 11, yr, 'h', 9.5, MUTED);
          if (e.institution) { text(M, y + 10, enc(e.institution), 'h', 10, MUTED); y += 15; }
          if (e.details) para(e.details, 'h', 9.5, 13.5, MUTED, M, CW);
          y += 8;
        });
        if (d.certifications.length) {
          ensure(40);
          text(M, y + 9, 'CERTIFICATIONS', 'hb', 8.5, MUTED); y += 17;
          d.certifications.forEach((c) => {
            const right = enc([c.issuer, c.year].filter(Boolean).join('  ' + String.fromCharCode(149) + '  ')), rw = right ? wid(right, 'h', 9.5) : 0;
            const ls = wrap(c.name, 'hb', 10, CW - rw - 14); ensure(ls.length * 14 + 4);
            const top = y; ls.forEach((ln) => { text(M, y + 10, ln, 'hb', 10, INK); y += 14; });
            if (right) text(PW - M - rw, top + 10, right, 'h', 9.5, MUTED);
            y += 3;
          });
        }
        y += 6;
      },
      contact() {
        const rows = [];
        if (p.email && opt.email !== false) rows.push(['Email', p.email, 'mailto:' + uriSafe(p.email)]);
        if (p.phone && opt.phone !== false) { const tel = U.telHref ? U.telHref(p.phone) : ''; rows.push(['Phone', p.phone, tel ? 'tel:' + uriSafe(String(tel).replace(/^tel:/, '')) : '']); }
        [['LinkedIn', p.links && p.links.linkedin], ['GitHub', p.links && p.links.github], ['Website', p.links && p.links.website]].forEach((a) => { const u = a[1] && U.safeUrl(a[1]); if (u) rows.push([a[0], shortUrl(u), uriSafe(u)]); });
        if (p.location) rows.push(['Location', p.location, '']);
        if (!rows.length) return;
        heading('Get in touch');
        rows.forEach((r) => { ensure(18); text(M, y + 10, enc(r[0]), 'hb', 10, MUTED); const t = enc(r[1]); text(M + 70, y + 10, t, 'h', 10.5, r[2] ? LINK : INK); if (r[2]) link(M + 70, y, wid(t, 'h', 10.5), 13, r[2]); y += 18; });
      }
    };
    (d.design.sections || []).forEach((s) => { if (s.visible !== false && SEC[s.key]) SEC[s.key](); });

    // ---------- footers ----------
    const total = pages.length, who = enc(p.name || 'Portfolio');
    pages.forEach((pgx, i) => {
      pg = pgx;
      hline(M, PW - M, PH - 36, RULE, 0.6);
      text(M, PH - 24, who + '  ' + String.fromCharCode(149) + '  Portfolio', 'h', 8, MUTED);
      const t = 'Page ' + (i + 1) + ' of ' + total; text(PW - M - wid(t, 'h', 8), PH - 24, t, 'h', 8, MUTED);
    });

    // ---------- assemble PDF ----------
    const objs = {};
    let nextId = 9;
    const tb = (s) => { const b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i) & 255; return b; };
    const pageIds = [];
    pages.forEach((pgx) => {
      pgx.pid = nextId++; pgx.cid = nextId++; pgx.aids = pgx.links.map(() => nextId++); pageIds.push(pgx.pid);
    });
    objs[1] = ['<< /Type /Catalog /Pages 2 0 R >>'];
    objs[2] = ['<< /Type /Pages /Count ' + pages.length + ' /Kids [' + pageIds.map((i) => i + ' 0 R').join(' ') + '] >>'];
    FK.forEach((k, i) => { objs[3 + i] = ['<< /Type /Font /Subtype /Type1 /BaseFont /' + BASE[k] + ' /Encoding /WinAnsiEncoding >>']; });
    const now = new Date(), z = (n) => String(n).padStart(2, '0');
    const stamp = 'D:' + now.getUTCFullYear() + z(now.getUTCMonth() + 1) + z(now.getUTCDate()) + z(now.getUTCHours()) + z(now.getUTCMinutes()) + z(now.getUTCSeconds()) + 'Z';
    objs[7] = ['<< /Title <' + utf16((p.name || 'Portfolio') + ' - Portfolio') + '> /Author <' + utf16(p.name || '') + '> /Producer (Portfolio Studio) /CreationDate (' + stamp + ') >>'];
    if (photo) objs[8] = ['<< /Type /XObject /Subtype /Image /Width ' + photo.w + ' /Height ' + photo.h + ' /ColorSpace /' + (photo.n === 1 ? 'DeviceGray' : 'DeviceRGB') + ' /BitsPerComponent 8 /Filter /DCTDecode /Length ' + photo.bytes.length + ' >>\nstream\n', photo.bytes, '\nendstream'];
    else objs[8] = ['null'];
    pages.forEach((pgx) => {
      const content = pgx.ops.join('\n');
      objs[pgx.cid] = ['<< /Length ' + content.length + ' >>\nstream\n' + content + '\nendstream'];
      objs[pgx.pid] = ['<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ' + num(PW) + ' ' + num(PH) + '] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R /F4 6 0 R >>' + (photo ? ' /XObject << /Im1 8 0 R >>' : '') + ' >> /Contents ' + pgx.cid + ' 0 R' + (pgx.aids.length ? ' /Annots [' + pgx.aids.map((a) => a + ' 0 R').join(' ') + ']' : '') + ' >>'];
      pgx.links.forEach((l, i) => { objs[pgx.aids[i]] = ['<< /Type /Annot /Subtype /Link /Rect [' + num(l.x) + ' ' + num(l.y) + ' ' + num(l.x + l.w) + ' ' + num(l.y + l.h) + '] /Border [0 0 0] /A << /S /URI /URI (' + l.uri + ') >> >>']; });
    });
    const parts = [], offs = [];
    let len = 0;
    const put = (x) => { const b = typeof x === 'string' ? tb(x) : x; parts.push(b); len += b.length; };
    put('%PDF-1.4\n%\u00e2\u00e3\u00cf\u00d3\n');
    const maxId = nextId - 1;
    for (let id = 1; id <= maxId; id++) {
      offs[id] = len; put(id + ' 0 obj\n'); objs[id].forEach(put); put('\nendobj\n');
    }
    const xr = len;
    put('xref\n0 ' + (maxId + 1) + '\n0000000000 65535 f \n');
    for (let id = 1; id <= maxId; id++) put(String(offs[id]).padStart(10, '0') + ' 00000 n \n');
    put('trailer\n<< /Size ' + (maxId + 1) + ' /Root 1 0 R /Info 7 0 R >>\nstartxref\n' + xr + '\n%%EOF\n');
    const out = new Uint8Array(len); let o = 0;
    parts.forEach((b) => { out.set(b, o); o += b.length; });
    return out;
  }

  PF.pdf = { build, enc, wid };
})();
