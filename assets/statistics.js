/* Optional Metricool page statistics. Form data and files are never read here. */
(() => {
  'use strict';
  const KEY = 'kramurai-statistics-v1';
  const MAX_AGE = 180 * 24 * 60 * 60 * 1000;
  let choice = null;
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && saved.version === 1 && ['allow', 'deny'].includes(saved.choice)
      && typeof saved.updatedAt === 'number' && saved.updatedAt <= Date.now()
      && Date.now() - saved.updatedAt < MAX_AGE) choice = saved.choice;
  } catch (_) { /* Without storage, a choice applies to this page only. */ }

  const privacySignal = navigator.globalPrivacyControl === true
    || navigator.doNotTrack === '1' || window.doNotTrack === '1';
  let sent = false, loading = false, trackerScript;

  // Netzwerke hängen Kennungen an geteilte Links. Sie werden aus der Adresse entfernt und nie übertragen.
  const LINK_IDS = ['fbclid', 'igsh', 'igshid', 'ttclid', 'gclid', 'gbraid', 'wbraid', 'msclkid', 'epik', 'srsltid'];
  const BIO_LINK = { utm_source: 'ig', utm_medium: 'social', utm_content: 'link_in_bio' };
  function cleanAddress() {
    if (!location.search) return;
    try {
      const pairs = new URLSearchParams(location.search), before = [...pairs].length;
      LINK_IDS.forEach(key => pairs.delete(key));
      if (Object.entries(BIO_LINK).every(([key, value]) => pairs.getAll(key).length === 1 && pairs.get(key) === value)) Object.keys(BIO_LINK).forEach(key => pairs.delete(key));
      if ([...pairs].length === before) return;
      const rest = pairs.toString();
      history.replaceState(history.state, '', location.pathname + (rest ? `?${rest}` : '') + location.hash);
    } catch (_) { /* Dann bleibt die Adresse, wie sie ist, und der Aufruf wird nicht gezählt. */ }
  }
  cleanAddress();

  function safeUrlContext() {
    // Allow only the fixed Pinterest link values documented in the privacy notice.
    if (location.search) {
      const pairs = new URLSearchParams(location.search);
      const pairCount = [...pairs].length;
      const hasExactPair = (key, value) => {
        const values = pairs.getAll(key);
        return values.length === 1 && values[0] === value;
      };
      const standardPinterest = pairCount === 2
        && hasExactPair('utm_source', 'Pinterest')
        && hasExactPair('utm_medium', 'organic');
      const handyVideoPin = location.pathname === '/handy-trade-in-dokumentieren/'
        && pairCount === 3
        && hasExactPair('utm_source', 'pinterest')
        && hasExactPair('utm_medium', 'organic')
        && hasExactPair('utm_campaign', 'handy_reel');
      const batteryVideoPin = location.pathname === '/entsorgungsnachweis-starterbatterie/'
        && pairCount === 3
        && hasExactPair('utm_source', 'pinterest')
        && hasExactPair('utm_medium', 'organic')
        && hasExactPair('utm_campaign', 'batterie_garage_reel');
      if (!standardPinterest && !handyVideoPin && !batteryVideoPin) return false;
    }
    if (location.hash && !document.getElementById(location.hash.slice(1))) return false;
    if (document.referrer) {
      try {
        const ref = new URL(document.referrer);
        if (ref.search || ref.hash) return false;
      } catch (_) { return false; }
    }
    return true;
  }

  function track() {
    if (choice !== 'allow' || privacySignal || sent || loading
      || location.hostname !== 'kramurai.github.io' || location.protocol !== 'https:') return;
    // The vendor transmits the full URL. Check before loading and again before sending.
    if (!safeUrlContext()) return;
    const send = () => {
      loading = false;
      if (choice !== 'allow' || privacySignal || sent || !window.beTracker || !safeUrlContext()) return;
      sent = true;
      window.beTracker.t({hash: '3f7b01db1a0d12bb36bbbba02f0f3ca2'});
    };
    if (window.beTracker) return send();
    loading = true;
    trackerScript = document.createElement('script');
    trackerScript.src = 'https://tracker.metricool.com/resources/be.js';
    trackerScript.async = true;
    trackerScript.referrerPolicy = 'strict-origin';
    trackerScript.onload = send;
    trackerScript.onerror = () => { loading = false; trackerScript.remove(); };
    document.head.appendChild(trackerScript);
  }

  const panel = document.createElement('aside');
  panel.className = 'statistics-panel screen-only';
  panel.hidden = true;
  panel.setAttribute('aria-labelledby', 'statistics-heading');
  panel.innerHTML = '<h2 id="statistics-heading">Freiwillige Besuchsstatistik</h2>'
    + '<p>Metricool zählt mit deiner Zustimmung Seitenaufrufe und Herkunftslinks. '
    + 'Dafür erhält Metricool deine IP-Adresse und Fenstergröße. Eingaben und Fotos bleiben lokal. '
    + 'Alle Helfer funktionieren ohne Statistik. <a href="/datenschutz/#besuchsstatistik">Mehr zum Datenschutz</a></p>'
    + '<p class="statistics-status" role="status"></p>'
    + '<div class="statistics-actions"><button type="button" data-statistics="deny">Ohne Statistik</button>'
    + '<button type="button" data-statistics="allow">Statistik erlauben</button></div>';
  // Seiten mit Platzhalter zeigen die Abfrage im Seitenfluss, damit sie keine Knöpfe verdeckt.
  (document.querySelector('[data-statistics-slot]') || document.body).appendChild(panel);
  const settings = document.createElement('button');
  settings.type = 'button';
  settings.className = 'statistics-settings screen-only';
  settings.textContent = 'Statistik-Einstellungen';
  settings.setAttribute('aria-expanded', 'false');
  panel.id = 'statistics-panel';
  settings.setAttribute('aria-controls', panel.id);
  const footer = document.querySelector('.legal-links, .footer-links') || document.body;
  footer.appendChild(settings);

  function show(moveFocus) {
    panel.hidden = false;
    settings.setAttribute('aria-expanded', 'true');
    panel.querySelector('[data-statistics="allow"]').disabled = privacySignal;
    panel.querySelector('.statistics-status').textContent = privacySignal
      ? 'Dein Browser hat ein Datenschutzsignal aktiviert. Die Statistik bleibt ausgeschaltet.'
      : choice === 'allow' ? 'Statistik ist erlaubt. Du kannst deine Zustimmung hier widerrufen.'
        : choice === 'deny' ? 'Statistik ist ausgeschaltet.' : '';
    if (moveFocus) panel.querySelector('[data-statistics="deny"]').focus();
  }
  function hide() {
    panel.hidden = true;
    settings.setAttribute('aria-expanded', 'false');
  }
  settings.addEventListener('click', () => panel.hidden ? show(true) : hide());
  panel.querySelectorAll('[data-statistics]').forEach(button => button.addEventListener('click', () => {
    choice = button.dataset.statistics;
    try { localStorage.setItem(KEY, JSON.stringify({version: 1, choice, updatedAt: Date.now()})); } catch (_) {}
    if (choice === 'deny' && trackerScript && loading) {
      trackerScript.onload = null;
      trackerScript.remove();
      loading = false;
    }
    hide();
    settings.focus({preventScroll: true});
    track();
  }));
  window.addEventListener('storage', event => {
    if (event.key !== KEY && event.key !== null) return;
    // A withdrawal in another tab must stop a pending tracker load here, too.
    try { choice = JSON.parse(event.newValue)?.choice === 'allow' ? 'allow' : 'deny'; }
    catch (_) { choice = 'deny'; }
    if (choice !== 'allow' && trackerScript && loading) {
      trackerScript.onload = null; trackerScript.remove(); loading = false;
    }
  });
  if (choice === null && !privacySignal) show(false);
  track();
})();
