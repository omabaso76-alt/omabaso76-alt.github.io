(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc;
  PF.shell.head('Download your portfolio', 'Get your finished portfolio as a PDF to save on your phone or laptop and send to employers.');
  const d = PF.store.load();
  const ready = !!d.profile.name.trim() && d.experience.length > 0;
  const ins = PF.insights.compute(d, false);
  const todo = ins.checks.filter((c) => !c.ok && c.href !== 'publish.html').slice(0, 4);
  PF.shell.main.insertAdjacentHTML('beforeend',
    (ready ? '' : '<div class="notice warn">Your portfolio is empty. <a href="import.html">Import your CV</a> first, then come back here.</div>') +
    '<section class="card stack"><div><h2>Your portfolio PDF</h2><p class="muted sm" style="margin-top:.3rem">A designed, multi-page A4 document built from your CV and interview answers, in your chosen colour theme. Links inside it are clickable.</p></div>' +
    '<div class="grid">' + PF.ui.fieldHTML({ k: 'email', type: 'checkbox', label: 'Include my email address', cls: 'half' }, !!d.profile.email, 'pdf') + PF.ui.fieldHTML({ k: 'phone', type: 'checkbox', label: 'Include my phone number', cls: 'half' }, !!d.profile.phone, 'pdf') + '</div>' +
    '<div class="row"><button type="button" class="btn primary lg" id="dl"' + (ready ? '' : ' disabled') + '>Download PDF</button><button type="button" class="btn secondary" id="view"' + (ready ? '' : ' disabled') + '>Open to view</button></div><div class="err" id="perr" role="alert"></div>' +
    '<p class="muted sm">Strength score: <b>' + ins.score + '/100</b>. Change the colours on the <a href="design.html">Design</a> page.</p></section>' +
    (ready && todo.length ? '<section class="card stack"><div><h2>Make it even stronger first</h2><p class="muted sm" style="margin-top:.3rem">These quick improvements will show up in your PDF:</p></div><ul class="checklist">' + todo.map((c) => '<li><a href="' + c.href + '"><span class="dot">+</span><span>' + esc(c.label) + '</span></a></li>').join('') + '</ul><div><a class="btn ghost" href="interview.html">Answer the interview questions</a></div></section>' : ''));
  const $ = (id) => document.getElementById(id);
  const make = () => {
    const cur = PF.store.load();
    return PF.pdf.build(cur, { email: $('pdf-email').checked, phone: $('pdf-phone').checked });
  };
  const fname = () => ((d.profile.name || 'Portfolio').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-') || 'Portfolio') + '-Portfolio.pdf';
  $('dl').addEventListener('click', () => {
    $('perr').textContent = '';
    try { U.download(fname(), make(), 'application/pdf'); PF.ui.toast('PDF downloaded ✓', 'ok'); }
    catch (e) { $('perr').textContent = 'Sorry, the PDF could not be created: ' + e.message; }
  });
  $('view').addEventListener('click', () => {
    $('perr').textContent = '';
    try { const url = URL.createObjectURL(new Blob([make()], { type: 'application/pdf' })); const w = window.open(url, '_blank'); if (!w) location.href = url; setTimeout(() => URL.revokeObjectURL(url), 60000); }
    catch (e) { $('perr').textContent = 'Sorry, the PDF could not be created: ' + e.message; }
  });
})();
