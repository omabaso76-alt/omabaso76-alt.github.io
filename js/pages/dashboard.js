(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc;
  const d = PF.store.load();
  const published = !!d.meta.publishedAt;
  const ins = PF.insights.compute(d, published);
  const changed = published && d.meta.publishedHash !== PF.store.contentHash(d);
  const first = (d.profile.name || '').split(/\s+/)[0];
  PF.shell.head(first ? 'Hello, ' + first : 'Welcome', 'Build a portfolio that shows your career at its best.');

  const blank = PF.store.isBlank(d);
  const nextHref = blank ? 'import.html' : ins.next ? ins.next.href : 'publish.html';
  const nextLabel = blank ? 'Import your CV' : ins.next ? ins.next.label : changed ? 'Publish your latest changes' : 'Your portfolio is in great shape';
  const b = ins.bullets;
  const pct = b.total ? Math.round((100 * b.nums) / b.total) : 0;

  PF.shell.main.insertAdjacentHTML('beforeend',
    '<section class="card hero-card"><div class="ring" style="--p:' + ins.score + '" role="img" aria-label="Portfolio strength ' + ins.score + ' percent"><div>' + ins.score + '</div></div>' +
    '<div class="grow"><h2>Portfolio strength</h2><p class="muted" style="margin:.3rem 0 1rem">' + (blank ? 'Start by importing your CV. We will read it and build the first draft for you.' : 'Next best step: <b>' + esc(nextLabel) + '</b>.') + '</p>' +
    '<div class="row"><a class="btn primary" href="' + nextHref + '">' + esc(blank ? 'Import my CV' : 'Do it now') + '</a>' + (blank ? '' : '<a class="btn secondary" href="pdf.html">Download PDF</a>') +
    (published ? '<span class="badge ' + (changed ? 'warn' : 'ok') + '">' + (changed ? 'Unpublished changes' : 'Live and up to date') + '</span>' : '<span class="badge">Not published yet</span>') + '</div></div></section>' +

    '<div class="cols"><div class="stat"><b>' + d.experience.length + '</b><span>Roles</span></div><div class="stat"><b>' + U.yearsExperience(d.experience) + '</b><span>Years of experience</span></div><div class="stat"><b>' + d.skills.length + '</b><span>Skills</span></div><div class="stat"><b>' + (d.certifications.length + d.education.length) + '</b><span>Qualifications</span></div></div>' +

    '<div class="cols" style="align-items:start"><section class="card"><h2 style="margin-bottom:.8rem">Checklist</h2><ul class="checklist">' +
    ins.checks.map((c) => '<li class="' + (c.ok ? 'done' : '') + '"><a href="' + c.href + '"><span class="dot">✓</span><span>' + esc(c.label) + '</span></a></li>').join('') + '</ul></section>' +

    '<section class="card"><h2 style="margin-bottom:.4rem">Impact check</h2><p class="muted sm" style="margin-bottom:1rem">Recruiters skim. Achievements with numbers and strong verbs stand out.</p>' +
    (b.total ? '<div class="stack"><div><b>' + pct + '%</b> of your achievements include a number <span class="muted sm">(aim for 40%+)</span><div class="strength"><i style="width:' + pct + '%;background:' + (pct >= 40 ? 'var(--ok)' : 'var(--warn)') + '"></i></div></div>' +
      (b.weak.length ? '<div class="notice warn"><b>' + b.weak.length + ' weak opener' + (b.weak.length > 1 ? 's' : '') + '</b> (like “Responsible for…”). Start with a verb instead: Managed, Reduced, Verified.<ul>' + b.weak.slice(0, 4).map((w) => '<li><span class="muted">' + esc(w.where) + ':</span> ' + esc(w.text.slice(0, 90)) + (w.text.length > 90 ? '…' : '') + '</li>').join('') + '</ul><p style="margin-top:.6rem"><a href="experience.html">Rewrite them →</a></p></div>' : '<div class="notice ok">No weak openers found. Nice.</div>') + '</div>'
      : '<div class="empty">Add roles with achievements to see feedback here.</div>') + '</section></div>' +

    '<section class="card"><h2 style="margin-bottom:.4rem">Quick actions</h2><div class="row" style="margin-top:.8rem"><a class="btn secondary" href="import.html">Import / re-import CV</a><a class="btn secondary" href="interview.html">Answer a few questions</a><a class="btn secondary" href="design.html">Change the design</a><a class="btn secondary" href="pdf.html">Download PDF</a><a class="btn secondary" href="preview.html">Preview</a><a class="btn secondary" href="publish.html">Publish</a></div>' +
    '<p class="muted sm" style="margin-top:1rem">Last edited: ' + esc(U.fmtWhen(d.meta.updatedAt)) + ' · Last published: ' + esc(U.fmtWhen(d.meta.publishedAt)) + '</p></section>');
})();
