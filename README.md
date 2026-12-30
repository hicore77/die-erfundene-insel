# Insel Ungefähr

Die erfundene Insel. Ein Point-and-Click-Adventure in 3D für den Browser, mit Maus, Touchpad und Touch.
Testversion 0.12.0: der Maßstabstrand mit vier Wegen ins Dorf und das Dorf Vorläufig mit dem Haus ohne Tür, drei Lösungen und zwei Ankünften. Dazu der weiße Fleck, ein Umweg, den die KI in jeder Partie neu erfindet. Es folgt der Kaffeesee mit dem schlaflosen Hier Ungeheuer. Dann Griets Lager an der Schlucht, mit drei Lösungen: Brücke, Fähre oder Bügeleisen. Neu ist das Kreuz mit dem Finale von Kapitel 1: Welches der drei Finale kommt, hängt davon ab, wie oft Bastian vorher die Wahrheit gesagt hat.

- Ausprobieren: `npm start`, dann http://localhost:8080
- Prüfen: `npm install`, dann `npm test` (Rätsellogik und alle Verläufe im echten Browser)
- `src/daten`: Gespräche, Dinge und Rätsel als reine Daten
- `src/daten/ausreden.js`: eigene Ausreden, auf die Enno live antwortet: Rolle, Regeln und erlaubte Ausgänge
- `src/daten/fleck.js`: der weiße Fleck: Bausteine, Rolle der KI und vier fertige Umwege als Ersatz
- `src/daten/see.js`: der Kaffeesee; `src/welt/ungeheuer.js` baut Hier und die Kurgäste ohne Modelldateien
- `src/daten/lager.js`: Griets Lager und die Schlucht; `src/welt/lager.js` baut den Ort
- `src/daten/kreuz.js`: das Kreuz mit den drei Finalen; `src/welt/kreuz.js` baut den Ort, `src/welt/strich.js` das Strichmännchen
- `src/umweg.js`: liest den Bauplan der KI, spielt ihn vorab durch und lässt nur lösbare Umwege ins Spiel
- `src/ki.js`: Verbindung zur KI; ohne sie zeigt das Spiel nur die fertigen Antworten
- `src/logik.js`: Regeln ohne Grafik
- `src/welt`: 3D-Szene: Strand, Palmen, Meer, Himmel und Figuren
- `material/stimmen`: Sprachaufnahmen, erzeugt mit `werkzeug/stimmen.mjs` (kostenpflichtig, ohne `--los` wird nur gezählt)
- `quellen.md`: Herkunft und Lizenzen

Live-Stimme: `dienst/stimme.js` läuft als Cloudflare Worker `ennos-stimme` und spricht Sätze, die erst im Spiel entstehen. Schlüssel und Adresse stehen nur bei Cloudflare. Tagesgrenze: Variable `TAG` (Bytes, 20000 sind 0,30 $).
