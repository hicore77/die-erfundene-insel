// Spielstände, Ennos Logbuch und Einstellungen im Browser. Ohne Speicherrecht läuft das Spiel trotzdem.
const ersatz = {};
const lies = (k) => { let t; try { t = localStorage.getItem('insel-' + k); } catch { /* gesperrt */ } t ??= ersatz[k]; try { return t ? JSON.parse(t) : null; } catch { return null; } };
const schreib = (k, w) => { const t = JSON.stringify(w); ersatz[k] = t; try { localStorage.setItem('insel-' + k, t); return true; } catch { return false; } };
const weg = (k) => { delete ersatz[k]; try { localStorage.removeItem('insel-' + k); } catch { /* gesperrt */ } };
export const speicher = { lies, schreib, weg };
