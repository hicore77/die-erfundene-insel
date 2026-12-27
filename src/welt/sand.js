// Sand mit Mulden und Windrippen, eingeritzte Zeichnungen und Fußspuren, die liegen bleiben.
import * as THREE from 'three';
import { mat, daten, klemme, stufe, zufall, rauschen, zeit } from './grund.js';
const { positionWorld, normalWorldGeometry, cameraViewMatrix, attribute, texture, uv, vec2, vec3, float, mix, smoothstep, sin, normalize, mx_noise_float, max, cameraPosition } = THREE.TSL;

// Höhenfeld (n mal n Werte) in ein Bild umrechnen: R und G Neigung, B Höhe, A Deckung
export function reliefBild(n, m, hoehe, staerke, deckung, kachel = false) {
  const h = new Float32Array(n * m); for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) h[y * n + x] = hoehe(x / n, y / m);
  const an = (x, y) => (kachel ? h[((y + m) % m) * n + (x + n) % n] : h[klemme(y, 0, m - 1) * n + klemme(x, 0, n - 1)]);
  return daten(n, m, (u, v) => { const x = Math.round(u * n), y = Math.round(v * m); return [0.5 - (an(x + 1, y) - an(x - 1, y)) * staerke * n / 128, 0.5 - (an(x, y + 1) - an(x, y - 1)) * staerke * n / 128, klemme(0.5 + an(x, y) * 0.5, 0, 1), deckung ? deckung(u, v, an(x, y)) : 1]; }, kachel);
}

// Kachelbares Sandrelief: flache Tritte, Buckel und feine Windrippen
export function sandRelief(n) {
  const r = zufall(41), grob = rauschen(r, 5), mittel = rauschen(r, 13), fein = rauschen(r, 47), koernig = rauschen(r, 101);
  const mulden = Array.from({ length: 34 }, () => [r(), r(), 0.025 + r() * 0.045, 0.35 + r() * 0.65]);
  return reliefBild(n, n, (x, y) => {
    let h = (grob(x, y) - 0.5) * 0.9 + (mittel(x, y) - 0.5) * 0.5 + (fein(x, y) - 0.5) * 0.2 + (koernig(x, y) - 0.5) * 0.07;
    const w = x * 2 + y * 15 + (grob(y, x) - 0.5) * 3.2 + (mittel(x, y) - 0.5) * 0.9; h += (Math.pow(Math.sin(w * Math.PI * 2) * 0.5 + 0.5, 1.6) - 0.4) * 0.17 * stufe(0.38, 0.66, grob(x + 0.3, y));
    for (const [mx, my, R, t] of mulden) { let dx = Math.abs(x - mx), dy = Math.abs(y - my); dx = Math.min(dx, 1 - dx); dy = Math.min(dy, 1 - dy); const q = (dx * dx + dy * dy) / (R * R); if (q < 5) h += t * (-0.42 * Math.exp(-q * 1.6) + 0.2 * Math.exp(-((Math.sqrt(q) - 1.35) ** 2) * 7)); }
    return h;
  }, 0.95, null, true);
}

// Wo Pflanzen stehen, liegt Laub statt Sand: ein Bild von oben, das nach dem Pflanzen gefüllt wird. R = Laub, G = Gras
const FELD = [-32, -20, 64, 72, 256];
export class Bewuchs {
  constructor() { const n = FELD[4]; this.d = new Uint8Array(n * n * 4); const t = this.bild = new THREE.DataTexture(this.d, n, n); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; }
  an(p) { return texture(this.bild, p.xz.sub(vec2(FELD[0], FELD[1])).div(vec2(FELD[2], FELD[3]))); }
  fuelle(plaetze) {
    const [x0, z0, b, h, n] = FELD, r = zufall(3), ra = rauschen(r, 40), weite = { strauch: 0.95, bluete: 0.9, busch: 1.25, fernbusch: 1.6, farn: 0.75, banane: 0.9, baum: 2.6, fernbaum: 2.8, winde: 0.5, gras: 0.42 };
    for (const [was, x, z, s = 1] of plaetze) { const R = (weite[was] ?? 0.85) * s * 1.5, g = was === 'gras', X = (x - x0) / b * n, Z = (z - z0) / h * n, q = R / b * n * 1.3; for (let j = Math.max(0, Z - q | 0); j < Math.min(n, Z + q); j++) for (let i = Math.max(0, X - q | 0); i < Math.min(n, X + q); i++) { const d = Math.hypot((i - X) / n * b, (j - Z) / n * h) / R, v = klemme((1 - d) * 1.35 * (0.6 + 0.8 * ra(i / n, j / n)), 0, 1), k = (j * n + i) * 4 + (g ? 1 : 0); this.d[k] = 255 - (255 - this.d[k]) * (1 - v * (g ? 0.55 : 0.8)); } }
    this.bild.needsUpdate = true;
  }
}

export function andererBoden(f, n, r) { farbe = f; neigung = n; rau = r; } // damit Fußspuren auch dort zum Untergrund passen
let farbe, neigung, rau; // gemeinsame Rechenschritte für Boden und alles, was in den Sand gedrückt ist
export function sandStoff({ sand, klippe, klippeN, laub, laubN, wiese }, bewuchs, niedrig) {
  const p = positionWorld, d = p.x.mul(0.55).add(p.z.mul(0.83)).add(3.2), n = mx_noise_float(p.xz.mul(0.5)), g = normalWorldGeometry, steil = float(1).sub(g.y), relief = sandRelief(niedrig ? 256 : 512), fern = p.sub(cameraPosition).length();
  const a = texture(relief, p.xz.mul(0.31)), b = texture(relief, vec2(p.x.mul(0.8).add(p.z.mul(0.6)), p.z.mul(0.8).sub(p.x.mul(0.6))).mul(0.117)), nass = smoothstep(1.35, 0.15, d.add(sin(p.x.mul(0.9).add(p.z.mul(0.5))).mul(0.25)));
  const korn = texture(sand, p.xz.mul(1.9)).r.mul(0.6).add(texture(sand, p.xz.mul(0.61)).r.mul(0.4)), fleck = texture(sand, p.xz.mul(0.07)).r.mul(0.35).add(0.8), kuhle = a.b.sub(0.5).mul(0.55).add(b.b.sub(0.5).mul(0.6)).add(0.98);
  let s = vec3(0.56, 0.385, 0.215).mul(korn.mul(1.25).sub(0.02)).mul(fleck).mul(kuhle);
  if (!niedrig) { const nah = smoothstep(9, 2.5, fern), k = texture(sand, p.zx.mul(5.3)).rgb; s = s.mul(mix(vec3(1), k.mul(1.9).sub(0.32), nah.mul(0.75))); } // einzelne Körner und Muschelsplitter aus der Nähe
  // Fels: Foto von zwei Seiten, darüber Moos, wo Regen hinkommt
  const gx = g.x.abs().add(0.001), gz = g.z.abs().add(0.001), seite = smoothstep(0.3, 0.7, gx.div(gx.add(gz))), u1 = p.xy.mul(vec2(0.2, 0.22)), u2 = p.zy.mul(vec2(0.2, 0.22)), roh = mix(texture(klippe, u1).rgb, texture(klippe, u2).rgb, seite), grau = roh.dot(vec3(0.3, 0.55, 0.15)); const kl = mix(vec3(grau), roh, 0.72).mul(vec3(0.84, 0.74, 0.6)).mul(korn.mul(0.5).add(0.68));
  // Waldboden und Wiese
  const m = bewuchs.an(p), fransen = korn.sub(0.45).mul(0.9).add(n.mul(0.25)), oben = smoothstep(2.3, 3.3, p.y.add(n.mul(0.6))), erdig = smoothstep(0.22, 0.58, max(m.r, oben.mul(0.9)).add(fransen.mul(0.5))), lb = texture(laub, p.xz.mul(0.42)).rgb, wi = texture(wiese, p.xz.mul(0.33)).rgb;
  const grasig = smoothstep(0.25, 0.75, m.g.add(oben.mul(n.mul(0.5).add(0.55))).add(fransen.mul(0.6))), erde = mix(lb.mul(vec3(0.62, 0.6, 0.55)), wi.mul(vec3(0.5, 0.56, 0.42)), grasig.mul(0.8)).mul(m.r.mul(-0.35).add(1.05));
  const fels = smoothstep(0.17, 0.3, steil.add(korn.sub(0.45).mul(0.2)));
  let nasserSand = s.mul(vec3(0.5, 0.5, 0.52));
  if (!niedrig) { const netz1 = texture(relief, p.xz.mul(0.35).add(vec2(zeit.mul(0.021), zeit.mul(0.013)))).b, netz2 = texture(relief, p.zx.mul(0.41).sub(vec2(zeit.mul(0.017), zeit.mul(0.024)))).b; nasserSand = nasserSand.mul(float(1).add(smoothstep(0.075, 0, netz1.sub(netz2).abs()).mul(smoothstep(0, -0.9, d)).mul(1.5))); } // Lichtnetz unter Wasser
  const moos = smoothstep(0.62, 0.36, steil).mul(smoothstep(0.35, 0.7, korn.add(n.mul(0.3)))).mul(smoothstep(0.8, 2.2, p.y));
  farbe = mix(mix(mix(s, nasserSand, nass), erde, erdig), mix(kl, wi.mul(vec3(0.34, 0.4, 0.26)), moos.mul(0.75)), fels); rau = mix(mix(float(0.96), float(0.16), nass), float(0.9), max(erdig, fels));
  const stark = mix(float(1.05), float(0.12), nass).mul(fels.oneMinus()).mul(erdig.mul(-0.6).add(1)); neigung = a.xy.sub(0.5).add(b.xy.sub(0.5).mul(1.15)).mul(stark);
  let N = g.add(vec3(neigung.x, 0, neigung.y));
  if (!niedrig) { const q = texture(laubN, p.xz.mul(0.42)).xy.sub(0.5).mul(erdig).mul(1.3).mul(fels.oneMinus()), f1 = texture(klippeN, u1).xy.sub(0.5), f2 = texture(klippeN, u2).xy.sub(0.5); N = N.add(vec3(q.x, 0, q.y.negate())).add(mix(vec3(f1.x, f1.y, 0), vec3(0, f2.y, f2.x), seite).mul(fels).mul(1.7)); }
  const st = mat({ roughness: 0.95, envMapIntensity: 0.8 }); st.colorNode = farbe; st.roughnessNode = rau; st.normalNode = zurKamera(N); return st;
}
export const zurKamera = (n) => normalize(cameraViewMatrix.transformDirection(normalize(n)));

// Vertiefung im Sand: gleicher Sand, nur eingedrückt. cs = Drehung als (cos, sin)
export function ritzStoff(bild, cs, tief, sx, sz) { // sx, sz: wohin die Bildachsen auf dem Boden zeigen
  const t = texture(bild, uv()), v = t.xy.sub(0.5).mul(vec2(sx * tief, sz * tief)), m = mat({ roughness: 0.95, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
  m.colorNode = farbe.mul(t.b.sub(0.5).mul(1.5).add(1)); m.roughnessNode = rau; m.opacityNode = t.a;
  m.normalNode = zurKamera(normalWorldGeometry.add(vec3(neigung.x, 0, neigung.y).mul(0.5)).add(vec3(v.x.mul(cs.x).add(v.y.mul(cs.y)), 0, v.y.mul(cs.x).sub(v.x.mul(cs.y))))); return m;
}

// Zeichnung auf einer Leinwand als Rillen im Sand (weiß = tief)
export function rillen(n, zeichne) {
  const c = document.createElement('canvas'); c.width = c.height = n; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, n, n); zeichne(g, n);
  const w = (px) => { const q = document.createElement('canvas'); q.width = q.height = n; const k = q.getContext('2d', { willReadFrequently: true }); k.filter = `blur(${px}px)`; k.drawImage(c, 0, 0); return k.getImageData(0, 0, n, n).data; }, eng = w(n / 380), weit = w(n / 110), r = zufall(9), ra = rauschen(r, 38);
  const an = (d, x, y) => d[(klemme(Math.round((1 - y) * n), 0, n - 1) * n + klemme(Math.round(x * n), 0, n - 1)) * 4] / 255;
  return reliefBild(n, n, (x, y) => (an(weit, x, y) * 0.75 - an(eng, x, y) * 1.05) * (0.65 + 0.6 * ra(x, y)), 1.0, (x, y) => klemme((an(weit, x, y) * 3 + an(eng, x, y)) * 1.3, 0, 1));
}

// Ein Schuhabdruck: Sohle, Absatz, aufgeworfener Rand
function abdruckBild() {
  const r = zufall(5), ra = rauschen(r, 9), fein = rauschen(r, 25), B = 0.3, L = 0.48; // Maße der Fläche in Metern
  const kapsel = (x, y, x0, y0, x1, y1, r0, r1) => { const dx = x1 - x0, dy = y1 - y0, t = klemme(((x - x0) * dx + (y - y0) * dy) / (dx * dx + dy * dy), 0, 1); return Math.hypot(x - x0 - dx * t, y - y0 - dy * t) - (r0 + (r1 - r0) * t); };
  const rand = (u, v) => { const x = (u - 0.5) * B + (ra(u, v) - 0.5) * 0.014, y = (v - 0.5) * L + (ra(v, u) - 0.5) * 0.014; return Math.min(kapsel(x, y, 0.004, 0.02, 0.006, 0.105, 0.04, 0.053), kapsel(x, y, 0.004, 0.02, 0, -0.06, 0.04, 0.037), kapsel(x, y, 0, -0.112, 0, -0.09, 0.042, 0.042)); };
  return reliefBild(96, 160, (u, v) => { const e = rand(u, v), y = (v - 0.5) * L, absatz = stufe(-0.066, -0.078, y); return -stufe(0.012, -0.014, e) * (0.72 + 0.28 * absatz + 0.14 * stufe(0.05, 0.12, y)) + 0.42 * Math.exp(-(((e - 0.022) / 0.013) ** 2)) * (0.5 + ra(u + 0.2, v)) + (fein(u, v) - 0.5) * 0.16; }, 1.1, (u, v) => stufe(0.062, 0.03, rand(u, v)));
}

export class Spuren {
  constructor(szene, hoehe, zahl) {
    this.hoehe = hoehe; this.zahl = zahl; this.liste = []; this.naechste = 0; const g = new THREE.PlaneGeometry(0.3, 0.48).rotateX(Math.PI / 2).rotateZ(Math.PI); // Spitze zeigt nach +z, Fläche nach oben
    this.richt = new THREE.InstancedBufferAttribute(new Float32Array(zahl * 2), 2); g.setAttribute('richt', this.richt); this.netz = new THREE.InstancedMesh(g, ritzStoff(abdruckBild(), attribute('richt', 'vec2'), 2.1, -1, 1), zahl);
    Object.assign(this.netz, { frustumCulled: false, receiveShadow: true, count: 0, raycast: () => {} }); szene.add(this.netz);
  }
  tritt(x, z, dreh, links) { // Fußmitte, Blickrichtung des Fußes, linker oder rechter Schuh
    const i = this.naechste % this.zahl, h = this.hoehe, e = 0.12, n = new THREE.Vector3(h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e)).normalize(), M = new THREE.Matrix4(), v = new THREE.Vector3(Math.sin(dreh), 0, Math.cos(dreh)); v.addScaledVector(n, -v.dot(n)).normalize();
    const s = new THREE.Vector3().crossVectors(n, v); M.makeBasis(s, n, v).setPosition(x, h(x, z) + 0.012, z); this.netz.setMatrixAt(i, M); this.richt.setXY(i, Math.cos(dreh), Math.sin(dreh));
    this.netz.instanceMatrix.needsUpdate = this.richt.needsUpdate = true; this.liste[i] = [+x.toFixed(2), +z.toFixed(2), +dreh.toFixed(2), links ? 1 : 0]; this.naechste++; this.netz.count = Math.min(this.zahl, this.naechste);
  }
  sichere() { const i = this.naechste % this.zahl; return this.naechste > this.zahl ? [...this.liste.slice(i), ...this.liste.slice(0, i)] : this.liste.slice(); } // älteste zuerst
  lade(l) { this.liste = []; this.naechste = 0; this.netz.count = 0; for (const t of (l || []).slice(-this.zahl)) this.tritt(...t); }
}
