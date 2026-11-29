(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc, C = PF.config.cdn;
  PF.shell.head('Import your CV', 'Upload your CV and we will build a first draft of your portfolio from it. You review everything before it is saved.');

  const MAX = 10 * 1024 * 1024;
  PF.shell.main.insertAdjacentHTML('beforeend',
    '<section class="card" id="up"><label class="drop" id="drop" for="file"><b>Drop your CV here, or click to choose</b><span class="muted">PDF, Word (.docx) or plain text · up to 10 MB</span><input id="file" type="file" accept=".pdf,.docx,.txt,.md,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"></label>' +
    '<div class="err" id="uerr" role="alert" style="margin-top:.8rem"></div><div id="busy" class="muted" hidden style="margin-top:.8rem">Reading your CV…</div>' +
    '<details style="margin-top:1.2rem"><summary class="muted" style="cursor:pointer">Or paste your CV text instead</summary><div class="stack" style="margin-top:.8rem"><textarea id="paste" rows="9" placeholder="Paste the text of your CV here…"></textarea><div><button type="button" class="btn secondary" id="pbtn">Analyse pasted text</button></div></div></details>' +
    '<p class="muted sm" style="margin-top:1.2rem">🔒 Your CV is read inside your browser and is never uploaded to a server. ID numbers, birth dates and referee details are skipped automatically.</p></section>' +
    '<section id="review" hidden></section>');
  const $ = (id) => document.getElementById(id);

  // ---- file readers ----
  function loadScript(urls) {
    return new Promise((resolve, reject) => {
      let i = 0;
      const next = () => {
        if (i >= urls.length) return reject(new Error('loadfail'));
        const s = document.createElement('script');
        s.src = urls[i++]; s.onload = () => (globalThis.JSZip ? resolve(globalThis.JSZip) : next()); s.onerror = () => { s.remove(); next(); };
        document.head.appendChild(s);
      };
      next();
    });
  }
  async function loadPdfjs() {
    if (PF._pdfjs) return PF._pdfjs;
    for (const base of C.pdf) {
      try {
        const lib = await import(base + 'legacy/build/pdf.min.mjs');
        const txt = await (await fetch(base + 'legacy/build/pdf.worker.min.mjs')).text();
        lib.GlobalWorkerOptions.workerSrc = URL.createObjectURL(new Blob([txt], { type: 'text/javascript' }));
        return (PF._pdfjs = lib);
      } catch (e) { /* try next CDN */ }
    }
    throw new Error('pdflib');
  }
  function linesFromItems(items) {
    const rows = [];
    items.forEach((it) => {
      if (!it.str || !it.str.trim()) return;
      const x = it.transform[4], y = it.transform[5], h = it.height || 10;
      let r = rows.find((q) => Math.abs(q.y - y) <= Math.max(2, h * 0.45));
      if (!r) rows.push((r = { y, parts: [] }));
      r.parts.push({ x, w: it.width || 0, s: it.str });
    });
    rows.sort((a, b) => b.y - a.y);
    return rows.map((r) => {
      r.parts.sort((a, b) => a.x - b.x);
      let s = '', prev = null;
      r.parts.forEach((p) => {
        if (prev) { const gap = p.x - (prev.x + prev.w); if (gap > 14) s += '  '; else if (gap > 1 && !/\s$/.test(s) && !/^\s/.test(p.s)) s += ' '; }
        s += p.s; prev = p;
      });
      return s.trim();
    }).filter(Boolean).join('\n');
  }
  async function pdfText(buf) {
    const lib = await loadPdfjs();
    const doc = await lib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise;
    const out = [];
    for (let p = 1; p <= Math.min(doc.numPages, 6); p++) { const pg = await doc.getPage(p); out.push(linesFromItems((await pg.getTextContent()).items)); }
    return out.join('\n');
  }
  async function docxText(buf) {
    const Z = globalThis.JSZip || (await loadScript(C.jszip));
    const zip = await Z.loadAsync(buf);
    const names = Object.keys(zip.files).filter((n) => /^word\/(header\d*|document)\.xml$/.test(n)).sort((a, b) => (/header/.test(b) ? 1 : 0) - (/header/.test(a) ? 1 : 0));
    if (!names.includes('word/document.xml')) throw new Error('baddocx');
    const lines = [];
    for (const n of names) {
      const doc = new DOMParser().parseFromString(await zip.files[n].async('string'), 'application/xml');
      if (doc.getElementsByTagName('parsererror').length) throw new Error('baddocx');
      const own = (p) => { let s = ''; (function w(node) { for (const c of node.childNodes) { if (c.nodeType !== 1) continue; const ln = c.localName; if (ln === 'p' || ln === 'Fallback') continue; if (ln === 't') s += c.textContent; else if (ln === 'tab') s += '\t'; else if (ln === 'br' || ln === 'cr') s += '\n'; else w(c); } })(p); return s; };
      [...doc.getElementsByTagNameNS('*', 'p')].forEach((p) => {
        for (let a = p.parentNode; a && a.nodeType === 1; a = a.parentNode) if (a.localName === 'Fallback') return;
        const t = own(p).trim();
        if (!t) return;
        lines.push((p.getElementsByTagNameNS('*', 'numPr').length ? '• ' : '') + t);
      });
    }
    return lines.join('\n');
  }
  async function readFile(file) {
    const name = file.name.toLowerCase();
    if (file.size > MAX) throw new Error('That file is over 10 MB. Export a smaller version of your CV.');
    if (/\.(txt|md)$/.test(name) || file.type === 'text/plain') return file.text();
    if (/\.docx$/.test(name)) { try { return await docxText(await file.arrayBuffer()); } catch (e) { throw new Error(e.message === 'loadfail' ? 'Could not load the Word reader (are you offline?). Paste your CV text below instead.' : 'That Word file could not be read. Make sure it is a .docx (not .doc), or paste the text below.'); } }
    if (/\.pdf$/.test(name) || file.type === 'application/pdf') {
      try { return await pdfText(await file.arrayBuffer()); } catch (e) {
        throw new Error(e.message === 'pdflib' ? 'Could not load the PDF reader (are you offline?). Try a .docx, or paste your CV text below.' : 'That PDF could not be read. It may be password-protected or damaged. Try exporting it again, or paste the text below.');
      }
    }
    if (/\.doc$/.test(name)) throw new Error('Old .doc files are not supported. Save it as .docx or PDF first.');
    throw new Error('Unsupported file type. Use PDF, .docx or .txt.');
  }

  // ---- review ----
  let parsed = null;
  async function analyse(text) {
    $('uerr').textContent = '';
    if (String(text).replace(/\s/g, '').length < 60) { $('uerr').textContent = 'There is almost no readable text. If this is a scanned image PDF, paste the text instead (scans cannot be read in your browser).'; return; }
    parsed = PF.cv.parse(String(text).slice(0, 200000));
    if (parsed.empty) { $('uerr').textContent = parsed.warnings[0]; return; }
    showReview();
  }
  function showReview() {
    const cur = PF.store.load();
    const hasData = !PF.store.isBlank(cur);
    const p = parsed.profile;
    const row = (k, v) => (v ? '<tr><th>' + k + '</th><td>' + esc(v) + '</td></tr>' : '');
    const sec = (id, title, n, body) => '<div class="card"><label class="check"><input type="checkbox" id="inc-' + id + '"' + (n ? ' checked' : ' disabled') + '><span><b>' + title + '</b> <span class="badge">' + n + ' found</span></span></label>' + (n ? '<div class="scroll" style="margin-top:.8rem;overflow-x:auto">' + body + '</div>' : '<p class="muted sm" style="margin:.5rem 0 0 1.7rem">Nothing detected. You can add this later.</p>') + '</div>';
    $('review').hidden = false;
    $('review').className = 'stack review';
    $('review').innerHTML = '<div class="page-head"><h1 style="font-size:1.5rem">Review what we found</h1><p>Untick anything you do not want. You can edit every detail afterwards.</p></div>' +
      (parsed.warnings.length ? '<div class="notice warn"><ul>' + parsed.warnings.map((w) => '<li>' + esc(w) + '</li>').join('') + '</ul></div>' : '') +
      sec('profile', 'Profile & contact', [p.name, p.headline, p.email, p.phone, p.location, p.bio].filter(Boolean).length,
        '<table><tbody>' + row('Name', p.name) + row('Headline', p.headline) + row('Location', p.location) + row('Email', p.email) + row('Phone', p.phone) + row('LinkedIn', p.links.linkedin) + row('Bio', p.bio.length > 160 ? p.bio.slice(0, 160) + '…' : p.bio) + '</tbody></table><p class="muted sm" style="margin-top:.5rem">Phone stays private unless you choose to show it later.</p>') +
      sec('experience', 'Work experience', parsed.experience.length, '<table><thead><tr><th>Role</th><th>Company</th><th>Dates</th><th>Points</th></tr></thead><tbody>' + parsed.experience.map((e) => '<tr><td>' + esc(e.role) + '</td><td>' + esc(e.company) + '</td><td>' + esc(U.dateLabel(e)) + '</td><td>' + e.bullets.length + '</td></tr>').join('') + '</tbody></table>') +
      sec('education', 'Education', parsed.education.length, '<table><tbody>' + parsed.education.map((e) => '<tr><td>' + esc(e.qualification) + '</td><td>' + esc(e.institution) + '</td><td>' + esc(e.year) + '</td></tr>').join('') + '</tbody></table>') +
      sec('certifications', 'Certifications', parsed.certifications.length, '<table><tbody>' + parsed.certifications.map((e) => '<tr><td>' + esc(e.name) + '</td><td>' + esc(e.issuer) + '</td><td>' + esc(e.year) + '</td></tr>').join('') + '</tbody></table>') +
      sec('skills', 'Skills', parsed.skills.length, '<ul class="row" style="gap:.4rem">' + parsed.skills.map((s) => '<li class="badge">' + esc(s.name) + '</li>').join('') + '</ul>') +
      sec('languages', 'Languages', parsed.languages.length, '<ul class="row" style="gap:.4rem">' + parsed.languages.map((s) => '<li class="badge">' + esc(s.name + (s.level ? ' (' + s.level + ')' : '')) + '</li>').join('') + '</ul>') +
      sec('projects', 'Achievements / projects', parsed.projects.length, '<table><tbody>' + parsed.projects.map((e) => '<tr><td>' + esc(e.title) + '</td></tr>').join('') + '</tbody></table>') +
      (hasData ? '<div class="card"><h3 style="margin-bottom:.6rem">You already have portfolio content</h3><div class="stack"><label class="check"><input type="radio" name="mode" value="merge" checked><span><b>Add to it</b> <span class="muted">· keeps what you have, adds new items, never duplicates</span></span></label><label class="check"><input type="radio" name="mode" value="replace"><span><b>Replace the selected sections</b> <span class="muted">· overwrites them with the CV version</span></span></label></div></div>' : '') +
      '<div class="row"><button type="button" class="btn primary lg" id="apply">Save to my portfolio</button><button type="button" class="btn ghost" id="again">Start over</button></div>';
    $('review').scrollIntoView({ behavior: 'smooth', block: 'start' });
    $('again').addEventListener('click', () => { $('review').hidden = true; $('review').innerHTML = ''; parsed = null; window.scrollTo({ top: 0, behavior: 'smooth' }); });
    $('apply').addEventListener('click', async () => {
      const sections = {};
      ['profile', 'experience', 'education', 'certifications', 'skills', 'languages', 'projects'].forEach((k) => { const c = $('inc-' + k); sections[k] = !!(c && c.checked && !c.disabled); });
      if (!Object.values(sections).some(Boolean)) return PF.ui.toast('Tick at least one section to import.', 'error');
      const modeEl = document.querySelector('input[name=mode]:checked');
      const mode = modeEl ? modeEl.value : 'replace';
      if (mode === 'replace' && hasData && !(await PF.ui.confirm('The selected sections in your portfolio will be overwritten.', { title: 'Replace sections?', ok: 'Replace', danger: true }))) return;
      const saved = PF.store.update((d) => { PF.cv.merge(d, parsed, { mode, sections }); });
      if (!saved) return PF.ui.toast('Could not save: browser storage is full or blocked.', 'error');
      PF.ui.setDirty(false);
      $('review').innerHTML = '<div class="card"><h2>Imported ✓</h2><p class="muted" style="margin:.4rem 0 1.2rem">Your first draft is ready. Two quick things make it much stronger:</p><ol class="steps"><li><b>Answer a few questions</b> so we can write your headline, bio and headline numbers.</li><li><b>Check each role</b> and add numbers to your achievements.</li></ol><div class="row" style="margin-top:1.4rem"><a class="btn primary" href="interview.html">Start the interview</a><a class="btn secondary" href="experience.html">Review experience</a><a class="btn ghost" href="pdf.html">Download PDF</a></div></div>';
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  async function handle(file) {
    $('uerr').textContent = '';
    $('busy').hidden = false;
    try { await analyse(await readFile(file)); } catch (e) { $('uerr').textContent = e.message; } finally { $('busy').hidden = true; }
  }
  $('file').addEventListener('change', (e) => { const f = e.target.files[0]; e.target.value = ''; if (f) handle(f); });
  const drop = $('drop');
  ['dragenter', 'dragover'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach((ev) => drop.addEventListener(ev, (e) => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', (e) => { const f = e.dataTransfer && e.dataTransfer.files[0]; if (f) handle(f); });
  $('pbtn').addEventListener('click', () => analyse($('paste').value));
})();
