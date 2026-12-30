// Herr Strich: ein lebensgroßes Strichmännchen aus Tusche. Jede Linie gibt es in drei leicht verschiedenen Fassungen, die sich abwechseln, damit er zittert wie frisch gezeichnet.
import * as THREE from 'three';
import { netz, kugel, zufall, klemme, stufe } from './grund.js';
import { G } from './teile.js';

const V = (x, y) => new THREE.Vector3(x, y, 0);
export function baueStrich() {
  const tusche = new THREE.MeshBasicMaterial({ color: 0x100e16 }), papier = new THREE.MeshBasicMaterial({ color: 0xf3ead4, side: THREE.BackSide }), fassungen = [];
  // Linie durch Punkte, mit hellem Rand wie ausgeschnitten; an: Gruppe, dick: Strichstärke
  const linie = (an, punkte, dick = 0.026, zu = false, samen = 1) => { for (let f = 0; f < 3; f++) { const r = zufall(samen * 131 + f * 977 + 7), z = 0.014, l = punkte.map(([x, y], i) => V(x + (r() - 0.5) * z * (i && i < punkte.length - 1 ? 1.4 : 0.4), y + (r() - 0.5) * z)), k = new THREE.CatmullRomCurve3(l, zu), n = zu ? 34 : punkte.length * 6, g = G(netz(new THREE.TubeGeometry(k, n, dick, 6, zu), tusche), netz(new THREE.TubeGeometry(k, n, dick + 0.016, 6, zu), papier)); if (!zu) for (const p of [l[0], l.at(-1)]) g.add(netz(kugel(dick, 8), tusche, p.x, p.y), netz(kugel(dick + 0.016, 8), papier, p.x, p.y)); g.userData.f = f; (fassungen[f] ??= []).push(g); an.add(g); } };
  const kreis = (x, y, r, n = 9, w = 0.05) => Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + 1.2, q = r * (1 + w * Math.sin(a * 2 + 1)); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
  const obj = G(), leib = G(), kopf = G(), arme = [G(), G()], beine = [G(), G()], haende = [G(), G()], mund = G(); obj.add(leib);
  linie(leib, [[0, 0.82], [0.02, 1.05], [-0.01, 1.28], [0, 1.42]], 0.028, false, 2);
  linie(kopf, kreis(0, 0.21, 0.2), 0.026, true, 3); const flaeche = netz(new THREE.CircleGeometry(0.2, 28), new THREE.MeshBasicMaterial({ color: 0xf3ead4, side: THREE.DoubleSide }), 0, 0.21, -0.004); kopf.add(flaeche);
  const augen = [-1, 1].map((s) => netz(kugel(0.026, 10), tusche, s * 0.07, 0.25, 0.012)); kopf.add(...augen); const lippe = netz(kugel(0.055, 14), tusche, 0, 0, 0); lippe.scale.set(1.15, 0.16, 0.25); mund.add(lippe); mund.position.set(0, 0.13, 0.012); kopf.add(mund); kopf.position.set(0, 1.42, 0); leib.add(kopf);
  [-1, 1].forEach((s, i) => {
    linie(arme[i], [[0, 0], [s * 0.05, -0.2], [s * 0.03, -0.38], [s * 0.07, -0.55]], 0.023, false, 5 + i); arme[i].position.set(0, 1.3, 0); leib.add(arme[i]);
    linie(beine[i], [[0, 0], [s * 0.05, -0.28], [s * 0.04, -0.55], [s * 0.1, -0.8], [s * 0.2, -0.8]], 0.026, false, 8 + i); beine[i].position.set(0, 0.82, 0); leib.add(beine[i]);
    const finger = [6, 5][i]; for (let k = 0; k < finger; k++) { const a = -1.57 + s * 0.12 + (k / (finger - 1) - 0.5) * 2.5; linie(haende[i], [[0, 0], [Math.cos(a) * 0.075, Math.sin(a) * 0.075], [Math.cos(a) * 0.15, Math.sin(a) * 0.15]], 0.012, false, 20 + i * 9 + k); } haende[i].position.set(s * 0.07, -0.55, 0); haende[i].visible = false; arme[i].add(haende[i]);
  });
  const f = { obj, leib, haende, redet: 0, geht: 0, pegel: null, t: 0, w: 0, winkt: 9, zieht: 0, hebt: 0, zu: null, tempo: 1.6,
    bewege(dt) {
      this.t += dt; this.winkt += dt; const t = this.t, r = klemme(this.redet, 0, 1), p = this.pegel ?? Math.max(0, Math.sin(t * 13) * 0.6 + Math.sin(t * 7.7) * 0.4); this.w += (p * r - this.w) * Math.min(1, dt * 18);
      const j = Math.floor(t * 5.5) % 3; if (j !== this.j) { this.j = j; fassungen.forEach((l, i) => l.forEach((g) => { g.visible = i === j; })); }
      lippe.scale.y = 0.16 + this.w * 0.75; const zu = Math.max(0, Math.sin(t * 0.8)) ** 50; augen.forEach((a) => { a.scale.y = 1 - 0.85 * zu; }); kopf.rotation.z = Math.sin(t * 0.7) * 0.05 + r * Math.sin(t * 4.1) * 0.08; kopf.position.y = 1.42 + this.w * 0.025;
      const quer = this.zu === null ? 0 : Math.sin(obj.rotation.y - this.zu); if (this.zu !== null) leib.rotation.y = this.zu - obj.rotation.y;
      const g = klemme(this.geht, 0, 1), s = Math.sin(t * 8.5), wink = stufe(0, 0.3, this.winkt) * (1 - stufe(3.2, 3.8, this.winkt)); leib.position.y = Math.abs(s) * 0.03 * g; leib.rotation.z = this.zieht * -0.32 + Math.sin(t * 1.1) * 0.015;
      beine.forEach((b, i) => { b.rotation.x = (i ? -s : s) * 0.55 * g; b.rotation.z = (i ? 0.12 : -0.12) * (1 - g) + this.zieht * 0.3 + (i ? -s : s) * 0.5 * g * quer; });
      arme.forEach((a, i) => { const q = i ? 1 : -1; let w = q * (0.32 + 0.05 * Math.sin(t * 1.3 + i)) + q * r * (0.55 + 0.45 * Math.sin(t * 3.3 + i * 2)); w = w * (1 - this.zieht) - this.zieht * 1.35; w = w * (1 - this.hebt) + q * 2.7 * this.hebt; if (i) w = w * (1 - wink) + (2.55 + 0.35 * Math.sin(t * 11)) * wink; a.rotation.z = w; a.rotation.x = (i ? s : -s) * 0.5 * g; });
    } };
  obj.traverse((o) => { if (o.isMesh) o.raycast = () => {}; }); return f;
}
