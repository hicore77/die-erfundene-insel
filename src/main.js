// Insel Ungefähr: Oberfläche, Kamera, Laufen und Ablauf. Rätsel stehen in src/daten, Regeln in src/logik.js.
import * as THREE from 'three';
import * as daten from './daten/kapitel1.js';
import { Spiel } from './logik.js';
import { speicher } from './speicher.js';
import { aufnahmen } from './daten/stimmen.js';
import { schluessel } from './daten/sprechtext.js';
import { klang } from './ton.js';
import { ki as live } from './ki.js';
import { Leser } from './ausrede.js';
import { entwirf, namen } from './umweg.js';
import { lagen } from './daten/fleck.js';
import { sachbilder } from './sachbilder.js';
import { stimme } from './stimme.js';
import * as karte from './karte.js';
import { baueStrand } from './welt/strand.js';
import { baueDorf } from './welt/dorf.js';
import { baueSee } from './welt/see.js';
import { baueLager } from './welt/lager.js';
import { baueKreuz } from './welt/kreuz.js';
import { baueFleck } from './welt/fleck.js';
import { Bild } from './bild.js';
import { findeWeg, belegung } from './welt/wege.js';

let laedt = true; // solange ein Ort aufgebaut wird, stehen Bild und Kamera still
const bauten = { strand: baueStrand, dorf: baueDorf, see: baueSee, lager: baueLager, kreuz: baueKreuz, fleck: baueFleck };

const $ = (id) => document.getElementById(id), an = (e, x = true) => { e.hidden = !x; };
const VERSION = '0.12.0', frage = new URLSearchParams(location.search), test = frage.has('test');
const beruehrung = matchMedia('(pointer: coarse)').matches, klein = Math.min(screen.width, screen.height) < 600;
const option = { grafik: beruehrung && klein ? 'niedrig' : navigator.gpu ? 'hoch' : 'mittel', ton: true, stimmen: 'laut', ...(speicher.lies('optionen') || {}) };
if (['niedrig', 'mittel', 'hoch'].includes(frage.get('grafik'))) option.grafik = frage.get('grafik');

const el = (t, text, f) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (f) e.onclick = f; return e; };
let R, bildner, szene, kam, welt, spiel, bereit = false, beschaeftigt = false, gewaehlt = null, redner = null, ganzeZeit = 0;

// ---------- Uhr: alles Warten läuft über die Spielzeit ----------
const warten = [];
const warte = (s) => new Promise((ok) => warten.push({ s, ok }));
const lauf = (dauer, f) => new Promise((ok) => warten.push({ s: dauer, dauer, f, ok }));
function uhr(dt) { for (const w of [...warten]) { w.s -= dt; w.f?.(Math.min(1, 1 - Math.max(0, w.s) / w.dauer)); if (w.s <= 0) { warten.splice(warten.indexOf(w), 1); w.ok(); } } }

// ---------- Kamera ----------
const WELT_OBEN = new THREE.Vector3(0, 1, 0);
const kz = { ort: new THREE.Vector3(), blick: new THREE.Vector3(), w: 40 }, ki = { ort: new THREE.Vector3(), blick: new THREE.Vector3(), w: 40 };
let kameraName = 'total', schwenk = 0, schwenkZ = 0;
// Zoom: Die Kamera fährt auf einen Punkt der Welt zu, der dabei an seiner Stelle im Bild bleibt. 1 = Übersicht
const zoom = { z: 1, ziel: 1, punkt: new THREE.Vector3(0, 1, 0), neig: 0, neigZ: 0 }, ZOOM = [0.75, 3.2];
function zoomAuf(z, x, y) { // x, y: Bildpunkt, auf den gezoomt wird
  z = Math.max(welt.zoomMin ?? ZOOM[0], Math.min(ZOOM[1], z)); if (x != null && z > zoom.ziel) { const p = weltPunkt(x, y); if (zoom.ziel < 1.05) zoom.punkt.copy(p); else zoom.punkt.lerp(p, Math.min(1, (z - zoom.ziel) * 0.9)); }
  zoom.ziel = z; if (z <= 1) zoom.neigZ = 0;
}
function kameraZiel() {
  const [o, b, w] = welt.kameras[kameraName], a = innerWidth / innerHeight; kz.ort.set(...o); kz.blick.set(...b); kz.w = w;
  const eng = Math.max(0, 1.45 - a);
  if (kameraName === 'total') {
    const h = welt.figuren.bastian.obj.position, mx = welt.mitteX ?? 0.5, mit = Math.min(1, 0.1 + eng * 1.1);
    // Rundumblick: Je weiter sich der Blick nach hinten dreht, desto weniger folgt er Bastian, und die Kamera rückt nach vorn, damit hinter ihr Platz ist
    const vorn = Math.max(0, Math.cos(schwenk)), weg = Math.min(eng, 0.95) * 2.6, rund = (1 - Math.cos(schwenk)) / 2;
    kz.blick.x += (h.x - mx) * mit * 0.85 * vorn; kz.ort.x += (h.x - mx) * mit * 0.5 * vorn; kz.w = w + Math.min(eng, 0.95) * 13;
    const d = kz.blick.clone().sub(kz.ort).applyAxisAngle(WELT_OBEN, -schwenk); d.y += (welt.hinten ?? 1.15) * rund; kz.ort.y += eng * 0.7 * vorn; kz.blick.y += eng * 0.7 * vorn;
    kz.ort.x -= Math.sin(schwenk) * (1.6 + weg); kz.ort.z += weg * Math.cos(schwenk) - rund * 3.6; kz.blick.copy(kz.ort).add(d);
  } else { kz.w = w + Math.min(eng, 1) * 17; const d = kz.ort.clone().sub(kz.blick); kz.ort.copy(kz.blick).addScaledVector(d, 1 + Math.min(eng, 1) * 0.28); }
}
const zw = new THREE.Vector3(); let zoomt = 0; // solange gezoomt wird, folgt die Kamera sofort
function zoome(dt) { // rückt das Kameraziel heran, folgt Bastian beim Laufen und bleibt über dem Sand
  const k = Math.min(1, dt * 12), z = zoom, nur = kameraName === 'total'; z.z += (z.ziel - z.z) * k; z.neig += (z.neigZ - z.neig) * k; if (!nur) return; if (Math.abs(z.z - 1) < 0.002) { kz.blick.y += z.neig * kz.blick.distanceTo(kz.ort); return; }
  if (gang && z.ziel > 1.1) { const b = welt.figuren.bastian.obj.position; z.punkt.lerp(zw.set(b.x, b.y + 1.1, b.z), 1 - Math.exp(-dt * 1.8)); }
  const mitte = z.z < 1 ? kz.blick : z.punkt; zw.copy(mitte).sub(kz.ort).multiplyScalar((1 - 1 / z.z) * (z.z < 1 ? 0.3 + 0.7 * Math.max(0, Math.cos(schwenk)) : 1)); // nach hinten ist weniger Platz zum Herauszoomen
  if (gang || z.folgt) { z.folgt = z.ziel > 1.1; } kz.ort.add(zw); kz.blick.add(zw);
  if (z.folgt && z.z > 1) { const q = Math.min(1, z.z - 1); zw.copy(z.punkt).sub(kz.ort).setLength(kz.blick.distanceTo(kz.ort)).add(kz.ort); kz.blick.lerp(zw, q * 0.85); }
  kz.blick.y += z.neig * kz.blick.distanceTo(kz.ort); const boden = hoeheAn(kz.ort.x, kz.ort.z) + 0.75; if (kz.ort.y < boden) { kz.blick.y += (boden - kz.ort.y) * 0.4; kz.ort.y = boden; }
}
// Die Blickrichtung wird als Winkel nachgeführt: Beim Zurückdrehen um 180 Grad läuft der Blick sonst durch die Kamera hindurch
const winkel = (o, b) => { const x = b.x - o.x, y = b.y - o.y, z = b.z - o.z, w = Math.hypot(x, z); return { a: Math.atan2(x, -z), n: Math.atan2(y, w), l: Math.hypot(w, y) }; }, rundum = (d) => Math.atan2(Math.sin(d), Math.cos(d));
const kw = { a: 0, n: 0, l: 10 };
function kamera(dt, sofort) {
  if (!druck && !zwei) { schwenkZ += schwung * dt; schwung *= Math.exp(-dt * 3.2); if (Math.abs(schwung) < 0.02) schwung = 0; if (tasten) schwenkZ += tasten * dt * 1.7; }
  if (zurueck && Math.abs(schwenkZ - schwenk) < 0.01) { schwenk = schwenkZ = rundum(schwenkZ); zurueck = false; }
  const direkt = zoomt > ganzeZeit; schwenk += (schwenkZ - schwenk) * (sofort ? 1 : 1 - Math.exp(-dt * (direkt ? 22 : zurueck ? 4 : 9))); kameraZiel(); zoome(dt);
  const k = sofort ? 1 : 1 - Math.exp(-dt * (direkt || schwung || tasten ? 14 : 3.4)), z = winkel(kz.ort, kz.blick); ki.ort.lerp(kz.ort, k); kw.a = rundum(kw.a + rundum(z.a - kw.a) * k); kw.n += (z.n - kw.n) * k; kw.l += (z.l - kw.l) * k; ki.w += (kz.w - ki.w) * k;
  ki.blick.set(ki.ort.x + Math.sin(kw.a) * Math.cos(kw.n) * kw.l, ki.ort.y + Math.sin(kw.n) * kw.l, ki.ort.z - Math.cos(kw.a) * Math.cos(kw.n) * kw.l);
  kam.position.copy(ki.ort); kam.position.x += Math.sin(ganzeZeit * 0.23) * 0.05; kam.position.y += Math.sin(ganzeZeit * 0.31) * 0.03; kam.fov = ki.w; kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); kam.lookAt(ki.blick);
  welt.blickt?.(ki.ort.x + Math.sin(kw.a) * 12, ki.ort.z - Math.cos(kw.a) * 12); $('k-kompass').firstElementChild.style.transform = `rotate(${-kw.a}rad)`;
}
let schwung = 0, tasten = 0, zurueck = false; // Nachlauf beim Wischen, Pfeiltasten, Rückweg zur Ausgangsansicht
function ansichtZurueck() { schwung = 0; schwenkZ = Math.round(schwenkZ / (2 * Math.PI)) * 2 * Math.PI; zurueck = true; Object.assign(zoom, { ziel: 1, neigZ: 0, folgt: false }); }
const drehOhneWeg = () => { schwung = 0; zurueck = false; schwenkZ = rundum(schwenkZ); schwenk = rundum(schwenk); };

// ---------- Laufen ----------
let gang = null; const tritt = (...t) => { welt.spuren.tritt(...t); klang.spiel('schritt'); };
function gehe(x, z, blick) { return new Promise((ok) => { gang?.ok(false); gang = { x, z, blick, ok, t: 0 }; }); }
function drehe(o, x, z, dt, tempo = 9) { let d = Math.atan2(x - o.position.x, z - o.position.z) - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * tempo); return Math.abs(d); }
let hoeheAn;
function laufe(dt) {
  const B = welt.figuren.bastian, o = B.obj; if (!gang) { B.geht = Math.max(0, B.geht - dt * 6); return; }
  const g = gang; g.weg ||= findeWeg([o.position.x, o.position.z], [g.x, g.z], welt.hindernisse(), welt.erlaubt, welt.belegt);
  while (g.weg.length > 1 && Math.hypot(g.weg[0][0] - o.position.x, g.weg[0][1] - o.position.z) < 0.08) g.weg.shift();
  const [zx, zz] = g.weg[0], dx = zx - o.position.x, dz = zz - o.position.z, d = Math.hypot(dx, dz), ende = g.weg.length === 1;
  if (ende && d < 0.07) {
    B.geht = Math.max(0, B.geht - dt * 6); g.t += dt; const rest = g.blick ? drehe(o, g.blick.x, g.blick.z, dt, 11) : 0;
    o.position.y = hoeheAn(o.position.x, o.position.z); if (rest < 0.12 || g.t > 1) { gang = null; g.ok(true); } return;
  }
  B.tempo += (1.6 + 0.6 * Math.min(1, Math.max(0, (d - 2) / 3)) - B.tempo) * Math.min(1, dt * 3); // weite Wege etwas zügiger
  const v = Math.min(d, dt * B.tempo), x = o.position.x + dx / d * v, z = o.position.z + dz / d * v;
  drehe(o, zx, zz, dt); o.position.set(x, hoeheAn(x, z), z); B.geht = Math.min(1, B.geht + dt * 7);
}

// Steht Bastian außerhalb des Bildes, kommt er dicht neben dem Bildrand herein, statt erst quer über den Strand zu laufen
const pv = new THREE.Vector3(), imBlick = (x, z) => { pv.set(x, hoeheAn(x, z) + 1, z).project(kam); return pv.z < 1 && Math.abs(pv.x) < 1.12 && Math.abs(pv.y) < 1.5; };
function ausDemOff(x, z) {
  const o = welt.figuren.bastian.obj.position; if (kameraName !== 'total' || imBlick(o.x, o.z) || !imBlick(x, z) || Math.hypot(o.x - x, o.z - z) < 5) return; let best = null;
  for (let i = 0; i < 24; i++) for (const r of [2, 3, 4, 5, 6]) { const a = i / 24 * 6.283, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r, q = r + 0.3 * Math.hypot(px - o.x, pz - o.z); if (!welt.erlaubt(px, pz) || welt.belegt(px, pz) || welt.hindernisse().some(([hx, hz, hr]) => Math.hypot(px - hx, pz - hz) < hr) || imBlick(px, pz) || Math.hypot(px - ki.ort.x, pz - ki.ort.z) < 1.6 || (best && q >= best.q)) continue; best = { x: px, z: pz, q }; }
  if (best) { o.set(best.x, hoeheAn(best.x, best.z), best.z); welt.spuren.pause?.(); }
}

// ---------- Bühne: das, was die Logik auslöst ----------
let weiterF = null, gesprochen = 0, liveGesprochen = 0, meldeEnde = 0;
// Ein erfundenes Wesen spricht mit der Stimme seines Körpers
const liveTon = (wer, text) => (option.ton && option.stimmen !== 'aus' && (spiel.z.wo !== 'fleck' || daten.umweg.stimmen) ? stimme.hole(wer === 'wesen' ? spiel.z.fleck.wesen.koerper : wer, text) : null);
const buehne = {
  async sag(wer, text, frei) { // frei: Der Satz ist erst im Spiel entstanden, dafür gibt es höchstens eine Live-Stimme
    const f = daten.figuren[wer]; redner = wer; $('rede').querySelector('b').textContent = f.name; $('rede').querySelector('b').style.color = f.farbe; $('rede').querySelector('p').textContent = text; an($('rede')); hud();
    const k = schluessel(wer, text), dauer = option.ton && option.stimmen !== 'aus' && aufnahmen[k], ton = dauer ? k : frei ? liveTon(wer, text) : null, s = ton ? klang.sprich(ton, wer === 'wesen' ? lagen[spiel.z.fleck?.wesen.koerper] : 1) : null, lesen = 1.5 + text.length * 0.062;
    s?.los.then((x) => { gesprochen += x; if (frei) liveGesprochen += x; });
    const vonSelbst = async () => { if (s && await Promise.race([s.los, warte(dauer ? 1.5 : 4)])) await warte(s.dauer + 0.35); else { s?.stopp(); await warte(lesen); } }; // mit Stimme geht es nach dem letzten Wort weiter
    await Promise.race([new Promise((ok) => { weiterF = ok; }), vonSelbst()]); s?.stopp(); weiterF = null; redner = null; an($('rede'), false);
  },
  waehle(texte, frei) { return new Promise((ok) => { const w = $('wahl'); w.replaceChildren(...texte.map((t, i) => el('button', t, (e) => { e.stopPropagation(); an(w, false); ok(i); }))); w.children[frei]?.classList.add('frei'); an(w); hud(); }); },
  vorab(wer, text) { if (!aufnahmen[schluessel(wer, text)]) liveTon(wer, text); }, // die nächste Zeile schon holen, während die jetzige noch läuft
  // Eigene Ausreden: Eingabefeld, dann die Live-Antwort Zeile für Zeile
  ki: () => live.bereit,
  tippe(a) {
    return new Promise((ok) => {
      const f = $('eingabe'), t = $('ausrede'), [los, zurueck] = f.querySelectorAll('button'); f.querySelector('label').textContent = a.kopf; t.placeholder = a.platzhalter; t.maxLength = a.laenge; t.value = ''; los.textContent = a.knopf; zurueck.textContent = a.zurueck; $('eingabe-hinweis').textContent = a.hinweis + (stimme.bereit && a.stimmen !== false && option.ton && option.stimmen !== 'aus' ? ' ' + a.hinweisStimme : '');
      const zaehle = () => { $('uebrig').textContent = t.value.length > a.laenge * 0.6 ? `noch ${a.laenge - t.value.length}` : ''; const da = /\p{L}{2}/u.test(t.value); los.disabled = !da && !(a.leer && !t.value.trim()); if (a.leer) los.textContent = da ? a.knopf : a.knopfLeer; }, fertig = (x) => { t.blur(); an(f, false); if (beruehrung) { scrollTo(0, 0); groesse(); } ok(x); }; // die Bildschirmtastatur kann die Seite verschoben haben
      t.oninput = zaehle; f.onsubmit = (e) => { e.preventDefault(); if (!los.disabled) fertig(t.value.replace(/\s+/g, ' ').trim()); }; zurueck.onclick = () => fertig(null);
      f.onkeydown = (e) => { e.stopPropagation(); if (e.isComposing) return; if (e.key === 'Enter') { e.preventDefault(); f.requestSubmit(); } else if (e.key === 'Escape') fertig(null); };
      zaehle(); an(f); hud(); t.focus({ preventScroll: true });
    });
  },
  antworte(a, nachrichten) {
    const stopp = new AbortController(), zeilen = [], leser = new Leser(a, (t) => { zeilen.push([t, liveTon(a.wer, t)]); wecke(); }); let wecke = () => {}, zu = false;
    live.frage(nachrichten, { signal: stopp.signal, text: (t) => leser.lies(t) }).then((t) => leser.lies(t, true)).catch((e) => { if (!stopp.signal.aborted) console.warn('Live-Antwort:', e?.code || e?.message); }).finally(() => { zu = true; wecke(); });
    const lauf = { abgebrochen: false, async hoere(sag) {
      const w = $('warten'), p = w.querySelector('p'), k = w.querySelector('button'); let n = 0; k.textContent = a.abbrechen; k.onclick = () => { lauf.abgebrochen = zu = true; stopp.abort(); wecke(); };
      const takt = setInterval(() => { p.textContent = a.warten[++n % a.warten.length]; }, 4500); p.textContent = a.warten[0];
      // Der Text wartet kurz auf die Stimme, sonst wäre die Pointe schon gelesen, bevor man sie hört
      const stimmeDa = async (ton) => { an(w); hud(); await Promise.race([ton.catch(() => {}), warte(5), new Promise((ok) => { wecke = () => { if (lauf.abgebrochen) ok(); }; })]); wecke = () => {}; };
      try {
        for (;;) {
          if (lauf.abgebrochen) return null;
          if (zeilen.length) { const [t, ton] = zeilen[0]; if (ton) { await stimmeDa(ton); if (lauf.abgebrochen) return null; } zeilen.shift(); an(w, false); await sag(t); continue; }
          if (zu) break; an(w); hud(); await new Promise((ok) => { wecke = ok; });
        }
      } finally { clearInterval(takt); an(w, false); }
      return leser.ergebnis();
    } }; return lauf;
  },
  // Weißer Fleck: Die KI entwirft einen Bauplan, src/umweg.js prüft ihn. Beim Warten stehen die Namen da, die schon zu lesen sind
  entwerfe(text, frueher) {
    const a = daten.umweg, stopp = new AbortController(), lauf = { abgebrochen: false, grund: '' }; let not = null, da = [], extra = '', zeige = () => {}, ende;
    const schluss = new Promise((ok) => { ende = ok; }), frist = setTimeout(() => { lauf.grund = 'zu langsam'; stopp.abort(); ende(not); }, a.frist * 1000);
    entwirf(text, frueher, (n) => live.frage(n, { signal: stopp.signal, gruendlich: true, text: (t) => { da = namen(t); zeige(); } }), (p) => { not = p; extra = p ? a.feiner : a.nochmal; da = []; zeige(); }).then((p) => { if (!p) lauf.grund = 'das Rätsel ging nicht auf'; ende(p); }, (e) => { if (!stopp.signal.aborted) { lauf.grund = e?.code || e?.message || 'unbekannt'; console.warn('Umweg:', lauf.grund); } ende(null); }).finally(() => clearTimeout(frist));
    lauf.warte = async () => {
      const w = $('warten'), p = w.querySelector('p'), k = w.querySelector('button'); let n = 0; k.textContent = a.abbrechen; k.onclick = () => { lauf.abgebrochen = true; stopp.abort(); ende(not); };
      zeige = () => { p.textContent = da.length ? `${a.entsteht} ${da.slice(-3).join(', ')}` : extra || a.warten[n % a.warten.length]; }; const takt = setInterval(() => { n++; zeige(); }, 4500); zeige(); an(w); hud();
      try { return await schluss; } finally { clearInterval(takt); zeige = () => {}; an(w, false); }
    }; return lauf;
  },
  async waechst(p) { kameraName = 'total'; await warte(0.3); speicher.schreib('heikel', 1); try { await welt.waechst(p, lauf, (n) => klang.spiel(n)); welt.zeige(spiel.z.merker); } finally { speicher.weg('heikel'); } taschen(); sichere(); },
  melde(t) { const m = $('meldung'); m.textContent = t; an(m); clearTimeout(meldeEnde); meldeEnde = setTimeout(() => an(m, false), 6000); },
  pause: (s) => warte(s),
  geaendert() { taschen(); },
  async szene(n) { speicher.schreib('heikel', 1); try { await this.wechsel(n); await warte(0.3); } finally { speicher.weg('heikel'); } }, // bleibt das Bild hier hängen, nimmt der nächste Start den einfacheren Grafikweg
  async wechsel(n) { if (!welt.leise.includes(n)) klang.spiel('puff'); await welt.szeneSpiel(n, lauf, spiel.z.merker); if (!welt.bleibt?.includes(n)) welt.zeige({ ...spiel.z.merker, ...welt.folge[n] }); }, // folge: was nach der Bewegung gilt, auch wenn der Merker erst danach gesetzt wird
  async kamera(n) { kameraName = n && welt.kameras[n] ? n : 'total'; if (n) { drehOhneWeg(); schwenkZ = 0; zoom.neigZ = 0; } if (n) await warte(0.45); },
  async gag(n) { welt.gag?.(n); },
  async klang(n) { klang.spiel(n); if (n === 'glocke') { welt.laeute(); await warte(0.7); } },
  karte: (modus) => karteAuf(modus),
  // Ortswechsel: hinausgehen, Vorhang, neuen Ort aufbauen, dort hereinkommen
  async ort(name, route) {
    const ab = welt.abgang(route); if (ab.kamera) kameraName = ab.kamera; await gehe(...ab.nach); const v = $('vorhang'), o = daten.orte[name];
    v.firstElementChild.textContent = o.anreise[route] || ''; an(v); await warte(0.05); v.classList.add('zu'); await warte(0.6); speicher.schreib('heikel', 1);
    try { await ladeOrt(name); } finally { speicher.weg('heikel'); }
  },
  async angekommen(route) { stelleHin((welt.ankunft[route] || welt.ankunft.weg).von, Math.PI); welt.zeige(spiel.z.merker); taschen(); kamera(0, true); sichere(); const [x, z] = (welt.ankunft[route] || welt.ankunft.weg).nach; gehe(x, z); await vorhangAuf(); },
  async ende() { const ab = welt.abgang(); if (ab.nach) await gehe(...ab.nach); endeZeigen(); }
};

const stelleHin = ([x, z], dreh = 0) => { const B = welt.figuren.bastian.obj; B.position.set(x, hoeheAn(x, z), z); B.rotation.y = dreh; gang = null; };
async function vorhangAuf() { const v = $('vorhang'); v.classList.remove('zu'); await warte(0.6); an(v, false); }

async function tue(f) { // führt eine Handlung aus und speichert danach
  if (beschaeftigt || !bereit) return; beschaeftigt = true; schliesse(); hud();
  try { await f(); } catch (e) { console.error(e); fehler(e); }
  redner = null; an($('rede'), false); an($('wahl'), false); an($('eingabe'), false); an($('warten'), false); beschaeftigt = false; kameraName = 'total'; sichere(); hud();
}
const sichere = () => { if (!spiel.z.fertig) speicher.schreib('auto', { ...spiel.sichere(), ort: [welt.figuren.bastian.obj.position.x, welt.figuren.bastian.obj.position.z], spuren: welt.spuren.sichere(), zeit: Date.now() }); speicher.schreib('logbuch', spiel.logbuch); };
function fehler(e) { an($('laden')); $('laden').textContent = 'Hier ist etwas schiefgegangen: ' + e.message; }

async function handle(id, was) {
  await tue(async () => {
    const z = welt.ziele[id], ort = new THREE.Vector3(); z.netz.getWorldPosition(ort);
    if (!(z.weit && was === 'ansehen')) { ausDemOff(...z.steh); await gehe(...z.steh, ort); }
    const B = welt.figuren.bastian.obj.position, F = welt.figuren[id]; if (F && !F.fest) await Promise.race([lauf(0.5, () => drehe(F.obj, B.x, B.z, 0.03, 8)), warte(0.5)]);
    gewaehlt = null; tascheAuf = false; taschen(); await spiel.aktion(id, was);
  });
}

// ---------- Oberfläche ----------
const bilder = { // kleine Zeichnungen für den Tascheninhalt, 64 mal 64
  karte: '<path d="M10 15q9-5 17-1t17-1 12-1v33q-7-2-13 1t-16 0-17 2z" fill="#f1dfae" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><path d="M27 14v33M43 13v34" stroke="#b89a62" stroke-width="1.4"/><path d="M17 27q3-7 11-6t13 0 9 7-5 10-15 3-13-14z" fill="#c9d3a0" stroke="#3a2614" stroke-width="1.5"/><path d="M22 34q5-7 11-3t8-3" fill="none" stroke="#a8322a" stroke-width="2" stroke-dasharray="3.4 2.4" stroke-linecap="round"/><path d="M42 25l4 4m0-4l-4 4" stroke="#a8322a" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="33" cy="26" rx="3.4" ry="2.8" fill="#10111c"/><path d="M5 11q0-3 4-3h3v42q0 4-3 4t-4-4z" fill="#dcc58c" stroke="#3a2614" stroke-width="2"/><path d="M53 9h2q4 0 4 4v36q0 4-3 4t-3-3z" fill="#dcc58c" stroke="#3a2614" stroke-width="2"/>',
  zwieback: '<ellipse cx="33" cy="51" rx="23" ry="5" fill="#000" opacity=".16"/><path d="M8 27q0-9 9-9h30q9 0 9 9v12q0 9-9 9H17q-9 0-9-9z" fill="#a5662a" stroke="#4a2a10" stroke-width="2"/><path d="M8 24q0-9 9-9h30q9 0 9 9v9q0 9-9 9H17q-9 0-9-9z" fill="#e2ab5e" stroke="#4a2a10" stroke-width="2"/><path d="M13 23q0-4 5-4h26" stroke="#f7d79a" stroke-width="3" fill="none" stroke-linecap="round"/><g fill="#8a5220"><circle cx="19" cy="25" r="1.8"/><circle cx="28" cy="25" r="1.8"/><circle cx="37" cy="25" r="1.8"/><circle cx="46" cy="25" r="1.8"/><circle cx="19" cy="34" r="1.8"/><circle cx="28" cy="34" r="1.8"/><circle cx="37" cy="34" r="1.8"/><circle cx="46" cy="34" r="1.8"/></g><path d="M56 27l-6 2 3 4-5 3" stroke="#8a5220" stroke-width="1.6" fill="none"/>',
  kohle: '<ellipse cx="31" cy="54" rx="22" ry="4" fill="#000" opacity=".16"/><path d="M52 9q5 1 4 6L27 45l-7-7z" fill="#8a5a30" stroke="#2c190b" stroke-width="2" stroke-linejoin="round"/><path d="M42 20l6-6M37 30l9-9" stroke="#c58d57" stroke-width="2" stroke-linecap="round"/><path d="M31 27l8 8-14 14-14 5 5-14z" fill="#17120f" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M24 40l7-7M19 46l4-4" stroke="#6b6460" stroke-width="1.6" stroke-linecap="round"/><path d="M9 57q9-3 16 0t18-2" stroke="#17120f" stroke-width="2.6" fill="none" stroke-linecap="round"/>',
  treibholz: '<ellipse cx="32" cy="50" rx="25" ry="5" fill="#000" opacity=".16"/><path d="M7 40q-2-8 6-10l34-13q8-2 10 5t-6 10L18 46q-9 3-11-6z" fill="#b89a74" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><ellipse cx="13" cy="38" rx="5" ry="7.4" transform="rotate(-20 13 38)" fill="#e6cfa4" stroke="#3a2614" stroke-width="1.8"/><path d="M11 38q2-4 4 0-2 3-4 0M22 33l14-5M26 39l20-8M40 23l9-3" fill="none" stroke="#7a5c3a" stroke-width="1.8" stroke-linecap="round"/><path d="M33 23l3-9 6 6" fill="#b89a74" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/>',
  nassholz: '<path d="M8 55q9-4 24 0t25-1" fill="none" stroke="#4f8fc0" stroke-width="4" stroke-linecap="round"/><path d="M7 38q-2-8 6-10l34-13q8-2 10 5t-6 10L18 44q-9 3-11-6z" fill="#6e5439" stroke="#22150a" stroke-width="2" stroke-linejoin="round"/><ellipse cx="13" cy="36" rx="5" ry="7.4" transform="rotate(-20 13 36)" fill="#a68660" stroke="#22150a" stroke-width="1.8"/><path d="M22 30l14-5M40 21l9-3" fill="none" stroke="#c9dcec" stroke-width="2" stroke-linecap="round"/><path d="M33 21l3-9 6 6" fill="#6e5439" stroke="#22150a" stroke-width="2" stroke-linejoin="round"/><g fill="#7dbbe6" stroke="#1d4766" stroke-width="1.2"><path d="M24 44q4 6 0 8-4-2 0-8z"/><path d="M40 37q4 6 0 8-4-2 0-8z"/><path d="M51 31q3 5 0 7-3-2 0-7z"/></g>',
  seil: '<ellipse cx="32" cy="53" rx="24" ry="5" fill="#000" opacity=".16"/><g fill="none" stroke="#3a2614" stroke-width="11"><ellipse cx="32" cy="43" rx="19" ry="8"/><ellipse cx="32" cy="34" rx="18" ry="8"/><ellipse cx="32" cy="25" rx="17" ry="8"/></g><g fill="none" stroke="#d2a867" stroke-width="7"><ellipse cx="32" cy="43" rx="19" ry="8"/><ellipse cx="32" cy="34" rx="18" ry="8"/><ellipse cx="32" cy="25" rx="17" ry="8"/></g><path d="M16 48l5 4M25 50l4 4M35 50l4 3M45 47l4 3M17 38l4 4M27 41l4 3M38 40l4 3M17 29l4 4M27 32l4 3M38 31l4 3" stroke="#8a6230" stroke-width="1.8" stroke-linecap="round"/><path d="M47 22q9-3 8-13" fill="none" stroke="#3a2614" stroke-width="8" stroke-linecap="round"/><path d="M47 22q9-3 8-13" fill="none" stroke="#d2a867" stroke-width="5" stroke-linecap="round"/>',
  brot: '<ellipse cx="32" cy="52" rx="19" ry="5" fill="#000" opacity=".16"/><path d="M12 34q-1-13 9-18t21 0 11 18-9 17-20 1-12-18z" fill="#ead3a4" stroke="#4a2f16" stroke-width="2"/><path d="M19 25q5-7 13-6" stroke="#fff3d2" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M18 38q6-5 12 0t13-3M25 45q8 3 15-2M36 26q6 1 8 6" stroke="#b18e58" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M44 41q5 1 7-3-1 8-7 11z" fill="#4c4a50" opacity=".7"/>'
};
Object.assign(bilder, { // Kaffeesee
  oeffnung: '<ellipse cx="32" cy="57" rx="20" ry="4" fill="#000" opacity=".16"/><path d="M20 14L32 5l12 9" fill="none" stroke="#5b371b" stroke-width="2.4"/><rect x="5" y="14" width="54" height="36" rx="3" fill="#f3ead2" stroke="#3a2614" stroke-width="2.4"/><rect x="9" y="18" width="46" height="28" rx="1.5" fill="none" stroke="#a8372f" stroke-width="1.6"/><g fill="#2b1c10" font-family="serif" text-anchor="middle"><text x="32" y="30" font-size="8.6">Durchgehend</text><text x="32" y="41" font-size="10.5">geöffnet</text></g>',
  nachtruhe: '<ellipse cx="32" cy="57" rx="20" ry="4" fill="#000" opacity=".16"/><path d="M20 14L32 5l12 9" fill="none" stroke="#5b371b" stroke-width="2.4"/><rect x="5" y="14" width="54" height="36" rx="3" fill="#33406e" stroke="#151b34" stroke-width="2.4"/><path d="M46 19a7 7 0 1 0 6 10 6 6 0 0 1-6-10z" fill="#f6dc8a"/><g fill="#f6dc8a"><circle cx="13" cy="21" r="1.2"/><circle cx="24" cy="24" r="1"/><circle cx="33" cy="20" r="1.3"/></g><text x="32" y="42" font-size="10.5" font-family="serif" text-anchor="middle" fill="#f3ead2">Nachtruhe</text>',
  kamille: '<ellipse cx="32" cy="58" rx="15" ry="3.4" fill="#000" opacity=".16"/><path d="M32 57Q26 40 17 26M32 57q0-20 1-36M32 57q6-16 15-28M29 47q-8-1-12 3M35 46q7-3 13 0" fill="none" stroke="#4a7a38" stroke-width="2.6" stroke-linecap="round"/><g fill="#fffdf2" stroke="#8c8a78" stroke-width="1"><path d="M33 8c4 0 4 6 2 8 5-3 9 0 8 4s-5 3-8 2c3 3 3 8-1 8s-4-5-3-8c-3 3-8 2-8-2s4-6 8-4c-2-3-2-8 2-8z"/><path d="M15 14c4 0 4 5 2 7 4-2 8 0 7 4s-4 3-7 2c2 3 2 7-1 7s-4-4-3-7c-3 2-7 1-7-2s4-5 7-4c-1-3-1-7 2-7z"/><path d="M49 17c4 0 4 5 2 7 4-2 8 0 7 4s-4 3-7 2c2 3 2 7-1 7s-4-4-3-7c-3 2-7 1-7-2s4-5 7-4c-1-3-1-7 2-7z"/></g><g fill="#f0b72e" stroke="#a87412"><circle cx="33" cy="19" r="4"/><circle cx="15.500" cy="24.500" r="3.600"/><circle cx="49.500" cy="27.500" r="3.600"/></g><path d="M27 50q5 3 10 0" stroke="#a8372f" stroke-width="3.4" fill="none" stroke-linecap="round"/>',
  tuch: '<ellipse cx="32" cy="55" rx="23" ry="4.4" fill="#000" opacity=".16"/><path d="M9 16q11-5 23-1t23-1q-2 9 0 18t-1 19q-11 3-22 0t-22 1q3-9 1-18T9 16z" fill="#f2ebdb" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><path d="M10 22q11-5 23-1t22-1M11 27q11-4 22-1t22-1M11 45q11-3 21-1t22-1" stroke="#a8372f" stroke-width="2" fill="none"/><path d="M24 17q-2 16 0 34M42 17q2 16-1 34" stroke="#d3c7ac" stroke-width="1.600" fill="none"/><path d="M44 35h7M44 38.500h5" stroke="#2f6f8f" stroke-width="1.600"/>',
  teebeutel: '<ellipse cx="29" cy="56" rx="20" ry="4.600" fill="#000" opacity=".16"/><path d="M27 21q-18 9-19 23 0 12 21 12t20-12Q48 30 31 21z" fill="#f2ebdb" stroke="#3a2614" stroke-width="2.200" stroke-linejoin="round"/><path d="M29 21q-9-3-11-13 6 1 9 5 1-6 5-8 1 5 1 9 5-5 10-4-3 9-11 11z" fill="#f2ebdb" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><path d="M23 20.500h12" stroke="#a8372f" stroke-width="4" stroke-linecap="round"/><path d="M20 31q-6 7-6 15M37 30q6 7 6 15M29 27v24" stroke="#cdbf9f" stroke-width="1.800" fill="none"/><g fill="#f0b72e" opacity=".75"><circle cx="21" cy="44" r="2.600"/><circle cx="29" cy="48" r="2.600"/><circle cx="36" cy="43" r="2.600"/><circle cx="28" cy="39" r="2.200"/></g><path d="M35 20q12-2 14 7" fill="none" stroke="#8a6230" stroke-width="1.600"/><rect x="44" y="27" width="13" height="14" rx="1.500" fill="#7f9f4d" stroke="#3a2614" stroke-width="1.600"/><path d="M47 32h7M47 36h5" stroke="#f3ead2" stroke-width="1.400"/>',
  knoedel: '<ellipse cx="32" cy="51" rx="25" ry="6" fill="#f3efe6" stroke="#3a2614" stroke-width="2"/><ellipse cx="32" cy="49.500" rx="17" ry="3.200" fill="#cfc6b2"/><path d="M13 34q-1-14 10-18t21 2 8 19-11 13-19 0-9-16z" fill="#e6cf9c" stroke="#4a2f16" stroke-width="2"/><path d="M20 25q5-6 13-6" stroke="#fff3d2" stroke-width="4" fill="none" stroke-linecap="round"/><g fill="#6f8f3e"><circle cx="27" cy="33" r="1.700"/><circle cx="38" cy="28" r="1.700"/><circle cx="43" cy="37" r="1.700"/><circle cx="32" cy="42" r="1.700"/></g><path d="M20 38q4 5 9 5M36 34q4 0 6 3" stroke="#b18e58" stroke-width="1.800" fill="none" stroke-linecap="round"/>'
});
Object.assign(bilder, { // Griets Lager
  segeltuch: '<ellipse cx="32" cy="56" rx="23" ry="4.4" fill="#000" opacity=".16"/><path d="M8 18q12-7 25-3t23-2q3 10 0 19t0 17q-12 5-24 2T9 53q2-9 0-18T8 18z" fill="#f0e8d2" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><path d="M23 15q3 18 0 37M40 15q-2 18 1 36" fill="none" stroke="#c9bb98" stroke-width="1.8"/><g fill="none" stroke="#8a6230" stroke-width="2"><circle cx="13" cy="21" r="2"/><circle cx="51" cy="18" r="2"/></g><path d="M44 51l3-6 3 5 3-6 3 5" fill="#7b4c27" stroke="#3a2614" stroke-width="1.4" stroke-linejoin="round"/>',
  nasstuch: '<path d="M9 57q12-4 23 0t23-1" fill="none" stroke="#4f8fc0" stroke-width="4" stroke-linecap="round"/><path d="M8 15q12-6 25-3t23-2q3 9 0 17t0 15q-12 5-24 2T9 47q2-8 0-16T8 15z" fill="#c9cfc4" stroke="#2f3a3c" stroke-width="2" stroke-linejoin="round"/><path d="M20 14q5 16-1 32M32 13q-4 16 2 31M45 12q3 16-2 31" fill="none" stroke="#9aa8a4" stroke-width="2"/><g fill="#7dbbe6" stroke="#1d4766" stroke-width="1.2"><path d="M18 45q5 7 0 10-5-3 0-10z"/><path d="M33 44q5 7 0 10-5-3 0-10z"/><path d="M48 42q5 7 0 10-5-3 0-10z"/></g>',
  horizont: '<ellipse cx="32" cy="56" rx="23" ry="4.4" fill="#000" opacity=".16"/><path d="M8 16q12-5 25-2t23-2q2 10 0 19t0 18q-12 4-24 2T9 52q2-9 0-18T8 16z" fill="#f0e8d2" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><path d="M12 34q10-1.500 20-.500t21-.500" fill="none" stroke="#17120f" stroke-width="3.600" stroke-linecap="round"/><g fill="none" stroke="#8a6230" stroke-width="2"><circle cx="13" cy="20" r="2"/><circle cx="51" cy="17" r="2"/></g>',
  antrag: '<ellipse cx="33" cy="58" rx="19" ry="3.400" fill="#000" opacity=".16"/><path d="M13 6h29l10 10v40H13z" fill="#fbf4e0" stroke="#3a2614" stroke-width="2.200" stroke-linejoin="round"/><path d="M42 6v10h10" fill="#e4d5ae" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><text x="29" y="19" font-size="9.500" font-family="serif" text-anchor="middle" fill="#2b1c10">Antrag</text><path d="M18 26h28M18 32h28M18 38h17" stroke="#9c8a63" stroke-width="1.800"/><rect x="18" y="43" width="6" height="6" fill="none" stroke="#3a2614" stroke-width="1.600"/><path d="M19 46l2 2.500 4-6" fill="none" stroke="#a8372f" stroke-width="2"/><circle cx="42" cy="46" r="6.500" fill="none" stroke="#a8372f" stroke-width="1.800" stroke-dasharray="3 2"/>',
  eisen: '<ellipse cx="32" cy="54" rx="26" ry="4.600" fill="#000" opacity=".16"/><path d="M7 48q1-15 20-18h26q4 8 4 18z" fill="#4a5162" stroke="#14161c" stroke-width="2.200" stroke-linejoin="round"/><path d="M5 48h53v5H5z" fill="#6b7386" stroke="#14161c" stroke-width="2"/><path d="M14 42q4-7 14-8" fill="none" stroke="#9aa3b8" stroke-width="2.200" stroke-linecap="round"/><path d="M28 30V19M50 30V19" stroke="#14161c" stroke-width="4"/><path d="M23 17h32" stroke="#2c190b" stroke-width="10" stroke-linecap="round"/><path d="M23 17h32" stroke="#8a5a30" stroke-width="6.500" stroke-linecap="round"/>',
  heisseisen: '<ellipse cx="32" cy="54" rx="26" ry="4.600" fill="#000" opacity=".16"/><path d="M7 48q1-15 20-18h26q4 8 4 18z" fill="#7a3f34" stroke="#14161c" stroke-width="2.200" stroke-linejoin="round"/><path d="M5 48h53v5H5z" fill="#ff8a3a" stroke="#14161c" stroke-width="2"/><path d="M14 42q4-7 14-8" fill="none" stroke="#ffc58a" stroke-width="2.200" stroke-linecap="round"/><path d="M28 30V19M50 30V19" stroke="#14161c" stroke-width="4"/><path d="M23 17h32" stroke="#2c190b" stroke-width="10" stroke-linecap="round"/><path d="M23 17h32" stroke="#8a5a30" stroke-width="6.500" stroke-linecap="round"/><g fill="none" stroke="#c9d6e2" stroke-width="2.400" stroke-linecap="round"><path d="M9 28q-4-5 0-9t0-9"/><path d="M17 24q-4-5 0-9t0-9"/></g>'
});
const blattText = (z, f = 9) => `<path d="M13 7h38v50H13z" fill="#fbf4e0" stroke="#3a2614" stroke-width="2.2" stroke-linejoin="round"/><text x="32" y="22" font-size="${f}" font-family="serif" text-anchor="middle" fill="#2b1c10">${z}</text>`, schatten = '<ellipse cx="32" cy="57" rx="22" ry="4" fill="#000" opacity=".16"/>';
Object.assign(bilder, { // Das Kreuz
  block: schatten + '<path d="M14 15l34-4 4 40-34 5z" fill="#d9cba4" stroke="#3a2614" stroke-width="2" stroke-linejoin="round"/><path d="M12 12l35-3 3 40-35 4z" fill="#fbf4e0" stroke="#3a2614" stroke-width="2.200" stroke-linejoin="round"/><path d="M12 12l35-3 .6 7-35 3.400z" fill="#4a5a8c" stroke="#1d2542" stroke-width="2" stroke-linejoin="round"/><path d="M40 53l10-4-1-8z" fill="#e4d5ae" stroke="#3a2614" stroke-width="1.800" stroke-linejoin="round"/>',
  brett: schatten + '<path d="M20 15L32 5l12 10" fill="none" stroke="#5b371b" stroke-width="2.4"/><path d="M4 15l55-1 1 35-55 2z" fill="#d9b27a" stroke="#3a2614" stroke-width="2.400" stroke-linejoin="round"/><path d="M6 27l52-1M6 39l53-1" stroke="#a97f4c" stroke-width="1.600"/><g fill="#2b1c10" font-family="serif" text-anchor="middle"><text x="32" y="29" font-size="11">Schöne</text><text x="32" y="42" font-size="11">Aussicht</text></g>',
  schalter: schatten + '<path d="M20 15L32 5l12 10" fill="none" stroke="#5b371b" stroke-width="2.4"/><path d="M4 15l55-1 1 35-55 2z" fill="#c99d63" stroke="#3a2614" stroke-width="2.400" stroke-linejoin="round"/><g fill="#14100e" font-family="serif" font-style="italic" font-weight="bold" text-anchor="middle"><text x="32" y="30" font-size="11">Beschwerde-</text><text x="32" y="43" font-size="12">stelle</text></g>',
  nummern: schatten + '<g stroke="#3a2614" stroke-width="2" stroke-linejoin="round"><path d="M8 22l20-10 14 28-20 10z" fill="#e4d5ae"/><path d="M20 14l23-3 5 32-23 3z" fill="#f1e6c8"/><path d="M27 13l24 5-7 34-24-5z" fill="#fbf4e0"/></g><text x="35" y="42" font-size="24" font-family="serif" text-anchor="middle" fill="#14100e" transform="rotate(12 35 36)">Nr.</text>',
  urkunde: schatten + blattText('Urkunde') + '<path d="M17 11h30v42H17z" fill="none" stroke="#a8372f" stroke-width="1.400"/><path d="M21 29h22M21 35h22M21 41h11" stroke="#9c8a63" stroke-width="1.800"/><circle cx="40" cy="46" r="5.500" fill="#a8372f" stroke="#5e1a14" stroke-width="1.400"/><path d="M37 50l-2 8 5-3 4 3-1-8" fill="#a8372f" stroke="#5e1a14" stroke-width="1.200" stroke-linejoin="round"/>',
  seilende1: schatten + '<path d="M6 14q22-8 30 8t20 24" fill="none" stroke="#3a2614" stroke-width="11" stroke-linecap="round"/><path d="M6 14q22-8 30 8t20 24" fill="none" stroke="#d2a867" stroke-width="7.500" stroke-linecap="round"/><path d="M14 9l3 6M24 10l1 6M32 14l-3 5M38 23l-5 4M42 31l-5 4M49 38l-5 4" stroke="#8a6230" stroke-width="1.800" stroke-linecap="round"/><path d="M54 47l-3 9M57 47l1 9M60 45l3 7" stroke="#8a6230" stroke-width="2.200" stroke-linecap="round"/>',
  seilende2: schatten + '<path d="M58 14q-22-8-30 8T8 46" fill="none" stroke="#3a2614" stroke-width="11" stroke-linecap="round"/><path d="M58 14q-22-8-30 8T8 46" fill="none" stroke="#c0935a" stroke-width="7.500" stroke-linecap="round"/><path d="M50 9l-3 6M40 10l-1 6M32 14l3 5M26 23l5 4M22 31l5 4M15 38l5 4" stroke="#7a5426" stroke-width="1.800" stroke-linecap="round"/><path d="M10 47l3 9M7 47l-1 9M4 45l-3 7" stroke="#7a5426" stroke-width="2.200" stroke-linecap="round"/>',
  scheit: schatten + '<path d="M9 41L42 15q7-4 12 2t1 13L23 55q-8 3-13-3t-1-11z" fill="#7d5634" stroke="#2c190b" stroke-width="2.400" stroke-linejoin="round"/><ellipse cx="16" cy="47" rx="7.500" ry="9.500" transform="rotate(-38 16 47)" fill="#e6c893" stroke="#2c190b" stroke-width="2"/><ellipse cx="16" cy="47" rx="3.600" ry="5" transform="rotate(-38 16 47)" fill="none" stroke="#a97f4c" stroke-width="1.600"/><path d="M27 41l14-11M32 46l17-14M34 30l8-6" stroke="#4a2f18" stroke-width="2" stroke-linecap="round"/>'
});
const bildVon = (id) => bilder[id] || sachbilder[daten.gegenstaende[id]?.bild] || '';
const beutel = '<path d="M14 25Q17 5 32 5t18 20" fill="none" stroke="#5b371b" stroke-width="4"/><path d="M8 25h48l3 25q1 8-8 8H13q-9 0-8-8z" fill="#a86f3f" stroke="#2c190b" stroke-width="2.2" stroke-linejoin="round"/><path d="M7 22h50v13q0 11-12 11H19Q7 46 7 35z" fill="#c58d57" stroke="#2c190b" stroke-width="2.2" stroke-linejoin="round"/><path d="M12 26v9q0 6 8 6h24q8 0 8-6v-9" fill="none" stroke="#8a5a30" stroke-width="1.5" stroke-dasharray="3 2.4"/><rect x="28" y="34" width="8" height="18" rx="2" fill="#7b4c27" stroke="#2c190b" stroke-width="1.8"/><circle cx="32" cy="45" r="4" fill="none" stroke="#f0bd55" stroke-width="2.4"/>', bildchen = (k) => `<svg viewBox="0 0 64 64" aria-hidden="true">${k}</svg>`;
function hud() {
  const frei = bereit && !beschaeftigt && !offen(); an($('oben'), frei); an($('k-tasche'), frei); an($('k-kompass'), frei); an($('tasche'), frei && tascheAuf); if (!frei) { an($('schildchen'), false); $('marken').replaceChildren(); }
}
const offen = () => ['titel', 'menue', 'ende', 'kartenblick'].some((i) => !$(i).hidden);
let tascheAuf = false, zuvor = 0;
function taschen() { // Taschenknopf unten rechts und, wenn geöffnet, der Inhalt
  const dinge = spiel.z.dinge, k = $('k-tasche'), t = $('tasche'), g = gewaehlt; welt.aufraeumen((id) => spiel.sichtbar(id), spiel.z.merker, spiel.z.eigen);
  k.innerHTML = bildchen(beutel) + (dinge.length ? `<b>${dinge.length}</b>` : '') + (g ? `<i>${bildchen(bildVon(g))}</i>` : ''); k.setAttribute('aria-label', `Tasche ${tascheAuf ? 'schließen' : 'öffnen'}, ${dinge.length} Dinge`); k.classList.toggle('offen', tascheAuf);
  if (dinge.length > zuvor) { k.classList.remove('neu'); void k.offsetWidth; k.classList.add('neu'); } zuvor = dinge.length;
  const l = el('div'); l.className = 'dinge'; l.append(...dinge.map((id) => { const b = el('button', null, () => { schliesse(true); if (gewaehlt && gewaehlt !== id) { const a = gewaehlt; gewaehlt = null; tascheAuf = false; taschen(); tue(() => spiel.kombiniere(a, id)); return; } gewaehlt = gewaehlt === id ? null : id; taschen(); }); b.dataset.ding = id; b.innerHTML = bildchen(bildVon(id)); b.append(el('span', daten.gegenstaende[id].name)); b.classList.toggle('gewaehlt', g === id); return b; }));
  const w = el('div'); w.className = 'was'; if (g) { const a = el('button', 'Ansehen', () => { gewaehlt = null; tascheAuf = false; taschen(); tue(async () => { await buehne.sag('bastian', daten.gegenstaende[g].text); if (g === 'karte') await karteAuf('ansehen'); }); }); a.dataset.t = 'ding-ansehen'; w.append(el('span', `${daten.gegenstaende[g].name} benutzen mit …`), a); } else w.append(el('span', dinge.length ? 'Was willst du benutzen?' : 'Noch leer. Bis auf etwas Sand.'));
  t.replaceChildren(l, w); an(t, tascheAuf && !k.hidden);
}
$('k-tasche').onclick = () => { schliesse(true); tascheAuf = !tascheAuf; taschen(); };
function schliesse(taschenbleibt) { an($('blase'), false); an($('notiz'), false); an($('schildchen'), false); if (!taschenbleibt) $('marken').replaceChildren(); }
function blase(id, x, y) {
  const b = $('blase'), d = spiel.ort.dinge[id], r = el('div'); r.append(el('button', 'Ansehen', () => handle(id, 'ansehen')), el('button', d.tat, () => handle(id, 'nutzen'))); b.replaceChildren(el('b', spiel.name(id)), r); an(b);
  const br = b.offsetWidth / 2 + 8; b.style.left = Math.min(innerWidth - br, Math.max(br, x)) + 'px'; const h = b.offsetHeight; b.style.top = (y - 16 - h > 62 ? y - 16 : y + h + 22) + 'px';
}

const strahl = new THREE.Raycaster(), maus = new THREE.Vector2();
function treffer(x, y) {
  maus.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); strahl.setFromCamera(maus, kam);
  const n = Object.entries(welt.ziele).filter(([id]) => spiel.sichtbar(id)).map(([, z]) => z.netz), t = strahl.intersectObjects(n, false)[0]; return t?.object.userData.id;
}
function bodenPunkt(x, y) { maus.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); strahl.setFromCamera(maus, kam); return strahl.intersectObject(welt.boden, false)[0]?.point; }

// Punkt der Welt unter einem Bildpunkt; Himmel und ferne See zählen höchstens 16 m weit
function weltPunkt(x, y) { const id = treffer(x, y); const n = [welt.boden]; if (id && !welt.ziele[id].weit) n.push(welt.ziele[id].netz); const t = strahl.intersectObjects(n, false)[0]; return t && t.distance < 16 ? t.point : strahl.ray.at(16, new THREE.Vector3()); }

let druck = null, zwei = null; const finger = new Map();
const zoombar = () => !laedt && bereit && !beschaeftigt && !offen();
const spanne = () => { const [a, b] = [...finger.values()]; return { d: Math.max(20, Math.hypot(a.x - b.x, a.y - b.y)), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 }; };
addEventListener('pointerdown', (e) => { if (e.pointerType !== 'touch' || e.target !== $('bild')) return; finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (finger.size === 2 && zoombar()) { const s = spanne(); zwei = { ...s, z: zoom.ziel, sz: schwenkZ, nz: zoom.neigZ }; schliesse(); an($('tipp'), false); } if (finger.size > 1) druck = null; });
addEventListener('pointermove', (e) => { if (!finger.has(e.pointerId)) return; finger.set(e.pointerId, { x: e.clientX, y: e.clientY }); if (!zwei || finger.size !== 2 || !zoombar()) return; const s = spanne(); zoomt = ganzeZeit + 0.3; zoomAuf(zwei.z * s.d / zwei.d, zwei.x, zwei.y); schwenkeUm(s.x - zwei.x, s.y - zwei.y, zwei.sz, zwei.nz); });
for (const art of ['pointerup', 'pointercancel']) addEventListener(art, (e) => { finger.delete(e.pointerId); if (finger.size < 2 && zwei) { zwei = null; schwung = 0; } });
$('bild').addEventListener('wheel', (e) => { e.preventDefault(); if (!zoombar()) return; schliesse(); if (!e.ctrlKey && Math.abs(e.deltaX) > Math.abs(e.deltaY)) { schwenkeUm(-e.deltaX, 0, schwenkZ, zoom.neigZ); schwung = 0; return; } zoomt = ganzeZeit + 0.3; const w = e.deltaMode === 1 ? e.deltaY * 18 : e.deltaY; zoomAuf(zoom.ziel * Math.exp(-Math.max(-120, Math.min(120, w)) * (e.ctrlKey ? 0.011 : 0.0016)), e.clientX, e.clientY); }, { passive: false }); // ctrlKey: zwei Finger auf dem Touchpad
let geste = 1; addEventListener('gesturestart', (e) => { e.preventDefault(); geste = zoom.ziel; }); addEventListener('gesturechange', (e) => { e.preventDefault(); if (!finger.size && zoombar()) { zoomt = ganzeZeit + 0.3; zoomAuf(geste * e.scale, e.clientX, e.clientY); } }); // Touchpad in Safari
function schwenkeUm(dx, dy, s0, n0) { // eine Bildbreite Wischen dreht um gut 110 Grad, der Kreis ist offen
  const f = 1 / Math.sqrt(Math.max(1, zoom.ziel)), n = s0 - dx / Math.min(innerWidth, 900) * 2 * f; zurueck = false; zoomt = ganzeZeit + 0.12; const jetzt = performance.now(), dt = Math.max(4, jetzt - wischZeit) / 1000; wischZeit = jetzt; schwung += (Math.max(-3.5, Math.min(3.5, (n - schwenkZ) / dt)) - schwung) * Math.min(1, dt * 22); schwenkZ = n;
  zoom.neigZ = Math.max(-0.35, Math.min(0.35, n0 + dy / innerHeight * 0.9 * f));
}
let wischZeit = 0; const losgelassen = () => { if (performance.now() - wischZeit > 90) schwung = 0; };
$('bild').addEventListener('pointerdown', (e) => { klang.starte(); schwung = 0; druck = { x: e.clientX, y: e.clientY, s: schwenkZ, n: zoom.neigZ, zog: false }; });
addEventListener('pointermove', (e) => {
  if (druck && e.buttons) { const d = e.clientX - druck.x, h = e.clientY - druck.y; if (!druck.zog && Math.hypot(d, h) > 12) { druck.zog = true; druck.x = e.clientX; druck.y = e.clientY; return; } if (druck.zog && !beschaeftigt && bereit) { an($('tipp'), false); schliesse(); schwenkeUm(d, h, druck.s, druck.n); } return; }
  if (e.pointerType !== 'mouse' || !bereit || beschaeftigt || offen() || e.target !== $('bild')) { an($('schildchen'), false); return; }
  const id = treffer(e.clientX, e.clientY), s = $('schildchen'); $('bild').style.cursor = id ? 'pointer' : 'default'; an(s, !!id && $('blase').hidden); if (id) { s.textContent = gewaehlt ? `${daten.gegenstaende[gewaehlt].name} benutzen mit ${spiel.name(id)}` : spiel.name(id); s.style.left = e.clientX + 'px'; s.style.top = Math.max(40, e.clientY) + 'px'; }
});
$('bild').addEventListener('pointerup', (e) => {
  const d = druck; druck = null; losgelassen(); if (!d || d.zog || !bereit) return; if (beschaeftigt) { weiterF?.(); return; } if (offen()) return;
  const id = treffer(e.clientX, e.clientY), warOffen = !$('blase').hidden; schliesse();
  if (id && e.button === 2) return handle(id, 'ansehen');
  if (id && gewaehlt) return handle(id, gewaehlt);
  if (id) return blase(id, e.clientX, e.clientY);
  if (warOffen) return; if (gewaehlt || tascheAuf) { gewaehlt = null; tascheAuf = false; taschen(); return; }
  const p = bodenPunkt(e.clientX, e.clientY); if (p && welt.erlaubt(p.x, p.z)) { zoom.folgt = true; ausDemOff(p.x, p.z); gehe(p.x, p.z); }
});
addEventListener('pointercancel', () => { druck = null; });
// sonst löst dieselbe Berührung noch einen Klick auf der gerade geöffneten Blase aus
$('bild').addEventListener('touchend', (e) => e.preventDefault(), { passive: false });
$('bild').addEventListener('contextmenu', (e) => e.preventDefault());
$('rede').onclick = () => weiterF?.();
addEventListener('keydown', (e) => {
  if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
  if ((e.key === ' ' || e.key === 'Enter') && weiterF) { e.preventDefault(); weiterF(); } else if (e.key === ' ' && bereit && !beschaeftigt && !offen()) { e.preventDefault(); zeigen(); }
  else if (e.key === 'Escape') { if (!$('menue').hidden) menueZu(); else if (!$('kartenblick').hidden) $('k-karte-zu').click(); else { schliesse(); gewaehlt = null; tascheAuf = false; spiel && taschen(); } }
  else if ((e.key === 'i' || e.key === 't') && bereit && !beschaeftigt && !offen()) $('k-tasche').click();
  else if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && zoombar()) { schliesse(); zurueck = false; tasten = e.key === 'ArrowLeft' ? -1 : 1; }
  else if (e.key === 'Home' && zoombar()) ansichtZurueck();
  else if ((e.key === '+' || e.key === '-') && zoombar()) zoomAuf(zoom.ziel * (e.key === '+' ? 1.25 : 0.8), innerWidth / 2, innerHeight / 2);
  else if (/^[1-9]$/.test(e.key) && !$('wahl').hidden) $('wahl').children[e.key - 1]?.click();
});

addEventListener('keyup', (e) => { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') tasten = 0; }); addEventListener('blur', () => { tasten = 0; });
$('k-kompass').onclick = () => { schliesse(); ansichtZurueck(); };

const v3 = new THREE.Vector3();
function bildort(id) { welt.ziele[id].netz.getWorldPosition(v3); if (welt.ziele[id].marke) v3.set(...welt.ziele[id].marke); v3.project(kam); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, da: v3.z < 1 && Math.abs(v3.x) < 1 && Math.abs(v3.y) < 1 }; }
let zeigenBis = 0;
function zeigen() { schliesse(); zeigenBis = ganzeZeit + 4; }
function markenZeichnen() {
  const m = $('marken'), z = ganzeZeit < zeigenBis && bereit && !beschaeftigt && !offen(); if (!z) { if (m.firstChild) m.replaceChildren(); return; }
  const l = Object.keys(welt.ziele).filter((id) => spiel.sichtbar(id)).map((id) => [id, bildort(id)]).filter(([, p]) => p.da); m.replaceChildren(...l.map(([id, p]) => { const i = el('i', spiel.name(id)); i.style.left = Math.max(55, Math.min(innerWidth - 55, p.x)) + 'px'; i.style.top = Math.max(90, p.y) + 'px'; return i; }));
}
$('k-zeigen').onclick = zeigen;
$('k-hilfe').onclick = () => { const n = $('notiz'); if (!n.hidden) return an(n, false); schliesse(); notiz(false); };
const umwegHilfe = () => spiel.ort.hilfeUmweg && spiel.z.merker.pfadGesehen;
function notiz(mehr, liste) { const h = spiel.hilfe(mehr, liste), n = $('notiz'), o = el('ol'); o.append(...h.stufen.map((s) => el('li', s))); const r = el('div'); r.className = 'reihe'; if (h.mehr) r.append(el('button', 'Deutlicher, bitte', () => notiz(true, liste))); if (umwegHilfe()) r.append(el('button', liste ? 'Zurück zum Hauptweg' : 'Und der gestrichelte Pfad?', () => notiz(false, liste ? undefined : 'hilfeUmweg'))); r.append(el('button', 'Danke', () => an(n, false))); n.replaceChildren(el('h2', 'Randnotiz'), o, r); an(n); sichere(); }

// ---------- Karte ----------
let karteFertig = null, letzter = null, radiert = false;
async function karteAuf(modus) {
  const arbeit = modus !== 'ansehen' && modus !== 'heimat'; if (arbeit && !spiel.blattFrei(modus)) { await spiel.blattGesperrt(modus); return; }
  radiert = arbeit && modus; karte.vorbereiten(spiel.z.merker, modus); karte.male($('kartenbild')); dreheBlatt(0); $('kartenblick').classList.toggle('radieren', arbeit);
  $('kartentext').textContent = arbeit ? daten.blaetter[modus].text : modus === 'heimat' ? 'Die Tinte ist noch feucht.' : 'Wer die Karte ändert, ändert die Insel.'; an($('kartenblick')); hud();
  const geschafft = await new Promise((ok) => { karteFertig = ok; }); karteFertig = null; radiert = false; an($('kartenblick'), false); if (geschafft) await spiel.blattFertig(modus);
}
// Karte drehen: Der Finger fasst das Blatt an und führt es um die Mitte
let blattW = 0, griff = null; function dreheBlatt(w, weich) { blattW = w; const b = $('kartenbild'); b.style.transition = weich ? 'transform .45s' : 'none'; b.style.transform = w ? `rotate(${w}rad) scale(${1 - 0.3 * Math.abs(Math.sin(w))})` : ''; }
const griffW = (e) => { const q = document.querySelector('.kartenrahmen').getBoundingClientRect(); return Math.atan2(e.clientY - q.top - q.height / 2, e.clientX - q.left - q.width / 2); };
function drehZug(e) {
  const w = griffW(e); dreheBlatt(blattW + rundum(w - griff)); griff = w; const rest = Math.PI - Math.abs(rundum(blattW)); $('kartentext').textContent = Math.abs(blattW) < 0.3 ? daten.blaetter.drehen.text : rest > 0.9 ? 'Den Bewohnern wird leicht schwindelig.' : 'Fast kopfüber.';
  if (rest < 0.28) { radiert = false; griff = null; dreheBlatt(Math.sign(blattW) * Math.PI * Math.max(1, Math.round(Math.abs(blattW) / Math.PI)), true); klang.spiel('reiben'); $('kartentext').textContent = 'Kopfüber.'; const f = karteFertig; warte(0.9).then(() => f(true)); }
}
// Bügeln: Das Eisen folgt dem Finger, glatt wird es nur am Knick
function buegle(p) {
  const n = karte.buegle(letzter, p); karte.male($('kartenbild')); if (karte.amKnick(p)) klang.spiel('zischen');
  $('kartentext').textContent = !n ? 'Glatt.' : !karte.amKnick(p) ? 'Hier ist die Insel schon glatt. Soweit man das sagen kann.' : n > 8 ? 'Es dampft. Das gehört so. Hoffentlich.' : n > 3 ? 'Der Knick gibt nach.' : 'Fast glatt.'; letzter = p; if (!n) { radiert = false; const f = karteFertig; warte(0.9).then(() => f(true)); }
}
$('k-karte-zu').onclick = () => karteFertig?.(false);
const kp = (e) => { const r = $('kartenbild').getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1200, y: (e.clientY - r.top) / r.height * 840 }; };
$('kartenbild').addEventListener('pointerdown', (e) => { if (!radiert) return; if (radiert === 'drehen') { griff = griffW(e); try { e.target.setPointerCapture(e.pointerId); } catch { /* Testklick */ } return; } letzter = kp(e); try { e.target.setPointerCapture(e.pointerId); } catch { /* Testklick */ } if (radiert === 'buegeln') { buegle(letzter); return; } if (radiert === 'kaff') { const i = karte.amBuchstaben(letzter); if (i < 0) $('kartentext').textContent = 'Kaffee geht nicht aus Papier. Bleistift schon.'; else if (i > 3) $('kartentext').textContent = karte.wort[i] === 'S' ? 'Das S bleibt. Ohne S ist es kein See, sondern ein Geräusch.' : 'Das E bleibt. Großmutters Teesee hatte auch vier davon.'; return; } if (!(radiert === 'radieren' ? karte.amKlecks : karte.amPfad)(letzter)) $('kartentext').textContent = 'Da ist nichts falsch. Jedenfalls nichts, was ich zugeben würde.'; });
$('kartenbild').addEventListener('pointermove', (e) => {
  if (griff != null && radiert === 'drehen' && karteFertig) return drehZug(e); if (!letzter || !radiert || !karteFertig) return; const p = kp(e), nah = karte.amKlecks(p); if (Math.hypot(p.x - letzter.x, p.y - letzter.y) < 5) return;
  if (radiert === 'buegeln') { buegle(p); return; }
  if (radiert === 'kaff') { const i = karte.amBuchstaben(p); if (i >= 0 && i < 4) { const n = karte.reibeWort(letzter, p); karte.male($('kartenbild')); klang.spiel('reiben'); $('kartentext').textContent = n ? `Noch ${['', 'ein Buchstabe', 'zwei Buchstaben', 'drei Buchstaben', 'vier Buchstaben'][n]}.` : 'Jetzt steht da: Eesee.'; if (!n) { radiert = false; const f = karteFertig; warte(0.9).then(() => f(true)); } } letzter = p; return; }
  if (radiert !== 'radieren') { const striche = radiert !== 'zeichnen', w = striche ? ['Strich', 'Striche', 'ein'] : ['Lücke', 'Lücken', 'eine'], fertig = { tuer: 'Eine Tür!', tee: 'Teesee.' }[radiert] || 'Verbunden.'; if (karte.amPfad(p)) { const offen = karte.zeichne(letzter, p); karte.male($('kartenbild')); klang.spiel('reiben'); $('kartentext').textContent = offen ? `Noch ${['', w[2], 'zwei', 'drei', 'vier'][offen]} ${w[offen === 1 ? 0 : 1]}.` : fertig; if (!offen) { radiert = false; const f = karteFertig; warte(0.7).then(() => f(true)); } } letzter = p; return; }
  if (nah) { const rest = karte.reibe(letzter, p); karte.male($('kartenbild')); klang.spiel('reiben'); $('kartentext').textContent = rest > 0.7 ? 'Es wird heller.' : 'Fast weg.'; if (rest < 0.3) { karte.raeumeRest(); karte.male($('kartenbild')); radiert = false; $('kartentext').textContent = 'Weg.'; const f = karteFertig; warte(0.7).then(() => f(true)); } } letzter = p;
});
addEventListener('pointerup', () => { letzter = null; griff = null; });

// ---------- Menü, Titel, Ende ----------
const zeitText = (t) => new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
$('k-menue').onclick = () => menue();
function menueZu() { an($('menue'), false); hud(); }
function menue() {
  schliesse(); const p = $('menue').firstElementChild, zeile = (t, ...k) => { const z = el('div'); z.className = 'zeile'; const r = el('div'); r.className = 'reihe'; r.append(...k); z.append(el('span', t), r); return z; };
  const teile = [el('h2', 'Menü')];
  for (let i = 1; i <= 3; i++) { const s = speicher.lies('platz' + i), k = [el('button', 'Sichern', () => { speicher.schreib('platz' + i, { ...spiel.sichere(), ort: null, spuren: welt.spuren.sichere(), zeit: Date.now() }); menue(); })]; if (s) k.push(el('button', 'Laden', async () => { menueZu(); await beginne(s); })); teile.push(zeile(`Spielstand ${i}: ${s ? zeitText(s.zeit) : 'leer'}`, ...k)); }
  teile.push(zeile('Grafik', ...['niedrig', 'mittel', 'hoch'].map((g) => { const b = el('button', g, () => { option.grafik = g; option.einfach = false; speicher.schreib('optionen', option); sichere(); try { sessionStorage.setItem('insel-weiter', '1'); } catch { /* egal */ } location.reload(); }); b.classList.toggle('an', option.grafik === g); return b; })));
  teile.push(zeile('Ton', ...[true, false].map((t) => { const b = el('button', t ? 'an' : 'aus', () => { option.ton = t; klang.schalte(t); speicher.schreib('optionen', option); menue(); }); b.classList.toggle('an', option.ton === t); return b; })));
  teile.push(zeile('Stimmen', ...['laut', 'leise', 'aus'].map((t) => { const b = el('button', t, () => { option.stimmen = t; stimmen(); speicher.schreib('optionen', option); menue(); }); b.classList.toggle('an', option.stimmen === t); return b; })));
  const r = el('div'); r.className = 'reihe'; r.style.marginTop = '18px'; r.append(el('button', 'Weiterspielen', menueZu), el('button', 'Von vorn beginnen', () => { menueZu(); neu(); })); teile.push(r); p.replaceChildren(...teile); an($('menue')); hud();
}
$('menue').onclick = (e) => { if (e.target === $('menue')) menueZu(); };

async function beginne(stand) { // lädt einen Stand in die laufende Welt, notfalls mit Ortswechsel
  gang = null; spiel.lade(stand); if (welt.name !== spiel.z.wo || welt.passt?.(spiel.z.merker) === false) { const v = $('vorhang'); v.firstElementChild.textContent = ''; an(v); v.classList.add('zu'); await ladeOrt(spiel.z.wo); v.classList.remove('zu'); an(v, false); }
  stelleHin(stand.ort || welt.start, welt.name === 'strand' ? 0 : Math.PI); gewaehlt = null; tascheAuf = false; zuvor = spiel.z.dinge.length; kameraName = 'total'; schwenk = schwenkZ = schwung = 0; Object.assign(zoom, { ziel: 1, neigZ: 0, folgt: false }); welt.richteEin?.(spiel.z.fleck); welt.zeige(spiel.z.merker); if (stand.spuren && stand.ort) welt.spuren.lade(stand.spuren); else { welt.spuren.lade([]); welt.alteSpuren(); } taschen(); sichere(); hud();
}
async function neu() { spiel.neu(); spiel.z.spuren = undefined; await beginne(spiel.sichere()); await tue(() => spiel.vorspann()); if (beruehrung || innerWidth < innerHeight) { an($('tipp')); await warte(6); an($('tipp'), false); } }
const stimmen = () => { klang.stimmlaut(option.stimmen === 'leise' ? 0.45 : 1); if (option.stimmen !== 'aus' && option.ton) klang.vorrat(Object.keys(aufnahmen)); };
async function start(weiter) { klang.schalte(option.ton); klang.starte(); stimmen(); an($('titel'), false); if (weiter) { await beginne(weiter); if (spiel.empfang) tue(() => spiel.vorspann()); } else neu(); }
// Abkürzungen für Heikos Test. Läuft schon ein Spiel, fragt der Knopf einmal nach
function knopf(text, f) { const b = el('button', text, () => { if (speicher.lies('auto') && !b.dataset.sicher) { b.dataset.sicher = 1; b.textContent = 'Ersetzt den laufenden Stand. Trotzdem?'; return; } f(); }); b.className = 'leise'; $('titelknoepfe').append(b); }
// Abkürzung für Heikos Test: gleich am durchgezogenen Pfad beginnen. Erscheint nur, wenn die KI antworten kann, und die meldet sich manchmal erst nach dem Titelbild
function knopfUmweg(n = 0) {
  if (live.bereit) { const b = el('button', 'Weißen Fleck ausprobieren', async () => { if (speicher.lies('auto') && !b.dataset.sicher) { b.dataset.sicher = 1; b.textContent = 'Ersetzt den laufenden Stand. Trotzdem?'; return; } spiel.neu(); const z = spiel.sichere(); z.besucht = [daten.erster]; z.dinge = ['karte', 'kohle']; Object.assign(z.merker, daten.umweg.probe); await start({ ...z, ort: [0.6, 14.2] }); handle('pfad', 'nutzen'); }); b.className = 'leise'; $('titelknoepfe').append(b); }
  else if (n < 40) setTimeout(() => { if (!$('titel').hidden) knopfUmweg(n + 1); }, 500);
}
function endeZeigen() {
  const p = $('ende').firstElementChild, l = spiel.logbuch, jetzt = [l.zuletzt, spiel.z.merker.tuer, spiel.z.merker.see, spiel.z.merker.knick, spiel.z.merker.ausgang], teile = []; let n = 0; sichere(); speicher.weg('auto');
  for (const [kopf, liste, offen] of [['Vom Strand ins Dorf', daten.orte.strand.verlaeufe, (k) => (k === 'umweg' ? 'Ein Weg, den Bastian noch nicht gegangen ist' : 'Eine Antwort, die Bastian noch nicht gegeben hat')], ['Das Haus ohne Tür', daten.orte.dorf.verlaeufe, () => 'Eine Erklärung, die Hedda noch nicht gehört hat'], ['Der Kaffeesee', daten.orte.see.verlaeufe, () => 'Eine Antwort, bei der Hier noch wach liegt'], ['Die Schlucht', daten.orte.lager.verlaeufe, () => 'Eine Antwort, auf die Griet noch wartet'], ['Das Kreuz', daten.orte.kreuz.verlaeufe, (k) => ({ ausreden: 'Ein Finale für jemanden, der nie die Wahrheit sagt', gestaendnisse: 'Ein Finale für jemanden, der jedes Mal die Wahrheit sagt', gemischt: 'Ein Finale für jemanden, der sich nicht festlegt' })[k]]]) {
    const u = el('ul'); for (const [k, v] of Object.entries(liste)) { const li = el('li'); if (l.gesehen.includes(k)) { li.append(el('b', v.titel + (jetzt.includes(k) ? ' (diesmal)' : '') + ': ')); li.append(v.satz); } else { n++; li.textContent = offen(k); } u.append(li); } teile.push(el('h3', kopf), u);
  }
  if (spiel.z.eigen) { const u = el('ul'), li = el('li'); li.append(el('b', spiel.z.eigen.name + ': '), `Bastian behauptete: „${spiel.z.eigen.text}“ Enno hat es ausgehängt.`); u.append(li); teile.unshift(el('h3', 'Deine eigene Ausrede'), u); }
  if (spiel.z.fleck) { const f = spiel.z.fleck, u = el('ul'), li = el('li'), v = f.ausVorrat ? 'Diesmal ein fertiger Umweg.' : spiel.z.wunsch ? `Dein Eintrag auf der Karte: „${spiel.z.wunsch}“` : 'Frei erfunden, ohne dein Zutun.'; li.append(el('b', f.name + ': '), spiel.z.merker.fleckOffen ? f.satz : 'Bastian hat ihn wieder ausradiert, bevor er fertig war.', ' ', v); u.append(li); teile.unshift(el('h3', 'Der weiße Fleck'), u); }
  const r = el('div'); r.className = 'reihe'; r.append(el('button', 'Noch einmal spielen', () => { an($('ende'), false); neu(); }));
  p.replaceChildren(el('h2', 'Ende von Kapitel 1'), el('p', `Bastian und Griet segeln nach Kleckerhaven, mit einer Karte, auf der „Bastian, ${spiel.z.merker.ausgang === 'ausreden' ? 'frei erfunden' : 'vorläufig'}“ steht. Wer sie gezeichnet hat, klärt Kapitel 2.`), el('p', n ? `${n === 1 ? 'Eine Möglichkeit wartet' : `${['', '', 'Zwei', 'Drei', 'Vier', 'Fünf', 'Sechs', 'Sieben', 'Acht', 'Neun', 'Zehn', 'Elf', 'Zwölf', 'Dreizehn', 'Vierzehn', 'Fünfzehn', 'Sechzehn'][n]} Möglichkeiten warten`} noch, und jede verändert die Insel anders.` : 'Du hast alles gesehen, was man bisher behaupten kann. Enno hat es nachgemessen.'), ...teile, r); an($('ende')); hud();
}

// ---------- Schleife ----------
let bildMs = 16, pr = 1, knapp = 0;
function schritt(dt) { if (laedt) return;
  ganzeZeit += dt; uhr(dt); if (!welt) return; laufe(dt); const pegel = redner ? klang.pegel() : null; for (const [n, f] of Object.entries(welt.figuren)) { f.redet += ((redner === n ? 1 : 0) - f.redet) * Math.min(1, dt * 10); f.pegel = redner === n ? pegel : null; } welt.st.redet = redner === 'fels'; welt.st.pegel = pegel;
  welt.bewege(dt, kam); if (gang) { welt.figuren.bastian.obj.updateMatrixWorld(true); welt.figuren.bastian.schritte(tritt); } kamera(dt); if (test) { kam.updateMatrixWorld(); szene.updateMatrixWorld(); } markenZeichnen();
}
function groesse() { R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); bildner?.masse(); }
// Hat die Grafikkarte aufgegeben, geht es nach einem Tipp am letzten Speicherpunkt weiter
function neustart() { option.einfach = true; speicher.schreib('optionen', option); R.setAnimationLoop(null); an($('titel')); an($('titelknoepfe'), false); const l = $('laden'); an(l); l.replaceChildren(el('span', 'Die Grafik ist ausgestiegen. Dein Spielstand ist noch da. '), el('button', 'Weiterspielen', () => { try { sessionStorage.setItem('insel-weiter', '1'); } catch { /* egal */ } location.reload(); })); }
let alt = 0, stufe = 0;
// Vor dem Vorhang ausprobieren, was die Grafikkarte schafft, und die Auflösung danach wählen. Reicht das nicht, fallen Verdeckung und Lichtstrahlen weg.
async function einmessen() {
  const ziel = 13; for (let i = 0; i < 3; i++) { const ms = await bildner.messe(); if (ms == null) return; if (ms <= ziel || pr <= 0.8) return; const neu = Math.max(0.8, pr * Math.max(0.6, Math.sqrt(ziel / ms))); if (neu < 1 && stufe > 1) { stufe = 1; bildner.baue(szene, stufe); await bildner.uebersetze(); pr = 1.25; } else pr = neu; groesse(); bildner.male(); }
}
// Baut einen Ort auf und räumt den alten weg, damit immer nur einer im Speicher liegt
async function ladeOrt(name) {
  laedt = true; const vorher = szene, neu = new THREE.Scene(); neu.background = new THREE.Color(0x0b1230); if (vorher) welt = null; szene = neu;
  if (vorher) { vorher.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { for (const w of Object.values(m)) if (w?.isTexture) w.dispose(); m.dispose(); } if (o.isInstancedMesh) o.dispose(); if (o.isLight) o.dispose?.(); }); vorher.environment?.dispose(); vorher.clear(); }
  const w = await bauten[name](neu, option.grafik, spiel.z.merker); w.name = name; hoeheAn = w.hoehe; w.belegt = belegung(neu, w.hoehe, [w.boden, ...(w.beweglich || []), ...Object.values(w.figuren).map((f) => f.obj)]); welt = w; kameraName = 'total'; schwenk = schwenkZ = schwung = 0; Object.assign(zoom, { z: 1, ziel: 1, neig: 0, neigZ: 0, folgt: false }); stelleHin(w.start); bildner.baue(neu, stufe); kamera(0, true);
  // Auch das übersetzen, was erst später auftaucht, sonst stockt das Bild mitten im Spiel
  w.allesZeigen(true); await bildner.uebersetze().catch((e) => console.warn('Übersetzen', e)); bildner.male(); w.allesZeigen(false); bildner.male(); if (!test) await einmessen(); alt = performance.now(); bildMs = 16; laedt = false;
}
function bild(t) {
  if (laedt) return;
  const roh = (t - alt) / 1000; alt = t; const dt = Math.min(0.05, Math.max(0, roh)); schritt(dt); bildner.male();
  if (roh > 0 && roh < 0.5) { bildMs += (roh * 1000 - bildMs) * 0.03; knapp = bildMs > 34 ? knapp + roh : 0; if (knapp > 3 && pr > 0.75) { pr = Math.max(0.75, pr * 0.82); knapp = 0; bildMs = 16; groesse(); } } // zu langsam: Auflösung senken
}

async function los() {
  await document.fonts?.load('italic 20px "IM Fell"').catch(() => {}); await document.fonts?.load('20px "IM Fell"').catch(() => {});
  if (speicher.lies('heikel')) { option.einfach = true; speicher.weg('heikel'); speicher.schreib('optionen', option); }
  const einfach = frage.has('webgl') || !!option.einfach; if (option.einfach) document.querySelector('.fuss').textContent += ', einfacher Grafikweg nach einem Aussetzer';
  R = new THREE.WebGPURenderer({ canvas: $('bild'), antialias: false, forceWebGL: einfach }); await R.init();
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.22; R.shadowMap.enabled = option.grafik !== 'niedrig'; R.shadowMap.type = THREE.PCFShadowMap;
  kam = new THREE.PerspectiveCamera(40, 1, 0.1, 400); pr = test ? 1 : Math.min(devicePixelRatio || 1, { niedrig: 1.25, mittel: 1.5, hoch: 1.75 }[option.grafik]); stufe = { niedrig: 0, mittel: 1, hoch: 2 }[option.grafik]; bildner = new Bild(R, kam); groesse(); addEventListener('resize', () => { if (beruehrung && !$('eingabe').hidden) return; groesse(); if (!laedt) kamera(0, true); });
  spiel = new Spiel(daten, buehne, speicher.lies('logbuch')); klang.schalte(option.ton); await ladeOrt(speicher.lies('auto')?.wo || daten.erster); bereit = true;
  document.querySelector('.fuss').textContent = `Testversion ${VERSION}, Grafik über ${R.backend.isWebGPUBackend ? 'WebGPU' : 'WebGL'}`;
  const verloren = R.onDeviceLost; R.onDeviceLost = (i) => { verloren.call(R, i); if (i.reason !== 'destroyed') neustart(); };
  let auto = speicher.lies('auto'); if (auto?.fertig) auto = null; let direkt = false; try { direkt = sessionStorage.getItem('insel-weiter'); sessionStorage.removeItem('insel-weiter'); } catch { /* egal */ }
  const k = $('titelknoepfe'); if (auto) k.append(el('button', 'Weiterspielen', () => start(auto))); k.append(el('button', 'Neues Spiel', () => start(null))); const abkuerzung = (s) => { spiel.neu(); const z = spiel.sichere(); return start({ ...z, ...s, merker: { ...z.merker, ...s.merker }, ort: null }); }; for (const [text, o] of [['Kaffeesee ausprobieren', 'see'], ['Griets Lager ausprobieren', 'lager']]) knopf(text, () => abkuerzung(daten.orte[o].probe));
  knopf('Das Finale ausprobieren', () => k.replaceChildren(...Object.entries(daten.orte.kreuz.proben).map(([n, s]) => el('button', 'Finale: ' + n, () => abkuerzung(s))), Object.assign(el('button', 'Zurück', () => location.reload()), { className: 'leise' }))); knopfUmweg(); an($('laden'), false); an(k); if (direkt && auto) start(auto);
  if (!test) R.setAnimationLoop(bild);
  window.__spiel = { VERSION, R, get bildner() { return bildner; }, get stimmen() { return gesprochen; }, get liveStimmen() { return liveGesprochen; }, get pegel() { return klang.pegel(); }, schritt, male: () => bildner.male(), ort: bildort, treffer, get zustand() { return spiel.z; }, get logbuch() { return spiel.logbuch; }, get beschaeftigt() { return beschaeftigt; }, info: () => ({ webgpu: !!R.backend.isWebGPUBackend, dreiecke: R.info.render.triangles, aufrufe: R.info.render.drawCalls, baum: welt.dreieckeBaum, ms: bildMs, pr, stufe }), bastian: () => welt.figuren.bastian.obj.position.toArray(), klecks: karte.klecksOrt, buchstabe: karte.buchstabenOrt, pfadPunkte: karte.pfadPunkte, knickPunkte: karte.knickPunkte, get laedt() { return laedt; }, get blick() { return kw.a; }, get gedreht() { return schwenkZ; }, dreh: (w) => { zurueck = false; schwenkZ = w; }, kam, get welt() { return welt; }, zoom };
}
los().catch((e) => { console.error(e); fehler(e); });
