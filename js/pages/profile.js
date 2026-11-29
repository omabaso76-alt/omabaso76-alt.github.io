(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc;
  PF.shell.head('Profile', 'Who you are and how people can reach you.');

  const F = {
    basics: [
      { k: 'name', label: 'Full name', req: true, max: 80, cls: 'half' },
      { k: 'location', label: 'Location', max: 80, ph: 'Johannesburg, Gauteng', cls: 'half' },
      { k: 'headline', label: 'Headline', max: 140, ph: 'Background Screening Analyst · Compliance & Accuracy', hint: 'One line that says what you do. Shown under your name.' },
      { k: 'bio', type: 'textarea', label: 'Bio', rows: 7, max: 2500, hint: 'Separate paragraphs with a blank line. Use the Interview page if you want help writing this.' },
      { k: 'openTo', label: 'Open to', max: 160, ph: 'full-time roles, contract work', cls: 'half' },
      { k: 'availability', label: 'Availability', max: 80, ph: 'Available from January', cls: 'half' }
    ],
    contact: [
      { k: 'email', type: 'email', label: 'Email', max: 120, cls: 'half' },
      { k: 'phone', type: 'tel', label: 'Phone', max: 30, cls: 'half' },
      { k: 'showEmail', type: 'checkbox', label: 'Show my email on the public site', hint: 'Needed for the “Email me” button.' },
      { k: 'showPhone', type: 'checkbox', label: 'Show my phone number on the public site', hint: 'Off by default. Anything shown is public and can be copied by anyone.' }
    ],
    links: [
      { k: 'linkedin', type: 'url', label: 'LinkedIn', max: 300, ph: 'linkedin.com/in/your-name' },
      { k: 'github', type: 'url', label: 'GitHub', max: 300, ph: 'github.com/your-name' },
      { k: 'website', type: 'url', label: 'Website', max: 300, ph: 'https://…' }
    ]
  };
  let draft, host, mark, photo = '';

  const part = {
    id: 'profile',
    mount(el, d, m) {
      host = el; mark = m; draft = d; photo = d.profile.photo;
      const p = d.profile;
      const sect = (t, fs, v, extra) => '<h2>' + t + '</h2>' + (extra || '') + '<div class="grid" style="margin-top:1rem">' + fs.map((f) => PF.ui.fieldHTML(f, v[f.k], 'pf')).join('') + '</div>';
      el.innerHTML = '<div class="stack">' +
        '<div><h2>Photo</h2><div class="photo-row" style="margin-top:1rem"><div class="photo-box" id="pbox"></div><div class="stack" style="gap:.5rem"><div class="row"><label class="btn secondary" for="pfile">Choose photo</label><input id="pfile" type="file" accept="image/jpeg,image/png,image/webp" hidden><button type="button" class="btn ghost" id="prem">Remove</button></div><p class="hint">A friendly, well-lit head-and-shoulders photo. It is cropped square and shrunk automatically. Public once published.</p><div class="err" id="perr" role="alert"></div></div></div></div>' +
        '<hr class="rule">' + sect('About you', F.basics, p) + '<hr class="rule">' + sect('Contact & privacy', F.contact, p) + '<hr class="rule">' + sect('Links', F.links, Object.assign({}, p.links)) + '</div>';
      const drawPhoto = () => { const b = el.querySelector('#pbox'); b.innerHTML = photo ? '<img alt="Your photo" src="' + esc(photo) + '">' : esc(U.initials(el.querySelector('[data-k=name]').value)); el.querySelector('#prem').disabled = !photo; };
      drawPhoto();
      el.querySelector('#pfile').addEventListener('change', async (e) => {
        const f = e.target.files[0]; e.target.value = '';
        if (!f) return;
        try { photo = await PF.ui.resizeImage(f, 480); el.querySelector('#perr').textContent = ''; drawPhoto(); mark(); } catch (ex) { el.querySelector('#perr').textContent = ex.message; }
      });
      el.querySelector('#prem').addEventListener('click', () => { photo = ''; drawPhoto(); mark(); });
      el.addEventListener('input', (e) => { if (e.target.dataset.k === 'name' && !photo) drawPhoto(); mark(); });
      el.addEventListener('change', (e) => { if (e.target.type === 'checkbox') mark(); });
    },
    read() {
      const v = {};
      host.querySelectorAll('[data-k]').forEach((el) => { v[el.dataset.k] = PF.ui.readField(el); });
      return v;
    },
    validate() {
      const v = part.read();
      let ok = true;
      const e = (k, m) => { PF.ui.setErr(host, k, m); if (m) ok = false; };
      e('name', v.name.trim() ? '' : 'Your name is required.');
      e('email', !v.email.trim() || U.isEmail(v.email) ? '' : 'That email address does not look right.');
      e('phone', !v.phone.trim() || U.telHref(v.phone) ? '' : 'Enter a valid phone number.');
      ['linkedin', 'github', 'website'].forEach((k) => e(k, !v[k].trim() || U.safeUrl(v[k]) ? '' : 'That is not a valid web address.'));
      if (v.showEmail && !v.email.trim()) e('email', 'Add an email, or untick “Show my email”.');
      return ok;
    },
    apply(d) {
      const v = part.read();
      const p = d.profile;
      ['name', 'headline', 'location', 'bio', 'openTo', 'availability', 'email', 'phone'].forEach((k) => { p[k] = String(v[k]).trim(); });
      p.showEmail = !!v.showEmail; p.showPhone = !!v.showPhone;
      ['linkedin', 'github', 'website'].forEach((k) => { p.links[k] = U.safeUrl(v[k]) || ''; });
      p.photo = photo;
    },
    refresh(d) {
      ['linkedin', 'github', 'website'].forEach((k) => { const el = host.querySelector('[data-k=' + k + ']'); if (el) el.value = d.profile.links[k]; });
    }
  };
  PF.editor.page([part]);
})();
