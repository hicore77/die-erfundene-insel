// Alles, was man erst sieht, wenn man sich umdreht: Lichtung, gestrichelter Pfad, Feuerstelle, Berg und ein paar Späße.
import * as THREE from 'three';
import { mat, netz, kasten, kugel, rohr, drehkoerper, zufall, klemme, stufe, malen, zeit, verschmelze } from './grund.js';
const { positionWorld, vec3, float, mix, smoothstep, sin, fract, mx_noise_float, normalWorldGeometry } = THREE.TSL;
const G = (...k) => { const g = new THREE.Group(); if (k.length) g.add(...k); return g; };

// Verlauf des Pfads von der Lichtung in den Wald: x zu gegebenem z
export const pfadX = (z) => 0.5 + 1.25 * Math.cos((z - 17.5) * 0.36) - 0.02 * (z - 17.5);
const PFAD = [17.4, 34.4]; // z vom ersten Strich bis unter die Bäume

let krebsStoff;
// Eine Krabbe, etwa 40 cm breit, auf Wunsch mit Dienstmütze
export function baueKrabbe(muetze) {
  const schale = mat({ color: 0xb8432a, roughness: 0.45 }), hell = mat({ color: 0xe09a6c, roughness: 0.6 }), schwarz = mat({ color: 0x111114, roughness: 0.2 }), k = G(), leib = G(), beine = [], scheren = [];
  const p = netz(kugel(0.15, 22), schale, 0, 0.13, 0); p.scale.set(1.15, 0.55, 0.85); leib.add(p); const b = netz(kugel(0.14, 16), hell, 0, 0.115, 0.01); b.scale.set(1.08, 0.42, 0.85); leib.add(b);
  [[-0.05, 0.05], [0.04, 0.06], [0, 0.0], [-0.08, -0.03], [0.09, -0.02]].forEach(([x, z]) => leib.add(netz(kugel(0.014, 6), hell, x, 0.207 - Math.abs(x) * 0.25, z)));
  for (const s of [-1, 1]) {
    leib.add(netz(rohr(0.01, 0.013, 0.09, 6), schale, s * 0.05, 0.22, 0.09), netz(kugel(0.021, 10), schwarz, s * 0.05, 0.27, 0.093));
    for (let i = 0; i < 4; i++) { const g = G(netz(rohr(0.017, 0.013, 0.15, 6), schale, s * 0.065, 0.025, 0, 0, 0, s * -1.15), netz(rohr(0.013, 0.003, 0.15, 6), hell, s * 0.155, -0.025, 0, 0, 0, s * 0.42)); g.position.set(s * 0.12, 0.1, -0.09 + i * 0.05); g.rotation.y = s * (0.5 - i * 0.28); beine.push([g, i * 1.7 + (s > 0 ? 1.5 : 0), g.rotation.y]); leib.add(g); }
    const arm = G(netz(rohr(0.022, 0.019, 0.13, 7), schale, 0, 0, 0.055, Math.PI / 2, 0, 0)), z1 = netz(kugel(0.055, 12), schale, 0, 0.0, 0.15), z2 = netz(new THREE.ConeGeometry(0.026, 0.11, 8), schale, s * 0.022, 0, 0.225, Math.PI / 2 - 0.05, 0, s * -0.22), z3 = netz(new THREE.ConeGeometry(0.018, 0.1, 8), hell, s * -0.026, 0, 0.22, Math.PI / 2, 0, s * 0.22); z1.scale.set(0.85, 0.7, 1.1); arm.add(z1, z2, z3); arm.position.set(s * 0.15, 0.13, 0.08); arm.rotation.y = s * -0.2; scheren.push([arm, s]); leib.add(arm);
  }
  if (muetze) { const blau = mat({ color: 0x22345c }); leib.add(netz(rohr(0.085, 0.07, 0.04, 18), blau, 0, 0.245, -0.02), netz(rohr(0.07, 0.07, 0.025, 18), mat({ color: 0xd9a441, metalness: 0.5, roughness: 0.4 }), 0, 0.215, -0.02), netz(rohr(0.075, 0.075, 0.008, 18), schwarz, 0, 0.205, 0.015)); }
  // Rumpf, Beine und Scheren je ein Netz
  krebsStoff ??= mat({ vertexColors: true, roughness: 0.45 }); const beweglich = new Set([...beine, ...scheren].map(([g]) => g)), rumpf = leib.children.filter((o) => !beweglich.has(o));
  const fest = verschmelze(rumpf.map((o) => [o, leib]), krebsStoff); leib.remove(...rumpf); for (const g of beweglich) { const n = verschmelze(g.children.map((o) => [o, g]), krebsStoff); g.clear(); g.add(...n.children); } leib.add(...fest.children);
  k.add(leib); k.leib = leib;
  k.lebe = (t, lauf = 0, schnapp = 0) => { for (const [g, p, r] of beine) { g.rotation.y = r + Math.sin(t * 22 + p) * 0.35 * lauf; g.rotation.x = Math.abs(Math.sin(t * 22 + p)) * 0.2 * lauf; } for (const [a, s] of scheren) { a.rotation.x = -0.12 + Math.sin(t * 1.4 + s) * 0.06 - schnapp * (0.5 + 0.5 * Math.sin(t * 26 + s)) * 0.7; } leib.position.y = Math.abs(Math.sin(t * 22)) * 0.01 * lauf + Math.sin(t * 2.1) * 0.003; };
  return k;
}

export function baueRingsum(c) {
  const { szene, setze, fertig, hoehe, niedrig, holz, dunkel, eisen, ziel, schwade, auflegen } = c, hell = mat({ color: 0xead9ae }), regungen = [], ruhend = [];
  const tafel = (b, h, zeichne) => netz(kasten(b, h, 0.03), mat({ map: malen(256, Math.round(256 * h / b), (g, B, H) => { g.fillStyle = '#e6d3a4'; g.fillRect(0, 0, B, H); const r = zufall(6); for (let i = 0; i < 60; i++) { g.fillStyle = `rgba(80,55,25,${r() * 0.12})`; g.fillRect(0, r() * H, B, 1 + r() * 2); } g.fillStyle = '#2b1c10'; g.textAlign = 'center'; zeichne(g, B, H); }) }));

  // ---- Gestrichelter Pfad: fünf Striche Erde, dazwischen blankes Papier ----
  const N = 9, laenge = (PFAD[1] - PFAD[0]) / N, erdeT = malen(128, 256, (g, B, H) => { const r = zufall(51); g.clearRect(0, 0, B, H); for (let i = 0; i < 1500; i++) { const y = r() * H, m = Math.sin(y / H * 3.14) ** 0.3, x = B / 2 + (r() - 0.5) * B * 0.8 * m, q = 3 + r() * 9, h = r(); g.fillStyle = h < 0.55 ? 'rgba(66,44,27,.4)' : h < 0.85 ? 'rgba(98,68,42,.36)' : 'rgba(146,108,70,.4)'; g.beginPath(); g.ellipse(x, y, q, q * 0.6, r() * 3, 0, 7); g.fill(); } for (let i = 0; i < 40; i++) { const s = r() < 0.5 ? -1 : 1; g.fillStyle = `rgba(${150 + r() * 40 | 0},${140 + r() * 30 | 0},125,.9)`; g.beginPath(); g.ellipse(B / 2 + s * (B * 0.4 + r() * 6), 14 + r() * (H - 28), 2 + r() * 4, 1.6 + r() * 2.5, 0, 0, 7); g.fill(); } });
  const papierT = malen(256, 256, (g, B, H) => { const r = zufall(52), rand = (u) => 14 + 7 * Math.sin(u * 17) + 5 * Math.sin(u * 41 + 1); g.clearRect(0, 0, B, H); g.beginPath(); for (let i = 0; i <= 60; i++) g.lineTo(i / 60 * B * 0.86 + B * 0.07, rand(i / 60)); for (let i = 0; i <= 60; i++) g.lineTo(B - rand(i / 60 + 2), H * (0.07 + 0.86 * i / 60)); for (let i = 60; i >= 0; i--) g.lineTo(i / 60 * B * 0.86 + B * 0.07, H - rand(i / 60 + 4)); for (let i = 60; i >= 0; i--) g.lineTo(rand(i / 60 + 6), H * (0.07 + 0.86 * i / 60)); g.closePath(); g.fillStyle = '#f4ead0'; g.fill(); g.save(); g.clip(); for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '150,120,70' : '255,255,250'},.09)`; g.fillRect(r() * B, r() * H, 2 + r() * 14, 1); } g.restore(); g.strokeStyle = 'rgba(60,42,24,.75)'; g.lineWidth = 2.4; g.stroke(); });
  const streifen = (z0, z1, breit, m, hoch) => { const n = 12, w = 6, g = new THREE.PlaneGeometry(1, 1, w, n), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + 0.5, z = z0 + (z1 - z0) * v, x = pfadX(z) + p.getX(i) * breit * (1 + 0.1 * Math.sin(z * 3)); p.setXYZ(i, x, hoehe(x, z) + hoch, z); } const ix = g.index.array; for (let i = 0; i < ix.length; i += 3) { const t = ix[i]; ix[i] = ix[i + 1]; ix[i + 1] = t; } g.computeVertexNormals(); const q = new THREE.Mesh(g, m); q.receiveShadow = true; q.raycast = () => {}; szene.add(q); return q; };
  const luecken = [], neu = [];
  for (let i = 0; i < N; i++) {
    const z0 = PFAD[0] + i * laenge, erde = mat({ map: erdeT, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, opacity: 1 });
    const s = streifen(z0 - 0.12, z0 + laenge + 0.12, 1.55, erde, 0.03);
    if (i % 2) { neu.push(s); const pm = mat({ map: papierT, color: 0xa89c84, emissive: 0xfff0cc, emissiveIntensity: 0.035, emissiveMap: papierT, transparent: true, depthWrite: false, roughness: 0.9, polygonOffset: true, polygonOffsetFactor: -6 }); luecken.push(streifen(z0 - 0.05, z0 + laenge + 0.05, 1.9, pm, 0.045)); }
  }
  const pfadZeigen = (t) => luecken.forEach((l, i) => { const q = klemme(t * luecken.length - i, 0, 1); l.material.opacity = 1 - q; l.visible = q < 1; neu[i].material.opacity = q; neu[i].visible = q > 0; });
  { const z = 25; ziel('pfad', 3.0, 2.6, 13, pfadX(z), hoehe(pfadX(z), z) + 0.6, z, [pfadX(17), 16.6]).rotation.x = -0.2; }

  // ---- Feuerstelle ----
  { const g = G(), stein = mat({ color: 0x5f5a58 }), kohle = mat({ color: 0x17120f, roughness: 1 }), r = zufall(8), glut = mat({ color: 0x120805, emissive: 0xff5a1a, emissiveIntensity: 1 });
    for (let i = 0; i < 11; i++) { const a = i / 11 * 6.283, s = netz(new THREE.DodecahedronGeometry(0.13 + r() * 0.05, 0), stein, Math.cos(a) * 0.55, 0.06, Math.sin(a) * 0.55, r() * 3, r() * 3, 0); s.scale.y = 0.75; g.add(s); }
    const asche = netz(new THREE.CircleGeometry(0.5, 24).rotateX(-Math.PI / 2), mat({ color: 0x3b3735, roughness: 1 }), 0, 0.035, 0); g.add(asche); for (let i = 0; i < 9; i++) { const a = r() * 6.283, q = r() * 0.3; g.add(netz(new THREE.DodecahedronGeometry(0.03 + r() * 0.035, 0), i % 3 ? kohle : glut, Math.cos(a) * q, 0.05, Math.sin(a) * q)); }
    [[0.2, 0.62, 0.2], [2.1, 0.55, -0.1], [4.0, 0.7, 0.12]].forEach(([a, l, k]) => { const n = netz(rohr(0.035, 0.05, l, 7), kohle, Math.cos(a) * 0.12, 0.12, Math.sin(a) * 0.12, Math.PI / 2 - 0.25, 0, 0); const w = G(n); w.rotation.y = a + k; g.add(w); });
    const ast = G(netz(rohr(0.028, 0.034, 0.75, 7), holz, 0, 0, 0.32, Math.PI / 2), netz(rohr(0.034, 0.02, 0.3, 7), kohle, 0, 0, -0.18, Math.PI / 2)); ast.position.set(0.25, 0.17, 0.3); ast.rotation.set(-0.22, 0.7, 0); c.ast = ast;
    const verbot = G(netz(rohr(0.03, 0.035, 0.75, 7), kohle, 0, 0.3, 0)), t = tafel(0.62, 0.3, (q, B, H) => { q.font = `${H * 0.33}px "IM Fell", serif`; q.fillText('Offenes', B * 0.42, H * 0.42); q.fillText('Feuer verbo', B * 0.44, H * 0.8); const v = q.createLinearGradient(B * 0.62, 0, B, H * 0.4); v.addColorStop(0, 'rgba(15,10,8,0)'); v.addColorStop(0.45, 'rgba(15,10,8,.95)'); q.fillStyle = v; q.fillRect(0, 0, B, H); }); t.position.set(0, 0.7, 0.03); t.rotation.z = 0.16; verbot.add(t); verbot.position.set(-0.75, 0, -0.35); verbot.rotation.set(0.05, 2.9, -0.13); g.add(verbot);
    setze(g, 3.7, 18.0, 0.3); fertig(g); ruhend.push(g); const halter = G(ast); setze(halter, 3.7, 18.0, 0.3); fertig(halter); ziel('feuer', 1.7, 1.2, 1.5, -0.1, 0.45, 0, [2.6, 16.9], g); regungen.push((t2) => { glut.emissiveIntensity = 0.9 + 0.5 * Math.sin(t2 * 2.3) * Math.sin(t2 * 5.1); });
    const rauch = []; for (let i = 0; i < 5; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: schwade, color: 0x6d7688, transparent: true, opacity: 0, depthWrite: false })); s.raycast = () => {}; halter.add(s); rauch.push(s); } regungen.push((t2) => rauch.forEach((s, i) => { const q = (t2 * 0.11 + i / 5) % 1; s.position.set(Math.sin(q * 5 + i) * 0.18 * q - q * 0.5, 0.25 + q * 2.6, 0); s.scale.setScalar(0.25 + q * 1.1); s.material.opacity = 0.2 * Math.sin(q * Math.PI) ** 1.4; s.material.rotation = i + q * 1.6; })); }

  // ---- Strandzoll ----
  const krabbe = baueKrabbe(true); krabbe.scale.setScalar(1.35); const kOrt = [-2.7, 15.9]; setze(krabbe, ...kOrt, Math.PI + 0.25); fertig(krabbe); let kT = 9, kGag = 0;
  { const s = G(netz(rohr(0.02, 0.025, 0.7, 6), dunkel, 0, 0.3, 0)), t = tafel(0.62, 0.24, (g, B, H) => { g.font = `${H * 0.56}px "IM Fell", serif`; g.fillText('Strandzoll', B / 2, H * 0.68); }); t.position.set(0, 0.66, 0.03); s.add(t); setze(s, -3.45, 16.15, Math.PI + 0.15); fertig(s); ruhend.push(s);
    const rot = mat({ color: 0xb5382c }), schranke = G(); [-0.5, 0.5].forEach((x) => { schranke.add(netz(rohr(0.022, 0.028, 0.3, 6), dunkel, x, 0.12, 0), netz(new THREE.TorusGeometry(0.03, 0.012, 6, 10), dunkel, x, 0.26, 0)); }); for (let i = 0; i < 6; i++) schranke.add(netz(rohr(0.017, 0.017, 0.19, 7), i % 2 ? hell : rot, -0.475 + i * 0.19, 0.26, 0, 0, 0, Math.PI / 2)); setze(schranke, -2.65, 15.35, 0.2); fertig(schranke); ruhend.push(schranke);
    ziel('krabbe', 1.7, 1.1, 1.0, -3.0, hoehe(-3, 15.8) + 0.4, 15.8, [-1.7, 14.7]);
    regungen.push((t2, dt) => { kT += dt; const an = kT < 1.7; if (an) { const q = kT / 1.7; krabbe.position.x = kOrt[0] + (kGag % 2 ? Math.sin(q * Math.PI * 2) * 0.55 : 0); } else krabbe.position.x = kOrt[0]; krabbe.position.y = hoehe(krabbe.position.x, kOrt[1]) + 0.01; krabbe.lebe(t2, an && kGag % 2 ? 1 : 0, an ? 1 : 0); }); }

  // ---- Liegestuhl mit Handtuch ----
  { const g = G(), stoff = malen(128, 256, (q, B, H) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#e9e0c8' : '#2f6f7e'; q.fillRect(0, i * H / 8, B, H / 8); } const r = zufall(4); for (let i = 0; i < 1400; i++) { q.fillStyle = `rgba(${r() < 0.5 ? 0 : 255},${r() < 0.5 ? 0 : 255},0,.05)`; q.fillRect(r() * B, r() * H, 1.5, 3); } }), hm = holz;
    [-0.36, 0.36].forEach((x) => { g.add(netz(kasten(0.06, 0.07, 1.5), hm, x, 0.34, 0.15), netz(kasten(0.06, 0.36, 0.06), hm, x, 0.16, 0.8), netz(kasten(0.06, 0.36, 0.06), hm, x, 0.16, -0.45), netz(kasten(0.05, 0.95, 0.06), hm, x, 0.72, -0.82, -0.75)); }); for (let i = 0; i < 8; i++) g.add(netz(kasten(0.7, 0.025, 0.11), hm, 0, 0.385, 0.82 - i * 0.18)); for (let i = 0; i < 6; i++) { const q = i / 5; g.add(netz(kasten(0.7, 0.11, 0.025), hm, 0, 0.46 + q * 0.6, -0.53 - q * 0.57, -0.75)); }
    const tg = new THREE.PlaneGeometry(0.62, 2.1, 5, 24), p = tg.attributes.position; for (let i = 0; i < p.count; i++) { const s = p.getY(i) + 1.05, x = p.getX(i); let y, z; if (s < 0.18) { y = 0.42 - (0.18 - s); z = 0.93; } else if (s < 1.55) { y = 0.42 + 0.008 * Math.sin(s * 14 + x * 5); z = 0.93 - (s - 0.18); } else { const q = s - 1.55; y = 0.43 + q * 0.73; z = -0.44 - q * 0.68; } p.setXYZ(i, x, y + 0.012 * Math.sin(x * 9), z); } tg.computeVertexNormals(); g.add(new THREE.Mesh(tg, mat({ map: stoff, side: THREE.DoubleSide, roughness: 1 })));
    const z = tafel(0.44, 0.2, (q, B, H) => { q.font = `italic ${H * 0.58}px "IM Fell", serif`; q.fillText('Reserviert', B / 2, H * 0.68); }); z.position.set(0, 0.55, 0.2); z.rotation.set(-0.35, 0, 0.04); g.add(z);
    g.add(netz(rohr(0.16, 0.2, 0.36, 12), dunkel, 0.72, 0.18, -0.1), netz(kasten(0.2, 0.05, 0.27), mat({ color: 0x6b2f3a }), 0.72, 0.39, -0.1, 0, 0.3, 0), netz(kasten(0.18, 0.052, 0.25), hell, 0.725, 0.388, -0.098, 0, 0.3, 0)); setze(g, -5.6, 18.6, Math.PI - 0.45, 0.02); fertig(g); ruhend.push(g); ziel('liege', 1.5, 1.4, 2.2, 0.1, 0.6, 0, [-4.2, 17.6], g); }

  // ---- Flaschenpost ----
  { const glas = mat({ color: 0x3f8a5c, roughness: 0.08, metalness: 0.1, transparent: true, opacity: 0.55 }), g = G(netz(drehkoerper([[0, 0], [0.1, 0], [0.115, 0.03], [0.115, 0.3], [0.05, 0.4], [0.04, 0.52], [0.05, 0.53], [0.05, 0.56], [0.035, 0.56]], 20), glas), netz(rohr(0.036, 0.034, 0.08, 10), holz, 0, 0.58, 0), netz(rohr(0.045, 0.045, 0.3, 10), mat({ color: 0xf0e2bd }), 0.02, 0.19, 0, 0, 0, 0.12)), a = G(g); g.scale.setScalar(1.25); g.rotation.set(0.25, 0, 1.05); setze(a, -6.3, 10.6, 0.7, 0.08); fertig(a); ziel('flasche', 1.2, 0.8, 0.9, -0.3, 0.2, 0, [-5.3, 10.2], a); }

  // ---- Berg mit echten Höhenlinien ----
  { const g = new THREE.CylinderGeometry(3, 44, 34, niedrig ? 48 : 90, niedrig ? 16 : 34, false), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i) + 17, z = p.getZ(i), a = Math.atan2(z, x), t = y / 34, f = 1 + 0.16 * Math.sin(a * 3 + 1) * (1 - t * 0.6) + 0.09 * Math.sin(a * 7 + t * 4) + 0.04 * Math.sin(a * 17 + t * 9), q = Math.pow(1 - t, 0.35) * 0.25 + 0.75; p.setXYZ(i, x * f * q, y + 0.6 * Math.sin(a * 5 + t * 6), z * f * q); } g.computeVertexNormals();
    const m = mat({ roughness: 1 }), y = positionWorld.y.add(mx_noise_float(positionWorld.mul(0.09)).mul(1.1)), n = mx_noise_float(positionWorld.mul(0.55)).mul(0.5).add(0.5), linie = smoothstep(0.075, 0.045, fract(y.div(4.6)).sub(0.5).abs()), strich = smoothstep(-0.55, -0.35, sin(positionWorld.x.mul(1.1).add(positionWorld.y.mul(3)))); m.colorNode = mix(mix(vec3(0.03, 0.06, 0.028), vec3(0.085, 0.13, 0.05), n), vec3(0.95, 0.86, 0.62), linie.mul(strich.mul(0.35).add(0.65)).mul(0.85)); m.emissiveNode = vec3(0.2, 0.17, 0.11).mul(linie);
    const b = new THREE.Mesh(g, m); b.position.set(-22, 3, 84); b.raycast = () => {}; szene.add(b);
    // Höhenzahlen: vom Strand aus gesehen genau auf die Linien gesetzt
    b.updateMatrixWorld(true); const strahl = new THREE.Raycaster(), auge = new THREE.Vector3(0.5, 3.7, 9.8), richtung = new THREE.Vector3(), treffer = [];
    [['50', 11.5, 3.66], ['100', 16.1, 3.575], ['200', 20.7, 3.52]].forEach(([t, h, w]) => { let o = null; for (let n = 0; n < 0.7 && !o; n += 0.004) { strahl.set(auge, richtung.set(Math.sin(w) * Math.cos(n), Math.sin(n), -Math.cos(w) * Math.cos(n))); treffer.length = 0; THREE.Mesh.prototype.raycast.call(b, strahl, treffer); treffer.sort((x, y) => x.distance - y.distance); if (treffer[0]?.point.y > h + 0.9) o = treffer[0].point.clone(); } if (!o) return;
      const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: malen(192, 96, (q) => { q.font = '72px "IM Fell", serif'; q.textAlign = 'center'; q.fillStyle = '#f4e6ba'; q.shadowColor = '#0c140c'; q.shadowBlur = 10; q.fillText(t, 96, 72); q.fillText(t, 96, 72); }), transparent: true, depthWrite: false, fog: false })); o.sub(auge).multiplyScalar(0.96).add(auge); s.position.copy(o); s.scale.set(5.4, 2.7, 1); s.raycast = () => {}; szene.add(s); });
    ziel('berg', 46, 32, 1, -20, 21, 62, [-1.2, 15.2]); }

  // Ruhendes zusammenfassen; die Klickflächen bleiben eigene Netze
  const felder = new Set(Object.values(c.ziele).map((z) => z.netz)); for (const g of ruhend) { const k = []; g.traverse((o) => { if (felder.has(o)) k.push(o); }); k.forEach((o) => szene.attach(o)); } szene.add(...verschmelze(ruhend.map((g) => [g])).children); ruhend.forEach((g) => g.removeFromParent());

  return {
    pfadZeigen, astDa: (x) => { c.ast.visible = x; }, astLiegt: () => c.ast.visible,
    gag(n) { if (n === 'krabbe') { kGag++; kT = 0; } },
    bewege(t, dt) { for (const f of regungen) f(t, dt); }
  };
}

// Pflanzen für Wald, Düne und Hang rund um die Lichtung
export function waldPlaetze(hoehe, ufer, niedrig) {
  const r = zufall(63), l = [], frei = (x, z) => Math.abs(x - pfadX(z)) > (z < 24 ? 2.1 : 1.7) + (z > 34 ? -1.7 : 0);
  l.push(['palme2', 5.6, 21.4, 1, 2.2], ['palme1', -4.6, 22.0, 1.05, 5.2], ['palme3', 9.2, 15.2, 1.1, 3.4], ['palme1', -9.6, 14.4, 0.95, 1.0]);
  const streu = (was, zahl, x0, x1, z0, z1, gr, abstand) => { const da = []; for (let i = 0, n = 0; i < zahl * 30 && n < zahl; i++) { const x = x0 + r() * (x1 - x0), z = z0 + r() * (z1 - z0); if (!frei(x, z) || ufer(x, z) < 7 || (Math.abs(x) < 8.2 && z < 20.8) || da.some(([a, b]) => Math.hypot(a - x, b - z) < abstand)) continue; da.push([x, z]); l.push([typeof was === 'string' ? was : was[n % was.length], x, z, gr[0] + r() * (gr[1] - gr[0]), r() * 6.28]); n++; } };
  streu(['fern1', 'fern2'], 34, -34, 32, 22.5, 46, [0.85, 1.35], 2.6); streu(['fern2', 'fern1'], 8, 11, 26, 5, 22, [0.9, 1.2], 3); streu(['fern1', 'fern2'], 5, -20, -11.5, 9, 22, [0.8, 1.1], 3);
  streu('busch', 46, -20, 19, 20.9, 29, [1.1, 2.1], 1.15); streu('busch', 12, 10, 18, 4, 21, [1, 1.7], 1.4); streu('busch', 9, -17, -9.5, 8, 21, [0.9, 1.5], 1.6);
  streu('banane', 7, -10, 10, 21, 25, [0.9, 1.3], 2.6); streu('farn', 14, -9.5, 9.5, 20.6, 23, [0.9, 1.3], 1.2); streu('bluete', 2, 8.6, 10.5, 12, 19, [0.8, 1], 2); streu('gras', 46, -10, 11, 19.6, 24, [0.8, 1.5], 0.4);
  [0, 1, 2, 3, 4, 5].forEach((i) => { const z = 20.8 + i * 2.3, s = i % 2 ? 1 : -1; l.push(['farn', pfadX(z) + s * 1.55, z, 0.8 + r() * 0.4, r() * 6]); });
  return l;
}
