// Kokospalmen, Bananenstauden, Farne, Sträucher und Strandgras. Alles berechnet, keine Bilddateien.
import * as THREE from 'three';
import { mat, malen, zeit, zufall, klemme, stufe } from './grund.js';
const { positionLocal, positionWorld, normalViewGeometry, attribute, sin, cos, vec3, float, texture, uv, dot, normalize, cameraPosition, max, pow, vertexColor } = THREE.TSL;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Sammelt Dreiecke mit Farbe und Windgewicht (wehe.x = Ausschlag, wehe.y = Phase)
class Netz {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.w = []; this.i = []; }
  punkt(p, n, c, u, v, w, ph) { this.p.push(p.x, p.y, p.z); this.n.push(n.x, n.y, n.z); this.c.push(...c); this.u.push(u, v); this.w.push(w, ph); return this.p.length / 3 - 1; }
  flaeche(a, b, c) { this.i.push(a, b, c); }
  geometrie() { const F = THREE.Float32BufferAttribute, g = new THREE.BufferGeometry(); g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('uv', new F(this.u, 2)); g.setAttribute('wehe', new F(this.w, 2)); g.setIndex(this.i); return g; }
}
const misch = (a, b, t) => a.map((x, i) => x + (b[i] - x) * t);
const GRUEN = [0.055, 0.135, 0.025], HELL = [0.15, 0.235, 0.04], GELB = [0.38, 0.33, 0.09], TROCKEN = [0.24, 0.15, 0.07];

// Ein Palmwedel: gebogene Rippe mit einzelnen Fiedern
function wedel(N, r, { ort, dreh, auf, bogen, lang, paare, fieder, alt = 0, breite = 0.05, haengt = 0.5 }) {
  const sicht = V(Math.cos(dreh), 0, Math.sin(dreh)), seite = V(-Math.sin(dreh), 0, Math.cos(dreh)), ph = r() * 6.3, dreher = (r() - 0.5) * 0.9;
  const bahn = [], S = 16, q = ort.clone(); let win = auf;
  for (let k = 0; k <= S; k++) { const t = k / S; win = auf - bogen * Math.pow(t, 1.35); const richt = sicht.clone().multiplyScalar(Math.cos(win)).add(V(0, Math.sin(win), 0)); bahn.push({ p: q.clone(), richt, oben: seite.clone().cross(richt) }); q.addScaledVector(richt, lang / S); }
  const an = (t) => { const f = klemme(t, 0, 0.9999) * S, k = Math.floor(f), a = bahn[k], b = bahn[k + 1]; return { p: a.p.clone().lerp(b.p, f - k), richt: a.richt, oben: a.oben }; };
  const rippe = misch([0.24, 0.26, 0.08], TROCKEN, alt), last = [];
  for (let k = 0; k <= S; k += 2) { const b = bahn[k], t = k / S, d = 0.042 * (1 - t * 0.85) * lang / 3.4, w = t * t; const l = N.punkt(b.p.clone().addScaledVector(seite, -d), b.oben, rippe, 0.7, t, w, ph), o = N.punkt(b.p.clone().addScaledVector(b.oben, d * 0.8), b.oben, rippe, 0.75, t, w, ph), re = N.punkt(b.p.clone().addScaledVector(seite, d), b.oben, rippe, 0.8, t, w, ph); if (last.length) { const [L, O, R] = last; N.flaeche(L, l, O); N.flaeche(l, o, O); N.flaeche(O, o, R); N.flaeche(o, re, R); } last.splice(0, 3, l, o, re); }
  for (let k = 0; k < paare; k++) for (const s of [-1, 1]) {
    const t = 0.1 + 0.9 * (k + 0.5 * r()) / paare; if (alt > 0.6 && r() < 0.3) continue;
    const { p, richt, oben } = an(t), l = fieder * Math.pow(Math.sin(Math.PI * klemme(0.12 + t * 0.84, 0, 1)), 0.6) * (0.85 + r() * 0.3), vor = 0.35 + t * 1.1, dreht = dreher * t;
    const S1 = seite.clone().multiplyScalar(s).addScaledVector(oben, s * dreht), ri = S1.clone().addScaledVector(richt, vor).addScaledVector(oben, 0.32 * (1 - t) - haengt * 0.15 + (r() - 0.5) * 0.24).normalize();
    const br = richt.clone().multiplyScalar(breite * (0.8 + r() * 0.4)), mitte = p.clone().addScaledVector(ri, l * 0.5), spitze = p.clone().addScaledVector(ri, l * 0.94).add(V(0, -l * haengt * (0.5 + r() * 0.5), 0)); mitte.y -= l * haengt * 0.14;
    const nn = br.clone().cross(ri).multiplyScalar(-s).normalize(); if (nn.y < 0) nn.multiplyScalar(-1); nn.addScaledVector(oben, 0.5).normalize();
    const ton = r(), c0 = misch(misch(GRUEN, HELL, ton * 0.6), TROCKEN, alt), c1 = misch(misch(HELL, GELB, ton * 0.5 + t * 0.2), TROCKEN, alt), w = t * t;
    const welk = Math.max(alt, r() < 0.12 ? 0.8 : 0), c2 = misch(c1, TROCKEN, 0.25 + welk * 0.6), viertel = p.clone().addScaledVector(ri, l * 0.78).add(V(0, -l * haengt * (0.32 + r() * 0.16), 0)), n2 = nn.clone().addScaledVector(ri, 0.45).normalize(), q = ph + t * 3;
    const a = N.punkt(p.clone().addScaledVector(br, -0.3), nn, misch(c0, GELB, 0.35), 0.5, 0, w, ph), b = N.punkt(p.clone().addScaledVector(br, 0.3), nn, c0, 1, 0, w, ph), c = N.punkt(mitte.clone().addScaledVector(br, -0.52), nn, c0, 0.5, 0.45, w + 0.12, q), d = N.punkt(mitte.clone().addScaledVector(br, 0.52), nn, c0, 1, 0.45, w + 0.12, q), f = N.punkt(viertel.clone().addScaledVector(br, -0.34), n2, c1, 0.5, 0.78, w + 0.22, q), g = N.punkt(viertel.clone().addScaledVector(br, 0.34), n2, c1, 1, 0.78, w + 0.22, q), e = N.punkt(spitze, n2, c2, 0.75, 1, w + 0.36, q + ton);
    N.flaeche(a, b, c); N.flaeche(b, d, c); N.flaeche(c, d, f); N.flaeche(d, g, f); N.flaeche(f, g, e);
  }
}

// Stamm mit Schwung und dickem Fuß, dazu Krone und Kokosnüsse
function palme(samen, h, neigung, fein) {
  const r = zufall(samen * 97 + 13), stamm = new Netz(), laub = new Netz(), dr = r() * 6.3, ri = V(Math.cos(dr), 0, Math.sin(dr)), ring = fein ? 10 : 6, S = fein ? 26 : 10;
  const bahn = (t) => ri.clone().multiplyScalar(neigung * (Math.pow(t, 1.7) * 1.15 - 0.15 * t * t * t)).add(V(0.12 * Math.sin(t * 5 + samen), t * h, 0.1 * Math.sin(t * 4)));
  for (let k = 0; k <= S; k++) { const t = k / S, m = bahn(t), rad = (0.125 + 0.05 * (1 - t) + 0.17 * Math.exp(-t * 20)) * (1 + (fein ? 0.035 * Math.sin(k * 2.3 + samen) : 0)) * (1 + 0.16 * Math.exp(-((t - 1) ** 2) * 900)); for (let j = 0; j <= ring; j++) { const a = j / ring * Math.PI * 2, n = V(Math.cos(a), 0.05, Math.sin(a)); stamm.punkt(m.clone().addScaledVector(n, rad), n, misch(misch([0.62, 0.55, 0.42], [1, 1, 1], stufe(0, 0.16, t)), [0.62, 0.5, 0.34], stufe(0.86, 1, t)), j / ring, t * h * 0.42, t * t * 0.12, samen); if (k && j < ring) { const o = k * (ring + 1) + j, u = o - ring - 1; stamm.flaeche(u, o, u + 1); stamm.flaeche(o, o + 1, u + 1); } } }
  const kopf = bahn(1), n = fein ? 27 : 15;
  for (let k = 0; k < n; k++) { const t = k / n; // junge Wedel stehen, alte hängen
    wedel(laub, r, { ort: kopf.clone().add(V(0, 0.12 - t * 0.2, 0)), dreh: k * 2.39996 + r() * 0.3, auf: 1.35 - t * 1.75, bogen: 1.15 + t * 0.55 + r() * 0.35, lang: (2.5 + r() * 0.7) * (0.72 + 0.28 * Math.sin(Math.PI * (0.2 + t * 0.7))) * h / 6.2 * 0.95 + 0.4, paare: fein ? 44 : 15, fieder: 0.6 + r() * 0.16, breite: fein ? 0.046 : 0.1, haengt: 0.5 + t * 0.65, alt: t > 0.9 ? 0.95 : t > 0.78 ? 0.4 : 0 }); }
  if (fein) for (let k = 0; k < 16; k++) { const a = k * 2.4, o = kopf.clone().add(V(Math.cos(a) * 0.13, -0.34 + (k % 4) * 0.05, Math.sin(a) * 0.13)); blatt(laub, r, { ort: o, dreh: a, auf: 1.25 - r() * 0.5, bogen: 0.5 + r() * 0.9, lang: 0.4 + r() * 0.25, breit: 0.075, teile: 3, risse: 1, stiel: 0, ton: misch([0.2, 0.125, 0.06], [0.3, 0.21, 0.11], r()) }); } // Bast und abgebrochene Blattstiele
  if (fein) for (let k = 0; k < 7; k++) { const g = new THREE.SphereGeometry(0.115, 9, 7), a = k * 0.9 + r(), o = kopf.clone().add(V(Math.cos(a) * 0.2, -0.16 - (k % 3) * 0.1, Math.sin(a) * 0.2)), b0 = laub.p.length / 3, P = g.attributes.position; const c = k % 3 ? [0.16, 0.17, 0.04] : [0.17, 0.09, 0.04]; for (let i = 0; i < P.count; i++) { const n = V(P.getX(i), P.getY(i), P.getZ(i)); laub.punkt(o.clone().add(V(n.x, n.y * 1.25, n.z)), n.normalize(), c, 0.5, 0, 0.0, 0); } for (const i of g.index.array) laub.i.push(b0 + i); }
  return [stamm.geometrie(), laub.geometrie()];
}

// Breites Blatt mit Mittelrippe (Banane, Sträucher)
function blatt(N, r, { ort, dreh, auf, bogen, lang, breit, teile = 9, stiel = 0.18, risse = 0.5, farbe = 0, ton = null, dunkel = 1 }) {
  const sicht = V(Math.cos(dreh), 0, Math.sin(dreh)), seite = V(-Math.sin(dreh), 0, Math.cos(dreh)), ph = r() * 6.3, q = ort.clone(); let alt = null; const kipp = (r() - 0.5) * 0.5, gr = 0.25 + 0.5 * r() + farbe;
  for (let k = 0; k <= teile; k++) {
    const t = k / teile, win = auf - bogen * Math.pow(t, 1.4), ri = sicht.clone().multiplyScalar(Math.cos(win)).add(V(0, Math.sin(win), 0)), oben = seite.clone().cross(ri), x = klemme((t - stiel) / (1 - stiel), 0, 1), b = t < stiel ? 0.012 : breit * Math.pow(Math.sin(Math.PI * Math.pow(x, 0.75) * 0.98 + 0.03), 0.7);
    const sr = seite.clone().addScaledVector(oben, kipp), w = t * t * 0.8, c = (ton || misch(GRUEN, HELL, gr)).map((v) => v * dunkel), cm = (ton || misch(misch(GRUEN, HELL, gr), GELB, 0.28)).map((v) => v * dunkel), fall = b * (0.25 + t * 0.4);
    const P = (s) => N.punkt(q.clone().addScaledVector(sr, s * b * (1 - risse * r() * 0.35)).addScaledVector(oben, b * 0.28 * (1 - t) - fall), oben.clone().addScaledVector(sr, s * -0.35).normalize(), c, s * 0.25 + 0.25, t, w + 0.1, ph + s);
    const l = P(-1), m = N.punkt(q.clone(), oben, cm, 0.25, t, w, ph), re = P(1); if (alt) { const [L, M, R] = alt; N.flaeche(L, l, M); N.flaeche(l, m, M); N.flaeche(M, m, R); N.flaeche(m, re, R); } alt = [l, m, re]; q.addScaledVector(ri, lang / teile);
  }
}
function banane(samen) { const N = new Netz(), r = zufall(samen * 71 + 5); for (let s = 0; s < 3; s++) { const o = V((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7), h = 0.7 + r() * 0.8; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; N.punkt(o.clone().add(V(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09)), V(Math.cos(a), 0, Math.sin(a)), [0.16, 0.17, 0.06], 0, 0, 0, 0); N.punkt(o.clone().add(V(Math.cos(a) * 0.05, h, Math.sin(a) * 0.05)), V(Math.cos(a), 0, Math.sin(a)), [0.17, 0.24, 0.07], 0, 1, 0.05, 0); } const b = N.p.length / 3 - 12; for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; N.flaeche(b + k * 2, b + k * 2 + 1, b + n * 2); N.flaeche(b + k * 2 + 1, b + n * 2 + 1, b + n * 2); }
  for (let k = 0; k < 8; k++) blatt(N, r, { ort: o.clone().add(V(0, h, 0)), dreh: k * 2.4 + r(), auf: 1.35 - k * 0.11, bogen: 1.1 + r() * 0.8, lang: 1.25 + r() * 0.65, breit: 0.2 + r() * 0.06, teile: 12, risse: 1.3 }); } return N.geometrie(); }
function farn(samen) { const N = new Netz(), r = zufall(samen * 53 + 3); for (let k = 0; k < 15; k++) wedel(N, r, { ort: V((r() - 0.5) * 0.12, 0.02, (r() - 0.5) * 0.12), dreh: k * 2.4 + r() * 0.4, auf: 1.25 - k * 0.045, bogen: 1.2 + r() * 0.5, lang: 0.95 + r() * 0.45, paare: 17, fieder: 0.24, breite: 0.045, haengt: 0.3 }); return N.geometrie(); }
function strauch(samen, blueten, fein) { // Zweige mit Blattquirlen, innen dunkel, außen hell
  const N = new Netz(), r = zufall(samen * 41 + 9), Z = fein ? 74 : 34;
  for (let k = 0; k < Z; k++) { const a = k * 2.39996 + r() * 0.5, y = Math.pow((k + r()) / Z, 0.75), R = 0.6 * Math.sqrt(1 - y * y * 0.88) * (0.7 + r() * 0.4), o = V(Math.cos(a) * R, y * 0.86 + 0.04, Math.sin(a) * R), innen = klemme(R / 0.55 * 0.5 + y * 0.6, 0.35, 1.05), n = fein ? 7 : 5, gr = -0.2 + r() * 0.45;
    for (let q = 0; q < n; q++) { const jung = q / n; blatt(N, r, { ort: o.clone().add(V((r() - 0.5) * 0.05, jung * 0.05, (r() - 0.5) * 0.05)), dreh: a + (q - n / 2) * 0.62 + r() * 0.5 + (q % 2 ? 0.5 : -0.5), auf: 0.05 + jung * 0.95 + y * 0.25, bogen: 0.75 + r() * 0.6, lang: (0.27 + r() * 0.1) * (1.1 - jung * 0.45), breit: 0.052 + r() * 0.016, teile: fein ? 5 : 3, risse: 0.12, stiel: 0.1, farbe: gr + jung * 0.25, dunkel: innen * (0.75 + jung * 0.35) }); } }
  if (blueten) for (let k = 0; k < 13; k++) { const a = r() * 6.283, y = 0.25 + r() * 0.7, R = 0.68 * Math.sqrt(1 - y * y * 0.85), o = V(Math.cos(a) * R, y * 0.9, Math.sin(a) * R), aus = V(Math.cos(a), 0.6, Math.sin(a)).normalize(), u = aus.clone().cross(V(0, 1, 0)).normalize(), v = u.clone().cross(aus), m = N.punkt(o, aus, [0.45, 0.02, 0.06], 0.5, 0.5, 0.1, a); const rand = []; for (let j = 0; j < 10; j++) { const w = j / 10 * 6.283, q = j % 2 ? 0.045 : 0.085; rand.push(N.punkt(o.clone().addScaledVector(u, Math.cos(w) * q).addScaledVector(v, Math.sin(w) * q).addScaledVector(aus, 0.03), aus, [0.62, 0.06, 0.09], 0, 0, 0.1, a)); } rand.forEach((x, j) => N.flaeche(m, x, rand[(j + 1) % 10])); }
  return N.geometrie(); }
function gras(samen) { const N = new Netz(), r = zufall(samen * 29 + 1); for (let k = 0; k < 46; k++) { const a = r() * 6.283, o = V(Math.cos(a) * r() * 0.16, 0, Math.sin(a) * r() * 0.16), h = 0.2 + r() * 0.3, aus = V(Math.cos(a), 0, Math.sin(a)), s = V(-aus.z, 0, aus.x).multiplyScalar(0.008), b = 0.1 + r() * 0.28, n = V(aus.x * 0.3, 1, aus.z * 0.3).normalize(), c = misch([0.13, 0.17, 0.05], [0.4, 0.36, 0.17], r()), ph = r() * 6;
  const A = N.punkt(o.clone().sub(s), n, c, 0, 0, 0, ph), B = N.punkt(o.clone().add(s), n, c, 1, 0, 0, ph), m = o.clone().addScaledVector(aus, b * 0.35).add(V(0, h * 0.62, 0)), C = N.punkt(m.clone().sub(s), n, c, 0, 0.5, 0.2, ph), D = N.punkt(m.clone().add(s), n, c, 1, 0.5, 0.2, ph), E = N.punkt(o.clone().addScaledVector(aus, b).add(V(0, h * 0.9, 0)), n, c, 0.5, 1, 0.55, ph); N.flaeche(A, B, C); N.flaeche(B, D, C); N.flaeche(C, D, E); } return N.geometrie(); }

// Rinde der Kokospalme: grau, längs rissig, unregelmäßige Blattnarben, Flechten
const rinde = () => malen(512, 1024, (g) => { const r = zufall(8), B = 512, H = 1024; g.fillStyle = '#85796a'; g.fillRect(0, 0, B, H); const rund = (x, y, q, f, a) => [0, B, -B].forEach((X) => [0, H, -H].forEach((Y) => { const v = g.createRadialGradient(x + X, y + Y, 1, x + X, y + Y, q); v.addColorStop(0, `rgba(${f},${a})`); v.addColorStop(1, `rgba(${f},0)`); g.fillStyle = v; g.fillRect(x + X - q, y + Y - q, 2 * q, 2 * q); }));
  for (let i = 0; i < 90; i++) rund(r() * B, r() * H, 30 + r() * 90, r() < 0.5 ? '52,42,33' : '160,150,132', 0.16);
  for (let i = 0; i < 5200; i++) { const x = r() * B, y = r() * H, l = 10 + r() * 44; g.strokeStyle = r() < 0.55 ? `rgba(42,33,25,${0.08 + r() * 0.2})` : `rgba(205,193,170,${0.05 + r() * 0.13})`; g.lineWidth = 0.6 + r() * 1.7; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 6, y + l); g.stroke(); }
  let y = 6; while (y < H - 14) { const p1 = r() * 6.3, p2 = r() * 6.3, h1 = 2 + r() * 5, tief = 0.35 + r() * 0.35, linie = (dy, b, f) => { g.lineWidth = b; g.strokeStyle = f; g.beginPath(); for (let x = 0; x <= B; x += 8) g.lineTo(x, y + dy + h1 * Math.sin(x / B * 6.2832 + p1) + 2.5 * Math.sin(x / B * 18.85 + p2)); g.stroke(); }; linie(0, 3.5 + r() * 3, `rgba(36,28,21,${tief})`); linie(5, 4, 'rgba(198,184,160,.2)'); linie(-6, 7, 'rgba(60,48,38,.13)'); y += 24 + r() * 26; }
  for (let i = 0; i < 26; i++) { const x = r() * B, Y = r() * H; for (let k = 0; k < 14; k++) rund(x + (r() - 0.5) * 60, Y + (r() - 0.5) * 60, 4 + r() * 11, '172,178,150', 0.22); } });
// Blattbild: links breites Blatt mit Mittelrippe und Seitenadern, rechts schmale Fieder
const blattBild = () => malen(512, 512, (g) => { const r = zufall(14); g.fillStyle = '#c9c9c9'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 900; i++) { const x = r() * 512, y = r() * 512, q = 3 + r() * 16, v = g.createRadialGradient(x, y, 0, x, y, q), h = r() < 0.6; v.addColorStop(0, h ? 'rgba(90,90,80,.16)' : 'rgba(255,250,225,.18)'); v.addColorStop(1, 'rgba(128,128,128,0)'); g.fillStyle = v; g.fillRect(x - q, y - q, 2 * q, 2 * q); }
  g.save(); g.beginPath(); g.rect(0, 0, 256, 512); g.clip(); for (let y = -90; y < 512; y += 17) for (const s of [-1, 1]) { g.strokeStyle = 'rgba(255,255,238,.42)'; g.lineWidth = 2; g.beginPath(); g.moveTo(128, y + 90); g.quadraticCurveTo(128 + s * 60, y + 62, 128 + s * 130, y); g.stroke(); g.strokeStyle = 'rgba(70,75,60,.34)'; g.lineWidth = 5; g.beginPath(); g.moveTo(128, y + 96); g.quadraticCurveTo(128 + s * 60, y + 69, 128 + s * 130, y + 7); g.stroke(); }
  g.fillStyle = 'rgba(255,255,235,.75)'; g.fillRect(124, 0, 8, 512); g.fillStyle = 'rgba(60,65,50,.35)'; g.fillRect(118, 0, 6, 512); g.fillRect(132, 0, 6, 512); g.restore();
  for (let x = 262; x < 512; x += 11) { g.fillStyle = `rgba(${r() < 0.5 ? '70,75,60' : '255,255,235'},${0.14 + r() * 0.16})`; g.fillRect(x, 0, 3 + r() * 3, 512); } g.fillStyle = 'rgba(255,255,230,.6)'; g.fillRect(380, 0, 8, 512); g.fillStyle = 'rgba(50,55,40,.4)'; g.fillRect(372, 0, 8, 512); g.fillRect(388, 0, 8, 512); });

export function pflanzen(szene, plaetze, hoeheAn, guete, mond) {
  const niedrig = guete === 'niedrig', w = attribute('wehe', 'vec2'), t = zeit, p = positionWorld;
  const boe = sin(t.mul(0.7).add(p.x.mul(0.18)).add(p.z.mul(0.12))).mul(0.5).add(0.6);
  const wind = positionLocal.add(vec3(sin(t.mul(1.3).add(w.y)).mul(0.12).add(boe.mul(0.13)), sin(t.mul(1.7).add(w.y.mul(1.7))).mul(0.11), cos(t.mul(1.1).add(w.y)).mul(0.1)).mul(w.x)).add(vec3(sin(t.mul(5.3).add(w.y.mul(4))), cos(t.mul(4.7).add(w.y.mul(3))), 0).mul(w.x.mul(0.014)));
  const bb = blattBild(), laubM = mat({ vertexColors: true, map: bb, color: new THREE.Color(1.75, 1.7, 1.55), side: THREE.DoubleSide, roughness: 0.52, envMapIntensity: 0.55 }); laubM.positionNode = wind; laubM.normalNode = normalViewGeometry;
  // Mondlicht scheint durch die Blätter
  const m = vec3(...mond.clone().normalize().toArray()), durch = pow(max(dot(normalize(p.sub(cameraPosition)), m), 0), 5); laubM.emissiveNode = vertexColor().rgb.mul(texture(bb, uv()).r).mul(durch.mul(0.55).add(0.03)).mul(vec3(0.75, 0.95, 0.8));
  const b = rinde(); b.wrapS = b.wrapT = THREE.RepeatWrapping; const stammM = mat({ vertexColors: true, map: b, bumpMap: niedrig ? null : b, bumpScale: 2.4, roughness: 0.95 }); stammM.positionNode = wind;
  const sorten = { palme1: () => palme(1, 6.3, 1.9, !niedrig), palme2: () => palme(2, 7.4, 1.0, !niedrig), palme3: () => palme(3, 5.0, 2.5, !niedrig), fern1: () => palme(4, 6.8, 1.2, false), fern2: () => palme(5, 5.6, 1.9, false), banane: () => [null, banane(2)], farn: () => [null, farn(3)], strauch: () => [null, strauch(4, false, !niedrig)], bluete: () => [null, strauch(6, true, !niedrig)], busch: () => [null, strauch(9, false, false)], gras: () => [null, gras(5)] };
  let dreiecke = 0; const M = new THREE.Object3D(), gruppen = {}; // je Himmelsrichtung ein eigenes Bündel, damit nur gezeichnet wird, was man sieht
  for (const q of plaetze) (gruppen[(q[2] < 9 ? 'v' : q[2] < 24.5 ? 'h' : 'w') + (q[1] < 0 ? 'l' : 'r')] ??= []).push(q);
  for (const [name, f] of Object.entries(sorten)) {
    let geos; for (const [ecke, gruppe] of Object.entries(gruppen)) {
      let orte = gruppe.filter((q) => q[0] === name); if (niedrig) orte = orte.filter((q, i) => !q[5] && (!/gras|busch|farn/.test(name) || i % 3 === 0)); if (!orte.length) continue;
      (geos ??= f()).forEach((geo, k) => { if (!geo) return; const I = new THREE.InstancedMesh(geo, k ? laubM : stammM, orte.length); I.castShadow = ecke[0] !== 'w' && !/fern|gras/.test(name); I.receiveShadow = !/fern/.test(name); I.raycast = () => {};
        orte.forEach(([, x, z, s = 1, dreh], i) => { M.position.set(x, hoeheAn(x, z) - 0.05, z); M.rotation.y = dreh ?? i * 2.4 + x; M.scale.setScalar(s); M.updateMatrix(); I.setMatrixAt(i, M.matrix); }); I.computeBoundingSphere(); I.boundingSphere.radius += 1; szene.add(I); dreiecke += geo.index.count / 3 * orte.length; });
    }
  }
  return dreiecke;
}
// Ein abgefallener, trockener Wedel, der flach am Boden liegt
export function liegenderWedel() { const N = new Netz(); wedel(N, zufall(77), { ort: V(-1.1, 0.02, 0), dreh: 0, auf: 0.12, bogen: 0.2, lang: 2.2, paare: 24, fieder: 0.42, breite: 0.05, haengt: 0.08, alt: 0.85 }); const g = N.geometrie(); g.deleteAttribute('wehe'); return g; }
