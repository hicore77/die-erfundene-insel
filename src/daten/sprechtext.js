// Verbindet Texte mit ihren Aufnahmen: Jeder gesprochene Satz hat einen kurzen Schlüssel aus Figur und Wortlaut.
// Ändert sich ein Text, passt die alte Aufnahme nicht mehr dazu und werkzeug/stimmen.mjs nimmt nur diesen Satz neu auf.
export function schluessel(wer, text) { let h = 2166136261; for (const c of wer + '|' + text) { h ^= c.codePointAt(0); h = Math.imul(h, 16777619); } return wer + '-' + (h >>> 0).toString(36); }
// Eine Antwort aus der Auswahlliste, so wie Bastian sie ausspricht (ohne Anführungszeichen)
export const gesagt = (antwort) => antwort.replace(/[„“]/g, '');
// Alle Sätze, die an einem Ort gesprochen werden können, als [Figur, Text]. figuren: alle des Kapitels
export function alleSaetze(daten, weitere = [], figuren = daten.figuren) {
  const m = new Map(), dazu = (w, t) => { if (/\p{L}/u.test(t)) m.set(schluessel(w, t), [w, t]); };
  const geh = (x) => {
    if (Array.isArray(x)) { if (x[0] === 'sag' && x.length === 3) dazu(x[1], x[2]); else if (x.length === 2 && figuren[x[0]] && typeof x[1] === 'string') dazu(x[0], x[1]); else x.forEach(geh); }
    else if (x && typeof x === 'object') { if (x.text && x.zeilen && !x.stumm) dazu('bastian', gesagt(x.text)); Object.values(x).forEach(geh); }
  };
  [daten.start, daten.dinge, daten.kombinationen, daten.gespraeche, daten.blaetter, daten.regeln].forEach(geh);
  Object.values(daten.gegenstaende).forEach((g) => dazu('bastian', g.text)); weitere.forEach((t) => dazu('bastian', t)); return m;
}
export function kapitelSaetze(kapitel, weitere) { return new Map(Object.values(kapitel.orte).flatMap((o) => [...alleSaetze(o, weitere, kapitel.figuren)])); }
