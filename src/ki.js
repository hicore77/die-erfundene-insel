// Verbindung zur KI. Im privaten Spiel-Link auf claude.ai antwortet Claude über das Konto des Spielers, ohne Schlüssel im Spiel.
// Überall sonst (npm start, GitHub Pages) fehlt window.claude: Dann ist „bereit“ falsch, und das Spiel zeigt nur die fertigen Antworten.
// Eine öffentliche Fassung braucht hier einen zweiten Weg über einen eigenen Dienst, der Schlüssel und Tageslimit verwaltet.
let sample = null, gesperrt = false;
const ENDGUELTIG = ['not_granted', 'sampling_disabled', 'not_declared', 'capability_disabled', 'capability_removed'];
try { Promise.resolve(window.claude?.use?.('sample')).then((s) => { sample = s || null; }, () => {}); } catch { /* ohne KI */ }
export const ki = {
  get bereit() { return !!sample && !gesperrt; },
  // gruendlich: lieber besser als schnell, für ganze Rätsel statt einzelner Antworten.
  // Schickt einen Auftrag und meldet den wachsenden Text. Wirft bei jedem Fehler, der Aufrufer nimmt dann den Ersatz.
  async frage(nachrichten, { text, signal, gruendlich }) {
    try { return (await sample(nachrichten, { signal, cache: false, ...(gruendlich ? { modelTier: 'complex' } : { effort: 'low' }), onText: (u) => text(u.text) })).text; }
    catch (e) { if (ENDGUELTIG.includes(e?.code)) gesperrt = true; throw e; }
  }
};
