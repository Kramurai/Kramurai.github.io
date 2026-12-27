/* Foto-Protokoll: Bilder bleiben im Arbeitsspeicher dieses Tabs. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const MAX_SIDE = 1600, MAX_PHOTOS = 40;
  const photos = [];
  let busy = false;
  const say = t => { $('meldung').textContent = t; };
  const pad = n => String(n).padStart(2, '0');
  const stamp = d => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())} Uhr`;

  async function shrink(file) {
    const url = URL.createObjectURL(file);
    try {
      const img = new Image(); img.src = url; await img.decode();
      const k = Math.min(1, MAX_SIDE / Math.max(img.naturalWidth, img.naturalHeight));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
      const blob = await new Promise(r => c.toBlob(r, 'image/jpeg', 0.84));
      if (!blob) throw new Error('leer');
      return URL.createObjectURL(blob);
    } finally { URL.revokeObjectURL(url); }
  }

  function list() {
    $('liste').replaceChildren(...photos.map((p, i) => {
      const li = document.createElement('li'), img = new Image(), box = document.createElement('div');
      const label = document.createElement('label'), input = document.createElement('input'), del = document.createElement('button');
      img.src = p.src; img.alt = `Foto ${i + 1}`;
      label.htmlFor = input.id = `text-${p.id}`; label.textContent = `Foto ${i + 1}`;
      input.value = p.text; input.maxLength = 160; input.placeholder = 'Was sieht man?'; input.autocomplete = 'off';
      input.addEventListener('input', () => { p.text = input.value; });
      del.type = 'button'; del.className = 'linkish'; del.textContent = 'Entfernen'; del.setAttribute('aria-label', `Foto ${i + 1} entfernen`);
      del.addEventListener('click', () => { URL.revokeObjectURL(p.src); photos.splice(photos.indexOf(p), 1); list(); say(`Foto entfernt. Noch ${photos.length}.`); });
      box.append(label, input, del); li.append(img, box); return li;
    }));
  }

  let next = 1;
  $('fotos').addEventListener('change', async e => {
    const files = [...e.target.files]; e.target.value = '';
    if (!files.length || busy) return;
    busy = true; let bad = 0, over = 0;
    for (const f of files) {
      if (photos.length >= MAX_PHOTOS) { over += 1; continue; }
      say('Fotos werden vorbereitet …');
      try { const src = await shrink(f), img = new Image(); img.src = src; await img.decode(); photos.push({ id: next++, src, img, text: '' }); } catch (_) { bad += 1; }
    }
    busy = false; list();
    say([photos.length === 1 ? '1 Foto bereit.' : `${photos.length} Fotos bereit.`, bad && `${bad === 1 ? 'Eine Datei konnte' : `${bad} Dateien konnten`} nicht gelesen werden. Nutze JPG oder PNG.`, over && `Mehr als ${MAX_PHOTOS} Fotos passen nicht in ein Protokoll.`].filter(Boolean).join(' '));
  });

  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  // Ohne Warten aufbauen: Der Druckdialog muss direkt aus dem Fingertipp heraus öffnen.
  function build() {
    const doc = $('dokument'), title = $('titel').value.trim() || 'Foto-Protokoll', notes = $('notiz').value.trim(), grid = make('div', 'fp-grid');
    photos.forEach((p, i) => { const f = make('figure'); p.img.alt = p.text || `Foto ${i + 1}`; f.append(p.img, make('figcaption', '', `${i + 1}. ${p.text.trim() || 'Ohne Beschreibung'}`)); grid.append(f); });
    doc.replaceChildren(make('h2', '', title), make('p', '', `Erstellt am ${stamp(new Date())}`), ...(notes ? [make('p', 'fp-notes', notes)] : []), grid,
      make('p', 'fp-foot', 'Eigene Angaben und Fotos. Das Datum nennt die Erstellung des Protokolls, nicht den Zeitpunkt der Aufnahmen.'));
    return title;
  }
  $('protokoll').addEventListener('submit', e => {
    e.preventDefault();
    if (busy) { say('Einen Moment, die Fotos werden noch vorbereitet.'); return; }
    if (!photos.length && !$('notiz').value.trim()) { say('Füge zuerst ein Foto oder eine Notiz hinzu.'); $('fotos').focus(); return; }
    const before = document.title; document.title = build().replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'Foto-Protokoll';
    window.addEventListener('afterprint', () => { document.title = before; }, { once: true });
    window.print();
  });
  window.addEventListener('beforeunload', e => { if (photos.length) e.preventDefault(); });
})();
