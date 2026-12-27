// Baukasten für Orte: schiefe Häuser, Strohdächer, Laternen, Schilder, Fässer. Alles über Angaben gesteuert, damit neue Orte daraus entstehen können.
import * as THREE from 'three';
import { mat, netz, kasten, kugel, rohr, drehkoerper, zufall, malen, verschmelze, textur } from './grund.js';

export const G = (...k) => { const g = new THREE.Group(); if (k.length) g.add(...k); return g; };

export async function werkstoffe() {
  const [bretter, scheune, bruch, putz] = await Promise.all(['bretter_grau', 'scheune', 'bruchstein', 'kratzputz'].map((n) => textur(n)));
  const strohT = malen(256, 256, (g) => { g.fillStyle = '#6b5636'; g.fillRect(0, 0, 256, 256); const r = zufall(12); for (let i = 0; i < 5200; i++) { const h = r(); g.strokeStyle = h < 0.4 ? 'rgba(40,28,16,.5)' : h < 0.8 ? 'rgba(160,132,84,.45)' : 'rgba(205,180,125,.4)'; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y + 14 + r() * 26); g.stroke(); } }); strohT.wrapS = strohT.wrapT = THREE.RepeatWrapping;
  const w = { bretter, scheune,
    holz: mat({ map: scheune, color: 0xc9b094 }), dunkel: mat({ map: scheune, color: 0x7a604a }), balken: mat({ map: scheune, color: 0x5a4434 }), grau: mat({ map: bretter, color: 0xc8c2b8 }),
    stein: mat({ map: bruch, color: 0xa8a49c }), stroh: mat({ map: strohT, bumpMap: strohT, bumpScale: 4, side: THREE.DoubleSide, roughness: 0.95 }), eisen: mat({ color: 0x3c4250, metalness: 0.5, roughness: 0.45 }), messing: mat({ color: 0xe0a83e, metalness: 0.65, roughness: 0.28 }),
    fenster: new THREE.MeshBasicMaterial({ color: 0xffb24d, map: malen(64, 64, (g) => { const v = g.createRadialGradient(30, 40, 4, 32, 34, 44); v.addColorStop(0, '#fff2c8'); v.addColorStop(0.5, '#ffc46a'); v.addColorStop(1, '#a85a1c'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); }) }),
    schein: malen(128, 128, (g) => { const v = g.createRadialGradient(64, 64, 2, 64, 64, 64); for (let i = 0; i <= 10; i++) v.addColorStop(i / 10, `rgba(255,${190 - i * 6},${100 - i * 5},${(0.6 * Math.pow(1 - i / 10, 3.2)).toFixed(3)})`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); }) };
  const farben = new Map(); w.putz = (c) => { if (!farben.has(c)) farben.set(c, mat({ map: putz, color: c })); return farben.get(c); }; w.brett = (c) => { const k = 'b' + c; if (!farben.has(k)) farben.set(k, mat({ map: bretter, color: c })); return farben.get(k); };
  return w;
}

// Streckt die Bildkoordinaten eines Kastens auf echte Maße, damit Bretter und Steine überall gleich groß sind
export function wand(b, h, t, m, x = 0, y = 0, z = 0, masse = 1.6) {
  const g = kasten(b, h, t), u = g.attributes.uv, n = g.attributes.normal; for (let i = 0; i < u.count; i++) { const q = Math.abs(n.getX(i)) > 0.5 ? [t, h] : Math.abs(n.getY(i)) > 0.5 ? [b, t] : [b, h]; u.setXY(i, u.getX(i) * q[0] / masse, u.getY(i) * q[1] / masse); }
  return netz(g, m, x, y, z);
}

// Dickes Strohdach über einem Rechteck: rundum fallend, struppige Kante, first = Länge des Firsts
export function strohdach(b, t, h, first, W, samen = 1, dick = 0.2) {
  const r = zufall(samen * 97 + 5), n = 72, m = 7, P = [], U = [], I = [], rund = (a, k) => { const c = Math.cos(a), s = Math.sin(a), q = 1 / Math.max(Math.abs(c), Math.abs(s)); return [(c * (k + (1 - k) * q)), (s * (k + (1 - k) * q))]; }, jit = Array.from({ length: n }, () => r());
  for (let j = 0; j <= m + 1; j++) for (let i = 0; i <= n; i++) {
    const a = i / n * Math.PI * 2, [cx, cz] = rund(a, 0.3), v = Math.max(0, (j - 1) / m), k = 1 - v, bauch = Math.sin(v * Math.PI) * 0.07, J = jit[i % n];
    const X = (cx * b / 2) * (k + bauch) + Math.sign(cx) * Math.min(1, Math.abs(cx) * 2.4) * first / 2 * v, Z = (cz * t / 2) * (k + bauch) + cz * 0.05 * v;
    let y = v * h - (j <= 1 ? (0.03 + J * 0.09) : 0) + (j > 1 && j <= m ? Math.sin(i * 2.7 + j * 1.9) * 0.014 : 0); if (j === 0) { P.push(X * 0.9, y - dick * 0.55, Z * 0.9); } else P.push(X, y, Z); U.push(i / n * (b + t) * 0.8, v * h * 0.9 - (j === 0 ? 0.15 : 0));
  }
  for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i, c = a + n + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); const d = G(new THREE.Mesh(g, W.stroh)); const f = netz(new THREE.CapsuleGeometry(0.11, first + 0.25, 4, 10), W.stroh, 0, h + 0.02, 0, 0, 0, Math.PI / 2); f.scale.z = 1.3; d.add(f); return d;
}

export function fensterchen(b, h, W, laden = true, licht = true) {
  const g = G(netz(new THREE.PlaneGeometry(b, h), licht ? W.fenster : W.balken, 0, 0, 0.012), netz(kasten(b + 0.12, 0.07, 0.09), W.balken, 0, h / 2 + 0.03, 0.02), netz(kasten(b + 0.2, 0.07, 0.14), W.balken, 0, -h / 2 - 0.03, 0.04), netz(kasten(0.035, h, 0.04), W.balken, 0, 0, 0.02), netz(kasten(b, 0.035, 0.04), W.balken, 0, 0.02, 0.02)); [-1, 1].forEach((s) => { g.add(netz(kasten(0.07, h, 0.08), W.balken, s * (b / 2 + 0.02), 0, 0.02)); if (laden) g.add(netz(kasten(b * 0.52, h, 0.035), W.dunkel, s * (b * 0.8 + 0.03), 0, 0.05, 0, s * -0.3, 0)); }); return g;
}
export function brettertuer(b, h, m, W, klinke = 1) { const g = G(); for (let i = 0; i < 4; i++) g.add(netz(kasten(b / 4 - 0.012, h, 0.05), m, -b / 2 + b / 8 + i * b / 4, h / 2, 0)); [0.2, 0.78].forEach((q) => g.add(netz(kasten(b * 0.94, 0.09, 0.03), W.eisen, 0, h * q, 0.035))); g.add(netz(kugel(0.045, 10), W.messing, klinke * b * 0.36, h * 0.48, 0.065)); return g; }

// Ein Haus nach Angaben: b, h, t Maße; art 'putz' oder 'brett'; farbe; schief [x, z]; dach { h, ueber }; fenster [[Seite, x, y, b, h]]; tuer x oder null; sockel Höhe; pfosten: Fachwerk ja/nein
export function haus(W, a) {
  const { b = 2.6, h = 2, t = 2.2, art = 'putz', farbe = 0xd9c3a0, schief = [0, 0], dach = {}, fenster = [], tuer = null, sockel = 0.35, pfosten = true, samen = 1, licht = true } = a, g = G(), m = art === 'putz' ? W.putz(farbe) : W.brett(farbe);
  g.add(wand(b + 0.14, sockel + 0.5, t + 0.14, W.stein, 0, sockel / 2 - 0.25, 0), wand(b, h, t, m, 0, sockel + h / 2, 0));
  if (pfosten) { for (const x of [-1, 1]) for (const z of [-1, 1]) g.add(netz(kasten(0.13, h, 0.13), W.balken, x * b / 2, sockel + h / 2, z * t / 2)); for (const z of [-1, 1]) g.add(netz(kasten(b, 0.12, 0.1), W.balken, 0, sockel + 0.06, z * t / 2), netz(kasten(b, 0.12, 0.1), W.balken, 0, sockel + h * 0.55, z * t / 2 * 1.0)); for (const x of [-1, 1]) g.add(netz(kasten(0.1, 0.12, t), W.balken, x * b / 2, sockel + 0.06, 0), netz(kasten(0.1, 0.12, t), W.balken, x * b / 2, sockel + h * 0.55, 0), netz(kasten(0.1, h * 0.62, 0.05), W.balken, x * (b / 2 - 0.3), sockel + h * 0.28, t / 2 + 0.02, 0, 0, x * 0.42)); }
  for (const [s, x, y, fb = 0.5, fh = 0.55] of fenster) { const f = fensterchen(fb, fh, W, true, licht); if (s === 'v') f.position.set(x, sockel + y, t / 2 + 0.01); else if (s === 'h') { f.position.set(x, sockel + y, -t / 2 - 0.01); f.rotation.y = Math.PI; } else { const q = s === 'r' ? 1 : -1; f.position.set(q * (b / 2 + 0.01), sockel + y, x); f.rotation.y = q * Math.PI / 2; } g.add(f); }
  if (tuer != null) { const d = brettertuer(0.75, 1.5, W.dunkel, W); d.position.set(tuer, sockel, t / 2 + 0.03); g.add(d, netz(kasten(1, 0.12, 0.5), W.stein, tuer, sockel - 0.08, t / 2 + 0.3)); }
  const { h: dh = 1.3, ueber = 0.45, first = b * 0.45 } = dach, d = strohdach(b + ueber * 2, t + ueber * 2, dh, first, W, samen); d.position.y = sockel + h - 0.08; g.add(d);
  return schiefe(g, ...schief);
}
// Verschmilzt ein Haus und neigt es: oben weiter außen als unten
export function schiefe(g, kx = 0, kz = 0) { const v = verschmelze(g.children.map((o) => [o, g])), M = new THREE.Matrix4().set(1, kx, 0, 0, 0, 1, 0, 0, 0, kz, 1, 0, 0, 0, 0, 1); v.children.forEach((n) => n.geometry.applyMatrix4(M)); return v; }

// Laterne; staerke > 0 gibt ein echtes Licht dazu (Zahl der Lichter eines Ortes nie im Spiel ändern)
export function laterne(W, lichter, staerke = 0, weit = 11) {
  const g = G(netz(kasten(0.2, 0.05, 0.2), W.eisen, 0, 0.17, 0), netz(kasten(0.2, 0.04, 0.2), W.eisen, 0, -0.15, 0), netz(new THREE.ConeGeometry(0.17, 0.14, 4), W.eisen, 0, 0.26, 0, 0, Math.PI / 4)), k = netz(kasten(0.15, 0.27, 0.15), new THREE.MeshBasicMaterial({ color: 0xffd58a, fog: false })); [-1, 1].forEach((a) => [-1, 1].forEach((b) => g.add(netz(kasten(0.02, 0.3, 0.02), W.eisen, a * 0.085, 0, b * 0.085)))); g.add(k);
  if (staerke) { const l = new THREE.PointLight(0xffa850, staerke, weit, 1.7); g.add(l); lichter.push([l, staerke]); } g.add(schimmer(W, 2.1)); return g;
}
export function schimmer(W, gross, farbe = 0xffffff, deck = 1) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: W.schein, color: farbe, opacity: deck, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(gross); s.raycast = () => {}; return s; }
export function tafel(b, h, zeichne, grund = '#e6d3a4') { return netz(kasten(b, h, 0.035), mat({ map: malen(320, Math.round(320 * h / b), (g, B, H) => { g.fillStyle = grund; g.fillRect(0, 0, B, H); const r = zufall(6); for (let i = 0; i < 70; i++) { g.fillStyle = `rgba(60,40,18,${r() * 0.13})`; g.fillRect(0, r() * H, B, 1 + r() * 2); } g.strokeStyle = 'rgba(60,38,18,.8)'; g.lineWidth = 6; g.strokeRect(3, 3, B - 6, H - 6); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; zeichne(g, B, H); }) })); }
export const schrift = (g, t, x, y, px, kursiv) => { g.font = `${kursiv ? 'italic ' : ''}${px}px "IM Fell", serif`; g.fillText(t, x, y); };
export function fass(W, s = 1) { const g = G(netz(drehkoerper([[0, 0], [0.33, 0], [0.42, 0.45], [0.34, 0.92], [0, 0.92]]), W.holz)); [0.16, 0.46, 0.76].forEach((y) => g.add(netz(new THREE.TorusGeometry(y === 0.46 ? 0.42 : 0.385, 0.02, 6, 24), W.eisen, 0, y, 0, Math.PI / 2))); g.scale.setScalar(s); return g; }
export function eimer(W, s = 1) { const g = G(netz(new THREE.CylinderGeometry(0.2, 0.15, 0.34, 18, 1, true), new THREE.MeshStandardMaterial({ color: 0x8a8f96, metalness: 0.5, roughness: 0.5, side: THREE.DoubleSide }), 0, 0.17, 0), netz(new THREE.CircleGeometry(0.17, 18).rotateX(-Math.PI / 2), W.dunkel, 0, 0.12, 0), netz(new THREE.TorusGeometry(0.2, 0.012, 6, 20, Math.PI), W.eisen, 0, 0.33, 0, 0.5)); g.scale.setScalar(s); return g; }
// Schnur mit kleinen Lichtern zwischen zwei Punkten
export function lichterkette(a, b, zahl, durchhang, farben = [0xffc36a, 0xff8f5a, 0xffe2a0]) {
  const g = G(), pkt = (q) => new THREE.Vector3().lerpVectors(a, b, q).add(new THREE.Vector3(0, -durchhang * 4 * q * (1 - q), 0)), seil = netz(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => pkt(i / 12))), 24, 0.01, 4), new THREE.MeshStandardMaterial({ color: 0x1c1712 })); g.add(seil);
  farben.forEach((f, k) => { const n = []; for (let i = k; i < zahl; i += farben.length) n.push(pkt((i + 0.5) / zahl)); const I = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 8, 6), new THREE.MeshBasicMaterial({ color: f, fog: false }), n.length), M = new THREE.Matrix4(); n.forEach((p, i) => I.setMatrixAt(i, M.makeTranslation(p.x, p.y - 0.06, p.z))); I.raycast = () => {}; g.add(I); }); return g;
}
