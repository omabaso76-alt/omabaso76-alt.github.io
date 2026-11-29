(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const esc = PF.util.esc;
  let dirty = false;

  function toast(msg, kind) {
    let box = document.getElementById('toasts');
    if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.appendChild(box); }
    const t = document.createElement('div');
    t.className = 'toast ' + (kind || '');
    t.textContent = msg;
    box.appendChild(t);
    setTimeout(() => { t.classList.add('out'); setTimeout(() => t.remove(), 300); }, kind === 'error' ? 6500 : 3800);
  }

  function confirmDialog(msg, o) {
    o = o || {};
    return new Promise((resolve) => {
      const d = document.createElement('dialog');
      d.className = 'modal';
      d.innerHTML = '<form method="dialog"><h3>' + esc(o.title || 'Are you sure?') + '</h3><p>' + esc(msg) + '</p>' +
        (o.type ? '<label class="field"><span class="lbl">Type <b>' + esc(o.type) + '</b> to confirm</span><input class="confirm-input" autocomplete="off"></label>' : '') +
        '<div class="row end"><button value="cancel" class="btn ghost">Cancel</button><button value="ok" class="btn ' + (o.danger ? 'danger' : 'primary') + '" ' + (o.type ? 'disabled' : '') + '>' + esc(o.ok || 'Confirm') + '</button></div></form>';
      document.body.appendChild(d);
      const inp = d.querySelector('.confirm-input'), ok = d.querySelector('button[value=ok]');
      if (inp) inp.addEventListener('input', () => { ok.disabled = inp.value.trim() !== o.type; });
      d.addEventListener('close', () => { const v = d.returnValue === 'ok'; d.remove(); resolve(v); });
      d.addEventListener('cancel', () => { d.returnValue = ''; });
      d.showModal();
      (inp || d.querySelector('button[value=cancel]')).focus();
    });
  }

  // ---- form fields ----
  function fieldHTML(f, val, idp) {
    const id = idp + '-' + f.k;
    const hint = f.hint ? '<div class="hint" id="' + id + '-h">' + esc(f.hint) + '</div>' : '';
    const common = 'id="' + id + '" data-k="' + f.k + '"' + (f.type === 'lines' ? ' data-t="lines"' : '') + (f.max ? ' maxlength="' + f.max + '"' : '') + (f.ph ? ' placeholder="' + esc(f.ph) + '"' : '') + (f.hint ? ' aria-describedby="' + id + '-h"' : '') + (f.disabled ? ' disabled' : '');
    let ctl;
    if (f.type === 'textarea' || f.type === 'lines') ctl = '<textarea ' + common + ' rows="' + (f.rows || 3) + '">' + esc(f.type === 'lines' ? (val || []).join('\n') : val) + '</textarea>';
    else if (f.type === 'select') ctl = '<select ' + common + '>' + f.options.map((o) => '<option value="' + esc(o[0]) + '"' + (o[0] === val ? ' selected' : '') + '>' + esc(o[1]) + '</option>').join('') + '</select>';
    else if (f.type === 'checkbox') return '<label class="check ' + (f.cls || '') + '"><input type="checkbox" ' + common + (val ? ' checked' : '') + '><span>' + esc(f.label) + '</span></label>' + (f.hint ? '<div class="hint check-hint">' + esc(f.hint) + '</div>' : '');
    else ctl = '<input type="' + (f.type || 'text') + '" ' + common + ' value="' + esc(val) + '" autocomplete="off">';
    return '<div class="field ' + (f.cls || '') + '"><label for="' + id + '"><span class="lbl">' + esc(f.label) + (f.req ? ' <span class="req" title="Required">*</span>' : '') + '</span></label>' + ctl + hint + '<div class="err" id="' + id + '-e" role="alert"></div></div>';
  }
  function readField(el) {
    if (el.type === 'checkbox') return el.checked;
    if (el.dataset.t === 'lines') return el.value.split('\n').map((s) => s.trim()).filter(Boolean);
    return el.value;
  }
  function setErr(scope, k, msg) {
    const el = scope.querySelector('[data-k="' + k + '"]');
    if (!el) return;
    const e = scope.querySelector('#' + CSS.escape(el.id) + '-e');
    if (e) e.textContent = msg || '';
    el.classList.toggle('invalid', !!msg);
    if (msg) el.setAttribute('aria-invalid', 'true'); else el.removeAttribute('aria-invalid');
  }

  function setDirty(v) {
    dirty = v;
    const s = document.getElementById('saveState');
    if (s) { s.textContent = v ? 'Unsaved changes' : 'All changes saved'; s.classList.toggle('dirty', v); }
  }
  window.addEventListener('beforeunload', (e) => { if (dirty) { e.preventDefault(); e.returnValue = ''; } });

  // Resize a user-chosen photo into a small square JPEG data URL.
  function resizeImage(file, size) {
    size = size || 480;
    return new Promise((resolve, reject) => {
      if (!/^image\/(jpeg|png|webp)$/.test(file.type)) return reject(new Error('Please choose a JPG, PNG or WebP image.'));
      if (file.size > 12 * 1024 * 1024) return reject(new Error('That image is over 12 MB. Choose a smaller one.'));
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const s = Math.min(img.naturalWidth, img.naturalHeight);
          if (!s) throw new Error('bad');
          const c = document.createElement('canvas');
          c.width = c.height = Math.min(size, s);
          c.getContext('2d').drawImage(img, (img.naturalWidth - s) / 2, (img.naturalHeight - s) / 2, s, s, 0, 0, c.width, c.height);
          resolve(c.toDataURL('image/jpeg', 0.85));
        } catch (e) { reject(new Error('Could not read that image.')); } finally { URL.revokeObjectURL(url); }
      };
      img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('Could not read that image.')); };
      img.src = url;
    });
  }

  PF.ui = { toast, confirm: confirmDialog, fieldHTML, readField, setErr, setDirty, isDirty: () => dirty, resizeImage };
})();
