// Prüft die live erfundenen Umwege ohne Grafik: fertige Umwege, kaputte Baupläne und den ganzen Ablauf mit nachgestellter KI.
import assert from 'node:assert/strict';
import * as daten from '../src/daten/kapitel1.js';
import * as fleck from '../src/daten/fleck.js';
import { Spiel } from '../src/logik.js';
import { auftrag, lies, glaette, pruefe, loese, baue, ersatz, entwirf, namen } from '../src/umweg.js';
const kopie = (x) => JSON.parse(JSON.stringify(x)), pruefeGanz = async (p) => { const f = pruefe(p); return f.length ? f : loese(p); }; console.warn = () => {};

// Jeder fertige Umweg ist lösbar, und wer nur der Hilfe folgt, kommt ans Ziel
for (const v of fleck.vorrat) {
  const p = glaette(kopie(v)); assert.deepEqual(await pruefeGanz(p), [], v.name); assert.equal(p.schritte.length, v.schritte.length);
  for (const z of JSON.stringify(v).match(/"(Bastian|Wesen): [^"]+"/g)) assert(z.length < 250, z);
  const rede = [], orte = []; let wahl = () => 0;
  const s = new Spiel(daten, { ki: () => true, sag: async (w, t) => { assert(daten.figuren[w]); assert(t.length <= 240 && !/undefined|\[object/.test(t), t); rede.push(t); }, waehle: async (l) => wahl(l), geaendert() {}, szene: async () => {}, kamera: async () => {}, klang: async () => {}, melde() {}, tippe: async () => 'Test', waechst: async () => {}, entwerfe: () => ({ warte: async () => p }), ort: async (n) => { orte.push(n); }, pause: async () => {} });
  s.z.merker.pfadFrei = true; s.z.dinge = ['karte']; wahl = (l) => l.findIndex((t) => /weißen Fleck/.test(t)); await s.aktion('pfad', 'nutzen');
  assert.deepEqual(orte, ['fleck']); assert.equal(s.z.wo, 'fleck'); assert.equal(s.z.fleck.name, v.name); assert.equal(s.logbuch.partien, 1); assert.deepEqual(s.logbuch.umwege, [v.name]);
  wahl = (l) => l.length - 1; await s.aktion('wesen', 'nutzen'); assert(rede.includes(p.wesen.gruss[0][1]));
  for (const x of Object.keys(s.ort.dinge)) { await s.aktion(x, 'ansehen'); await s.aktion(x, 'karte'); } assert.equal(s.z.wo, 'fleck');
  for (let i = 0; i < 9 && !s.z.merker.fleckOffen; i++) { // Hilfe bis zur letzten Stufe aufklappen und wörtlich befolgen
    let h = s.hilfe(false); while (h.mehr) h = s.hilfe(true); const t = h.stufen.at(-1), n = [...t.matchAll(/„([^“]+)“/g)].map((m) => m[1]), id = (x) => Object.entries(s.ort.dinge).find(([, d]) => d.name === x)?.[0], sache = (x) => Object.entries(daten.gegenstaende).find(([, d]) => d.name === x)?.[0];
    if (t.startsWith('Geh')) await s.aktion(id(n[0]), 'nutzen'); else if (t.startsWith('Nimm')) { assert(s.z.dinge.includes(sache(n[0])), t); await s.aktion(id(n[1]), sache(n[0])); } else await s.kombiniere(sache(n[0]), sache(n[1]));
    if (i === 1) { const z = s.sichere(); s.neu(); assert(!Object.keys(daten.gegenstaende).some((k) => k.startsWith('f-'))); s.lade(z); } // Speichern und Laden mitten im Umweg
  }
  assert(s.z.merker.fleckOffen, v.name + ': Hilfe führt nicht ans Ziel'); await s.aktion('ausgang', 'nutzen'); assert.equal(s.z.wo, 'dorf'); assert(s.z.dinge.every((x) => !x.startsWith('f-'))); assert.equal(s.logbuch.partien, 1); assert(!s.sichtbar || s.z.merker.route === 'umweg');
}

// Kaputte Baupläne fallen auf
const falsch = async (muster, f) => { const v = kopie(fleck.vorrat[0]); f(v); const e = (await pruefeGanz(glaette(v))).join(' '); assert.match(e, muster); };
await falsch(/ufo/, (v) => { v.wesen.koerper = 'ufo'; }); await falsch(/bekommt man nirgends/, (v) => { delete v.schritte[1].gibt; }); await falsch(/oeffnet/, (v) => { delete v.schritte[2].oeffnet; }); await falsch(/3 bis 6/, (v) => { v.schritte[2] = { ...v.schritte[2], art: 'tun', was: undefined }; });
await falsch(/zweimal/, (v) => { v.dinge[1].baustein = 'badewanne'; }); await falsch(/zwei Schritten/, (v) => { v.schritte.splice(1, 0, { art: 'tun', wo: 'uhr', gibt: 'kelle', sagt: ['x y'], tipp: 'x' }); v.schritte[3].nach = 2; }); await falsch(/voraus/, (v) => { v.schritte[0].nach = 2; });
{ const o = JSON.parse(JSON.stringify(fleck.vorrat[0])); o.satz = 'Hier heißt „bald“ immer nie.'; const t = JSON.stringify(o).replace('„bald“', '„bald"').replace(/}$/, ',}'); assert.throws(() => JSON.parse(t)); assert.equal(lies(t).satz, o.satz); assert.deepEqual(pruefe(lies(t)), []); }
assert.deepEqual(pruefe(lies('Das möchte ich nicht.')), ['Die Antwort war kein lesbares JSON-Objekt.']); assert(pruefe(glaette({})).length > 5); assert(pruefe(glaette({ dinge: 'x', schritte: [null, 3], sachen: {}, wesen: 4 })).length);
// Falsche Reihenfolge und Überflüssiges bringt das Programm selbst in Ordnung
{ const v = kopie(fleck.vorrat[0]); v.schritte.reverse(); v.sachen.push({ id: 'deko', bild: 'ei', name: 'Ei', text: 'Ein Ei.' }); v.schritte.push({ art: 'tun', wo: 'uhr', gibt: 'deko', sagt: ['Ein Ei.'], tipp: 'x' }); const p = glaette(v); assert.deepEqual(await pruefeGanz(p), []); assert.equal(p.schritte.length, 3); assert.equal(p.schritte[2].oeffnet, true); assert.equal(p.sachen.length, 2); }
// Eine Sache, die zwei Schritte brauchen, verschwindet nicht nach dem ersten
{ const v = kopie(fleck.vorrat[0]); v.schritte[2].oeffnet = false; v.schritte.push({ art: 'benutzen', was: 'schluessel', wo: 'hindernis', nach: 3, oeffnet: true, sagt: ['Bastian: Auf.'], tipp: 'x' }); assert.deepEqual(await pruefeGanz(glaette(v)), []); }

// Auftrag, Zwischenstand und Ablauf
const a = auftrag('Ein Bahnhof für Möwen', ['Amt für Mittagspause']); assert.equal(a.length, 1); assert.match(a[0].content, /„Ein Bahnhof für Möwen“/); assert.match(a[0].content, /noch nicht|nicht noch einmal: Amt/); for (const k of Object.keys(fleck.bausteine.dinge)) assert(a[0].content.includes(k)); assert.match(auftrag('')[0].content, /überraschen/);
const gut = JSON.stringify(fleck.vorrat[1]); assert.deepEqual(namen(gut.slice(0, 600)), ['Bahnhof ohne Gleise', 'Frau Vorsteherin']);
let n = 0; const p1 = await entwirf('x', [], async () => { n++; return '```json\n' + gut + '\n```'; }); assert.equal(n, 1); assert.equal(p1.name, 'Bahnhof ohne Gleise');
{ let runden = [], nochmal = 0; const p = await entwirf('x', [], async (m) => { runden.push(m); return runden.length === 1 ? gut.replace('"koerper":"huhn"', '"koerper":"zug"') : gut; }, () => nochmal++); assert(p); assert.equal(nochmal, 1); assert.deepEqual(runden[1].map((m) => m.role), ['user', 'assistant', 'user']); assert.match(runden[1][2].content, /zug/); }
assert.equal(await entwirf('x', [], async () => 'Nein.'), null); await assert.rejects(entwirf('x', [], async () => { throw new Error('aus'); }));
for (let i = 0; i < 20; i++) assert.equal(ersatz(['Amt für Mittagspause', 'Bahnhof ohne Gleise']).name, 'Geburtstag eines Steins'); assert(ersatz(fleck.vorrat.map((v) => v.name)).ausVorrat);
assert.equal(baue(p1).dinge.wesen.name, 'Frau Vorsteherin');
console.log(`Umwege: ${fleck.vorrat.length} fertige gelöst, kaputte erkannt, Auftrag mit ${a[0].content.length} Zeichen`);
