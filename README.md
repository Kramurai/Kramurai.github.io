# Kramurai

**Einfach. Nützlich. Kostenlos.**

[Website öffnen](https://kramurai.github.io/)

Kostenlose Helfer für den Alltag, vor allem zur Frage „Was steht dir noch zu?“. Die Website besteht aus HTML, CSS und JavaScript ohne Build-Schritt. GitHub Pages veröffentlicht den Zweig `main`.

## Seiten

| Seite | Ordner |
| --- | --- |
| Geld-zurück-Check mit 14 Themen | [geld-zurueck-check](geld-zurueck-check/index.html) |
| Nebenkosten, Kaution, Internetausfall, Zuzahlung, Verhinderungspflege | eigene Ordner, gemeinsames Programm `geld-zurueck-check/app.js` |
| Foto-Protokoll | [foto-protokoll](foto-protokoll/index.html) |
| Batterie-Entsorgungsnachweis | [entsorgungsnachweis-starterbatterie](entsorgungsnachweis-starterbatterie/index.html) |

## Entfernte Helfer (29. Dezember 2026)

Reparatur, Router, Handyverkauf, Autoverkauf und Retoure wurden durch das Foto-Protokoll ersetzt. Ihre Adressen zeigen einen Hinweis, weil ältere Videos und Pins dorthin verlinken. `assets/old-cases.js` findet Vorgänge, die noch im Browser eines Besuchers liegen, sichert sie als lesbare HTML-Datei oder löscht sie. JSON-Sicherungen der alten Helfer lassen sich nicht mehr einlesen. Der letzte Stand mit den alten Helfern ist der Commit `abdd8a0`.

## Batterie-Vordruck

`node tools/build_battery_form.cjs` erzeugt `assets/batterie-entsorgungsnachweis-vordruck.pdf` aus der Seite selbst. Nach jeder Änderung am Vordruck neu ausführen. Die PDF-Versionen 1.0, 1.4 und 1.5 bleiben unter ihren Adressen erreichbar.

## Lokal ansehen

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

Danach `http://127.0.0.1:8000/` öffnen. Die Prüfungen stehen in [tools/README.md](tools/README.md), die Regeln für neue Helfer in [docs/PDF_HELFER_STANDARD.md](docs/PDF_HELFER_STANDARD.md).
