# Technische Prüfung

Voraussetzung: Node.js, Playwright und Chromium. `CHROMIUM_EXECUTABLE` und `PLAYWRIGHT_MODULE` können eigene Pfade setzen. Alle Prüfungen arbeiten mit erfundenen Angaben und schicken nichts an die echte Website.

```bash
node tools/check_refund_check.cjs
node tools/check_battery_and_lists.cjs
node tools/check_page_accessibility.cjs
node tools/check_repair.cjs
node tools/check_statistics.cjs
```

- `check_battery_and_lists.cjs`: Batterie-Vordruck, Fotolisten, Handyverkauf mit Antwort ans Portal sowie das Sichern und Löschen alter Vorgänge.
- `check_repair.cjs`: der Reparatur-Helfer mit gespeicherten Vorgängen.
- `check_page_accessibility.cjs`: Beschriftungen, Bildtexte und Seitenangaben aller Seiten.
- `check_statistics.cjs`: Statistik nur nach Zustimmung, keine Eingaben in der Übertragung.

## Geld-zurück-Check prüfen

`node tools/check_refund_check.cjs` prüft den Check mit festgelegten Kalendertagen: Jahresfristen vor und nach dem Jahreswechsel, Antworten und Navigation, die Grenztage der Nebenkosten-, Kautions- und Stromfristen, die drei Briefe samt PDF, den Kalendereintrag, sichere Textausgabe, keine Speicherung und keine fremden Anfragen sowie Check und Startseite bei 320, 390, 768 und 1280 Pixeln. Alle Angaben sind erfunden. Fristen, Beträge und Quellen im Check mindestens zu jedem Jahreswechsel fachlich neu prüfen; die neuen EU-Fluggastrechte gelten ab 23.10.2027.

Seit dem Härtetest vom 27.12.2026 prüft das Programm auch die Einzelseiten zu Nebenkosten, Kaution und Internetausfall, das Foto-Protokoll und alle Helferseiten als neuer Besucher ohne Statistik-Auswahl bei vier Bildschirmgrößen. Kein sichtbarer Startknopf darf von der Statistik-Abfrage verdeckt sein.

Seit dem 28.12.2026 gehören auch die Gutschein-Nachricht, die Hinweise zu Steuerprogrammen und die Erinnerung zur Nebenkostenabrechnung dazu. Die genannten Steuerprogramme sind reine Hinweise ohne Provision; Jahre, Preise und Abgabewege mindestens jährlich neu prüfen.
