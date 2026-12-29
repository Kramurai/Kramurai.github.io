/* Foto-Protokoll und Fotolisten: Bilder bleiben im Arbeitsspeicher dieses Tabs. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const MAX_SIDE = 1600, MAX_PHOTOS = 40;
  const photos = [];
  // Eine Liste je Anlass: Überschrift im PDF, freiwillige Angaben, empfohlene Fotos.
  const LISTS = {
    retoure: { name: 'Retoure', title: 'Retoure', sub: 'Zustand und Versand', fields: [['artikel', 'Artikel'], ['haendler', 'Händler'], ['bestellung', 'Bestellnummer'], ['zubehoer', 'Zubehör im Paket'], ['versand', 'Verschickt am'], ['sendung', 'Sendungsnummer']],
      shots: ['Artikel von vorn und hinten', 'Seriennummer oder Typenschild', 'Zubehör', 'Offenes Paket mit Inhalt', 'Geschlossenes Paket', 'Einlieferungsbeleg'] },
    router: { name: 'Router oder Mietgerät', title: 'Router-Rückgabe', sub: 'Gerät, Zubehör und Versand', fields: [['anbieter', 'Anbieter'], ['kunde', 'Kundennummer'], ['serie', 'Seriennummer des Geräts'], ['zubehoer', 'Zubehör im Paket'], ['versand', 'Verschickt am'], ['sendung', 'Sendungsnummer']],
      shots: ['Gerät von vorn und hinten', 'Typenschild mit Seriennummer', 'Netzteil, Kabel und Fernbedienung', 'Offenes Paket mit Inhalt', 'Geschlossenes Paket', 'Einlieferungsbeleg'] },
    handy: { name: 'Handyverkauf', title: 'Handyverkauf', sub: 'Zustand und Versand', fields: [['geraet', 'Hersteller, Modell und Speicher'], ['imei', 'IMEI oder Seriennummer'], ['portal', 'Ankaufportal oder Käufer'], ['preis', 'Vereinbarter Preis'], ['zustand', 'Angegebener Zustand'], ['zubehoer', 'Zubehör im Paket'], ['versand', 'Verschickt am'], ['sendung', 'Sendungsnummer']],
      checks: ['Daten gesichert', 'Vom Konto abgemeldet', 'SIM-Karte und Speicherkarte entfernt', 'Auf Werkseinstellungen zurückgesetzt'],
      shots: ['Display eingeschaltet', 'Rückseite', 'Rahmen und Ecken', 'Kratzer oder Schäden nah', 'IMEI in den Einstellungen', 'Offenes Paket mit Inhalt', 'Einlieferungsbeleg'] },
    auto: { name: 'Autoverkauf', title: 'Autoverkauf', sub: 'Zustand und Übergabe', fields: [['fahrzeug', 'Fahrzeug'], ['kennzeichen', 'Kennzeichen'], ['km', 'Kilometerstand'], ['kaeufer', 'Käufer'], ['uebergabe', 'Tag und Uhrzeit der Übergabe'], ['schluessel', 'Anzahl der Schlüssel']],
      shots: ['Vorn und linke Seite', 'Hinten und rechte Seite', 'Kilometerstand', 'Mängel und Schäden nah', 'Innenraum', 'Felgen und Reifen', 'Schlüssel, Papiere und Zubehör'] },
    reparatur: { name: 'Reparatur', title: 'Gerät zur Reparatur', sub: 'Zustand bei der Abgabe', fields: [['geraet', 'Gerät'], ['serie', 'Seriennummer'], ['betrieb', 'Betrieb'], ['fehler', 'Was funktioniert nicht?']],
      shots: ['Gerät von vorn und hinten', 'Seriennummer oder Typenschild', 'Sichtbarer Fehler oder Schaden', 'Zubehör bei der Abgabe', 'Abgabebeleg'] },
    mietwagen: { name: 'Mietwagen', title: 'Mietwagen', sub: 'Zustand bei der Übergabe', fields: [['vermieter', 'Vermieter'], ['kennzeichen', 'Kennzeichen'], ['km', 'Kilometerstand'], ['zeit', 'Ort, Tag und Uhrzeit']],
      shots: ['Vorn und linke Seite', 'Hinten und rechte Seite', 'Dach und Stoßstangen', 'Felgen', 'Vorhandene Schäden nah', 'Innenraum', 'Tankanzeige und Kilometerstand'] },
    wohnung: { name: 'Wohnungsübergabe', title: 'Wohnungsübergabe', sub: 'Zustand bei der Übergabe', fields: [['adresse', 'Wohnung'], ['zaehler', 'Zählerstände'], ['schluessel', 'Anzahl der Schlüssel'], ['anwesend', 'Wer war dabei?']],
      shots: ['Alle Zimmer', 'Küche', 'Bad', 'Fenster, Türen und Böden', 'Schäden nah', 'Zähler mit Stand und Nummer', 'Alle Schlüssel'] }
  };
  const fixed = $('protokoll').dataset.liste || '';
  let active = LISTS[fixed] || null;
  let busy = false;
  // Vorab laden, damit das Logo beim Öffnen des Druckfensters schon da ist.
  const logo = new Image(); logo.src = '/assets/brand/kramurai-logo-claim-light-background.svg'; logo.alt = 'Kramurai';
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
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
      del.addEventListener('click', () => { URL.revokeObjectURL(p.src); photos.splice(photos.indexOf(p), 1); list(); shots(); say(`Foto entfernt. Noch ${photos.length}.`); });
      box.append(label, input, del); li.append(img, box); return li;
    }));
  }

  const order = p => { const i = active ? active.shots.indexOf(p.shot) : -1; return i < 0 ? 99 : i; };
  function shots() {
    if (!$('vorschlaege')) return;
    $('vorschlaege').hidden = !active;
    $('vorschlagsliste').replaceChildren(...(active ? active.shots : []).map((shot, i) => {
      const li = make('li'), n = photos.filter(p => p.shot === shot).length, text = make('span', n ? 'done' : '', shot), row = make('div', 'fp-two');
      if (n) text.append(make('small', '', n === 1 ? '1 Foto' : `${n} Fotos`));
      for (const camera of [true, false]) {
        const input = make('input', 'fp-file'), label = make('label', `btn btn-secondary${camera ? ' fp-cam' : ''}`, camera ? 'Fotografieren' : 'Auswählen');
        input.type = 'file'; input.accept = 'image/*'; input.id = label.htmlFor = `${camera ? 'cam' : 'shot'}-${i}`;
        if (camera) input.setAttribute('capture', 'environment'); else input.multiple = true;
        input.setAttribute('aria-label', `${shot}: ${camera ? 'fotografieren' : 'Foto auswählen'}`);
        input.addEventListener('change', e => take(e, shot)); row.append(input, label);
      }
      li.append(text, row); return li;
    }));
  }
  function fields() {
    if (!$('angaben')) return;
    const old = Object.fromEntries([...$('angaben').querySelectorAll('input[id]')].map(x => [x.id, x.value]));
    $('angaben').replaceChildren(...(active ? active.fields : []).map(([id, text]) => {
      const box = make('div', 'gc-field'), label = make('label', '', text), input = make('input');
      input.id = label.htmlFor = `a-${id}`; input.maxLength = 160; input.autocomplete = 'off'; input.value = old[input.id] || ''; box.append(label, input); return box;
    }));
    if (active && active.checks) {
      const set = make('fieldset', 'fp-checks'); set.append(make('legend', '', 'Vor dem Versand erledigt'));
      active.checks.forEach(text => { const label = make('label', 'gc-pick'), input = make('input'); input.type = 'checkbox'; input.value = text; label.append(input, make('span', '', text)); set.append(label); });
      $('angaben').append(set);
    }
  }

  let next = 1;
  async function take(e, shot = '') {
    const files = [...e.target.files]; e.target.value = '';
    if (!files.length || busy) return;
    const back = e.target.id;
    busy = true; let bad = 0, over = 0;
    for (const f of files) {
      if (photos.length >= MAX_PHOTOS) { over += 1; continue; }
      say('Fotos werden vorbereitet …');
      try { const src = await shrink(f), img = new Image(); img.src = src; await img.decode(); photos.push({ id: next++, src, img, shot, text: shot }); } catch (_) { bad += 1; }
    }
    photos.sort((x, y) => order(x) - order(y) || x.id - y.id);
    busy = false; list(); shots();
    if ($(back)) $(back).focus({ preventScroll: true });
    say([photos.length === 1 ? '1 Foto bereit.' : `${photos.length} Fotos bereit.`, bad && `${bad === 1 ? 'Eine Datei konnte' : `${bad} Dateien konnten`} nicht gelesen werden. Nutze JPG oder PNG.`, over && `Mehr als ${MAX_PHOTOS} Fotos passen nicht in ein Protokoll.`].filter(Boolean).join(' '));
  }
  ['fotos', 'kamera'].forEach(id => $(id).addEventListener('change', e => take(e)));

  const facts = () => (active ? active.fields : []).map(([id, text]) => [text, $(`a-${id}`).value.trim()]).filter(r => r[1]);
  const done = () => [...document.querySelectorAll('.fp-checks input:checked')].map(x => x.value);
  // Ohne Warten aufbauen: Der Druckdialog muss direkt aus dem Fingertipp heraus öffnen.
  function build() {
    const doc = $('dokument'), title = ($('titel') && $('titel').value.trim()) || (active ? active.title : 'Foto-Protokoll'), notes = $('notiz').value.trim(), grid = make('div', 'fp-grid');
    photos.forEach((p, i) => { const f = make('figure', p.img.naturalHeight > p.img.naturalWidth * 1.1 ? 'hoch' : ''); p.img.alt = p.text || `Foto ${i + 1}`; f.append(p.img, make('figcaption', '', `${i + 1}. ${p.text.trim() || 'Ohne Beschreibung'}`)); grid.append(f); });
    const rows = facts(), table = make('table', 'fp-facts'), body = make('tbody');
    rows.forEach(([k, v]) => { const tr = make('tr'), th = make('th', '', k); th.scope = 'row'; tr.append(th, make('td', '', v)); body.append(tr); });
    table.append(body);
    const head = make('div', 'fp-head'), checks = done(), part = (name, ...content) => { const n = make('section'); n.append(make('h3', '', name), ...content); return n; };
    const ticks = make('ul', 'fp-ticks'); ticks.append(...checks.map(t => make('li', '', t)));
    head.append(logo, make('p', '', `Erstellt am ${stamp(new Date())}`));
    doc.replaceChildren(head, make('h2', '', title), ...(active && active.title !== title ? [make('p', 'fp-under', active.title)] : active ? [make('p', 'fp-under', active.sub)] : []),
      make('p', 'fp-foot', 'Eigene Angaben und Fotos, von Kramurai nicht geprüft. Das Datum oben nennt die Erstellung des Protokolls, nicht den Zeitpunkt der Aufnahmen.'),
      ...(rows.length ? [part('Angaben', table)] : []), ...(checks.length ? [part('Vor dem Versand erledigt', ticks)] : []),
      ...(notes ? [part('Notizen', make('p', 'fp-notes', notes))] : []), ...(photos.length ? [part(photos.length === 1 ? 'Foto' : 'Fotos', grid)] : []));
    return title;
  }
  $('protokoll').addEventListener('submit', e => {
    e.preventDefault();
    if (busy) { say('Einen Moment, die Fotos werden noch vorbereitet.'); return; }
    if (!photos.length && !$('notiz').value.trim() && !facts().length && !done().length) { say('Füge zuerst ein Foto oder eine Notiz hinzu.'); $('fotos').focus(); return; }
    const before = document.title; document.title = build().replace(/[^\p{L}\p{N} ._-]/gu, '').trim() || 'Foto-Protokoll';
    window.addEventListener('afterprint', () => { document.title = before; }, { once: true });
    window.print();
  });
  if ($('anlass')) {
    $('anlass').append(...Object.entries(LISTS).map(([id, l]) => new Option(l.name, id)));
    $('anlass').addEventListener('change', () => { active = LISTS[$('anlass').value] || null; fields(); shots(); });
    active = LISTS[$('anlass').value] || null;
  }
  fields(); shots();
  window.addEventListener('beforeunload', e => { if (photos.length) e.preventDefault(); });
})();
