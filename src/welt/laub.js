// Laub aus fotografierten Zweigen: Jeder Zweig ist eine gebogene Fläche, viele davon ergeben Sträucher, Kronen und Dickicht.
import * as THREE from 'three';
import { mat, zufall, klemme, zeit, pfad } from './grund.js';
const { positionLocal, positionWorld, normalViewGeometry, attribute, texture, uv, vec2, vec3, float, sin, cos, dot, normalize, cameraPosition, max, min, pow, log2, dFdx, dFdy, vertexColor, positionViewDirection } = THREE.TSL;
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// Blätter sind von beiden Seiten zu sehen. Zeigt die Lichtrichtung vom Betrachter weg, wird sie ihm so weit zugedreht, dass kein falscher Glanz entsteht.
export const blattNormale = () => normalize(normalViewGeometry.add(positionViewDirection.mul(max(float(0.45).sub(dot(normalViewGeometry, positionViewDirection)), 0))));
let bild; // Bildpunkte bleiben im Speicher, die Textur entsteht je Ort neu
export async function ladeLaub(niedrig) {
  if (!bild) {
    const i = new Image(); i.src = pfad('material/texturen/zweig.webp'); await i.decode(); const n = niedrig ? 512 : 768, c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.translate(0, n); g.scale(1, -1); g.drawImage(i, 0, 0, n, n);
    const d = g.getImageData(0, 0, n, n).data; for (let k = 0; k < d.length; k += 4) if (d[k + 3] < 40) { const q = d[k + 3] / 40; d[k] = d[k] * q + 58 * (1 - q); d[k + 1] = d[k + 1] * q + 112 * (1 - q); d[k + 2] = d[k + 2] * q + 22 * (1 - q); } bild = [new Uint8Array(d.buffer), n]; // unsichtbare Punkte grün füllen, sonst bekommen die Blätter dunkle Säume
  }
  const t = new THREE.DataTexture(bild[0], bild[1], bild[1]); t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = niedrig ? 2 : 6; t.needsUpdate = true; return t;
}

export function laubStoff(bildT, mond, niedrig) {
  const w = attribute('wehe', 'vec2'), t = zeit, p = positionWorld, m = mat({ vertexColors: true, side: THREE.DoubleSide, roughness: 0.86, envMapIntensity: 0.35, alphaTest: 0.4 }); m.alphaToCoverage = !niedrig;
  const boe = sin(t.mul(0.7).add(p.x.mul(0.18)).add(p.z.mul(0.12))).mul(0.5).add(0.6);
  m.positionNode = positionLocal.add(vec3(sin(t.mul(1.1).add(w.y)).mul(0.05).add(boe.mul(0.06)), sin(t.mul(2.3).add(w.y.mul(3))).mul(0.035), cos(t.mul(1.3).add(w.y.mul(1.4))).mul(0.05)).mul(w.x));
  const b = texture(bildT, uv()), s = uv().mul(bild[1]), stufe = max(log2(max(dot(dFdx(s), dFdx(s)), dot(dFdy(s), dFdy(s)))).mul(0.5), 0); m.opacityNode = min(b.a.mul(stufe.mul(0.28).add(1)), 1); // kleine Abbilder verlieren sonst Blätter
  m.colorNode = b.rgb.mul(vertexColor().rgb); m.normalNode = blattNormale();
  const zumMond = vec3(...mond.clone().normalize().toArray()), durch = pow(max(dot(normalize(p.sub(cameraPosition)), zumMond), 0), 4); m.emissiveNode = b.rgb.mul(vertexColor().rgb).mul(durch.mul(0.7).add(0.025)).mul(vec3(0.8, 1, 0.75)); // Mond scheint durch die Blätter
  return m;
}

class Zweige {
  constructor() { this.p = []; this.n = []; this.c = []; this.u = []; this.w = []; this.i = []; }
  // ort = Astansatz, aus = Wuchsrichtung, kern = Mitte der Pflanze (für die Lichtrichtung)
  zweig(r, ort, aus, lang, kern, ton, haengt = 0.25, teile = 2) {
    const b = V(r() - 0.5, r() - 0.5, r() - 0.5).cross(aus).normalize(), n = aus.clone().cross(b).normalize(), ph = r() * 6.3, o = this.p.length / 3, s = lang * 0.72, spiegel = r() < 0.5;
    for (let j = 0; j <= teile; j++) for (let k = 0; k <= teile; k++) {
      const u = k / teile, v = j / teile, vor = (u + v) * s * 0.707, quer = (u - v) * s * 0.707, q = ort.clone().addScaledVector(aus, vor).addScaledVector(b, quer).addScaledVector(n, -0.22 * Math.abs(quer) + 0.1 * vor); q.y -= haengt * vor * vor / lang;
      const N = q.clone().sub(kern).normalize().multiplyScalar(0.8).addScaledVector(n, 0.32 * (n.y < 0 ? -1 : 1)).add(V(0, 0.22, 0)).normalize(), h = 0.62 + 0.38 * klemme((u + v) / 1.4, 0, 1);
      this.p.push(q.x, q.y, q.z); this.n.push(N.x, N.y, N.z); this.c.push(ton[0] * h, ton[1] * h, ton[2] * h); this.u.push(spiegel ? v : u, spiegel ? u : v); this.w.push(0.25 + (u + v) * 0.5, ph);
      if (j && k) { const e = o + j * (teile + 1) + k; this.i.push(e - teile - 2, e - teile - 1, e - 1, e - teile - 1, e, e - 1); }
    }
  }
  geometrie() { const F = THREE.Float32BufferAttribute, g = new THREE.BufferGeometry(); g.setAttribute('position', new F(this.p, 3)); g.setAttribute('normal', new F(this.n, 3)); g.setAttribute('color', new F(this.c, 3)); g.setAttribute('uv', new F(this.u, 2)); g.setAttribute('wehe', new F(this.w, 2)); g.setIndex(this.i); return g; }
}
const TOENE = [[0.42, 0.52, 0.36], [0.5, 0.6, 0.34], [0.32, 0.45, 0.34], [0.62, 0.62, 0.34]];
// Ein Ballen Laub: außen dicht und hell, innen dunkel
function ballen(Z, r, mitte, rx, ry, zahl, lang, dunkel = 1, unten = -0.15) {
  for (let k = 0; k < zahl; k++) {
    const a = k * 2.39996 + r() * 0.6, y = unten + (1 - unten) * Math.pow((k + r()) / zahl, 0.8), q = Math.sqrt(Math.max(0.03, 1 - y * y)), aus = V(Math.cos(a) * q, y * 0.85 + 0.12, Math.sin(a) * q).add(V((r() - 0.5) * 0.7, (r() - 0.4) * 0.6, (r() - 0.5) * 0.7)).normalize(), tief = r() < 0.3 ? 0.1 : 0.45;
    const o = mitte.clone().add(V(Math.cos(a) * q * rx * tief, y * ry * tief, Math.sin(a) * q * rx * tief)), t = TOENE[r() * 4 | 0], h = dunkel * (0.55 + 0.45 * klemme(y + 0.35, 0, 1)) * (tief < 0.2 ? 0.65 : 1) * (0.85 + r() * 0.3);
    Z.zweig(r, o, aus, lang * (0.8 + r() * 0.4) * (tief < 0.2 ? 1.1 : 1), mitte, t.map((x) => x * h), 0.22 + r() * 0.3);
  }
}
export function strauch(samen, fein, blueten) {
  const Z = new Zweige(), r = zufall(samen * 41 + 9); ballen(Z, r, V(0, 0.3, 0), 0.55, 0.6, fein ? 38 : 15, 0.62, 1, -0.05);
  return blueten ? [Z.geometrie(), bluete(r, 0.62, 0.3, 0.62, fein ? 13 : 7)] : [Z.geometrie()];
}
// Blüten sitzen als eigene kleine Netze außen auf dem Strauch
function bluete(r, rx, my, ry, zahl) {
  const P = [], N = [], C = [], I = []; for (let k = 0; k < zahl; k++) { const a = r() * 6.283, y = 0.1 + r() * 0.75, q = Math.sqrt(1 - y * y), aus = V(Math.cos(a) * q, y + 0.2, Math.sin(a) * q).normalize(), o = V(Math.cos(a) * q * rx, my + y * ry, Math.sin(a) * q * rx).multiplyScalar(1.02), u = aus.clone().cross(V(0, 1, 0)).normalize(), v = u.clone().cross(aus), gr = 0.05 + r() * 0.025, rot = r() < 0.75 ? [0.62, 0.04, 0.09] : [0.75, 0.3, 0.12];
    for (let b = 0; b < 5; b++) { const w = b / 5 * 6.283 + a, i = P.length / 3; for (const [dw, q2, h, f] of [[0, 0.1, 0, 0.35], [-0.5, 0.75, 0.35, 0.9], [0, 1.15, 0.2, 1.1], [0.5, 0.75, 0.35, 0.9]]) { const x = o.clone().addScaledVector(u, Math.cos(w + dw) * q2 * gr).addScaledVector(v, Math.sin(w + dw) * q2 * gr).addScaledVector(aus, h * gr); P.push(x.x, x.y, x.z); N.push(aus.x, aus.y, aus.z); C.push(...rot.map((c) => c * f)); } I.push(i, i + 1, i + 2, i, i + 2, i + 3); } }
  const F = THREE.Float32BufferAttribute, g = new THREE.BufferGeometry(); g.setAttribute('position', new F(P, 3)); g.setAttribute('normal', new F(N, 3)); g.setAttribute('color', new F(C, 3)); g.setIndex(I); return g;
}
export function dickicht(samen, fein) { // mannshohes Buschwerk aus mehreren Ballen
  const Z = new Zweige(), r = zufall(samen * 31 + 4); for (const [x, y, z, q] of [[0, 0.55, 0, 0.8], [0.62, 0.35, 0.25, 0.6], [-0.55, 0.4, 0.35, 0.62], [0.1, 0.35, -0.6, 0.6]]) ballen(Z, r, V(x, y, z), q * 0.7, q * 0.75, Math.round((fein ? 22 : 9) * q), 0.95 * (0.7 + q * 0.4), 0.9, -0.1); return Z.geometrie();
}
export function kriecher(samen, fein) { // Strandwinde: flache Ranken auf dem Sand
  const Z = new Zweige(), r = zufall(samen * 17 + 2); for (let k = 0, n = fein ? 15 : 7; k < n; k++) { const a = k * 2.4 + r(), q = r() * 0.5; const o = V(Math.cos(a) * q, 0.045 + r() * 0.05, Math.sin(a) * q), t = TOENE[r() * 3 | 0]; Z.zweig(r, o, V(Math.cos(a + r() - 0.5), 0.1 + r() * 0.12, Math.sin(a + r() - 0.5)).normalize(), 0.5 + r() * 0.35, V(Math.cos(a) * q, -2, Math.sin(a) * q), t.map((x) => x * (0.75 + r() * 0.35)), 0.16); } return Z.geometrie();
}
// Ausladender Laubbaum: Stamm mit Ästen, darüber Laubballen
export function baum(samen, fein) {
  const r = zufall(samen * 67 + 21), Z = new Zweige(), P = [], N = [], U = [], C = [], W = [], I = [], ring = fein ? 8 : 5;
  const ast = (von, bis, r0, r1, bauch) => { const S = fein ? 7 : 4, m = von.clone().lerp(bis, 0.5).add(bauch), k = new THREE.QuadraticBezierCurve3(von, m, bis), l = von.distanceTo(bis); for (let i = 0; i <= S; i++) { const t = i / S, q = k.getPoint(t), T = k.getTangent(t), s = V(1, 0, 0.01).cross(T).normalize(), b = s.clone().cross(T), rad = r0 + (r1 - r0) * t; for (let j = 0; j <= ring; j++) { const a = j / ring * 6.2832, n = s.clone().multiplyScalar(Math.cos(a)).addScaledVector(b, Math.sin(a)), wulst = 1 + (r0 > 0.2 ? 0.28 * Math.max(0, Math.sin(a * 4 + samen)) * Math.exp(-t * 5) : 0); P.push(q.x + n.x * rad * wulst, q.y + n.y * rad * wulst, q.z + n.z * rad * wulst); N.push(n.x, n.y, n.z); U.push(j / ring * Math.max(1, Math.round(rad * 9)), t * l * 0.5); C.push(0.75, 0.72, 0.68); W.push(0, 0); if (i && j) { const e = P.length / 3 - 1, o = e - ring - 1; I.push(o - 1, e - 1, o, o, e - 1, e); } } } };
  const h = 3.1 + r() * 0.8, gabel = V((r() - 0.5) * 0.9, h, (r() - 0.5) * 0.9); ast(V(0, -0.25, 0), gabel, 0.34, 0.2, V((r() - 0.5) * 0.7, 0, (r() - 0.5) * 0.7));
  const kronen = []; for (let k = 0; k < 6; k++) { const a = k * 2.4 + r(), q = k ? 1.5 + r() * 1.1 : 0.2, e = gabel.clone().add(V(Math.cos(a) * q, k ? 0.9 + r() * 1.3 : 2.3, Math.sin(a) * q)); ast(gabel.clone().lerp(V(0, 0, 0), r() * 0.12), e, 0.13, 0.05, V(0, 0.15 + r() * 0.3, 0)); kronen.push(e); }
  for (const e of kronen) ballen(Z, r, e.clone().add(V(0, 0.25, 0)), 1.25, 0.8, fein ? 26 : 10, 1.45, 0.95, -0.35);
  const F = THREE.Float32BufferAttribute, g = new THREE.BufferGeometry(); g.setAttribute('position', new F(P, 3)); g.setAttribute('normal', new F(N, 3)); g.setAttribute('uv', new F(U, 2)); g.setAttribute('color', new F(C, 3)); g.setAttribute('wehe', new F(W, 2)); g.setIndex(I); return [g, Z.geometrie()];
}
