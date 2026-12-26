// Eigene, stilisierte Figuren aus einfachen Körpern. Bewegung wird berechnet, nicht aus Dateien geladen.
import * as THREE from 'three';
import { mat, netz, kugel, rohr, kasten, drehkoerper, umriss, schatten } from './grund.js';

const haut = () => { const m = mat({ color: 0xf0b488, roughness: 0.7 }); m.outputNode = null; return m; };
const weiss = () => mat({ color: 0xf5f0e2 }), schwarz = () => mat({ color: 0x14141c, roughness: 0.4 });
const gruppe = (...k) => { const g = new THREE.Group(); g.add(...k); return g; };

function grundform({ bein, hose, schuh, aermel, handF = 0xe3a77e, armY, armX, armL, kopfY }) {
  const f = new THREE.Group(), leib = new THREE.Group(); f.add(leib);
  const beine = [-1, 1].map((s) => { const b = gruppe(netz(rohr(0.085, 0.07, bein), mat({ color: hose }), 0, -bein / 2, 0), netz(kugel(0.1), mat({ color: schuh, roughness: 0.45 }), 0, -bein + 0.03, 0.055)); b.children[1].scale.set(0.95, 0.62, 1.65); b.position.set(s * 0.12, bein + 0.03, 0); f.add(b); return b; });
  const arme = [-1, 1].map((s) => { const a = new THREE.Group(); a.add(netz(rohr(0.075, 0.095, armL), mat({ color: aermel }), 0, -armL / 2, 0), netz(kugel(0.078), mat({ color: handF }), 0, -armL - 0.03, 0)); a.position.set(s * armX, armY, 0); a.rotation.z = s * 0.16; leib.add(a); return a; });
  const kopf = new THREE.Group(); kopf.position.y = kopfY; leib.add(kopf);
  return { f, leib, beine, arme, kopf, bein };
}
function gesicht(kopf, { r = 0.2, nase = 0.065, nl = 1.4, hautF }) {
  kopf.add(netz(kugel(r, 26), hautF, 0, 0.17, 0)); kopf.children.at(-1).scale.set(0.93, 1.13, 0.95);
  const n = netz(kugel(nase), mat({ color: 0xd98a68 }), 0, 0.14, r * 0.98); n.scale.set(0.8, 0.85, nl); kopf.add(n);
  const augen = [-1, 1].map((s) => { const a = gruppe(netz(kugel(0.046, 14), weiss()), netz(kugel(0.021, 10), schwarz(), 0, 0, 0.036)); a.position.set(s * 0.077, 0.225, r * 0.83); a.children.forEach((c) => c.userData.ohneUmriss = true); kopf.add(a); return a; });
  const mund = netz(kugel(0.045, 12), mat({ color: 0x5a1f22 }), 0, 0.04, r * 0.84); mund.scale.set(1.2, 0.25, 0.5); mund.userData.ohneUmriss = true; kopf.add(mund);
  [-1, 1].forEach((s) => kopf.add(netz(kugel(0.045, 10), hautF, s * r * 0.93, 0.16, 0)));
  return { augen, mund };
}
class Figur {
  constructor(t, g, extra = {}) { Object.assign(this, t, g, extra); this.t = Math.random() * 9; this.geht = 0; this.redet = 0; this.obj = t.f; umriss(this.obj, 0.014); schatten(this.obj); }
  bewege(dt) {
    this.t += dt; const t = this.t, w = this.geht, s = Math.sin(t * 9) * w;
    this.beine[0].rotation.x = s * 0.62; this.beine[1].rotation.x = -s * 0.62;
    const red = this.redet;
    this.arme[0].rotation.x = -s * 0.5 - red * (0.5 + 0.35 * Math.sin(t * 5.1)); if (!this.haelt) this.arme[1].rotation.x = s * 0.5 - red * 0.25 * (1 + Math.sin(t * 3.7));
    this.leib.position.y = Math.abs(Math.cos(t * 9)) * 0.045 * w + Math.sin(t * 1.9) * 0.008; this.leib.rotation.z = Math.sin(t * 9) * 0.035 * w;
    this.kopf.rotation.x = red * Math.sin(t * 7.3) * 0.06; this.kopf.rotation.z = Math.sin(t * 0.8) * 0.03 + red * Math.sin(t * 4.1) * 0.05;
    this.mund.scale.y = 0.25 + red * Math.abs(Math.sin(t * 13) * Math.sin(t * 5.3)) * 1.1;
    const zu = t % 4.3 < 0.12 ? 0.12 : 1; this.augen.forEach((a) => a.scale.y = zu);
  }
}

export function bastian() {
  const t = grundform({ bein: 0.62, hose: 0x6b5138, schuh: 0x2c2019, aermel: 0xf0e6cf, armY: 1.2, armX: 0.25, armL: 0.46, kopfY: 1.33 }), H = haut();
  // Senfgelbe Weste, grüner Schal, Tintenflecke, runde Brille, wilde Locken
  t.leib.add(netz(drehkoerper([[0, 0.55], [0.24, 0.56], [0.265, 0.66], [0.235, 0.86], [0.245, 1.08], [0.19, 1.24], [0.08, 1.31], [0, 1.32]]), mat({ color: 0xc98a24 })));
  t.leib.add(netz(rohr(0.268, 0.268, 0.06), mat({ color: 0x3a2618 }), 0, 0.68, 0));
  const schal = netz(new THREE.TorusGeometry(0.125, 0.052, 10, 22), mat({ color: 0x2f7d63 }), 0, 1.3, 0, Math.PI / 2); t.leib.add(schal, netz(kasten(0.1, 0.34, 0.045), mat({ color: 0x2f7d63 }), 0.1, 1.12, 0.21, -0.12, 0, 0.12));
  [[-0.1, 0.95, 0.225], [0.06, 0.8, 0.235], [-0.05, 0.75, 0.24]].forEach(([x, y, z], i) => { const k = netz(kugel(0.03 - i * 0.006, 10), schwarz(), x, y, z); k.scale.z = 0.3; k.userData.ohneUmriss = true; t.leib.add(k); });
  const g = gesicht(t.kopf, { hautF: H, nl: 1.9 }), haar = mat({ color: 0x5a2f1c });
  [[0, 0.4, -0.02, 0.13], [-0.12, 0.37, 0.03, 0.1], [0.12, 0.38, 0.02, 0.11], [0.02, 0.42, 0.1, 0.09], [-0.16, 0.26, -0.06, 0.1], [0.16, 0.27, -0.06, 0.1], [0, 0.29, -0.14, 0.14], [-0.08, 0.17, -0.14, 0.1], [0.09, 0.17, -0.14, 0.1]].forEach(([x, y, z, r]) => t.kopf.add(netz(kugel(r, 12), haar, x, y, z)));
  const draht = mat({ color: 0xd9b45a, metalness: 0.6, roughness: 0.3 }); [-1, 1].forEach((s) => { const b = netz(new THREE.TorusGeometry(0.064, 0.009, 8, 22), draht, s * 0.077, 0.225, 0.212); b.userData.ohneUmriss = true; t.kopf.add(b); });
  t.kopf.add(netz(rohr(0.011, 0.011, 0.24, 6), mat({ color: 0xe8c15a }), 0.2, 0.25, 0.02, 1.3, 0, 0)); // Bleistift hinterm Ohr
  t.kopf.children.at(-1).userData.ohneUmriss = true;
  return new Figur(t, g);
}

export function enno() {
  const t = grundform({ bein: 0.86, hose: 0xe6dfc8, schuh: 0x15151b, aermel: 0x9c2f35, handF: 0xf5f0e2, armY: 1.62, armX: 0.235, armL: 0.6, kopfY: 1.79 }), H = haut();
  t.leib.add(netz(drehkoerper([[0, 0.66], [0.29, 0.66], [0.25, 0.8], [0.185, 1.08], [0.225, 1.4], [0.2, 1.62], [0.09, 1.74], [0, 1.76]]), mat({ color: 0x9c2f35 })));
  const gold = mat({ color: 0xe8b84a, metalness: 0.55, roughness: 0.3 });
  for (let i = 0; i < 5; i++) [-1, 1].forEach((s) => { const k = netz(kugel(0.021, 10), gold, s * 0.065, 1.02 + i * 0.13, 0.205 + (i === 4 ? -0.015 : i === 0 ? -0.025 : 0.005)); k.userData.ohneUmriss = true; t.leib.add(k); });
  [-1, 1].forEach((s) => { const e = netz(kugel(0.09), gold, s * 0.22, 1.66, 0); e.scale.y = 0.4; t.leib.add(e); });
  t.leib.add(netz(rohr(0.1, 0.11, 0.09), weiss(), 0, 1.76, 0));
  const g = gesicht(t.kopf, { hautF: H, r: 0.185, nase: 0.055, nl: 2.3 });
  const bart = mat({ color: 0xe9e4d6 }); [-1, 1].forEach((s) => { const m = netz(new THREE.TorusGeometry(0.095, 0.03, 8, 14, Math.PI * 0.9), bart, s * 0.1, 0.075, 0.185, 0, 0, s > 0 ? Math.PI * 1.05 : Math.PI * 1.05); t.kopf.add(m); });
  t.kopf.add(netz(rohr(0.19, 0.17, 0.34, 24), mat({ color: 0x23294a }), 0, 0.5, -0.01), netz(rohr(0.195, 0.195, 0.05, 24), gold, 0, 0.37, -0.01));
  const schirm = netz(rohr(0.17, 0.2, 0.025, 24), schwarz(), 0, 0.335, 0.1, 0.18); schirm.scale.z = 0.8; t.kopf.add(schirm, netz(kugel(0.05), gold, 0, 0.7, 0));
  // Messlatte, schwarz-weiß geteilt
  const latte = new THREE.Group(); for (let i = 0; i < 10; i++) latte.add(netz(rohr(0.028, 0.028, 0.22, 10), i % 2 ? schwarz() : weiss(), 0, 0.11 + i * 0.22, 0));
  latte.position.set(0.44, 0, 0.3); t.f.add(latte); t.arme[1].rotation.x = -0.62; t.arme[1].rotation.z = 0.22;
  return new Figur(t, g, { haelt: true });
}

export function kuno() {
  const t = grundform({ bein: 0.4, hose: 0x2f4a6b, schuh: 0x15151b, aermel: 0x2f6b7a, armY: 1.05, armX: 0.36, armL: 0.36, kopfY: 1.16 }), H = haut();
  t.leib.add(netz(drehkoerper([[0, 0.36], [0.3, 0.38], [0.41, 0.6], [0.38, 0.86], [0.24, 1.08], [0.1, 1.16], [0, 1.17]]), mat({ color: 0x2f6b7a })));
  const g = gesicht(t.kopf, { hautF: H, r: 0.21, nase: 0.08, nl: 1 }), gold = mat({ color: 0xe8b84a, metalness: 0.5, roughness: 0.35 });
  const m = netz(rohr(0.25, 0.2, 0.13, 24), mat({ color: 0x1f3f63 }), 0, 0.41, 0); const s = netz(rohr(0.18, 0.21, 0.022, 24), schwarz(), 0, 0.35, 0.12, 0.2); t.kopf.add(m, s, netz(kasten(0.13, 0.07, 0.02), gold, 0, 0.41, 0.235));
  t.kopf.add(netz(rohr(0.03, 0.05, 0.1), mat({ color: 0x4a2a18 }), 0, 0.075, 0.2, Math.PI / 2)); t.kopf.children.at(-1).scale.x = 3.2;
  return new Figur(t, g);
}
