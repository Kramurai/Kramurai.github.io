# Kramurai

**Einfach. Nützlich. Kostenlos.**

[Website öffnen](https://kramurai.github.io/)

Kostenlose Helfer für den Alltag, vor allem zur Frage „Was steht dir noch zu?“. Die Website besteht aus HTML, CSS und JavaScript ohne Build-Schritt. GitHub Pages veröffentlicht den Zweig `main`.

## Seiten

| Seite | Ordner |
| --- | --- |
| Geld-zurück-Check mit 16 Themen | [geld-zurueck-check](geld-zurueck-check/index.html) |
| Nebenkosten, Kaution, Internetausfall, Zuzahlung, Verhinderungspflege, Entlastungsbetrag, Gerät defekt | eigene Ordner, gemeinsames Programm `geld-zurueck-check/app.js` |
| Foto-Protokoll mit Fotolisten | [foto-protokoll](foto-protokoll/index.html) |
| Handy verkaufen | [handy-trade-in-dokumentieren](handy-trade-in-dokumentieren/index.html) |
| Router, Retoure, Autoverkauf | eigene Ordner, gemeinsames Programm `foto-protokoll/app.js` |
| Batterie-Entsorgungsnachweis | [entsorgungsnachweis-starterbatterie](entsorgungsnachweis-starterbatterie/index.html) |
| Reparatur dokumentieren (alter Aufbau, bleibt, bis „Gerät defekt“ ihn ablöst) | [reparatur-dokumentieren](reparatur-dokumentieren/index.html) |

## Umbau der alten Helfer (29. Dezember 2026)

Handyverkauf, Router, Retoure und Autoverkauf haben unter ihren bisherigen Adressen neue, kurze Seiten. Videos und Pins führen deshalb weiter zum passenden Thema. `assets/old-cases.js` findet Vorgänge, die noch aus den alten Helfern im Browser liegen, sichert sie als lesbare HTML-Datei oder löscht sie. JSON-Sicherungen dieser Helfer lassen sich nicht mehr einlesen. Der letzte Stand der alten Helfer ist der Commit `abdd8a0`. Der Reparatur-Helfer nutzt weiter `assets/case-backup.js` und `assets/case-session.js`.

## Beispiel-PDF und Vorschaubilder

`node tools/build_examples.cjs` erzeugt `foto-protokoll/beispiel.pdf` und die Bilder für geteilte Links in `assets/social/`. Nach Änderungen am PDF-Aufbau neu ausführen.

## Batterie-Vordruck

`tools/build_battery_form.cjs` erzeugt aus der Seite selbst `assets/batterie-entsorgungsnachweis-vordruck.pdf` (mit Logo) und `assets/batterie-entsorgungsnachweis-neutral.pdf` (ohne Logo). Beide sind am Computer ausfüllbar. Der Aufruf steht oben im Programm. Nach jeder Änderung am Vordruck neu ausführen. Die PDF-Versionen 1.0, 1.4 und 1.5 bleiben unter ihren Adressen erreichbar.

## Lokal ansehen

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Danach `http://127.0.0.1:8000/` öffnen. Die Prüfungen stehen in [tools/README.md](tools/README.md), die Regeln für neue Helfer in [docs/PDF_HELFER_STANDARD.md](docs/PDF_HELFER_STANDARD.md).
