/* LMSM – Formatu LMSM (FormatuLMSM.html husi servidór) uza Tailwind no Lucide husi CDN, ne'ebé Content-Security-Policy bloke.
 * Ne'e troka tag rua ne'e ho kópia iha docs/vendor (CSS ne'ebé jera ona + ikon Lucide), tama direta iha HTML (srcdoc).
 * lmsmFormatu(html) → Promise<html>. Se kópia la karrega, fó fali HTML orijinál. */
(function () {
  'use strict';
  if (window.lmsmFormatu) return;
  const CSS = 'vendor/formatu/tailwind.min.css', ICO = 'vendor/lucide@0.460.0/lucide.min.js';
  let P = null;
  const txt = u => fetch(u).then(r => { if (!r.ok) throw new Error(u + ' ' + r.status); return r.text(); });
  window.lmsmFormatu = async function (html) {
    html = String(html || '');
    try {
      P = P || Promise.all([txt(CSS), txt(ICO)]).catch(e => { P = null; throw e; });
      const [css, ico] = await P;
      return html
        .replace(/<script[^>]*cdn\.tailwindcss\.com[^>]*>\s*<\/script>/i, () => '<style>' + css.replace(/<\/style/gi, '<\\/style') + '</style>')
        .replace(/<script[^>]*unpkg\.com\/lucide[^>]*>\s*<\/script>/i, () => '<script>' + ico.replace(/<\/script/gi, '<\\/script') + '<\/script>');
    } catch (e) { self.lmsmErr && lmsmErr(e, 'formatu-local'); return html; }
  };
})();
