(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  PF.shell.head('Preview', 'This is exactly what visitors will see once you publish. Private details you chose to hide are already removed.');
  const d = PF.store.load();
  PF.shell.main.insertAdjacentHTML('beforeend',
    (d.profile.name ? '' : '<div class="notice warn">Your portfolio is empty. <a href="import.html">Import your CV</a> or fill in your <a href="profile.html">profile</a> first.</div>') +
    '<section class="card"><div class="card-h"><div class="row"><button type="button" class="btn ghost sm" data-dev="">Desktop</button><button type="button" class="btn ghost sm" data-dev="tablet">Tablet</button><button type="button" class="btn ghost sm" data-dev="mobile">Phone</button></div><div class="row"><a class="btn secondary sm" href="../cv.html?preview=1" target="_blank" rel="noopener">Open CV page ↗</a><a class="btn secondary sm" href="../index.html?preview=1" target="_blank" rel="noopener">Open full preview ↗</a></div></div>' +
    '<div class="preview-wrap" id="pw"><iframe title="Portfolio preview" src="../index.html?preview=1"></iframe></div></section>');
  PF.shell.main.addEventListener('click', (e) => { const b = e.target.closest('[data-dev]'); if (b) document.getElementById('pw').className = 'preview-wrap ' + b.dataset.dev; });
})();
