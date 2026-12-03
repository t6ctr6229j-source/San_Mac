# Strategic Advisory Mackert GmbH

Statische, eigenständig hostbare Landingpage für SAP-Lizenzberatung und Commercial Advisory. HTML, CSS und JavaScript ohne Build-Schritt und ohne externe Assets.

## Lokal starten

```sh
python3 -m http.server 8000
```

Danach http://localhost:8000 öffnen. Der Leistungsbereich zeigt beim Scrollen drei lokal gerenderte Hintergrundszenen. Ohne JavaScript oder bei aktivierter Einstellung für reduzierte Bewegung erscheinen die Leistungen als kompakte Übersicht. Der SAP-Check zeigt ohne JavaScript alle drei Prüflisten.

## Vor der Freischaltung auf der Unternehmensdomain

- Die Hosting-Angaben in `datenschutz.html` beziehen sich auf die private Vorschau. Auf den endgültigen Anbieter, dessen Datenverarbeitung und die Firmenprozesse abstimmen.
- Ergänzende Unternehmensangaben wie eine ggf. vorhandene USt-IdNr. prüfen.
- Canonical-URL, Sitemap und absolute Open-Graph-Bild-URL mit der bestätigten öffentlichen Domain setzen.
- Praxisbeispiele beschreiben typische Projektsituationen. Vertraulich gekennzeichnete Referenzdokumente und projektspezifische Zahlen werden nicht mitgeliefert.
