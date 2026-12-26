// Gemeinsame Werkzeuge der 3D-Welt: Laden, gezeichneter Look, Umrisse.
import * as THREE from 'three';
const { Fn, output, screenCoordinate, luminance, sin, smoothstep, vec4, float, positionLocal, normalLocal, uniform } = THREE.TSL;

export const zeit = uniform(0);

// Liegt das Spiel als Einzeldatei vor, stecken die Dateien in window.__dateien (Data-URLs).
export const pfad = (p) => (window.__dateien && window.__dateien[p]) || new URL('../../' + p, import.meta.url).href;
export async function bytes(p) {
  const u = pfad(p);
  if (u.startsWith('data:')) { const s = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; }
  const r = await fetch(u); if (!r.ok) throw new Error(p + ' ' + r.status); return r.arrayBuffer();
}
const tl = new THREE.TextureLoader(), gl = new THREE.GLTFLoader();
export async function textur(name, wdh = 1, farbe = true) {
  const t = await tl.loadAsync(pfad('material/texturen/' + name + '.jpg'));
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(wdh, wdh); t.anisotropy = 4;
  if (farbe) t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
export async function modell(name) { return (await gl.parseAsync(await bytes('material/modelle/' + name + '.glb'), '')).scene; }

// Feine Schraffur in dunklen Flächen, wie mit der Feder gezeichnet
const schraffur = Fn(() => {
  const c = output, l = luminance(c.rgb), p = screenCoordinate;
  const a = smoothstep(0.35, 0.95, sin(p.x.add(p.y).mul(0.72))).mul(smoothstep(0.16, 0.03, l));
  const b = smoothstep(0.45, 0.95, sin(p.x.sub(p.y).mul(0.72))).mul(smoothstep(0.06, 0.005, l));
  return vec4(c.rgb.mul(float(1).sub(a.mul(0.38)).sub(b.mul(0.3))), c.a);
});
export const einstellung = { schraffur: true };
export function mat(o = {}) {
  const m = new THREE.MeshStandardNodeMaterial({ roughness: 0.85, metalness: 0, ...o });
  if (einstellung.schraffur) m.outputNode = schraffur();
  return m;
}
const tinte = {};
function tintenMat(d) {
  if (tinte[d]) return tinte[d];
  const m = new THREE.MeshBasicNodeMaterial({ color: 0x0b0d16, side: THREE.BackSide });
  m.positionNode = positionLocal.add(normalLocal.normalize().mul(d));
  return tinte[d] = m;
}
// Tintenumriss um alle Netze einer Gruppe
export function umriss(g, d = 0.022) {
  const liste = []; g.traverse((o) => { if (o.isMesh && !o.userData.ohneUmriss) liste.push(o); });
  for (const o of liste) { const s = Math.max(1e-4, o.getWorldScale(new THREE.Vector3()).x); const m = new THREE.Mesh(o.geometry, tintenMat(+(d / s).toFixed(4))); m.userData.ohneUmriss = true; m.raycast = () => {}; o.add(m); }
  return g;
}
export function schatten(g, wirft = true) { g.traverse((o) => { if (o.isMesh && o.material.side !== THREE.BackSide) { o.castShadow = wirft; o.receiveShadow = true; } }); return g; }
export function netz(geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const n = new THREE.Mesh(geo, m); n.position.set(x, y, z); n.rotation.set(rx, ry, rz); return n; }
export const kasten = (b, h, t) => new THREE.BoxGeometry(b, h, t);
export const kugel = (r, n = 20) => new THREE.SphereGeometry(r, n, Math.round(n * 0.7));
export const rohr = (r1, r2, h, n = 16) => new THREE.CylinderGeometry(r1, r2, h, n);
export const drehkoerper = (p, n = 28) => new THREE.LatheGeometry(p.map(([x, y]) => new THREE.Vector2(x, y)), n);
export function zufall(s) { return () => ((s = (s * 16807) % 2147483647) / 2147483647); }
export const klemme = (v, a, b) => Math.min(b, Math.max(a, v));
export const stufe = (a, b, v) => { const t = klemme((v - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export function malen(b, h, f) { const c = document.createElement('canvas'); c.width = b; c.height = h; f(c.getContext('2d'), b, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
