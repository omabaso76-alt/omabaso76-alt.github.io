(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc;
  PF.shell.head('Skills & languages', 'Group your skills so visitors can scan them in seconds.');

  let groups = [], host, mark, errs = {};
  const toGroups = (skills) => {
    const out = [];
    skills.forEach((s) => { const g = s.group || ''; let o = out.find((x) => x.name === g); if (!o) out.push((o = { id: U.uid(), name: g, text: [] })); o.text.push(s.name); });
    return out.map((g) => ({ id: g.id, name: g.name, text: g.text.join(', ') }));
  };
  const parse = (t) => { const seen = new Set(); return String(t).split(/[,\n;]/).map((s) => s.trim()).filter((s) => { const k = s.toLowerCase(); if (!s || seen.has(k)) return false; seen.add(k); return true; }); };

  function draw() {
    host.querySelector('.items').innerHTML = groups.length ? groups.map((g, i) =>
      '<div class="item" data-id="' + esc(g.id) + '" style="padding:1rem"><div class="grid">' +
      PF.ui.fieldHTML({ k: 'name', label: 'Group name', max: 40, ph: 'e.g. Software, Compliance, Communication', hint: 'Leave blank for an ungrouped list.', cls: '' }, g.name, 'sg-' + g.id) +
      PF.ui.fieldHTML({ k: 'text', type: 'textarea', label: 'Skills', rows: 3, ph: 'Excel, Sage, Report writing', hint: 'Separate with commas or new lines.' }, g.text, 'sg-' + g.id) +
      '</div><div class="row item-actions" style="margin-top:.9rem"><button type="button" class="btn ghost sm" data-act="up"' + (i === 0 ? ' disabled' : '') + '>↑ Move up</button><button type="button" class="btn ghost sm" data-act="down"' + (i === groups.length - 1 ? ' disabled' : '') + '>↓ Move down</button><span class="spacer"></span><button type="button" class="btn danger-ghost sm" data-act="del">Remove group</button></div></div>').join('') : '<p class="empty">No skills yet. Add a group, or import your CV.</p>';
    groups.forEach((g) => { const el = host.querySelector('.item[data-id="' + CSS.escape(g.id) + '"]'); if (el && errs[g.id]) PF.ui.setErr(el, 'text', errs[g.id]); });
  }
  const skillsPart = {
    id: 'skills',
    mount(el, d, m) {
      host = el; mark = m; groups = toGroups(d.skills);
      el.innerHTML = '<div class="card-h"><div><h2>Skills</h2><p class="muted">Aim for 8–15 skills that match the roles you want. Up to 80 allowed.</p></div><button type="button" class="btn secondary" data-add>＋ Add group</button></div><div class="items"></div>';
      draw();
      el.addEventListener('input', (e) => { const it = e.target.closest('.item'); if (!it) return; const g = groups.find((x) => x.id === it.dataset.id); if (g) { g[e.target.dataset.k] = e.target.value; mark(); } });
      el.addEventListener('click', (e) => {
        if (e.target.closest('[data-add]')) { groups.push({ id: U.uid(), name: '', text: '' }); draw(); mark(); const last = el.querySelectorAll('.item'); const f = last[last.length - 1].querySelector('input'); if (f) f.focus(); return; }
        const b = e.target.closest('[data-act]'); if (!b) return;
        const it = b.closest('.item'); const i = groups.findIndex((x) => x.id === it.dataset.id); if (i < 0) return;
        if (b.dataset.act === 'del') groups.splice(i, 1); else { const j = b.dataset.act === 'up' ? i - 1 : i + 1; if (j < 0 || j >= groups.length) return; [groups[i], groups[j]] = [groups[j], groups[i]]; }
        draw(); mark();
      });
    },
    validate() {
      errs = {};
      const total = groups.reduce((a, g) => a + parse(g.text).length, 0);
      groups.forEach((g) => { if (g.text.trim() && parse(g.text).some((s) => s.length > 50)) errs[g.id] = 'Each skill must be 50 characters or fewer. Separate skills with commas.'; });
      if (total > 80) { const g = groups[0]; if (g) errs[g.id] = 'You have ' + total + ' skills. The limit is 80.'; }
      draw();
      return !Object.keys(errs).length;
    },
    apply(d) {
      const out = []; const seen = new Set();
      groups.forEach((g) => parse(g.text).forEach((s) => { const k = (g.name.trim() + '|' + s).toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push({ id: U.uid(), name: s, group: g.name.trim() }); } }));
      d.skills = out;
    },
    refresh() { errs = {}; draw(); }
  };
  PF.editor.page([skillsPart, PF.editor.listPart('languages')]);
})();
