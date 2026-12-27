// Prüft eigene Ausreden ohne Browser: den Auftrag an die KI und das Lesen guter, schlampiger und kaputter Antworten.
import assert from 'node:assert/strict';
import { auftrag, Leser, putze } from '../src/ausrede.js';
import * as daten from '../src/daten/kapitel1.js';
import { schluessel } from '../src/daten/sprechtext.js';
import { aufnahmen } from '../src/daten/stimmen.js';

for (const [id, a] of Object.entries(daten.ausreden)) {
  for (const [k, g] of Object.entries(a.ausgaenge)) assert(daten.gespraeche[a.gespraech].wahl.some((w) => w.tue?.some(([art, x]) => art === 'merke' && x === g.antwort)), `${id}: Ausgang ${k} führt nirgendwohin`);
  assert(aufnahmen[schluessel(a.wer, a.stoerung)], 'Der Ersatzsatz hat keine Aufnahme');
}
const a = daten.ausreden.fels, lies = (t, stueck = 7) => { const z = [], l = new Leser(a, (x) => z.push(x)); for (let i = stueck; i < t.length; i += stueck) l.lies(t.slice(0, i)); l.lies(t, true); assert.deepEqual(z, l.zeilen); return l.ergebnis(); };

// Auftrag: beginnt und endet mit dem Spieler, Nachfragen nur begrenzt
const eins = auftrag(a, [['Ein Wal']]); assert.equal(eins.length, 1); assert(eins[0].content.includes('„Ein Wal“') && eins[0].content.includes('nachfrage'));
const drei = auftrag(a, [['asdf', 'Wie bitte?'], ['hm', 'Genauer.'], ['Ein Wal']], ['Ein Ei']); assert.deepEqual(drei.map((n) => n.role), ['user', 'assistant', 'user', 'assistant', 'user']); assert(!drei[0].content.includes('oder nachfrage') && drei[0].content.includes('„Ein Ei“'));

// Gute Antwort, in kleinen Stücken
const gut = 'AUSGANG: denkmal\nENNO: Ein versteinerter Wal. Laut Vorschrift gehören Wale ins Wasser.\nENNO: Sieben Schritte daneben. Das ist ein Fall für den Denkmalschutz.\nTITEL: Versteinerter Wal\nBLICK: Er sieht mir ähnlich. Vor allem um die Hüfte.';
for (const n of [1, 5, 40, 999]) assert.deepEqual(lies(gut, n), { ausgang: 'denkmal', zeilen: ['Ein versteinerter Wal. Laut Vorschrift gehören Wale ins Wasser.', 'Sieben Schritte daneben. Das ist ein Fall für den Denkmalschutz.'], name: 'Versteinerter Wal', blick: 'Er sieht mir ähnlich. Vor allem um die Hüfte.' });
// Schlampig: Fettdruck, Anführungszeichen, Vorrede, vier Zeilen, kein Titel
const wild = lies('Gern!\n**AUSGANG:** Koffer.\n**ENNO:** „Abreise ohne Abmeldung.“\nENNO: Zwei 😀 – drei.\nENNO: Drei.\nENNO: Vier.'); assert.equal(wild.ausgang, 'koffer'); assert.deepEqual(wild.zeilen, ['Abreise ohne Abmeldung.', 'Zwei, drei.', 'Drei.']); assert.equal(wild.name, a.ersatz.name);
// Unbrauchbar: lieber gar nichts als ein kaputter Spielstand
for (const t of ['', 'Das kann ich leider nicht schreiben.', 'AUSGANG: explosion\nENNO: Bumm.', 'AUSGANG: denkmal', 'AUSGANG: constructor\nENNO: Hm.', 'ENNO: Ohne Ausgang.']) assert.equal(lies(t), null, t);
assert.equal(lies('AUSGANG: nachfrage\nENNO: Das ist keine Erklärung.').ausgang, 'nachfrage');
assert(putze('Wort '.repeat(80), 100).length <= 102); assert.equal(putze('Das ist „gut“ und „schön“', 99), 'Das ist „gut“ und „schön“'); assert.equal(putze('„A“ und „B“', 99), '„A“ und „B“');
console.log('Eigene Ausreden: Auftrag und Antworten geprüft');
