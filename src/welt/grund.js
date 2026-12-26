// Gemeinsame Werkzeuge der 3D-Welt: Laden, Werkstoffe, einfache Körper.
import * as THREE from 'three';
const { uniform } = THREE.TSL;

export const zeit = uniform(0);

// Liegt das Spiel als Einzeldatei vor, stecken die Dateien in window.__dateien (Data-URLs).
export const pfad = (p) => (window.__dateien && window.__dateien[p]) || new URL('../../' + p, import.meta.url).href;
export async function bytes(p) {
  const u = pfad(p);
  if (u.startsWith('data:')) { const s = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  const r = await fetch(u); if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer();
}
const tl = new THREE.TextureLoader(), gl = new THREE.GLTFLoader().setMeshoptDecoder(THREE.MeshoptDecoder);
export async function textur(name, wdh = 1, farbe = true) {
  const t = await tl.loadAsync(pfad('material/texturen/' + name + '.jpg'));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(wdh, wdh); t.anisotropy = 4;
  if (farbe) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export async function modellMitBewegung(name) { return gl.parseAsync(await bytes('material/modelle/' + name + '.glb'), ''); }
export const modell = async (name) => (await modellMitBewegung(name)).scene;

// Einheitlicher Werkstoff: Bilder geben zugleich das Relief der Oberfläche
export const einstellung = { relief: true };
export function mat(o = {}) {
  const m = new THREE.MeshStandardNodeMaterial({ roughness: 0.85, metalness: 0, ...o });
  if (einstellung.relief && o.map && o.map.image && !o.map.isCanvasTexture && !o.bumpMap) { m.bumpMap = o.map; m.bumpScale = 2.2; }
  return m;
}
export function schatten(g, wirft = true) { g.traverse((o) => { if (o.isMesh) { o.castShadow = wirft; o.receiveShadow = true; } }); return g; }
export function netz(geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.rotation.set(rx, ry, rz); return n; }
export const kasten = (b, h, t) => new THREE.BoxGeometry(b, h, t);
export const kugel = (r, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
export const rohr = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n);
export const drehkoerper = (p, n = 28) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
export function zufall(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
export const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
export const stufe = (a, b, v) => { const t = klemme((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function malen(b, h, f) { const c = document.createElement('canvas'); c.width = b; c.height = h; f(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }

// Bild aus Zahlen (0 bis 1), auf Wunsch kachelbar
export function daten(n, m, f, kachel = true) { const d = new Uint8Array(n * m * 4); for (let y = 0; y < m; y++) for (let x = 0; x < n; x++) { const c = f(x / n, y / m), i = (y * n + x) * 4; for (let k = 0; k < 4; k++) d[i + k] = klemme(c[k] ?? (k === 3 ? 1 : 0), 0, 1) * 255; } const t = new THREE.DataTexture(d, n, m); if (kachel) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }
// Weiches kachelbares Rauschen mit n Zellen je Kante, liefert 0 bis 1
export function rauschen(r, n) { const d = Array.from({ length: n * n }, () => r()), g = (x) => x * x * (3 - 2 * x), q = (a, b) => d[(((b % n) + n) % n) * n + (((a % n) + n) % n)]; return (x, y) => { const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y), u = g(X - i), v = g(Y - j); return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; }; }
