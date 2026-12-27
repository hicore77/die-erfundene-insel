// Hier Ungeheuer und seine Kurgäste: berechnete Körper ohne gekaufte Modelle. Schnittstelle wie bei Figuren (obj, redet, pegel, bewege).
import * as THREE from 'three';
import { mat, netz, kasten, kugel, rohr, drehkoerper, zufall, klemme, stufe, malen } from './grund.js';
import { G, schrift } from './teile.js';
import { fest, dazu } from './moebel.js';
const { attribute, vertexColor, vec3, float, mix, smoothstep, mx_noise_float, positionWorld, normalGeometry, transformNormalToView, normalize } = THREE.TSL;

const V = (x, y, z) => new THREE.Vector3(x, y, z), misch = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const OBEN = [0.05, 0.2, 0.17], SEITE = [0.09, 0.3, 0.25], BAUCH = [0.5, 0.4, 0.17], RINGE = [0.16, 0.07, 0.15];

// Haut: Farbe je Punkt, Flecken und feine Schuppen aus einem Muster, das am Körper klebt. An der Wasserlinie bleibt ein Kaffeerand
function haut(niedrig) {
  const q = attribute('muster', 'vec3'), fleck = mx_noise_float(q.mul(1.7)), fein = mx_noise_float(q.mul(11)), m = mat({ roughness: 0.5, envMapIntensity: 0.75 });
  const nass = smoothstep(0.38, 0.0, positionWorld.y.add(fleck.mul(0.12))); m.colorNode = mix(vertexColor().rgb.mul(smoothstep(0.1, 0.45, fleck).mul(-0.42).add(1)).mul(fein.mul(0.22).add(1)), vec3(0.09, 0.045, 0.02), nass.mul(0.55)); m.roughnessNode = mix(float(0.5).add(fein.mul(0.12)), float(0.34), nass);
  if (!niedrig) { const e = 0.35, n = vec3(mx_noise_float(q.mul(9).add(vec3(e, 0, 0))).sub(mx_noise_float(q.mul(9))), mx_noise_float(q.mul(9).add(vec3(0, e, 0))).sub(mx_noise_float(q.mul(9))), 0); m.normalNode = transformNormalToView(normalize(normalGeometry.add(n.mul(0.42)))); }
  return m;
}

// Kopfform: von einem inneren Punkt aus wird in jede Richtung die Oberfläche einer Abstandsfunktion gesucht
const ei = (p, c, r) => { const x = (p.x - c[0]) / r[0], y = (p.y - c[1]) / r[1], z = (p.z - c[2]) / r[2], k = Math.hypot(x, y, z), l = Math.hypot(x / r[0], y / r[1], z / r[2]); return l < 1e-6 ? -Math.min(...r) : k * (k - 1) / l; }, weich = (a, b, k) => { const h = klemme(0.5 + 0.5 * (b - a) / k, 0, 1); return b * (1 - h) + a * h - k * h * (1 - h); };
function form(abstand, mitte, farbe, n, mu) {
  const g = new THREE.SphereGeometry(1, n, Math.round(n * 0.62)), p = g.attributes.position, d = new THREE.Vector3(), q = new THREE.Vector3(), F = new Float32Array(p.count * 3), M = new Float32Array(p.count * 3);
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); let t = 0; for (let k = 0; k < 140; k++) { q.copy(mitte).addScaledVector(d, t); const a = abstand(q); if (a > -0.002) break; t -= a * 0.8 - 0.002; } p.setXYZ(i, q.x, q.y, q.z); F.set(farbe(q), i * 3); M.set([q.x * mu, q.y * mu, q.z * mu], i * 3); }
  g.setAttribute('color', new THREE.BufferAttribute(F, 3)); g.setAttribute('muster', new THREE.BufferAttribute(M, 3)); g.computeVertexNormals(); { const N = g.attributes.normal, b = n + 1; for (let j = 0; j <= Math.round(n * 0.62); j++) { const a = j * b, z = a + n; for (const k of ['X', 'Y', 'Z']) { const m = (N['get' + k](a) + N['get' + k](z)) / 2; N['set' + k](a, m); N['set' + k](z, m); } } } return g;
}

// Schlauch, der jedes Bild neu gebogen wird: Hals und Arme. dicke(t) in Metern, kamm = Zacken auf dem Rücken
class Schlauch {
  constructor(stoff, laengs, rund, dicke, { kamm = 0, hell = 0.3, samen = 0 } = {}) {
    this.n = laengs; this.m = rund; this.dicke = dicke; this.kamm = kamm; const c = (laengs + 1) * (rund + 1), g = this.geo = new THREE.BufferGeometry(), F = new Float32Array(c * 3), M = new Float32Array(c * 3), I = [];
    this.P = new THREE.BufferAttribute(new Float32Array(c * 3), 3); this.N = new THREE.BufferAttribute(new Float32Array(c * 3), 3); this.P.usage = this.N.usage = THREE.DynamicDrawUsage;
    for (let i = 0; i <= laengs; i++) for (let j = 0; j <= rund; j++) { const k = i * (rund + 1) + j, a = j / rund * 6.2832, b = -Math.cos(a); F.set(misch(misch(SEITE, OBEN, stufe(0, 0.9, -b)), BAUCH, stufe(1 - hell * 2, 1.0, b)), k * 3); M.set([Math.cos(a) * 0.6 + samen, i / laengs * 6, Math.sin(a) * 0.6], k * 3); if (i < laengs && j < rund) I.push(k, k + rund + 1, k + 1, k + 1, k + rund + 1, k + rund + 2); }
    g.setAttribute('position', this.P); g.setAttribute('normal', this.N); g.setAttribute('color', new THREE.BufferAttribute(F, 3)); g.setAttribute('muster', new THREE.BufferAttribute(M, 3)); g.setIndex(I); this.obj = new THREE.Mesh(g, stoff); this.obj.frustumCulled = false; this.obj.castShadow = this.obj.receiveShadow = true; this.obj.raycast = () => {};
    this.kurve = new THREE.CatmullRomCurve3([V(0, 0, 0), V(0, 1, 0)], false, 'centripetal'); this.t = V(); this.s = V(); this.u = V(); this.p = V();
  }
  biege(punkte, rueck) { // rueck: Richtung, in die der Rücken zeigt
    const { n, m, P, N, t, s, u, p, kurve } = this; kurve.points = punkte; kurve.needsUpdate = true;
    for (let i = 0; i <= n; i++) {
      const q = i / n; kurve.getPoint(q, p); kurve.getTangent(q, t); u.copy(rueck).addScaledVector(t, -rueck.dot(t)); if (u.lengthSq() < 1e-4) u.set(0, 1, 0).addScaledVector(t, -t.y); u.normalize(); s.crossVectors(t, u); const r0 = this.dicke(q), z = this.kamm * Math.pow(Math.abs(Math.sin(q * 41)), 0.7) * stufe(0, 0.1, q) * stufe(1, 0.86, q);
      for (let j = 0; j <= m; j++) { const a = j / m * 6.2832, c = Math.cos(a), w = Math.sin(a), k = i * (m + 1) + j, r = r0 + z * Math.pow(Math.max(0, c), 26); P.setXYZ(k, p.x + (u.x * c + s.x * w) * r, p.y + (u.y * c + s.y * w) * r, p.z + (u.z * c + s.z * w) * r); N.setXYZ(k, u.x * c + s.x * w, u.y * c + s.y * w, u.z * c + s.z * w); }
    }
    P.needsUpdate = N.needsUpdate = true;
  }
}

export class Ungeheuer {
  constructor(W, niedrig, ort) {
    this.obj = G(); this.obj.position.copy(ort); this.redet = 0; this.geht = 0; this.pegel = null; this.fest = true; this.t = 0; this.w = 0; this.schlaf = 0; this.hick = 9; this.takt = 9; this.nick = 0;
    const st = haut(niedrig), kopf = this.kopf = G(), n = niedrig ? 40 : 84;
    // Schädel, breite Schnauze, Wangen, Brauen, dazu die Tränensäcke von drei Wochen
    const oben = (p) => { const s = { x: Math.abs(p.x), y: p.y, z: p.z }; let d = ei(p, [0, 0.16, -0.12], [0.56, 0.5, 0.62]); d = weich(d, ei(p, [0, -0.03, 0.62], [0.48, 0.24, 0.5]), 0.24); d = weich(d, ei(s, [0.32, 0.02, 0.3], [0.24, 0.2, 0.32]), 0.14); d = weich(d, ei(s, [0.27, 0.53, 0.2], [0.21, 0.09, 0.17]), 0.08); d = weich(d, ei(s, [0.3, 0.13, 0.42], [0.17, 0.055, 0.075]), 0.03); d = weich(d, ei(s, [0.17, 0.14, 0.95], [0.09, 0.07, 0.1]), 0.06); d = Math.max(d, -0.12 - p.y - stufe(0.2, -0.1, p.z) * 0.4); return d; };
    const farbe = (p) => { const x = Math.abs(p.x), sack = Math.exp(-(((x - 0.3) / 0.17) ** 2) - (((p.y - 0.14) / 0.06) ** 2) - (((p.z - 0.46) / 0.13) ** 2)), loch = Math.exp(-((Math.hypot(x - 0.17, (p.y - 0.17) * 1.4, (p.z - 1.04)) / 0.035) ** 2)); let f = misch(misch(BAUCH, SEITE, stufe(-0.12, 0.08, p.y)), OBEN, stufe(0.25, 0.7, p.y)); f = misch(f, RINGE, klemme(sack * 1.1, 0, 0.92)); return misch(f, [0.01, 0.02, 0.02], klemme(loch * 1.2, 0, 1)); };
    const schaedel = new THREE.Mesh(form(oben, V(0, 0.08, 0.05), farbe, n, 1.5), st); kopf.add(schaedel);
    const unten = (p) => { let d = weich(ei(p, [0, -0.16, 0.05], [0.42, 0.2, 0.46]), ei(p, [0, -0.17, 0.52], [0.4, 0.14, 0.5]), 0.2); d = Math.max(d, p.y + 0.125 - 0.02); return d; };
    const kiefer = this.kiefer = G(); { const k = new THREE.Mesh(form(unten, V(0, -0.2, 0.25), (p) => misch(BAUCH, SEITE, stufe(-0.24, -0.14, p.y) * 0.7), niedrig ? 30 : 56, 1.5), st), innen = netz(new THREE.SphereGeometry(1, 20, 10, 0, 6.3, 0, 1.4), mat({ color: 0x3d1017, roughness: 0.5 }), 0, -0.155, 0.5); innen.scale.set(0.35, 0.05, 0.44); const zunge = netz(kugel(1, 16), mat({ color: 0xb5525c, roughness: 0.4 }), 0, -0.13, 0.55); zunge.scale.set(0.2, 0.05, 0.32); k.position.set(0, 0.1, 0.1); innen.position.add(k.position); zunge.position.add(k.position); kiefer.add(k, innen, zunge); for (const s of [-1, 1]) { const z = netz(new THREE.ConeGeometry(0.03, 0.09, 8), mat({ color: 0xf3ead0, roughness: 0.3 }), s * 0.24, 0.0, 0.9); kiefer.add(z); } kiefer.position.set(0, -0.1, -0.1); kopf.add(kiefer); }
    // Augen: groß, müde, die Lider hängen auf halber Höhe
    this.lider = []; this.augen = []; const weiss = mat({ color: 0xf0e6c4, roughness: 0.18 }), iris = mat({ color: 0xc98a1e, roughness: 0.2 }), schwarz = mat({ color: 0x060608, roughness: 0.1 }), funkel = new THREE.MeshBasicMaterial({ color: 0xffffff, fog: false }), lidM = mat({ color: new THREE.Color(0.075, 0.24, 0.2), roughness: 0.45 }), lidU = mat({ color: new THREE.Color(...RINGE), roughness: 0.5 });
    for (const s of [-1, 1]) { const a = G(), b = G(netz(kugel(0.165, 24), weiss), netz(new THREE.SphereGeometry(0.168, 20, 8, 0, 6.3, 0, 0.62).rotateX(Math.PI / 2), iris), netz(new THREE.SphereGeometry(0.17, 16, 6, 0, 6.3, 0, 0.3).rotateX(Math.PI / 2), schwarz), netz(kugel(0.016, 8), funkel, 0.045, 0.06, 0.156)); a.position.set(s * 0.29, 0.33, 0.33); a.rotation.y = s * 0.3; const o = netz(new THREE.SphereGeometry(0.183, 24, 12, 0, 6.3, 0, 1.55), lidM), u = netz(new THREE.SphereGeometry(0.179, 24, 8, 0, 6.3, 1.7, 1.45), lidU); a.add(b, o, u); kopf.add(a); this.augen.push(b); this.lider.push([o, u]); }
    // Kleine Ohrflossen
    this.flossen = [-1, 1].map((s) => { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(0.2, 0.32, 0.5, 0.3); f.quadraticCurveTo(0.4, 0.18, 0.46, 0.06); f.quadraticCurveTo(0.3, 0.04, 0.36, -0.1); f.quadraticCurveTo(0.16, -0.12, 0, -0.1); const m = netz(new THREE.ExtrudeGeometry(f, { depth: 0.02, bevelEnabled: true, bevelSize: 0.015, bevelThickness: 0.015, bevelSegments: 2, curveSegments: 8 }), mat({ color: new THREE.Color(0.3, 0.24, 0.1), roughness: 0.5, side: THREE.DoubleSide })), g = G(m); m.scale.x = s; g.position.set(s * 0.48, 0.24, -0.2); g.rotation.y = s * 0.45; kopf.add(g); return g; });
    // Kopfbedeckungen: Bademeistermütze mit Pfeife, Schlafmütze
    const stoff = mat({ color: 0xf3f0e8, roughness: 0.8 }), streif = mat({ roughness: 0.9, map: malen(128, 128, (g) => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#efe6cf' : '#4d6fa3'; g.fillRect(0, i * 16, 128, 16); } }) });
    this.muetze = fest(G(netz(drehkoerper([[0.4, 0], [0.42, 0.12], [0.55, 0.22], [0.5, 0.3], [0, 0.33]], 30), stoff, 0, 0, 0), netz(rohr(0.415, 0.41, 0.09, 30), mat({ color: 0x24406b, roughness: 0.6 }), 0, 0.05, 0), netz(drehkoerper([[0.3, 0.02], [0.62, -0.03], [0.62, -0.05], [0.3, 0]], 30), mat({ color: 0x14202f, roughness: 0.25 }), 0, 0.02, 0.06))); this.muetze.position.set(0, 0.6, -0.14); this.muetze.rotation.set(-0.12, 0, 0.13); this.muetze.scale.setScalar(0.92);
    const bad = netz(new THREE.PlaneGeometry(0.3, 0.12), mat({ transparent: true, map: malen(256, 100, (g) => { g.fillStyle = '#f2cf7a'; g.textAlign = 'center'; schrift(g, 'BAD', 128, 76, 84); }) }), 0, 0.08, 0.432); this.muetze.add(bad);
    this.nacht = fest(G(netz(rohr(0.46, 0.47, 0.14, 26), stoff, 0, 0, 0), netz(new THREE.ConeGeometry(0.44, 0.62, 24, 5), streif, 0, 0.34, 0), netz(rohr(0.05, 0.12, 0.62, 12), streif, 0.27, 0.56, 0, 0, 0, -1.35), netz(kugel(0.11, 14), stoff, 0.6, 0.47, 0))); this.nacht.position.set(0.02, 0.6, -0.16); this.nacht.rotation.set(-0.2, 0, -0.12); kopf.add(this.muetze, this.nacht);
    this.pfeife = fest(G(netz(rohr(0.07, 0.07, 0.07, 16), W.messing, 0, 0, 0, 0, 0, Math.PI / 2), netz(kasten(0.05, 0.05, 0.14), W.messing, 0, 0.045, 0.08))); this.pfeife.position.set(0.1, -0.42, 0.62); this.obj.add(this.pfeife);
    // Seifenblase beim Schnarchen, in Wahrheit natürlich Kaffee
    this.blase = netz(kugel(0.2, 20), new THREE.MeshStandardMaterial({ color: 0xcfe8ff, transparent: true, opacity: 0.32, roughness: 0.02, metalness: 0.1, depthWrite: false })); this.blase.position.set(0.2, 0.2, 1.14); this.blase.raycast = () => {}; kopf.add(this.blase);
    kopf.traverse((o) => { if (o.isMesh) { o.castShadow = o !== this.blase; o.receiveShadow = true; } }); this.obj.add(kopf); kopf.scale.setScalar(1.18);
    // Hals, Dirigierarm quer über den Uferweg, zwei kleine Arme
    const [l, r] = niedrig ? [30, 12] : [64, 22]; this.hals = new Schlauch(st, l, r, (q) => 0.74 - 0.34 * stufe(0, 0.75, q) + 0.06 * stufe(0.8, 1, q), { kamm: 0.2, hell: 0.35 });
    this.arm = new Schlauch(st, l, r, (q) => 0.06 + 0.4 * (1 - q) ** 0.62 * stufe(-0.2, 0.04, q), { hell: 0.25, samen: 5 }); this.klein = new Schlauch(st, l >> 1, r >> 1, (q) => 0.045 + 0.17 * (1 - q) ** 0.7, { samen: 9 }); this.links = new Schlauch(st, l >> 1, r >> 1, (q) => 0.05 + 0.19 * (1 - q) ** 0.7, { samen: 13 }); this.obj.add(this.hals.obj, this.arm.obj, this.klein.obj, this.links.obj);
    // Rücken und Schwanzbögen, die aus dem See schauen
    const leib = (p, m) => (q) => misch(OBEN, SEITE, stufe(0.5 * m, 0, q.y)), buckel = form((p) => ei(p, [0, 0, 0], [1.5, 0.85, 2.0]), V(0, 0, 0), leib(0, 1.6), niedrig ? 24 : 48, 0.9); const bu = new THREE.Mesh(buckel, st); bu.position.set(0.3, -0.38, -2.1); this.obj.add(bu); this.bu = bu;
    this.schwanz = [0, 1].map((i) => { const s = new Schlauch(st, l >> 1, r, (q) => (0.42 - i * 0.12) * (0.55 + 0.45 * Math.sin(q * 3.14)), { kamm: 0.15, samen: 20 + i }); this.obj.add(s.obj); return s; }); [bu].forEach((o) => { o.castShadow = o.receiveShadow = true; });
    // Teetasse am kleinen Arm
    this.tasse = G(netz(drehkoerper([[0, 0], [0.12, 0], [0.13, 0.03], [0.2, 0.09], [0.27, 0.24], [0.3, 0.33], [0.28, 0.33], [0.24, 0.22], [0, 0.2]], 28), mat({ color: 0xf5efe2, roughness: 0.2 })), netz(new THREE.TorusGeometry(0.1, 0.022, 8, 18), mat({ color: 0xf5efe2, roughness: 0.2 }), 0.33, 0.19, 0), netz(rohr(0.27, 0.27, 0.012, 24), mat({ color: 0x7a3410, roughness: 0.08 }), 0, 0.27, 0), netz(new THREE.TorusGeometry(0.288, 0.012, 6, 28), W.messing, 0, 0.33, 0, Math.PI / 2)); this.tasse.traverse((o) => { o.castShadow = true; }); this.obj.add(this.tasse);
    this.rueck = V(0, 0.25, -1); this.auf = V(0, 1, 0); this.H = V(); this.A = Array.from({ length: 6 }, () => V()); this.B = Array.from({ length: 7 }, () => V()); this.C = Array.from({ length: 5 }, () => V()); this.D = Array.from({ length: 5 }, () => V()); this.S = [Array.from({ length: 5 }, () => V()), Array.from({ length: 5 }, () => V())];
    this.zeige({ see: '', seeFrei: false }); this.bewege(0);
  }
  zeige(m, schlaf = m.seeFrei ? 1 : 0) { this.schlaf = schlaf; this.nacht.visible = !!m.seeFrei; this.muetze.visible = this.pfeife.visible = m.see === 'heilwasser' && !m.seeFrei; this.tasse.visible = m.see === 'tee' && !m.seeFrei; this.vornehm = m.see === 'tee'; this.hickt = m.see === 'tasse' && m.kaff && !m.seeFrei; this.blase.visible = !!m.seeFrei; }
  bewege(dt) {
    this.t += dt; this.hick += dt; this.takt += dt; const t = this.t, p = this.pegel ?? Math.max(0, Math.sin(t * 12) * 0.6 + Math.sin(t * 7.3) * 0.4), an = klemme(this.redet, 0, 1); this.w += (p * an - this.w) * Math.min(1, dt * 16); const s = stufe(0, 1, this.schlaf), wach = 1 - s, atem = Math.sin(t * 1.15), B = V;
    if (this.hickt && this.hick > 4.2) this.hick = 0; const h = this.hick < 0.5 ? Math.sin(this.hick / 0.5 * Math.PI) : 0, summt = wach * (1 - an), wiege = Math.sin(t * 0.9) * 0.22 * (summt * 0.8 + 0.2);
    // Kopf: wach hoch über dem See, im Schlaf auf dem Kaffeerand abgelegt
    const H = this.H.set(wiege * wach + s * 0.75, wach * (3.15 + atem * 0.05 + h * 0.22) + s * (0.42 + atem * 0.035), wach * (0.75 + an * 0.25) + s * 5.7); this.kopf.position.copy(H); this.kopf.rotation.set(wach * (0.12 + Math.sin(t * 0.7) * 0.05 - h * 0.25) - s * 0.02, wach * Math.sin(t * 0.33) * 0.1 - s * 0.22, wach * Math.sin(t * 0.9) * 0.09 - s * 0.13);
    const A = this.A; A[0].set(0.1, -1.3, -0.9); A[1].set(0.1 - s * 0.2, 0.0 - s * 0.2, wach * -0.75 + s * -0.1); A[2].set(wiege * 0.25 - s * 0.35, wach * 1.15 + s * 0.6, wach * -0.55 + s * 1.5); A[3].set(wiege * 0.6 - s * 0.05, wach * 2.2 + s * 0.72, wach * -0.35 + s * 3.2); A[4].set(H.x - wiege * 0.1, H.y - wach * 0.42 - s * 0.03, H.z - wach * 0.42 - s * 1.05); A[5].set(H.x, H.y + wach * 0.02, H.z - 0.18 - s * 0.2); this.rueck.set(0, wach * 0.25 + s, -wach); this.hals.biege(A, this.rueck);
    // Dirigierarm: drei Schläge, bei eins liegt er auf. Im Schlaf rollt er ihn ein
    const tk = t * 1.55, ph = tk % 3, hoch = this.takt < 2.2 ? Math.abs(Math.sin(this.takt * 2.9)) * 1.7 * Math.exp(-this.takt * 0.5) : (ph > 1 ? Math.sin((ph - 1) / 2 * Math.PI) * 0.38 : 0) * (summt * 0.8 + 0.2), Q = this.B, l = (i, x, y, z, a, b, c) => Q[i].set(x * wach + a * s, y * wach + b * s, z * wach + c * s);
    l(0, 1.2, -0.9, -0.6, 1.2, -0.9, -0.6); l(1, 4.0, -0.35, 1.2, 2.6, -0.5, -0.2); l(2, 6.1, 1.0 + hoch * 0.2, 3.3, 3.9, -0.1, 0.6); l(3, 7.05, 0.95 + hoch * 0.6, 5.3, 4.6, 0.12, 1.6); l(4, 7.3, 0.38 + hoch * 0.9, 7.2, 4.2, 0.12, 2.5); l(5, 7.35, 0.26 + hoch, 9.0, 3.4, 0.1, 2.2); l(6, 7.0 + Math.sin(tk * 2.1) * 0.1, 0.2 + hoch * 1.15, 10.5, 3.5, 0.1, 1.5); this.arm.biege(Q, this.auf);
    // Kleiner Arm: hält die Tasse oder schwingt mit; der linke zieht Kreise
    const C = this.C, ta = this.vornehm ? 1 : 0, sw = Math.sin(tk * 2.0944) * 0.16 * wach; C[0].set(0.6, -0.8, 0.2); C[1].set(1.35, -0.15 - s * 0.4, 0.75); C[2].set(1.85, (0.75 + sw * 0.4) * wach - 0.35 * s, 1.1); C[3].set(1.72 + ta * 0.1, (1.5 + sw - ta * 0.05) * wach - 0.4 * s, 1.35); C[4].set(1.45 + ta * 0.28 + sw * 0.5, (1.9 + sw * 1.2 - ta * 0.28) * wach - 0.5 * s, 1.5 + ta * 0.1); this.klein.biege(C, this.auf); this.tasse.position.copy(C[4]).add(this.p0 ??= B(-0.33, -0.18, 0.03)); this.tasse.rotation.z = Math.sin(t * 0.8) * 0.04;
    const D = this.D; D[0].set(-0.5, -0.8, 0.1); D[1].set(-1.35, -0.15 - s * 0.4, 0.6); D[2].set(-1.95, (0.7 - sw * 0.4) * wach - 0.35 * s, 0.95); D[3].set(-2.0, (1.35 - sw) * wach - 0.4 * s, 1.25); D[4].set(-1.75 - sw * 0.6, (1.75 - sw * 1.4) * wach - 0.5 * s, 1.45); this.links.biege(D, this.auf);
    this.S.forEach((q, i) => { const x = 2.7 + i * 1.75, y = (0.95 - i * 0.28) + Math.sin(t * 0.8 + i) * 0.07 - s * 0.35, z = -2.6 - i * 0.45; q[0].set(x - 0.85, -0.7, z + 0.25); q[1].set(x - 0.6, y * 0.55 - 0.1, z + 0.12); q[2].set(x, y, z); q[3].set(x + 0.55, y * 0.5 - 0.1, z - 0.1); q[4].set(x + 0.75, -0.7, z - 0.2); this.schwanz[i].biege(q, this.auf); });
    this.bu.scale.setScalar(1 + atem * 0.015); this.kiefer.rotation.x = this.w * 0.5 + (summt > 0.5 ? (Math.sin(tk * 2.0944) * 0.5 + 0.5) * 0.12 : 0) + h * 0.35 + s * 0.04;
    // Lider: halb offen, blinzeln schwer, schließen im Schlaf
    const bl = Math.max(0, Math.sin(t * 0.83)) ** 26, zu = klemme(0.3 + bl * 0.64 - an * 0.08 - h * 0.45 + s, 0, 1); this.lider.forEach(([o, u]) => { o.rotation.x = -0.72 + zu * 1.55; u.rotation.x = 0.72 - zu * 0.42; }); this.augen.forEach((a) => { a.rotation.set(0.08, Math.sin(t * 0.33) * -0.12, 0); });
    this.flossen.forEach((f, i) => { f.rotation.z = (i ? 1 : -1) * (Math.sin(t * 1.7 + i) * 0.08 - 0.1 + s * -0.35 + h * 0.4); });
    const bz = 0.5 + 0.5 * atem; this.blase.scale.setScalar(0.25 + bz * 0.95); this.blase.position.set(0.2, 0.16 + bz * 0.1, 1.08 + bz * 0.16); this.pfeife.position.set(H.x + 0.12 + Math.sin(t) * 0.02, H.y - 0.75, H.z + 0.5);
  }
  // Mitte des Kopfes für Klickfläche und Kamera
  get gesicht() { return this.kopf; }
}

// Drei Kurgäste im Bademantel, Gurken auf den Augen, bis zum Bauch im Wasser
export class Kurgaeste {
  constructor(W, plaetze) {
    this.obj = G(); this.redet = 0; this.geht = 0; this.pegel = null; this.fest = true; this.t = 0; this.w = 0; this.ruhe = 0; this.leute = plaetze.map(([x, z, dreh, art], i) => {
      const hautF = mat({ color: [0xe2a07c, 0xc98663, 0xecb494][i], roughness: 0.6 }), mantel = mat({ color: [0xf4efe4, 0xd9e6ea, 0xf0d9d6][i], roughness: 0.95 }), gurke = mat({ color: 0xa9c95a, roughness: 0.4 }), kern = mat({ color: 0xdcebaa, roughness: 0.4 }), dunkel = mat({ color: 0x3c1614 }), saum = mat({ color: [0x3f6b8c, 0x8a3b34, 0x4d7a4a][i], roughness: 0.9 }), r = zufall(30 + i), dick = [1.12, 0.9, 1][i];
      const leib = G(netz(drehkoerper([[0.0, -0.5], [0.34, -0.5], [0.36, -0.1], [0.32, 0.2], [0.29, 0.38], [0.14, 0.52], [0.0, 0.54]], 24), mantel), netz(new THREE.TorusGeometry(0.35, 0.03, 8, 26), saum, 0, 0.02, 0, Math.PI / 2), netz(kasten(0.075, 0.5, 0.05), saum, -0.09, 0.28, 0.285, -0.12, 0, 0.32), netz(kasten(0.075, 0.5, 0.05), saum, 0.09, 0.28, 0.285, -0.12, 0, -0.32), netz(rohr(0.085, 0.1, 0.16, 14), hautF, 0, 0.57, 0)); leib.scale.x = dick; for (const s of [-1, 1]) { const o = V(s * 0.3 * dick, 0.38, 0), e = V(s * 0.52 * dick, 0.06, 0.16), h = V(s * 0.3, 0.0, 0.48), glied = (a, b, q, m) => { const n = netz(new THREE.CapsuleGeometry(q, a.distanceTo(b), 4, 12), m); n.position.lerpVectors(a, b, 0.5); n.quaternion.setFromUnitVectors(V(0, 1, 0), b.clone().sub(a).normalize()); return n; }; leib.add(glied(o, e, 0.1, mantel), glied(e, h, 0.095, mantel), netz(kugel(0.075, 12), hautF, h.x * 0.94, h.y, h.z + 0.09)); }
      const kopf = G(), stirn = netz(kugel(0.2, 22), hautF, 0, 0.18, 0); stirn.scale.set(0.95, 1.12, 1); const nase = netz(kugel(0.045, 10), hautF, 0, 0.17, 0.205); nase.scale.set(0.9, 1.1, 1.3); kopf.add(stirn, nase, netz(kugel(0.05, 10), hautF, -0.19, 0.17, 0), netz(kugel(0.05, 10), hautF, 0.19, 0.17, 0)); for (const s of [-1, 1]) kopf.add(netz(rohr(0.062, 0.062, 0.022, 18), gurke, s * 0.08, 0.235, 0.17, 1.45, 0, s * -0.32), netz(rohr(0.05, 0.05, 0.024, 16), kern, s * 0.0805, 0.236, 0.1715, 1.45, 0, s * -0.32));
      if (art === 'turban') { for (let k = 0; k < 5; k++) kopf.add(netz(new THREE.TorusGeometry(0.17 - k * 0.028, 0.055, 9, 22), mantel, (k % 2 - 0.5) * 0.02, 0.33 + k * 0.05, -0.02, Math.PI / 2 + 0.12, 0.1 * (k % 2 ? 1 : -1))); } else if (art === 'kappe') kopf.add(netz(new THREE.SphereGeometry(0.212, 22, 10, 0, 6.3, 0, 1.25), saum, 0, 0.2, -0.01, -0.15), netz(kugel(0.03, 8), mantel, 0, 0.415, -0.03)); else { for (let k = 0; k < 22; k++) { const a = r() * 6.283; kopf.add(netz(kugel(0.05 + r() * 0.03, 8), mat({ color: 0xcfcac0, roughness: 1 }), Math.cos(a) * 0.17, 0.24 + r() * 0.12, Math.sin(a) * 0.16 - 0.04)); } kopf.add(netz(new THREE.CapsuleGeometry(0.03, 0.16, 4, 8), mat({ color: 0xcfcac0, roughness: 1 }), 0, 0.105, 0.2, 0, 0, Math.PI / 2)); }
      const mund = netz(kugel(0.05, 12), dunkel, 0, 0.07, 0.17); mund.scale.set(1, 0.2, 0.4); const k2 = fest(kopf); k2.add(mund); k2.position.y = 0.62; const g = dazu(leib, k2); g.position.set(x, -0.1, z); g.rotation.y = dreh; g.traverse((o) => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); this.obj.add(g); return { g, kopf: k2, mund, y: -0.1, i };
    });
  }
  bewege(dt) {
    this.t += dt; const t = this.t, p = this.pegel ?? Math.max(0, Math.sin(t * 13) * 0.6 + Math.sin(t * 7.7) * 0.4), an = klemme(this.redet, 0, 1); this.w += (p * an - this.w) * Math.min(1, dt * 18);
    for (const { g, kopf, mund, y, i } of this.leute) { const q = 1 - this.ruhe; g.position.y = y + Math.sin(t * 1.3 + i * 2) * 0.03; g.rotation.z = Math.sin(t * 0.9 + i) * 0.03; g.rotation.x = -0.12 * this.ruhe; mund.scale.y = 0.18 + this.w * (i === 0 ? 1.1 : 0.8) + this.ruhe * (0.25 + 0.2 * Math.sin(t * 1.3 + i)); kopf.rotation.set(-this.w * 0.12 + this.ruhe * (0.32 + 0.05 * Math.sin(t * 1.3 + i)), q * Math.sin(t * 0.5 + i * 1.7) * 0.35, this.ruhe * (i % 2 ? 0.22 : -0.2)); }
  }
}
