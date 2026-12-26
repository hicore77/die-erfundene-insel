// Insel Ungefähr: Oberfläche, Kamera, Laufen und Ablauf. Rätsel stehen in src/daten, Regeln in src/logik.js.
import * as THREE from 'three';
import * as daten from './daten/strand.js';
import { Spiel } from './logik.js';
import { speicher } from './speicher.js';
import { klang } from './ton.js';
import * as karte from './karte.js';
import { baueStrand } from './welt/strand.js';

const $ = (id) => document.getElementById(id), an = (e, x = true) => { e.hidden = !x; };
const VERSION = '0.2.0', frage = new URLSearchParams(location.search), test = frage.has('test');
const beruehrung = matchMedia('(pointer: coarse)').matches, klein = Math.min(screen.width, screen.height) < 600;
const option = { grafik: beruehrung && klein ? 'niedrig' : 'mittel', ton: true, ...(speicher.lies('optionen') || {}) };
if (['niedrig', 'mittel', 'hoch'].includes(frage.get('grafik'))) option.grafik = frage.get('grafik');

const el = (t, text, f) => { const e = document.createElement(t); if (text != null) e.textContent = text; if (f) e.onclick = f; return e; };
let R, szene, kam, welt, spiel, bereit = false, beschaeftigt = false, gewaehlt = null, redner = null, ganzeZeit = 0;

// ---------- Uhr: alles Warten läuft über die Spielzeit ----------
const warten = [];
const warte = (s) => new Promise((ok) => warten.push({ s, ok }));
const lauf = (dauer, f) => new Promise((ok) => warten.push({ s: dauer, dauer, f, ok }));
function uhr(dt) { for (const w of [...warten]) { w.s -= dt; w.f?.(Math.min(1, 1 - Math.max(0, w.s) / w.dauer)); if (w.s <= 0) { warten.splice(warten.indexOf(w), 1); w.ok(); } } }

// ---------- Kamera ----------
const kz = { ort: new THREE.Vector3(), blick: new THREE.Vector3(), w: 40 }, ki = { ort: new THREE.Vector3(), blick: new THREE.Vector3(), w: 40 };
let kameraName = 'total', schwenk = 0, schwenkZ = 0;
function kameraZiel() {
  const [o, b, w] = welt.kameras[kameraName], a = innerWidth / innerHeight; kz.ort.set(...o); kz.blick.set(...b); kz.w = w;
  const eng = Math.max(0, 1.45 - a);
  if (kameraName === 'total') {
    const h = welt.figuren.bastian.obj.position, mit = Math.min(1, 0.1 + eng * 1.1);
    kz.blick.x += (h.x - 0.5) * mit * 0.85; kz.ort.x += (h.x - 0.5) * mit * 0.5; kz.ort.z += Math.min(eng, 0.95) * 2.6; kz.ort.y += eng * 0.7; kz.w = w + Math.min(eng, 0.95) * 13;
    const d = kz.blick.clone().sub(kz.ort).applyAxisAngle(new THREE.Vector3(0, 1, 0), -schwenk); kz.blick.copy(kz.ort).add(d);
  } else { kz.w = w + Math.min(eng, 1) * 17; const d = kz.ort.clone().sub(kz.blick); kz.ort.copy(kz.blick).addScaledVector(d, 1 + Math.min(eng, 1) * 0.28); }
}
function kamera(dt, sofort) {
  schwenk += (schwenkZ - schwenk) * Math.min(1, dt * 8); kameraZiel();
  const k = sofort ? 1 : 1 - Math.exp(-dt * 3.4); ki.ort.lerp(kz.ort, k); ki.blick.lerp(kz.blick, k); ki.w += (kz.w - ki.w) * k;
  kam.position.copy(ki.ort); kam.position.x += Math.sin(ganzeZeit * 0.23) * 0.05; kam.position.y += Math.sin(ganzeZeit * 0.31) * 0.03; kam.fov = ki.w; kam.aspect = innerWidth / innerHeight; kam.updateProjectionMatrix(); kam.lookAt(ki.blick);
}

// ---------- Laufen ----------
let gang = null, schrittT = 0;
function gehe(x, z, blick) { return new Promise((ok) => { gang?.ok(false); gang = { x, z, blick, ok, t: 0 }; }); }
function drehe(o, x, z, dt, tempo = 9) { let d = Math.atan2(x - o.position.x, z - o.position.z) - o.rotation.y; d = Math.atan2(Math.sin(d), Math.cos(d)); o.rotation.y += d * Math.min(1, dt * tempo); return Math.abs(d); }
let hoeheAn;
function laufe(dt) {
  const B = welt.figuren.bastian, o = B.obj; if (!gang) { B.geht = Math.max(0, B.geht - dt * 6); return; }
  const g = gang, dx = g.x - o.position.x, dz = g.z - o.position.z, d = Math.hypot(dx, dz); g.t += dt;
  if (d < 0.07 || g.t > 14) {
    if (d >= 0.07) { o.position.x = g.x; o.position.z = g.z; }
    B.geht = Math.max(0, B.geht - dt * 6); const rest = g.blick ? drehe(o, g.blick.x, g.blick.z, dt, 11) : 0;
    o.position.y = hoeheAn(o.position.x, o.position.z); if (rest < 0.12 || g.t > 15) { gang = null; g.ok(true); } return;
  }
  B.tempo += (1.6 + 0.6 * Math.min(1, Math.max(0, (d - 2) / 3)) - B.tempo) * Math.min(1, dt * 3); // weite Wege etwas zügiger
  const v = Math.min(d, dt * B.tempo); let x = o.position.x + dx / d * v, z = o.position.z + dz / d * v;
  for (const [hx, hz, r] of welt.hindernisse()) { const ex = x - hx, ez = z - hz, e = Math.hypot(ex, ez); if (e < r && Math.hypot(g.x - hx, g.z - hz) > r - 0.02) { const s = Math.sign(ex * dz - ez * dx) || 1, q = v * 0.9; x = hx + ex / (e || 1) * r + (-ez * -s) / (e || 1) * q; z = hz + ez / (e || 1) * r + (ex * -s) / (e || 1) * q; } }
  drehe(o, x + (x - o.position.x) * 20, z + (z - o.position.z) * 20, dt); o.position.set(x, hoeheAn(x, z), z); B.geht = Math.min(1, B.geht + dt * 7);
  schrittT += dt; if (schrittT > 0.6 / B.tempo) { schrittT = 0; klang.spiel('schritt'); }
}

// ---------- Bühne: das, was die Logik auslöst ----------
let weiterF = null;
const buehne = {
  async sag(wer, text) {
    const f = daten.figuren[wer]; redner = wer; $('rede').querySelector('b').textContent = f.name; $('rede').querySelector('b').style.color = f.farbe; $('rede').querySelector('p').textContent = text; an($('rede')); hud();
    let fertig = false; await Promise.race([new Promise((ok) => { weiterF = ok; }), warte(1.5 + text.length * 0.062)]); fertig = true; weiterF = null; redner = null; an($('rede'), !fertig);
  },
  waehle(texte) { return new Promise((ok) => { const w = $('wahl'); w.replaceChildren(...texte.map((t, i) => el('button', t, (e) => { e.stopPropagation(); an(w, false); ok(i); }))); an(w); hud(); }); },
  geaendert() { taschen(); },
  async szene(n) { if (n !== 'schranke') klang.spiel('puff'); await welt.szeneSpiel(n, lauf); welt.zeige(spiel.z.merker.szene ? { ...spiel.z.merker, felsWeg: spiel.z.merker.felsWeg || n === 'abreise' || n === 'radiert', wegFrei: spiel.z.merker.wegFrei || n === 'schranke' } : { szene: '', felsWeg: n === 'radiert' }); },
  async kamera(n) { kameraName = n && welt.kameras[n] ? n : 'total'; schwenkZ = 0; if (n) await warte(0.45); },
  async klang(n) { klang.spiel(n); if (n === 'glocke') { welt.laeute(); await warte(0.7); } },
  karte: (modus) => karteAuf(modus),
  async ende() { await gehe(...(welt.st.wegFrei ? [5.4, -2.4] : [4.6, -1])); endeZeigen(); }
};

async function tue(f) { // führt eine Handlung aus und speichert danach
  if (beschaeftigt || !bereit) return; beschaeftigt = true; schliesse(); hud();
  try { await f(); } catch (e) { console.error(e); fehler(e); }
  redner = null; an($('rede'), false); an($('wahl'), false); beschaeftigt = false; kameraName = 'total'; sichere(); hud();
}
const sichere = () => { if (!spiel.z.fertig) speicher.schreib('auto', { ...spiel.sichere(), ort: [welt.figuren.bastian.obj.position.x, welt.figuren.bastian.obj.position.z], zeit: Date.now() }); speicher.schreib('logbuch', spiel.logbuch); };
function fehler(e) { an($('laden')); $('laden').textContent = 'Hier ist etwas schiefgegangen: ' + e.message; }

async function handle(id, was) {
  await tue(async () => {
    const z = welt.ziele[id], ort = new THREE.Vector3(); z.netz.getWorldPosition(ort);
    if (!(z.weit && was === 'ansehen')) await gehe(...z.steh, ort);
    const B = welt.figuren.bastian.obj.position, F = welt.figuren[id]; if (F && id === 'enno') await Promise.race([lauf(0.5, () => drehe(F.obj, B.x, B.z, 0.03, 8)), warte(0.5)]);
    gewaehlt = null; taschen(); await spiel.aktion(id, was);
  });
}

// ---------- Oberfläche ----------
const bilder = {
  karte: '<path d="M4 9l9-3 8 3 9-3v20l-9 3-8-3-9 3z" fill="#f7ebc8" stroke="#241a14" stroke-width="1.8"/><path d="M13 6v20M21 9v20" stroke="#241a14" stroke-width="1.2"/><circle cx="24.5" cy="17" r="3" fill="#0c0d15"/><path d="M7 21q4-7 11-4" stroke="#8e2b22" stroke-width="1.8" stroke-dasharray="3 2" fill="none"/>',
  zwieback: '<rect x="5" y="9" width="24" height="17" rx="3" fill="#dba963" stroke="#241a14" stroke-width="1.8"/><path d="M9 14h16M9 18h16M9 22h16" stroke="#8a5a28" stroke-width="1.6" stroke-dasharray="1.5 3.5" stroke-linecap="round"/>',
  brot: '<circle cx="17" cy="18" r="11" fill="#ead2a2" stroke="#241a14" stroke-width="1.8"/><path d="M11 14q4-4 9-2M12 23q6 3 11-2" stroke="#a17c48" stroke-width="1.6" fill="none"/>'
};
function hud() {
  const frei = bereit && !beschaeftigt && !offen(); an($('oben'), frei); an($('tasche'), frei && spiel.z.dinge.length > 0); if (!frei) { an($('schildchen'), false); $('marken').replaceChildren(); }
}
const offen = () => ['titel', 'menue', 'ende', 'kartenblick'].some((i) => !$(i).hidden);
function taschen() {
  const t = $('tasche'); t.replaceChildren(...spiel.z.dinge.map((id) => { const b = el('button', null, () => { schliesse(true); if (gewaehlt && gewaehlt !== id) { const a = gewaehlt; gewaehlt = null; taschen(); tue(() => spiel.kombiniere(a, id)); return; } gewaehlt = gewaehlt === id ? null : id; taschen(); }); b.dataset.ding = id; b.innerHTML = `<svg viewBox="0 0 34 34" aria-hidden="true">${bilder[id]}</svg>`; b.append(daten.gegenstaende[id].name); b.classList.toggle('gewaehlt', gewaehlt === id); return b; }));
  if (gewaehlt) { const w = el('div'); w.className = 'was'; w.append(el('span', 'benutzen mit …'), el('button', 'Ansehen', () => { const g = gewaehlt; gewaehlt = null; taschen(); tue(async () => { await buehne.sag('bastian', daten.gegenstaende[g].text); if (g === 'karte') await karteAuf('ansehen'); }); })); w.lastChild.dataset.t = 'ding-ansehen'; t.append(w); }
}
function schliesse(taschenbleibt) { an($('blase'), false); an($('notiz'), false); an($('schildchen'), false); if (!taschenbleibt) $('marken').replaceChildren(); }
function blase(id, x, y) {
  const b = $('blase'), d = daten.dinge[id], r = el('div'); r.append(el('button', 'Ansehen', () => handle(id, 'ansehen')), el('button', d.tat, () => handle(id, 'nutzen'))); b.replaceChildren(el('b', spiel.name(id)), r); an(b);
  const br = b.offsetWidth / 2 + 8; b.style.left = Math.min(innerWidth - br, Math.max(br, x)) + 'px'; const h = b.offsetHeight; b.style.top = (y - 16 - h > 62 ? y - 16 : y + h + 22) + 'px';
}

const strahl = new THREE.Raycaster(), maus = new THREE.Vector2();
function treffer(x, y) {
  maus.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); strahl.setFromCamera(maus, kam);
  const n = Object.entries(welt.ziele).filter(([id]) => spiel.sichtbar(id)).map(([, z]) => z.netz), t = strahl.intersectObjects(n, false)[0]; return t?.object.userData.id;
}
function bodenPunkt(x, y) { maus.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2); strahl.setFromCamera(maus, kam); return strahl.intersectObject(welt.boden, false)[0]?.point; }

let druck = null;
$('bild').addEventListener('pointerdown', (e) => { klang.starte(); druck = { x: e.clientX, y: e.clientY, s: schwenkZ, zog: false }; });
addEventListener('pointermove', (e) => {
  if (druck && e.buttons) { const d = e.clientX - druck.x; if (Math.abs(d) > 12) druck.zog = true; if (druck.zog && !beschaeftigt && bereit) { an($('tipp'), false); schliesse(); schwenkZ = Math.max(-0.75, Math.min(0.75, druck.s - d / innerWidth * 1.1)); } return; }
  if (e.pointerType !== 'mouse' || !bereit || beschaeftigt || offen() || e.target !== $('bild')) { an($('schildchen'), false); return; }
  const id = treffer(e.clientX, e.clientY), s = $('schildchen'); $('bild').style.cursor = id ? 'pointer' : 'default'; an(s, !!id && $('blase').hidden); if (id) { s.textContent = gewaehlt ? `${daten.gegenstaende[gewaehlt].name} benutzen mit ${spiel.name(id)}` : spiel.name(id); s.style.left = e.clientX + 'px'; s.style.top = Math.max(40, e.clientY) + 'px'; }
});
$('bild').addEventListener('pointerup', (e) => {
  const d = druck; druck = null; if (!d || d.zog || !bereit) return; if (beschaeftigt) { weiterF?.(); return; } if (offen()) return;
  const id = treffer(e.clientX, e.clientY), warOffen = !$('blase').hidden; schliesse();
  if (id && e.button === 2) return handle(id, 'ansehen');
  if (id && gewaehlt) return handle(id, gewaehlt);
  if (id) return blase(id, e.clientX, e.clientY);
  if (warOffen) return; if (gewaehlt) { gewaehlt = null; taschen(); return; }
  const p = bodenPunkt(e.clientX, e.clientY); if (p && welt.erlaubt(p.x, p.z)) { schwenkZ = 0; gehe(p.x, p.z); }
});
addEventListener('pointercancel', () => { druck = null; });
// sonst löst dieselbe Berührung noch einen Klick auf der gerade geöffneten Blase aus
$('bild').addEventListener('touchend', (e) => e.preventDefault(), { passive: false });
$('bild').addEventListener('contextmenu', (e) => e.preventDefault());
$('rede').onclick = () => weiterF?.();
addEventListener('keydown', (e) => {
  if (e.target.closest?.('button') && (e.key === ' ' || e.key === 'Enter')) return;
  if ((e.key === ' ' || e.key === 'Enter') && weiterF) { e.preventDefault(); weiterF(); } else if (e.key === ' ' && bereit && !beschaeftigt && !offen()) { e.preventDefault(); zeigen(); }
  else if (e.key === 'Escape') { if (!$('menue').hidden) menueZu(); else if (!$('kartenblick').hidden) $('k-karte-zu').click(); else { schliesse(); gewaehlt = null; spiel && taschen(); } }
  else if (/^[1-9]$/.test(e.key) && !$('wahl').hidden) $('wahl').children[e.key - 1]?.click();
});

const v3 = new THREE.Vector3();
function bildort(id) { welt.ziele[id].netz.getWorldPosition(v3); if (id === 'meer') v3.set(-26, 4, -78); if (id === 'weg') v3.y += 0.8; v3.project(kam); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, da: v3.z < 1 && Math.abs(v3.x) < 1 && Math.abs(v3.y) < 1 }; }
let zeigenBis = 0;
function zeigen() { schliesse(); zeigenBis = ganzeZeit + 4; }
function markenZeichnen() {
  const m = $('marken'), z = ganzeZeit < zeigenBis && bereit && !beschaeftigt && !offen(); if (!z) { if (m.firstChild) m.replaceChildren(); return; }
  const l = Object.keys(welt.ziele).filter((id) => spiel.sichtbar(id)).map((id) => [id, bildort(id)]).filter(([, p]) => p.da); m.replaceChildren(...l.map(([id, p]) => { const i = el('i', spiel.name(id)); i.style.left = Math.max(55, Math.min(innerWidth - 55, p.x)) + 'px'; i.style.top = Math.max(90, p.y) + 'px'; return i; }));
}
$('k-zeigen').onclick = zeigen;
$('k-hilfe').onclick = () => { const n = $('notiz'); if (!n.hidden) return an(n, false); schliesse(); notiz(false); };
function notiz(mehr) { const h = spiel.hilfe(mehr), n = $('notiz'), o = el('ol'); o.append(...h.stufen.map((s) => el('li', s))); const r = el('div'); r.className = 'reihe'; if (h.mehr) r.append(el('button', 'Deutlicher, bitte', () => notiz(true))); r.append(el('button', 'Danke', () => an(n, false))); n.replaceChildren(el('h2', 'Randnotiz'), o, r); an(n); sichere(); }

// ---------- Karte ----------
let karteFertig = null, letzter = null, radiert = false;
async function karteAuf(modus) {
  if (modus === 'radieren' && !spiel.klecksFrei()) { await spiel.klecksGesperrt(); return; }
  radiert = modus === 'radieren'; karte.vorbereiten(spiel.z.merker); karte.male($('kartenbild')); $('kartenblick').classList.toggle('radieren', radiert);
  $('kartentext').textContent = radiert ? 'Reibe mit dem Brotradierer über den Klecks.' : 'Wer die Karte ändert, ändert die Insel.'; an($('kartenblick')); hud();
  const geschafft = await new Promise((ok) => { karteFertig = ok; }); karteFertig = null; an($('kartenblick'), false); if (geschafft) await spiel.klecksWeg();
}
$('k-karte-zu').onclick = () => karteFertig?.(false);
const kp = (e) => { const r = $('kartenbild').getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * 1200, y: (e.clientY - r.top) / r.height * 840 }; };
$('kartenbild').addEventListener('pointerdown', (e) => { if (!radiert) return; letzter = kp(e); try { e.target.setPointerCapture(e.pointerId); } catch { /* Testklick */ } if (!karte.amKlecks(letzter)) $('kartentext').textContent = 'Da ist nichts falsch. Jedenfalls nichts, was ich zugeben würde.'; });
$('kartenbild').addEventListener('pointermove', (e) => {
  if (!letzter || !radiert || !karteFertig) return; const p = kp(e), nah = karte.amKlecks(p); if (Math.hypot(p.x - letzter.x, p.y - letzter.y) < 5) return;
  if (nah) { const rest = karte.reibe(letzter, p); karte.male($('kartenbild')); klang.spiel('reiben'); $('kartentext').textContent = rest > 0.7 ? 'Es wird heller.' : 'Fast weg.'; if (rest < 0.3) { karte.raeumeRest(); karte.male($('kartenbild')); radiert = false; $('kartentext').textContent = 'Weg.'; const f = karteFertig; warte(0.7).then(() => f(true)); } } letzter = p;
});
addEventListener('pointerup', () => { letzter = null; });

// ---------- Menü, Titel, Ende ----------
const zeitText = (t) => new Date(t).toLocaleString('de-DE', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
$('k-menue').onclick = () => menue();
function menueZu() { an($('menue'), false); hud(); }
function menue() {
  schliesse(); const p = $('menue').firstElementChild, zeile = (t, ...k) => { const z = el('div'); z.className = 'zeile'; const r = el('div'); r.className = 'reihe'; r.append(...k); z.append(el('span', t), r); return z; };
  const teile = [el('h2', 'Menü')];
  for (let i = 1; i <= 3; i++) { const s = speicher.lies('platz' + i), k = [el('button', 'Sichern', () => { speicher.schreib('platz' + i, { ...spiel.sichere(), ort: null, zeit: Date.now() }); menue(); })]; if (s) k.push(el('button', 'Laden', () => { beginne(s); menueZu(); })); teile.push(zeile(`Spielstand ${i}: ${s ? zeitText(s.zeit) : 'leer'}`, ...k)); }
  teile.push(zeile('Grafik', ...['niedrig', 'mittel', 'hoch'].map((g) => { const b = el('button', g, () => { option.grafik = g; speicher.schreib('optionen', option); sichere(); try { sessionStorage.setItem('insel-weiter', '1'); } catch { /* egal */ } location.reload(); }); b.classList.toggle('an', option.grafik === g); return b; })));
  teile.push(zeile('Ton', ...[true, false].map((t) => { const b = el('button', t ? 'an' : 'aus', () => { option.ton = t; klang.schalte(t); speicher.schreib('optionen', option); menue(); }); b.classList.toggle('an', option.ton === t); return b; })));
  const r = el('div'); r.className = 'reihe'; r.style.marginTop = '18px'; r.append(el('button', 'Weiterspielen', menueZu), el('button', 'Von vorn beginnen', () => { menueZu(); neu(); })); teile.push(r); p.replaceChildren(...teile); an($('menue')); hud();
}
$('menue').onclick = (e) => { if (e.target === $('menue')) menueZu(); };

function beginne(stand) { // lädt einen Stand in die laufende Welt
  spiel.lade(stand); const [x, z] = stand.ort || welt.start, B = welt.figuren.bastian.obj; B.position.set(x, hoeheAn(x, z), z); B.rotation.y = 0; gang = null; gewaehlt = null; kameraName = 'total'; schwenkZ = 0; welt.zeige(spiel.z.merker); taschen(); sichere(); hud();
}
async function neu() { spiel.neu(); beginne(spiel.sichere()); await tue(() => spiel.vorspann()); if (innerWidth < innerHeight) { an($('tipp')); await warte(5); an($('tipp'), false); } }
function start(weiter) { klang.schalte(option.ton); klang.starte(); an($('titel'), false); if (weiter) { beginne(weiter); if (!weiter.vorspann) tue(() => spiel.vorspann()); } else neu(); }
function endeZeigen() {
  const p = $('ende').firstElementChild, a = spiel.z.merker.antwort, l = spiel.logbuch, u = el('ul'), n = Object.keys(daten.verlaeufe).filter((k) => !l.gesehen.includes(k)).length; sichere(); speicher.weg('auto');
  for (const [k, v] of Object.entries(daten.verlaeufe)) { const li = el('li'); if (l.gesehen.includes(k)) { li.append(el('b', v.titel + (k === a ? ' (diesmal)' : '') + ': ')); li.append(v.satz); } else li.textContent = 'Eine Antwort, die Bastian noch nicht gegeben hat'; u.append(li); }
  const r = el('div'); r.className = 'reihe'; r.append(el('button', 'Noch einmal spielen', () => { an($('ende'), false); neu(); }));
  p.replaceChildren(el('h2', 'Der Weg ins Dorf ist frei'), el('p', n ? `Hier endet die Testversion. Enno hat ${n === 1 ? 'eine andere Antwort' : 'zwei andere Antworten'} noch nicht gehört, und jede verändert die Insel anders.` : 'Hier endet die Testversion. Du kennst jetzt alle drei Antworten. Enno auch.'), u, r); an($('ende')); hud();
}

// ---------- Schleife ----------
let bildMs = 16, pr = 1, knapp = 0;
function schritt(dt) {
  ganzeZeit += dt; uhr(dt); if (!welt) return; laufe(dt); for (const [n, f] of Object.entries(welt.figuren)) f.redet += ((redner === n ? 1 : 0) - f.redet) * Math.min(1, dt * 10); welt.st.redet = redner === 'fels';
  welt.bewege(dt); kamera(dt); if (test) { kam.updateMatrixWorld(); szene.updateMatrixWorld(); } markenZeichnen();
}
function groesse() { R.setPixelRatio(pr); R.setSize(innerWidth, innerHeight, false); }
let alt = 0;
function bild(t) {
  const roh = (t - alt) / 1000; alt = t; const dt = Math.min(0.05, Math.max(0, roh)); schritt(dt); R.render(szene, kam);
  if (roh > 0 && roh < 0.5) { bildMs += (roh * 1000 - bildMs) * 0.03; knapp = bildMs > 34 ? knapp + roh : 0; if (knapp > 3 && pr > 0.75) { pr = Math.max(0.75, pr * 0.82); knapp = 0; bildMs = 16; groesse(); } } // zu langsam: Auflösung senken
}

async function los() {
  await document.fonts?.load('italic 20px "IM Fell"').catch(() => {}); await document.fonts?.load('20px "IM Fell"').catch(() => {});
  R = new THREE.WebGPURenderer({ canvas: $('bild'), antialias: option.grafik !== 'niedrig', forceWebGL: frage.has('webgl') }); await R.init();
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; R.shadowMap.enabled = option.grafik !== 'niedrig'; R.shadowMap.type = THREE.PCFShadowMap;
  szene = new THREE.Scene(); szene.background = new THREE.Color(0x0b1230); kam = new THREE.PerspectiveCamera(40, 1, 0.1, 400);
  const { hoehe } = await import('./welt/strand.js'); hoeheAn = hoehe; welt = await baueStrand(szene, option.grafik);
  pr = test ? 1 : Math.min(devicePixelRatio || 1, { niedrig: 1.25, mittel: 1.6, hoch: 2.25 }[option.grafik]); groesse(); addEventListener('resize', () => { groesse(); kamera(0, true); });
  spiel = new Spiel(daten, buehne, speicher.lies('logbuch')); klang.schalte(option.ton); kamera(0, true);
  await R.compileAsync(szene, kam).catch(() => {}); bereit = true;
  let auto = speicher.lies('auto'); if (auto?.fertig) auto = null; let direkt = false; try { direkt = sessionStorage.getItem('insel-weiter'); sessionStorage.removeItem('insel-weiter'); } catch { /* egal */ }
  const k = $('titelknoepfe'); if (auto) k.append(el('button', 'Weiterspielen', () => start(auto))); k.append(el('button', 'Neues Spiel', () => start(null))); an($('laden'), false); an(k); if (direkt && auto) start(auto);
  if (!test) R.setAnimationLoop(bild);
  window.__spiel = { VERSION, schritt, male: () => R.render(szene, kam), ort: bildort, treffer, get zustand() { return spiel.z; }, get logbuch() { return spiel.logbuch; }, get beschaeftigt() { return beschaeftigt; }, info: () => ({ webgpu: !!R.backend.isWebGPUBackend, dreiecke: R.info.render.triangles, aufrufe: R.info.render.drawCalls, baum: welt.dreieckeBaum, ms: bildMs, pr }), bastian: () => welt.figuren.bastian.obj.position.toArray(), klecks: karte.klecksOrt, kam, welt };
}
los().catch((e) => { console.error(e); fehler(e); });
