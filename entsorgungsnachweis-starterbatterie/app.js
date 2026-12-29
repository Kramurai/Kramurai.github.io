/* Batterie-Entsorgungsnachweis: Angaben bleiben im Arbeitsspeicher dieses Tabs. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const val = id => $(id).value.trim();
  const DEPOSIT = 7.5, MAX_AGE_DAYS = 14;
  const say = t => { $('meldung').textContent = t; };
  const pad = n => String(n).padStart(2, '0');
  const german = d => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  const euro = n => `${n.toFixed(2).replace('.', ',')} €`;
  const make = (tag, cls, text) => { const n = document.createElement(tag); if (cls) n.className = cls; if (text) n.textContent = text; return n; };
  const fail = (id, text) => { $(id).setAttribute('aria-invalid', 'true'); say(text); $(id).focus(); return null; };

  function read() {
    ['anzahl', 'datum'].forEach(id => $(id).removeAttribute('aria-invalid')); say('');
    const count = Number(val('anzahl') || '1');
    if (!Number.isInteger(count) || count < 1) return fail('anzahl', 'Trage die Anzahl als ganze Zahl ein, zum Beispiel 1.');
    let date = null;
    if ($('datum').value) {
      const [y, m, d] = $('datum').value.split('-').map(Number); date = new Date(y, m - 1, d);
      if (date > new Date()) return fail('datum', 'Das Datum liegt in der Zukunft. Trage den Tag der Abgabe ein.');
    } else if ($('datum').validity.badInput) return fail('datum', 'Das Datum ist nicht vollständig.');
    return { name: val('name'), address: val('anschrift'), count, shop: val('haendler'), order: val('bestellung'), date };
  }

  // Ohne Angaben entsteht der leere Vordruck. tools/build_battery_form.cjs macht daraus das PDF zum Herunterladen.
  function build(f) {
    const table = make('table'), body = make('tbody');
    [['Name', f.name], ['Anschrift', f.address, 'hoch'], ['Anzahl der Starterbatterien', f.count ? String(f.count) : ''], ['Onlinehändler und Bestellnummer', [f.shop, f.order].filter(Boolean).join(', ')],
      ['Tag der Rückgabe', f.date ? german(f.date) : ''], ['Annahmestelle mit Anschrift', '', 'hoch']].forEach(([label, value, cls]) => {
      const tr = make('tr', cls), th = make('th', '', label); th.scope = 'row'; tr.append(th, make('td', '', value)); body.append(tr);
    });
    table.append(body);
    const sign = make('div', 'bn-sign'); sign.append(make('div', '', 'Ort und Datum'), make('div', '', 'Name, Unterschrift und Stempel der Annahmestelle'));
    $('vordruck').replaceChildren(make('h2', '', 'Rückgabenachweis für Starterbatterien'), make('p', '', 'Entsorgungsnachweis nach § 19 Absatz 2 Batterierecht-Durchführungsgesetz (BattDG)'), table,
      make('p', '', 'Die Annahmestelle bestätigt: Wir haben die oben genannten Starterbatterien am angegebenen Tag zurückgenommen. Pfand haben wir dafür nicht erstattet.'), sign,
      make('p', 'bn-foot', 'Der Nachweis darf höchstens zwei Wochen alt sein, wenn er beim Onlinehändler vorgelegt wird. Private Vorlage, kein amtliches Formular.'));
  }

  $('nachweis').addEventListener('submit', e => {
    e.preventDefault();
    const f = read(); if (!f) return;
    build(f);
    const before = document.title; document.title = 'Batterie-Entsorgungsnachweis';
    window.addEventListener('afterprint', () => { document.title = before; }, { once: true });
    window.print();
  });

  $('nachricht').addEventListener('click', () => {
    const f = read(); if (!f) return;
    if (!f.date) { fail('datum', 'Trage zuerst ein, wann du die Batterie abgegeben hast.'); return; }
    const last = new Date(f.date.getFullYear(), f.date.getMonth(), f.date.getDate() + MAX_AGE_DAYS), now = new Date(), late = last < new Date(now.getFullYear(), now.getMonth(), now.getDate());
    $('frist').className = late ? 'gc-verdict wait' : 'gc-verdict';
    $('frist').textContent = late ? `Der Nachweis ist wohl älter als zwei Wochen. Er war bis ${german(last)} gültig. Frag den Händler, ob er trotzdem zahlt.` : `Schick den Nachweis bis ${german(last)} an den Händler.`;
    const one = f.count === 1;
    $('nachrichttext').value = [`Guten Tag${f.shop ? `, Team von ${f.shop}` : ''},`, '',
      `am ${german(f.date)} habe ich ${one ? 'eine alte Starterbatterie' : `${f.count} alte Starterbatterien`} bei einer Annahmestelle zurückgegeben. Den Nachweis habe ich angehängt.`, '',
      `Bitte erstatten Sie mir das Pfand von ${euro(f.count * DEPOSIT)} (§ 19 Absatz 2 BattDG).`,
      ...(f.order ? [`Meine Bestellnummer: ${f.order}`] : []), '', 'Mit freundlichen Grüßen', f.name].join('\n').trim();
    $('text').hidden = false; $('nachrichttext').focus({ preventScroll: true }); $('frist').scrollIntoView({ block: 'center' });
  });

  $('kopieren').addEventListener('click', async () => {
    const t = $('nachrichttext');
    try { await navigator.clipboard.writeText(t.value); say('Nachricht kopiert.'); } catch (_) { t.select(); say('Markiert. Tippe jetzt auf „Kopieren“.'); }
  });
  build({});
})();
