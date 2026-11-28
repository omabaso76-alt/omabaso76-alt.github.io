(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const WEAK = /^(responsible for|duties (included|were)|helped (with|to)|worked on|assisted (with|in)|was involved in|tasked with|in charge of|involved in)/i;

  function bulletStats(d) {
    let total = 0, nums = 0;
    const weak = [];
    d.experience.forEach((e) => (e.bullets || []).forEach((b) => {
      total++;
      if (/\d/.test(b)) nums++;
      if (WEAK.test(b.trim())) weak.push({ where: (e.role || 'Role') + (e.company ? ' @ ' + e.company : ''), text: b });
    }));
    return { total, nums, weak };
  }

  function compute(d, published) {
    const bs = bulletStats(d);
    const p = d.profile;
    const roles = d.experience;
    const checks = [
      { w: 5, ok: !!p.name.trim(), label: 'Add your name', href: 'profile.html' },
      { w: 8, ok: p.headline.trim().length >= 10, label: 'Write a one-line headline', href: 'interview.html' },
      { w: 12, ok: p.bio.trim().length >= 200, label: 'Write a bio of 200+ characters', href: 'interview.html' },
      { w: 5, ok: !!p.email.trim() && p.showEmail, label: 'Show a public contact email', href: 'profile.html' },
      { w: 5, ok: Object.values(p.links).some((x) => x.trim()), label: 'Add a LinkedIn / website link', href: 'profile.html' },
      { w: 6, ok: !!p.photo, label: 'Add a professional photo', href: 'profile.html' },
      { w: 12, ok: roles.length >= 1, label: 'Add your work experience', href: 'import.html' },
      { w: 8, ok: roles.length > 0 && roles.every((e) => e.bullets.length >= 2), label: 'Give every role 2+ achievements', href: 'experience.html' },
      { w: 8, ok: bs.total > 0 && bs.nums / bs.total >= 0.4, label: 'Put numbers in 40%+ of achievements', href: 'experience.html' },
      { w: 8, ok: d.skills.length >= 6, label: 'List at least 6 skills', href: 'skills.html' },
      { w: 5, ok: d.education.length >= 1, label: 'Add your education', href: 'education.html' },
      { w: 3, ok: d.certifications.length >= 1, label: 'Add a certificate or course', href: 'education.html' },
      { w: 8, ok: d.highlights.length >= 3, label: 'Add 3 headline numbers', href: 'interview.html' },
      { w: 7, ok: d.projects.length >= 1, label: 'Feature a project or case', href: 'projects.html' },
      { w: 10, ok: !!published, label: 'Publish your portfolio', href: 'publish.html' }
    ];
    const total = checks.reduce((a, c) => a + c.w, 0);
    const got = checks.reduce((a, c) => a + (c.ok ? c.w : 0), 0);
    return { score: Math.round((100 * got) / total), checks, bullets: bs, next: checks.find((c) => !c.ok) || null };
  }

  PF.insights = { compute, bulletStats };
})();
