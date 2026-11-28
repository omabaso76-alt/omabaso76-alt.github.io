(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  const U = PF.util;

  const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
  const M = '(?:jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  const D = '(?:' + M + '\\.?,?\\s*\\d{4}|\\d{1,2}\\s*[\\/.-]\\s*\\d{4}|\\d{4})';
  const RANGE = new RegExp('(' + D + ')\\s*(?:-|–|—|to|until|till)\\s*(' + D + '|present|current|now|date|ongoing)', 'i');

  const HEAD = {
    summary: ['profile', 'professional summary', 'summary', 'about me', 'about', 'career objective', 'objective', 'personal profile', 'profile summary', 'career summary', 'professional profile', 'personal statement'],
    experience: ['experience', 'work experience', 'professional experience', 'employment history', 'employment', 'work history', 'career history', 'relevant experience', 'employment experience'],
    education: ['education', 'qualifications', 'academic qualifications', 'education and training', 'academic background', 'education and qualifications', 'academic history', 'educational background'],
    skills: ['skills', 'key skills', 'core skills', 'technical skills', 'core competencies', 'competencies', 'skills summary', 'key competencies', 'skills and competencies', 'skills and abilities', 'professional skills', 'computer skills'],
    certs: ['certifications', 'certificates', 'courses', 'training', 'certifications and courses', 'courses and certificates', 'professional development', 'licences', 'licenses', 'courses and training', 'certificates and courses'],
    languages: ['languages', 'language proficiency', 'language skills'],
    projects: ['projects', 'achievements', 'key achievements', 'accomplishments', 'key projects', 'notable projects'],
    personal: ['personal details', 'personal information', 'personal particulars', 'personal data', 'declaration', 'personal'],
    references: ['references', 'referees', 'reference', 'references available on request'],
    ignore: ['interests', 'hobbies', 'hobbies and interests', 'interests and hobbies', 'personal interests', 'extracurricular activities', 'extra mural activities']
  };
  const PLACES = ['Johannesburg', 'Pretoria', 'Cape Town', 'Durban', 'Soweto', 'Sandton', 'Centurion', 'Midrand', 'Randburg', 'Roodepoort', 'Benoni', 'Boksburg', 'Kempton Park', 'Germiston', 'Bloemfontein', 'Gqeberha', 'Port Elizabeth', 'Polokwane', 'Rustenburg', 'Mahikeng', 'Kimberley', 'Nelspruit', 'Mbombela', 'Gauteng', 'Western Cape', 'KwaZulu-Natal', 'Eastern Cape', 'Free State', 'Limpopo', 'Mpumalanga', 'North West', 'Northern Cape', 'South Africa'];
  const ROLE_RE = /\b(manager|analyst|officer|clerk|assistant|administrator|developer|engineer|consultant|specialist|coordinator|supervisor|intern|director|accountant|bookkeeper|technician|representative|agent|executive|controller|associate|lead|head|designer|teacher|cashier|driver|admin|screener|capturer|auditor|advisor|adviser|trainee|learner|receptionist|operator|co-ordinator|researcher|investigator|recruiter|secretary|attendant|writer|editor|buyer|planner|facilitator)\b/i;
  const QUAL_RE = /\b(bachelor|b\.?\s?com|bcom|b\.?\s?sc|bsc|b\.?\s?a\b|honours|hons|master|m\.?\s?sc|mba|phd|diploma|certificate|national senior certificate|nsc|matric|grade 12|n[1-6]\b|nqf|degree|higher certificate|advanced certificate|postgraduate|b\.?\s?tech|national diploma)/i;
  const PRIVATE_START = /^(id\b|identity|date of birth|dob\b|d\.o\.b|marital|gender|nationality|race\b|ethnic|religion|home language|driver|licen[cs]e|own transport|health|disabilit|age\b|born\b)/i;
  const BULLET_CHARS = /^[•●▪■○◦‣⁃∙·▪►➢✓✔*]\s*/;

  const curYear = () => new Date().getFullYear();

  function prep(raw) {
    const t = String(raw || '')
      .replace(/\r\n?/g, '\n').replace(/[   ]/g, ' ').replace(/[‐‑‒−]/g, '-')
      .replace(/[​﻿]/g, '').replace(/\t+/g, '  ');
    return t.split('\n').map((l) => {
      l = l.trim();
      if (BULLET_CHARS.test(l)) l = '• ' + l.replace(BULLET_CHARS, '');
      else if (/^[-–—]\s+\S/.test(l)) l = '• ' + l.replace(/^[-–—]\s+/, '');
      return l.replace(/\s{2,}/g, '  ').trim();
    }).filter((l) => l && !/^page \d+( of \d+)?$/i.test(l));
  }

  function headKey(line) {
    if (line.length > 45 || line.startsWith('•')) return null;
    const k = line.toLowerCase().replace(/&/g, ' and ').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
    for (const s in HEAD) if (HEAD[s].includes(k)) return s;
    return null;
  }

  function tok(s) {
    s = String(s).trim().toLowerCase();
    if (/^(present|current|now|date|ongoing)$/.test(s)) return 'PRESENT';
    let m = s.match(/^([a-z]+)\.?,?\s*(\d{4})$/);
    let out = '';
    if (m) {
      const i = MONTHS.findIndex((x) => m[1].startsWith(x));
      out = m[2] + (i >= 0 ? '-' + String(i + 1).padStart(2, '0') : '');
    } else if ((m = s.match(/^(\d{1,2})\s*[\/.-]\s*(\d{4})$/))) {
      if (+m[1] >= 1 && +m[1] <= 12) out = m[2] + '-' + m[1].padStart(2, '0');
    } else if ((m = s.match(/^(\d{4})$/))) out = m[1];
    if (out) { const y = +out.slice(0, 4); if (y < 1970 || y > curYear() + 1) return ''; }
    return out;
  }
  function parseRange(line) {
    const m = line.match(RANGE);
    if (!m) return null;
    const a = tok(m[1]), b = tok(m[2]);
    if (!a || !b || a === 'PRESENT') return null;
    return { match: m[0], start: a, end: b === 'PRESENT' ? '' : b, current: b === 'PRESENT' };
  }
  const trimSep = (s) => s.replace(/\(\s*\)/g, ' ').replace(/^[\s|,;:()\-–—@]+|[\s|,;:()\-–—@]+$/g, '').replace(/\s{2,}/g, ' ').trim();

  function splitSections(lines) {
    const sec = { header: [] };
    let cur = 'header';
    let dropped = 0;
    for (const l of lines) {
      const k = headKey(l);
      if (k) { cur = k; sec[cur] = sec[cur] || []; continue; }
      if (/references?\s+(are\s+)?(available|on request|upon)/i.test(l)) { dropped++; continue; }
      if (/\b\d{13}\b/.test(l.replace(/[\s-]/g, '')) && /\b(id|identity)\b/i.test(l)) { dropped++; continue; }
      if (cur === 'personal' || cur === 'references') { dropped++; continue; }
      if (PRIVATE_START.test(l) && l.length < 90 && /[:\-]/.test(l.slice(0, 40))) { dropped++; continue; }
      (sec[cur] = sec[cur] || []).push(l);
    }
    sec._dropped = dropped;
    return sec;
  }

  function looksHeaderish(l) {
    return !!l && !l.startsWith('•') && l.length <= 70 && !/[.:;]$/.test(l) && /^[A-Z0-9(]/.test(l) && l.split(/\s+/).length <= 8 && !RANGE.test(l);
  }

  function resolveRoleCompany(parts) {
    let a = '', b = '';
    if (parts.length === 1) {
      const pieces = parts[0].split(/\s+(?:at|@)\s+|\s*\|\s*|\s+[-–—]\s+|,\s+/).map((x) => x.trim()).filter(Boolean);
      a = pieces[0] || ''; b = pieces[1] || '';
    } else if (parts.length >= 2) { a = parts[parts.length - 2]; b = parts[parts.length - 1]; }
    if (!b) return { role: a, company: '' };
    const ra = ROLE_RE.test(a), rb = ROLE_RE.test(b);
    if (rb && !ra) return { role: b, company: a };
    return { role: a, company: b };
  }

  function parseExperience(lines) {
    const dates = [];
    lines.forEach((l, i) => {
      if (l.startsWith('•')) return;
      const r = parseRange(l);
      if (!r) return;
      const rest = trimSep(l.replace(r.match, ' '));
      if (rest.length > 80) return; // a sentence that merely mentions years
      dates.push({ i, r, rest });
    });
    if (!dates.length) return [];
    // Pass 1: header lines for every entry.
    dates.forEach((d, n) => {
      const lo = n ? dates[n - 1].i + 1 : 0;
      const prev = [];
      const maxPrev = d.rest ? 1 : 2;
      for (let j = d.i - 1; j >= lo && prev.length < maxPrev; j--) {
        if (!looksHeaderish(lines[j])) break;
        prev.unshift({ j, t: lines[j] });
      }
      d.prev = prev;
      d.hdrStart = prev.length ? prev[0].j : d.i;
      d.next = [];
    });
    dates.forEach((d, n) => {
      const hi = n < dates.length - 1 ? dates[n + 1].hdrStart : lines.length;
      if (!d.rest && !d.prev.length) {
        for (let j = d.i + 1; j < hi && d.next.length < 2; j++) {
          if (!looksHeaderish(lines[j])) break;
          d.next.push({ j, t: lines[j] });
        }
      }
      d.bodyStart = d.next.length ? d.next[d.next.length - 1].j + 1 : d.i + 1;
      d.bodyEnd = hi;
    });
    return dates.map((d) => {
      const parts = [...d.prev.map((x) => x.t), ...(d.rest ? [d.rest] : []), ...d.next.map((x) => x.t)].map(trimSep).filter(Boolean);
      const rc = resolveRoleCompany(parts);
      const body = lines.slice(d.bodyStart, d.bodyEnd);
      const hasBullets = body.some((l) => l.startsWith('•'));
      const bullets = [];
      const summ = [];
      for (const l of body) {
        if (l.startsWith('•')) bullets.push(l.slice(1).trim());
        else if (hasBullets) { if (bullets.length) bullets[bullets.length - 1] += ' ' + l; else summ.push(l); }
        else if (bullets.length && /^[a-z]/.test(l)) bullets[bullets.length - 1] += ' ' + l;
        else bullets.push(l);
      }
      const finalBullets = hasBullets ? bullets : bullets;
      return {
        id: U.uid(), role: rc.role.slice(0, 100), company: rc.company.slice(0, 100), location: '',
        start: d.r.start, end: d.r.end, current: d.r.current, summary: summ.join(' ').slice(0, 600),
        bullets: finalBullets.map((b) => b.trim().slice(0, 400)).filter(Boolean).slice(0, 10)
      };
    }).filter((e) => e.role || e.company);
  }

  const lastYear = (s) => { const m = String(s).match(/\b(19[7-9]\d|20[0-3]\d)\b/g); return m ? m[m.length - 1] : ''; };
  const stripYears = (s) => trimSep(s.replace(/\(?\b(?:19[7-9]\d|20[0-3]\d)\b(?:\s*[-–—]\s*(?:\b(?:19[7-9]\d|20[0-3]\d)\b|present|current))?\)?/gi, ' '));

  function parseEducation(lines) {
    const out = [];
    let cur = null;
    for (const raw of lines) {
      const isB = raw.startsWith('•');
      const l = raw.replace(/^•\s*/, '');
      if (!isB && QUAL_RE.test(l) && (!cur || cur.qualification)) {
        cur = { id: U.uid(), qualification: '', institution: '', year: '', details: '' };
        out.push(cur);
        const y = lastYear(l);
        const t = stripYears(l);
        const parts = t.split(/\s+(?:at|@)\s+|\s*\|\s*|\s+[-–—]\s+|,\s+/).map((x) => x.trim()).filter(Boolean);
        cur.qualification = (parts[0] || t).slice(0, 140);
        if (parts[1]) cur.institution = parts.slice(1).join(', ').slice(0, 140);
        cur.year = y;
      } else if (cur) {
        const y = lastYear(l);
        if (y) cur.year = cur.year || y;
        const t = stripYears(l);
        if (!t) continue;
        if (isB) cur.details = (cur.details ? cur.details + '; ' : '') + t;
        else if (!cur.institution) cur.institution = t.slice(0, 140);
        else cur.details = (cur.details ? cur.details + '; ' : '') + t;
        cur.details = cur.details.slice(0, 400);
      }
    }
    return out.slice(0, 10);
  }

  function parseCerts(lines) {
    return lines.map((l) => l.replace(/^•\s*/, '')).filter((l) => l.length > 2).slice(0, 20).map((l) => {
      const y = lastYear(l);
      const t = stripYears(l);
      const parts = t.split(/\s+[-–—]\s+|\s*\|\s*/).map((x) => x.trim()).filter(Boolean);
      return { id: U.uid(), name: (parts[0] || t).slice(0, 140), issuer: (parts[1] || '').slice(0, 100), year: y };
    }).filter((c) => c.name);
  }

  function parseSkills(lines) {
    const out = [];
    const seen = new Set();
    for (const raw of lines) {
      let l = raw.replace(/^•\s*/, '');
      let group = '';
      const c = l.match(/^([A-Za-z][A-Za-z &/]{1,28}):\s*(.+)$/);
      if (c) { group = c[1].trim(); l = c[2]; }
      for (let s of l.split(/[,;|•·]|\s{3,}/)) {
        s = s.trim().replace(/^[-–—]\s*/, '').replace(/[.]$/, '');
        if (s.length < 2 || s.length > 40 || s.split(/\s+/).length > 5) continue;
        const k = s.toLowerCase();
        if (seen.has(k)) continue;
        seen.add(k);
        out.push({ id: U.uid(), name: s, group: group.slice(0, 40) });
      }
    }
    return out.slice(0, 40);
  }

  function parseLanguages(lines) {
    const out = [];
    const seen = new Set();
    for (const raw of lines) {
      for (let s of raw.replace(/^•\s*/, '').split(/[,;|•]/)) {
        s = s.trim();
        if (!s) continue;
        const m = s.match(/^([A-Za-z][A-Za-z' -]{1,24}?)\s*(?:\(([^)]+)\)|[-–—:]\s*(.+))?$/);
        if (!m) continue;
        const name = m[1].trim();
        if (seen.has(name.toLowerCase()) || name.split(/\s+/).length > 3) continue;
        seen.add(name.toLowerCase());
        out.push({ id: U.uid(), name, level: (m[2] || m[3] || '').trim().slice(0, 30) });
      }
    }
    return out.slice(0, 8);
  }

  function parseProjects(lines) {
    return lines.map((l) => l.replace(/^•\s*/, '')).filter((l) => l.length > 12).slice(0, 8).map((l) => {
      const m = l.match(/^(.{8,80}?[.:–—-])\s+(.+)$/);
      const title = (m ? m[1].replace(/[.:–—-]$/, '') : l.slice(0, 70)).trim();
      return { id: U.uid(), title: title.slice(0, 100), summary: (m ? m[2] : l.length > 70 ? l : '').slice(0, 600), result: '', link: '' };
    });
  }

  const titleCase = (s) => (s === s.toUpperCase() ? s.toLowerCase().replace(/\b[a-zà-ÿ]/g, (c) => c.toUpperCase()) : s);

  function parseHeader(lines, whole) {
    const text = lines.join('\n');
    const email = (text.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) || whole.match(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/) || [''])[0];
    const noEmail = text.replace(/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g, ' ');
    let phone = '';
    for (const l of lines.slice(0, 14)) {
      const m = l.replace(/[A-Za-z0-9._%+-]+@\S+/g, ' ').match(/(?:\+\s?27|\b0)[\s().-]*\d{2}[\s().-]*\d{3}[\s.-]*\d{4}\b/) || l.match(/\+\d[\d\s().-]{8,16}\d/);
      if (m) { const digits = m[0].replace(/\D/g, ''); if (digits.length >= 9 && digits.length <= 15 && digits.length !== 13) { phone = m[0].replace(/\s{2,}/g, ' ').trim(); break; } }
    }
    const links = { linkedin: '', github: '', website: '' };
    const li = noEmail.match(/(?:https?:\/\/)?(?:[\w]+\.)?linkedin\.com\/(?:in|pub)\/[\w%.-]+\/?/i);
    const gh = noEmail.match(/(?:https?:\/\/)?(?:www\.)?github\.com\/[\w-]+/i);
    if (li) links.linkedin = li[0];
    if (gh) links.github = gh[0];
    const web = noEmail.replace(/linkedin\.com\S*|github\.com\S*/gi, ' ').match(/(?:https?:\/\/|www\.)[^\s,|]+/i);
    if (web) links.website = web[0];

    const found = [];
    PLACES.forEach((p) => { const i = noEmail.search(new RegExp('\\b' + p + '\\b', 'i')); if (i >= 0) found.push([i, p]); });
    found.sort((a, b) => a[0] - b[0]);
    const location = found.slice(0, 2).map((x) => x[1]).join(', ');

    let name = '', nameIdx = -1;
    for (let i = 0; i < Math.min(lines.length, 8); i++) {
      let l = lines[i].replace(/^name\s*:\s*/i, '').trim();
      if (/curriculum|r[eé]sum[eé]|^cv$/i.test(l) || /@/.test(l) || /\d{5,}/.test(l) || /https?:|www\./i.test(l) || headKey(l)) continue;
      const w = l.split(/\s+/);
      if (w.length >= 2 && w.length <= 4 && l.length <= 40 && w.every((x) => /^[A-Za-zÀ-ÖØ-öø-ÿ'’.-]+$/.test(x))) { name = titleCase(l); nameIdx = i; break; }
    }
    let headline = '';
    for (let i = nameIdx + 1; i < Math.min(lines.length, nameIdx + 4); i++) {
      if (nameIdx < 0) break;
      const l = lines[i];
      if (!l || /\d/.test(l) || /@|https?:|www\./i.test(l) || l.length < 4 || l.length > 80 || headKey(l)) continue;
      if (PLACES.some((p) => new RegExp('\\b' + p + '\\b', 'i').test(l))) continue;
      if (/^(tel|cell|mobile|phone|email|address|contact)\b/i.test(l)) continue;
      headline = titleCase(l.replace(/^[•|]\s*/, ''));
      break;
    }
    return { name, headline, email, phone, location, links };
  }

  function parseCV(raw) {
    const lines = prep(raw);
    const warnings = [];
    if (lines.join(' ').length < 80) return { empty: true, warnings: ['There is almost no text in this file.'] };
    const sec = splitSections(lines);
    const whole = lines.join('\n');
    const h = parseHeader(sec.header, whole);
    let bio = (sec.summary || []).map((l) => l.replace(/^•\s*/, '')).join(' ').replace(/\s+/g, ' ').trim().slice(0, 700);
    const experience = parseExperience(sec.experience || []);
    const education = parseEducation(sec.education || []);
    const certifications = parseCerts(sec.certs || []);
    const skills = parseSkills(sec.skills || []);
    const languages = parseLanguages(sec.languages || []);
    const projects = parseProjects(sec.projects || []);
    if (!h.name) warnings.push('Could not find your name. Add it on the Profile page.');
    if (!(sec.experience || []).length) warnings.push('No "Experience" heading found. If your roles are missing, add them on the Experience page.');
    else if (!experience.length) warnings.push('Found an Experience section but could not read the dated roles. Add them on the Experience page.');
    if (sec._dropped) warnings.push('Skipped ' + sec._dropped + ' personal-detail line(s) (ID number, birth date, referees etc.). They are never imported or published.');
    if (experience.some((e) => !e.company)) warnings.push('Some roles have no company. Check the review list below.');
    return {
      profile: { name: h.name, headline: h.headline, location: h.location, bio, email: h.email, phone: h.phone, links: h.links },
      experience, education, certifications, skills, languages, projects, warnings
    };
  }

  // Merge parsed CV data into portfolio data `d` (mutates and returns d).
  function merge(d, parsed, opt) {
    opt = opt || {};
    const sec = opt.sections || {};
    const replace = opt.mode === 'replace';
    const sameStr = (a, b) => String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
    if (sec.profile !== false && parsed.profile) {
      const p = parsed.profile;
      ['name', 'headline', 'location', 'bio', 'email', 'phone'].forEach((k) => { if (p[k] && (replace || !d.profile[k])) d.profile[k] = p[k]; });
      Object.keys(p.links || {}).forEach((k) => { if (p.links[k] && (replace || !d.profile.links[k])) d.profile.links[k] = p.links[k]; });
    }
    const lists = {
      experience: (a, b) => sameStr(a.role, b.role) && sameStr(a.company, b.company) && a.start === b.start,
      education: (a, b) => sameStr(a.qualification, b.qualification) && sameStr(a.institution, b.institution),
      certifications: (a, b) => sameStr(a.name, b.name),
      skills: (a, b) => sameStr(a.name, b.name),
      languages: (a, b) => sameStr(a.name, b.name),
      projects: (a, b) => sameStr(a.title, b.title)
    };
    Object.keys(lists).forEach((k) => {
      if (sec[k] === false || !parsed[k] || !parsed[k].length) return;
      if (replace) d[k] = parsed[k].map((x) => Object.assign({}, x));
      else parsed[k].forEach((x) => { if (!d[k].some((y) => lists[k](y, x))) d[k].push(Object.assign({}, x)); });
    });
    return d;
  }

  // ---- Bio generator (templates, offline) ----
  const joinList = (a) => (a.length <= 1 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);
  const sentence = (s) => { s = String(s || '').trim().replace(/\s+/g, ' '); return s && !/[.!?]$/.test(s) ? s + '.' : s; };
  function bio(a) {
    const first = String(a.name || '').trim().split(/\s+/)[0] || '';
    const role = String(a.role || 'professional').trim();
    const art = /^[aeiou]/i.test(role) ? 'an' : 'a';
    const yrs = a.years > 0 ? a.years + '+ years of experience' : '';
    const field = a.field ? ' in ' + String(a.field).trim() : '';
    const st = joinList((a.strengths || []).filter(Boolean).slice(0, 3).map((s) => String(s).toLowerCase()));
    const ach = sentence(a.achievement);
    const open = a.openTo ? 'Currently open to ' + String(a.openTo).trim().replace(/[.]$/, '') + '.' : '';
    const tone = a.tone || 'professional';
    let parts;
    if (tone === 'warm') {
      parts = [
        (first ? 'Hi, I’m ' + first : 'Hi') + ' — ' + art + ' ' + role + field + (yrs ? ' with ' + yrs : '') + '.',
        st ? 'People tend to describe my work as ' + st + ', and I take pride in getting the details right.' : 'I take pride in getting the details right.', ach, open];
    } else if (tone === 'bold') {
      parts = [U.cap(role) + field + '.' + (yrs ? ' ' + U.cap(yrs) + '.' : ''), ach, st ? 'What I bring to every team: ' + st + '.' : '', open];
    } else {
      parts = [U.cap(role) + (yrs ? ' with ' + yrs : '') + field + '.', st ? 'Known for ' + st + ', with a track record of delivering work that clients and colleagues can rely on.' : '', ach, open];
    }
    return parts.filter(Boolean).join(' ');
  }

  PF.cv = { parse: parseCV, merge, bio, prep, parseRange };
})();
