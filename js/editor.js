// Page framework: parts (sections of a form) + sticky save bar. Also generic list editors.
(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const U = PF.util, esc = U.esc;

  function page(parts, opt) {
    const main = PF.shell.main;
    main.insertAdjacentHTML('beforeend', parts.map((p) => '<section class="card" id="part-' + p.id + '"></section>').join('') +
      '<div class="savebar" role="region" aria-label="Save"><span id="saveState" class="state">All changes saved</span><button type="button" class="btn ghost" id="discard">Discard</button><button type="button" class="btn primary" id="save">Save changes</button></div>');
    let draft = PF.store.load();
    const mark = () => PF.ui.setDirty(true);
    parts.forEach((p) => p.mount(document.getElementById('part-' + p.id), draft, mark));
    PF.ui.setDirty(false);
    document.getElementById('save').addEventListener('click', () => {
      const results = parts.map((p) => p.validate());
      if (results.some((r) => !r)) {
        PF.ui.toast('Please fix the highlighted fields.', 'error');
        const bad = main.querySelector('.invalid');
        if (bad) { const dt = bad.closest('details'); if (dt) dt.open = true; bad.scrollIntoView({ block: 'center', behavior: 'smooth' }); bad.focus({ preventScroll: true }); }
        return;
      }
      const saved = PF.store.update((d) => parts.forEach((p) => p.apply(d)));
      if (!saved) { PF.ui.toast('Could not save: browser storage is full or blocked.', 'error'); return; }
      PF.ui.setDirty(false);
      PF.ui.toast('Saved ✓', 'ok');
      draft = saved;
      parts.forEach((p) => p.refresh && p.refresh(saved));
      if (opt && opt.onSave) opt.onSave(saved);
    });
    document.getElementById('discard').addEventListener('click', async () => {
      if (!PF.ui.isDirty()) return;
      if (await PF.ui.confirm('Throw away your unsaved changes on this page?', { ok: 'Discard', danger: true })) { PF.ui.setDirty(false); location.reload(); }
    });
  }

  // ---- generic list editor ----
  const DATE_HINT = 'Use YYYY-MM, e.g. 2021-03 (or just the year)';
  const LISTS = {
    experience: {
      title: 'Work experience', intro: 'Newest first. Each achievement on its own line, starting with a verb and including numbers where you can.', add: 'Add role', noun: 'role',
      label: (e) => e.role || 'New role', sub: (e) => [e.company, U.dateLabel(e)].filter(Boolean).join(' · '),
      blank: () => ({ id: U.uid(), role: '', company: '', location: '', start: '', end: '', current: false, summary: '', bullets: [] }),
      fields: (e) => [
        { k: 'role', label: 'Job title', req: true, max: 100, cls: 'half' }, { k: 'company', label: 'Company', max: 100, cls: 'half' },
        { k: 'location', label: 'Location', max: 80, cls: 'half' }, { k: 'current', type: 'checkbox', label: 'I currently work here', cls: 'half pad' },
        { k: 'start', label: 'Start date', req: true, max: 7, ph: '2021-03', hint: DATE_HINT, cls: 'half' }, { k: 'end', label: 'End date', max: 7, ph: '2023-08', hint: e.current ? 'Not needed for a current role' : DATE_HINT, cls: 'half', disabled: e.current },
        { k: 'summary', type: 'textarea', label: 'Short description (optional)', max: 600, rows: 2, hint: 'One or two lines of context about the role.' },
        { k: 'bullets', type: 'lines', label: 'Achievements', rows: 6, hint: 'One per line. Example: Cut turnaround time by 18% with a new checklist.' }
      ],
      validate: (e) => {
        const r = {};
        if (!e.role.trim()) r.role = 'Add a job title.';
        if (!e.start) r.start = 'Add a start date.'; else if (!U.validDate(e.start)) r.start = 'Use YYYY-MM or YYYY.';
        if (!e.current) {
          if (!e.end) r.end = 'Add an end date, or tick "I currently work here".';
          else if (!U.validDate(e.end)) r.end = 'Use YYYY-MM or YYYY.';
          else if (U.validDate(e.start) && e.end < e.start) r.end = 'End date is before the start date.';
        }
        return r;
      }
    },
    education: {
      title: 'Education', intro: 'Your highest or most relevant qualifications.', add: 'Add qualification', noun: 'qualification',
      label: (e) => e.qualification || 'New qualification', sub: (e) => [e.institution, e.year].filter(Boolean).join(' · '),
      blank: () => ({ id: U.uid(), qualification: '', institution: '', year: '', details: '' }),
      fields: () => [{ k: 'qualification', label: 'Qualification', req: true, max: 140 }, { k: 'institution', label: 'Institution', max: 140, cls: 'half' }, { k: 'year', label: 'Year completed', max: 20, ph: '2019', cls: 'half' }, { k: 'details', type: 'textarea', label: 'Details (optional)', max: 400, rows: 2 }],
      validate: (e) => (e.qualification.trim() ? {} : { qualification: 'Add the qualification name.' })
    },
    certifications: {
      title: 'Certifications & courses', intro: 'Short courses and certificates that back up your skills.', add: 'Add certificate', noun: 'certificate',
      label: (e) => e.name || 'New certificate', sub: (e) => [e.issuer, e.year].filter(Boolean).join(' · '),
      blank: () => ({ id: U.uid(), name: '', issuer: '', year: '' }),
      fields: () => [{ k: 'name', label: 'Certificate name', req: true, max: 140 }, { k: 'issuer', label: 'Issued by', max: 100, cls: 'half' }, { k: 'year', label: 'Year', max: 10, cls: 'half' }],
      validate: (e) => (e.name.trim() ? {} : { name: 'Add the certificate name.' })
    },
    languages: {
      title: 'Languages', intro: 'Languages you can work in.', add: 'Add language', noun: 'language',
      label: (e) => e.name || 'New language', sub: (e) => e.level,
      blank: () => ({ id: U.uid(), name: '', level: 'Fluent' }),
      fields: () => [{ k: 'name', label: 'Language', req: true, max: 40, cls: 'half' }, { k: 'level', type: 'select', label: 'Level', cls: 'half', options: [['Native', 'Native'], ['Fluent', 'Fluent'], ['Good', 'Good'], ['Basic', 'Basic']] }],
      validate: (e) => (e.name.trim() ? {} : { name: 'Add the language.' })
    },
    projects: {
      title: 'Projects & case studies', intro: 'Proof of what you can do. Describe the problem, what you did, and the result.', add: 'Add project', noun: 'project',
      label: (e) => e.title || 'New project', sub: (e) => e.result,
      blank: () => ({ id: U.uid(), title: '', summary: '', result: '', link: '' }),
      fields: () => [{ k: 'title', label: 'Title', req: true, max: 100 }, { k: 'summary', type: 'textarea', label: 'What you did', max: 600, rows: 3 }, { k: 'result', label: 'Result / impact', max: 200, ph: 'e.g. 98% accuracy across 500+ records' }, { k: 'link', type: 'url', label: 'Link (optional)', max: 300, ph: 'https://…' }],
      validate: (e) => { const r = {}; if (!e.title.trim()) r.title = 'Add a title.'; if (e.link.trim() && !U.safeUrl(e.link)) r.link = 'That is not a valid web address.'; return r; }
    },
    highlights: {
      title: 'Headline numbers', intro: 'Up to four big numbers shown under your intro, e.g. “98%” + “Accuracy on 500+ records”. If you leave this empty we show years of experience automatically.', add: 'Add number', noun: 'number', max: 4,
      label: (e) => (e.value ? e.value + ' · ' + e.label : 'New number'), sub: () => '',
      blank: () => ({ id: U.uid(), value: '', label: '' }),
      fields: () => [{ k: 'value', label: 'Number', req: true, max: 12, ph: '98%', cls: 'half' }, { k: 'label', label: 'What it means', req: true, max: 60, ph: 'Accuracy rate', cls: 'half' }],
      validate: (e) => { const r = {}; if (!e.value.trim()) r.value = 'Add a number.'; if (!e.label.trim()) r.label = 'Add a label.'; return r; }
    }
  };

  function listPart(name) {
    const C = LISTS[name];
    let items = [], host, openIds = new Set(), mark = () => {}, errs = {};
    const idp = (it) => name + '-' + it.id;
    function itemHTML(it, i) {
      const e = errs[it.id] || {};
      const open = openIds.has(it.id) || Object.keys(e).length;
      return '<details class="item" data-id="' + esc(it.id) + '"' + (open ? ' open' : '') + '><summary><span class="t">' + esc(C.label(it)) + '</span><span class="s">' + esc(C.sub(it)) + '</span></summary><div class="item-body"><div class="grid">' +
        C.fields(it).map((f) => U.esc ? PF.ui.fieldHTML(f, it[f.k], idp(it)) : '').join('') + '</div><div class="row item-actions"><button type="button" class="btn ghost sm" data-act="up"' + (i === 0 ? ' disabled' : '') + '>↑ Move up</button><button type="button" class="btn ghost sm" data-act="down"' + (i === items.length - 1 ? ' disabled' : '') + '>↓ Move down</button><span class="spacer"></span><button type="button" class="btn danger-ghost sm" data-act="del">Remove</button></div></div></details>';
    }
    function draw() {
      host.querySelector('.items').innerHTML = items.length ? items.map(itemHTML).join('') : '<p class="empty">Nothing here yet. Use “' + esc(C.add) + '”' + (name === 'experience' ? ' or import your CV' : '') + '.</p>';
      items.forEach((it) => { const el = host.querySelector('details[data-id="' + CSS.escape(it.id) + '"]'); const e = errs[it.id]; if (el && e) Object.keys(e).forEach((k) => PF.ui.setErr(el, k, e[k])); });
      const add = host.querySelector('[data-add]');
      add.disabled = !!(C.max && items.length >= C.max);
    }
    function refreshTitle(el, it) { el.querySelector('.t').textContent = C.label(it); el.querySelector('.s').textContent = C.sub(it); }
    return {
      id: name,
      mount(el, draft, m) {
        host = el; mark = m; items = U.clone(draft[name]);
        el.innerHTML = '<div class="card-h"><div><h2>' + esc(C.title) + '</h2><p class="muted">' + esc(C.intro) + '</p></div><button type="button" class="btn secondary" data-add>＋ ' + esc(C.add) + '</button></div><div class="items"></div>';
        draw();
        el.addEventListener('toggle', (e) => { const d = e.target; if (d.matches && d.matches('details.item')) { if (d.open) openIds.add(d.dataset.id); else openIds.delete(d.dataset.id); } }, true);
        el.addEventListener('input', (e) => {
          const d = e.target.closest('details.item'); if (!d || !e.target.dataset.k) return;
          const it = items.find((x) => x.id === d.dataset.id); if (!it) return;
          it[e.target.dataset.k] = PF.ui.readField(e.target);
          if (e.target.dataset.k === 'current') { if (it.current) it.end = ''; openIds.add(it.id); draw(); }
          else refreshTitle(d, it);
          mark();
        });
        el.addEventListener('click', (e) => {
          if (e.target.closest('[data-add]')) {
            if (C.max && items.length >= C.max) return;
            const n = C.blank(); items.unshift(n); openIds.add(n.id); draw(); mark();
            const f = el.querySelector('details[data-id="' + CSS.escape(n.id) + '"] input'); if (f) f.focus();
            return;
          }
          const b = e.target.closest('[data-act]'); if (!b) return;
          const d = b.closest('details.item'); const i = items.findIndex((x) => x.id === d.dataset.id); if (i < 0) return;
          if (b.dataset.act === 'del') { items.splice(i, 1); }
          else { const j = b.dataset.act === 'up' ? i - 1 : i + 1; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; }
          draw(); mark();
        });
      },
      validate() {
        errs = {};
        let ok = true;
        items.forEach((it) => {
          const r = C.validate(it);
          if (Object.keys(r).length) { errs[it.id] = r; ok = false; }
          if (C.fields(it).some((f) => f.k === 'link') && it.link && U.safeUrl(it.link)) it.link = U.safeUrl(it.link);
        });
        draw();
        return ok;
      },
      apply(d) { d[name] = U.clone(items); },
      refresh() { errs = {}; draw(); }
    };
  }

  PF.editor = { page, listPart, LISTS };
})();
