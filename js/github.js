(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const NAME_RE = /^[A-Za-z0-9._-]{1,100}$/;
  const BRANCH_RE = /^[A-Za-z0-9._\/-]{1,100}$/;

  function cfg() {
    let c = {};
    try { c = JSON.parse(PF.store.lsGet('pf_cfg') || '{}') || {}; } catch (e) { /* ignore */ }
    const d = PF.config;
    return { owner: c.owner || d.owner, repo: c.repo || d.repo, branch: c.branch || d.branch };
  }
  function saveCfg(c) { PF.store.lsSet('pf_cfg', JSON.stringify(c)); }
  function siteUrl(c) {
    c = c || cfg();
    const d = PF.config;
    if (c.owner === d.owner && c.repo === d.repo) return d.siteUrl + '/';
    return /\.github\.io$/i.test(c.repo) ? 'https://' + c.repo.toLowerCase() + '/' : 'https://' + c.owner.toLowerCase() + '.github.io/' + c.repo + '/';
  }

  async function api(path, token, opts) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 25000);
    try {
      const res = await fetch('https://api.github.com' + path, Object.assign({
        signal: ctl.signal,
        headers: { Accept: 'application/vnd.github+json', Authorization: 'Bearer ' + token, 'X-GitHub-Api-Version': '2022-11-28', 'Content-Type': 'application/json' }
      }, opts || {}));
      let body = null;
      try { body = await res.json(); } catch (e) { /* no body */ }
      return { status: res.status, body };
    } catch (e) {
      if (e && e.name === 'AbortError') throw new Error('GitHub took too long to answer. Check your connection and try again.');
      throw new Error('Could not reach GitHub. Check your internet connection and try again.');
    } finally { clearTimeout(t); }
  }

  function explain(status, body, repoLabel) {
    const m = body && body.message ? ' (' + body.message + ')' : '';
    if (status === 401) return 'GitHub rejected the token. Create a new one and paste it again.' + m;
    if (status === 403) return 'The token is not allowed to write to ' + repoLabel + '. It needs "Contents: Read and write" permission on that repository.' + m;
    if (status === 404) return 'Repository or branch not found, or the token has no access to ' + repoLabel + '. Check the repository name in Settings and that the token covers it.' + m;
    if (status === 409 || status === 422) return 'GitHub reported a conflict while saving. Try publishing again.' + m;
    return 'GitHub returned an error (' + status + ').' + m;
  }

  // Writes text to a file in the repo (create or update).
  async function putFile({ token, owner, repo, branch, path, text, message }) {
    token = String(token || '').trim();
    if (!/^[\w-]{20,255}$/.test(token)) throw new Error('That does not look like a GitHub token.');
    if (!NAME_RE.test(owner) || !NAME_RE.test(repo) || !BRANCH_RE.test(branch)) throw new Error('Check the repository details in Settings.');
    const label = owner + '/' + repo;
    const url = '/repos/' + owner + '/' + repo + '/contents/' + path.split('/').map(encodeURIComponent).join('/');
    const content = PF.util.b64utf8(text);
    for (let attempt = 0; attempt < 2; attempt++) {
      const cur = await api(url + '?ref=' + encodeURIComponent(branch), token);
      let sha;
      if (cur.status === 200 && cur.body && cur.body.sha) sha = cur.body.sha;
      else if (cur.status !== 404) throw new Error(explain(cur.status, cur.body, label));
      const body = { message, content, branch };
      if (sha) body.sha = sha;
      const put = await api(url, token, { method: 'PUT', body: JSON.stringify(body) });
      if (put.status === 200 || put.status === 201) return { commit: put.body && put.body.commit ? put.body.commit.html_url : '', created: put.status === 201 };
      if ((put.status === 409 || put.status === 422) && attempt === 0) continue; // stale sha: refetch once
      throw new Error(explain(put.status, put.body, label));
    }
    throw new Error('Could not publish. Please try again.');
  }

  PF.github = { cfg, saveCfg, siteUrl, putFile, NAME_RE, BRANCH_RE };
})();
