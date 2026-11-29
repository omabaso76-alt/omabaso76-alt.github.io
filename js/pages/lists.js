(function () {
  const PF = globalThis.PF;
  if (!PF.shell || !PF.shell.ok) return;
  const page = document.body.dataset.page;
  const CFG = {
    experience: { head: ['Experience', 'Your roles, newest first. This is the heart of your portfolio.'], lists: ['experience'] },
    education: { head: ['Education & certifications', 'Qualifications and courses that support your career.'], lists: ['education', 'certifications'] },
    projects: { head: ['Projects & highlights', 'Show results, not just duties.'], lists: ['highlights', 'projects'] }
  }[page];
  if (!CFG) return;
  PF.shell.head(CFG.head[0], CFG.head[1]);
  PF.editor.page(CFG.lists.map((n) => PF.editor.listPart(n)));
})();
