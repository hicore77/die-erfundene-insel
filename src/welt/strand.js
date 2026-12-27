// Der Maßstabstrand als 3D-Szene. Kennt keine Rätsel, nur Orte, Bilder und Bewegungen.
import * as THREE from 'three';
import { mat, netz, kasten, kugel, rohr, drehkoerper, textur, modell, schatten, zeit, zufall, klemme, stufe, malen, einstellung, verschmelze } from './grund.js';
import { pflanzen } from './palmen.js';
import { ladeLaub } from './laub.js';
import { baueHimmel, baueMond, baueMeer, baueDunst } from './wasser.js';
import { sandStoff, Bewuchs, ritzStoff, rillen, Spuren } from './sand.js';
import { baueRingsum, waldPlaetze, pfadX } from './ringsum.js';
import { baueKleinkram } from './kleinkram.js';
import { bastian, enno, kuno, fussschatten } from './figuren.js';
const { positionWorld, positionLocal, uniform, vec2, vec3, float, mix, smoothstep, sin, mx_noise_float, normalize, cameraPosition, color, dot, max, pow, abs, texture, uv } = THREE.TSL;

const ufer = (x, z) => x * 0.55 + z * 0.83 + 3.2;          // > 0 ist Land
const auf = (x, z) => x * 0.8 - z * 0.6, quer = (x, z) => x * 0.6 + z * 0.8; // Richtung Dorf und quer dazu
// Sandwälle, die der Wind um Kisten, Pfosten und Steine legt: x, z, Radius, Höhe
const waelle = [[0.6, -0.9, 0.72, 0.09], [-5, 3.1, 0.55, 0.08], [-1.7, -0.9, 0.5, 0.035], [2.2, -2.3, 0.25, 0.05], [3.2, -2.1, 0.25, 0.05], [8.8, 3.9, 1.0, 0.12], [-7.9, 5.6, 0.8, 0.1], [-3.7, 0.4, 0.6, 0.03], [8.4, 0.9, 0.45, 0.08], [-7.9, 3.4, 0.45, 0.08]];
export function hoehe(x, z) {
  const d = ufer(x, z), u = auf(x, z), v = quer(x, z);
  let h = d < 0 ? Math.max(-2.4, d * 0.22) : d * 0.075 + 0.12 * Math.sin(x * 0.7 + z * 0.3) * stufe(1, 4, d);
  const trocken = stufe(0.9, 3.8, d); // flache Wellen im trockenen Sand
  if (trocken) h += trocken * (0.075 * Math.sin(x * 1.05 + 0.9 * Math.sin(z * 0.7) + 0.5) * Math.sin(z * 0.85 - x * 0.25 + 1) + 0.045 * Math.sin(z * 1.9 + x * 0.8 + Math.sin(x * 0.9)) + 0.03 * Math.sin(x * 2.4 - z * 1.3 + 2));
  if (d > 0) h = Math.max(h, 0.06 * d); // keine Mulde unter dem Meeresspiegel
  for (const [a, b, r, t] of waelle) { const q = Math.hypot(x - a, z - b); if (q < r + 0.9) h += t * Math.exp(-(((q - r) / 0.27) ** 2)); }
  const land = stufe(0.1, 2.2, d);
  h += 5.2 * stufe(6.6, 17, u) * land;
  h += (2.7 + 0.5 * Math.sin(x * 1.3) + 0.4 * Math.sin(z * 1.9)) * stufe(1.0, 2.9, Math.abs(v - 1.1)) * stufe(4.9, 8, u) * land;
  h += 2.2 * stufe(-9, -15, x) * stufe(0, 5, d);
  if (d > 18) { // hinter der Lichtung steigt der Wald an, der Pfad liegt in einer flachen Mulde
    const w = stufe(20.5, 47, d + 1.1 * Math.sin(x * 0.31) + 0.7 * Math.sin(x * 0.8 + 2)), n = Math.abs(x - pfadX(z)); h += 9 * w + stufe(20.5, 26, d) * (0.4 * Math.sin(x * 0.9 + z * 0.4) + 0.3 * Math.sin(z * 0.8 - x * 0.5)) * stufe(1, 2.4, n);
  }
  return h;
}
// Stützstellen des Bodennetzes: zwischen a und b fein, nach außen immer gröber
function achse(n, von, a, b, bis) { const innen = Math.round((b - a) / 0.237 * n), links = innen * 0.62 | 0, rechts = links, l = []; for (let i = links; i > 0; i--) l.push(a - (a - von) * (i / links) ** 2.2); for (let i = 0; i <= innen; i++) l.push(a + (b - a) * i / innen); for (let i = 1; i <= rechts; i++) l.push(b + (bis - b) * (i / rechts) ** 2.2); return l; }

export async function baueStrand(szene, guete) {
  const niedrig = guete === 'niedrig'; einstellung.relief = !niedrig;
  const [klippeN, laubT, laubN, wieseT, sand, klippe, bretter, scheune, felsT, felsM, felsM2, felsM3, moeweM, muschelM] = await Promise.all([niedrig ? null : textur('fels_n', 1, false), textur('waldboden'), niedrig ? null : textur('waldboden_n', 1, false), textur('wiese'), textur('sand'), textur('sandfoto'), textur('bretter_grau'), textur('scheune'), textur('fels'), modell('fels_1'), modell('fels_2'), modell('fels_3'), modell('moewe'), modell('zs_muschel')]);
  const [B, E, K] = await Promise.all([bastian(), enno(), kuno()]); if (niedrig) [B, E].forEach(fussschatten);
  const mond = new THREE.Vector3(-7.2, 4.1, -24);

  // ---- Himmel mit Wolken, Sternen und Mond ----
  baueHimmel(szene, mond, niedrig);
  baueMond(szene, mond);

  // ---- Licht ----
  baueDunst(szene, mond, 14, 0.0125);
  szene.add(new THREE.HemisphereLight(0x7d9be0, 0x3a3026, niedrig ? 1.1 : 0.75));
  const mondL = new THREE.DirectionalLight(0xbccfff, 3.1); mondL.position.set(-9, 15, -9); mondL.target.position.set(1, 0, 0); szene.add(mondL, mondL.target);
  szene.userData.mondlicht = mondL; if (!niedrig) { mondL.castShadow = true; mondL.shadow.mapSize.setScalar(guete === 'hoch' ? 2048 : 1024); Object.assign(mondL.shadow.camera, { left: -15, right: 15, top: 14, bottom: -12, near: 1, far: 50 }); mondL.shadow.bias = -0.0006; mondL.shadow.normalBias = 0.03; }
  const vorn = new THREE.DirectionalLight(0xf0d2bc, 0.62); vorn.position.set(5, 7, 14); szene.add(vorn);

  // ---- Boden ----
  const gx = achse(niedrig ? 0.7 : 1, -95, -12, 16, 75), gz = achse(niedrig ? 0.7 : 1, -32, -11, 24, 95), bg = new THREE.PlaneGeometry(1, 1, gx.length - 1, gz.length - 1);
  const bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) { const x = gx[i % gx.length], z = gz[i / gx.length | 0]; bp.setXYZ(i, x, hoehe(x, z), z); } bg.computeVertexNormals(); bg.computeBoundingSphere();
  const bewuchs = new Bewuchs(), bm = sandStoff({ sand, klippe, klippeN, laub: laubT, laubN, wiese: wieseT }, bewuchs, niedrig);
  const boden = new THREE.Mesh(bg, bm); boden.receiveShadow = true; szene.add(boden);
  const auflegen = (b, t, map, x, z, dreh, deck = 1) => { const g = new THREE.PlaneGeometry(b, t, 14, 14).rotateX(-Math.PI / 2).rotateY(dreh), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + x, hoehe(p.getX(i) + x, p.getZ(i) + z) + 0.025, p.getZ(i) + z); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat({ map, transparent: true, opacity: deck, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; m.raycast = () => {}; szene.add(m); return m; };
  // Windrose, mit dem Stock in den Sand geritzt
  { const dreh = 0.35, m = auflegen(4.6, 4.6, null, -0.6, 4.2, dreh); m.material = ritzStoff(rillen(niedrig ? 512 : 1024, (g, n) => { g.scale(n / 512, n / 512); g.translate(256, 256); g.strokeStyle = '#fff'; g.lineCap = 'round'; g.lineWidth = 6; [228, 122].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); const l = i % 2 ? 150 : 206; g.beginPath(); g.moveTo(0, -l); g.lineTo(l * 0.14, -l * 0.2); g.lineTo(0, 0); g.lineTo(-l * 0.14, -l * 0.2); g.closePath(); g.stroke(); g.restore(); } g.font = '40px "IM Fell", serif'; g.fillStyle = '#fff'; g.textAlign = 'center'; g.fillText('N', 34, -168); }), THREE.TSL.vec2(Math.cos(dreh), Math.sin(dreh)), 1.5, 1, -1); }
  const spuren = new Spuren(szene, hoehe, niedrig ? 260 : 800);
  // Gestrichelter Weg wie auf der Karte
  const strich = malen(64, 32, (g) => { g.fillStyle = '#8e2b22'; g.beginPath(); g.roundRect(4, 7, 56, 18, 8); g.fill(); });
  const weg = new THREE.CatmullRomCurve3([[1.3, 3], [3, 1.4], [4.4, -1], [5.8, -3], [7.6, -4.6], [9.6, -6.2], [11.6, -7.8]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
  for (let i = 0; i < 15; i++) { const p = weg.getPointAt(i / 14), t = weg.getTangentAt(i / 14); auflegen(0.62, 0.24, strich, p.x, p.z, Math.atan2(-t.z, t.x), 0.8); }

  // ---- Bausteine ----
  const holz = mat({ map: scheune, color: 0xc9b094 }), grau = mat({ map: bretter, color: 0xc8c2b8 }), dunkel = mat({ map: scheune, color: 0x7a604a }), eisen = mat({ color: 0x3c4250, metalness: 0.5, roughness: 0.45 }), messing = mat({ color: 0xe0a83e, metalness: 0.65, roughness: 0.28 });
  const setze = (g, x, z, ry = 0, dy = 0) => { g.position.set(x, hoehe(x, z) + dy, z); g.rotation.y = ry; szene.add(g); return g; };
  const G = (...k) => { const g = new THREE.Group(); if (k.length) g.add(...k); return g; };
  const fertig = (g) => schatten(g);
  const lichter = [];
  const laterne = (x, y, z, staerke = 9) => { const g = G(netz(kasten(0.2, 0.05, 0.2), eisen, 0, 0.17, 0), netz(kasten(0.2, 0.04, 0.2), eisen, 0, -0.15, 0), netz(new THREE.ConeGeometry(0.17, 0.14, 4), eisen, 0, 0.26, 0, 0, Math.PI / 4)); const k = netz(kasten(0.15, 0.27, 0.15), new THREE.MeshBasicMaterial({ color: 0xffd58a, fog: false })); [-1, 1].forEach((a) => [-1, 1].forEach((b) => g.add(netz(kasten(0.02, 0.3, 0.02), eisen, a * 0.085, 0, b * 0.085)))); g.add(k); const l = new THREE.PointLight(0xffa850, staerke, 11, 1.7); l.position.y = 0.02; g.add(l); lichter.push([l, staerke]); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(2.1); g.add(s); g.position.set(x, y, z); return g; };
  const schein = malen(128, 128, (g) => { const v = g.createRadialGradient(64, 64, 2, 64, 64, 64); for (let i = 0; i <= 10; i++) v.addColorStop(i / 10, `rgba(255,${190 - i * 6},${100 - i * 5},${(0.6 * Math.pow(1 - i / 10, 3.2)).toFixed(3)})`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); });

  // Steg = Maßstabsbalken
  const steg = G(); { const hell = mat({ map: bretter, color: 0xffffff }), schw = mat({ map: bretter, color: 0x23242c });
    for (let i = 0; i < 8; i++) { const seg = netz(kasten(1.5, 0.12, 1.25), i % 2 ? schw : hell, 0, 0.5, -0.62 - i * 1.25); steg.add(seg); if (i % 2) [-1, 1].forEach((s) => steg.add(netz(rohr(0.09, 0.1, 2.6, 10), dunkel, s * 0.72, -0.45, -0.62 - i * 1.25))); }
    for (let i = 0; i < 3; i++) { const z = malen(128, 128, (g) => { g.fillStyle = '#ead9ae'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1d1a18'; g.font = '92px "IM Fell", serif'; g.textAlign = 'center'; g.fillText(['0', '5', '10'][i], 64, 96); }); const pf = -0.1 - i * 4.4; steg.add(netz(rohr(0.04, 0.05, 1.5, 8), dunkel, 0.86, 0.8, pf), netz(kasten(0.42, 0.42, 0.04), mat({ map: z }), 0.86, 1.42, pf + 0.05)); }
    steg.position.set(-5.3, 0, -0.1); steg.rotation.y = 0.3; szene.add(steg); fertig(steg);
    steg.add(netz(rohr(0.05, 0.06, 2.3, 8), dunkel, -0.86, 1.1, -0.2)); const l = laterne(-0.86, 2.2, -0.2, 11); steg.add(l); steg.add(laterne(-0.6, 1.0, -8.6, 5)); }

  steg.updateMatrixWorld(true); baueMeer(szene, guete, mond, [[-0.86, 2.2, -0.2, 1], [-0.6, 1.0, -8.6, 0.6]].map(([x, y, z, k]) => [...new THREE.Vector3(x, y, z).applyMatrix4(steg.matrixWorld).toArray(), k]));

  // Wrack
  const wrack = G(); { const planke = mat({ map: scheune, color: 0x9a7b5c, side: THREE.DoubleSide });
    const rumpf = (t, w) => { const y = Math.pow(Math.abs(w), 0.55), b = 1.35 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.6) * y; return [Math.sign(w) * b, 1.9 * y * y * y + 0.5 * t * t * y, t * 3.6]; };
    for (let s = -1; s <= 1; s += 2) for (let r = 0; r < 7; r++) for (let q = 0; q < 6; q++) { if ((q * 7 + r * 3 + (s > 0 ? 5 : 0)) % 11 === 0 || (s > 0 && r > 3 && q > 3)) continue; const a = rumpf(-1 + q / 3, s * (r + 0.05) / 7), b = rumpf(-1 + (q + 0.97) / 3, s * (r + 0.05) / 7), c = rumpf(-1 + (q + 0.97) / 3, s * (r + 0.93) / 7), d = rumpf(-1 + q / 3, s * (r + 0.93) / 7); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, r * 0.2, 1, r * 0.2, 1, r * 0.2 + 0.18, 0, r * 0.2 + 0.18], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const m = new THREE.Mesh(g, planke); wrack.add(m); }
    for (let q = -3; q <= 3; q++) for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 7; k++) pts.push(new THREE.Vector3(...rumpf(q / 3.6, s * (k + 0.2) / 6.6))); wrack.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 9, 0.065, 6), dunkel)); }
    wrack.add(netz(kasten(0.2, 0.24, 6.6), dunkel, 0, -0.02, 0), netz(kasten(0.2, 2.9, 0.26), dunkel, 0, 1.35, 3.72, 0.16), netz(rohr(0.05, 0.1, 2.6, 8), dunkel, 0, 2.95, 4.6, 1.05), netz(kasten(0.2, 2.2, 0.24), dunkel, 0, 1.1, -3.6, -0.1), netz(rohr(0.09, 0.15, 5, 10), dunkel, 0, 2.4, -0.3, 0.1, 0, 0.06), netz(rohr(0.05, 0.05, 2.9, 8), dunkel, -0.12, 3.9, -0.1, 0, 0, Math.PI / 2 + 0.16));
    const st = new THREE.PlaneGeometry(2.5, 2.2, 12, 10), sp = st.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i); sp.setZ(i, 0.35 * Math.cos(x * 1.1) * (1 - (y / 1.1) ** 2) + 0.05 * Math.sin(x * 7)); if (y < -1) sp.setY(i, y + 0.5 * Math.abs(Math.sin(x * 4.3)) + (x > 0.4 ? 0.6 : 0)); } st.computeVertexNormals(); const tuch = malen(512, 512, (g) => { g.fillStyle = '#b9a988'; g.fillRect(0, 0, 512, 512); const r = zufall(3); for (let i = 0; i < 512; i += 3) { g.fillStyle = `rgba(60,45,30,${0.03 + r() * 0.07})`; g.fillRect(i, 0, 1, 512); g.fillRect(0, i, 512, 1); } for (let i = 1; i < 5; i++) { g.fillStyle = 'rgba(50,36,22,.5)'; g.fillRect(i * 102, 0, 3, 512); for (let y = 0; y < 512; y += 12) g.fillRect(i * 102 - 4, y, 11, 2); } for (let i = 0; i < 26; i++) { const x = r() * 512, y = 512 - r() * r() * 512, q = 20 + r() * 80, v = g.createRadialGradient(x, y, 1, x, y, q); v.addColorStop(0, `rgba(58,44,30,${0.15 + r() * 0.3})`); v.addColorStop(1, 'rgba(60,46,30,0)'); g.fillStyle = v; g.fillRect(0, 0, 512, 512); } }); const segel = new THREE.Mesh(st, mat({ map: tuch, side: THREE.DoubleSide })); segel.position.set(-0.2, 2.75, 0); segel.rotation.z = 0.16; wrack.add(segel);
    wrack.position.set(0.1, -0.35, -5.4); wrack.rotation.set(-0.1, 0.62, -0.42); szene.add(wrack); fertig(wrack); const fest = verschmelze([[wrack]]); wrack.clear(); szene.add(...fest.children); }

  // Schiffsglocke am Balken
  const glocke = G(); let schwing; { glocke.add(netz(rohr(0.08, 0.1, 2.1, 10), dunkel, -0.55, 0.95, 0, 0, 0, 0.05), netz(rohr(0.08, 0.1, 2.1, 10), dunkel, 0.55, 0.95, 0, 0, 0, -0.05), netz(kasten(1.45, 0.14, 0.16), dunkel, 0, 2.0, 0));
    schwing = G(netz(drehkoerper([[0, 0], [0.09, -0.02], [0.16, -0.1], [0.19, -0.3], [0.24, -0.44], [0.3, -0.5], [0.27, -0.5], [0, -0.42]]), messing), netz(kugel(0.06), eisen, 0, -0.52, 0), netz(rohr(0.012, 0.012, 0.35, 6), mat({ color: 0xd8c9a4 }), 0, -0.72, 0)); schwing.position.y = 1.9; glocke.add(schwing); setze(glocke, 2.7, -2.2, -0.2); fertig(glocke); }

  // Proviantkiste mit Zwieback
  const kiste = G(), kekse = G(); { const auf_ = malen(256, 128, (g) => { g.fillStyle = '#c9a877'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = '34px "IM Fell", serif'; g.fillText('Verpflegung', 128, 58); g.font = 'italic 26px "IM Fell", serif'; g.fillText('erste Klasse', 128, 94); });
    kiste.add(netz(kasten(0.95, 0.55, 0.65), holz, 0, 0.27, 0), netz(kasten(0.6, 0.3, 0.02), mat({ map: auf_ }), 0, 0.29, 0.335), netz(kasten(0.99, 0.07, 0.69), dunkel, 0.1, 0.62, -0.18, -0.5, 0.1, 0)); [-1, 1].forEach((s) => kiste.add(netz(kasten(0.08, 0.57, 0.69), dunkel, s * 0.45, 0.28, 0)));
    for (let i = 0; i < 3; i++) kekse.add(netz(kasten(0.2, 0.05, 0.15), mat({ color: 0xe0b878 }), -0.2 + i * 0.2, 0.57, 0.22, 0.2, i, 0)); kiste.add(kekse); setze(kiste, 0.6, -0.9, 0.3, 0.03); fertig(kiste); }

  // Regentonne
  const tonne = G(); { tonne.add(netz(drehkoerper([[0, 0], [0.33, 0], [0.42, 0.45], [0.34, 0.92], [0.29, 0.92], [0.29, 0.8], [0, 0.8]]), holz)); [0.16, 0.46, 0.76].forEach((y) => tonne.add(netz(new THREE.TorusGeometry(y === 0.46 ? 0.42 : 0.385, 0.02, 8, 28), eisen, 0, y, 0, Math.PI / 2))); const w = netz(new THREE.CircleGeometry(0.29, 24).rotateX(-Math.PI / 2), mat({ color: 0x2a5068, roughness: 0.08, metalness: 0.3 }), 0, 0.84, 0); tonne.add(w); setze(tonne, -5.0, 3.1, 0, -0.04); fertig(tonne); }

  // Kartenrohr
  const kartenrohr = G(netz(rohr(0.085, 0.085, 0.85, 16), mat({ color: 0x8a3b28 }), 0, 0, 0, 0, 0, Math.PI / 2), netz(rohr(0.1, 0.1, 0.12, 16), messing, -0.42, 0, 0, 0, 0, Math.PI / 2), netz(rohr(0.1, 0.1, 0.12, 16), messing, 0.42, 0, 0, 0, 0, Math.PI / 2)); setze(kartenrohr, -1.7, -0.9, 0.5, 0.11); fertig(kartenrohr);

  // Fels: ein Tintenklecks aus Stein
  const fels = G(), felsLeib = G(); fels.add(felsLeib); { const m = mat({ color: 0x0c0d15, roughness: 0.16, metalness: 0.25 });
    const k = netz(new THREE.SphereGeometry(1, 72, 48), m, 0, 0.95, 0); { const p = k.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), q = 1 + 0.09 * Math.sin(a * 5 + 1) * (1 - y * y) + 0.05 * Math.sin(y * 7 + a * 3) + (y < -0.3 ? 0.18 * Math.max(0, Math.sin(a * 7)) : 0); p.setXYZ(i, x * q * 1.45, y * q * 1.18, z * q * 1.2); } k.geometry.computeVertexNormals(); }
    felsLeib.add(k); [[-1.75, 0.12, 0.6, 0.24], [1.7, 0.1, 0.8, 0.2], [-1.35, 0.08, 1.2, 0.13], [0.5, 0.1, 1.55, 0.17], [2.05, 0.06, 0.45, 0.1], [-2.05, 0.05, 0.1, 0.1]].forEach(([x, y, z, r]) => { const t = netz(kugel(r), m, x, y, z); t.scale.y = 0.55; felsLeib.add(t); });
    fertig(felsLeib); }
  const felsOrt = { x: 5.7, z: -3.0 }; setze(fels, felsOrt.x, felsOrt.z, -0.35, -0.1);
  // Reisegepäck
  const gepaeck = G(); { const leder = malen(256, 256, (g) => { g.fillStyle = '#c4b8a8'; g.fillRect(0, 0, 256, 256); const r = zufall(17); for (let i = 0; i < 900; i++) { g.strokeStyle = r() < 0.6 ? `rgba(40,25,15,${r() * 0.22})` : `rgba(255,240,215,${r() * 0.2})`; g.lineWidth = 0.6 + r() * 1.6; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 34, y + (r() - 0.5) * 22); g.stroke(); } for (let i = 0; i < 40; i++) { const x = r() < 0.5 ? r() * 256 : Math.round(r()) * 256, y = Math.round(r()) * 256, q = 12 + r() * 40, v = g.createRadialGradient(x, y, 1, x, y, q); v.addColorStop(0, 'rgba(35,22,14,.4)'); v.addColorStop(1, 'rgba(35,22,14,0)'); g.fillStyle = v; g.fillRect(0, 0, 256, 256); } }), kof = (b, h, t, f, x, z, y = 0, r = 0) => { const g = G(netz(kasten(b, h, t), mat({ map: leder, color: f, roughness: 0.6 }), 0, h / 2, 0), netz(new THREE.TorusGeometry(0.09, 0.02, 8, 12, Math.PI), eisen, 0, h, 0)); [-0.3, 0.3].forEach((q) => g.add(netz(kasten(0.06, h + 0.02, t + 0.02), dunkel, q * b, h / 2, 0))); g.position.set(x, y, z); g.rotation.y = r; return g; };
    gepaeck.add(kof(0.95, 0.62, 0.3, 0x8a4a30, -0.9, 1.75, 0, 0.15), kof(0.75, 0.5, 0.28, 0x4f6a55, 0.35, 1.9, 0, -0.2), kof(0.55, 0.36, 0.24, 0xa8803f, -0.85, 1.75, 0.63, 0.3)); setze(gepaeck, felsOrt.x, felsOrt.z, -0.35); fertig(gepaeck); }
  const hut = G(netz(rohr(0.62, 0.62, 0.05, 28), mat({ color: 0x6a4a2c })), netz(rohr(0.3, 0.38, 0.36, 24), mat({ color: 0x6a4a2c }), 0, 0.2, 0), netz(rohr(0.385, 0.39, 0.08, 24), mat({ color: 0x9c2f35 }), 0, 0.07, 0)); hut.position.set(0.1, 2.08, 0); hut.rotation.set(0.05, 0, -0.14); felsLeib.add(hut); fertig(hut);
  // Kasse mit Schranke
  const kasse = G(); { const rot = mat({ map: bretter, color: 0xa04a3e }), creme = mat({ map: bretter, color: 0xf3e6c4 });
    kasse.add(netz(kasten(1.5, 0.95, 1.2), rot, 0, 0.47, 0), netz(kasten(1.7, 0.08, 0.5), dunkel, 0, 0.98, 0.6)); [-1, 1].forEach((a) => [-1, 1].forEach((b) => kasse.add(netz(kasten(0.09, 1.5, 0.09), creme, a * 0.7, 1.65, b * 0.55))));
    kasse.add(netz(kasten(1.5, 1.5, 0.06), rot, 0, 1.65, -0.57)); for (let i = 0; i < 6; i++) kasse.add(netz(kasten(0.32, 0.07, 1.75), i % 2 ? rot : creme, -0.8 + i * 0.32, 2.48, 0.08, 0.16));
    const t = malen(512, 128, (g) => { g.fillStyle = '#f7ebc8'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#8e2b22'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = '66px "IM Fell", serif'; g.fillText('Nur mit Karte', 256, 86); }); kasse.add(netz(kasten(1.75, 0.44, 0.05), mat({ map: t }), 0, 2.82, 0.5));
    K.obj.position.set(0, 0.42, -0.1); kasse.add(K.obj); kasse.add(laterne(-0.62, 2.12, 0.62, 3.2)); setze(kasse, 7.25, -0.7, -0.55, -0.1); kasse.position.y = hoehe(6.9, -0.6) - 0.1; fertig(kasse);
    // Das Licht hängt fest in der Szene und wird nur dunkel gestellt. Käme es erst mit der Kasse dazu, müsste die Grafikkarte mitten im Spiel alle Werkstoffe neu übersetzen, und das Bild friert ein.
    kasse.updateMatrixWorld(true); const l = lichter.at(-1); l[2] = kasse; szene.attach(l[0]); }
  const schranke = G(), balken = G(); { schranke.add(netz(rohr(0.1, 0.12, 1.15, 12), eisen, 0, 0.55, 0)); for (let i = 0; i < 7; i++) balken.add(netz(rohr(0.055, 0.055, 0.42, 10), mat({ color: i % 2 ? 0xf5f0e2 : 0xc93a32 }), -0.25 - i * 0.42, 0, 0, 0, 0, Math.PI / 2)); balken.position.set(0, 1.0, 0.12); schranke.add(balken); setze(schranke, 6.7, -1.9, 0.5); fertig(schranke); }
  const schild = G(netz(rohr(0.05, 0.05, 1.1, 8), dunkel, 0, 0.5, 0), netz(kasten(1.15, 0.55, 0.05), mat({ map: malen(384, 184, (g) => { g.fillStyle = '#ead9ae'; g.fillRect(0, 0, 384, 184); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = '52px "IM Fell", serif'; g.fillText('Naturdenkmal', 192, 78); g.font = 'italic 38px "IM Fell", serif'; g.fillText('Bitte nicht füttern', 192, 138); }) }), 0, 1.1, 0.04)); setze(schild, 2.95, -4.0, 0.15); schild.position.y = Math.max(schild.position.y, 0.1); fertig(schild);
  // Ennos Aushang für eigene Ausreden: steht von Anfang an unsichtbar da, nur das Blatt wird später beschriftet
  const zettel = malen(512, 384, () => {}), aushang = G(netz(rohr(0.045, 0.055, 1.75, 8), dunkel, -0.42, 0.78, 0), netz(rohr(0.045, 0.055, 1.7, 8), dunkel, 0.42, 0.76, 0), netz(kasten(1.12, 0.86, 0.05), dunkel, 0, 1.25, 0.03), netz(kasten(1.0, 0.75, 0.02), mat({ map: zettel, roughness: 0.95 }), 0, 1.25, 0.065)); let aushangText = null;
  function beschrifte(name) {
    if (name === aushangText) return; aushangText = name; const g = zettel.image.getContext('2d'); g.fillStyle = '#efe0b6'; g.fillRect(0, 0, 512, 384); g.strokeStyle = '#8e2b22'; g.lineWidth = 5; g.strokeRect(16, 16, 480, 352);
    g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = 'italic 36px "IM Fell", serif'; g.fillText('Amtlich festgestellt:', 256, 72);
    let q = 74, zeilen; do { g.font = `${q}px "IM Fell", serif`; zeilen = ['']; for (const w of name.split(' ')) { const t = (zeilen.at(-1) + ' ' + w).trim(); if (g.measureText(t).width > 440 && zeilen.at(-1)) zeilen.push(w); else zeilen[zeilen.length - 1] = t; } q -= 4; } while (q > 26 && (zeilen.length > 3 || zeilen.length * q * 1.05 > 190 || zeilen.some((z) => g.measureText(z).width > 440)));
    zeilen.forEach((z, i) => g.fillText(z, 256, 196 + (i - (zeilen.length - 1) / 2) * q * 1.08 + q * 0.3)); g.font = 'italic 30px "IM Fell", serif'; g.fillText('E. Maßlos, Strandvogt', 200, 342);
    g.save(); g.translate(428, 312); g.rotate(-0.25); g.strokeStyle = g.fillStyle = 'rgba(142,43,34,.8)'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 44, 0, 7); g.stroke(); g.font = '25px "IM Fell", serif'; g.fillText('wahr', 0, 8); g.restore(); zettel.needsUpdate = true;
  }
  aushang.visible = false; setze(aushang, 3.3, 1.5, 0.05); fertig(aushang);

  // ---- Umgebung aus Hicore Ride ----
  const stein = mat({ map: felsT, color: 0x9a96a0 }), gross = [felsM, felsM2, felsM3].map((m) => { let g; m.updateMatrixWorld(true); m.traverse((o) => { if (o.isMesh) g = o.geometry.clone().applyMatrix4(o.matrixWorld); }); if (!g.attributes.uv) { const p = g.attributes.position, u = []; for (let i = 0; i < p.count; i++) u.push((p.getX(i) + p.getZ(i) * 0.6) * 0.6, p.getY(i) * 0.7); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); } g.deleteAttribute('color'); return g; });
  [[3.7, -4.9, 0.9, 1], [7.5, -4.9, 0.6, 2.2], [9.6, -2.9, 0.8, 0.5], [-8.6, 0.6, 0.8, 1.7], [-7.9, 5.6, 0.7, 0.4], [-3.0, -4.6, 0.5, 3], [-9.6, -2.6, 1.1, 2.6], [8.8, 3.9, 0.9, 4], [4.4, -6.6, 1.1, 5]].forEach(([x, z, s, r], i) => { const m = netz(gross[i % 3], stein); m.scale.setScalar(s); setze(m, x, z, r, -0.32 * s); fertig(m); });
  [[-2.6, 1.3, 0.12], [1.9, 0.9, 0.09], [-3.7, 5.3, 0.13], [3.4, 4.6, 0.1]].forEach(([x, z, s], i) => { const m = muschelM.clone(true); m.scale.setScalar(s * 2); m.traverse((o) => { if (o.isMesh) o.material = i % 2 ? messingMuschel : perle; }); setze(m, x, z, i * 2, 0.03); schatten(m); });
  const moewen = [[3.3, 0, 0, glocke], [-5.8, 1.32, -4.4]].map(([, y, , an], i) => { const m = moeweM.clone(true); m.traverse((o) => { if (o.isMesh) { const alt = o.material; o.material = mat({ color: alt.color, roughness: 0.8 }); } }); m.scale.setScalar(0.95); if (an) { m.position.set(0.35, 2.06, 0); m.rotation.y = -0.6; an.add(m); } else { m.position.set(0.86, 1.62, -8.9); m.rotation.y = 0.8; steg.add(m); } schatten(m); return m; });
  // Dorf Vorläufig
  const huetten = [], dorf = G(), strohT = malen(256, 256, (g) => { g.fillStyle = '#6b5636'; g.fillRect(0, 0, 256, 256); const r = zufall(12); for (let i = 0; i < 5200; i++) { const h = r(); g.strokeStyle = h < 0.4 ? 'rgba(40,28,16,.5)' : h < 0.8 ? 'rgba(160,132,84,.45)' : 'rgba(205,180,125,.4)'; const x = r() * 256, y = r() * 256; g.beginPath(); g.moveTo(x, y); g.lineTo(x + (r() - 0.5) * 7, y + 14 + r() * 26); g.stroke(); } }); strohT.wrapS = strohT.wrapT = THREE.RepeatWrapping; strohT.repeat.set(4, 1.5);
  const stroh = mat({ map: strohT, bumpMap: strohT, bumpScale: 4, side: THREE.DoubleSide }), fenster = new THREE.MeshBasicMaterial({ color: 0xffb24d, fog: false });
  [[10.6, -8.6, 0.3, 0xa98a70], [12.3, -7.9, -0.2, 0x8f9a86], [11.7, -10.0, 0.1, 0x9b8f82], [13.9, -9.0, 0.5, 0xa07868]].forEach(([x, z, r, f]) => { const wand = mat({ map: bretter, color: f }), g = G(netz(kasten(1.35, 0.95, 1.1), wand, 0, 0.78, 0), netz(kasten(1.8, 0.07, 1.75), dunkel, 0, 0.3, 0.12), netz(kasten(0.26, 0.6, 0.03), dunkel, 0.32, 0.64, 0.56)); // Pfahlbau mit Palmstrohdach
    [-0.8, 0.8].forEach((a) => [-0.65, 0.9].forEach((b) => g.add(netz(rohr(0.045, 0.055, b > 0 ? 2.1 : 1.0, 7), dunkel, a, b > 0 ? 0.35 : -0.1, b)))); g.add(netz(kasten(1.6, 0.04, 0.04), dunkel, 0, 0.72, 0.9));
    [[1.35, 0.75, 1.62], [0.98, 0.62, 1.98]].forEach(([q, h, y]) => { const d = netz(new THREE.ConeGeometry(q, h, 18, 3, true), stroh, 0, y, 0.08), p = d.geometry.attributes.position; for (let i = 0; i < p.count; i++) if (p.getY(i) < -h * 0.4) p.setY(i, p.getY(i) - (i % 3) * 0.05); d.geometry.computeVertexNormals(); g.add(d); });
    g.add(netz(kasten(0.3, 0.32, 0.03), fenster, -0.3, 0.86, 0.56), netz(kasten(0.02, 0.32, 0.04), dunkel, -0.3, 0.86, 0.565), netz(kasten(0.3, 0.02, 0.04), dunkel, -0.3, 0.86, 0.565)); setze(g, x, z, r, 0.25); fertig(g); huetten.push([g]); });
  szene.add(...verschmelze(huetten).children); huetten.forEach(([g]) => g.removeFromParent());
  szene.add(dorf);
  const plaetze = [['palme1', 9.6, -3.4, 1, 2.6], ['palme2', 8.4, 0.9, 1, 1.2], ['palme3', -7.9, 3.4, 1, 0.4], ['palme1', -9.2, 5.6, 1.05, 4], ['palme2', 8.0, -7.6, 0.8, 2], ['palme3', 10.8, 2.6, 1.1, 3.6], ['palme1', 6.9, -8.6, 0.72, 0.6], ['palme2', -11.4, 3.2, 0.95],
    ['fern1', 9.2, -11.4, 0.8], ['fern2', 13.6, -5.4, 1], ['fern1', 15.6, -9.5, 1], ['fern2', 12.0, -1.6, 1], ['fern1', 14.6, 1.6, 1], ['fern2', 15.4, -12.4, 0.9], ['fern1', 17.6, -6.8, 1.1], ['fern2', -12.6, 7.2, 1.1], ['fern1', 11.9, -12.6, 0.8], ['fern2', 17.8, -2.0, 1.1],
    ['banane', 9.0, -2.2, 1], ['banane', 8.2, -6.2, 0.9], ['banane', -8.6, 2.2, 1], ['banane', 10.4, 0.2, 1.2], ['banane', 11.4, -4.6, 1.2], ['farn', 8.0, 2.2, 1], ['farn', 7.9, -5.5, 0.9], ['farn', -7.4, 4.8, 1.1], ['farn', -8.8, 3.6, 1.2], ['farn', 8.9, 3.2, 1.2], ['farn', 9.6, -6.0, 1.1], ['farn', 9.3, -0.6, 1.2],
    ['strauch', 8.6, -3.4, 1.1], ['strauch', 9.0, 1.9, 1.3], ['strauch', -9.6, 4.3, 1.4], ['strauch', 10.4, -6.7, 1.3], ['strauch', 11.6, 1.2, 1.5], ['strauch', 10.2, 4.0, 1.4], ['strauch', 12.6, -3.2, 1.5], ['strauch', 6.9, -7.4, 0.9], ['bluete', 7.7, 3.4, 0.9], ['bluete', -7.0, 5.6, 0.9], ['bluete', 8.3, -4.7, 0.9], ['bluete', 9.9, -1.9, 1.2],
    ['winde', 7.4, 5.2, 1.2], ['winde', 6.7, 6.3, 0.9], ['winde', 7.6, 1.6, 1], ['winde', -7.4, 6.2, 1.1], ['winde', -6.9, 7.4, 0.8], ['winde', 8.2, 8.4, 1.3], ['winde', -8.4, 11.6, 1.2]];
  { const r = zufall(31); for (let i = 0, n = 0; i < 4000 && n < 150; i++) { const x = -14 + r() * 28, z = -11 + r() * 18, h = hoehe(x, z); if (h < 0.62 + r() * 1.2 || (Math.abs(quer(x, z) - 1.1) < 1.3 && auf(x, z) > 2) || ufer(x, z) < 6.3 || (Math.abs(x) < 6.6 && z > 1)) continue; plaetze.push(['gras', x, z, 0.7 + r() * 0.8]); n++; } }
  plaetze.push(...waldPlaetze(hoehe, ufer, niedrig));
  bewuchs.fuelle(plaetze); const dreieckeBaum = pflanzen(szene, plaetze, hoehe, guete, mond, await ladeLaub(niedrig));
  // Glühwürmchen
  const wn = niedrig ? 14 : 34, funken = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe07a, fog: false }), wn), fr = zufall(5), fo = Array.from({ length: wn }, () => [6 + fr() * 6, fr() * 1.6 + 0.4, -6 + fr() * 8, fr() * 9]); funken.frustumCulled = false; funken.raycast = () => {}; szene.add(funken);

  // ---- Figuren ----
  setze(B.obj, -1.3, 2.4, 0.2); setze(E.obj, -3.7, 0.4, 0.75);
  const figuren = { bastian: B, enno: E, kuno: K };

  // ---- Klickflächen und Standplätze ----
  const unsicht = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }); const ziele = {};
  const ziel = (id, b, h, t, x, y, z, steh, an, ry = 0) => { const m = new THREE.Mesh(kasten(b, h, t), unsicht); m.visible = false; m.position.set(x, y, z); m.rotation.y = ry; m.userData.id = id; (an || szene).add(m); ziele[id] = { netz: m, steh, blick: null }; return m; };
  ziel('enno', 1.0, 2.7, 0.9, 0, 1.3, 0, [-2.5, 1.1], E.obj);
  ziel('fels', 3.0, 2.3, 2.4, 0, 1.0, 0, [4.0, -1.0], fels);
  ziel('kuno', 1.7, 2.9, 1.4, 0, 1.6, 0.1, [5.9, 0.7], kasse);
  ziel('aushang', 1.3, 1.9, 0.5, 0, 0.9, 0.05, [4.7, 2.2], aushang);
  ziel('kartenrohr', 1.3, 0.7, 0.8, 0, 0.1, 0, [-1.6, -0.1], kartenrohr);
  ziel('kiste', 1.2, 0.95, 0.95, 0, 0.42, 0, [0.5, 0.2], kiste);
  ziel('tonne', 1.0, 1.15, 1.0, 0, 0.5, 0, [-4.1, 3.4], tonne);
  ziel('glocke', 1.4, 2.3, 0.6, 0, 1.15, 0, [2.5, -1.2], glocke);
  ziel('wrack', 2.6, 2.6, 6.6, 0, 1.3, 0, [-0.7, -1.6], wrack);
  ziel('steg', 1.7, 0.9, 9.6, 0, 0.5, -5, [-4.6, 1.0], steg);
  ziel('meer', 60, 9, 0.5, -22, 3.5, -72, [-2.3, 0.5]);
  ziel('weg', 3.2, 2.6, 1.4, 8.2, hoehe(8.2, -5) + 0.9, -5, [4.6, -1.0], null, -0.8);
  // Der Horizont reicht von rechts vorn bis hinter die linke Schulter
  { const o = ziele.meer.netz.position, g = new THREE.CylinderGeometry(78, 78, 11, 40, 1, true, Math.PI * 0.92, -Math.PI * 1.0 * -0.62); g.translate(-o.x, 0, 11 - o.z); ziele.meer.netz.geometry = g; } ziele.meer.weit = true; ziele.meer.marke = [-26, 4, -78]; { const o = ziele.weg.netz.position; ziele.weg.marke = [o.x, o.y + 0.8, o.z]; }

  // ---- Hinter der Kamera und Kleinkram ----
  const schwade = malen(128, 128, (g) => { const r = zufall(41); for (let i = 0; i < 46; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 34, R = 9 + r() * 19, x = 64 + Math.cos(a) * q, y = 64 + Math.sin(a) * q, v = g.createRadialGradient(x, y, 0, x, y, R), h = 190 + r() * 65 | 0; v.addColorStop(0, `rgba(${h},${h},${h},.2)`); v.addColorStop(1, `rgba(${h},${h},${h},0)`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); } });
  const ringsum = baueRingsum({ szene, setze, fertig, hoehe, niedrig, holz, dunkel, eisen, ziel, ziele, schwade, auflegen, laubT });
  const klein = baueKleinkram({ szene, setze, fertig, hoehe, ufer, niedrig, holz, dunkel, grau, steg, wrackHolz: mat({ map: scheune, color: 0x9a7b5c }), schein });

  // ---- Zustand des Felsens ----
  const denkmalOrt = { x: 4.35, z: -4.35 }; let zustand = ''; const st = { felsWeg: false };
  function zeige(m) { // stellt die Szene ohne Animation passend zum Spielstand her
    zustand = m.szene; kasse.visible = schranke.visible = schild.visible = zustand === 'denkmal';
    gepaeck.visible = hut.visible = zustand === 'koffer' && !m.felsWeg; fels.visible = !m.felsWeg; fels.scale.setScalar(1);
    const o = zustand === 'denkmal' ? denkmalOrt : felsOrt; fels.position.set(o.x, hoehe(o.x, o.z) - 0.1 + (zustand === 'denkmal' ? 0.1 : 0), o.z); if (zustand === 'denkmal') fels.scale.setScalar(0.8); fels.rotation.y = -0.35; gepaeck.position.set(felsOrt.x, hoehe(felsOrt.x, felsOrt.z + 1.6), felsOrt.z);
    balken.rotation.z = m.wegFrei ? -1.25 : 0; st.felsWeg = m.felsWeg; st.wegFrei = m.wegFrei; ringsum.pfadZeigen(m.pfadFrei ? 1 : 0); st.pfadFrei = m.pfadFrei;
  }
  // Was Bastian eingesteckt hat, liegt nicht mehr am Strand. daliegt(id) kommt aus den Regeln.
  function aufraeumen(daliegt, m, eigen) { aushang.visible = !!(m.aushang && eigen); if (eigen) beschrifte(eigen.name); kartenrohr.visible = daliegt('kartenrohr'); kekse.visible = !m.zwiebackGenommen; ringsum.astDa(!m.astGenommen); }
  // Staubwolke aus weichen, unregelmäßigen Schwaden
  const nebelpuff = G(); { const r = zufall(23); for (let i = 0; i < 20; i++) { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: schwade, color: i % 3 ? 0x9a8a7e : 0x77706e, transparent: true, opacity: 0, depthWrite: false })); m.raycast = () => {}; m.userData = { a: r() * 6.3, weit: 0.35 + r() * 1.3, hoch: r(), dreh: (r() - 0.5) * 0.9, gross: 1.3 + r() * 1.1, spaet: r() * 0.18 }; m.material.rotation = r() * 6.3; nebelpuff.add(m); } } nebelpuff.visible = false; szene.add(nebelpuff); let puffT = 9; const puffO = new THREE.Vector3();
  const puff = (x, y, z) => { puffO.set(x, y, z); puffT = 0; nebelpuff.visible = true; };

  // Animierte Übergänge; „lauf(dauer, f)“ ruft f(0..1) auf
  async function szeneSpiel(name, lauf) {
    if (name === 'denkmal') { puff(5.8, 1.4, -2.4); await lauf(0.35, () => {}); zeige({ szene: 'denkmal' }); kasse.scale.setScalar(0.01); await lauf(0.7, (t) => { const s = 1 + 0.25 * Math.sin(t * Math.PI) * (1 - t); kasse.scale.setScalar(Math.max(0.01, t * s)); }); kasse.scale.setScalar(1); }
    else if (name === 'koffer') { puff(5.4, 1, -1.6); await lauf(0.35, () => {}); zeige({ szene: 'koffer' }); await lauf(0.6, (t) => { hut.position.y = 2.08 + (1 - t) * 1.6; }); }
    else if (name === 'abreise') { gepaeck.visible = false; const y0 = fels.position.y; await lauf(3.4, (t) => { const e = t * t, h = Math.abs(Math.sin(t * 22)) * 0.35; fels.position.set(felsOrt.x - e * 9.5, y0 * (1 - e) + h - e * 0.3, felsOrt.z - e * 13); fels.rotation.z = Math.sin(t * 22) * 0.12; }); await lauf(0.8, (t) => { fels.position.y = -0.3 - t * 2.4; }); fels.rotation.z = 0; fels.visible = false; }
    else if (name === 'radiert') { await lauf(1.7, (t) => { fels.scale.set(1 + Math.sin(t * 60) * 0.03, 1 - t * 0.98, 1); if (t > 0.5 && puffT > 2) puff(felsOrt.x, 1, felsOrt.z + 0.8); }); fels.visible = false; }
    else if (name === 'pfad') await lauf(3.2, (t) => ringsum.pfadZeigen(t));
    else if (name === 'schranke') await lauf(1.1, (t) => { balken.rotation.z = -1.25 * stufe(0, 1, t); });
  }

  // Zeigt vor dem Start einmal alles, was erst später auftaucht, damit die Grafikkarte es schon kennt
  const spaeter = () => [kasse, schranke, schild, aushang, gepaeck, hut, nebelpuff]; let vorher;
  const allesZeigen = (x) => { // auch das, was gerade hinter der Kamera liegt
    if (x) { vorher = spaeter().map((o) => o.visible); ringsum.pfadZeigen(0.5 / 4); szene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; o.userData.sieb = true; } }); } else { ringsum.pfadZeigen(0); szene.traverse((o) => { if (o.userData.sieb) { o.frustumCulled = true; delete o.userData.sieb; } }); }
    spaeter().forEach((o, i) => { o.visible = x || vorher[i]; });
  };
  // Der Schatten wandert mit dem Blick, in ganzen Bildpunkten, damit seine Ränder nicht flimmern
  const zumMond = new THREE.Vector3(-10, 15, -9), sr = new THREE.Vector3(0, 1, 0).cross(zumMond).normalize(), so = zumMond.clone().cross(sr).normalize(), sm = new THREE.Vector3(), punkt = 30 / (guete === 'hoch' ? 2048 : 1024);
  function blickt(x, z) { if (niedrig) return; sm.set(x, 0, z); const a = sm.dot(sr), b = sm.dot(so); sm.addScaledVector(sr, Math.round(a / punkt) * punkt - a).addScaledVector(so, Math.round(b / punkt) * punkt - b); mondL.target.position.copy(sm); mondL.position.copy(sm).add(zumMond); }

  const M = new THREE.Matrix4(); let glockeT = 9;
  function bewege(dt) {
    zeit.value += dt; const t = zeit.value;
    for (const f of Object.values(figuren)) f.bewege(dt);
    lichter.forEach(([l, s, an], i) => l.intensity = an && !an.visible ? 0 : s * (0.9 + 0.1 * Math.sin(t * 7 + i * 2) * Math.sin(t * 3.1 + i)));
    glockeT += dt; schwing.rotation.x = Math.sin(glockeT * 7) * 0.6 * Math.exp(-glockeT * 1.1) + Math.sin(t * 0.9) * 0.03;
    if (zustand === 'koffer') felsLeib.rotation.z = Math.sin(t * 1.6) * 0.015; felsLeib.scale.y = 1 + (st.redet ? (st.pegel ?? Math.abs(Math.sin(t * 9))) * 0.06 : 0);
    moewen.forEach((m, i) => { m.rotation.y += Math.sin(t * 0.7 + i * 3) * 0.004; m.position.y += Math.sin(t * 2 + i) * 0.0002; });
    fo.forEach(([x, y, z, p], i) => { const s = 0.4 + 0.8 * Math.max(0, Math.sin(t * 1.3 + p)); const X = x + Math.sin(t * 0.4 + p) * 0.7, Z = z + Math.cos(t * 0.33 + p * 2) * 0.7; M.makeScale(s, s, s).setPosition(X, Math.max(hoehe(X, Z), 0) + y + Math.sin(t * 0.8 + p) * 0.2, Z); funken.setMatrixAt(i, M); }); funken.instanceMatrix.needsUpdate = true;
    ringsum.bewege(t, dt); klein.bewege(t, dt, B.obj.position);
    if (nebelpuff.visible) { puffT += dt; if (puffT > 2.6) nebelpuff.visible = false; else for (const m of nebelpuff.children) { const u = m.userData, q = klemme((puffT - u.spaet) / 2.3, 0, 1), weg = 1 - (1 - q) ** 4; m.material.opacity = Math.min(1, q * 14) * (1 - q) ** 1.6; m.material.rotation += u.dreh * dt * (1 - q); m.scale.setScalar(u.gross * (0.5 + weg * 1.7)); m.position.set(puffO.x + Math.cos(u.a) * u.weit * weg * 1.5, puffO.y - 0.9 + u.hoch * 1.5 * weg + q * 0.35, puffO.z + 0.7 + Math.sin(u.a) * u.weit * weg * 1.1); } }
  }

  // Hindernisse für das Laufen: x, z, Radius
  const hindernisse = () => [[-3.7, 0.4, 0.75], [0.6, -0.9, 0.75], [-5, 3.1, 0.7], [2.7, -2.2, 0.75], [3.7, 18, 0.95], [-5.6, 18.6, 1.0], [-2.6, 15.9, 0.8], ...(fels.visible ? [[fels.position.x, fels.position.z, 1.8]] : []), ...(kasse.visible ? [[7.25, -0.7, 1.35]] : []), ...(aushang.visible ? [[3.3, 1.5, 0.95]] : [])];
  const erlaubt = (x, z) => { const u = auf(x, z), v = quer(x, z); if (ufer(x, z) < 0.75 || Math.abs(x) > (z > 8 ? 8.4 : 7) || z > (st.pfadFrei && Math.abs(x - pfadX(z)) < 0.8 ? 26 : 20.2)) return false; if (u > 5.0 && Math.abs(v - 1.1) > 1.2 && z < 0) return false; return u < 5.6 || !!st.wegFrei; };

  // Kameraeinstellungen: Ort, Blickpunkt, Öffnung
  const kameras = { aushang: [[2.9, 2.0, 5.0], [3.3, 1.35 + hoehe(3.3, 1.5), 1.5], 36], total: [[-0.3, 3.7, 13.2], [0.55, 1.35, -1.2], 40], ankunft: [[2.6, 1.9, 7.4], [-0.6, 1.25, 0.2], 40], enno: [[-0.9, 1.95, 4.0], [-3.2, 1.55, 0.5], 40], kuno: [[3.3, 2.25, 3.9], [6.3, 1.9, -0.8], 36], fels: [[2.4, 2.6, 4.2], [5.4, 1.35, -2.4], 42], pfad: [[2.6, 4.2, 12.4], [0.1, 2.5, 24], 44] };
  zeige({ szene: '' });
  // Spuren, die schon da sind: Bastians Weg vom Wrack hierher und Ennos gleichmäßige Messrunde
  function alteSpuren() {
    const pfad = (punkte, schritt, breit, wackel, samen) => { const r = zufall(samen), k = new THREE.CatmullRomCurve3(punkte.map(([x, z]) => new THREE.Vector3(x, 0, z))), n = Math.floor(k.getLength() / schritt); for (let i = 0; i <= n; i++) { const p = k.getPointAt(i / n), t = k.getTangentAt(i / n), s = i % 2 ? 1 : -1, w = Math.atan2(t.x, t.z) + (r() - 0.5) * wackel; spuren.tritt(p.x + t.z * s * breit + (r() - 0.5) * wackel * 0.3, p.z - t.x * s * breit + (r() - 0.5) * wackel * 0.3, w + s * 0.12, s > 0); } };
    pfad([[-0.9, -1.9], [-0.7, -0.6], [-0.1, 0.5], [-0.9, 1.4], [-1.3, 2.3]], 0.5, 0.1, 0.5, 3); pfad([[4.4, 3.0], [1.6, 2.0], [-0.9, 0.6], [-3.4, 0.7]], 0.62, 0.09, 0.03, 4); pfad([[-3.9, 1.0], [-5.6, 2.1], [-6.4, 4.4], [-4.6, 6.4]], 0.62, 0.09, 0.03, 5);
  }

  return { boden, spuren, alteSpuren, ziele, figuren, fels, st, zeige, allesZeigen, aufraeumen, daliegend: (id) => ({ kartenrohr, kekse })[id].visible, blickt, gag: ringsum.gag, abgang: (route) => (route === 'umweg' ? { nach: [pfadX(25.4), 25.4], kamera: 'pfad' } : { nach: st.wegFrei ? [5.4, -2.4] : [4.6, -1] }), ankunft: { weg: { von: [-1.3, 2.4], nach: [-1.3, 2.6] } }, leise: ['schranke', 'pfad'],
    folge: { abreise: { felsWeg: true }, radiert: { felsWeg: true }, schranke: { wegFrei: true }, pfad: { pfadFrei: true } }, hoehe, szene, szeneSpiel, bewege, hindernisse, erlaubt, beweglich: [fels, kasse, gepaeck, schranke, schild, aushang, ...ringsum.beweglich, ...klein.beweglich], kameras, laeute: () => { glockeT = 0; }, dreieckeBaum, start: [-1.3, 2.4] };
}
const perle = new THREE.MeshStandardMaterial({ color: 0xf2d8c8, roughness: 0.4 }), messingMuschel = new THREE.MeshStandardMaterial({ color: 0xd99a80, roughness: 0.5 });
