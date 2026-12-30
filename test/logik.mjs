// Prüft die Rätseldaten ohne Grafik: durchsucht alle erreichbaren Spielstände und sucht Sackgassen.
import * as daten from '../src/daten/kapitel1.js';
import { Spiel } from '../src/logik.js';
import { vorrat } from '../src/daten/fleck.js';
import { glaette } from '../src/umweg.js';
import { spawn } from 'node:child_process';

let wahlListe = [], ende = false, texte = new Set();
const buehne = {
  sag: async (w, t) => { if (!daten.figuren[w]) throw new Error('Unbekannte Figur ' + w); texte.add(t); },
  waehle: async (o) => { if (!o.length) throw new Error('Gespräch ohne Antwort'); return naechste(o.length); },
  geaendert() {}, ort: async (n) => { if (!daten.orte[n]) throw new Error('Unbekannter Ort ' + n); }, szene: async () => {}, kamera: async () => {}, klang: async () => {}, ende: async () => { ende = true; },
  gag: async () => {}, pause: async () => {},
  // Eigene Ausreden: zurück oder tippen, danach jeder Ausgang, eine Nachfrage, ein Ausfall und ein Abbruch
  ki: () => mitKi, tippe: async () => (await naechste(2) ? 'Test' : null),
  antworte: (a) => { const l = { abgebrochen: false, async hoere(sag) { const arten = [...Object.keys(a.ausgaenge), 'nachfrage', null, 'abbruch'], g = arten[await naechste(arten.length)]; if (g === 'abbruch') l.abgebrochen = true; if (!g || g === 'abbruch') return null; await sag('Test'); return { ausgang: g, zeilen: ['Test'], name: 'Testfels', blick: 'Test' }; } }; return l; },
  // Weißer Fleck: statt der KI kommt einer der fertigen Umwege
  entwerfe: () => ({ warte: async () => plan }), waechst: async () => {},
  karte: async (m) => { if (m === 'ansehen' || m === 'heimat') return; if (spiel.blattFrei(m)) await spiel.blattFertig(m); else await spiel.blattGesperrt(m); }
};
const naechste = async (n) => { if (!wahlListe.length) throw new Mehr(n); return wahlListe.shift(); };
class Mehr { constructor(n) { this.n = n; } }
let plan = glaette(vorrat[0]); const mitKi = process.argv[2] !== 'ohneki';
const spiel = new Spiel(daten, buehne);
const key = (z) => JSON.stringify([z.merker, [...z.dinge].sort(), [...z.gefragt].sort(), z.wo, z.fertig]);

// Regeln, die nur reden, ändern keinen Spielstand: einmal ausführen genügt
const NUR_REDEN = ['sag', 'gag', 'klang', 'kamera', 'pause', 'szene'], geredet = new Set(), stumm = (r) => { if (!r) return true; if (!(r.reihum || [r.tue]).every((t) => t.every(([art]) => NUR_REDEN.includes(art)))) return false; if (geredet.has(r)) return true; geredet.add(r); return false; };
const regel = (f, a, b) => { if (f === 'aktion') { const d = spiel.ort.dinge[a]; return spiel.erste(b === 'ansehen' || b === 'nutzen' ? d[b] : (d.mit || {})[b]); } const k = a + '+' + b, l = spiel.ort.kombinationen[k] || Object.values(daten.orte).map((o) => o.kombinationen[k]).find(Boolean); return l && Array.isArray(l[0]) ? regeln.get(l) || regeln.set(l, { tue: l }).get(l) : spiel.erste(l); }, regeln = new Map();

async function folgen(z) {
  const aktionen = [];
  spiel.lade(z);
  for (const id of Object.keys(spiel.ort.dinge)) if (spiel.sichtbar(id)) for (const w of ['ansehen', 'nutzen', ...z.dinge]) aktionen.push(['aktion', id, w]);
  for (const a of z.dinge) for (const b of z.dinge) if (a < b) aktionen.push(['kombiniere', a, b]);
  const aus = [], wirksam = aktionen.filter(([f, a, b]) => !stumm(regel(f, a, b)));
  for (const [f, a, b] of wirksam) {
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
// Späße dürfen nie etwas verändern, sonst wären sie Rätsel
for (const o of Object.values(daten.orte)) for (const [id, d] of Object.entries(o.dinge)) for (const r of [...d.ansehen, ...d.nutzen, ...Object.values(d.mit || {}).flat()]) for (const f of r.reihum || []) { for (const [art] of f) if (!['sag', 'gag', 'klang', 'kamera'].includes(art)) { console.error(`Spaß ${id} verändert den Spielstand: ${art}`); fehler++; } f.filter(([art]) => art === 'sag').forEach(([, w, t]) => buehne.sag(w, t)); }
const nur = process.argv[2], strand = daten.orte.strand, dorf = daten.orte.dorf;
// ohne Angabe laufen alle Logbuch-Fälle gleichzeitig in eigenen Prozessen
if (nur === undefined) { const c = await Promise.all(['leer', 'lager', 'kreuz', 'ohneki', ...Object.keys(strand.verlaeufe)].map((n) => new Promise((ok) => spawn(process.execPath, [process.argv[1], n], { stdio: 'inherit' }).on('exit', ok)))); process.exit(c.some(Boolean) || fehler ? 1 : 0); }

// Alle erreichbaren Stände ab den Anfängen; fertig(z) sagt, wo die Suche ankommt. Liefert Zahl, Sackgassen und Ziele.
async function suche(anfaenge, fertig, logbuch, ohneFragen) { // ohneFragen: einmalige Fragen ohne Folgen zählen nicht als eigener Stand
  const alle = new Map(anfaenge.map((z) => [key(z), z])), vor = new Map(), offen = [...alle.values()], ziele = new Map();
  while (offen.length) {
    const z = offen.pop(), kz = key(z); if (fertig(z)) { ziele.set(kz, z); continue; }
    spiel.logbuch = JSON.parse(logbuch);
    for (const n of await folgen(z)) { if (ohneFragen) n.gefragt = []; const k = key(n); if (k === kz) continue; if (!vor.has(k)) vor.set(k, new Set()); vor.get(k).add(kz); if (!alle.has(k)) { alle.set(k, n); offen.push(n); } }
  }
  const gut = new Set(ziele.keys()), st = [...gut]; while (st.length) for (const p of vor.get(st.pop()) || []) if (!gut.has(p)) { gut.add(p); st.push(p); }
  return { zahl: alle.size, sack: alle.size - gut.size, ziele: [...ziele.values()], vor };
}
// In jedem Stand, der noch nicht fertig ist, gibt es eine passende Hilfe
const hilfeDa = (s) => { for (const [k] of s.vor) { const [merker, dinge, gefragt, wo, fertig] = JSON.parse(k); if (fertig || wo === 'fleck') continue; spiel.lade({ merker, dinge, gefragt, wo, fertig, hilfe: {} }); if (!spiel.hilfe(false).stufen.length) fehler++; } };
const abProbe = (ort, merker = {}, dinge = []) => { const p = daten.orte[ort].probe; spiel.neu(); spiel.lade({ ...spiel.sichere(), ...p, dinge: [...p.dinge, ...dinge], merker: { ...daten.anfangszustand, ...p.merker, ...merker } }); return spiel.sichere(); };
// Griets Lager mit Rückweg ins Dorf, in einem eigenen Prozess: jede Mischung nützlicher Dinge und jede Vorgeschichte, alle drei Antworten führen zum Kreuz
if (nur === 'lager') {
  const an = [...['', 'kohle', 'zwieback', 'brot', 'kohle+zwieback', 'kohle+brot', 'knoedel', 'knoedel+zwieback'].map((d) => abProbe('lager', { route: d.length % 2 ? 'umweg' : 'weg' }, d ? d.split('+') : [])), abProbe('lager', { see: 'tee', schildAb: false, getauscht: false, uebel: true, tuer: 'geheim' }), abProbe('lager', { see: 'tasse', schildAb: false, getauscht: false, kaff: true, tuer: 'geliefert', kopf: true }, ['kohle'])]; let zahl = 0;
  for (const z of an) { const s = await suche([z], (x) => x.wo === 'kreuz', '{"gesehen":[],"zuletzt":"","partien":0}', true), da = new Set(s.ziele.map((x) => x.merker.knick)); zahl += s.zahl; if (s.sack || da.size !== Object.keys(daten.orte.lager.verlaeufe).length || s.ziele.some((x) => !x.merker.knickFrei || !x.dinge.includes('seil') || !x.dinge.includes('karte'))) { console.error('FEHLER in Griets Lager', z.dinge, s.sack, [...da]); fehler++; } hilfeDa(s); }
  const p = await suche([abProbe('see')], (z) => z.wo === 'lager', '{"gesehen":[],"zuletzt":"","partien":0}', true); if (p.sack || !p.ziele.length) { console.error('FEHLER: Probe am Kaffeesee'); fehler++; }
  console.log(`Griets Lager mit Rückweg: ${an.length} Arten anzukommen, ${zahl} Spielstände, Lösungen: ${Object.keys(daten.orte.lager.verlaeufe).join(', ')}`); if (fehler) { console.error('FEHLER in den Rätseldaten'); process.exit(1); } process.exit(0);
}
// Das Kreuz: jede der 81 Antwortfolgen (dazu der Umweg) führt zum passenden Finale, mit und ohne Kohle und Brot aus den Orten davor
if (nur === 'kreuz') {
  const { bilanz, orte } = daten, L = '{"gesehen":[],"zuletzt":"","partien":0}', zahl = {}, viele = new Map();
  for (const antwort of ['denkmal', 'koffer', 'klecks', '']) for (const tuer of Object.keys(orte.dorf.verlaeufe)) for (const see of Object.keys(orte.see.verlaeufe)) for (const knick of Object.keys(orte.lager.verlaeufe)) {
    const m = { antwort, route: antwort ? 'weg' : 'umweg', tuer, see, knick }, b = bilanz(m); zahl[b.ausgang] = (zahl[b.ausgang] || 0) + 1; for (const d of [[], ['kohle'], ['brot', 'kohle', 'zwieback']]) { const z = abProbe('kreuz', { ...m, ...b }, d); if (d.length < 3 && (viele.has(b.ausgang + d))) continue; viele.set(b.ausgang + d + (d.length > 2 ? antwort + tuer + see + knick : ''), z); }
  }
  // Jede Vorgeschichte einmal mit allen Begrüßungen, die Suche selbst je Finale mit jeder Taschenfüllung
  let staende = 0; for (const [k, z] of viele) { spiel.lade(z); spiel.logbuch = JSON.parse(L); spiel.z.besucht = spiel.z.besucht.filter((x) => x !== 'kreuz'); wahlListe = []; await spiel.vorspann(); if (z.dinge.length > 4 && viele.has(z.merker.ausgang + '!')) continue; if (z.dinge.length > 4) viele.set(z.merker.ausgang + '!', z);
    if (k.endsWith('!')) continue; const s = await suche([spiel.sichere()], (x) => x.fertig, L, true); staende += s.zahl; if (s.sack || !s.ziele.length || s.ziele.some((x) => !x.merker.kreuzFrei)) { console.error('FEHLER am Kreuz', k, s.sack, s.ziele.length); fehler++; } hilfeDa(s); }
  for (const a of Object.keys(orte.kreuz.verlaeufe)) if (!zahl[a]) { console.error('Finale nie erreichbar', a); fehler++; }
  for (const [n, p] of Object.entries(orte.kreuz.proben)) for (const k of Object.keys(p.merker)) if (!(k in daten.anfangszustand)) { console.error('Probe', n, 'setzt unbekannten Merker', k); fehler++; }
  console.log(`Das Kreuz: ${staende} Spielstände, Vorgeschichten je Finale: ${JSON.stringify(zahl)}`); if (fehler) { console.error('FEHLER in den Rätseldaten'); process.exit(1); } process.exit(0);
}
const zuletzt = nur === 'leer' || nur === 'ohneki' ? '' : nur, lb = JSON.stringify({ gesehen: zuletzt ? [zuletzt] : [], zuletzt, partien: zuletzt ? 1 : 0 });
spiel.logbuch = JSON.parse(lb); spiel.neu(); const s1 = await suche([spiel.sichere()], (z) => z.wo !== 'strand', lb);
const enden = new Set(s1.ziele.map((z) => (z.merker.route === 'umweg' ? 'umweg' : z.merker.antwort)));
console.log(`Strand, Logbuch „${zuletzt || 'leer'}“${mitKi ? '' : ', ohne KI'}: ${s1.zahl} Spielstände, ${s1.sack} Sackgassen, Wege ins Dorf: ${[...enden].join(', ')}`);
if (mitKi && !s1.ziele.some((z) => z.eigen && z.merker.aushang)) { console.error('Eigene Ausrede führt nicht ins Dorf'); fehler++; }
if (s1.sack || enden.size !== Object.keys(strand.verlaeufe).length) fehler++;
if (s1.ziele.some((z) => !z.dinge.includes('karte'))) { console.error('Ohne Karte im Dorf angekommen'); fehler++; }
if (mitKi !== s1.ziele.some((z) => z.wo === 'fleck')) { console.error('Weißer Fleck: falsch erreichbar'); fehler++; }

// Dorf: nur Merker, die dort eine Rolle spielen, unterscheiden die Ankunft
if (nur === 'leer') {
  const kennt = new Set([...Object.keys(dorf.anfangszustand)]); JSON.stringify([dorf.start, dorf.dinge, dorf.hilfe, dorf.gespraeche, dorf.blaetter], (k, v) => { if ((k === 'wenn' || k === 'sichtbarWenn' || k === 'frei') && v) Object.keys(v).forEach((x) => kennt.add(x)); return v; });
  const kurz = (ziele, k0) => { const an = new Map(); for (const z of ziele) { const m = Object.fromEntries(Object.entries(z.merker).filter(([k]) => k0.has(k))), n = { ...z, merker: m, gefragt: [] }; spiel.lade(n); const v = spiel.sichere(); an.set(key(v), v); } return an; };
  // Weißer Fleck: jeder fertige Umweg führt von jeder Ankunft ins Dorf, mit und ohne gelöstes Rätsel
  const ausFleck = []; for (const v of vorrat) {
    plan = glaette(v); const an = [...kurz(s1.ziele.filter((z) => z.wo === 'fleck'), new Set([...kennt, ...Object.keys(daten.leererFleck.anfangszustand)])).values()].map((z) => ({ ...z, fleck: plan })), f = await suche(an, (z) => z.wo !== 'fleck', lb);
    console.log(`Weißer Fleck „${v.name}“: ${an.length} Arten anzukommen, ${f.zahl} Spielstände, ${f.sack} Sackgassen`); if (!an.length || f.sack || !f.ziele.some((z) => z.merker.fleckOffen) || !f.ziele.some((z) => !z.merker.fleckOffen) || f.ziele.some((z) => z.wo !== 'dorf' || z.dinge.some((x) => x.startsWith('f-')))) { console.error('FEHLER im Umweg'); fehler++; } ausFleck.push(...f.ziele);
  }
  const an = kurz([...s1.ziele.filter((z) => z.wo === 'dorf'), ...ausFleck].map((z) => ({ ...z, fleck: undefined })), kennt);
  const s2 = await suche([...an.values()], (z) => z.wo === 'see', lb), arten = new Set(s2.ziele.map((z) => z.merker.route + '/' + z.merker.tuer));
  console.log(`Dorf: ${an.size} Arten anzukommen, ${s2.zahl} Spielstände, ${s2.sack} Sackgassen, Ausgänge: ${[...arten].sort().join(', ')}`);
  if (s2.sack || arten.size !== 2 * Object.keys(dorf.verlaeufe).length) fehler++;
  hilfeDa(s2);

  // Kaffeesee mit Rückweg ins Dorf: von jeder Ankunft und mit jeder Mischung nützlicher Dinge führen alle drei Antworten zu Griet
  const wichtig = ['zwieback', 'brot', 'kohle'], amSee = new Map(); for (const z of s2.ziele) { const d = z.dinge.filter((x) => wichtig.includes(x)).sort().join('+'); for (const k of [d, z.merker.route + z.merker.tuer]) if (!amSee.has(k)) amSee.set(k, { ...z, gefragt: [], dinge: z.dinge.filter((x) => !/holz/.test(x)) }); }
  const s3 = await suche([...amSee.values()], (z) => z.wo === 'lager', lb, true), ende3 = new Set(s3.ziele.map((z) => z.merker.see));
  console.log(`Kaffeesee mit Rückweg: ${amSee.size} Arten anzukommen, ${s3.zahl} Spielstände, ${s3.sack} Sackgassen, Lösungen: ${[...ende3].sort().join(', ')}`);
  if (s3.sack || ende3.size !== Object.keys(daten.orte.see.verlaeufe).length || s3.ziele.some((z) => !z.merker.seeFrei || !z.dinge.includes('seil'))) { console.error('FEHLER am Kaffeesee'); fehler++; } hilfeDa(s3);
}
console.log(`${texte.size} verschiedene Sätze gesprochen`);
if (fehler) { console.error('FEHLER in den Rätseldaten'); process.exit(1); }
