/* Geld-zurück-Check: Antworten und Briefdaten bleiben im Arbeitsspeicher dieses Tabs. */
(() => {
  'use strict';
  const $ = (sel, root = document) => root.querySelector(sel);
  const pad = n => String(n).padStart(2, '0');
  const parse = v => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); if (!m) return null; const d = new Date(+m[1], +m[2] - 1, +m[3]); return d.getMonth() === +m[2] - 1 ? d : null; };
  const de = d => `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`;
  const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  // Letzter Tag des zwölften Monats nach dem Monat des Ausgangsdatums.
  const endOfTwelfthMonth = d => new Date(d.getFullYear() + 1, d.getMonth() + 1, 0);
  const plusOneYear = d => new Date(d.getFullYear() + 1, d.getMonth(), Math.min(d.getDate(), new Date(d.getFullYear() + 1, d.getMonth() + 1, 0).getDate()));
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const Y = today.getFullYear();
  const yearEnd = new Date(Y, 11, 31);
  const daysLeft = Math.round((yearEnd - today) / 864e5);
  const left = daysLeft === 0 ? 'heute letzter Tag' : daysLeft === 1 ? 'noch 1 Tag' : `noch ${daysLeft} Tage`;

  const LAW = 'https://www.gesetze-im-internet.de/';
  const topics = [
    {
      id: 'gutschein', yearEnd: true,
      title: 'Gutschein einlösen', gain: 'Wert des Gutscheins',
      deadline: `Gutscheine aus ${Y - 3}: 31.12.${Y}`,
      steps: [
        'Kaufdatum suchen. Ohne wirksame kürzere Frist gilt ein Gutschein drei Jahre, gerechnet ab dem Ende des Kaufjahres.',
        `Gutscheine aus ${Y - 3} deshalb spätestens am 31.12.${Y} einlösen.`,
        'Ist eine aufgedruckte kürzere Frist vorbei, frage trotzdem nach. Oft ist sie unwirksam, oder du bekommst zumindest einen Teil des Geldwerts.'
      ],
      source: ['Verbraucherzentrale', 'https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/gutscheine-als-geschenk-so-lange-sind-sie-gueltig-13861'],
      ics: `Gutscheine aus ${Y - 3} einlösen`
    },
    {
      id: 'steuer', yearEnd: true,
      title: 'Steuererklärung nachholen', gain: 'Ø 1.240 € Erstattung (2022)',
      deadline: `Freiwillige Erklärung für ${Y - 4}: 31.12.${Y}`,
      steps: [
        'Wer nicht zur Abgabe verpflichtet ist, hat vier Jahre Zeit. Für Pflichtfälle gelten kürzere Fristen.',
        `Die Erklärung für ${Y - 4} muss bis zum 31.12.${Y} beim Finanzamt sein. Kostenlos geht das online über ELSTER.`,
        'Lohnsteuerbescheinigung, Fahrten zur Arbeit und Ausgaben für den Beruf bereitlegen.'
      ],
      note: 'Der Durchschnitt stammt vom Statistischen Bundesamt und gilt nur für Arbeitnehmer, die etwas zurückbekamen. Es kann auch weniger oder nichts sein.',
      source: ['Statistisches Bundesamt', 'https://www.destatis.de/DE/Themen/Staat/Steuern/Lohnsteuer-Einkommensteuer/im-fokus-steuererklaerung.html'],
      ics: `Freiwillige Steuererklärung ${Y - 4} abgeben`
    },
    {
      id: 'nebenkosten',
      title: 'Verspätete Nebenkostenabrechnung', gain: 'Ganze Nachzahlung',
      deadline: 'Einwände: 12 Monate ab Zugang',
      steps: [
        'Die Abrechnung muss spätestens zwölf Monate nach Ende des Abrechnungszeitraums bei dir sein.',
        'Kam sie später, kann der Vermieter in der Regel keine Nachzahlung mehr verlangen. Ein Guthaben steht dir trotzdem zu.',
        'Trag unten zwei Daten ein. Du siehst sofort, ob die Abrechnung zu spät kam.'
      ],
      note: 'Ausnahme: Der Vermieter hat die Verspätung nicht zu vertreten. Nicht gezahlte Vorauszahlungen kann er weiter verlangen.',
      source: ['§ 556 BGB', LAW + 'bgb/__556.html'], letter: 'nebenkosten'
    },
    {
      id: 'kaution',
      title: 'Mietkaution zurückholen', gain: 'Kaution plus Zinsen',
      deadline: 'Verjährt in der Regel nach 3 Jahren zum Jahresende',
      steps: [
        'Gerichte geben Vermietern meist bis zu sechs Monate für die Abrechnung. Eine feste gesetzliche Frist gibt es nicht.',
        'Etwa sechs Wochen nach dem Auszug kannst du zur Abrechnung auffordern.',
        'Einbehalten darf der Vermieter nur, was er für eine konkrete Forderung braucht.'
      ],
      source: ['Berliner Mieterverein', 'https://www.berliner-mieterverein.de/recht/infoblaetter/info-7-mietkaution-und-die-rechte-des-mieters.htm'], letter: 'kaution'
    },
    {
      id: 'zuzahlung',
      title: 'Zuzahlungen zurückholen', gain: 'Alles über deiner Grenze',
      deadline: 'Bis zu 4 Jahre rückwirkend',
      steps: [
        'Mehr als 2 % des jährlichen Familien-Bruttoeinkommens musst du nicht zuzahlen, bei anerkannter chronischer Krankheit 1 %. Freibeträge für Partner und Kinder senken die Grenze.',
        'Belege sammeln. Viele Apotheken drucken dir eine Jahresübersicht aus.',
        'Bei deiner Krankenkasse den Antrag auf Zuzahlungsbefreiung oder Erstattung stellen. Sie meldet sich nicht von selbst.'
      ],
      source: ['Verbraucherzentrale', 'https://www.verbraucherzentrale.de/wissen/gesundheit-pflege/krankenversicherung/zuzahlungen-die-regeln-fuer-eine-befreiung-11108'],
      source2: ['Finanztip', 'https://www.finanztip.de/gkv/zuzahlungsbefreiung/']
    },
    {
      id: 'strom',
      title: 'Strom- oder Gasguthaben', gain: 'Dein Guthaben',
      deadline: 'Schlussrechnung: 6 Wochen, Auszahlung: 2 Wochen',
      steps: [
        'Der Anbieter muss spätestens sechs Wochen nach Lieferende die Schlussrechnung schicken.',
        'Ein Guthaben daraus muss er innerhalb von zwei Wochen auszahlen.',
        'Ist die Frist vorbei, erinnere den Anbieter schriftlich.'
      ],
      source: ['§ 40c EnWG', LAW + 'enwg_2005/__40c.html'], letter: 'strom'
    },
    {
      id: 'bahn',
      title: 'Bahn-Entschädigung', gain: '25 % oder 50 % vom Ticket',
      deadline: '3 Monate nach Ablauf des Tickets',
      steps: [
        'Ab 60 Minuten gibt es 25 % des Fahrpreises, ab 120 Minuten 50 %. Bei Hin- und Rückfahrt zählt die halbe Summe.',
        'Bei der Deutschen Bahn geht der Antrag im Kundenkonto, in der App oder per Formular.',
        'Bei Zeitkarten gelten feste kleine Beträge. Unter 4 € wird nichts ausgezahlt, deshalb mehrere Verspätungen sammeln.'
      ],
      note: 'Bei außergewöhnlichen Umständen wie extremem Wetter kann der Anspruch entfallen. Streiks des Bahnpersonals zählen nicht dazu.',
      source: ['Antrag bei der Bahn', 'https://www.bahn.de/service/informationen-buchung/fahrgastrechte'],
      source2: ['Europäisches Verbraucherzentrum', 'https://www.evz.de/themen/verkehr/bahn/fahrgastrechte/']
    },
    {
      id: 'flug', yearEnd: true,
      title: 'Flug-Entschädigung', gain: '250 bis 600 € pro Person',
      deadline: `Flüge aus ${Y - 3}: 31.12.${Y}`,
      steps: [
        'Je nach Strecke sind es 250, 400 oder 600 € pro Person. Auf Langstrecken kann die Airline kürzen, wenn du weniger als vier Stunden zu spät warst.',
        'Fordere zuerst selbst bei der Airline. Das kostet nichts, Inkassodienste behalten einen Teil.',
        `Ansprüche verjähren nach drei Jahren zum Jahresende, für Flüge aus ${Y - 3} also am 31.12.${Y}. Eine E-Mail an die Airline stoppt diese Frist nicht sicher.`
      ],
      note: 'Kein Geld gibt es bei außergewöhnlichen Umständen wie Unwetter, oft auch nicht bei früh angekündigten Ausfällen. Für Flüge ab dem 23.10.2027 gelten neue EU-Regeln.',
      source: ['Überblick bei fluege.de', 'https://www.fluege.de/travel-insights/information/eu-fluggastrechte-reform-2026/']
    },
    {
      id: 'heizung',
      title: 'Heizkosten kürzen', gain: '3 % der Heizkosten',
      deadline: 'Umrüstpflicht bis 31.12.2026',
      steps: [
        'Zähler und Heizkostenverteiler müssen bis Ende 2026 aus der Ferne ablesbar sein.',
        'Fehlt das danach ohne anerkannten Grund, darfst du deinen Anteil an den Heiz- und Warmwasserkosten um 3 % kürzen.',
        'Frage den Vermieter zuerst, ob die Umrüstung schon beauftragt ist.'
      ],
      note: 'Ausnahmen gibt es, wenn die Umrüstung technisch nicht möglich oder unverhältnismäßig aufwendig ist.',
      source: ['§ 12 HeizkostenV', LAW + 'heizkostenv/__12.html'], source2: ['§ 5 HeizkostenV', LAW + 'heizkostenv/__5.html']
    },
    {
      id: 'internet',
      title: 'Internet- oder Telefonausfall', gain: 'Ab 5 € pro Tag',
      deadline: 'Ab dem dritten Tag nach deiner Meldung',
      steps: [
        'Störung sofort melden und Datum, Uhrzeit und Ticketnummer notieren.',
        'Fällt der Anschluss komplett aus, gibt es für Tag 3 und 4 je 5 € oder 10 % des Monatspreises, ab Tag 5 je 10 € oder 20 %. Es zählt der höhere Betrag.',
        'Kommt der Techniker nicht zum vereinbarten Termin, gibt es 10 € oder 20 % des Monatspreises.'
      ],
      note: 'Das gilt nicht bei höherer Gewalt oder wenn du den Ausfall selbst verursacht hast. Für langsames Internet gelten andere Regeln.',
      source: ['Bundesnetzagentur', 'https://www.bundesnetzagentur.de/DE/Vportal/TK/InternetTelefon/Stoerung/start.html'], source2: ['§ 58 TKG', LAW + 'tkg_2021/__58.html'], letter: 'internet'
    },
    {
      id: 'rundfunk',
      title: 'Rundfunkbeitrag', gain: '18,36 € pro Monat (Stand 2026)',
      deadline: 'Bis zu 3 Jahre rückwirkend',
      steps: [
        'Befreien lassen kannst du dich zum Beispiel mit Grundsicherung, Sozialhilfe oder mit BAföG, wenn du nicht bei deinen Eltern wohnst.',
        'Die Befreiung gilt ab dem Beginn der Leistung, höchstens drei Jahre vor dem Antrag. Zu viel Gezahltes bekommst du zurück.',
        'Antrag online ausfüllen und eine Kopie des Bescheids beilegen. Arbeitslosengeld und Wohngeld allein reichen nicht.'
      ],
      note: 'Liegt dein Einkommen weniger als einen Monatsbeitrag über der Grenze für Sozialleistungen, kannst du einen Härtefall beantragen.',
      source: ['Beitragsservice', 'https://www.rundfunkbeitrag.de/buergerinnen-und-buerger/informationen/empfaenger-von-sozialleistungen']
    },
    {
      id: 'familie',
      title: 'Kinderzuschlag und Wohngeld', gain: Y >= 2027 ? 'Bis zu 304 € pro Kind im Monat (2027)' : 'Bis zu 297 € pro Kind im Monat',
      deadline: 'Wohngeld erst ab dem Monat des Antrags',
      steps: [
        'Kinderzuschlag gibt es für Familien, deren Einkommen für sie selbst, aber knapp nicht für die Kinder reicht. Nötig sind mindestens 900 € brutto im Monat, bei Alleinerziehenden 600 €.',
        'Der KiZ-Lotse der Familienkasse zeigt dir in wenigen Minuten, ob sich ein Antrag lohnt.',
        'Wohngeld gibt es auch ohne Kinder. Zuständig ist die Wohngeldstelle deiner Stadt oder deines Landkreises. Warte nicht, denn gezahlt wird ab dem Monat des Antrags.'
      ],
      note: 'Wer Grundsicherungsgeld bekommt, erhält diese Leistungen in der Regel nicht zusätzlich.',
      source: ['KiZ-Lotse', 'https://www.arbeitsagentur.de/familie-und-kinder/kiz-lotse'], source2: ['Familienportal des Bundes', 'https://familienportal.de/familienportal/familienleistungen/kinderzuschlag']
    },
    {
      id: 'batterie',
      title: 'Batteriepfand zurückholen', gain: '7,50 € pro Batterie',
      deadline: 'Nachweis höchstens 2 Wochen alt',
      steps: [
        'Alte Batterie abgeben, zum Beispiel beim Wertstoffhof oder im Handel.',
        'Die Rückgabe ohne Pfanderstattung bestätigen lassen. Unser Vordruck hilft dir dabei.',
        'Den Nachweis innerhalb von zwei Wochen an den Onlinehändler schicken.'
      ],
      source: ['§ 19 BattDG', LAW + 'battdg/__19.html'], helper: ['Vordruck öffnen', '/entsorgungsnachweis-starterbatterie/']
    }
  ];

  const app = $('#check');
  const tool = app.dataset.tool || '';
  const chosen = new Set();
  const el = (tag, attrs = {}, ...kids) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === false || v == null) continue;
      if (k === 'class') n.className = v;
      else if (k.startsWith('on')) n.addEventListener(k.slice(2), v);
      else n.setAttribute(k, v === true ? '' : v);
    }
    n.append(...kids.filter(x => x != null && x !== false));
    return n;
  };
  function show(node, quiet) {
    app.replaceChildren(node);
    const list = $('.gc-list');
    if (list && !tool) list.hidden = node !== picker;
    const h = $('h2', node);
    if (quiet) return;
    if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); }
    app.scrollIntoView({ block: 'start' });
  }

  const link = (pair) => el('a', { href: pair[1], target: '_blank', rel: 'noopener noreferrer' }, pair[0]);
  function resultCard(t, open) {
    const body = el('div', { class: 'gc-body' },
      el('ol', {}, ...t.steps.map(s => el('li', {}, s))),
      t.note && el('p', { class: 'gc-note' }, t.note),
      el('div', { class: 'gc-actions' },
        t.letter && el('button', { type: 'button', class: 'btn btn-primary', onclick: () => letter(t.letter) }, t.letter === 'nebenkosten' ? 'Frist prüfen und Brief erstellen' : t.letter === 'internet' ? 'Betrag berechnen und Brief erstellen' : 'Brief erstellen'),
        t.helper && el('a', { class: 'btn btn-primary', href: t.helper[1] }, t.helper[0]),
        t.ics && el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => calendar(t) }, 'Frist in Kalender')),
      el('p', { class: 'gc-source' }, 'Quelle: ', link(t.source), t.source2 && ' · ', t.source2 && link(t.source2)));
    const urgent = t.yearEnd && daysLeft <= 31;
    return el('details', { class: `gc-result${urgent ? ' urgent' : ''}`, open: open },
      el('summary', {}, el('span', { class: 'gc-title' }, t.title), el('span', { class: 'gc-gain' }, t.gain),
        el('span', { class: 'gc-deadline' }, t.deadline + (urgent ? ` (${left})` : ''))), body);
  }

  function results() {
    if (tool) { location.href = '/geld-zurueck-check/'; return; }
    const soon = t => t.yearEnd && daysLeft <= 31 ? 1 : 0;
    const hits = topics.filter(t => chosen.has(t.id)).sort((x, y) => soon(y) - soon(x));
    show(el('div', { class: 'gc-results' },
      el('div', { class: 'gc-card' },
        el('h2', {}, hits.length === 1 ? 'Hier könnte dir Geld zustehen' : `Bei ${hits.length} Themen könnte dir Geld zustehen`),
        el('p', { class: 'gc-hint' }, 'Tippe ein Thema an. Du siehst, was zu tun ist und bis wann.')),
      ...hits.map((t, i) => resultCard(t, i === 0)),
      el('div', { class: 'gc-actions gc-end' },
        el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => show(picker) }, 'Auswahl ändern'),
        el('button', { type: 'button', class: 'btn btn-secondary', onclick: share }, 'Check weitersagen')),
      el('p', { class: 'gc-status', role: 'status', id: 'status' })
    ));
  }

  const say = (text) => { const s = $('#status'); if (s) s.textContent = text; };
  async function copy(text, ok) {
    try { await navigator.clipboard.writeText(text); say(ok); }
    catch (_) { say('Kopieren hat nicht geklappt. Markiere den Text bitte von Hand.'); }
  }
  async function share() {
    const url = 'https://kramurai.github.io/geld-zurueck-check/';
    if (navigator.share) { try { await navigator.share({ title: 'Geld-zurück-Check', text: 'Liegt noch Geld für dich herum? Einfach ankreuzen und nachsehen.', url }); } catch (_) { /* abgebrochen */ } return; }
    copy(url, 'Link kopiert. Deine Auswahl ist darin nicht enthalten.');
  }
  function calendar(t) {
    const day = `${Y}1231`, next = `${Y + 1}0101`;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kramurai//Geld-zurueck-Check//DE', 'BEGIN:VEVENT', `UID:${t.id}-${Y}@kramurai.github.io`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:Letzter Tag: ${t.ics}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${t.ics}`, 'TRIGGER:-P2D', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
    const a = el('a', { href: URL.createObjectURL(new Blob([ics], { type: 'text/calendar' })), download: `Frist_${t.id}_${Y}.ics` });
    document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    say('Kalendereintrag erstellt. Öffne die Datei, um ihn zu übernehmen.');
  }

  const person = [
    { id: 'name', label: 'Dein Name', auto: 'name' },
    { id: 'adresse', label: 'Deine aktuelle Anschrift', area: true, hint: 'Straße und Hausnummer, PLZ und Ort' }
  ];
  const num = v => { const n = Number(String(v || '').replace(/\s|€/g, '').replace(/\.(?=\d{3}(\D|$))/g, '').replace(',', '.')); return v && Number.isFinite(n) && n > 0 ? n : 0; };
  const euro = v => { const n = typeof v === 'number' ? v : num(v); return n ? n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €' : ''; };
  // Tag 1 ist der Tag nach der Meldung. Der Tag der Reparatur zählt nicht als voller Ausfalltag.
  function outage(v) {
    const start = parse(v.gemeldet), last = addDays(v.behoben ? parse(v.behoben) : today, -1);
    const n = Math.round((last - start) / 864e5), fee = num(v.monat), visits = num(v.termine);
    const low = Math.max(5, Math.round(fee * 10) / 100), high = Math.max(10, Math.round(fee * 20) / 100);
    const a = Math.min(2, Math.max(0, n - 2)), b = Math.max(0, n - 4);
    return { a, b, visits, low, high, last, sum: a * low + b * high + visits * high };
  }
  const iban = v => v ? `auf folgendes Konto: ${v}` : 'auf mein Konto (IBAN: bitte ergänzen)';
  const letters = {
    kaution: {
      title: 'Kaution zurückfordern', back: 'kaution',
      fields: [...person,
        { id: 'an', label: 'Name und Anschrift des Vermieters', area: true },
        { id: 'wohnung', label: 'Anschrift der früheren Wohnung', area: true },
        { id: 'auszug', label: 'Wohnung übergeben am', date: true, past: true },
        { id: 'betrag', label: 'Höhe der Kaution in Euro', optional: true, num: true },
        { id: 'iban', label: 'IBAN für die Rückzahlung', optional: true }],
      check(v) {
        const d = parse(v.auszug);
        return addDays(d, 42) > today ? { kind: 'wait', text: `Der Auszug ist noch keine sechs Wochen her. Warte besser bis zum ${de(addDays(d, 42))}, bevor du den Brief verschickst.` } : { kind: 'ok', text: 'Du kannst jetzt zur Abrechnung auffordern. Sind seit dem Auszug noch keine sechs Monate vorbei, darf der Vermieter unter Umständen noch prüfen.' };
      },
      subject: 'Abrechnung und Rückzahlung der Mietkaution',
      text: v => [`ich habe die Wohnung ${v.wohnung.replace(/\s*\n\s*/g, ', ')} am ${de(parse(v.auszug))} übergeben. Die Kaution${euro(v.betrag) ? ` von ${euro(v.betrag)}` : ''} habe ich bisher nicht vollständig zurückerhalten.`,
        `Bitte rechnen Sie über die Kaution einschließlich der Zinsen ab. Überweisen Sie den mir zustehenden Betrag bitte bis zum ${de(addDays(today, 14))} ${iban(v.iban)}.`,
        'Falls Sie einen Teil einbehalten möchten, nennen Sie mir bitte bis dahin die konkrete Forderung, ihren Grund und ihre Höhe.']
    },
    nebenkosten: {
      title: 'Nebenkostenabrechnung prüfen', back: 'nebenkosten',
      fields: [
        { id: 'ende', label: 'Letzter Tag des Abrechnungszeitraums', date: true, past: true, hint: 'Steht oben auf der Abrechnung, oft der 31.12.' },
        { id: 'zugang', label: 'Abrechnung bei dir angekommen am', date: true, past: true },
        ...person,
        { id: 'an', label: 'Name und Anschrift des Vermieters', area: true },
        { id: 'betrag', label: 'Verlangte Nachzahlung in Euro', optional: true, num: true }],
      check(v) {
        const e = parse(v.ende), z = parse(v.zugang), limit = endOfTwelfthMonth(e);
        if (z <= e) return { kind: 'stop', text: 'Die Abrechnung kann nicht vor dem Ende des Abrechnungszeitraums angekommen sein. Bitte prüfe die beiden Daten.' };
        if (z <= limit) return { kind: 'stop', text: `Die Abrechnung kam rechtzeitig. Die Frist lief bis zum ${de(limit)}. Du kannst sie trotzdem inhaltlich prüfen: Einwände solltest du bis zum ${de(plusOneYear(z))} schriftlich mitteilen.` };
        return { kind: 'ok', text: `Die Abrechnung kam zu spät. Die Frist endete am ${de(limit)}. Eine Nachzahlung kann der Vermieter dann in der Regel nicht mehr verlangen.` };
      },
      subject: v => `Nebenkostenabrechnung für den Zeitraum bis ${de(parse(v.ende))}`,
      text: v => [`Ihre Nebenkostenabrechnung für den Zeitraum bis ${de(parse(v.ende))} ist mir am ${de(parse(v.zugang))} zugegangen. Die Abrechnungsfrist nach § 556 Absatz 3 BGB endete bereits am ${de(endOfTwelfthMonth(parse(v.ende)))}.`,
        `Die Nachforderung${euro(v.betrag) ? ` von ${euro(v.betrag)}` : ''} weise ich deshalb zurück. Bitte bestätigen Sie mir bis zum ${de(addDays(today, 14))}, dass Sie sie nicht weiter geltend machen.`,
        'Falls Sie die Verspätung aus Ihrer Sicht nicht zu vertreten haben, teilen Sie mir bitte die Gründe mit.']
    },
    strom: {
      title: 'Strom- oder Gasanbieter erinnern', back: 'strom',
      fields: [
        { id: 'was', label: 'Was fehlt noch?', select: [['rechnung', 'Die Schlussrechnung'], ['guthaben', 'Die Auszahlung des Guthabens']] },
        { id: 'ende', label: 'Letzter Tag der Belieferung', date: true, past: true },
        { id: 'rechnung', label: 'Datum der Schlussrechnung', date: true, past: true, when: v => v.was === 'guthaben' },
        ...person,
        { id: 'an', label: 'Name und Anschrift des Anbieters', area: true },
        { id: 'kunde', label: 'Kunden- oder Vertragsnummer', optional: true },
        { id: 'iban', label: 'IBAN für die Auszahlung', optional: true }],
      check(v) {
        const e = parse(v.ende);
        const limit = v.was === 'rechnung' ? addDays(e, 42) : addDays(parse(v.rechnung), 14);
        if (v.was === 'guthaben' && parse(v.rechnung) < e) return { kind: 'stop', text: 'Die Schlussrechnung kann nicht vor dem Lieferende liegen. Bitte prüfe die beiden Daten.' };
        return limit >= today ? { kind: 'stop', text: `Der Anbieter hat noch bis zum ${de(limit)} Zeit. Danach kannst du ihn hier erinnern.` } : { kind: 'ok', text: `Die Frist ist am ${de(limit)} abgelaufen. Du kannst den Anbieter jetzt erinnern.` };
      },
      subject: v => (v.was === 'rechnung' ? 'Fehlende Schlussrechnung' : 'Auszahlung meines Guthabens') + (v.kunde ? `, Kundennummer ${v.kunde}` : ''),
      text: v => v.was === 'rechnung'
        ? [`meine Belieferung endete am ${de(parse(v.ende))}. Die Schlussrechnung habe ich noch nicht erhalten. Nach § 40c EnWG ist sie spätestens sechs Wochen nach Lieferende zu erstellen.`,
          `Bitte schicken Sie mir die Schlussrechnung bis zum ${de(addDays(today, 14))}. Ein Guthaben überweisen Sie bitte ${iban(v.iban)}.`]
        : [`Ihre Schlussrechnung vom ${de(parse(v.rechnung))} weist ein Guthaben für mich aus. Nach § 40c EnWG ist es innerhalb von zwei Wochen auszuzahlen. Das Geld ist bisher nicht eingegangen.`,
          `Bitte überweisen Sie das Guthaben bis zum ${de(addDays(today, 14))} ${iban(v.iban)}.`]
    }
  };

  letters.internet = {
    title: 'Entschädigung für den Ausfall berechnen',
    fields: [
      { id: 'gemeldet', label: 'Störung gemeldet am', date: true, past: true },
      { id: 'behoben', label: 'Anschluss ging wieder am', date: true, past: true, optional: true, hint: 'Leer lassen, wenn er noch gestört ist.' },
      { id: 'monat', label: 'Monatspreis in Euro', optional: true, num: true, basic: true, hint: 'Bei mehr als 50 € steigt die Entschädigung.' },
      { id: 'termine', label: 'Wie oft kam der Techniker nicht zum Termin?', optional: true, count: true, basic: true },
      ...person,
      { id: 'an', label: 'Name und Anschrift des Anbieters', area: true },
      { id: 'kunde', label: 'Kunden- oder Ticketnummer', optional: true }],
    check(v) {
      if (v.behoben && parse(v.behoben) < parse(v.gemeldet)) return { kind: 'stop', text: 'Der Anschluss kann nicht vor deiner Meldung wieder gegangen sein. Bitte prüfe die beiden Daten.' };
      const o = outage(v);
      if (!o.sum) return { kind: 'stop', text: `Für diesen Zeitraum gibt es noch keine Entschädigung. Sie beginnt am dritten Tag nach der Meldung, das ist der ${de(addDays(parse(v.gemeldet), 3))}.` };
      return { kind: 'ok', text: `Dir stehen voraussichtlich ${euro(o.sum)} zu, wenn der Anschluss die ganze Zeit komplett ausgefallen war.${v.behoben ? '' : ' Mit jedem weiteren Tag wird es mehr.'}` };
    },
    subject: v => 'Entschädigung wegen Ausfall meines Anschlusses' + (v.kunde ? `, Nummer ${v.kunde}` : ''),
    text: v => {
      const o = outage(v), days = n => n === 1 ? '1 Tag' : `${n} Tage`;
      const parts = [o.a && `${days(o.a)} zu je ${euro(o.low)} (dritter und vierter Tag)`, o.b && `${days(o.b)} zu je ${euro(o.high)} (ab dem fünften Tag)`, o.visits && `${o.visits === 1 ? '1 versäumter Termin' : `${o.visits} versäumte Termine`} zu je ${euro(o.high)}`].filter(Boolean);
      return [`ich habe Ihnen am ${de(parse(v.gemeldet))} eine Störung gemeldet.${o.a ? ` Mein Anschluss war ${v.behoben ? `danach bis einschließlich ${de(o.last)}` : 'seitdem'} vollständig ausgefallen.` : ''}${o.visits ? ' Einen vereinbarten Technikertermin haben Sie nicht eingehalten.'.replace('Einen vereinbarten Technikertermin', o.visits === 1 ? 'Einen vereinbarten Technikertermin' : 'Mehrere vereinbarte Technikertermine') : ''}`,
        `Nach § 58 TKG verlange ich dafür ${euro(o.sum)}. Der Betrag setzt sich so zusammen: ${parts.join(', ')}.`,
        `Bitte schreiben Sie mir den Betrag bis zum ${de(addDays(today, 14))} gut oder zahlen Sie ihn aus.${v.behoben || !o.a ? '' : ' Weitere Ausfalltage kommen hinzu. Bitte beheben Sie die Störung umgehend.'}`];
    }
  };

  const draft = {};
  function letter(kind, quiet) {
    const L = letters[kind], v = draft[kind] || (draft[kind] = { was: 'rechnung', name: draft.name, adresse: draft.adresse });
    const form = el('form', { class: 'gc-card', novalidate: true },
      el('h2', {}, L.title), el('p', { class: 'gc-hint' }, 'Deine Angaben bleiben in diesem Tab und werden nicht gespeichert.'));
    const rows = {}, isBasic = f => f.date || f.select || f.basic;
    // Erst das Ergebnis, dann die Angaben für den Brief.
    const rest = el('div', { hidden: true }, el('h3', { class: 'gc-sub gc-rest' }, 'Für den Brief'));
    const firstLabel = { nebenkosten: 'Frist prüfen', internet: 'Betrag berechnen' }[kind] || 'Weiter';
    const go = el('button', { type: 'submit', class: 'btn btn-primary' }, firstLabel);
    L.fields.forEach(f => {
      const id = `f-${f.id}`;
      const input = f.select ? el('select', { id }, ...f.select.map(o => el('option', { value: o[0], selected: v[f.id] === o[0] }, o[1])))
        : f.area ? el('textarea', { id, rows: 3, autocomplete: 'off' })
          : el('input', { id, type: f.date ? 'date' : 'text', inputmode: f.num ? 'decimal' : f.count ? 'numeric' : null, max: f.past ? `${Y}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}` : null, autocomplete: f.auto || 'off' });
      if (!f.select) input.value = v[f.id] || '';
      const err = el('p', { class: 'gc-error', id: `${id}-e`, hidden: true });
      input.setAttribute('aria-describedby', f.hint ? `${id}-h ${id}-e` : `${id}-e`);
      input.addEventListener('input', () => { v[f.id] = input.value.trim(); if (f.id === 'name' || f.id === 'adresse') draft[f.id] = v[f.id]; toggle(); });
      rows[f.id] = el('div', { class: 'gc-field' }, el('label', { for: id }, f.label, f.optional && el('span', { class: 'gc-opt' }, ' (freiwillig)')), f.hint && el('p', { class: 'gc-hint', id: `${id}-h` }, f.hint), input, err);
      (isBasic(f) ? form : rest).append(rows[f.id]);
    });
    const active = f => !f.when || f.when(v);
    const toggle = () => L.fields.forEach(f => { rows[f.id].hidden = !active(f); });
    toggle();
    const unlock = on => { rest.hidden = !on; go.textContent = on ? 'Brief ansehen' : firstLabel; };
    form.append(el('div', { id: 'verdict', role: 'status' }), rest, el('div', { class: 'gc-actions' }, go, !tool && el('button', { type: 'button', class: 'btn btn-secondary', onclick: results }, 'Zurück zum Ergebnis')));
    if (v.an) unlock(true); // „Ändern“ aus dem fertigen Brief
    form.addEventListener('submit', ev => {
      ev.preventDefault();
      let first = null;
      const fail = (f, msg) => { const i = $(`#f-${f.id}`, form), e = $(`#f-${f.id}-e`, form); e.textContent = msg || ''; e.hidden = !msg; i.setAttribute('aria-invalid', msg ? 'true' : 'false'); if (msg && !first) first = i; };
      const validate = list => list.filter(active).forEach(f => {
        const val = v[f.id];
        if (f.date && val && !parse(val)) return fail(f, 'Bitte ein gültiges Datum eintragen.');
        if (f.past && val && parse(val) > today) return fail(f, 'Das Datum liegt in der Zukunft.');
        if (f.count && val && !/^\d{1,2}$/.test(val)) return fail(f, 'Bitte eine ganze Zahl eintragen.');
        if (f.num && val && !euro(val)) return fail(f, 'Bitte einen Betrag wie 850 oder 850,50 eintragen.');
        fail(f, !f.optional && !val ? 'Diese Angabe fehlt noch.' : '');
      });
      // Zuerst nur die Daten prüfen: Das Ergebnis soll ohne Name und Anschrift sichtbar sein.
      const basics = L.fields.filter(isBasic), ready = !rest.hidden;
      L.fields.forEach(f => fail(f, '')); first = null;
      validate(basics);
      const box = $('#verdict', form);
      if (first) { box.replaceChildren(); unlock(false); first.focus(); return; }
      const res = L.check(v);
      box.replaceChildren(el('p', { class: `gc-verdict ${res.kind}` }, res.text));
      unlock(res.kind !== 'stop');
      if (res.kind === 'stop' || !ready) { box.scrollIntoView({ block: 'center' }); return; }
      validate(L.fields);
      if (first) { first.focus(); return; }
      preview(kind, res);
    });
    show(form, quiet);
  }

  function preview(kind, res) {
    const L = letters[kind], v = draft[kind];
    const subject = typeof L.subject === 'function' ? L.subject(v) : L.subject;
    const paras = ['Guten Tag,', ...L.text(v), 'Mit freundlichen Grüßen'];
    const full = [v.name, v.adresse, '', v.an, '', de(today), '', subject, '', paras.join('\n\n'), '', v.name].join('\n');
    const lines = t => t.split('\n').flatMap((x, i) => i ? [el('br'), x] : [x]);
    show(el('div', {},
      el('div', { class: 'gc-card no-print' }, el('h2', {}, 'Dein Brief ist fertig'),
        el('p', { class: `gc-verdict ${res.kind}` }, res.text),
        el('p', { class: 'gc-hint' }, 'Lies ihn vor dem Abschicken durch. Bei wichtigen Fristen am besten per Einschreiben oder mit Lesebestätigung senden.'),
        el('div', { class: 'gc-actions' }, el('button', { type: 'button', class: 'btn btn-primary', onclick: () => window.print() }, 'Drucken oder als PDF speichern'),
          el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => copy(full, 'Text kopiert.') }, 'Text kopieren'),
          el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => letter(kind) }, 'Ändern'),
          !tool && el('button', { type: 'button', class: 'linkish', onclick: results }, 'Zurück zum Ergebnis')),
        el('p', { class: 'gc-status', role: 'status', id: 'status' })),
      el('article', { class: 'letter', 'aria-label': 'Brief' },
        el('p', { class: 'l-from' }, ...lines(`${v.name}\n${v.adresse}`)), el('p', { class: 'l-to' }, ...lines(v.an)),
        el('p', { class: 'l-date' }, de(today)), el('p', { class: 'l-subject' }, subject),
        ...paras.map(p => el('p', {}, p)), el('p', { class: 'l-sign' }, v.name))
    ));
  }

  const picker = $('#auswahl');
  if (tool) letter(tool, true);
  else {
    const count = $('#anzahl');
    const update = () => {
      chosen.clear();
      picker.querySelectorAll('input:checked').forEach(i => chosen.add(i.value));
      count.textContent = chosen.size ? `${chosen.size} ausgewählt` : '';
    };
    picker.addEventListener('change', update);
    picker.addEventListener('submit', e => {
      e.preventDefault(); update();
      if (chosen.size) results(); else count.textContent = 'Kreuze mindestens ein Thema an.';
    });
    update(); // Der Browser stellt nach „Zurück“ manchmal Häkchen wieder her.
  }
  const banner = $('#jahresende');
  if (banner && daysLeft <= 31) {
    banner.hidden = false;
    banner.append(el('strong', {}, daysLeft === 0 ? 'Heute ist der letzte Tag: ' : daysLeft === 1 ? 'Nur noch 1 Tag: ' : `Nur noch ${daysLeft} Tage: `),
      `Am 31.12.${Y} enden Fristen für Gutscheine und Flüge aus ${Y - 3} und für die freiwillige Steuererklärung ${Y - 4}.`);
  }
  window.addEventListener('beforeunload', e => { if (Object.values(draft).some(d => d && d.an)) e.preventDefault(); });
})();
