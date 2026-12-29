/* Antwort auf ein gesenktes Ankaufangebot. Angaben bleiben in diesem Tab. */
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const val = id => $(id).value.trim();
  const say = t => { $('angebot-meldung').textContent = t; };
  const euro = n => `${n.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })} €`;
  const money = t => { const s = t.replace(/[€\s]/g, ''); return /^\d{1,3}(\.\d{3})*(,\d{1,2})?$/.test(s) || /^\d+(,\d{1,2})?$/.test(s) ? Number(s.replace(/\./g, '').replace(',', '.')) : /^\d+\.\d{1,2}$/.test(s) ? Number(s) : NaN; };
  const fail = (id, text) => { $(id).setAttribute('aria-invalid', 'true'); say(text); $(id).focus(); };

  $('angebot').addEventListener('submit', e => {
    e.preventDefault(); say(''); ['alt', 'neu'].forEach(id => $(id).removeAttribute('aria-invalid'));
    const before = money(val('alt')), after = money(val('neu'));
    if (!(before > 0)) { fail('alt', 'Trage den ersten Preis ein, zum Beispiel 250.'); return; }
    if (!(after >= 0)) { fail('neu', 'Trage das neue Angebot ein, zum Beispiel 180.'); return; }
    if (after >= before) { fail('neu', 'Das neue Angebot ist nicht niedriger. Prüfe die beiden Preise.'); return; }
    const back = $('ziel').value === 'zurueck', less = before - after, name = val('handy') || 'Handy';
    $('abzug').textContent = `Das sind ${euro(less)} weniger (${Math.round(less / before * 100)} %). Antworte, bevor die Frist im neuen Angebot endet.`;
    $('antworttext').value = ['Guten Tag,', '',
      `für mein ${name} waren ${euro(before)} vereinbart. Jetzt bieten Sie mir ${euro(after)}. ${back ? 'Das neue Angebot lehne ich ab.' : 'Dieses Angebot nehme ich so nicht an.'}`, '',
      ...(back ? ['Bitte schicken Sie mir das Handy zurück und nennen Sie mir die Sendungsnummer. Verkaufen oder entsorgen Sie es bitte nicht.']
        : ['Bitte schicken Sie mir Fotos der Mängel und eine genaue Begründung für den Abzug. Behalten Sie das Handy bis dahin bitte unverändert.']),
      ...($('habfotos').checked ? ['', 'Den Zustand vor dem Versand habe ich fotografiert. Die Fotos hänge ich an.'] : []),
      ...(val('auftrag') ? ['', `Auftragsnummer: ${val('auftrag')}`] : []), '', 'Mit freundlichen Grüßen', val('wer')].join('\n').trim();
    $('antwort').hidden = false; $('antworttext').focus({ preventScroll: true }); $('abzug').scrollIntoView({ block: 'center' });
  });
  $('antwort-kopieren').addEventListener('click', async () => {
    const t = $('antworttext');
    try { await navigator.clipboard.writeText(t.value); say('Antwort kopiert.'); } catch (_) { t.select(); say('Markiert. Tippe jetzt auf „Kopieren“.'); }
  });
})();
