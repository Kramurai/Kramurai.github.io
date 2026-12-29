/* Farbiger Kopf für Kramurai-PDFs. Die Bilder werden beim Laden der Seite geholt, damit sie beim Drucken da sind. */
window.kramuraiPdfHead = (() => {
  'use strict';
  const raven = new Image(), word = new Image(), band = new Image();
  raven.alt = band.alt = ''; word.alt = 'Kramurai'; band.className = 'pdf-band';
  // Der Balken ist ein Bild. Hintergrundfarben lassen manche Browser im PDF weg, dann wäre die helle Schrift unsichtbar.
  band.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="230" viewBox="0 0 1800 230" preserveAspectRatio="none"><defs><linearGradient id="g"><stop stop-color="#143d38"/><stop offset="1" stop-color="#256b5b"/></linearGradient></defs><path fill="url(#g)" d="M0 0h1800v230H0z"/><path fill="#b8462e" d="M0 220h1800v10H0z"/></svg>');
  raven.src = '/assets/brand/kramurai-raven-tile.svg'; word.src = '/assets/brand/kramurai-wordmark-dark-background.svg';
  return right => {
    const head = document.createElement('div'), brand = document.createElement('div'), name = document.createElement('div'), claim = document.createElement('span'), note = document.createElement('p');
    // Der Claim ist eigener Text. Im fertigen Logo wäre er auf A4 zu klein.
    head.className = 'pdf-head'; brand.className = 'pdf-brand'; claim.textContent = 'Einfach. Nützlich. Kostenlos.'; note.textContent = right;
    name.append(word, claim); brand.append(raven, name); head.append(band, brand, note); return head;
  };
})();
