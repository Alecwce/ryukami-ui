// Pa11y-CI — auditoría profunda de accesibilidad (axe + HTML_CodeSniffer).
//
// levelCapWhenNeedsReview: axe marca "needsFurtherReview" (incomplete) los
// textos sobre el fondo con patrón dither del body: no puede determinar el
// fondo sólido y pide revisión manual. Esos casos se verificaron con contraste
// calculado en Chrome real (≥ 9:1 en headings slate-900 sobre canvas claro),
// así que se reportan como warning en vez de error. Las violaciones reales
// confirmadas por axe (p. ej. gutter del CodeBlock a 3.34:1) siguen siendo
// error y bloquean CI con threshold 0.
module.exports = {
  defaults: {
    standard: 'WCAG2AA',
    runners: ['axe', 'htmlcs'],
    threshold: 0,
    levelCapWhenNeedsReview: 'warning',
    timeout: 120000,
    chromeLaunchConfig: {
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    },
  },
  urls: [
    'http://127.0.0.1:4322/',
    'http://127.0.0.1:4322/docs/',
    'http://127.0.0.1:4322/docs/components/button/',
    'http://127.0.0.1:4322/docs/components/modal/',
    'http://127.0.0.1:4322/docs/components/input/',
    'http://127.0.0.1:4322/blocks/',
    'http://127.0.0.1:4322/themes/',
  ],
};
