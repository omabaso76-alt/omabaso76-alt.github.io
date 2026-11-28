(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const U = PF.util;
  const esc = U.esc;
  const LABEL = { about: 'About', experience: 'Experience', skills: 'Skills', projects: 'Work', education: 'Education', contact: 'Contact' };
  const ICON = {
    linkedin: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6.9 8.7H3.6V20h3.3zM5.3 3.5a1.9 1.9 0 1 0 0 3.8 1.9 1.9 0 0 0 0-3.8zM20.4 20v-6.2c0-3-1.6-4.4-3.8-4.4-1.8 0-2.6 1-3 1.7V8.7h-3.3V20h3.3v-6.3c0-1.7.9-2.7 2.3-2.7 1.4 0 2 .9 2 2.700V20z"/></svg>',
    github: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 0 0-3.2 19.5c.5.1.7-.2.7-.5v-1.800c-2.800.6-3.400-1.200-3.400-1.200-.5-1.200-1.100-1.500-1.100-1.500-.9-.6.1-.6.1-.6 1 .1 1.500 1 1.500 1 .9 1.500 2.300 1.100 2.900.8.1-.7.3-1.100.6-1.300-2.200-.3-4.600-1.100-4.600-5 0-1.100.4-2 1-2.700-.1-.3-.4-1.300.1-2.700 0 0 .8-.3 2.800 1a9.600 9.600 0 0 1 5 0c1.900-1.300 2.800-1 2.800-1 .5 1.400.2 2.400.1 2.700.6.700 1 1.600 1 2.700 0 3.900-2.400 4.700-4.600 5 .4.300.7.900.7 1.800v2.700c0 .3.200.6.700.5A10 10 0 0 0 12 2z"/></svg>',
    website: '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/></svg>'
  };

  function teaser(bio) {
    const t = String(bio || '').replace(/\s+/g, ' ').trim();
    if (t.length <= 170) return t;
    const cut = t.slice(0, 170);
    const i = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('! '));
    return i > 60 ? cut.slice(0, i + 1) : cut.replace(/\s+\S*$/, '') + '…';
  }
  function visibleKeys(d) {
    const p = d.profile;
    const has = {
      about: !!(p.bio || p.strengths.length || p.openTo),
      highlights: d.highlights.length > 0 || U.yearsExperience(d.experience) > 0,
      experience: d.experience.length > 0,
      skills: d.skills.length > 0 || d.languages.length > 0,
      projects: d.projects.length > 0,
      education: d.education.length > 0 || d.certifications.length > 0,
      contact: !!(p.email || p.phone || p.location || Object.values(p.links).some(U.safeUrl))
    };
    return d.design.sections.filter((s) => s.visible && has[s.key]).map((s) => s.key);
  }
  function links(p, cls) {
    return ['linkedin', 'github', 'website'].map((k) => {
      const u = U.safeUrl(p.links[k]);
      return u ? '<a class="' + cls + '" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer" aria-label="' + esc(k) + '">' + ICON[k] + '<span>' + esc(k === 'linkedin' ? 'LinkedIn' : k === 'github' ? 'GitHub' : 'Website') + '</span></a>' : '';
    }).join('');
  }
  function autoStats(d) {
    const y = U.yearsExperience(d.experience);
    const out = [];
    if (y > 0) out.push({ value: y + '+', label: 'Years of experience' });
    if (d.experience.length > 1) out.push({ value: String(d.experience.length), label: 'Roles held' });
    if (d.certifications.length) out.push({ value: String(d.certifications.length), label: 'Certifications' });
    if (d.skills.length >= 4) out.push({ value: String(d.skills.length), label: 'Skills' });
    return out.slice(0, 4);
  }

  function secAbout(d) {
    const p = d.profile;
    const paras = U.paras(p.bio).map((t) => '<p>' + esc(t) + '</p>').join('');
    const chips = p.strengths.map((s) => '<li>' + esc(s) + '</li>').join('');
    return '<section id="about" class="sec"><div class="wrap"><div class="sec-head reveal"><p class="eyebrow">About</p><h2 class="display">A little about me</h2></div>' +
      '<div class="about-grid reveal"><div class="prose">' + (paras || '') + '</div><aside class="about-side">' +
      (chips ? '<h3>Strengths</h3><ul class="chips">' + chips + '</ul>' : '') +
      (p.openTo || p.availability ? '<h3>Open to</h3><p class="open">' + esc(p.openTo) + (p.openTo && p.availability ? ' · ' : '') + esc(p.availability) + '</p>' : '') +
      '</aside></div></div></section>';
  }
  function secHighlights(d) {
    const items = d.highlights.length ? d.highlights : autoStats(d);
    if (!items.length) return '';
    return '<section id="highlights" class="stats" aria-label="Highlights"><div class="wrap"><ul class="stat-grid">' +
      items.map((h) => '<li class="stat reveal"><span class="stat-v display">' + esc(h.value) + '</span><span class="stat-l">' + esc(h.label) + '</span></li>').join('') + '</ul></div></section>';
  }
  function secExperience(d) {
    return '<section id="experience" class="sec"><div class="wrap"><div class="sec-head reveal"><p class="eyebrow">Career</p><h2 class="display">Experience</h2></div><div class="timeline">' +
      d.experience.map((e) => {
        const dur = U.duration(e);
        return '<article class="xp reveal"><span class="xp-dot" aria-hidden="true"></span><div class="xp-top"><h3>' + esc(e.role) + '</h3><p class="xp-date">' + esc(U.dateLabel(e)) + (dur ? ' · ' + esc(dur) : '') + '</p></div>' +
          '<p class="xp-co">' + esc(e.company) + (e.company && e.location ? ' · ' : '') + esc(e.location) + '</p>' +
          (e.summary ? '<p class="xp-sum">' + esc(e.summary) + '</p>' : '') +
          (e.bullets.length ? '<ul class="xp-list">' + e.bullets.map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' : '') + '</article>';
      }).join('') + '</div></div></section>';
  }
  function secSkills(d) {
    const groups = [];
    d.skills.forEach((s) => {
      const g = s.group || (d.skills.some((x) => x.group) ? 'Other' : 'Core skills');
      let o = groups.find((x) => x.g === g);
      if (!o) groups.push((o = { g, items: [] }));
      o.items.push(s.name);
    });
    return '<section id="skills" class="sec alt"><div class="wrap"><div class="sec-head reveal"><p class="eyebrow">Toolkit</p><h2 class="display">Skills &amp; strengths</h2></div><div class="skill-grid">' +
      groups.map((g) => '<div class="card reveal"><h3>' + esc(g.g) + '</h3><ul class="chips">' + g.items.map((i) => '<li>' + esc(i) + '</li>').join('') + '</ul></div>').join('') +
      (d.languages.length ? '<div class="card reveal"><h3>Languages</h3><ul class="chips">' + d.languages.map((l) => '<li>' + esc(l.name) + (l.level ? ' <small>' + esc(l.level) + '</small>' : '') + '</li>').join('') + '</ul></div>' : '') +
      '</div></div></section>';
  }
  function secProjects(d) {
    return '<section id="projects" class="sec"><div class="wrap"><div class="sec-head reveal"><p class="eyebrow">Selected work</p><h2 class="display">Highlights &amp; projects</h2></div><div class="proj-grid">' +
      d.projects.map((p) => {
        const u = U.safeUrl(p.link);
        return '<article class="card proj reveal"><h3>' + esc(p.title) + '</h3>' + (p.summary ? '<p>' + esc(p.summary) + '</p>' : '') +
          (p.result ? '<p class="proj-res"><strong>Result</strong> ' + esc(p.result) + '</p>' : '') +
          (u ? '<a class="text-link" href="' + esc(u) + '" target="_blank" rel="noopener noreferrer">View project →</a>' : '') + '</article>';
      }).join('') + '</div></div></section>';
  }
  function secEducation(d) {
    const edu = d.education.map((e) => '<li class="reveal"><h4>' + esc(e.qualification) + '</h4><p>' + esc(e.institution) + (e.institution && e.year ? ' · ' : '') + esc(e.year) + '</p>' + (e.details ? '<p class="muted">' + esc(e.details) + '</p>' : '') + '</li>').join('');
    const cer = d.certifications.map((c) => '<li class="reveal"><h4>' + esc(c.name) + '</h4><p>' + esc(c.issuer) + (c.issuer && c.year ? ' · ' : '') + esc(c.year) + '</p></li>').join('');
    return '<section id="education" class="sec alt"><div class="wrap"><div class="sec-head reveal"><p class="eyebrow">Learning</p><h2 class="display">Education &amp; certifications</h2></div><div class="edu-grid">' +
      (edu ? '<div><h3 class="sub">Education</h3><ul class="plain">' + edu + '</ul></div>' : '') +
      (cer ? '<div><h3 class="sub">Certifications</h3><ul class="plain">' + cer + '</ul></div>' : '') + '</div></div></section>';
  }
  function secContact(d) {
    const p = d.profile;
    const mail = U.isEmail(p.email) ? '<a class="btn primary" href="mailto:' + esc(p.email.trim()) + '">Email ' + esc(p.email.trim()) + '</a>' : '';
    const tel = U.telHref(p.phone) ? '<a class="btn ghost" href="' + esc(U.telHref(p.phone)) + '">' + esc(p.phone) + '</a>' : '';
    return '<section id="contact" class="sec contact"><div class="wrap"><div class="contact-card reveal"><p class="eyebrow">Contact</p><h2 class="display">Let’s work together</h2>' +
      '<p class="lead">' + (p.openTo ? 'Open to ' + esc(p.openTo) + '. ' : '') + 'The quickest way to reach me is below.</p>' +
      '<div class="cta">' + mail + tel + '</div><div class="socials">' + links(p, 'social') + '</div>' + (p.location ? '<p class="muted loc">Based in ' + esc(p.location) + '</p>' : '') + '</div></div></section>';
  }

  function renderSite(d, opt) {
    opt = opt || {};
    const p = d.profile;
    const keys = visibleKeys(d);
    const navKeys = keys.filter((k) => LABEL[k]);
    const photo = p.photo ? '<img src="' + esc(p.photo) + '" alt="Portrait of ' + esc(p.name) + '" width="420" height="420">' : '<div class="mono" aria-hidden="true">' + esc(U.initials(p.name)) + '</div>';
    const hero = '<section id="top" class="hero"><div class="wrap hero-grid"><div class="hero-copy">' +
      '<p class="eyebrow">' + esc([p.location, p.availability].filter(Boolean).join(' · ') || 'Portfolio') + '</p>' +
      '<h1 class="display">' + esc(p.name || 'Your name') + '</h1>' +
      (p.headline ? '<p class="lead">' + esc(p.headline) + '</p>' : '') +
      (p.bio ? '<p class="teaser">' + esc(teaser(p.bio)) + '</p>' : '') +
      '<div class="cta">' + (keys.includes('contact') ? '<a class="btn primary" href="#contact">Get in touch</a>' : '') + '<a class="btn ghost" href="cv.html">View CV</a></div>' +
      '<div class="socials">' + links(p, 'social') + '</div></div>' +
      '<div class="hero-art"><div class="portrait">' + photo + '</div></div></div></section>';
    const fn = { about: secAbout, highlights: secHighlights, experience: secExperience, skills: secSkills, projects: secProjects, education: secEducation, contact: secContact };
    return '<a class="skip" href="#main">Skip to content</a>' +
      '<header class="nav" id="nav"><div class="wrap nav-in"><a class="brand" href="#top" aria-label="' + esc(p.name || 'Home') + '"><span class="brand-mark">' + esc(U.initials(p.name)) + '</span><span class="brand-name">' + esc(p.name) + '</span></a>' +
      '<button class="nav-toggle" id="navToggle" aria-expanded="false" aria-controls="navLinks" aria-label="Menu"><span></span><span></span></button>' +
      '<nav id="navLinks" class="nav-links" aria-label="Sections">' + navKeys.map((k) => '<a href="#' + k + '">' + LABEL[k] + '</a>').join('') + '<a class="nav-cv" href="cv.html">CV</a></nav></div></header>' +
      '<main id="main">' + hero + keys.map((k) => fn[k](d)).join('') + '</main>' +
      '<footer class="foot"><div class="wrap"><p>© ' + new Date().getFullYear() + ' ' + esc(p.name) + '</p><a href="#top">Back to top ↑</a></div></footer>';
  }

  function renderCV(d) {
    const p = d.profile;
    const contact = [U.isEmail(p.email) ? esc(p.email.trim()) : '', p.phone ? esc(p.phone) : '', esc(p.location)].concat(['linkedin', 'github', 'website'].map((k) => { const u = U.safeUrl(p.links[k]); return u ? '<a href="' + esc(u) + '">' + esc(u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '')) + '</a>' : ''; })).filter(Boolean).join(' &nbsp;|&nbsp; ');
    const sec = (t, body) => (body ? '<section><h2>' + t + '</h2>' + body + '</section>' : '');
    return '<article class="cv"><header><h1>' + esc(p.name || 'Your name') + '</h1>' + (p.headline ? '<p class="cv-head">' + esc(p.headline) + '</p>' : '') + '<p class="cv-contact">' + contact + '</p></header>' +
      sec('Profile', U.paras(p.bio).map((t) => '<p>' + esc(t) + '</p>').join('')) +
      sec('Experience', d.experience.map((e) => '<div class="cv-item"><div class="cv-row"><strong>' + esc(e.role) + '</strong><span>' + esc(U.dateLabel(e)) + '</span></div><div class="cv-sub">' + esc(e.company) + (e.company && e.location ? ', ' : '') + esc(e.location) + '</div>' +
        (e.summary ? '<p>' + esc(e.summary) + '</p>' : '') + (e.bullets.length ? '<ul>' + e.bullets.map((b) => '<li>' + esc(b) + '</li>').join('') + '</ul>' : '') + '</div>').join('')) +
      sec('Education', d.education.map((e) => '<div class="cv-item"><div class="cv-row"><strong>' + esc(e.qualification) + '</strong><span>' + esc(e.year) + '</span></div><div class="cv-sub">' + esc(e.institution) + '</div></div>').join('')) +
      sec('Certifications', d.certifications.map((c) => '<div class="cv-item"><div class="cv-row"><strong>' + esc(c.name) + '</strong><span>' + esc(c.year) + '</span></div>' + (c.issuer ? '<div class="cv-sub">' + esc(c.issuer) + '</div>' : '') + '</div>').join('')) +
      sec('Skills', d.skills.length ? '<p>' + d.skills.map((s) => esc(s.name)).join(' · ') + '</p>' : '') +
      sec('Languages', d.languages.length ? '<p>' + d.languages.map((l) => esc(l.name) + (l.level ? ' (' + esc(l.level) + ')' : '')).join(' · ') + '</p>' : '') + '</article>';
  }

  function applyDesign(d) {
    const h = document.documentElement;
    h.setAttribute('data-theme', d.design.theme);
    h.setAttribute('data-font', d.design.font);
    h.setAttribute('data-photo', d.design.photoShape);
    const m = document.querySelector('meta[name=theme-color]');
    if (m) m.setAttribute('content', { midnight: '#0a0e1a', ivory: '#faf7f1', royal: '#0e0a1f', copper: '#14100e' }[d.design.theme] || '#0a0e1a');
  }

  PF.render = { renderSite, renderCV, applyDesign, visibleKeys, teaser };
})();
