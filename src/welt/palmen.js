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
  for (let k = 0; k <= S; k += 2) { const b = bahn[k], t = k / S, d = 0.042 * (1 - t * 0.85) * lang / 3.4, w = t * t; const l = N.punkt(b.p.clone().addScaledVector(seite, -d), b.oben, rippe, 0, t, w, ph), o = N.punkt(b.p.clone().addScaledVector(b.oben, d * 0.8), b.oben, rippe, 0.5, t, w, ph), re = N.punkt(b.p.clone().addScaledVector(seite, d), b.oben, rippe, 1, t, w, ph); if (last.length) { const [L, O, R] = last; N.flaeche(L, l, O); N.flaeche(l, o, O); N.flaeche(O, o, R); N.flaeche(o, re, R); } last.splice(0, 3, l, o, re); }
  for (let k = 0; k < paare; k++) for (const s of [-1, 1]) {
    const t = 0.1 + 0.9 * (k + 0.5 * r()) / paare; if (alt > 0.6 && r() < 0.3) continue;
    const { p, richt, oben } = an(t), l = fieder * Math.pow(Math.sin(Math.PI * klemme(0.12 + t * 0.84, 0, 1)), 0.6) * (0.85 + r() * 0.3), vor = 0.35 + t * 1.1, dreht = dreher * t;
    const S1 = seite.clone().multiplyScalar(s).addScaledVector(oben, s * dreht), ri = S1.clone().addScaledVector(richt, vor).addScaledVector(oben, 0.32 * (1 - t) - haengt * 0.15 + (r() - 0.5) * 0.24).normalize();
    const br = richt.clone().multiplyScalar(breite * (0.8 + r() * 0.4)), mitte = p.clone().addScaledVector(ri, l * 0.5), spitze = p.clone().addScaledVector(ri, l * 0.94).add(V(0, -l * haengt * (0.5 + r() * 0.5), 0)); mitte.y -= l * haengt * 0.14;
    const nn = br.clone().cross(ri).multiplyScalar(-s).normalize(); if (nn.y < 0) nn.multiplyScalar(-1); nn.addScaledVector(oben, 0.5).normalize();
    const ton = r(), c0 = misch(misch(GRUEN, HELL, ton * 0.6), TROCKEN, alt), c1 = misch(misch(HELL, GELB, ton * 0.5 + t * 0.2), TROCKEN, alt), w = t * t;
    const a = N.punkt(p.clone().addScaledVector(br, -0.35), nn, c0, 0, 0, w, ph), b = N.punkt(p.clone().addScaledVector(br, 0.35), nn, c0, 1, 0, w, ph), c = N.punkt(mitte.clone().addScaledVector(br, -0.5), nn, c0, 0, 0.5, w + 0.12, ph + t * 3), d = N.punkt(mitte.clone().addScaledVector(br, 0.5), nn, c0, 1, 0.5, w + 0.12, ph + t * 3), e = N.punkt(spitze, nn, c1, 0.5, 1, w + 0.32, ph + t * 3 + ton);
    N.flaeche(a, b, c); N.flaeche(b, d, c); N.flaeche(c, d, e);
  }
}

// Stamm mit Schwung und dickem Fuß, dazu Krone und Kokosnüsse
function palme(samen, h, neigung, fein) {
  const r = zufall(samen * 97 + 13), stamm = new Netz(), laub = new Netz(), dr = r() * 6.3, ri = V(Math.cos(dr), 0, Math.sin(dr)), ring = fein ? 10 : 6, S = fein ? 26 : 10;
  const bahn = (t) => ri.clone().multiplyScalar(neigung * (Math.pow(t, 1.7) * 1.15 - 0.15 * t * t * t)).add(V(0.12 * Math.sin(t * 5 + samen), t * h, 0.1 * Math.sin(t * 4)));
  for (let k = 0; k <= S; k++) { const t = k / S, m = bahn(t), rad = (0.125 + 0.05 * (1 - t) + 0.13 * Math.exp(-t * 16)) * (1 + (fein ? 0.03 * (k % 2) : 0)); for (let j = 0; j <= ring; j++) { const a = j / ring * Math.PI * 2, n = V(Math.cos(a), 0.05, Math.sin(a)); stamm.punkt(m.clone().addScaledVector(n, rad), n, [1, 1, 1], j / ring * 2, t * h * 0.55, t * t * 0.12, samen); if (k && j < ring) { const o = k * (ring + 1) + j, u = o - ring - 1; stamm.flaeche(u, o, u + 1); stamm.flaeche(o, o + 1, u + 1); } } }
  const kopf = bahn(1), n = fein ? 23 : 15;
  for (let k = 0; k < n; k++) { const t = k / n; // junge Wedel stehen, alte hängen
    wedel(laub, r, { ort: kopf.clone().add(V(0, 0.12 - t * 0.2, 0)), dreh: k * 2.39996 + r() * 0.3, auf: 1.35 - t * 1.75, bogen: 1.15 + t * 0.55 + r() * 0.35, lang: (2.5 + r() * 0.7) * (0.72 + 0.28 * Math.sin(Math.PI * (0.2 + t * 0.7))) * h / 6.2 * 0.95 + 0.4, paare: fein ? 34 : 15, fieder: 0.62, breite: fein ? 0.052 : 0.1, haengt: 0.45 + t * 0.55, alt: t > 0.9 ? 0.95 : t > 0.8 ? 0.35 : 0 }); }
  if (fein) for (let k = 0; k < 7; k++) { const g = new THREE.SphereGeometry(0.115, 9, 7), a = k * 0.9 + r(), o = kopf.clone().add(V(Math.cos(a) * 0.2, -0.16 - (k % 3) * 0.1, Math.sin(a) * 0.2)), b0 = laub.p.length / 3, P = g.attributes.position; const c = k % 3 ? [0.16, 0.17, 0.04] : [0.17, 0.09, 0.04]; for (let i = 0; i < P.count; i++) { const n = V(P.getX(i), P.getY(i), P.getZ(i)); laub.punkt(o.clone().add(V(n.x, n.y * 1.25, n.z)), n.normalize(), c, 0.5, 0, 0.0, 0); } for (const i of g.index.array) laub.i.push(b0 + i); }
  return [stamm.geometrie(), laub.geometrie()];
}

// Breites Blatt mit Mittelrippe (Banane, Sträucher)
function blatt(N, r, { ort, dreh, auf, bogen, lang, breit, teile = 9, stiel = 0.18, risse = 0.5, farbe = 0 }) {
  const sicht = V(Math.cos(dreh), 0, Math.sin(dreh)), seite = V(-Math.sin(dreh), 0, Math.cos(dreh)), ph = r() * 6.3, q = ort.clone(); let alt = null; const kipp = (r() - 0.5) * 0.5;
  for (let k = 0; k <= teile; k++) {
    const t = k / teile, win = auf - bogen * Math.pow(t, 1.4), ri = sicht.clone().multiplyScalar(Math.cos(win)).add(V(0, Math.sin(win), 0)), oben = seite.clone().cross(ri), x = klemme((t - stiel) / (1 - stiel), 0, 1), b = t < stiel ? 0.012 : breit * Math.pow(Math.sin(Math.PI * Math.pow(x, 0.75) * 0.98 + 0.03), 0.7);
    const sr = seite.clone().addScaledVector(oben, kipp), w = t * t * 0.8, c = misch(GRUEN, HELL, 0.25 + 0.5 * r() + farbe), cm = misch(HELL, GELB, 0.35), fall = b * (0.25 + t * 0.4);
    const P = (s) => N.punkt(q.clone().addScaledVector(sr, s * b * (1 - risse * r() * 0.35)).addScaledVector(oben, b * 0.28 * (1 - t) - fall), oben.clone().addScaledVector(sr, s * -0.35).normalize(), c, s * 0.5 + 0.5, t, w + 0.1, ph + s);
    const l = P(-1), m = N.punkt(q.clone(), oben, cm, 0.5, t, w, ph), re = P(1); if (alt) { const [L, M, R] = alt; N.flaeche(L, l, M); N.flaeche(l, m, M); N.flaeche(M, m, R); N.flaeche(m, re, R); } alt = [l, m, re]; q.addScaledVector(ri, lang / teile);
  }
}
function banane(samen) { const N = new Netz(), r = zufall(samen * 71 + 5); for (let s = 0; s < 3; s++) { const o = V((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7), h = 0.7 + r() * 0.8; for (let k = 0; k < 6; k++) { const a = k / 6 * 6.283; N.punkt(o.clone().add(V(Math.cos(a) * 0.09, 0, Math.sin(a) * 0.09)), V(Math.cos(a), 0, Math.sin(a)), [0.16, 0.17, 0.06], 0, 0, 0, 0); N.punkt(o.clone().add(V(Math.cos(a) * 0.05, h, Math.sin(a) * 0.05)), V(Math.cos(a), 0, Math.sin(a)), [0.17, 0.24, 0.07], 0, 1, 0.05, 0); } const b = N.p.length / 3 - 12; for (let k = 0; k < 6; k++) { const n = (k + 1) % 6; N.flaeche(b + k * 2, b + k * 2 + 1, b + n * 2); N.flaeche(b + k * 2 + 1, b + n * 2 + 1, b + n * 2); }
  for (let k = 0; k < 8; k++) blatt(N, r, { ort: o.clone().add(V(0, h, 0)), dreh: k * 2.4 + r(), auf: 1.35 - k * 0.11, bogen: 1.1 + r() * 0.8, lang: 1.25 + r() * 0.65, breit: 0.2 + r() * 0.06, teile: 12, risse: 1.3 }); } return N.geometrie(); }
function farn(samen) { const N = new Netz(), r = zufall(samen * 53 + 3); for (let k = 0; k < 15; k++) wedel(N, r, { ort: V((r() - 0.5) * 0.12, 0.02, (r() - 0.5) * 0.12), dreh: k * 2.4 + r() * 0.4, auf: 1.25 - k * 0.045, bogen: 1.2 + r() * 0.5, lang: 0.95 + r() * 0.45, paare: 17, fieder: 0.24, breite: 0.045, haengt: 0.3 }); return N.geometrie(); }
function strauch(samen, blueten) { const N = new Netz(), r = zufall(samen * 41 + 9); for (let k = 0; k < 190; k++) { const a = r() * 6.283, y = Math.pow(r(), 0.8), R = 0.62 * Math.sqrt(1 - y * y * 0.85) * (0.75 + r() * 0.3), o = V(Math.cos(a) * R, y * 0.85, Math.sin(a) * R); blatt(N, r, { ort: o, dreh: a + (r() - 0.5) * 1.6, auf: 0.2 + y * 0.9 - r() * 0.5, bogen: 0.7, lang: 0.2 + r() * 0.12, breit: 0.055 + r() * 0.03, teile: 3, risse: 0, stiel: 0.05, farbe: -0.25 + y * 0.35 }); }
  if (blueten) for (let k = 0; k < 13; k++) { const a = r() * 6.283, y = 0.25 + r() * 0.7, R = 0.68 * Math.sqrt(1 - y * y * 0.85), o = V(Math.cos(a) * R, y * 0.9, Math.sin(a) * R), aus = V(Math.cos(a), 0.6, Math.sin(a)).normalize(), u = aus.clone().cross(V(0, 1, 0)).normalize(), v = u.clone().cross(aus), m = N.punkt(o, aus, [0.45, 0.02, 0.06], 0.5, 0.5, 0.1, a); const rand = []; for (let j = 0; j < 10; j++) { const w = j / 10 * 6.283, q = j % 2 ? 0.045 : 0.085; rand.push(N.punkt(o.clone().addScaledVector(u, Math.cos(w) * q).addScaledVector(v, Math.sin(w) * q).addScaledVector(aus, 0.03), aus, [0.62, 0.06, 0.09], 0, 0, 0.1, a)); } rand.forEach((x, j) => N.flaeche(m, x, rand[(j + 1) % 10])); }
  return N.geometrie(); }
function gras(samen) { const N = new Netz(), r = zufall(samen * 29 + 1); for (let k = 0; k < 46; k++) { const a = r() * 6.283, o = V(Math.cos(a) * r() * 0.16, 0, Math.sin(a) * r() * 0.16), h = 0.2 + r() * 0.3, aus = V(Math.cos(a), 0, Math.sin(a)), s = V(-aus.z, 0, aus.x).multiplyScalar(0.008), b = 0.1 + r() * 0.28, n = V(aus.x * 0.3, 1, aus.z * 0.3).normalize(), c = misch([0.13, 0.17, 0.05], [0.4, 0.36, 0.17], r()), ph = r() * 6;
  const A = N.punkt(o.clone().sub(s), n, c, 0, 0, 0, ph), B = N.punkt(o.clone().add(s), n, c, 1, 0, 0, ph), m = o.clone().addScaledVector(aus, b * 0.35).add(V(0, h * 0.62, 0)), C = N.punkt(m.clone().sub(s), n, c, 0, 0.5, 0.2, ph), D = N.punkt(m.clone().add(s), n, c, 1, 0.5, 0.2, ph), E = N.punkt(o.clone().addScaledVector(aus, b).add(V(0, h * 0.9, 0)), n, c, 0.5, 1, 0.55, ph); N.flaeche(A, B, C); N.flaeche(B, D, C); N.flaeche(C, D, E); } return N.geometrie(); }

const rinde = () => malen(256, 512, (g) => { const r = zufall(8); g.fillStyle = '#8d8172'; g.fillRect(0, 0, 256, 512);
  for (let i = 0; i < 2600; i++) { g.fillStyle = r() < 0.5 ? 'rgba(50,40,30,.16)' : 'rgba(205,190,165,.14)'; g.fillRect(r() * 256, r() * 512, 1 + r() * 2, 8 + r() * 34); }
  for (let y = 0; y < 512; y += 32) { g.lineWidth = 5; g.strokeStyle = 'rgba(48,38,28,.5)'; g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + 6 + 4 * Math.sin(x * Math.PI / 64 + y)); g.stroke(); g.lineWidth = 4; g.strokeStyle = 'rgba(190,175,150,.22)'; g.beginPath(); for (let x = 0; x <= 256; x += 16) g.lineTo(x, y + 12 + 4 * Math.sin(x * Math.PI / 64 + y)); g.stroke(); } });

export function pflanzen(szene, plaetze, hoeheAn, guete, mond) {
  const niedrig = guete === 'niedrig', w = attribute('wehe', 'vec2'), t = zeit, p = positionWorld;
  const boe = sin(t.mul(0.7).add(p.x.mul(0.18)).add(p.z.mul(0.12))).mul(0.5).add(0.6);
  const wind = positionLocal.add(vec3(sin(t.mul(1.3).add(w.y)).mul(0.12).add(boe.mul(0.13)), sin(t.mul(1.7).add(w.y.mul(1.7))).mul(0.11), cos(t.mul(1.1).add(w.y)).mul(0.1)).mul(w.x)).add(vec3(sin(t.mul(5.3).add(w.y.mul(4))), cos(t.mul(4.7).add(w.y.mul(3))), 0).mul(w.x.mul(0.014)));
  const laubM = mat({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.68, envMapIntensity: 0.6 }); laubM.positionNode = wind; laubM.normalNode = normalViewGeometry;
  // Mondlicht scheint durch die Blätter
  const m = vec3(...mond.clone().normalize().toArray()), durch = pow(max(dot(normalize(p.sub(cameraPosition)), m), 0), 5); laubM.emissiveNode = vertexColor().rgb.mul(durch.mul(0.55).add(0.03)).mul(vec3(0.75, 0.95, 0.8));
  const b = rinde(); b.wrapS = b.wrapT = THREE.RepeatWrapping; const stammM = mat({ map: b, bumpMap: niedrig ? null : b, bumpScale: 1.6, roughness: 0.92 }); stammM.positionNode = wind;
  const sorten = { palme1: () => palme(1, 6.3, 1.9, !niedrig), palme2: () => palme(2, 7.4, 1.0, !niedrig), palme3: () => palme(3, 5.0, 2.5, !niedrig), fern1: () => palme(4, 6.8, 1.2, false), fern2: () => palme(5, 5.6, 1.9, false), banane: () => [null, banane(2)], farn: () => [null, farn(3)], strauch: () => [null, strauch(4)], bluete: () => [null, strauch(6, true)], gras: () => [null, gras(5)] };
  let dreiecke = 0; const M = new THREE.Object3D();
  for (const [name, f] of Object.entries(sorten)) {
    let orte = plaetze.filter((q) => q[0] === name); if (niedrig) orte = orte.filter((q, i) => !q[5] && (name !== 'gras' || i % 3 === 0)); if (!orte.length) continue;
    f().forEach((geo, k) => { if (!geo) return; const I = new THREE.InstancedMesh(geo, k ? laubM : stammM, orte.length); I.castShadow = !/fern|gras/.test(name); I.receiveShadow = !/fern/.test(name); I.frustumCulled = false; I.raycast = () => {};
      orte.forEach(([, x, z, s = 1, dreh], i) => { M.position.set(x, hoeheAn(x, z) - 0.05, z); M.rotation.y = dreh ?? i * 2.4 + x; M.scale.setScalar(s); M.updateMatrix(); I.setMatrixAt(i, M.matrix); }); szene.add(I); dreiecke += geo.index.count / 3 * orte.length; });
  }
  return dreiecke;
}
