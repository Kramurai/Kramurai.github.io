/* Foto-Protokoll und Fotolisten: Alles bleibt im Tab. Nur wer es ankreuzt, behält einen Entwurf im Browser. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const MAX_SIDE = 1600, MAX_PHOTOS = 40;
  const photos = [];
  // Eine Liste je Anlass: Überschrift im PDF, empfohlene Fotos und freiwillige Angaben in Gruppen.
  const SHIP = ['Versand', [['versand', 'Verschickt am', 'date'], ['sendung', 'Paketdienst und Sendungsnummer'], ['gewicht', 'Gewicht laut Beleg']], 'Das kannst du später ergänzen.'];
  const PACK = ['Offenes Paket mit Polsterung', 'Geschlossenes Paket', 'Einlieferungsbeleg'];
  const LISTS = {
    retoure: { name: 'Retoure', title: 'Retoure', sub: 'Zustand und Versand',
      groups: [['Angaben', [['artikel', 'Artikel'], ['haendler', 'Händler'], ['bestellung', 'Bestellnummer'], ['grund', 'Grund der Rücksendung'], ['zubehoer', 'Zubehör im Paket']]], SHIP],
      shots: ['Artikel von vorn und hinten', 'Seriennummer oder Typenschild', 'Zubehör', ...PACK] },
    router: { name: 'Router oder Mietgerät', title: 'Router-Rückgabe', sub: 'Gerät, Zubehör und Versand',
      groups: [['Angaben', [['geraet', 'Gerät'], ['serie', 'Seriennummer oder MAC-Adresse'], ['anbieter', 'Anbieter'], ['kunde', 'Kundennummer'], ['zubehoer', 'Zubehör im Paket']]], SHIP],
      shots: ['Gerät von vorn und hinten', 'Typenschild mit Seriennummer', 'Netzteil, Kabel und Fernbedienung', ...PACK] },
    handy: { name: 'Handyverkauf', title: 'Handyverkauf', sub: 'Zustand und Versand',
      groups: [['Angaben', [['geraet', 'Hersteller, Modell und Speicher'], ['imei', 'IMEI oder Seriennummer'], ['portal', 'Ankaufportal oder Käufer'], ['preis', 'Vereinbarter Preis'], ['zustand', 'Angegebener Zustand'], ['zubehoer', 'Zubehör im Paket']]], SHIP],
      shots: ['Display eingeschaltet', 'Rückseite', 'Rahmen und Ecken', 'Kratzer oder Schäden nah', 'IMEI oder Seriennummer', 'Zubehör', ...PACK],
      checks: ['Vor dem Versand erledigt', ['Daten gesichert', 'Konto abgemeldet, Sperre aus', 'SIM-Karte und Speicherkarte entfernt', 'Auf Werkseinstellungen zurückgesetzt']] },
    auto: { name: 'Autoverkauf', title: 'Autoverkauf', sub: 'Zustand und Übergabe', note: 'Ersetzt keinen Kaufvertrag.',
      groups: [['Fahrzeug', [['fahrzeug', 'Marke und Modell'], ['fin', 'Fahrgestellnummer (FIN)'], ['kennzeichen', 'Kennzeichen'], ['km', 'Kilometerstand'], ['maengel', 'Bekannte Mängel'], ['unfall', 'Bekannte Unfallschäden']]],
        ['Übergabe', [['verkaeufer', 'Verkäufer'], ['kaeufer', 'Käufer'], ['preis', 'Kaufpreis und Zahlungsart'], ['tag', 'Übergeben am', 'date'], ['uhrzeit', 'Uhrzeit', 'time'], ['schluessel', 'Anzahl der Schlüssel'], ['zubehoer', 'Zubehör, zum Beispiel zweiter Radsatz']], 'Das kannst du später ergänzen.']],
      shots: ['Vorn und linke Seite', 'Hinten und rechte Seite', 'Fahrgestellnummer', 'Kilometerstand und Warnleuchten', 'Mängel und Schäden nah', 'Innenraum', 'Felgen und Reifen', 'Schlüssel, Papiere und Zubehör'],
      checks: ['Bei der Übergabe erledigt', ['Geld vollständig erhalten', 'Schlüssel übergeben', 'Fahrzeugschein (Teil I) übergeben', 'Fahrzeugbrief (Teil II) übergeben', 'HU-Bericht und Serviceheft übergeben', 'Eigene Konten und Apps vom Auto getrennt']],
      rule: on => (on.includes('Fahrzeugbrief (Teil II) übergeben') && !on.includes('Geld vollständig erhalten') ? 'Gib den Fahrzeugbrief erst heraus, wenn das ganze Geld da ist.' : ''),
      signs: ['Verkäufer', 'Käufer'] },
    reparatur: { name: 'Reparatur', title: 'Gerät zur Reparatur', sub: 'Zustand bei der Abgabe',
      groups: [['Angaben', [['geraet', 'Gerät'], ['serie', 'Seriennummer'], ['fehler', 'Was funktioniert nicht?'], ['wann', 'Wann tritt der Fehler auf?'], ['zubehoer', 'Mit abgegebenes Zubehör']]], ['Abgabe', [['betrieb', 'Betrieb'], ['tag', 'Abgegeben am', 'date'], ['auftrag', 'Auftragsnummer'], ['absprache', 'Vereinbarte Arbeiten und Kosten']]]],
      shots: ['Gerät von vorn und hinten', 'Seriennummer oder Typenschild', 'Sichtbarer Fehler oder Schaden', 'Zubehör bei der Abgabe', 'Abgabebeleg'] },
    mietwagen: { name: 'Mietwagen', title: 'Mietwagen', sub: 'Zustand bei der Übergabe',
      groups: [['Angaben', [['vermieter', 'Vermieter'], ['kennzeichen', 'Kennzeichen'], ['km', 'Kilometerstand und Tankfüllung'], ['ort', 'Ort'], ['tag', 'Tag', 'date'], ['uhrzeit', 'Uhrzeit', 'time']]]],
      shots: ['Vorn und linke Seite', 'Hinten und rechte Seite', 'Dach und Stoßstangen', 'Felgen', 'Vorhandene Schäden nah', 'Innenraum', 'Tankanzeige und Kilometerstand'], signs: ['Mieter', 'Vermieter'] },
    wohnung: { name: 'Wohnungsübergabe', title: 'Wohnungsübergabe', sub: 'Zustand bei der Übergabe',
      groups: [['Angaben', [['adresse', 'Wohnung'], ['tag', 'Übergeben am', 'date'], ['zaehler', 'Zählerstände'], ['schluessel', 'Anzahl der Schlüssel'], ['anwesend', 'Wer war dabei?']]]],
      shots: ['Alle Zimmer', 'Küche', 'Bad', 'Fenster, Türen und Böden', 'Schäden nah', 'Zähler mit Stand und Nummer', 'Alle Schlüssel'], signs: ['Wer übergibt', 'Wer übernimmt'] }
  };
  const fixed = $('protokoll').dataset.liste || '';
  let active = LISTS[fixed] || null;
  let busy = false;
  // Vorab laden, damit das Logo beim Öffnen des Druckfensters schon da ist.
  const raven = new Image(), word = new Image(), band = new Image(); raven.alt = band.alt = ''; band.className = 'fp-band'; word.alt = 'Kramurai';
  // Der Balken ist ein Bild. Hintergrundfarben lassen manche Browser im PDF weg, dann wäre die helle Schrift unsichtbar.
  band.src = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="230" viewBox="0 0 1800 230" preserveAspectRatio="none"><defs><linearGradient id="g"><stop stop-color="#143d38"/><stop offset="1" stop-color="#256b5b"/></linearGradient></defs><path fill="url(#g)" d="M0 0h1800v230H0z"/><path fill="#b8462e" d="M0 220h1800v10H0z"/></svg>');
  raven.src = '/assets/brand/kramurai-raven-tile.svg'; word.src = '/assets/brand/kramurai-wordmark-dark-background.svg';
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
      return blob;
    } finally { URL.revokeObjectURL(url); }
  }

  function list() {
    $('liste').replaceChildren(...photos.map((p, i) => {
      const li = document.createElement('li'), img = new Image(), box = document.createElement('div');
      const label = document.createElement('label'), input = document.createElement('input'), del = document.createElement('button');
      img.src = p.src; img.alt = `Foto ${i + 1}`;
      label.htmlFor = input.id = `text-${p.id}`; label.textContent = `Foto ${i + 1}`;
      input.value = p.text; input.maxLength = 160; input.placeholder = 'Was sieht man?'; input.autocomplete = 'off';
      input.addEventListener('input', () => { p.text = input.value; keep(); });
      del.type = 'button'; del.className = 'linkish'; del.textContent = 'Entfernen'; del.setAttribute('aria-label', `Foto ${i + 1} entfernen`);
      del.addEventListener('click', () => { URL.revokeObjectURL(p.src); photos.splice(photos.indexOf(p), 1); list(); shots(); keep(); say(`Foto entfernt. Noch ${photos.length}.`); });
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
  const values = () => Object.fromEntries([...$('angaben').querySelectorAll('input[id^="a-"]')].map(x => [x.id.slice(2), x.value]));
  const done = () => [...$('angaben').querySelectorAll('.fp-checks input:checked')].map(x => x.value);
  let known = {};
  function pick(text, on, change) {
    const label = make('label', 'gc-pick'), input = make('input'); input.type = 'checkbox'; input.value = text; input.checked = on; input.addEventListener('change', change);
    label.append(input, make('span', '', text)); return label;
  }
  function fields(ticked = [], signed = false) {
    known = { ...known, ...values() };
    const out = [];
    for (const [name, items, hint] of active ? active.groups : []) {
      out.push(make('h3', 'fp-sub', name), ...(hint ? [make('p', 'gc-hint', hint)] : []), ...items.map(([id, text, type]) => {
        const box = make('div', 'gc-field'), label = make('label', '', text), input = make('input');
        input.id = label.htmlFor = `a-${id}`; if (type) input.type = type; else { input.maxLength = 160; input.autocomplete = 'off'; } input.value = known[id] || ''; box.append(label, input); return box;
      }));
    }
    if (active && active.checks) {
      const set = make('fieldset', 'fp-checks'), warn = make('p', 'gc-verdict wait'), look = () => { warn.textContent = active.rule ? active.rule(done()) : ''; warn.hidden = !warn.textContent; };
      warn.setAttribute('role', 'status');
      set.append(make('legend', '', active.checks[0]), ...active.checks[1].map(t => pick(t, ticked.includes(t), look)), warn);
      out.push(set);
    }
    if (active && active.signs) { const box = make('div', 'fp-sign-pick'); box.append(pick('Felder für zwei Unterschriften ins PDF', signed, () => {}), make('p', 'gc-hint', 'Unterschreib nur, was wirklich stimmt.')); box.querySelector('input').id = 'unterschrift'; out.push(box); }
    $('angaben').replaceChildren(...out);
    const warn = $('angaben').querySelector('.fp-checks .gc-verdict'); if (warn) { warn.textContent = active.rule ? active.rule(done()) : ''; warn.hidden = !warn.textContent; }
  }

  // Entwurf: nur mit Haken, je Liste einer, in einer eigenen Datenbank. Ohne Haken wird nichts angelegt.
  const DRAFT_DB = 'kramurai-entwurf', DRAFT_KEY = `kramurai-entwurf:${fixed || 'frei'}`, DRAFT_DAYS = 90;
  const remember = $('merken');
  const flag = () => { try { return Number(localStorage.getItem(DRAFT_KEY)) || 0; } catch (_) { return 0; } };
  const store = (mode, act) => new Promise((ok, no) => {
    const open = indexedDB.open(DRAFT_DB, 1);
    open.onupgradeneeded = () => open.result.createObjectStore('drafts');
    open.onerror = () => no(open.error);
    open.onsuccess = () => {
      const db = open.result, tx = db.transaction('drafts', mode), req = act(tx.objectStore('drafts'));
      tx.oncomplete = () => { db.close(); ok(req && req.result); }; tx.onabort = tx.onerror = () => { db.close(); no(tx.error); };
    };
  });
  let timer = 0, writing = Promise.resolve(), unsaved = false;
  function save() {
    clearTimeout(timer); timer = 0;
    if (!remember.checked) return writing;
    const draft = { savedAt: Date.now(), anlass: $('anlass') ? $('anlass').value : '', titel: $('titel') ? $('titel').value : '', notiz: $('notiz').value, values: { ...known, ...values() }, checks: done(), sign: Boolean($('unterschrift') && $('unterschrift').checked), photos: photos.map(({ blob, shot, text }) => ({ blob, shot, text })) };
    writing = writing.then(async () => {
      if (!remember.checked) return;
      try { await store('readwrite', o => o.put(draft, DRAFT_KEY)); localStorage.setItem(DRAFT_KEY, String(draft.savedAt)); unsaved = Boolean(timer); }
      catch (_) { remember.checked = false; unsaved = true; $('merken-status').textContent = 'Der Entwurf passt nicht in den Speicher dieses Browsers. Speichere das PDF, bevor du den Tab schließt.'; }
    });
    return writing;
  }
  function keep() { unsaved = true; if (!remember.checked) return; clearTimeout(timer); timer = setTimeout(save, 300); }
  async function forget() {
    clearTimeout(timer); timer = 0; await writing;
    try { localStorage.removeItem(DRAFT_KEY); await store('readwrite', o => o.delete(DRAFT_KEY)); } catch (_) { return false; }
    return true;
  }
  const show = () => { $('entwurf-neu').hidden = !remember.checked; $('entwurf-neu').textContent = 'Entwurf löschen und neu anfangen'; sure = false; };
  let sure = false;
  remember.addEventListener('change', async () => {
    if (remember.checked) { show(); await save(); if (remember.checked) $('merken-status').textContent = 'Entwurf wird gemerkt.'; show(); return; }
    show(); $('merken-status').textContent = await forget() ? 'Entwurf gelöscht. Deine Angaben stehen nur noch in diesem Tab.' : 'Der Entwurf konnte nicht gelöscht werden.';
  });
  $('entwurf-neu').addEventListener('click', async () => {
    if (!sure) { sure = true; $('entwurf-neu').textContent = 'Wirklich alles löschen?'; return; }
    remember.checked = false;
    if (!await forget()) { $('merken-status').textContent = 'Der Entwurf konnte nicht gelöscht werden.'; remember.checked = true; show(); return; }
    photos.splice(0).forEach(p => URL.revokeObjectURL(p.src)); known = {}; $('angaben').replaceChildren(); $('protokoll').reset();
    active = LISTS[fixed || ($('anlass') && $('anlass').value)] || null; fields(); shots(); list(); say(''); show(); unsaved = false;
    $('merken-status').textContent = 'Entwurf gelöscht.'; remember.focus();
  });
  async function restore() {
    const at = flag(); if (!at) return;
    if (Date.now() - at > DRAFT_DAYS * 864e5) { await forget(); return; }
    busy = true; let d;
    try { d = await store('readonly', o => o.get(DRAFT_KEY)); } catch (_) { d = null; }
    if (!d) { busy = false; try { localStorage.removeItem(DRAFT_KEY); } catch (_) { /* Nichts zu tun. */ } return; }
    if ($('anlass')) { $('anlass').value = d.anlass; active = LISTS[d.anlass] || null; }
    if ($('titel')) $('titel').value = d.titel;
    $('notiz').value = d.notiz; $('angaben').replaceChildren(); known = { ...d.values }; fields(d.checks, d.sign);
    let lost = 0; for (const p of d.photos) { try { await put(p.blob, p.shot, p.text); } catch (_) { lost += 1; } }
    remember.checked = true; busy = false; list(); shots(); show();
    $('merken-status').textContent = `Dein Entwurf vom ${stamp(new Date(d.savedAt))} ist wieder da.${lost ? ' Ein Teil der Fotos war nicht mehr lesbar.' : ''}`;
  }

  let next = 1;
  async function put(blob, shot, text) {
    const src = URL.createObjectURL(blob), img = new Image(); img.src = src;
    try { await img.decode(); } catch (e) { URL.revokeObjectURL(src); throw e; }
    photos.push({ id: next++, blob, src, img, shot, text });
  }
  async function take(e, shot = '') {
    const files = [...e.target.files]; e.target.value = '';
    if (!files.length || busy) return;
    const back = e.target.id;
    busy = true; let bad = 0, over = 0;
    for (const f of files) {
      if (photos.length >= MAX_PHOTOS) { over += 1; continue; }
      say('Fotos werden vorbereitet …');
      try { await put(await shrink(f), shot, shot); } catch (_) { bad += 1; }
    }
    photos.sort((x, y) => order(x) - order(y) || x.id - y.id);
    busy = false; list(); shots(); keep();
    if ($(back)) $(back).focus({ preventScroll: true });
    say([photos.length === 1 ? '1 Foto bereit.' : `${photos.length} Fotos bereit.`, bad && `${bad === 1 ? 'Eine Datei konnte' : `${bad} Dateien konnten`} nicht gelesen werden. Nutze JPG oder PNG.`, over && `Mehr als ${MAX_PHOTOS} Fotos passen nicht in ein Protokoll.`].filter(Boolean).join(' '));
  }
  ['fotos', 'kamera'].forEach(id => $(id).addEventListener('change', e => take(e)));

  const day = v => (/^\d{4}-\d\d-\d\d$/.test(v) ? v.split('-').reverse().join('.') : v);
  const facts = () => (active ? active.groups : []).map(([name, items]) => [name, items.map(([id, text, type]) => { const v = $(`a-${id}`).value.trim(); return [text, type === 'date' ? day(v) : type === 'time' && v ? `${v} Uhr` : v]; }).filter(x => x[1])]).filter(g => g[1].length);
  // Ohne Warten aufbauen: Der Druckdialog muss direkt aus dem Fingertipp heraus öffnen.
  function sheet(rows) {
    const table = make('table', 'fp-facts'), body = make('tbody');
    rows.forEach(([k, v]) => { const tr = make('tr'), th = make('th', '', k); th.scope = 'row'; tr.append(th, make('td', '', v)); body.append(tr); });
    table.append(body); return table;
  }
  function signs(names) { const row = make('div', 'fp-signs'); names.forEach(n => row.append(make('p', '', `Ort, Datum, Unterschrift: ${n}`))); return row; }
  function build() {
    const doc = $('dokument'), title = ($('titel') && $('titel').value.trim()) || (active ? active.title : 'Foto-Protokoll'), notes = $('notiz').value.trim(), grid = make('div', 'fp-grid');
    photos.forEach((p, i) => { const f = make('figure', p.img.naturalHeight > p.img.naturalWidth * 1.1 ? 'hoch' : ''); p.img.alt = p.text || `Foto ${i + 1}`; f.append(p.img, make('figcaption', '', `${i + 1}. ${p.text.trim() || 'Ohne Beschreibung'}`)); grid.append(f); });
    const head = make('div', 'fp-head'), checks = done(), part = (name, ...content) => { const n = make('section'); n.append(make('h3', '', name), ...content); return n; };
    const ticks = make('ul', 'fp-ticks'); ticks.append(...checks.map(t => make('li', '', t)));
    // Der Claim ist eigener Text. Im fertigen Logo wäre er auf A4 zu klein.
    const brand = make('div', 'fp-brand'), name = make('div'); name.append(word, make('span', '', 'Einfach. Nützlich. Kostenlos.')); brand.append(raven, name);
    head.append(band, brand, make('p', '', `Erstellt am ${stamp(new Date())}`));
    doc.replaceChildren(head, make('h2', '', title), ...(active && active.title !== title ? [make('p', 'fp-under', active.title)] : active ? [make('p', 'fp-under', active.sub)] : []),
      make('p', 'fp-foot', 'Eigene Angaben und Fotos, von Kramurai nicht geprüft. Das Datum oben nennt die Erstellung des Protokolls, nicht den Zeitpunkt der Aufnahmen.' + (active && active.note ? ` ${active.note}` : '')),
      ...facts().map(([name, rows]) => part(name, sheet(rows))), ...(checks.length ? [part(active.checks[0], ticks)] : []),
      ...(notes ? [part('Notizen', make('p', 'fp-notes', notes))] : []), ...(photos.length ? [part(photos.length === 1 ? 'Foto' : 'Fotos', grid)] : []), ...(active && active.signs && $('unterschrift').checked ? [signs(active.signs)] : []));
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
    $('anlass').addEventListener('change', () => { const signed = Boolean($('unterschrift') && $('unterschrift').checked); active = LISTS[$('anlass').value] || null; fields([], signed); photos.sort((x, y) => order(x) - order(y) || x.id - y.id); list(); shots(); });
    active = LISTS[$('anlass').value] || null;
  }
  fields(); shots(); show();
  $('protokoll').addEventListener('input', e => { if (e.target.type !== 'file' && e.target !== remember) keep(); });
  $('protokoll').addEventListener('change', e => { if (e.target.type !== 'file' && e.target !== remember) keep(); });
  // Die Kamera schickt den Tab in den Hintergrund. Vorher alles sichern, falls Android ihn beendet.
  document.addEventListener('visibilitychange', () => { if (document.hidden && timer) save(); });
  window.addEventListener('beforeunload', e => { if (photos.length && (!remember.checked || unsaved)) e.preventDefault(); });
  restore();
})();
