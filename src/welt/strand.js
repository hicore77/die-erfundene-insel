// Der Maßstabstrand als 3D-Szene. Kennt keine Rätsel, nur Orte, Bilder und Bewegungen.
import * as THREE from 'three';
import { mat, netz, kasten, kugel, rohr, drehkoerper, textur, modell, umriss, schatten, zeit, zufall, klemme, stufe, malen, einstellung } from './grund.js';
import { wald } from './baeume.js';
import { bastian, enno, kuno } from './figuren.js';
const { positionWorld, positionLocal, uniform, vec2, vec3, float, mix, smoothstep, sin, mx_noise_float, normalize, cameraPosition, color, dot, max, pow, abs, texture, uv } = THREE.TSL;

const ufer = (x, z) => x * 0.55 + z * 0.83 + 3.2;          // > 0 ist Land
const auf = (x, z) => x * 0.8 - z * 0.6, quer = (x, z) => x * 0.6 + z * 0.8; // Richtung Dorf und quer dazu
export function hoehe(x, z) {
  const d = ufer(x, z), u = auf(x, z), v = quer(x, z);
  let h = d < 0 ? Math.max(-2.4, d * 0.22) : d * 0.075 + 0.12 * Math.sin(x * 0.7 + z * 0.3) * stufe(1, 4, d);
  const land = stufe(0.1, 2.2, d);
  h += 5.2 * stufe(6.6, 17, u) * land;
  h += (2.7 + 0.5 * Math.sin(x * 1.3) + 0.4 * Math.sin(z * 1.9)) * stufe(1.0, 2.9, Math.abs(v - 1.1)) * stufe(4.9, 8, u) * land;
  h += 2.2 * stufe(-9, -15, x) * stufe(0, 5, d);
  return h;
}

export async function baueStrand(szene, guete) {
  const niedrig = guete === 'niedrig'; einstellung.schraffur = !niedrig;
  const [sand, klippe, bretter, scheune, felsT, felsM, felsM2, felsM3, moeweM, muschelM] = await Promise.all([textur('sand'), textur('sandfoto'), textur('bretter_grau'), textur('scheune'), textur('fels'), modell('fels_1'), modell('fels_2'), modell('fels_3'), modell('moewe'), modell('zs_muschel')]);
  const mond = new THREE.Vector3(-9.5, 3.5, -24);

  // ---- Himmel mit Sternen, Mond und Gradnetz ----
  const himmel = new THREE.Mesh(new THREE.SphereGeometry(190, 40, 24), new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: malen(niedrig ? 2048 : 4096, niedrig ? 1024 : 2048, (g, b, h) => {
    const v = g.createLinearGradient(0, 0, 0, h * 0.55); v.addColorStop(0, '#070b20'); v.addColorStop(0.55, '#15285a'); v.addColorStop(0.86, '#3a5a86'); v.addColorStop(1, '#7f8fa0'); g.fillStyle = v; g.fillRect(0, 0, b, h);
    g.strokeStyle = 'rgba(170,200,240,.16)'; g.lineWidth = 1; for (let i = 0; i < 24; i++) { g.beginPath(); g.moveTo(i * b / 24, 0); g.lineTo(i * b / 24, h / 2); g.stroke(); } for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(0, i * h / 12); g.lineTo(b, i * h / 12); g.stroke(); }
    const r = zufall(77); for (let i = 0; i < 2600; i++) { const y = Math.pow(r(), 1.3) * h * 0.47, s = r(); g.fillStyle = `rgba(${230 + r() * 25 | 0},${235},255,${0.25 + s * 0.7})`; g.beginPath(); g.arc(r() * b, y, 0.5 + s * s * 1.1, 0, 7); g.fill(); }
  }) }));
  himmel.renderOrder = -3; szene.add(himmel);
  const mondBild = malen(512, 512, (g) => { const v = g.createRadialGradient(256, 256, 70, 256, 256, 256); v.addColorStop(0, 'rgba(255,240,200,.55)'); v.addColorStop(0.35, 'rgba(210,220,255,.16)'); v.addColorStop(1, 'rgba(180,200,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(256, 256, 84, 0, 7); g.fill(); g.fillStyle = 'rgba(190,170,130,.4)'; [[230, 230, 20], [290, 270, 14], [255, 300, 10], [285, 215, 9]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); });
  const mondN = new THREE.Sprite(new THREE.SpriteMaterial({ map: mondBild, fog: false, depthWrite: false })); mondN.position.copy(mond).normalize().multiplyScalar(150); mondN.scale.setScalar(37); mondN.renderOrder = -2; szene.add(mondN);

  // ---- Kartenrand am Horizont ----
  const rand = new THREE.Mesh(new THREE.CylinderGeometry(88, 88, 7.5, 64, 1, true, Math.PI * 0.55, Math.PI * 0.95), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, fog: false, color: 0x9aa3b4, map: malen(4096, 160, (g, b, h) => {
    g.fillStyle = '#ead9ae'; g.fillRect(0, 0, b, h); const n = 48, s = b / n; for (let i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#1d1a18' : '#fff6da'; g.fillRect(i * s, h - 46, s, 24); }
    g.strokeStyle = '#1d1a18'; g.lineWidth = 3; g.strokeRect(-9, h - 46, b + 18, 24); g.beginPath(); g.moveTo(0, h - 14); g.lineTo(b, h - 14); g.stroke();
    g.fillStyle = '#3a2d1e'; g.font = 'italic 54px "IM Fell", serif'; const w = ['ungefähr 12°', 'so in etwa 13°', '14° oder mehr', 'hier ist Schluss', 'bitte wenden', '15°, glaube ich']; for (let i = 0; i < 12; i++) g.fillText(w[i % 6], (i + 0.2) * b / 12, 78);
  }) })); rand.position.y = 3; rand.scale.x = -1; szene.add(rand);

  // ---- Licht ----
  szene.fog = new THREE.Fog(0x31496f, 22, 105);
  szene.add(new THREE.HemisphereLight(0x8db0f0, 0x4a4034, niedrig ? 1.35 : 1.15));
  const mondL = new THREE.DirectionalLight(0xc3d4ff, 2.5); mondL.position.set(-9, 15, -9); mondL.target.position.set(1, 0, 0); szene.add(mondL, mondL.target);
  if (!niedrig) { mondL.castShadow = true; mondL.shadow.mapSize.setScalar(guete === 'hoch' ? 2048 : 1024); Object.assign(mondL.shadow.camera, { left: -15, right: 15, top: 14, bottom: -12, near: 1, far: 50 }); mondL.shadow.bias = -0.0006; mondL.shadow.normalBias = 0.03; }
  const vorn = new THREE.DirectionalLight(0xffcf9a, 1.55); vorn.position.set(5, 7, 14); szene.add(vorn);

  // ---- Boden ----
  const bg = new THREE.PlaneGeometry(64, 52, 190, 150).rotateX(-Math.PI / 2); bg.translate(2, 0, -4);
  const bp = bg.attributes.position; for (let i = 0; i < bp.count; i++) bp.setY(i, hoehe(bp.getX(i), bp.getZ(i))); bg.computeVertexNormals();
  const bm = mat({ roughness: 0.95 }); {
    const p = positionWorld, d = p.x.mul(0.55).add(p.z.mul(0.83)).add(3.2), n = mx_noise_float(p.xz.mul(0.5)), steil = float(1).sub(THREE.TSL.normalWorldGeometry.y);
    const s = texture(sand, p.xz.mul(0.42)).rgb.mul(vec3(0.72, 0.62, 0.5)), kl = texture(klippe, vec2(p.x.add(p.z).mul(0.16), p.y.mul(0.2))).rgb.mul(vec3(0.95, 0.82, 0.68)), gras = texture(sand, p.xz.mul(0.4)).rgb.mul(vec3(0.33, 0.48, 0.2));
    const nass = smoothstep(1.3, 0.1, d.add(sin(p.x.mul(0.9).add(p.z.mul(0.5))).mul(0.25))), gruen = smoothstep(1.3, 2.4, p.y.add(n.mul(0.7)));
    bm.colorNode = mix(mix(s.mul(mix(float(1), float(0.5), nass)), gras, gruen), kl, smoothstep(0.17, 0.34, steil)); bm.roughnessNode = mix(float(0.95), float(0.35), nass);
  }
  const boden = new THREE.Mesh(bg, bm); boden.receiveShadow = true; szene.add(boden);
  const auflegen = (b, t, map, x, z, dreh, deck = 1) => { const g = new THREE.PlaneGeometry(b, t, 14, 14).rotateX(-Math.PI / 2).rotateY(dreh), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) + x, hoehe(p.getX(i) + x, p.getZ(i) + z) + 0.025, p.getZ(i) + z); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat({ map, transparent: true, opacity: deck, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.receiveShadow = true; m.raycast = () => {}; szene.add(m); return m; };
  // Windrose im Sand
  auflegen(4.4, 4.4, malen(512, 512, (g) => { g.translate(256, 256); g.strokeStyle = g.fillStyle = '#3b2a1c'; g.lineWidth = 5; [232, 214, 120].forEach((r) => { g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }); for (let i = 0; i < 16; i++) { g.save(); g.rotate(i * Math.PI / 8); const l = i % 4 === 0 ? 205 : i % 2 === 0 ? 150 : 100; g.beginPath(); g.moveTo(0, -l); g.lineTo(l * 0.13, -l * 0.18); g.lineTo(0, 0); g.fill(); g.beginPath(); g.moveTo(0, -l); g.lineTo(-l * 0.13, -l * 0.18); g.lineTo(0, 0); g.closePath(); g.stroke(); g.restore(); } }), -0.6, 4.2, 0.35, 0.62);
  // Gestrichelter Weg wie auf der Karte
  const strich = malen(64, 32, (g) => { g.fillStyle = '#8e2b22'; g.beginPath(); g.roundRect(4, 7, 56, 18, 8); g.fill(); });
  const weg = new THREE.CatmullRomCurve3([[1.3, 3], [3, 1.4], [4.4, -1], [5.8, -3], [7.6, -4.6], [9.6, -6.2], [11.6, -7.8]].map(([x, z]) => new THREE.Vector3(x, 0, z)));
  for (let i = 0; i < 15; i++) { const p = weg.getPointAt(i / 14), t = weg.getTangentAt(i / 14); auflegen(0.62, 0.24, strich, p.x, p.z, Math.atan2(-t.z, t.x), 0.8); }

  // ---- Meer ----
  const mm = new THREE.MeshBasicNodeMaterial({ fog: true, transparent: true }); {
    const p = positionWorld, d = p.x.mul(0.55).add(p.z.mul(0.83)).add(3.2), t = zeit, tief = smoothstep(0.2, -9, d);
    const w = mx_noise_float(vec3(p.x.mul(0.35), p.z.mul(0.9), t.mul(0.35))), w2 = mx_noise_float(vec3(p.x.mul(1.3), p.z.mul(3.2), t.mul(0.7)));
    const blick = normalize(p.sub(cameraPosition)), mr = normalize(vec2(mond.x, mond.z)), str = max(dot(normalize(blick.xz), mr), 0);
    const glanz = pow(str, 70).mul(smoothstep(0.08, 0.5, w2.add(w.mul(0.5)))).mul(1.15);
    const linie = smoothstep(0.05, 0.0, abs(w.add(w2.mul(0.25)).sub(0.24))).mul(0.2).mul(smoothstep(-1, -5, d));
    const lauf = d.add(sin(t.mul(0.55)).mul(0.35)).add(mx_noise_float(p.xz.mul(0.8)).mul(0.5));
    const schaum = smoothstep(0.35, 0.05, abs(lauf.add(0.35))).mul(0.75).add(smoothstep(0.16, 0.0, abs(lauf.add(1.7).add(sin(t.mul(0.4)).mul(0.5)))).mul(0.4));
    mm.colorNode = mix(vec3(0.075, 0.23, 0.29), vec3(0.018, 0.06, 0.15), tief).add(vec3(0.35, 0.5, 0.7).mul(linie)).add(vec3(1, 0.86, 0.6).mul(glanz)).add(vec3(0.62, 0.7, 0.78).mul(schaum));
    mm.opacityNode = smoothstep(0.75, -1.6, d).mul(0.55).add(0.42);
    mm.positionNode = positionLocal.add(vec3(0, sin(t.mul(0.9).add(positionLocal.x.mul(0.35)).add(positionLocal.z.mul(0.5))).mul(0.05), 0));
  }
  const meer = new THREE.Mesh(new THREE.PlaneGeometry(230, 150, 90, 60).rotateX(-Math.PI / 2).translate(-10, 0, -52), mm); meer.raycast = () => {}; szene.add(meer);

  // ---- Bausteine ----
  const holz = mat({ map: scheune, color: 0xc9b094 }), grau = mat({ map: bretter, color: 0xc8c2b8 }), dunkel = mat({ map: scheune, color: 0x7a604a }), eisen = mat({ color: 0x3c4250, metalness: 0.5, roughness: 0.45 }), messing = mat({ color: 0xe0a83e, metalness: 0.65, roughness: 0.28 });
  const setze = (g, x, z, ry = 0, dy = 0) => { g.position.set(x, hoehe(x, z) + dy, z); g.rotation.y = ry; szene.add(g); return g; };
  const G = (...k) => { const g = new THREE.Group(); if (k.length) g.add(...k); return g; };
  const fertig = (g, d = 0.018) => schatten(umriss(g, d));
  const lichter = [];
  const laterne = (x, y, z, staerke = 9) => { const g = G(netz(kasten(0.2, 0.05, 0.2), eisen, 0, 0.17, 0), netz(kasten(0.2, 0.04, 0.2), eisen, 0, -0.15, 0), netz(new THREE.ConeGeometry(0.17, 0.14, 4), eisen, 0, 0.26, 0, 0, Math.PI / 4)); const k = netz(kasten(0.15, 0.27, 0.15), new THREE.MeshBasicMaterial({ color: 0xffd58a, fog: false })); k.userData.ohneUmriss = true; [-1, 1].forEach((a) => [-1, 1].forEach((b) => g.add(netz(kasten(0.02, 0.3, 0.02), eisen, a * 0.085, 0, b * 0.085)))); g.add(k); umriss(g, 0.01); const l = new THREE.PointLight(0xffa850, staerke, 11, 1.7); l.position.y = 0.02; g.add(l); lichter.push([l, staerke]); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: schein, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(2.1); g.add(s); g.position.set(x, y, z); return g; };
  const schein = malen(128, 128, (g) => { const v = g.createRadialGradient(64, 64, 2, 64, 64, 64); v.addColorStop(0, 'rgba(255,190,100,.6)'); v.addColorStop(0.3, 'rgba(255,150,60,.2)'); v.addColorStop(1, 'rgba(255,120,30,0)'); g.fillStyle = v; g.fillRect(0, 0, 128, 128); });

  // Steg = Maßstabsbalken
  const steg = G(); { const hell = mat({ map: bretter, color: 0xffffff }), schw = mat({ map: bretter, color: 0x23242c });
    for (let i = 0; i < 8; i++) { const seg = netz(kasten(1.5, 0.12, 1.25), i % 2 ? schw : hell, 0, 0.5, -0.62 - i * 1.25); steg.add(seg); if (i % 2) [-1, 1].forEach((s) => steg.add(netz(rohr(0.09, 0.1, 2.6, 10), dunkel, s * 0.72, -0.45, -0.62 - i * 1.25))); }
    for (let i = 0; i < 3; i++) { const z = malen(128, 128, (g) => { g.fillStyle = '#ead9ae'; g.fillRect(0, 0, 128, 128); g.fillStyle = '#1d1a18'; g.font = '92px "IM Fell", serif'; g.textAlign = 'center'; g.fillText(['0', '5', '10'][i], 64, 96); }); const pf = -0.1 - i * 4.4; steg.add(netz(rohr(0.04, 0.05, 1.5, 8), dunkel, 0.86, 0.8, pf), netz(kasten(0.42, 0.42, 0.04), mat({ map: z }), 0.86, 1.42, pf + 0.05)); }
    steg.position.set(-5.3, 0, -0.1); steg.rotation.y = 0.3; szene.add(steg); fertig(steg);
    steg.add(netz(rohr(0.05, 0.06, 2.3, 8), dunkel, -0.86, 1.1, -0.2)); const l = laterne(-0.86, 2.2, -0.2, 11); steg.add(l); steg.add(laterne(-0.6, 1.0, -8.6, 5)); }

  // Wrack
  const wrack = G(); { const planke = mat({ map: scheune, color: 0x9a7b5c, side: THREE.DoubleSide });
    const rumpf = (t, w) => { const y = Math.pow(Math.abs(w), 0.55), b = 1.35 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(t), 2.6)), 0.6) * y; return [Math.sign(w) * b, 1.9 * y * y * y + 0.5 * t * t * y, t * 3.6]; };
    for (let s = -1; s <= 1; s += 2) for (let r = 0; r < 7; r++) for (let q = 0; q < 6; q++) { if ((q * 7 + r * 3 + (s > 0 ? 5 : 0)) % 11 === 0 || (s > 0 && r > 3 && q > 3)) continue; const a = rumpf(-1 + q / 3, s * (r + 0.05) / 7), b = rumpf(-1 + (q + 0.97) / 3, s * (r + 0.05) / 7), c = rumpf(-1 + (q + 0.97) / 3, s * (r + 0.93) / 7), d = rumpf(-1 + q / 3, s * (r + 0.93) / 7); const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute([0, r * 0.2, 1, r * 0.2, 1, r * 0.2 + 0.18, 0, r * 0.2 + 0.18], 2)); g.setIndex([0, 1, 2, 0, 2, 3]); g.computeVertexNormals(); const m = new THREE.Mesh(g, planke); m.userData.ohneUmriss = true; wrack.add(m); }
    for (let q = -3; q <= 3; q++) for (const s of [-1, 1]) { const pts = []; for (let k = 0; k <= 7; k++) pts.push(new THREE.Vector3(...rumpf(q / 3.6, s * (k + 0.2) / 6.6))); wrack.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 9, 0.065, 6), dunkel)); }
    wrack.add(netz(kasten(0.2, 0.24, 6.6), dunkel, 0, -0.02, 0), netz(kasten(0.2, 2.9, 0.26), dunkel, 0, 1.35, 3.72, 0.16), netz(rohr(0.05, 0.1, 2.6, 8), dunkel, 0, 2.95, 4.6, 1.05), netz(kasten(0.2, 2.2, 0.24), dunkel, 0, 1.1, -3.6, -0.1), netz(rohr(0.09, 0.15, 5, 10), dunkel, 0, 2.4, -0.3, 0.1, 0, 0.06), netz(rohr(0.05, 0.05, 2.9, 8), dunkel, -0.12, 3.9, -0.1, 0, 0, Math.PI / 2 + 0.16));
    const st = new THREE.PlaneGeometry(2.5, 2.2, 12, 10), sp = st.attributes.position; for (let i = 0; i < sp.count; i++) { const x = sp.getX(i), y = sp.getY(i); sp.setZ(i, 0.35 * Math.cos(x * 1.1) * (1 - (y / 1.1) ** 2) + 0.05 * Math.sin(x * 7)); if (y < -1) sp.setY(i, y + 0.5 * Math.abs(Math.sin(x * 4.3)) + (x > 0.4 ? 0.6 : 0)); } st.computeVertexNormals(); const segel = new THREE.Mesh(st, mat({ color: 0xd8c9a4, side: THREE.DoubleSide })); segel.userData.ohneUmriss = true; segel.position.set(-0.2, 2.75, 0); segel.rotation.z = 0.16; wrack.add(segel);
    wrack.position.set(0.1, -0.35, -5.4); wrack.rotation.set(-0.1, 0.62, -0.42); szene.add(wrack); fertig(wrack, 0.016); }

  // Schiffsglocke am Balken
  const glocke = G(); let schwing; { glocke.add(netz(rohr(0.08, 0.1, 2.1, 10), dunkel, -0.55, 0.95, 0, 0, 0, 0.05), netz(rohr(0.08, 0.1, 2.1, 10), dunkel, 0.55, 0.95, 0, 0, 0, -0.05), netz(kasten(1.45, 0.14, 0.16), dunkel, 0, 2.0, 0));
    schwing = G(netz(drehkoerper([[0, 0], [0.09, -0.02], [0.16, -0.1], [0.19, -0.3], [0.24, -0.44], [0.3, -0.5], [0.27, -0.5], [0, -0.42]]), messing), netz(kugel(0.06), eisen, 0, -0.52, 0), netz(rohr(0.012, 0.012, 0.35, 6), mat({ color: 0xd8c9a4 }), 0, -0.72, 0)); schwing.position.y = 1.9; glocke.add(schwing); setze(glocke, 2.7, -2.2, -0.2); fertig(glocke, 0.016); }

  // Proviantkiste mit Zwieback
  const kiste = G(); { const auf_ = malen(256, 128, (g) => { g.fillStyle = '#c9a877'; g.fillRect(0, 0, 256, 128); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = '34px "IM Fell", serif'; g.fillText('Verpflegung', 128, 58); g.font = 'italic 26px "IM Fell", serif'; g.fillText('erste Klasse', 128, 94); });
    kiste.add(netz(kasten(0.95, 0.55, 0.65), holz, 0, 0.27, 0), netz(kasten(0.6, 0.3, 0.02), mat({ map: auf_ }), 0, 0.29, 0.335), netz(kasten(0.99, 0.07, 0.69), dunkel, 0.1, 0.62, -0.18, -0.5, 0.1, 0)); [-1, 1].forEach((s) => kiste.add(netz(kasten(0.08, 0.57, 0.69), dunkel, s * 0.45, 0.28, 0)));
    for (let i = 0; i < 3; i++) kiste.add(netz(kasten(0.2, 0.05, 0.15), mat({ color: 0xe0b878 }), -0.2 + i * 0.2, 0.57, 0.22, 0.2, i, 0)); setze(kiste, 0.6, -0.9, 0.3, -0.05); fertig(kiste, 0.016); }

  // Regentonne
  const tonne = G(); { tonne.add(netz(drehkoerper([[0, 0], [0.33, 0], [0.42, 0.45], [0.34, 0.92], [0.29, 0.92], [0.29, 0.8], [0, 0.8]]), holz)); [0.16, 0.46, 0.76].forEach((y) => tonne.add(netz(new THREE.TorusGeometry(y === 0.46 ? 0.42 : 0.385, 0.02, 8, 28), eisen, 0, y, 0, Math.PI / 2))); const w = netz(new THREE.CircleGeometry(0.29, 24).rotateX(-Math.PI / 2), mat({ color: 0x2a5068, roughness: 0.08, metalness: 0.3 }), 0, 0.84, 0); w.userData.ohneUmriss = true; tonne.add(w); setze(tonne, -5.0, 3.1, 0, -0.04); fertig(tonne, 0.016); }

  // Kartenrohr
  const kartenrohr = G(netz(rohr(0.085, 0.085, 0.85, 16), mat({ color: 0x8a3b28 }), 0, 0, 0, 0, 0, Math.PI / 2), netz(rohr(0.1, 0.1, 0.12, 16), messing, -0.42, 0, 0, 0, 0, Math.PI / 2), netz(rohr(0.1, 0.1, 0.12, 16), messing, 0.42, 0, 0, 0, 0, Math.PI / 2)); setze(kartenrohr, -1.7, -0.9, 0.5, 0.11); fertig(kartenrohr, 0.016);

  // Fels: ein Tintenklecks aus Stein
  const fels = G(), felsLeib = G(); fels.add(felsLeib); { const m = mat({ color: 0x0c0d15, roughness: 0.16, metalness: 0.25 });
    const k = netz(new THREE.SphereGeometry(1, 72, 48), m, 0, 0.95, 0); { const p = k.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), q = 1 + 0.09 * Math.sin(a * 5 + 1) * (1 - y * y) + 0.05 * Math.sin(y * 7 + a * 3) + (y < -0.3 ? 0.18 * Math.max(0, Math.sin(a * 7)) : 0); p.setXYZ(i, x * q * 1.45, y * q * 1.18, z * q * 1.2); } k.geometry.computeVertexNormals(); }
    felsLeib.add(k); [[-1.75, 0.12, 0.6, 0.24], [1.7, 0.1, 0.8, 0.2], [-1.35, 0.08, 1.2, 0.13], [0.5, 0.1, 1.55, 0.17], [2.05, 0.06, 0.45, 0.1], [-2.05, 0.05, 0.1, 0.1]].forEach(([x, y, z, r]) => { const t = netz(kugel(r), m, x, y, z); t.scale.y = 0.55; felsLeib.add(t); });
    fertig(felsLeib, 0.03); }
  const felsOrt = { x: 5.7, z: -3.0 }; setze(fels, felsOrt.x, felsOrt.z, -0.35, -0.1);
  // Reisegepäck
  const gepaeck = G(); { const kof = (b, h, t, f, x, z, y = 0, r = 0) => { const g = G(netz(kasten(b, h, t), mat({ color: f }), 0, h / 2, 0), netz(new THREE.TorusGeometry(0.09, 0.02, 8, 12, Math.PI), eisen, 0, h, 0)); [-0.3, 0.3].forEach((q) => g.add(netz(kasten(0.06, h + 0.02, t + 0.02), dunkel, q * b, h / 2, 0))); g.position.set(x, y, z); g.rotation.y = r; return g; };
    gepaeck.add(kof(0.95, 0.62, 0.3, 0x9a4a2a, -0.9, 1.75, 0, 0.15), kof(0.75, 0.5, 0.28, 0x2f6b5a, 0.35, 1.9, 0, -0.2), kof(0.55, 0.36, 0.24, 0xc7992e, -0.85, 1.75, 0.63, 0.3)); setze(gepaeck, felsOrt.x, felsOrt.z, -0.35); fertig(gepaeck, 0.014); }
  const hut = G(netz(rohr(0.62, 0.62, 0.05, 28), mat({ color: 0x6a4a2c })), netz(rohr(0.3, 0.38, 0.36, 24), mat({ color: 0x6a4a2c }), 0, 0.2, 0), netz(rohr(0.385, 0.39, 0.08, 24), mat({ color: 0x9c2f35 }), 0, 0.07, 0)); hut.position.set(0.1, 2.08, 0); hut.rotation.set(0.05, 0, -0.14); felsLeib.add(hut); fertig(hut, 0.016);
  // Kasse mit Schranke
  const kasse = G(); const K = kuno(); { const rot = mat({ map: bretter, color: 0xd4493f }), creme = mat({ map: bretter, color: 0xf3e6c4 });
    kasse.add(netz(kasten(1.5, 0.95, 1.2), rot, 0, 0.47, 0), netz(kasten(1.7, 0.08, 0.5), dunkel, 0, 0.98, 0.6)); [-1, 1].forEach((a) => [-1, 1].forEach((b) => kasse.add(netz(kasten(0.09, 1.5, 0.09), creme, a * 0.7, 1.65, b * 0.55))));
    kasse.add(netz(kasten(1.5, 1.5, 0.06), rot, 0, 1.65, -0.57)); for (let i = 0; i < 6; i++) kasse.add(netz(kasten(0.32, 0.07, 1.75), i % 2 ? rot : creme, -0.8 + i * 0.32, 2.48, 0.08, 0.16));
    const t = malen(512, 128, (g) => { g.fillStyle = '#f7ebc8'; g.fillRect(0, 0, 512, 128); g.strokeStyle = '#8e2b22'; g.lineWidth = 8; g.strokeRect(8, 8, 496, 112); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = '66px "IM Fell", serif'; g.fillText('Nur mit Karte', 256, 86); }); kasse.add(netz(kasten(1.75, 0.44, 0.05), mat({ map: t }), 0, 2.82, 0.5));
    K.obj.position.set(0, 0.5, 0); K.obj.scale.setScalar(1.05); kasse.add(K.obj); kasse.add(laterne(-0.62, 2.12, 0.62, 7)); setze(kasse, 7.25, -0.7, -0.55, -0.1); kasse.position.y = hoehe(6.9, -0.6) - 0.1; fertig(kasse, 0.014); }
  const schranke = G(), balken = G(); { schranke.add(netz(rohr(0.1, 0.12, 1.15, 12), eisen, 0, 0.55, 0)); for (let i = 0; i < 7; i++) balken.add(netz(rohr(0.055, 0.055, 0.42, 10), mat({ color: i % 2 ? 0xf5f0e2 : 0xc93a32 }), -0.25 - i * 0.42, 0, 0, 0, 0, Math.PI / 2)); balken.position.set(0, 1.0, 0.12); schranke.add(balken); setze(schranke, 6.7, -1.9, 0.5); fertig(schranke, 0.013); }
  const schild = G(netz(rohr(0.05, 0.05, 1.1, 8), dunkel, 0, 0.5, 0), netz(kasten(1.15, 0.55, 0.05), mat({ map: malen(384, 184, (g) => { g.fillStyle = '#ead9ae'; g.fillRect(0, 0, 384, 184); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = '52px "IM Fell", serif'; g.fillText('Naturdenkmal', 192, 78); g.font = 'italic 38px "IM Fell", serif'; g.fillText('Bitte nicht füttern', 192, 138); }) }), 0, 1.1, 0.04)); setze(schild, 2.95, -4.0, 0.15); schild.position.y = Math.max(schild.position.y, 0.1); fertig(schild, 0.013);

  // ---- Umgebung aus Hicore Ride ----
  const stein = mat({ map: felsT, color: 0x9a96a0 }), gross = [felsM, felsM2, felsM3].map((m) => { let g; m.updateMatrixWorld(true); m.traverse((o) => { if (o.isMesh) g = o.geometry.clone().applyMatrix4(o.matrixWorld); }); if (!g.attributes.uv) { const p = g.attributes.position, u = []; for (let i = 0; i < p.count; i++) u.push((p.getX(i) + p.getZ(i) * 0.6) * 0.6, p.getY(i) * 0.7); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); } g.deleteAttribute('color'); return g; });
  [[3.7, -4.9, 0.9, 1], [7.5, -4.9, 0.6, 2.2], [8.6, -1.6, 0.8, 0.5], [-8.6, 0.6, 0.8, 1.7], [-7.9, 5.6, 0.7, 0.4], [-3.0, -4.6, 0.5, 3], [-9.6, -2.6, 1.1, 2.6], [8.8, 3.9, 0.9, 4], [4.4, -6.6, 1.1, 5]].forEach(([x, z, s, r], i) => { const m = netz(gross[i % 3], stein); m.scale.setScalar(s); setze(m, x, z, r, -0.12 * s); fertig(m, 0.02); });
  [[-2.6, 1.3, 0.12], [1.9, 0.9, 0.09], [-3.7, 5.3, 0.13], [3.4, 4.6, 0.1]].forEach(([x, z, s], i) => { const m = muschelM.clone(true); m.scale.setScalar(s * 2); m.traverse((o) => { if (o.isMesh) o.material = i % 2 ? messingMuschel : perle; }); setze(m, x, z, i * 2, 0.03); schatten(m); });
  const moewen = [[3.3, 0, 0, glocke], [-5.8, 1.32, -4.4]].map(([, y, , an], i) => { const m = moeweM.clone(true); m.traverse((o) => { if (o.isMesh) { const alt = o.material; o.material = mat({ color: alt.color, roughness: 0.8 }); } }); m.scale.setScalar(0.95); if (an) { m.position.set(0.35, 2.06, 0); m.rotation.y = -0.6; an.add(m); } else { m.position.set(0.86, 1.62, -8.9); m.rotation.y = 0.8; steg.add(m); } schatten(m); return m; });
  // Dorf Vorläufig
  const dorf = G(); [[10.6, -8.6, 0.3, 0xb98a68], [12.3, -7.9, -0.2, 0x9aa58a], [11.7, -10.0, 0.1, 0xa89a88], [13.9, -9.0, 0.5, 0xb07a6a]].forEach(([x, z, r, f], i) => { const g = G(netz(kasten(1.3, 1.2, 1.1), mat({ map: bretter, color: f }), 0, 0.5, 0)); const d = netz(new THREE.ConeGeometry(1.15, 0.95, 4), mat({ color: 0x5a3430 }), 0, 1.57, 0, 0, Math.PI / 4); g.add(d); [-0.32, 0.32].forEach((q) => { const w = netz(kasten(0.24, 0.32, 0.03), new THREE.MeshBasicMaterial({ color: 0xffc567, fog: false }), q, 0.62, 0.56); w.userData.ohneUmriss = true; g.add(w); }); setze(g, x, z, r); fertig(g, 0.02); });
  szene.add(dorf);
  const plaetze = [['kiefer2', 9.2, -11.0, 0.8], ['kiefer', 8.1, -7.4, 0.8], ['kiefer', 10.2, -4.2, 0.9], ['kiefer2', 13.6, -5.2, 0.85], ['kiefer', 6.6, -8.2, 0.75], ['kiefer', 15.6, -9.5, 1, 1], ['kiefer2', 11.8, -1.2, 0.95], ['eiche', 9.9, 1.4, 1.05], ['kiefer', -9.2, 4.6, 1.05], ['kiefer2', -11.4, 2.6, 0.95], ['kiefer', -12.4, 7.2, 1, 1], ['kiefer', 14.6, 1.6, 1.05, 1], ['busch', 8.4, 0.4, 1], ['busch2', 8.0, -6.0, 1], ['busch', 9.0, -2.9, 0.8], ['busch2', -7.2, 4.4, 1.1], ['busch', -8.3, 2.7, 1], ['busch2', 7.9, 2.8, 1.1], ['busch', 10.8, 4.4, 1.2, 1], ['busch2', 9.4, -6.9, 1.1, 1], ['busch', -9.8, 6.8, 1.2, 1], ['busch2', 12.4, -4.0, 1.2, 1]];
  const dreieckeBaum = await wald(szene, plaetze, hoehe, !niedrig);
  // Glühwürmchen
  const wn = niedrig ? 14 : 34, funken = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe07a, fog: false }), wn), fr = zufall(5), fo = Array.from({ length: wn }, () => [6 + fr() * 6, fr() * 1.6 + 0.4, -6 + fr() * 8, fr() * 9]); funken.frustumCulled = false; funken.raycast = () => {}; szene.add(funken);

  // ---- Figuren ----
  const B = bastian(), E = enno(); setze(B.obj, -1.3, 2.4, 0.2); setze(E.obj, -3.7, 0.4, 0.75);
  const figuren = { bastian: B, enno: E, kuno: K };

  // ---- Klickflächen und Standplätze ----
  const unsicht = new THREE.MeshBasicMaterial(); const ziele = {};
  const ziel = (id, b, h, t, x, y, z, steh, an, ry = 0) => { const m = new THREE.Mesh(kasten(b, h, t), unsicht); m.visible = false; m.position.set(x, y, z); m.rotation.y = ry; m.userData.id = id; (an || szene).add(m); ziele[id] = { netz: m, steh, blick: null }; };
  ziel('enno', 1.0, 2.7, 0.9, 0, 1.3, 0, [-2.5, 1.1], E.obj);
  ziel('fels', 3.0, 2.3, 2.4, 0, 1.0, 0, [4.0, -1.0], fels);
  ziel('kuno', 1.7, 2.9, 1.4, 0, 1.6, 0.1, [5.9, 0.7], kasse);
  ziel('kartenrohr', 1.3, 0.7, 0.8, 0, 0.1, 0, [-1.6, -0.1], kartenrohr);
  ziel('kiste', 1.2, 0.95, 0.95, 0, 0.42, 0, [0.5, 0.2], kiste);
  ziel('tonne', 1.0, 1.15, 1.0, 0, 0.5, 0, [-4.1, 3.4], tonne);
  ziel('glocke', 1.4, 2.3, 0.6, 0, 1.15, 0, [2.5, -1.2], glocke);
  ziel('wrack', 2.6, 2.6, 6.6, 0, 1.3, 0, [-0.7, -1.6], wrack);
  ziel('steg', 1.7, 0.9, 9.6, 0, 0.5, -5, [-4.6, 1.0], steg);
  ziel('meer', 60, 9, 0.5, -22, 3.5, -72, [-3.0, -0.1]);
  ziel('weg', 3.2, 2.6, 1.4, 8.2, hoehe(8.2, -5) + 0.9, -5, [4.6, -1.0], null, -0.8);
  ziele.meer.weit = true;

  // ---- Zustand des Felsens ----
  const denkmalOrt = { x: 4.35, z: -4.35 }; let zustand = ''; const st = { felsWeg: false };
  function zeige(m) { // stellt die Szene ohne Animation passend zum Spielstand her
    zustand = m.szene; kasse.visible = schranke.visible = schild.visible = zustand === 'denkmal';
    gepaeck.visible = hut.visible = zustand === 'koffer' && !m.felsWeg; fels.visible = !m.felsWeg; fels.scale.setScalar(1);
    const o = zustand === 'denkmal' ? denkmalOrt : felsOrt; fels.position.set(o.x, hoehe(o.x, o.z) - 0.1 + (zustand === 'denkmal' ? 0.1 : 0), o.z); if (zustand === 'denkmal') fels.scale.setScalar(0.8); fels.rotation.y = -0.35; gepaeck.position.set(felsOrt.x, hoehe(felsOrt.x, felsOrt.z + 1.6), felsOrt.z);
    balken.rotation.z = m.wegFrei ? -1.25 : 0; st.felsWeg = m.felsWeg; st.wegFrei = m.wegFrei;
  }
  const nebelpuff = new THREE.InstancedMesh(kugel(0.5, 12), new THREE.MeshBasicMaterial({ color: 0xc9d2e6, transparent: true, opacity: 0.55, depthWrite: false }), 16); nebelpuff.visible = false; nebelpuff.frustumCulled = false; nebelpuff.raycast = () => {}; szene.add(nebelpuff); let puffT = 9; const puffO = new THREE.Vector3();
  const puff = (x, y, z) => { puffO.set(x, y, z); puffT = 0; nebelpuff.visible = true; };

  // Animierte Übergänge; „lauf(dauer, f)“ ruft f(0..1) auf
  async function szeneSpiel(name, lauf) {
    if (name === 'denkmal') { puff(5.8, 1.4, -2.4); await lauf(0.35, () => {}); zeige({ szene: 'denkmal' }); kasse.scale.setScalar(0.01); await lauf(0.7, (t) => { const s = 1 + 0.25 * Math.sin(t * Math.PI) * (1 - t); kasse.scale.setScalar(Math.max(0.01, t * s)); }); kasse.scale.setScalar(1); }
    else if (name === 'koffer') { puff(5.4, 1, -1.6); await lauf(0.35, () => {}); zeige({ szene: 'koffer' }); await lauf(0.6, (t) => { hut.position.y = 2.08 + (1 - t) * 1.6; }); }
    else if (name === 'abreise') { gepaeck.visible = false; const y0 = fels.position.y; await lauf(3.4, (t) => { const e = t * t, h = Math.abs(Math.sin(t * 22)) * 0.35; fels.position.set(felsOrt.x - e * 9.5, y0 * (1 - e) + h - e * 0.3, felsOrt.z - e * 13); fels.rotation.z = Math.sin(t * 22) * 0.12; }); await lauf(0.8, (t) => { fels.position.y = -0.3 - t * 2.4; }); fels.rotation.z = 0; fels.visible = false; }
    else if (name === 'radiert') { await lauf(1.7, (t) => { fels.scale.set(1 + Math.sin(t * 60) * 0.03, 1 - t * 0.98, 1); if (t > 0.5 && puffT > 2) puff(felsOrt.x, 1, felsOrt.z + 0.8); }); fels.visible = false; }
    else if (name === 'schranke') await lauf(1.1, (t) => { balken.rotation.z = -1.25 * stufe(0, 1, t); });
  }

  const M = new THREE.Matrix4(); let glockeT = 9;
  function bewege(dt) {
    zeit.value += dt; const t = zeit.value;
    for (const f of Object.values(figuren)) f.bewege(dt);
    lichter.forEach(([l, s], i) => l.intensity = s * (0.9 + 0.1 * Math.sin(t * 7 + i * 2) * Math.sin(t * 3.1 + i)));
    glockeT += dt; schwing.rotation.x = Math.sin(glockeT * 7) * 0.6 * Math.exp(-glockeT * 1.1) + Math.sin(t * 0.9) * 0.03;
    if (zustand === 'koffer') felsLeib.rotation.z = Math.sin(t * 1.6) * 0.015; felsLeib.scale.y = 1 + (st.redet ? Math.abs(Math.sin(t * 9)) * 0.06 : 0);
    moewen.forEach((m, i) => { m.rotation.y += Math.sin(t * 0.7 + i * 3) * 0.004; m.position.y += Math.sin(t * 2 + i) * 0.0002; });
    fo.forEach(([x, y, z, p], i) => { const s = 0.4 + 0.8 * Math.max(0, Math.sin(t * 1.3 + p)); const X = x + Math.sin(t * 0.4 + p) * 0.7, Z = z + Math.cos(t * 0.33 + p * 2) * 0.7; M.makeScale(s, s, s).setPosition(X, Math.max(hoehe(X, Z), 0) + y + Math.sin(t * 0.8 + p) * 0.2, Z); funken.setMatrixAt(i, M); }); funken.instanceMatrix.needsUpdate = true;
    if (nebelpuff.visible) { puffT += dt; const q = puffT / 1.3; if (q >= 1) nebelpuff.visible = false; else for (let i = 0; i < 16; i++) { const a = i * 2.4, r = 0.4 + q * (1.2 + (i % 4) * 0.35), s = (1 - q) * (1.1 + (i % 3) * 0.4); M.makeScale(s, s, s).setPosition(puffO.x + Math.cos(a) * r, puffO.y + (i % 5) * 0.35 - 0.5 + q * 0.6, puffO.z + Math.sin(a) * r); nebelpuff.setMatrixAt(i, M); } nebelpuff.instanceMatrix.needsUpdate = true; }
  }

  // Hindernisse für das Laufen: x, z, Radius
  const hindernisse = () => [[-3.7, 0.4, 0.75], [0.6, -0.9, 0.75], [-5, 3.1, 0.7], [2.7, -2.2, 0.75], ...(fels.visible ? [[fels.position.x, fels.position.z, 1.8]] : []), ...(kasse.visible ? [[7.25, -0.7, 1.35]] : [])];
  const erlaubt = (x, z) => { const u = auf(x, z), v = quer(x, z); if (ufer(x, z) < 0.75 || Math.abs(x) > 7 || z > 7.6) return false; if (u > 5.0 && Math.abs(v - 1.1) > 1.2 && z < 0) return false; return u < 5.6 || !!st.wegFrei; };

  // Kameraeinstellungen: Ort, Blickpunkt, Öffnung
  const kameras = { total: [[-0.3, 3.7, 13.2], [0.55, 1.35, -1.2], 40], ankunft: [[2.6, 1.9, 7.4], [-0.6, 1.25, 0.2], 40], enno: [[-0.9, 1.95, 4.0], [-3.2, 1.55, 0.5], 40], kuno: [[2.7, 2.3, 4.7], [6.5, 2.05, -0.8], 40], fels: [[2.4, 2.6, 4.2], [5.4, 1.35, -2.4], 42] };
  zeige({ szene: '' });
  return { boden, ziele, figuren, fels, st, zeige, szeneSpiel, bewege, hindernisse, erlaubt, kameras, laeute: () => { glockeT = 0; }, dreieckeBaum, start: [-1.3, 2.4] };
}
const perle = new THREE.MeshStandardMaterial({ color: 0xf2d8c8, roughness: 0.4 }), messingMuschel = new THREE.MeshStandardMaterial({ color: 0xd99a80, roughness: 0.5 });
