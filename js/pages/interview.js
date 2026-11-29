(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc;
  PF.shell.head('Portfolio interview', 'A few quick questions. Your answers become your headline, bio, headline numbers and a featured project. You can edit it all afterwards.');

  const STRENGTHS = ['Attention to detail', 'Accuracy', 'Confidentiality', 'Communication', 'Problem solving', 'Time management', 'Reliability', 'Compliance', 'Teamwork', 'Initiative', 'Data analysis', 'Client service', 'Organisation', 'Learning fast'];
  const OPEN = ['Full-time roles', 'Contract work', 'Remote work', 'Freelance projects', 'Internships'];
  const d0 = PF.store.load();
  const A = Object.assign({ role: d0.profile.headline.split(/[·|–—-]/)[0].trim() || (d0.experience[0] && d0.experience[0].role) || '', field: '', headline: d0.profile.headline, nums: d0.highlights.map((h) => ({ value: h.value, label: h.label })), achievement: '', pTitle: '', pDo: '', pRes: '', strengths: d0.profile.strengths.slice(), open: [], availability: d0.profile.availability, linkedin: d0.profile.links.linkedin, github: d0.profile.links.github, website: d0.profile.links.website, tone: 'professional', bio: d0.profile.bio, step: 0 }, d0.meta.interview || {});
  while (A.nums.length < 3) A.nums.push({ value: '', label: '' });
  const years = U.yearsExperience(d0.experience);
  let step = Math.max(+A.step || 0, 0);
  const main = PF.shell.main;
  main.insertAdjacentHTML('beforeend', '<section class="card q" id="q"></section>');
  const box = document.getElementById('q');
  const persist = U.debounce(() => { PF.store.update((d) => { d.meta.interview = Object.assign({}, A, { step }); }); }, 400);

  const input = (id, label, val, o) => PF.ui.fieldHTML(Object.assign({ k: id, label }, o || {}), val, 'iv');
  const STEPS = [
    { t: 'What kind of role are you aiming for?', sub: 'This sets the tone of your headline and bio.', html: () => '<div class="grid">' + input('role', 'Target job title', A.role, { max: 80, ph: 'e.g. Background Screening Analyst', cls: 'half', req: true }) + input('field', 'Field or industry (optional)', A.field, { max: 60, ph: 'e.g. background screening', cls: 'half' }) + '</div>', save: (v) => { A.role = v.role; A.field = v.field; }, check: () => (A.role.trim() ? '' : 'Tell us the job title you are aiming for.') },
    { t: 'How would you introduce yourself in one line?', sub: 'It appears right under your name. Keep it under 140 characters.', html: () => input('headline', 'Headline', A.headline || (A.role + (A.field ? ' · ' + A.field : '')), { max: 140, req: true, ph: 'Background Screening Analyst · Accuracy and compliance' }), save: (v) => { A.headline = v.headline; }, check: () => (A.headline.trim().length >= 6 ? '' : 'Write a short headline (at least 6 characters).') },
    { t: 'What are your headline numbers?', sub: 'Up to three big, proud numbers. Think volume, accuracy, speed, savings or clients. Leave a row empty to skip it.', html: () => '<div class="stack">' + A.nums.slice(0, 3).map((n, i) => '<div class="grid">' + input('nv' + i, 'Number ' + (i + 1), n.value, { max: 12, ph: ['98%', '500+', '12'][i], cls: 'half' }) + input('nl' + i, 'What it measures', n.label, { max: 60, ph: ['Accuracy on records', 'Cases processed weekly', 'Clients supported'][i], cls: 'half' }) + '</div>').join('') + '</div>', save: (v) => { A.nums = [0, 1, 2].map((i) => ({ value: (v['nv' + i] || '').trim(), label: (v['nl' + i] || '').trim() })); }, check: () => (A.nums.some((n) => (n.value && !n.label) || (!n.value && n.label)) ? 'Each number needs both the figure and what it measures.' : '') },
    { t: 'What is your proudest achievement at work?', sub: 'One or two sentences, with a result if you can. It goes into your bio.', html: () => input('achievement', 'Achievement', A.achievement, { type: 'textarea', rows: 3, max: 240, ph: 'Reduced turnaround time by 18% by introducing a standard checklist.' }), save: (v) => { A.achievement = v.achievement; }, check: () => '' },
    { t: 'Tell us about one project you are proud of', sub: 'Optional, but a featured project makes your portfolio far more convincing.', html: () => '<div class="grid">' + input('pTitle', 'Project title', A.pTitle, { max: 100, ph: 'Month-end reconciliation clean-up' }) + input('pDo', 'What did you do?', A.pDo, { type: 'textarea', rows: 3, max: 400 }) + input('pRes', 'What was the result?', A.pRes, { max: 200, ph: 'Saved 6 hours per week' }) + '</div>', save: (v) => { A.pTitle = v.pTitle; A.pDo = v.pDo; A.pRes = v.pRes; }, check: () => (A.pDo.trim() && !A.pTitle.trim() ? 'Give the project a title.' : '') },
    { t: 'What do colleagues and clients say you are good at?', sub: 'Pick up to 3 strengths. They appear on your About section and in your bio.', html: () => '<div class="pick" role="group" aria-label="Strengths">' + STRENGTHS.concat(A.strengths.filter((s) => !STRENGTHS.includes(s))).map((s) => '<label><input type="checkbox" name="str" value="' + esc(s) + '"' + (A.strengths.includes(s) ? ' checked' : '') + '><span>' + esc(s) + '</span></label>').join('') + '</div><div style="margin-top:1rem">' + input('custom', 'Add your own (optional)', '', { max: 40, ph: 'Press Enter to add' }) + '</div>', save: () => {}, check: () => (A.strengths.length > 3 ? 'Pick up to 3 strengths.' : '') },
    { t: 'What are you looking for next?', sub: 'So visitors know how to approach you.', html: () => '<div class="pick" role="group" aria-label="Open to">' + OPEN.map((s) => '<label><input type="checkbox" name="open" value="' + esc(s) + '"' + (A.open.includes(s) ? ' checked' : '') + '><span>' + esc(s) + '</span></label>').join('') + '</div><div style="margin-top:1rem">' + input('availability', 'Availability (optional)', A.availability, { max: 80, ph: 'Available from 1 February' }) + '</div>', save: (v) => { A.availability = v.availability; }, check: () => '' },
    { t: 'Where can people find you online?', sub: 'Links are validated. Leave blank what you do not have.', html: () => '<div class="grid">' + input('linkedin', 'LinkedIn', A.linkedin, { type: 'url', max: 300, ph: 'linkedin.com/in/your-name' }) + input('github', 'GitHub', A.github, { type: 'url', max: 300 }) + input('website', 'Website', A.website, { type: 'url', max: 300 }) + '</div>', save: (v) => { A.linkedin = v.linkedin; A.github = v.github; A.website = v.website; }, check: () => { for (const k of ['linkedin', 'github', 'website']) if (A[k].trim() && !U.safeUrl(A[k])) return 'One of the links is not a valid web address.'; return ''; } },
    { t: 'Choose a tone and review your bio', sub: 'We draft it from your answers. Edit freely: it is your voice.', html: () => '<div class="pick" role="radiogroup" aria-label="Tone">' + [['professional', 'Professional'], ['warm', 'Warm'], ['bold', 'Bold']].map((t) => '<label><input type="radio" name="tone" value="' + t[0] + '"' + (A.tone === t[0] ? ' checked' : '') + '><span>' + t[1] + '</span></label>').join('') + '</div><div style="margin-top:1rem">' + input('bio', 'Your bio', A.bio, { type: 'textarea', rows: 7, max: 2500, hint: 'Choosing a tone rewrites this draft. Edit afterwards.' }) + (A.prevBio && A.prevBio.trim() && A.prevBio !== A.bio ? '<div style="margin-top:.6rem"><button type="button" class="btn ghost sm" id="prevbio">Use my previous bio instead</button></div>' : '') + '</div>', save: (v) => { A.bio = v.bio; }, check: () => (A.bio.trim().length >= 40 ? '' : 'Your bio looks very short. Pick a tone to generate a draft.') }
  ];

  const LAST = STEPS.length - 1;
  step = Math.min(step, LAST);
  const readAll = () => { const v = {}; box.querySelectorAll('[data-k]').forEach((el) => { v[el.dataset.k] = PF.ui.readField(el); }); return v; };
  const genBio = () => PF.cv.bio({ name: d0.profile.name, role: A.role || A.headline, years, field: A.field, strengths: A.strengths, achievement: A.achievement, openTo: A.open.map((s) => s.toLowerCase()).join(', '), tone: A.tone });

  function draw(err) {
    const S = STEPS[step];
    if (step === LAST && !A.bioGen) { A.prevBio = A.bio; A.bio = genBio(); A.bioGen = true; persist(); }
    box.innerHTML = '<div class="stepper" aria-hidden="true">' + STEPS.map((_, i) => '<i class="' + (i <= step ? 'on' : '') + '"></i>').join('') + '</div><p class="muted sm">Question ' + (step + 1) + ' of ' + STEPS.length + '</p><h2 tabindex="-1" id="qt">' + esc(S.t) + '</h2><p class="muted" style="margin-bottom:1.3rem">' + esc(S.sub) + '</p>' + S.html() +
      '<div class="err" id="qerr" role="alert" style="margin-top:.8rem">' + esc(err || '') + '</div><div class="row" style="margin-top:1.4rem"><button type="button" class="btn ghost" id="back"' + (step === 0 ? ' disabled' : '') + '>Back</button><span class="spacer"></span>' + (step === LAST ? '<button type="button" class="btn primary lg" id="finish">Save to my portfolio</button>' : '<button type="button" class="btn primary" id="next">Continue</button>') + '</div>';
    document.getElementById('qt').focus({ preventScroll: true });
  }
  // Steps with checkbox/radio groups: strengths (5), open-to (6), tone (7)
  function collectChecks() {
    if (step === 5) A.strengths = [...box.querySelectorAll('input[name=str]:checked')].map((x) => x.value);
    if (step === 6) A.open = [...box.querySelectorAll('input[name=open]:checked')].map((x) => x.value);
    if (step === LAST) { const t = box.querySelector('input[name=tone]:checked'); if (t) A.tone = t.value; }
  }
  function go(delta) {
    const v = readAll();
    STEPS[step].save(v);
    collectChecks();
    if (delta > 0) { const m = STEPS[step].check(); if (m) { draw(m); return; } }
    step = Math.max(0, Math.min(STEPS.length - 1, step + delta));
    persist();
    draw();
  }
  box.addEventListener('click', (e) => {
    if (e.target.closest('#next')) go(1);
    else if (e.target.closest('#back')) go(-1);
    else if (e.target.closest('#prevbio')) { A.bio = A.prevBio; box.querySelector('[data-k=bio]').value = A.bio; persist(); }
    else if (e.target.closest('#finish')) finish();
  });
  box.addEventListener('change', (e) => {
    if (e.target.name === 'str') {
      const on = [...box.querySelectorAll('input[name=str]:checked')];
      if (on.length > 3) { e.target.checked = false; box.querySelector('#qerr').textContent = 'Pick up to 3 strengths.'; return; }
      box.querySelector('#qerr').textContent = ''; A.strengths = on.map((x) => x.value); persist();
    } else if (e.target.name === 'tone') {
      A.tone = e.target.value; A.bio = genBio(); box.querySelector('[data-k=bio]').value = A.bio; persist();
    } else if (e.target.name === 'open') { A.open = [...box.querySelectorAll('input[name=open]:checked')].map((x) => x.value); persist(); }
  });
  box.addEventListener('input', () => { STEPS[step].save(readAll()); persist(); });
  box.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.dataset && e.target.dataset.k === 'custom') {
      e.preventDefault();
      const v = e.target.value.trim();
      if (!v) return;
      if (A.strengths.length >= 3) { box.querySelector('#qerr').textContent = 'Pick up to 3 strengths. Untick one first.'; return; }
      if (!A.strengths.includes(v)) A.strengths.push(v);
      persist(); draw();
    } else if (e.key === 'Enter' && e.target.tagName === 'INPUT' && e.target.type !== 'checkbox' && e.target.type !== 'radio') { e.preventDefault(); if (step < LAST) go(1); }
  });

  async function finish() {
    STEPS[step].save(readAll()); collectChecks();
    for (let i = 0; i < STEPS.length; i++) { const m = STEPS[i].check(); if (m) { step = i; draw(m); return; } }
    const saved = PF.store.update((d) => {
      const p = d.profile;
      p.headline = A.headline.trim(); p.bio = A.bio.trim(); p.strengths = A.strengths.slice(0, 3);
      p.openTo = A.open.map((s) => s.toLowerCase()).join(', '); p.availability = A.availability.trim();
      ['linkedin', 'github', 'website'].forEach((k) => { if (A[k].trim()) p.links[k] = U.safeUrl(A[k]); });
      const nums = A.nums.filter((n) => n.value && n.label);
      if (nums.length) d.highlights = nums.map((n) => ({ id: U.uid(), value: n.value, label: n.label }));
      if (A.pTitle.trim()) {
        const ex = d.projects.find((x) => x.title.trim().toLowerCase() === A.pTitle.trim().toLowerCase());
        if (ex) { ex.summary = A.pDo.trim() || ex.summary; ex.result = A.pRes.trim() || ex.result; }
        else d.projects.unshift({ id: U.uid(), title: A.pTitle.trim(), summary: A.pDo.trim(), result: A.pRes.trim(), link: '' });
      }
      d.meta.interview = Object.assign({}, A, { step: 0 });
    });
    if (!saved) return PF.ui.toast('Could not save: browser storage is full or blocked.', 'error');
    box.innerHTML = '<h2>Your portfolio just got a lot stronger ✓</h2><p class="muted" style="margin:.5rem 0 1.4rem">Headline, bio, headline numbers' + (A.pTitle.trim() ? ' and your featured project' : '') + ' are saved.</p><div class="row"><a class="btn primary" href="pdf.html">Download my PDF</a><a class="btn secondary" href="preview.html">Preview it</a><a class="btn ghost" href="experience.html">Polish your experience</a><a class="btn ghost" href="index.html">Dashboard</a></div>';
  }
  draw();
})();
