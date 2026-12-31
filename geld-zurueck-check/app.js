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

  const firstHalf = today.getMonth() < 6;

  const LAW = 'https://www.gesetze-im-internet.de/';
  // Entlastungsbetrag: Reste aus 2026 bis 30.06.2027, seit 2027 je Quartal ohne Übertragung (§ 45b SGB XI, BGBl. 2026 I Nr. 438).
  const RELIEF = { month: 131, quarter: 393, until: new Date(2027, 5, 30), gradeOne: new Date(2028, 5, 30) };
  const restOpen = today <= RELIEF.until, quarterOn = Y >= 2027, quarterEnd = new Date(Y, Math.floor(today.getMonth() / 3) * 3 + 3, 0);
  const topics = [
    {
      id: 'pflege', yearEnd: true,
      title: 'Vertretung in der Pflege abrechnen', gain: Y > 2027 ? 'Bis zu 3.000 € pro Jahr' : `Bis zu 3.539 € für ${Y - 1}`,
      deadline: `Vertretungen aus ${Y - 1}: 31.12.${Y}`,
      steps: [
        'Wer einen Angehörigen ab Pflegegrad 2 zu Hause pflegt und sich vertreten lässt, bekommt die Kosten erstattet. Das gilt bei Urlaub und Krankheit, aber auch für einzelne Stunden.',
        `Antrag und Belege für ${Y - 1} müssen spätestens am 31.12.${Y} bei der Pflegekasse sein. Der Poststempel reicht nicht.`,
        'Einen Antrag vorher brauchtest du nicht. Trag die Eckdaten ein, dann bekommst du den fertigen Antrag.'
      ],
      letter: 'pflege',
      note: 'Springen nahe Angehörige oder Mitbewohner ein, gilt eine niedrigere Grenze. Der Rechner berücksichtigt das.',
      source: ['§ 39 SGB XI', LAW + 'sgb_11/__39.html'], source2: ['Bundesgesundheitsministerium', 'https://www.bundesgesundheitsministerium.de/verhinderungspflege'],
      ics: `Antrag Verhinderungspflege ${Y - 1} muss bei der Pflegekasse sein`
    },
    {
      id: 'entlastung',
      title: 'Entlastungsbetrag nutzen', gain: restOpen ? 'Bis zu 1.572 € aus 2026' : 'Bis zu 393 € pro Quartal',
      deadline: restOpen ? 'Rest aus 2026: 30.06.2027' : `Dieses Quartal: ${de(quarterEnd)}`,
      steps: [
        'Wer mit Pflegegrad zu Hause lebt, bekommt Geld für Hilfe im Haushalt, Betreuung oder Tagespflege. Es wird nicht ausgezahlt, sondern gegen Rechnung erstattet.',
        restOpen ? 'Was aus 2026 übrig ist, kannst du bis zum 30. Juni 2027 nutzen. Danach verfällt es.' : 'Seit 2027 gibt es den Betrag je Quartal. Was übrig bleibt, verfällt am Quartalsende.',
        'Der Anbieter muss anerkannt sein. Frag vorher bei der Pflegekasse nach.'
      ],
      letter: 'entlastung',
      note: 'In Pflegegrad 1 gibt es das Geld ab 2027 nur noch, wenn du ihn Ende 2026 schon hattest.',
      source: ['§ 45b SGB XI', LAW + 'sgb_11/__45b.html'], source2: ['Bundesgesundheitsministerium', 'https://www.bundesgesundheitsministerium.de/service/gesetze-und-verordnungen/guv-21-lp/pnog']
    },
    {
      id: 'gutschein', yearEnd: true,
      title: 'Gutschein einlösen', gain: 'Wert des Gutscheins',
      deadline: `Gutscheine aus ${Y - 3}: 31.12.${Y}`,
      steps: [
        'Kaufdatum suchen. Ohne wirksame kürzere Frist gilt ein Gutschein drei Jahre, gerechnet ab dem Ende des Kaufjahres.',
        `Gutscheine aus ${Y - 3} deshalb spätestens am 31.12.${Y} einlösen.`,
        'Klappt das nicht mehr rechtzeitig oder ist eine kürzere aufgedruckte Frist vorbei? Dann schreib dem Händler. Unten bekommst du die fertige Nachricht.'
      ],
      letter: 'gutschein',
      source: ['Verbraucherzentrale', 'https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/gutscheine-als-geschenk-so-lange-sind-sie-gueltig-13861'],
      ics: `Gutscheine aus ${Y - 3} einlösen`
    },
    {
      id: 'steuer', yearEnd: true,
      title: 'Steuererklärung nachholen', gain: 'Ø 1.240 € Erstattung (2022)',
      deadline: `Freiwillige Erklärung für ${Y - 4}: 31.12.${Y}`,
      steps: [
        'Wer nicht zur Abgabe verpflichtet ist, hat vier Jahre Zeit. Für Pflichtfälle gelten kürzere Fristen.',
        `Die Erklärung für ${Y - 4} muss bis zum 31.12.${Y} beim Finanzamt angekommen sein. Für ${Y - 3} bis ${Y - 1} hast du noch mindestens ein Jahr länger Zeit.`,
        'Bereitlegen: Steuer-ID, IBAN, Lohnsteuerbescheinigung, Arbeitsweg und Ausgaben für den Beruf. Die Lohnsteuerbescheinigung bekommst du auch von deinem Arbeitgeber.',
        `Kostenlos geht es über ELSTER. Ohne Konto dauert die Registrierung aber bis zu zehn Werktage.${daysLeft <= 20 ? ` Für ${Y - 4} ist das jetzt sehr knapp.` : ''}`,
        'Schneller startest du mit einem Steuerprogramm. Taxfix gibt nach eigenen Angaben ohne ELSTER-Konto und ohne Unterschrift ab, ein Ausweis genügt. Prüfe bei anderen Programmen vorher, wie du abgibst.'
      ],
      links: [['WISO Steuer', 'https://www.buhl.de/steuer/rueckwirkend-abgeben/'], ['Taxfix', 'https://taxfix.de/'], ['ELSTER', 'https://www.elster.de/'], ['Programme im Vergleich (Finanztip)', 'https://www.finanztip.de/steuersoftware/']],
      linksNote: 'WISO Steuer und Taxfix können auch ältere Jahre und kosten etwa 35 bis 70 €. Prüfe vor dem Bezahlen, ob dein Jahr dabei ist. Wir bekommen für diese Links nichts.',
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
        firstHalf ? `Kommt die Abrechnung für das Kalenderjahr ${Y - 2} erst jetzt? Die Frist endete am 31.12.${Y - 1}. Du musst in der Regel nichts nachzahlen.`
          : `Noch keine Abrechnung für das Kalenderjahr ${Y - 1}? Kommt sie erst ${Y + 1}, musst du in der Regel nichts nachzahlen. Lass dich am 1. Januar erinnern und schau dann nach.`,
        'Schon eine Abrechnung da? Trag zwei Daten ein. Du siehst sofort, ob sie zu spät kam.'
      ],
      remind: !firstHalf && { date: [Y + 1, 1, 1], label: 'Erinnerung am 1. Januar', title: `Nachsehen: Ist die Nebenkostenabrechnung ${Y - 1} da?`, text: `Kam sie erst nach dem 31.12.${Y}, musst du in der Regel nichts nachzahlen. Prüfen: https://kramurai.github.io/nebenkosten-frist/` },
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
        `${Y < 2027 ? 'Ab 2027 steigen die Zuzahlungen um die Hälfte, bei Medikamenten auf' : 'Seit 2027 sind die Zuzahlungen um die Hälfte höher, bei Medikamenten sind es'} 7,50 bis 15 €. Die Grenze erreichst du damit schneller.`,
        'Belege sammeln. Viele Apotheken drucken dir eine Jahresübersicht aus.',
        'Bei deiner Krankenkasse den Antrag auf Zuzahlungsbefreiung oder Erstattung stellen. Sie meldet sich nicht von selbst.'
      ],
      letter: 'zuzahlung',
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
        `Zähler und Heizkostenverteiler ${Y < 2027 ? 'müssen bis Ende 2026 aus der Ferne ablesbar sein' : 'müssen seit dem 1. Januar 2027 aus der Ferne ablesbar sein'}. Fehlt das ohne anerkannten Grund, darfst du deinen Anteil an den Heiz- und Warmwasserkosten um 3 % kürzen.`,
        'Das betrifft meist erst die Abrechnung für 2027, und die kommt in der Regel 2028.',
        'Sind deine Geräte schon fernablesbar? Dann muss dir der Vermieter jeden Monat deinen Verbrauch mitteilen. Tut er das nicht, darfst du ebenfalls um 3 % kürzen.',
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
      title: 'Rundfunkbeitrag', gain: '18,36 € pro Monat',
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
      title: 'Kinderzuschlag und Wohngeld', gain: Y >= 2027 ? 'Bis zu rund 300 € pro Kind im Monat' : 'Bis zu 297 € pro Kind im Monat',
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
      id: 'defekt',
      title: 'Defektes Gerät: Reparatur, Ersatz oder Geld zurück', gain: 'Oft kostenlos',
      deadline: 'In der Regel zwei Jahre ab Erhalt',
      steps: [
        'Zuerst ist fast immer der Händler dran, nicht der Hersteller. Er muss kostenlos reparieren oder ersetzen.',
        'Zeigt sich der Defekt im ersten Jahr, muss der Händler beweisen, dass das Gerät bei der Übergabe in Ordnung war.',
        'Nach zwei Jahren muss bei manchen Geräten der Hersteller reparieren, zum Beispiel bei Waschmaschinen und Smartphones. Das kostet dann meist etwas.'
      ],
      letter: 'defekt',
      source: ['§ 439 BGB', LAW + 'bgb/__439.html'], source2: ['Verbraucherzentrale', 'https://www.verbraucherzentrale.de/wissen/vertraege-reklamation/kundenrechte/ware-defekt-alles-zu-gewaehrleistung-und-schadenersatz-5057']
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
      t.links && el('p', { class: 'gc-links' }, ...t.links.flatMap((x, i) => i ? [' · ', link(x)] : [link(x)])),
      t.linksNote && el('p', { class: 'gc-hint' }, t.linksNote),
      t.note && el('p', { class: 'gc-note' }, t.note),
      el('div', { class: 'gc-actions' },
        t.letter && el('button', { type: 'button', class: 'btn btn-primary', onclick: () => letter(t.letter) }, t.letter === 'nebenkosten' ? 'Frist prüfen und Brief erstellen' : t.letter === 'internet' ? 'Betrag berechnen und Brief erstellen' : t.letter === 'pflege' ? 'Betrag schätzen und Antrag erstellen' : t.letter === 'zuzahlung' ? 'Grenze berechnen' : t.letter === 'gutschein' ? 'Nachricht an den Händler' : t.letter === 'defekt' ? 'Zuständigkeit klären' : t.letter === 'entlastung' ? 'Rest berechnen und Brief erstellen' : 'Brief erstellen'),
        t.helper && el('a', { class: 'btn btn-primary', href: t.helper[1] }, t.helper[0]),
        t.ics && el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => calendar(t) }, 'Frist in Kalender'),
        t.remind && el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => calendar(t) }, t.remind.label)),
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
    const r = t.remind, at = r ? new Date(r.date[0], r.date[1] - 1, r.date[2]) : yearEnd;
    const key = d => `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}`, day = key(at), next = key(addDays(at, 1));
    const esc = x => x.replace(/([\\,;])/g, '\\$1');
    const title = r ? r.title : `Letzter Tag: ${t.ics}`;
    const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kramurai//Geld-zurueck-Check//DE', 'BEGIN:VEVENT', `UID:${t.id}-${Y}@kramurai.github.io`, `DTSTAMP:${stamp}`,
      `DTSTART;VALUE=DATE:${day}`, `DTEND;VALUE=DATE:${next}`, `SUMMARY:${esc(title)}`, ...(r ? [`DESCRIPTION:${esc(r.text)}`] : []),
      'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(title)}`, r ? 'TRIGGER:PT10H' : 'TRIGGER:-P2D', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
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
        const d = parse(v.auszug), expired = new Date(d.getFullYear() + 3, 11, 31);
        if (expired < today) return { kind: 'wait', text: `Der Auszug ist lange her. Dein Anspruch kann seit dem ${de(expired)} verjährt sein. Das hängt davon ab, wann der Vermieter abrechnen musste. Fragen kostet nichts, lass dich aber beraten, zum Beispiel beim Mieterverein.` };
        if (addMonths(d, 6) < today) return { kind: 'ok', text: `Der Auszug ist mehr als sechs Monate her. Länger braucht ein Vermieter für die Abrechnung meist nicht. Fordere sie jetzt.${Math.round((expired - today) / 864e5) <= 92 ? ` Achtung: Der Anspruch kann schon am ${de(expired)} verjähren. Ein Brief allein stoppt das nicht. Lass dich schnell beraten.` : ''}` };
        return addDays(d, 42) > today ? { kind: 'wait', text: `Der Auszug ist noch keine sechs Wochen her. Warte besser bis zum ${de(addDays(d, 42))}, bevor du den Brief verschickst.` } : { kind: 'ok', text: 'Du kannst jetzt zur Abrechnung auffordern. Seit dem Auszug sind noch keine sechs Monate vorbei, der Vermieter darf deshalb unter Umständen noch prüfen.' };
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
      const parts = [o.a && (o.a === 1 ? `1 Tag zu ${euro(o.low)} (dritter Tag)` : `2 Tage zu je ${euro(o.low)} (dritter und vierter Tag)`), o.b && `${days(o.b)} zu ${o.b === 1 ? '' : 'je '}${euro(o.high)} (ab dem fünften Tag)`, o.visits && `${o.visits === 1 ? '1 versäumter Termin zu' : `${o.visits} versäumte Termine zu je`} ${euro(o.high)}`].filter(Boolean);
      return [`ich habe Ihnen am ${de(parse(v.gemeldet))} eine Störung gemeldet.${o.a ? ` Mein Anschluss war ${v.behoben ? `danach bis einschließlich ${de(o.last)}` : 'seitdem'} vollständig ausgefallen.` : ''}${o.visits ? ' Einen vereinbarten Technikertermin haben Sie nicht eingehalten.'.replace('Einen vereinbarten Technikertermin', o.visits === 1 ? 'Einen vereinbarten Technikertermin' : 'Mehrere vereinbarte Technikertermine') : ''}`,
        `Nach § 58 TKG verlange ich dafür ${euro(o.sum)}. Der Betrag setzt sich so zusammen: ${parts.join(', ')}.`,
        `Bitte schreiben Sie mir den Betrag bis zum ${de(addDays(today, 14))} gut oder zahlen Sie ihn aus.${v.behoben || !o.a ? '' : ' Weitere Ausfalltage kommen hinzu. Bitte beheben Sie die Störung umgehend.'}`];
    }
  };

  letters.gutschein = {
    title: 'Nachricht zum Gutschein', message: true,
    fields: [
      { id: 'kauf', label: 'Gutschein gekauft am', date: true, past: true, hint: 'Bei einem Geschenk zählt das Datum auf dem Gutschein.' },
      { id: 'frist', label: 'Aufgedruckt gültig bis', date: true, optional: true, hint: 'Leer lassen, wenn nichts draufsteht.' },
      { id: 'an', label: 'Name des Händlers' },
      { id: 'name', label: 'Dein Name', auto: 'name' },
      { id: 'betrag', label: 'Wert in Euro', optional: true, num: true },
      { id: 'nummer', label: 'Gutscheinnummer', optional: true }],
    state(v) {
      const end = new Date(parse(v.kauf).getFullYear() + 3, 11, 31), printed = v.frist ? parse(v.frist) : null;
      return { end, printed, over: end < today, short: !!printed && printed < today && end >= today, days: Math.round((end - today) / 864e5) };
    },
    check(v) {
      if (v.frist && parse(v.frist) < parse(v.kauf)) return { kind: 'stop', text: 'Die aufgedruckte Frist kann nicht vor dem Kauf liegen. Bitte prüfe die beiden Daten.' };
      const s = L_g.state(v);
      if (s.over) {
        if (s.printed && s.printed >= today) return { kind: 'ok', text: `Laut Aufdruck gilt dein Gutschein noch bis zum ${de(s.printed)}. Lös ihn am besten vorher ein.` };
        return { kind: 'wait', text: `Die drei Jahre endeten am ${de(s.end)}. Der Händler darf jetzt ablehnen. Freundlich fragen kostet aber nichts.` };
      }
      const hurry = s.days <= 31 ? ` Eine Nachricht allein hält die Frist nicht sicher an. Lös ihn am besten bis zum ${de(s.end)} ein.` : '';
      if (s.short) return { kind: 'ok', text: `Die aufgedruckte Frist ist vorbei, die drei Jahre laufen aber bis zum ${de(s.end)}. Oft ist die kürzere Frist unwirksam. Frag nach.${hurry}` };
      return { kind: 'ok', text: `Dein Gutschein gilt in der Regel bis zum ${de(s.end)}.${s.printed && s.printed < s.end ? ` Aufgedruckt ist der ${de(s.printed)}, halte dich sicherheitshalber daran.` : ''}${hurry}` };
    },
    subject: v => 'Mein Gutschein' + (v.nummer ? `, Nummer ${v.nummer}` : ''),
    text: v => {
      const s = L_g.state(v), worth = euro(v.betrag) ? ` über ${euro(v.betrag)}` : '', reply = !s.over && s.days < 14 ? (s.days < 2 ? 'Bitte antworten Sie mir umgehend.' : `Bitte antworten Sie mir noch vor dem ${de(s.end)}.`) : `Bitte antworten Sie mir bis zum ${de(addDays(today, 14))}.`;
      const first = `ich habe einen Gutschein Ihres Hauses${worth}, gekauft am ${de(parse(v.kauf))}.`;
      if (s.over && !(s.printed && s.printed >= today)) return [first, 'Leider habe ich ihn nicht rechtzeitig eingelöst. Ich weiß, dass die übliche Frist vorbei ist. Können Sie ihn aus Kulanz noch annehmen oder verlängern?', `Darüber würde ich mich sehr freuen. ${reply}`];
      if (s.short) return [first, `Aufgedruckt ist eine Gültigkeit bis zum ${de(s.printed)}. Die gesetzliche Verjährungsfrist von drei Jahren läuft aber noch bis zum ${de(s.end)}. Bitte lösen Sie den Gutschein deshalb ein oder stellen Sie mir einen neuen aus.`, `Falls Sie das ablehnen, zahlen Sie mir bitte den Wert abzüglich Ihres entgangenen Gewinns aus. ${reply}`];
      return [first, 'Ich kann ihn voraussichtlich nicht rechtzeitig einlösen. Bitte verlängern Sie ihn oder stellen Sie mir einen neuen mit späterem Datum aus.', `Bitte bestätigen Sie mir die Verlängerung schriftlich. ${reply}`];
    }
  };
  const L_g = letters.gutschein;

  // § 62 SGB V: Freibetrag Partner = 15 % der Bezugsgröße, Kind = Freibeträge nach § 32 Abs. 6 EStG. Jedes Jahr ergänzen.
  // 2027, Kind: AOK und TK rechnen mit 10.056 €. Das Einkommensteuerreformgesetz war am 31.12.2026 noch nicht beschlossen, bis dahin gelten 9.756 €. „offen“ entfernen, wenn es im Bundesgesetzblatt steht.
  const COPAY = {
    2026: { partner: 7119, kind: 9756, regel: 563 * 12 },
    2027: { partner: 7434, kind: 10056, regel: 563 * 12, offen: 9756 }
  };
  const copayYears = Object.keys(COPAY).map(Number).filter(y => y <= Y + 1 && y >= Y - 4).sort((a, b) => b - a);
  const copayDefault = String(copayYears.includes(today.getMonth() < 6 ? Y - 1 : Y) ? (today.getMonth() < 6 ? Y - 1 : Y) : copayYears[0]);
  function copay(v) {
    const T = COPAY[v.jahr], kids = Number(v.kinder || 0), pct = v.chronisch === 'ja' ? 1 : 2, base = v.sozial === 'ja' ? T.regel : num(v.einnahmen);
    const minusP = v.sozial !== 'ja' && v.partner === 'ja' ? T.partner : 0, minusK = v.sozial !== 'ja' ? kids * T.kind : 0;
    const rest = Math.max(0, base - minusP - minusK), limit = Math.round(rest * pct) / 100, paid = num(v.gezahlt);
    return { kids, pct, base, minusP, minusK, rest, limit, paid, back: Math.round((paid - limit) * 100) / 100, year: Number(v.jahr), many: v.partner === 'ja' || kids > 0 };
  }
  const euro0 = n => n ? euro(n) : '0,00 €';
  letters.zuzahlung = {
    title: 'Deine Grenze für Zuzahlungen',
    init: { jahr: copayDefault, sozial: 'nein', partner: 'nein', chronisch: 'nein' },
    fields: [
      { id: 'jahr', label: 'Für welches Jahr?', select: copayYears.map(y => [String(y), y === Y + 1 ? `${y} (Vorausschau)` : String(y)]) },
      { id: 'sozial', label: 'Bekommt ihr das ganze Jahr Grundsicherung oder Sozialhilfe?', select: [['nein', 'Nein'], ['ja', 'Ja']] },
      { id: 'einnahmen', label: 'Bruttoeinnahmen im ganzen Jahr in Euro', num: true, basic: true, hint: 'Alle im Haushalt zusammen: Lohn, Rente, Arbeitslosen- und Krankengeld, Miete, Zinsen. Nicht dazu gehören Kindergeld, Wohngeld, Pflegegeld und Elterngeld bis 300 € im Monat.', when: v => v.sozial !== 'ja' },
      { id: 'partner', label: 'Verheiratet oder verpartnert, gemeinsamer Haushalt?', select: [['nein', 'Nein'], ['ja', 'Ja']], hint: 'Paare ohne Trauschein rechnen getrennt.' },
      { id: 'kinder', label: 'Anzahl der Kinder im Haushalt', count: true, optional: true, basic: true, hint: 'Unter 18 oder familienversichert.' },
      { id: 'chronisch', label: 'Schwerwiegend chronisch krank, von der Kasse anerkannt?', select: [['nein', 'Nein'], ['ja', 'Ja, mindestens eine Person']], hint: 'Dann gilt 1 % statt 2 %. Dafür brauchst du eine ärztliche Bescheinigung.' },
      { id: 'gezahlt', label: 'Zuzahlungen in diesem Jahr in Euro', num: true, optional: true, basic: true, hint: 'Alle im Haushalt zusammen: Medikamente, Klinik, Reha, Physiotherapie, Hilfsmittel. Nicht dazu gehören Zahnersatz, Aufpreise über dem Festbetrag und Selbstzahlerleistungen.' },
      ...person,
      { id: 'an', label: 'Name und Anschrift der Krankenkasse', area: true },
      { id: 'nummer', label: 'Versichertennummer', optional: true },
      { id: 'iban', label: 'IBAN für die Erstattung', optional: true }],
    check(v) {
      const c = copay(v), y = c.year;
      const rows = v.sozial === 'ja' ? [[`Regelsatz für ein Jahr`, euro(c.base)]] : [['Bruttoeinnahmen', euro(c.base)], c.minusP && ['Freibetrag Partner', '− ' + euro(c.minusP)], c.minusK && [c.kids === 1 ? 'Freibetrag für 1 Kind' : `Freibetrag für ${c.kids} Kinder`, '− ' + euro(c.minusK)], (c.minusP || c.minusK) && ['Bleibt', euro0(c.rest)]].filter(Boolean);
      rows.push([`Deine Grenze (${c.pct} %)`, euro0(c.limit), true]);
      if (c.paid) rows.push(['Gezahlt', euro(c.paid), true]);
      const own = `${COPAY[v.jahr].offen && c.minusK ? `Der Freibetrag pro Kind für ${y} ist noch nicht endgültig. Bleibt es bei ${euro(COPAY[v.jahr].offen)}, liegt die Grenze um bis zu ${euro(c.kids * (COPAY[v.jahr].kind - COPAY[v.jahr].offen) * c.pct / 100)} höher. ` : ''}Verbindlich rechnet deine Krankenkasse.`;
      if (!c.limit) return { kind: 'info', rows, text: `Nach den Freibeträgen bleibt rechnerisch nichts übrig. Frag deine Krankenkasse nach der Befreiung für ${y}. ${own}` };
      if (c.paid && c.back > 0) return { kind: 'ok', rows, text: y > Y ? `Deine Grenze für ${y} liegt bei ${euro(c.limit)}. Mit ${euro(c.paid)} wärst du ${euro(c.back)} darüber. Stell den Antrag, sobald du die Grenze erreicht hast.` : `Du hast ${euro(c.back)} mehr gezahlt als nötig. Dieses Geld kannst du dir für ${y} zurückholen. ${own}`, stop: y > Y };
      if (c.paid && !c.back) return { kind: 'info', rows, text: `Du hast deine Grenze für ${y} genau erreicht.${y >= Y ? ' Beantrage jetzt die Befreiung für den Rest des Jahres.' : ' Eine Erstattung gibt es deshalb nicht.'} ${own}` };
      if (c.paid) return { kind: 'info', rows, text: `Bis zu deiner Grenze für ${y} fehlen noch ${euro0(-c.back)}. ${y >= Y ? 'Sammle die Belege weiter.' : 'Eine Erstattung gibt es deshalb nicht.'} ${own}` };
      return { kind: 'info', rows, text: `Mehr als ${euro(c.limit)} ${c.many ? 'müsst ihr' : 'musst du'} ${y} nicht zuzahlen. ${y >= Y ? 'Zahlst du regelmäßig mehr, kannst du den Betrag bei vielen Kassen gleich im Voraus zahlen und bist dann befreit.' : 'Trag deine Zuzahlungen ein, dann siehst du, ob du Geld zurückbekommst.'} ${own}` };
    },
    subject: v => `Erstattung von Zuzahlungen für ${v.jahr}` + (v.nummer ? `, Versichertennummer ${v.nummer}` : ''),
    text: v => {
      const c = copay(v), now_ = c.year === Y;
      return [`${c.many ? 'in meinem Haushalt wurden' : 'ich habe'} im Jahr ${v.jahr}${now_ ? ' bisher' : ''} gesetzliche Zuzahlungen von ${euro(c.paid)} geleistet.`,
        `Nach meiner Berechnung liegt die Belastungsgrenze nach § 62 SGB V bei ${euro(c.limit)} (${c.pct} % der maßgeblichen Einnahmen). Bitte erstatten Sie mir den übersteigenden Betrag von ${euro(c.back)} ${iban(v.iban)}.${now_ ? ` Bitte stellen Sie außerdem eine Befreiung für den Rest des Jahres ${v.jahr} aus.` : ''}`,
        `Kopien der Belege und Einkommensnachweise füge ich bei${v.chronisch === 'ja' ? ', ebenso die ärztliche Bescheinigung über die schwerwiegende chronische Erkrankung' : ''}. Falls Sie die Originale, ein eigenes Formular oder weitere Unterlagen brauchen, schreiben Sie mir bitte.`];
    }
  };

  // § 39 SGB XI. Ab 2027 gelten neue Beträge, deshalb endet die Auswahl vorerst mit 2026.
  // Ab 2027 ist nur ein Anteil des Jahresbetrags für die Vertretung da (§ 39 Abs. 1 Satz 5 und § 39b SGB XI). Das Pflegegeld steigt zum 01.01.2028.
  const CARE = { total: 3539, pay: { 2: 347, 3: 599, 4: 800, 5: 990 }, share: { 2: 1100, 3: 1650, 4: 2375, 5: 3000 } };
  const careYears = [Y - 1, Y].filter(y => y >= 2025 && y <= 2027);
  const round2 = n => Math.round(n * 100) / 100;
  function care(v) {
    const cost = num(v.kosten), extra = v.wer === 'nah' ? num(v.extra) : 0, used = num(v.schon), split = v.jahr === '2027', short = split ? num(v.kurz) : 0, top = split ? CARE.share[v.grad] : CARE.total, near = v.wer === 'nah' ? Math.min(used, num(v.nahe)) : 0, cap = v.wer === 'nah' ? Math.max(0, round2(2 * CARE.pay[v.grad] - near)) : top;
    const room = Math.max(0, round2(Math.min(top - used, CARE.total - used - short)));
    return { cost, extra, used, near, short, split, top, cap, room, back: Math.min(room, round2(Math.min(cost, cap) + extra)), end: new Date(Number(v.jahr) + 1, 11, 31) };
  }
  letters.pflege = {
    who: 'care', title: 'Vertretung in der Pflege abrechnen', rest: 'Für den Antrag', view: 'Antrag ansehen', done: 'Dein Antrag ist fertig',
    init: { jahr: String(careYears[0]), grad: '2', wer: 'fremd' },
    get send() { return `Unterschreiben und die Belege beilegen. Am sichersten ist das Online-Portal oder die App der Pflegekasse, ein Fax mit Sendebericht oder die persönliche Abgabe. Lass dir den Eingang bestätigen.${daysLeft <= 7 ? ' Ein Brief kommt vor Silvester vielleicht nicht mehr rechtzeitig an.' : ''}`; },
    fields: [
      { id: 'jahr', label: 'Wann war die Vertretung?', select: careYears.map(y => [String(y), String(y)]) },
      { id: 'grad', label: 'Pflegegrad in dieser Zeit', select: [['1', 'Pflegegrad 1'], ['2', 'Pflegegrad 2'], ['3', 'Pflegegrad 3'], ['4', 'Pflegegrad 4'], ['5', 'Pflegegrad 5']] },
      { id: 'wer', label: 'Wer ist eingesprungen?', select: [['fremd', 'Jemand anderes oder ein Pflegedienst'], ['nah', 'Nahe Angehörige oder jemand aus dem Haushalt']], hint: 'Nahe Angehörige sind Eltern, Kinder, Großeltern, Enkel und Geschwister, auch angeheiratet. Alle anderen Verwandten, Freunde und Nachbarn zählen als „jemand anderes“.' },
      { id: 'kosten', label: 'Bezahlt für die Vertretung in Euro', num: true, basic: true, hint: 'Nur was wirklich gezahlt wurde und sich belegen lässt, zum Beispiel mit Quittung oder Überweisung.' },
      { id: 'extra', label: 'Fahrtkosten und Verdienstausfall in Euro', num: true, optional: true, basic: true, hint: 'Nur was die Vertretung nachweisen kann.', when: v => v.wer === 'nah' },
      { id: 'schon', label: v => v.jahr === '2027' ? '2027 schon für Vertretung erstattet, in Euro' : 'Von der Pflegekasse in dem Jahr schon erstattet in Euro', num: true, optional: true, basic: true, hint: v => v.jahr === '2027' ? 'Von der Pflegekasse, ohne Kurzzeitpflege.' : 'Für Verhinderungs- und Kurzzeitpflege zusammen.' },
      { id: 'nahe', label: 'Davon für nahe Angehörige, in Euro', num: true, optional: true, basic: true, hint: 'Ohne Fahrtkosten und Verdienstausfall. Die Grenze für nahe Angehörige gilt für das ganze Jahr zusammen.', when: v => v.wer === 'nah' && num(v.schon) > 0 },
      { id: 'kurz', label: '2027 schon für Kurzzeitpflege genutzt, in Euro', num: true, optional: true, basic: true, when: v => v.jahr === '2027' },
      { id: 'name', label: 'Name der pflegebedürftigen Person' },
      { id: 'adresse', label: 'Anschrift der pflegebedürftigen Person', area: true, hint: 'Straße und Hausnummer, PLZ und Ort' },
      { id: 'an', label: 'Name und Anschrift der Pflegekasse', area: true, hint: 'Sie gehört zur Krankenkasse der pflegebedürftigen Person.' },
      { id: 'nummer', label: 'Versichertennummer', optional: true },
      { id: 'pflegt', label: 'Wer pflegt sonst?', hint: 'Vor- und Nachname' },
      { id: 'grund', label: 'Warum war diese Person verhindert?', hint: 'Zum Beispiel Urlaub, Krankheit oder eigener Arzttermin.' },
      { id: 'ersatz', label: 'Name und Anschrift der Vertretung', area: true },
      { id: 'zeiten', label: 'Wann genau?', area: true, hint: 'Alle Tage oder Zeiträume. Bei einzelnen Stunden auch die Uhrzeiten.' },
      { id: 'iban', label: 'IBAN für die Erstattung', optional: true }],
    check(v) {
      if (v.grad === '1') return { kind: 'stop', text: 'Verhinderungspflege gibt es erst ab Pflegegrad 2.' };
      const c = care(v), n = Math.round((c.end - today) / 864e5);
      if (!c.back) return { kind: 'stop', text: c.room && !c.cap ? `Die Grenze für nahe Angehörige ist für ${v.jahr} schon ausgeschöpft. Fahrtkosten und Verdienstausfall kannst du mit Nachweis noch einreichen.` : `Der Höchstbetrag${c.split ? '' : ` von ${euro(CARE.total)}`} für ${v.jahr} ist schon ausgeschöpft.` };
      const rows = [['Bezahlt', euro(c.cost)], v.wer === 'nah' && [c.near ? 'Rest der Grenze für nahe Angehörige' : 'Grenze bei nahen Angehörigen', c.cap ? euro(c.cap) : '0,00 €'], c.extra && ['Fahrtkosten, Verdienstausfall', '+ ' + euro(c.extra)], c.split && ['Höchstbetrag für Vertretung', euro(c.top)], (c.used || c.short) && [c.split ? 'Davon noch frei' : 'Noch frei vom Jahresbetrag', euro(c.room)], ['Voraussichtlich zurück', euro(c.back), true]].filter(Boolean);
      return { kind: n <= 31 ? 'wait' : 'ok', rows, text: `Du kannst voraussichtlich ${euro(c.back)} zurückbekommen. Antrag und Belege müssen spätestens am ${de(c.end)} bei der Pflegekasse sein${n === 0 ? ', das ist heute' : n <= 31 ? `, das ist in ${n === 1 ? 'einem Tag' : `${n} Tagen`}` : ''}. Verbindlich rechnet die Pflegekasse.${v.wer === 'nah' && c.used && !c.near ? ' War vom schon Erstatteten etwas für nahe Angehörige? Dann trag es oben ein, sonst ist der Betrag zu hoch.' : ''}${v.jahr === '2025' ? ' Für Einsätze vor dem 1. Juli 2025 galten strengere Regeln und niedrigere Grenzen.' : ''}` };
    },
    subject: v => `Antrag auf Erstattung der Verhinderungspflege ${v.jahr}` + (v.nummer ? `, Versichertennummer ${v.nummer}` : ''),
    text: v => {
      const c = care(v), one = x => x.trim().replace(/\s*\n\s*/g, ', ');
      return [`hiermit beantrage ich die Erstattung der Kosten für Verhinderungspflege nach ${c.split ? '§ 39b' : '§ 39'} SGB XI für das Jahr ${v.jahr}. Ich hatte in dieser Zeit Pflegegrad ${v.grad}.`,
        `Normalerweise pflegt mich zu Hause: ${one(v.pflegt)}.\nGrund der Verhinderung: ${one(v.grund)}.\nVertretung: ${one(v.ersatz)}.\nZeiten: ${one(v.zeiten)}.`.replace(/\.\./g, '.'),
        v.wer === 'nah' ? 'Die Vertretung ist bis zum zweiten Grad mit mir verwandt oder verschwägert oder lebt in meinem Haushalt.' : 'Die Vertretung ist nicht bis zum zweiten Grad mit mir verwandt oder verschwägert und lebt nicht in meinem Haushalt.',
        `Für die Vertretung sind Kosten von ${euro(c.cost)} entstanden${c.extra ? `, dazu Fahrtkosten und Verdienstausfall von ${euro(c.extra)}` : ''}. Die Nachweise füge ich bei. Bitte erstatten Sie mir den Betrag bis zur gesetzlichen Höchstgrenze ${iban(v.iban)}.`,
        'Bitte bestätigen Sie mir den Eingang dieses Antrags mit Datum. Falls Unterlagen fehlen, teilen Sie mir das bitte umgehend mit.'];
    }
  };

  // Defektes Gerät: §§ 437 bis 441, 475d, 475e, 477, 479a, 479b BGB. „ab“ = Beginn der Ersatzteilpflicht der Hersteller (Anhang II RL (EU) 2024/1799).
  const DEVICES = {
    wasch: ['Waschmaschine', '2021-03-01'], trockner: ['Wäschetrockner', '2025-07-01'], spuel: ['Geschirrspüler', '2021-03-01'],
    kuehl: ['Kühl- oder Gefriergerät', '2021-03-01'], tv: ['Fernseher oder Monitor', '2021-03-01'], handy: ['Handy, Tablet, Telefon', '2025-06-20'],
    sauger: ['Staubsauger, auch Roboter', ''], anderes: ['Etwas anderes', '']
  };
  const NEW_LAW = new Date(2026, 6, 31);
  const addMonths = (d, n) => { const last = new Date(d.getFullYear(), d.getMonth() + n + 1, 0).getDate(); return new Date(d.getFullYear(), d.getMonth() + n, Math.min(d.getDate(), last)); };
  function defect(v) {
    const got = parse(v.geliefert), since = parse(v.seit), shop = v.wo === 'haendler' && v.schuld === 'nein';
    if (!got || !since) return { shop, live: shop };
    const until = months => { const end = addMonths(got, months), extra = addMonths(since, 4); return since <= end && extra > end ? extra : end; };
    const y2 = addMonths(got, 24), end = until(24);
    return { got, since, shop, end, live: shop && since <= y2 && today <= end, easy: since <= addMonths(got, 12), short: v.zustand === 'gebraucht' && today > until(12), days: Math.round((end - today) / 864e5) };
  }
  // Gebrauchte Geräte können vor Beginn der Pflicht auf den Markt gekommen sein.
  function maker(v, s) {
    const from = parse(DEVICES[v.art][1]), used = v.wo === 'privat' || v.zustand === 'gebraucht', fits = !!from && s.got >= from;
    return { from, fits, sure: fits && !used };
  }
  const live = v => defect(v).live, failed = v => live(v) && v.stand === 'fehl';
  const told = v => live(v) && (v.stand === 'verweist' || v.stand === 'wartet');
  letters.defekt = {
    title: 'Wer muss sich kümmern?',
    init: { wo: 'haendler', zustand: 'neu', schuld: 'nein', stand: 'neu', wunsch: 'reparatur', loesung: 'geld', art: '' },
    send: 'Eine E-Mail oder das Kontaktformular reicht meist. Beim Rücktritt und kurz vor Fristende ist ein Einschreiben sicherer. Leg eine Kopie der Rechnung bei, nicht das Original.',
    fields: [
      { id: 'wo', label: 'Wo hast du es gekauft?', select: [['haendler', 'Händler, auch online'], ['privat', 'Privatperson']] },
      { id: 'zustand', label: 'Neu oder gebraucht?', select: [['neu', 'Neu'], ['gebraucht', 'Gebraucht']], when: v => v.wo === 'haendler' },
      { id: 'geliefert', label: 'Wann hast du es bekommen?', date: true, past: true, hint: 'Es zählt der Tag der Übergabe, nicht die Bestellung.' },
      { id: 'seit', label: 'Seit wann ist es defekt?', date: true, past: true, hint: 'Der Tag, an dem dir der Fehler zum ersten Mal aufgefallen ist.' },
      { id: 'schuld', label: 'Wie ist es passiert?', hint: 'Eigener Schaden heißt zum Beispiel Sturz oder Wasser.', select: [['nein', 'Ohne mein Zutun'], ['ja', 'Eigener Schaden']] },
      { id: 'stand', label: 'Was macht der Händler?', select: [['neu', 'Er weiß noch nichts'], ['verweist', 'Verweist an Hersteller'], ['wartet', 'Meldet sich nicht'], ['fehl', 'Reparatur half nicht']], when: live },
      { id: 'gemeldet', label: 'Wann hast du es dem Händler gemeldet?', date: true, past: true, when: told },
      { id: 'wunsch', label: 'Was möchtest du?', select: [['reparatur', 'Reparatur'], ['ersatz', 'Ein neues Gerät']], when: v => live(v) && (v.stand === 'neu' || v.stand === 'verweist') },
      { id: 'loesung', label: 'Was möchtest du jetzt?', select: [['geld', 'Rückgabe, Geld zurück'], ['minderung', 'Behalten, Teil zurück']], when: failed },
      { id: 'art', label: 'Was für ein Gerät ist es?', select: [['', 'Bitte wählen'], ...Object.entries(DEVICES).map(([k, d]) => [k, d[0]])], when: v => !live(v) },
      ...person,
      { id: 'an', label: v => live(v) ? 'Name und Anschrift des Händlers' : 'Name und Anschrift des Herstellers', area: true },
      { id: 'geraet', label: 'Marke und Modell' },
      { id: 'nummer', label: v => live(v) ? 'Rechnungs- oder Bestellnummer' : 'Seriennummer', optional: true },
      { id: 'mangel', label: 'Was funktioniert nicht?', area: true, hint: 'Ein bis zwei Sätze reichen.' },
      { id: 'versuch', label: 'Wann wurde repariert oder getauscht?', hint: 'Zum Beispiel: Reparatur vom 12. bis 20. November.', when: failed },
      { id: 'preis', label: 'Kaufpreis in Euro', num: true, when: v => failed(v) && v.loesung === 'geld' },
      { id: 'minus', label: 'Wie viel möchtest du zurück, in Euro?', num: true, hint: 'Überlege, wie viel weniger das Gerät mit dem Fehler wert ist.', when: v => failed(v) && v.loesung === 'minderung' },
      { id: 'iban', label: 'IBAN für die Erstattung', optional: true, when: failed }],
    check(v) {
      const s = defect(v);
      if (s.since < s.got) return { kind: 'stop', text: 'Der Defekt kann nicht vor der Übergabe aufgetreten sein. Bitte prüfe die beiden Daten.' };
      if (s.live) {
        if (told(v) && parse(v.gemeldet) < s.since) return { kind: 'stop', text: 'Du kannst den Defekt nicht gemeldet haben, bevor er aufgetreten ist. Bitte prüfe die beiden Daten.' };
        const said = told(v) ? parse(v.gemeldet) : today, waited = Math.round((today - said) / 864e5);
        const lead = {
          neu: 'Zuständig ist der Händler, nicht der Hersteller. Er muss kostenlos reparieren oder ersetzen. In der Regel wählst du, was von beidem.',
          verweist: 'Zuständig bleibt der Händler. Er darf dich nicht einfach zum Hersteller schicken.',
          wartet: waited < 14 ? `Zuständig ist der Händler. Üblich sind etwa zwei Wochen, also bis zum ${de(addDays(said, 14))}. Erinnern kannst du ihn schon jetzt.` : 'Zuständig ist der Händler. Zwei Wochen sind um, setz ihm eine letzte Frist. Bleibt sie erfolglos, kannst du in der Regel dein Geld zurückverlangen.',
          fehl: v.loesung === 'geld' ? 'Zuständig ist der Händler. Nach einem erfolglosen Versuch kannst du in der Regel vom Kauf zurücktreten. Bei einem kleinen Mangel geht das nicht, dann bleibt ein Teil des Preises. Für die Nutzung darf der Händler etwas abziehen.' : 'Zuständig ist der Händler. Nach einem erfolglosen Versuch kannst du in der Regel einen Teil des Preises zurückverlangen.'
        }[v.stand];
        const proof = s.easy ? '' : ' Weil sich der Defekt erst nach dem ersten Jahr gezeigt hat, musst du belegen, dass die Ursache schon bei der Übergabe da war.';
        const used = s.short ? ' Bei Gebrauchtem kann die Frist auf ein Jahr verkürzt sein. Das gilt nur, wenn der Händler dich vor dem Kauf eigens darauf hingewiesen hat.' : '';
        const hurry = s.days <= 31 ? ` Achtung: Die Frist endet am ${de(s.end)}. Ein Brief allein hält sie nicht sicher an. Hol dir schnell Rat, zum Beispiel bei der Verbraucherzentrale.` : '';
        const longer = (v.stand === 'neu' || v.stand === 'verweist') && v.wunsch === 'reparatur' && s.got >= NEW_LAW ? ' Bei einer Reparatur verlängert sich die Frist einmal um zwölf Monate, wenn du ab dem 31. Juli 2026 gekauft hast.' : '';
        return { kind: proof || used || hurry ? 'wait' : 'ok', rows: [['Zuständig', 'Händler', true], ['Kosten für dich', 'keine'], ['Beweisen muss', s.easy ? 'der Händler' : 'du'], ['In der Regel Zeit bis', de(s.end)]], text: lead + proof + used + longer + hurry };
      }
      const why = v.schuld === 'ja' ? 'Für eigene Schäden haftet der Händler nicht.' : v.wo === 'privat' ? 'Private Verkäufer schließen die Haftung meist aus. Anders ist es, wenn dir ein Mangel verschwiegen wurde.' : `Beim Händler ist die Frist in der Regel seit dem ${de(s.end)} vorbei.`;
      const promise = v.schuld === 'ja' ? ' Vielleicht zahlt eine Geräteversicherung.' : ' Schau zuerst, ob noch eine Garantie des Herstellers läuft. Dann ist die Reparatur oft kostenlos.';
      if (v.art === 'anderes') return { kind: 'info', text: `${why} Bei dieser Geräteart muss der Hersteller in der Regel nicht reparieren.${promise} Sonst hilft eine Werkstatt oder ein Repair-Café. Frag vorher nach dem Preis.` };
      const { from, fits, sure } = maker(v, s);
      return { kind: sure ? 'ok' : 'wait', rows: [['Zuständig', 'Hersteller', true], ['Kosten für dich', 'angemessener Preis']],
        text: `${why} ${sure ? 'Der Hersteller muss dieses Gerät aber in der Regel reparieren, wenn das noch möglich ist.' : fits ? `Der Hersteller muss es aber in der Regel reparieren, wenn es seit dem ${de(from)} auf den Markt kam. Bei gebrauchten Geräten ist das oft unklar, frag nach.` : from ? `Die Reparaturpflicht des Herstellers gilt nur für Geräte, die seit dem ${de(from)} auf den Markt kamen. Deins ist wohl älter. Fragen lohnt sich trotzdem.` : 'Der Hersteller muss für diese Geräte keine Ersatzteile vorhalten. Ob er reparieren muss, hängt vom Einzelfall ab. Fragen lohnt sich trotzdem.'} Lass dir vorher den Preis nennen.${promise}` };
    },
    subject: v => `${!live(v) ? 'Reparatur' : !failed(v) ? 'Reklamation' : v.loesung === 'geld' ? 'Rücktritt vom Kauf' : 'Minderung des Kaufpreises'}: ${v.geraet}` + (v.nummer ? `, ${live(v) ? 'Rechnung oder Bestellung' : 'Seriennummer'} ${v.nummer}` : ''),
    text: v => {
      const s = defect(v), flat = x => x.trim().replace(/\s*\n\s*/g, ' ').replace(/[.\s]+$/, ''), by = n => de(addDays(today, n));
      const broken = `${s.since.getTime() === s.got.getTime() ? 'Es war von Anfang an defekt' : `Seit dem ${de(s.since)} ist es defekt`}: ${flat(v.mangel)}.`;
      if (!s.live) {
        const { sure } = maker(v, s);
        return [`ich besitze folgendes Gerät Ihrer Marke: ${flat(v.geraet)}. Seit dem ${de(s.since)} ist es defekt: ${flat(v.mangel)}.`,
          sure ? 'Ich möchte es reparieren lassen und berufe mich auf § 479b BGB.' : 'Ich möchte es reparieren lassen. Bitte prüfen Sie, ob Sie nach § 479b BGB dazu verpflichtet sind. Falls nicht, bieten Sie mir bitte trotzdem eine Reparatur an.',
          `Bitte teilen Sie mir bis zum ${by(14)} mit, was die Reparatur kostet, wie lange sie dauert und wohin ich das Gerät schicken oder bringen soll. Beginnen Sie bitte erst, wenn ich dem Preis zugestimmt habe.${v.schuld === 'nein' ? ' Falls noch eine Garantie läuft, bitte ich um eine kostenlose Reparatur.' : ''}`];
      }
      const first = `am ${de(s.got)} habe ich von Ihnen dieses Gerät erhalten: ${flat(v.geraet)}. ${broken}`;
      const law = s.easy ? 'Der Mangel hat sich innerhalb eines Jahres nach der Übergabe gezeigt. Nach § 477 BGB wird deshalb vermutet, dass er von Anfang an vorhanden war.' : 'Falls Sie das ablehnen, begründen Sie es mir bitte schriftlich. Ich bitte Sie dann um eine Lösung aus Kulanz.';
      if (v.stand === 'fehl') {
        const tried = `Sie haben bereits versucht, den Mangel zu beheben (${flat(v.versuch)}). Er besteht aber weiterhin.`;
        return v.loesung === 'geld'
          ? [first, tried, `Ich trete deshalb nach §§ 437 und 475d BGB vom Kaufvertrag zurück. Bitte erstatten Sie mir den Kaufpreis von ${euro(v.preis)} bis zum ${by(14)} ${iban(v.iban)}.`, 'Sie bekommen das Gerät zurück. Bitte teilen Sie mir mit, wie ich es auf Ihre Kosten zurückgeben kann.']
          : [first, tried, `Ich mindere deshalb den Kaufpreis nach §§ 437 und 441 BGB um ${euro(v.minus)}. Das Gerät behalte ich. Bitte überweisen Sie den Betrag bis zum ${by(14)} ${iban(v.iban)}.`];
      }
      if (v.stand === 'wartet') {
        const said = parse(v.gemeldet), late = Math.round((today - said) / 864e5) >= 14, end = late ? addDays(today, 7) : new Date(Math.max(addDays(said, 14), addDays(today, 7)));
        return [first, `Das habe ich Ihnen am ${de(said)} gemeldet. Bisher ist der Mangel nicht behoben.`,
          `${late ? 'Ich setze Ihnen eine letzte Frist: Bitte reparieren oder ersetzen Sie das Gerät' : 'Bitte reparieren oder ersetzen Sie das Gerät'} bis zum ${de(end)}. Danach behalte ich mir vor, vom Kaufvertrag zurückzutreten oder den Kaufpreis zu mindern.`, law];
      }
      return [first, v.stand === 'verweist' && `Das habe ich Ihnen am ${de(parse(v.gemeldet))} gemeldet. Sie haben mich an den Hersteller verwiesen. Mein Vertragspartner sind aber Sie. Eine Garantie des Herstellers ersetzt meine gesetzlichen Rechte Ihnen gegenüber nicht.`,
        `Nach §§ 437 und 439 BGB verlange ich Nacherfüllung. Ich wähle ${v.wunsch === 'ersatz' ? 'ein mangelfreies Ersatzgerät' : 'die Reparatur'}. Bitte erledigen Sie das bis zum ${by(14)} und teilen Sie mir mit, wie Sie das Gerät bekommen. Die Kosten dafür tragen Sie.`, law].filter(Boolean);
    }
  };

  function relief(v) {
    const old = v.zeit === '2026', total = old ? Number(v.monate) * RELIEF.month : RELIEF.quarter, used = num(v.genutzt);
    return { old, total, used, rest: Math.max(0, Math.round((total - used) * 100) / 100), end: old ? RELIEF.until : quarterEnd };
  }
  const reliefTimes = [restOpen && ['2026', 'Rest aus 2026'], quarterOn && ['quartal', `Dieses Quartal, bis ${de(quarterEnd)}`]].filter(Boolean);
  letters.entlastung = {
    id: 'entlastungsbetrag', who: 'care', remindIf: v => v.zeit === '2026', title: 'Wie viel ist noch übrig?', init: { zeit: reliefTimes[0][0], grad: '2', vorher: 'ja', monate: '12', was: 'frage' },
    get remind() {
      if (!restOpen || today >= new Date(2027, 5, 1)) return null;
      const early = today < new Date(2027, 3, 1);
      return { date: [2027, early ? 4 : 6, 1], label: early ? 'Erinnerung am 1. April' : 'Erinnerung am 1. Juni', title: 'Entlastungsbetrag: Rest aus 2026 bis 30. Juni nutzen', text: 'Danach verfällt das Geld. Rest berechnen: https://kramurai.github.io/entlastungsbetrag-rest/' };
    },
    send: v => `Unterschreiben und ${v.was === 'geld' ? 'mit Kopien der Rechnungen ' : ''}an die Pflegekasse schicken. Das geht oft auch über ihre App oder ihr Online-Portal.`,
    fields: [
      { id: 'zeit', label: 'Um welches Geld geht es?', select: reliefTimes, when: () => reliefTimes.length > 1 },
      { id: 'grad', label: 'Welcher Pflegegrad?', select: [['2', 'Pflegegrad 2 bis 5'], ['1', 'Pflegegrad 1']] },
      { id: 'vorher', label: 'Bestand Pflegegrad 1 schon Ende 2026?', select: [['ja', 'Ja'], ['nein', 'Nein']], when: v => v.zeit === 'quartal' && v.grad === '1' },
      { id: 'monate', label: 'Wie viele Monate 2026 mit Pflegegrad zu Hause?', select: Array.from({ length: 12 }, (_, i) => [String(12 - i), i === 0 ? 'Das ganze Jahr' : i === 11 ? '1 Monat' : `${12 - i} Monate`]), hint: 'Zähl nur volle Monate. Ob ein angefangener Monat zählt, sagt dir die Pflegekasse.', when: v => v.zeit === '2026' },
      { id: 'genutzt', label: v => v.zeit === '2026' ? 'Für 2026 schon abgerechnet, in Euro' : 'In diesem Quartal schon genutzt, in Euro', num: true, optional: true, basic: true, hint: 'Weißt du es nicht? Lass das Feld leer. Unten bekommst du den Brief, mit dem du nachfragst.' },
      { id: 'was', label: 'Was möchtest du tun?', select: [['frage', 'Nach dem Rest fragen'], ['geld', 'Rechnungen einreichen']] },
      { id: 'name', label: 'Name der pflegebedürftigen Person' },
      { id: 'adresse', label: 'Anschrift der pflegebedürftigen Person', area: true, hint: 'Straße und Hausnummer, PLZ und Ort' },
      { id: 'an', label: 'Name und Anschrift der Pflegekasse', area: true, hint: 'Sie gehört zur Krankenkasse der pflegebedürftigen Person.' },
      { id: 'nummer', label: 'Versichertennummer', optional: true },
      { id: 'liste', label: 'Welche Rechnungen?', area: true, hint: 'Eine pro Zeile, mit Datum, Anbieter und Betrag.', when: v => v.was === 'geld' },
      { id: 'summe', label: 'Zusammen in Euro', num: true, when: v => v.was === 'geld' },
      { id: 'iban', label: 'IBAN für die Erstattung', optional: true, when: v => v.was === 'geld' }],
    check(v) {
      const r = relief(v), days = Math.round((r.end - today) / 864e5);
      if (!r.old && v.grad === '1' && v.vorher === 'nein') return { kind: 'stop', text: 'Wer erst ab 2027 Pflegegrad 1 bekommen hat, hat keinen Anspruch auf den Entlastungsbetrag.' };
      if (!r.old && v.grad === '1' && today > RELIEF.gradeOne) return { kind: 'stop', text: 'In Pflegegrad 1 gab es den Entlastungsbetrag nur bis zum 30. Juni 2028.' };
      const months = Number(v.monate), rows = [r.old ? [months === 1 ? '1 Monat zu 131 €' : `${months} Monate zu je 131 €`, euro(r.total)] : ['Betrag im Quartal', euro(r.total)], r.used && ['Schon genutzt', '− ' + euro(r.used)], ['Rechnerisch übrig', r.rest ? euro(r.rest) : '0,00 €', true], ['Nutzbar bis', de(r.end)]].filter(Boolean);
      if (!r.rest) return { kind: 'info', rows, text: `Rechnerisch ist ${r.old ? 'für 2026' : 'in diesem Quartal'} nichts mehr übrig. Verbindlich rechnet die Pflegekasse.` };
      const next = r.old && (v.grad === '2' || today < new Date(2027, 0, 1)) ? ' Seit 2027 kommen bis zu 393 € pro Quartal dazu. Davon verfällt der Rest immer am Quartalsende.'.replace('Seit 2027 kommen', quarterOn ? 'Seit 2027 kommen' : 'Ab 2027 kommen') : '';
      return { kind: days <= 31 ? 'wait' : 'ok', rows, text: `${r.used ? 'Es sind' : 'Es sind höchstens'} noch ${euro(r.rest)} übrig. Nutze das Geld bis zum ${de(r.end)}${days === 0 ? ', das ist heute' : ''}. Danach verfällt es. Reiche Rechnungen möglichst sofort ein.${next} Verbindlich rechnet die Pflegekasse.` };
    },
    subject: v => (v.was === 'geld' ? 'Erstattung aus dem Entlastungsbetrag' : 'Stand meines Entlastungsbetrags') + (v.nummer ? `, Versichertennummer ${v.nummer}` : ''),
    text: v => {
      const r = relief(v);
      if (v.was === 'geld') return ['bitte erstatten Sie mir folgende Kosten aus dem Entlastungsbetrag nach § 45b SGB XI:', v.liste.trim(),
        `Das sind zusammen ${euro(v.summe)}.${r.old ? ' Bitte verrechnen Sie zuerst, was aus dem Jahr 2026 noch übrig ist.' : ''} Überweisen Sie den Betrag bitte ${iban(v.iban)}.`,
        'Die Rechnungen und Zahlungsnachweise füge ich bei. Falls Sie etwas nicht erstatten, begründen Sie das bitte schriftlich. Teilen Sie mir bitte auch mit, wie viel danach noch übrig ist.'];
      return ['ich möchte wissen, wie viel von meinem Entlastungsbetrag nach § 45b SGB XI noch übrig ist.',
        `Bitte teilen Sie mir schriftlich mit:\n1. Wie viel ist ${r.old ? 'aus dem Jahr 2026' : 'in diesem Quartal'} noch nicht verbraucht?\n2. Welche Rechnungen haben Sie ${r.old ? 'seit dem 1. Januar 2026' : 'in diesem Quartal'} verrechnet?\n3. Welche anerkannten Anbieter gibt es in meiner Nähe?`,
        `${r.old ? 'Das Guthaben aus 2026 möchte ich' : 'Den Betrag möchte ich'} bis zum ${de(r.end)} nutzen. Bitte antworten Sie mir deshalb bis zum ${de(new Date(Math.min(addDays(today, 14), r.end)))}.`];
    }
  };

  const draft = {};
  // In den Pflege-Briefen steht die pflegebedürftige Person. Ihr Name darf nicht mit dem eigenen vermischt werden.
  const known = { me: {}, care: {} };
  function letter(kind, quiet) {
    const L = letters[kind], v = draft[kind] || (draft[kind] = { was: 'rechnung', ...known[L.who || 'me'], ...L.init }), remindNow = () => L.remind && (!L.remindIf || L.remindIf(v));
    const form = el('form', { class: 'gc-card', novalidate: true },
      el('h2', {}, L.title), el('p', { class: 'gc-hint' }, 'Deine Angaben bleiben in diesem Tab und werden nicht gespeichert.'));
    const text = x => typeof x === 'function' ? x(v) : x;
    const rows = {}, isBasic = f => f.date || f.select || f.basic;
    // Erst das Ergebnis, dann die Angaben für den Brief.
    const rest = el('div', { hidden: true }, el('h3', { class: 'gc-sub gc-rest' }, L.message ? 'Für die Nachricht' : L.rest || 'Für den Brief'));
    const firstLabel = { nebenkosten: 'Frist prüfen', internet: 'Betrag berechnen', zuzahlung: 'Grenze berechnen', pflege: 'Betrag schätzen', defekt: 'Wer ist zuständig?', entlastung: 'Rest berechnen' }[kind] || 'Weiter';
    const go = el('button', { type: 'submit', class: 'btn btn-primary' }, firstLabel);
    L.fields.forEach(f => {
      const id = `f-${f.id}`;
      const input = f.select ? el('select', { id }, ...f.select.map(o => el('option', { value: o[0], selected: v[f.id] === o[0] }, o[1])))
        : f.area ? el('textarea', { id, rows: 3, autocomplete: 'off' })
          : el('input', { id, type: f.date ? 'date' : 'text', inputmode: f.num ? 'decimal' : f.count ? 'numeric' : null, max: f.past ? `${Y}-${pad(today.getMonth() + 1)}-${pad(today.getDate())}` : null, autocomplete: f.auto || 'off' });
      if (!f.select) input.value = v[f.id] || '';
      const err = el('p', { class: 'gc-error', id: `${id}-e`, hidden: true });
      input.setAttribute('aria-describedby', f.hint ? `${id}-h ${id}-e` : `${id}-e`);
      input.addEventListener('input', () => { v[f.id] = input.value.trim(); if (f.id === 'name' || f.id === 'adresse') known[L.who || 'me'][f.id] = v[f.id]; toggle(); });
      rows[f.id] = el('div', { class: 'gc-field' }, el('label', { for: id }, el('span', {}, text(f.label)), f.optional && el('span', { class: 'gc-opt' }, ' (freiwillig)')), f.hint && el('p', { class: 'gc-hint', id: `${id}-h` }, text(f.hint)), input, err);
      (isBasic(f) ? form : rest).append(rows[f.id]);
    });
    const active = f => !f.when || f.when(v);
    const toggle = () => L.fields.forEach(f => { rows[f.id].hidden = !active(f); if (typeof f.label === 'function') $('label span', rows[f.id]).textContent = f.label(v); if (typeof f.hint === 'function') $('.gc-hint', rows[f.id]).textContent = f.hint(v); });
    toggle();
    const unlock = on => { rest.hidden = !on; go.textContent = on ? (L.message ? 'Nachricht ansehen' : L.view || 'Brief ansehen') : firstLabel; };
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
        if (f.num && val && !euro(val) && !(f.optional && /^0+([.,]0+)?$/.test(val))) return fail(f, 'Bitte einen Betrag wie 850 oder 850,50 eintragen.');
        fail(f, !f.optional && !val ? 'Diese Angabe fehlt noch.' : '');
      });
      // Zuerst nur die Daten prüfen: Das Ergebnis soll ohne Name und Anschrift sichtbar sein.
      const basics = L.fields.filter(isBasic), ready = !rest.hidden;
      L.fields.forEach(f => fail(f, '')); first = null;
      validate(basics);
      const box = $('#verdict', form);
      if (first) { box.replaceChildren(); unlock(false); first.focus(); return; }
      const res = L.check(v);
      const halt = res.stop || res.kind === 'stop' || res.kind === 'info';
      box.replaceChildren(...[res.rows && el('dl', { class: 'gc-sum' }, ...res.rows.map(x => el('div', { class: x[2] && 'strong' }, el('dt', {}, x[0]), el('dd', {}, x[1])))), el('p', { class: `gc-verdict ${res.kind}` }, res.text), !halt && remindNow() && el('div', { class: 'gc-actions' }, reminder(L)), !halt && remindNow() && el('p', { class: 'gc-status', id: 'status' })].filter(Boolean));
      unlock(!halt);
      if (halt || !ready) { box.scrollIntoView({ block: 'center' }); return; }
      validate(L.fields);
      if (first) { first.focus(); return; }
      preview(kind, res);
    });
    show(form, quiet);
  }

  const reminder = L => el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => calendar(L) }, L.remind.label);
  function preview(kind, res) {
    const L = letters[kind], v = draft[kind];
    const subject = typeof L.subject === 'function' ? L.subject(v) : L.subject;
    const paras = ['Guten Tag,', ...L.text(v), 'Mit freundlichen Grüßen'];
    const full = L.message ? [`Betreff: ${subject}`, '', paras.join('\n\n'), v.name].join('\n') : [v.name, v.adresse, '', v.an, '', de(today), '', subject, '', paras.join('\n\n'), '', v.name].join('\n');
    const lines = t => t.split('\n').flatMap((x, i) => i ? [el('br'), x] : [x]);
    show(el('div', {},
      el('div', { class: 'gc-card no-print' }, el('h2', {}, L.message ? 'Deine Nachricht ist fertig' : L.done || 'Dein Brief ist fertig'),
        el('p', { class: `gc-verdict ${res.kind}` }, res.text),
        el('p', { class: 'gc-hint' }, L.message ? 'Lies sie durch und schick sie per E-Mail oder über das Kontaktformular des Händlers. Bewahre die Antwort auf.' : (typeof L.send === 'function' ? L.send(v) : L.send) || 'Lies ihn vor dem Abschicken durch. Bei wichtigen Fristen am besten per Einschreiben oder mit Lesebestätigung senden.'),
        el('div', { class: 'gc-actions' }, L.message ? el('button', { type: 'button', class: 'btn btn-primary', onclick: () => copy(full, 'Text kopiert.') }, 'Text kopieren') : el('button', { type: 'button', class: 'btn btn-primary', onclick: () => window.print() }, 'Drucken oder als PDF speichern'),
          L.message ? el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => window.print() }, 'Drucken') : el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => copy(full, 'Text kopiert.') }, 'Text kopieren'),
          L.remind && (!L.remindIf || L.remindIf(v)) && reminder(L),
          el('button', { type: 'button', class: 'btn btn-secondary', onclick: () => letter(kind) }, 'Ändern'),
          !tool && el('button', { type: 'button', class: 'linkish', onclick: results }, 'Zurück zum Ergebnis')),
        el('p', { class: 'gc-status', role: 'status', id: 'status' })),
      el('article', { class: 'letter', 'aria-label': 'Brief' },
        el('p', { class: 'l-from' }, ...lines([v.name, v.adresse].filter(Boolean).join('\n'))), el('p', { class: 'l-to' }, ...lines(v.an)),
        el('p', { class: 'l-date' }, de(today)), el('p', { class: 'l-subject' }, subject),
        ...paras.map(p => el('p', {}, ...lines(p))), el('p', { class: 'l-sign' }, v.name))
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
      `Am 31.12.${Y} enden Fristen für Gutscheine und Flüge aus ${Y - 3} und für die freiwillige Steuererklärung ${Y - 4}. Auch die Vertretung in der Pflege aus ${Y - 1} muss bis dahin abgerechnet sein.`);
  } else if (banner && today.getMonth() === 0) {
    banner.hidden = false;
    banner.append(el('strong', {}, 'Jetzt wichtig: '), `Kommt deine Nebenkostenabrechnung für das Kalenderjahr ${Y - 2} erst im Januar, musst du in der Regel nichts nachzahlen. `,
      el('a', { href: '/nebenkosten-frist/' }, 'Frist prüfen'));
  }
  window.addEventListener('beforeunload', e => { if (Object.values(draft).some(d => d && d.an)) e.preventDefault(); });
})();
