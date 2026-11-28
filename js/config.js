(function () {
  const PF = (globalThis.PF = globalThis.PF || {});
  PF.config = {
    owner: 'omabaso76-alt',
    repo: 'omabaso76-alt.github.io',
    branch: 'main',
    dataPath: 'data/portfolio.json',
    siteUrl: 'https://omabaso76-alt.github.io',
    // Libraries used only for reading uploaded CVs (loaded on demand).
    cdn: {
      pdf: [
        'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.4.168/',
        'https://unpkg.com/pdfjs-dist@4.4.168/'
      ],
      jszip: [
        'https://cdn.jsdelivr.net/npm/jszip@3.10.1/dist/jszip.min.js',
        'https://unpkg.com/jszip@3.10.1/dist/jszip.min.js'
      ]
    }
  };
})();
