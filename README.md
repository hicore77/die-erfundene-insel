# Insel Ungefähr

Die erfundene Insel. Ein Point-and-Click-Adventure in 3D für den Browser, mit Maus, Touchpad und Touch.
Testversion 0.7.0: der Maßstabstrand mit vier Wegen ins Dorf und das Dorf Vorläufig mit dem Haus ohne Tür, drei Lösungen und zwei Ankünften.

- Ausprobieren: `npm start`, dann http://localhost:8080
- Prüfen: `npm install`, dann `npm test` (Rätsellogik und alle Verläufe im echten Browser)
- `src/daten`: Gespräche, Dinge und Rätsel als reine Daten
- `src/logik.js`: Regeln ohne Grafik
- `src/welt`: 3D-Szene: Strand, Palmen, Meer, Himmel und Figuren
- `material/stimmen`: Sprachaufnahmen, erzeugt mit `werkzeug/stimmen.mjs` (kostenpflichtig, ohne `--los` wird nur gezählt)
- `quellen.md`: Herkunft und Lizenzen
