// Prüft die Rätseldaten ohne Grafik: durchsucht alle erreichbaren Spielstände und sucht Sackgassen.
import * as daten from '../src/daten/strand.js';
import { Spiel } from '../src/logik.js';

let wahlListe = [], ende = false, texte = new Set();
const buehne = {
  sag: async (w, t) => { if (!daten.figuren[w]) throw new Error('Unbekannte Figur ' + w); texte.add(t); },
  waehle: async (o) => { if (!o.length) throw new Error('Gespräch ohne Antwort'); if (!wahlListe.length) throw new Mehr(o.length); return wahlListe.shift(); },
  geaendert() {}, szene: async () => {}, kamera: async () => {}, klang: async () => {}, ende: async () => { ende = true; },
  karte: async () => { if (spiel.klecksFrei() && spiel.wert('hat:brot')) await spiel.klecksWeg(); else await spiel.klecksGesperrt(); }
};
class Mehr extends Error { constructor(n) { super('mehr'); this.n = n; } }
const spiel = new Spiel(daten, buehne);
const key = (z) => JSON.stringify([z.merker, [...z.dinge].sort(), [...z.gefragt].sort(), z.fertig]);

async function folgen(z) {
  const aktionen = [];
  spiel.lade(z);
  for (const id of Object.keys(daten.dinge)) if (spiel.sichtbar(id)) for (const w of ['ansehen', 'nutzen', ...z.dinge]) aktionen.push(['aktion', id, w]);
  for (const a of z.dinge) for (const b of z.dinge) if (a < b) aktionen.push(['kombiniere', a, b]);
  const aus = [];
  for (const [f, a, b] of aktionen) {
    const wege = [[]];
    while (wege.length) {
      const w = wege.pop();
      spiel.lade(z); wahlListe = [...w]; ende = false;
      try { await spiel[f](a, b); aus.push(spiel.sichere()); }
      catch (e) { if (!(e instanceof Mehr)) throw e; if (w.length < 6) for (let i = 0; i < e.n; i++) wege.push([...w, i]); }
    }
  }
  return aus;
}

let fehler = 0;
for (const zuletzt of ['', 'denkmal', 'koffer', 'klecks']) {
  spiel.logbuch = { gesehen: zuletzt ? [zuletzt] : [], zuletzt, partien: zuletzt ? 1 : 0 };
  const lb = JSON.stringify(spiel.logbuch);
  spiel.neu();
  const s0 = spiel.sichere(), alle = new Map([[key(s0), s0]]), vor = new Map(), offen = [s0], ziele = [];
  while (offen.length) {
    const z = offen.pop(), kz = key(z);
    if (z.fertig) { ziele.push(kz); continue; }
    spiel.logbuch = JSON.parse(lb);
    for (const n of await folgen(z)) {
      const k = key(n); if (k === kz) continue;
      if (!vor.has(k)) vor.set(k, new Set()); vor.get(k).add(kz);
      if (!alle.has(k)) { alle.set(k, n); offen.push(n); }
    }
  }
  const gut = new Set(ziele), st = [...ziele];
  while (st.length) for (const p of vor.get(st.pop()) || []) if (!gut.has(p)) { gut.add(p); st.push(p); }
  const enden = new Set(ziele.map((k) => JSON.parse(k)[0].antwort));
  const sack = alle.size - gut.size;
  console.log(`Logbuch „${zuletzt || 'leer'}“: ${alle.size} Spielstände, ${sack} Sackgassen, Verläufe bis zum Ende: ${[...enden].join(', ')}`);
  if (sack || enden.size !== 3) fehler++;
}
console.log(`${texte.size} verschiedene Sätze gesprochen`);
if (fehler) { console.error('FEHLER in den Rätseldaten'); process.exit(1); }
