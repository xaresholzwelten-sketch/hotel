MEINE HOTEL-DATENBANK – WINDOWS UND ANDROID

Die App verwaltet Hotels. Jeder Datensatz entspricht genau einem Hotel.
Die Eingabeseite enthält alle Bereiche zusammen:
- Hotel: Name, Adresse, Preis, Bewertung, Zimmer, Frühstück, Check-in und Check-out
- Parkplatz: vorhanden, Preis, Stellplatz, Höhe, Sicherheit und Hinweise
- Restaurant: vorhanden, Küche, Öffnungszeiten, Speisekarte, Reservierung und Frühstück
- Balkon: vorhanden, Fläche, Ausrichtung, Etage und Ausstattung
- Notizen zum gesamten Hotel

WINDOWS
1. Node.js LTS installieren: https://nodejs.org/
2. Dieses Projekt vollständig entpacken.
3. build-windows.bat starten.
4. Installer/portable EXE liegen danach im Ordner dist.

ANDROID
Die Dateien im Ordner app als statische Website auf einem HTTPS-Webserver bereitstellen.
Die Adresse in Chrome auf Android öffnen und über das Browser-Menü „App installieren“ bzw. „Zum Startbildschirm hinzufügen“ wählen.

DATEN
Die Daten werden lokal auf dem jeweiligen Gerät gespeichert. Für den Gerätewechsel regelmäßig JSON-Sicherungen erstellen und auf dem anderen Gerät wiederherstellen.
Vor dem Austausch einer älteren Version bitte eine JSON-Sicherung erstellen.
