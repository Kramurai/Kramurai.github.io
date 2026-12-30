/* Vorgänge aus den im Dezember 2026 entfernten Helfern: ansehen, als Datei sichern, löschen. Nichts verlässt den Browser. */
(() => {
  'use strict';
  const box = document.querySelector('[data-old-cases]');
  if (!box) return;
  const HELPERS = {
    'kramurai-router-return-v1': 'Router oder Mietgerät', 'kramurai-tradein-v1': 'Handyverkauf',
    'kramurai-car-sale-v1': 'Autoverkauf', 'kramurai-return-v1': 'Retoure', 'kramurai-battery-v1': 'Starterbatterie', 'kramurai-repair-v1': 'Reparatur'
  };
  const LABELS = {
    item: 'Gegenstand', party: 'Beteiligte', condition: 'Zustand', accessories: 'Zubehör', shipment: 'Versand', return: 'Rückmeldung', offer: 'Angebot', privacy: 'Daten auf dem Gerät',
    intake: 'Abgabe', returned: 'Rückgabe', person: 'Person', battery: 'Batterie', proof: 'Nachweis', documents: 'Unterlagen', handover: 'Übergabe', payment: 'Zahlung', sale: 'Verkauf', photoNotes: 'Fotobeschreibungen',
    name: 'Name', manufacturer: 'Hersteller', model: 'Modell', serial: 'Seriennummer', mac: 'MAC-Adresse', imei: 'IMEI', reason: 'Grund', sender: 'Absender', recipient: 'Empfänger', provider: 'Anbieter', customerNo: 'Kundennummer',
    rating: 'Einschätzung', note: 'Notiz', other: 'Weiteres', carrier: 'Versanddienst', tracking: 'Sendungsnummer', date: 'Datum', weight: 'Gewicht', powerSupply: 'Netzteil', cable: 'Kabel', manual: 'Anleitung', originalBox: 'Originalkarton',
    registration: 'Kennzeichen', firstRegistration: 'Erstzulassung', mileage: 'Kilometerstand', hu: 'Hauptuntersuchung', seller: 'Verkäufer', buyer: 'Käufer', sellerContact: 'Kontakt Verkäufer', buyerContact: 'Kontakt Käufer',
    defects: 'Mängel', repairs: 'Reparaturen', price: 'Preis', amount: 'Betrag', status: 'Stand', reference: 'Kennung', fault: 'Fehler', result: 'Ergebnis', quantity: 'Anzahl', type: 'Bezeichnung', capacity: 'Kapazität', notes: 'Bemerkungen', street: 'Straße', city: 'Ort', collectionSite: 'Annahmestelle',
    accessoryStatus: 'Stand Zubehör', costNotes: 'Kosten und Absprachen', occurrence: 'Auftreten', functionCheck: 'Funktionsprüfung', openIssues: 'Offene Punkte', testNote: 'Prüfumfang',
    confirmed: 'Bestätigt', confirmationDate: 'Bestätigt am', confirmationRef: 'Kennung der Bestätigung', originalAmount: 'Erstes Angebot', originalClass: 'Erste Einstufung', revisedAmount: 'Neues Angebot', revisedDate: 'Neues Angebot vom', revisedReason: 'Begründung',
    backup: 'Datensicherung', simRemoved: 'SIM entfernt', sdRemoved: 'Speicherkarte entfernt', accountRemoved: 'Konto entfernt', lockDisabled: 'Sperre ausgeschaltet', reset: 'Zurückgesetzt',
    driveability: 'Fahrbereitschaft', accidents: 'Unfälle', checkedAt: 'Geprüft am', damageHistory: 'Frühere Schäden', inspection: 'Besichtigung', extraWheels: 'Zusätzliche Räder', chargingCable: 'Ladekabel', tools: 'Werkzeug',
    coc: 'COC-Papier', abe: 'ABE', digitalServices: 'Digitale Dienste', partI: 'Zulassungsbescheinigung Teil I', partII: 'Zulassungsbescheinigung Teil II', service: 'Serviceheft', invoices: 'Rechnungen', contractStatus: 'Kaufvertrag', contractNote: 'Notiz zum Vertrag',
    method: 'Zahlungsart', registered: 'Zulassung', time: 'Uhrzeit', place: 'Ort', keyCount: 'Anzahl Schlüssel', vehicle: 'Fahrzeug', keys: 'Schlüssel', papers: 'Papiere', remote: 'Fernbedienung', followup: 'Danach', insurance: 'Versicherung',
    refund: 'Pfand', refundStatus: 'Stand Pfand', refundDate: 'Pfand erhalten am', issuedDate: 'Ausgestellt am', submittedDate: 'Eingereicht am',
    overall: 'Gesamtansicht', openPackage: 'Offenes Paket', protected: 'Verpackung', closedPackage: 'Geschlossenes Paket', receipt: 'Beleg', displayOn: 'Display', back: 'Rückseite', odometer: 'Kilometerstand', damage: 'Schaden 1', damage2: 'Schaden 2', interior: 'Innenraum',
    beforeOverall: 'Vorher, Gesamtansicht', beforeDetail: 'Vorher, Detail', afterOverall: 'Nachher, Gesamtansicht', afterDetail: 'Nachher, Detail'
  };
  // Auswahlfelder standen als Kürzel im Speicher.
  const VALUES = {
    vorbereitung: 'In Vorbereitung', abgegeben: 'Abgegeben oder verschickt', zurueck: 'Zurückerhalten', offen: 'Noch offen', unbekannt: 'Noch nicht erfasst', keines: 'Kein Zubehör', liste: 'Siehe Liste',
    behoben: 'Fehler beim Test nicht mehr aufgetreten', weiterhin: 'Fehler tritt weiterhin auf', teilweise: 'Teilweise behoben oder anderes Problem', vollstaendig: 'Nach eigener Prüfung vollständig', fehlt: 'Es fehlt etwas oder weicht ab'
  };
  // Diese Werte hat ein Helfer beim ersten Öffnen selbst eingetragen. Sie zählen nicht als Eingabe.
  const PRESET = ['', '1', 'Gebrauchte Fahrzeug-Starterbatterie', 'vorbereitung', 'offen', 'unbekannt'];
  const isGroup = v => v && typeof v === 'object' && !Array.isArray(v);
  const groups = s => Object.entries(s).filter(([k, v]) => isGroup(v) && k !== 'extraPhotos');
  const hasInput = s => groups(s).some(([, g]) => Object.values(g).some(v => v === true || (typeof v === 'string' && !PRESET.includes(v.trim()))));

  function readCases() {
    const found = new Map();
    for (let i = 0; i < localStorage.length; i += 1) {
      const key = localStorage.key(i), helper = Object.keys(HELPERS).find(h => key === h || key.startsWith(`${h}:case:`) || key.startsWith(`${h}-case`));
      if (!helper) continue;
      try {
        const state = JSON.parse(localStorage.getItem(key));
        if (!state || typeof state.caseId !== 'string') continue;
        const old = found.get(state.caseId);
        if (!old || String(state.updatedAt) > String(old.state.updatedAt)) found.set(state.caseId, { helper, state, keys: [...(old ? old.keys : []), key] });
        else old.keys.push(key);
      } catch (_) { /* Kein lesbarer Vorgang. */ }
    }
    return [...found.values()];
  }

  // Öffnet nur eine vorhandene Datenbank und legt keine neue an.
  const openDb = () => new Promise(done => {
    let req;
    try { req = indexedDB.open('kramurai-local', 1); } catch (_) { done(null); return; }
    req.onupgradeneeded = () => req.transaction.abort();
    req.onsuccess = () => done(req.result.objectStoreNames.contains('files') ? req.result : null);
    req.onerror = e => { e.preventDefault(); done(null); };
  });
  const readFiles = db => new Promise((done, fail) => {
    if (!db) { done([]); return; }
    const req = db.transaction('files', 'readonly').objectStore('files').getAll();
    req.onsuccess = () => done(req.result); req.onerror = () => fail(req.error);
  });
  const removeFiles = (db, keys) => new Promise((done, fail) => {
    if (!db || !keys.length) { done(); return; }
    const tx = db.transaction('files', 'readwrite'); keys.forEach(k => tx.objectStore('files').delete(k));
    tx.oncomplete = done; tx.onerror = () => fail(tx.error);
  });

  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const day = v => { const d = new Date(v); return isNaN(d) ? '' : d.toLocaleDateString('de-DE'); };
  const nameOf = c => String((c.state.item && c.state.item.name) || '').trim() || 'Ohne Bezeichnung';
  const dataUrl = blob => new Promise((done, fail) => { const r = new FileReader(); r.onload = () => done(r.result); r.onerror = () => fail(r.error); r.readAsDataURL(blob); });

  async function toHtml(c) {
    const rows = groups(c.state).map(([g, values]) => {
      const lines = Object.entries(values).filter(([, v]) => v === true || (typeof v === 'string' && v.trim())).map(([k, v]) => `<tr><th>${esc(LABELS[k] || k)}</th><td>${v === true ? 'Ja' : esc(Object.hasOwn(VALUES, v) ? VALUES[v] : v)}</td></tr>`).join('');
      return lines && `<h2>${esc(LABELS[g] || g)}</h2><table>${lines}</table>`;
    }).join('');
    const files = await Promise.all(c.files.map(async f => {
      const url = await dataUrl(f.blob), label = esc(LABELS[f.type] || String(f.type).replace(/^extra/, 'Weiteres Foto ')), file = esc(f.name || 'Beleg.pdf');
      return /^data:image\/(jpeg|png|webp|gif);/.test(url) ? `<figure><img src="${url}" alt=""><figcaption>${label}</figcaption></figure>` : `<p><a href="${esc(url)}" download="${file}">Beleg speichern: ${file}</a></p>`;
    }));
    return `<!doctype html><html lang="de"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${esc(nameOf(c))}</title><style>body{font:16px/1.5 sans-serif;max-width:760px;margin:24px auto;padding:0 16px}th{text-align:left;width:220px;vertical-align:top}td{white-space:pre-wrap;overflow-wrap:anywhere}figure{margin:0 0 20px}img{max-width:100%}</style><h1>${esc(nameOf(c))}</h1><p>${HELPERS[c.helper]}, zuletzt geändert am ${day(c.state.updatedAt)}</p>${rows}${files.join('')}</html>`;
  }

  async function start() {
    let all = [];
    try { all = readCases(); } catch (_) { return; }
    if (!all.length) return;
    const db = await openDb(), files = await readFiles(db);
    all.forEach(c => { c.files = files.filter(f => f.caseId === c.state.caseId && f.blob); });
    const cases = all.filter(c => c.files.length || hasInput(c.state));
    if (!cases.length) return;

    const list = document.createElement('ul'), status = document.createElement('p'), title = document.createElement('h2'), hint = document.createElement('p');
    title.textContent = 'Deine gespeicherten Vorgänge';
    hint.textContent = 'Sie liegen noch in diesem Browser. Sichere sie als Datei, wenn du sie behalten willst.';
    status.setAttribute('role', 'status');
    for (const c of cases) {
      const li = document.createElement('li'), text = document.createElement('p'), save = document.createElement('button'), del = document.createElement('button');
      text.textContent = `${nameOf(c)} (${HELPERS[c.helper]}${day(c.state.updatedAt) && `, ${day(c.state.updatedAt)}`})`;
      save.type = del.type = 'button'; save.className = 'btn btn-secondary'; save.textContent = 'Als Datei sichern'; del.className = 'linkish'; del.textContent = 'Löschen';
      save.setAttribute('aria-label', `${nameOf(c)} als Datei sichern`); del.setAttribute('aria-label', `${nameOf(c)} löschen`);
      save.addEventListener('click', async () => {
        save.disabled = true;
        try {
          const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([await toHtml(c)], { type: 'text/html' }));
          a.download = `${nameOf(c).replace(/[^\p{L}\p{N} _-]/gu, '').trim().slice(0, 60) || 'Vorgang'}.html`; document.body.append(a); a.click(); a.remove();
          setTimeout(() => URL.revokeObjectURL(a.href), 60000); status.textContent = 'Datei erstellt. Prüfe sie, bevor du den Vorgang löschst.';
        } catch (_) { status.textContent = 'Die Datei konnte nicht erstellt werden. Der Vorgang ist unverändert.'; }
        save.disabled = false;
      });
      let sure = false;
      del.addEventListener('click', async () => {
        if (!sure) { sure = true; del.textContent = 'Endgültig löschen?'; del.setAttribute('aria-label', `${nameOf(c)} endgültig löschen?`); return; }
        try {
          await removeFiles(db, c.files.map(f => f.key)); c.keys.forEach(k => localStorage.removeItem(k)); li.remove();
          status.textContent = 'Vorgang gelöscht.';
        } catch (_) { status.textContent = 'Löschen hat nicht geklappt. Bitte versuche es noch einmal.'; }
      });
      li.append(text, save, del); list.append(li);
    }
    box.append(title, hint, list, status); box.hidden = false;
  }
  start().catch(() => { /* Gespeicherte Vorgänge bleiben unverändert. */ });
})();
