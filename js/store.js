(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const U = PF.util;
  const KEY = 'pf_data';
  const THEMES = ['midnight', 'ivory', 'royal', 'copper'];
  const FONTS = ['serif', 'sans'];
  const SECTION_KEYS = ['highlights', 'about', 'experience', 'skills', 'projects', 'education', 'contact'];

  const S = (v, max) => (typeof v === 'string' ? v.slice(0, max || 2000) : v == null ? '' : String(v).slice(0, max || 2000));
  const arr = (a) => (Array.isArray(a) ? a : []);
  const obj = (o) => (o && typeof o === 'object' && !Array.isArray(o) ? o : {});
  const id = (v) => S(v, 24).replace(/[^\w-]/g, '') || U.uid();

  function normalize(raw) {
    raw = obj(raw);
    const p = obj(raw.profile), l = obj(p.links), des = obj(raw.design), meta = obj(raw.meta);
    const photo = typeof p.photo === 'string' && /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(p.photo) && p.photo.length < 400000 ? p.photo : '';
    const seen = new Set();
    let sections = arr(des.sections).map((s) => obj(s)).filter((s) => SECTION_KEYS.includes(s.key) && !seen.has(s.key) && seen.add(s.key)).map((s) => ({ key: s.key, visible: s.visible !== false }));
    SECTION_KEYS.forEach((k) => { if (!seen.has(k)) sections.push({ key: k, visible: true }); });
    let interview = {};
    try { const j = JSON.stringify(obj(meta.interview)); if (j.length < 20000) interview = JSON.parse(j); } catch (e) { /* ignore */ }
    return {
      v: 1,
      profile: {
        name: S(p.name, 80), headline: S(p.headline, 140), location: S(p.location, 80), bio: S(p.bio, 2500),
        email: S(p.email, 120), phone: S(p.phone, 30), showEmail: p.showEmail !== false, showPhone: p.showPhone === true,
        photo, openTo: S(p.openTo, 160), availability: S(p.availability, 80),
        strengths: arr(p.strengths).map((x) => S(x, 40)).filter((x) => x.trim()).slice(0, 8),
        links: { linkedin: S(l.linkedin, 300), github: S(l.github, 300), website: S(l.website, 300) }
      },
      experience: arr(raw.experience).slice(0, 40).map((e) => { e = obj(e); return {
        id: id(e.id), role: S(e.role, 100), company: S(e.company, 100), location: S(e.location, 80),
        start: S(e.start, 7), end: S(e.end, 7), current: e.current === true, summary: S(e.summary, 600),
        bullets: arr(e.bullets).map((b) => S(b, 400)).filter((b) => b.trim()).slice(0, 12) }; }),
      education: arr(raw.education).slice(0, 20).map((e) => { e = obj(e); return {
        id: id(e.id), qualification: S(e.qualification, 140), institution: S(e.institution, 140), year: S(e.year, 20), details: S(e.details, 400) }; }),
      certifications: arr(raw.certifications).slice(0, 30).map((e) => { e = obj(e); return {
        id: id(e.id), name: S(e.name, 140), issuer: S(e.issuer, 100), year: S(e.year, 10) }; }),
      skills: arr(raw.skills).slice(0, 80).map((e) => { e = obj(e); return { id: id(e.id), name: S(e.name, 50), group: S(e.group, 40) }; }).filter((e) => e.name.trim()),
      languages: arr(raw.languages).slice(0, 12).map((e) => { e = obj(e); return { id: id(e.id), name: S(e.name, 40), level: S(e.level, 30) }; }).filter((e) => e.name.trim()),
      projects: arr(raw.projects).slice(0, 20).map((e) => { e = obj(e); return {
        id: id(e.id), title: S(e.title, 100), summary: S(e.summary, 600), result: S(e.result, 200), link: S(e.link, 300) }; }),
      highlights: arr(raw.highlights).slice(0, 4).map((e) => { e = obj(e); return { id: id(e.id), value: S(e.value, 12), label: S(e.label, 60) }; }),
      design: {
        theme: THEMES.includes(des.theme) ? des.theme : 'midnight',
        font: FONTS.includes(des.font) ? des.font : 'serif',
        photoShape: des.photoShape === 'rounded' ? 'rounded' : 'circle',
        sections
      },
      meta: {
        interview, updatedAt: S(meta.updatedAt, 40), publishedAt: S(meta.publishedAt, 40), publishedHash: S(meta.publishedHash, 16)
      }
    };
  }

  // Storage with in-memory fallback (private windows / blocked storage).
  const mem = {};
  let persistent = true;
  function lsGet(k) { try { const v = localStorage.getItem(k); return v; } catch (e) { persistent = false; return mem[k] == null ? null : mem[k]; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { persistent = false; mem[k] = v; return e && e.name === 'QuotaExceededError' ? false : true; } }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) { /* ignore */ } delete mem[k]; }

  function load() {
    const raw = lsGet(KEY);
    let parsed = {};
    if (raw) { try { parsed = JSON.parse(raw); } catch (e) { parsed = {}; } }
    return normalize(parsed);
  }
  function save(d) {
    d = normalize(d);
    d.meta.updatedAt = new Date().toISOString();
    const ok = lsSet(KEY, JSON.stringify(d));
    if (ok) document.dispatchEvent(new CustomEvent('pf:saved'));
    return ok;
  }
  function update(fn) {
    const d = load();
    fn(d);
    return save(d) ? d : null;
  }
  function remove() { lsDel(KEY); }

  // Public snapshot: what visitors can see. Private contact details and interview notes are stripped.
  function publicData(d) {
    const c = normalize(d);
    if (!c.profile.showEmail) c.profile.email = '';
    if (!c.profile.showPhone) c.profile.phone = '';
    c.meta = { interview: {}, updatedAt: '', publishedAt: '', publishedHash: '' };
    return c;
  }
  function snapshot(d, publishedAt) {
    return { published: true, schema: 1, publishedAt: publishedAt || new Date().toISOString(), data: publicData(d) };
  }
  function contentHash(d) {
    const c = publicData(d);
    return U.hashStr(JSON.stringify(c));
  }
  const isBlank = (d) => !d.profile.name && !d.experience.length && !d.education.length && !d.skills.length && !d.profile.bio;

  PF.store = {
    KEY, THEMES, FONTS, SECTION_KEYS, normalize, load, save, update, remove, publicData, snapshot, contentHash, isBlank, lsGet, lsSet, lsDel,
    get persistent() { return persistent; }
  };
})();
