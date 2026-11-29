(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const U = PF.util, esc = U.esc;
  PF.shell.head('Design', 'Pick a look. Changes save automatically and the preview updates instantly.');

  const THEMES = [
    ['midnight', 'Midnight Gold', '#0a0e1a', '#d4b26f'], ['ivory', 'Ivory Emerald', '#faf7f1', '#0f5c4d'],
    ['royal', 'Royal Violet', '#0e0a1f', '#b8a0ff'], ['copper', 'Copper Noir', '#14100e', '#dc9462']
  ];
  const LABEL = { about: 'About', highlights: 'Headline numbers', experience: 'Experience', skills: 'Skills', projects: 'Projects', education: 'Education', contact: 'Contact' };
  let d = PF.store.load();
  const main = PF.shell.main;
  main.insertAdjacentHTML('beforeend',
    '<section class="card stack"><div><h2>Colour theme</h2><div class="themes" style="margin-top:1rem" id="themes"></div></div>' +
    '<div class="grid"><div class="field half"><span class="lbl">Headline font</span><div class="pick" id="fonts" role="radiogroup" aria-label="Headline font"></div></div>' +
    '<div class="field half"><span class="lbl">Photo shape</span><div class="pick" id="shapes" role="radiogroup" aria-label="Photo shape"></div></div></div></section>' +
    '<section class="card"><h2>Sections</h2><p class="muted sm" style="margin:.3rem 0 1rem">Show, hide and reorder. Sections with no content are hidden automatically.</p><ul class="order" id="order"></ul></section>' +
    '<section class="card"><div class="card-h"><h2>Live preview</h2><div class="row" id="devices"><button type="button" class="btn ghost sm" data-dev="">Desktop</button><button type="button" class="btn ghost sm" data-dev="tablet">Tablet</button><button type="button" class="btn ghost sm" data-dev="mobile">Phone</button></div></div><div class="preview-wrap" id="pw"><iframe id="pf" title="Portfolio preview" src="../index.html?preview=1"></iframe></div></section>');
  const $ = (id) => document.getElementById(id);
  const radios = (host, name, opts, cur) => { $(host).innerHTML = opts.map((o) => '<label><input type="radio" name="' + name + '" value="' + o[0] + '"' + (o[0] === cur ? ' checked' : '') + '><span>' + esc(o[1]) + '</span></label>').join(''); };

  function draw() {
    $('themes').innerHTML = THEMES.map((t) => '<label class="theme"><input type="radio" name="theme" value="' + t[0] + '"' + (d.design.theme === t[0] ? ' checked' : '') + '><span class="sw" style="background:' + t[2] + '"><i style="background:' + t[3] + '"></i><i style="background:' + t[3] + '"></i></span><em>' + esc(t[1]) + '</em></label>').join('');
    radios('fonts', 'font', [['serif', 'Elegant serif'], ['sans', 'Clean sans']], d.design.font);
    radios('shapes', 'shape', [['circle', 'Circle'], ['rounded', 'Rounded']], d.design.photoShape);
    $('order').innerHTML = d.design.sections.map((s, i) => '<li data-k="' + s.key + '"><label class="switch"><input type="checkbox" data-vis' + (s.visible ? ' checked' : '') + ' aria-label="Show ' + esc(LABEL[s.key]) + '"></label><span class="nm">' + esc(LABEL[s.key]) + '</span><button type="button" class="btn ghost sm" data-mv="-1" aria-label="Move ' + esc(LABEL[s.key]) + ' up"' + (i === 0 ? ' disabled' : '') + '>↑</button><button type="button" class="btn ghost sm" data-mv="1" aria-label="Move ' + esc(LABEL[s.key]) + ' down"' + (i === d.design.sections.length - 1 ? ' disabled' : '') + '>↓</button></li>').join('');
  }
  const reload = U.debounce(() => { const f = $('pf'); try { f.contentWindow.location.reload(); } catch (e) { f.src = f.src; } }, 150);
  function commit() {
    const saved = PF.store.update((x) => { x.design = d.design; });
    if (!saved) PF.ui.toast('Could not save: browser storage is full or blocked.', 'error');
    reload();
  }
  main.addEventListener('change', (e) => {
    const t = e.target;
    if (t.name === 'theme') d.design.theme = t.value;
    else if (t.name === 'font') d.design.font = t.value;
    else if (t.name === 'shape') d.design.photoShape = t.value;
    else if (t.hasAttribute('data-vis')) { const s = d.design.sections.find((x) => x.key === t.closest('li').dataset.k); if (s) s.visible = t.checked; }
    else return;
    commit();
  });
  main.addEventListener('click', (e) => {
    const mv = e.target.closest('[data-mv]');
    if (mv) {
      const arr = d.design.sections, i = arr.findIndex((x) => x.key === mv.closest('li').dataset.k), j = i + +mv.dataset.mv;
      if (i < 0 || j < 0 || j >= arr.length) return;
      [arr[i], arr[j]] = [arr[j], arr[i]]; draw(); commit();
      const li = $('order').querySelector('li[data-k="' + arr[j].key + '"] [data-mv="' + mv.dataset.mv + '"]'); if (li && !li.disabled) li.focus();
    }
    const dev = e.target.closest('[data-dev]');
    if (dev) $('pw').className = 'preview-wrap ' + dev.dataset.dev;
  });
  draw();
})();
