// Der weiße Fleck: eine Lichtung, die erst leeres Papier ist und dann nach einem Bauplan (src/umweg.js) gefüllt wird. Gleiche Schnittstelle wie dorf.js.
// Alle Bausteine stehen von Anfang an unsichtbar bereit. richteEin() stellt nur die gewählten hin, deshalb muss die Grafikkarte im Spiel nichts neu übersetzen.
import * as THREE from 'three';
import { mat, netz, kasten, rohr, textur, modell, schatten, zeit, zufall, klemme, stufe, malen, einstellung } from './grund.js';
import { pflanzen } from './palmen.js';
import { ladeLaub } from './laub.js';
import { baueHimmel, baueMond, baueDunst } from './wasser.js';
import { Spuren, Bewuchs, andererBoden, sandRelief, zurKamera } from './sand.js';
import { bastian, kuno, fussschatten } from './figuren.js';
import { G, werkstoffe, laterne, schimmer, schrift } from './teile.js';
import { baueDinge, baueHindernisse } from './moebel.js';
import { baueWesen } from './wesen.js';
const { positionWorld, normalWorldGeometry, vec2, vec3, float, mix, smoothstep, sin, mx_noise_float, texture, length, max, min, abs, uniform } = THREE.TSL;

const pfadX = (z) => 0.55 * Math.sin((z - 6) * 0.28) * stufe(6, 11, z) - 0.9 * Math.sin((z + 6) * 0.22) * stufe(-6, -10, z); // Weg von Süden herein und nach Norden hinaus
const PLAETZE = [[-4.3, 0.9], [4.6, 0.5], [-3.1, -3.1], [3.95, -4.3]], WESEN = [2.1, -2.3], SPERRE = [0, -6.2], SCHILD = [-2.95, 5.0], LAMPEN = [[-1.9, -4.6], [6.0, -1.3]], KAM = [0, 11.5];
export function hoehe(x, z) {
  const r = Math.hypot(x * 0.92, z), weg = Math.abs(x - pfadX(z)), frei = 0.2 + 0.8 * stufe(1.3, 4.6, weg);
  return 0.045 * Math.sin(x * 0.8 + z * 0.5) + 0.04 * Math.sin(z * 1.05 - x * 0.45 + 1) + (4.6 * stufe(11, 34, r) + 0.7 * stufe(7.5, 12, r) + 0.45 * Math.sin(x * 0.4) * Math.sin(z * 0.37 + 1) * stufe(10, 16, r)) * frei;
}
function achse(n, von, a, b, bis) { const innen = Math.round((b - a) / 0.3 * n), aus = innen * 0.6 | 0, l = []; for (let i = aus; i > 0; i--) l.push(a - (a - von) * (i / aus) ** 2.1); for (let i = 0; i <= innen; i++) l.push(a + (b - a) * i / innen); for (let i = 1; i <= aus; i++) l.push(b + (bis - b) * (i / aus) ** 2.1); return l; }

export async function baueFleck(szene, guete) {
  const niedrig = guete === 'niedrig'; einstellung.relief = !niedrig;
  const [laubT, laubN, wieseT, lehmN, W, lehm, felsT, huhnM, moeweM, felsM, felsM2] = await Promise.all([textur('waldboden'), niedrig ? null : textur('waldboden_n', 1, false), textur('wiese'), niedrig ? null : textur('feldweg_n', 1, false), werkstoffe(), textur('feldweg'), textur('fels'), modell('huhn'), modell('moewe'), modell('fels_1'), modell('fels_2')]);
  const [B, K] = await Promise.all([bastian(), kuno()]); if (niedrig) [B, K].forEach(fussschatten);
  const mond = new THREE.Vector3(6.4, 6.2, -24); baueHimmel(szene, mond, niedrig); baueMond(szene, mond);

  // ---- Licht: Mond, zwei warme Lampen. Ihre Zahl ändert sich nie, nur ihr Platz ----
  baueDunst(szene, mond, 13, 0.016); szene.userData.dunst = 0.32; szene.add(new THREE.HemisphereLight(0x7d9be0, 0x3a3026, niedrig ? 1.2 : 0.85));
  const mondL = new THREE.DirectionalLight(0xbccfff, 2.9), zumMond = new THREE.Vector3(8, 15, -6); mondL.position.copy(zumMond); szene.add(mondL, mondL.target);
  szene.userData.mondlicht = mondL; if (!niedrig) { mondL.castShadow = true; mondL.shadow.mapSize.setScalar(guete === 'hoch' ? 2048 : 1024); Object.assign(mondL.shadow.camera, { left: -14, right: 14, top: 13, bottom: -12, near: 1, far: 50 }); mondL.shadow.bias = -0.0006; mondL.shadow.normalBias = 0.03; }
  const vorn = new THREE.DirectionalLight(0xf0d2bc, 0.6); vorn.position.set(-4, 7, 14); szene.add(vorn);
  const lichter = [[7, 10], [7, 9]].map(([s, w]) => { const l = new THREE.PointLight(0xffa850, s, w, 1.7); szene.add(l); return { l, s, von: s }; });

  // ---- Boden: erst Papier mit Bleistiftrand, dann festgetretene Lichtung ----
  const bewuchs = new Bewuchs(), leer = uniform(9.4); let boden;
  { const gx = achse(niedrig ? 0.6 : 1, -80, -10, 10, 80), gz = achse(niedrig ? 0.6 : 1, -80, -10, 13, 70), g = new THREE.PlaneGeometry(1, 1, gx.length - 1, gz.length - 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = gx[i % gx.length], z = gz[i / gx.length | 0]; p.setXYZ(i, x, hoehe(x, z), z); } g.computeVertexNormals(); g.computeBoundingSphere();
    const q = positionWorld, r = sandRelief(niedrig ? 128 : 256), a = texture(r, q.xz.mul(0.4)), b = texture(r, q.zx.mul(0.15)), n = mx_noise_float(q.xz.mul(0.8)).mul(0.9).add(mx_noise_float(q.xz.mul(3.1)).mul(0.35)), rund = length(vec2(q.x.mul(0.92), q.z));
    const wx = sin(q.z.sub(6).mul(0.28)).mul(0.55).mul(smoothstep(6, 11, q.z)).sub(sin(q.z.add(6).mul(0.22)).mul(0.9).mul(smoothstep(-6, -10, q.z))), gruen = smoothstep(-0.5, 0.75, min(rund.sub(6.4), abs(q.x.sub(wx)).sub(0.95)).add(n));
    const le = texture(lehm, q.xz.mul(0.34)).rgb.mul(texture(lehm, q.zx.mul(0.09)).r.mul(0.9).add(0.5)).mul(vec3(0.92, 0.78, 0.58)), pf = bewuchs.an(q), laubig = smoothstep(0.1, 0.5, pf.r.add(n.mul(0.22))), wi = texture(wieseT, q.xz.mul(0.33)).rgb.mul(texture(wieseT, q.zx.mul(0.05)).g.mul(0.9).add(0.55)).mul(vec3(0.4, 0.44, 0.32)), gr = mix(wi, texture(laubT, q.xz.mul(0.42)).rgb.mul(vec3(0.6, 0.57, 0.52)), laubig), erde = mix(le, gr, gruen).mul(a.b.sub(0.5).mul(0.5).add(1)).mul(pf.r.mul(-0.3).add(1));
    // Papier: leicht wellig, mit ausgefranstem Rand und einem Kohlestrich, wo die Karte aufhört
    const rand = leer.sub(rund).sub(mx_noise_float(q.xz.mul(1.3)).mul(0.5)).sub(mx_noise_float(q.xz.mul(6)).mul(0.1)), papier = smoothstep(0, 0.05, rand), strich = smoothstep(0.16, 0.02, abs(rand.sub(0.1))).mul(smoothstep(-0.5, 0.1, mx_noise_float(q.xz.mul(9)))), falz = (v, w) => abs(v.add(mx_noise_float(q.xz.mul(0.6)).mul(0.05)).div(w).sub(0.5).fract().sub(0.5)).mul(w), knick = min(falz(q.x.sub(0.9), 3.7), falz(q.z.sub(0.6), 3.1)), bogen = vec3(0.8, 0.66, 0.44).mul(smoothstep(0, 0.09, knick).mul(0.2).add(0.8)).mul(smoothstep(0.1, 0.45, abs(knick.sub(0.12))).mul(0.08).add(0.94)).mul(mx_noise_float(q.xz.mul(26)).mul(0.035).add(mx_noise_float(q.xz.mul(1.7)).mul(0.05)).add(1));
    const farbe = mix(erde, bogen, papier).mul(strich.mul(0.85).oneMinus());
    let neigung = a.xy.sub(0.5).add(b.xy.sub(0.5)).mul(0.6); if (!niedrig) { const e1 = texture(lehmN, q.xz.mul(0.34)).xy.sub(0.5), e2 = texture(laubN, q.xz.mul(0.42)).xy.sub(0.5); neigung = neigung.add(mix(e1.mul(1.2), e2.mul(1.4), gruen).mul(vec2(1, -1))); } neigung = neigung.mul(papier.mul(0.88).oneMinus());
    const m = mat({ roughness: 0.95 }); m.colorNode = farbe; m.normalNode = zurKamera(normalWorldGeometry.add(vec3(neigung.x, 0, neigung.y))); andererBoden(farbe, neigung, float(0.95)); boden = new THREE.Mesh(g, m); boden.receiveShadow = true; szene.add(boden); }
  const spuren = new Spuren(szene, hoehe, niedrig ? 120 : 300);

  // ---- Bausteine, alle unsichtbar im Vorrat ----
  const roh = [felsM, felsM2].map((k) => { let g; k.updateMatrixWorld(true); k.traverse((o) => { if (o.isMesh) g = o.geometry.clone().applyMatrix4(o.matrixWorld); }); if (!g.attributes.uv) { const p = g.attributes.position, u = []; for (let i = 0; i < p.count; i++) u.push((p.getX(i) + p.getZ(i) * 0.6) * 0.6, p.getY(i) * 0.7); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); } g.computeBoundingBox(); const c = g.boundingBox.getCenter(new THREE.Vector3()), s = g.boundingBox.getSize(new THREE.Vector3()); return g.translate(-c.x, -c.y, -c.z).scale(2 / s.x, 1.4 / s.y, 1.6 / s.z); });
  const dunkel = mat({ map: felsT, color: 0x4c4a55 }), hell = mat({ map: felsT, color: 0xf2eef2 });
  const dinge = baueDinge(W, zeit), hindernisse = baueHindernisse(W, { felsG: roh[0], felsM: dunkel }), wesen = baueWesen(W, { moewe: moeweM, huhn: huhnM, felsG: roh[1], felsM: hell, kuno: K });
  const alle = [...Object.values(dinge), ...Object.values(hindernisse)].map((d) => d.g).concat(Object.values(wesen).map((w) => w.obj)); alle.forEach((g) => { schatten(g); g.traverse((o) => { if (o.userData.ohneSchatten) o.castShadow = false; }); g.visible = false; szene.add(g); });
  const lampe = (x, z) => { const l = G(netz(rohr(0.05, 0.06, 2.1, 8), W.balken, 0, 1.0, 0), netz(kasten(0.42, 0.06, 0.06), W.balken, 0.16, 2.0, 0)), la = laterne(W, []); la.position.set(0.32, 1.72, 0); l.add(la); l.position.set(x, hoehe(x, z), z); schatten(l); l.visible = false; szene.add(l); return l; }, lampen = LAMPEN.map(([x, z]) => lampe(x, z));
  // Ortsschild, das den erfundenen Namen trägt
  const brett = malen(640, 200, () => {}), schild = G(netz(rohr(0.05, 0.06, 1.6, 8), W.balken, -0.72, 0.75, 0), netz(rohr(0.05, 0.06, 1.6, 8), W.balken, 0.72, 0.75, 0), netz(kasten(1.95, 0.6, 0.05), mat({ map: brett }), 0, 1.3, 0.05)); schild.position.set(SCHILD[0], hoehe(...SCHILD) - 0.42, SCHILD[1]); schild.scale.setScalar(0.86); schild.rotation.set(0, 0.36, 0.02); schatten(schild); schild.visible = false; szene.add(schild);
  const beschrifte = (t) => { const g = brett.image.getContext('2d'), r = zufall(6); g.fillStyle = '#e6d3a4'; g.fillRect(0, 0, 640, 200); for (let i = 0; i < 90; i++) { g.fillStyle = `rgba(60,40,18,${r() * 0.12})`; g.fillRect(0, r() * 200, 640, 1 + r() * 2); } g.strokeStyle = 'rgba(60,38,18,.8)'; g.lineWidth = 9; g.strokeRect(6, 6, 628, 188); g.fillStyle = '#2b1c10'; g.textAlign = 'center'; let px = 92; do { px -= 4; g.font = `${px}px "IM Fell", serif`; } while (px > 30 && g.measureText(t).width > 570); schrift(g, t, 320, 108 + px * 0.2, px); schrift(g, 'neu eingezeichnet', 320, 172, 30, true); brett.needsUpdate = true; };

  // ---- Wald ringsum ----
  const plaetze = [['palme1', -8.4, -3.4, 1, 0.6], ['palme2', 8.6, -4.8, 1.05, 2.6], ['palme3', 8.2, 3.6, 0.95, 3.4], ['palme1', -7.8, 5.2, 1, 5], ['palme3', -4.6, -8.6, 1, 1.2], ['palme2', 4.4, -9.4, 1.05, 4.2], ['palme1', 5.6, 11.6, 1, 2.2], ['palme2', -5.4, 12.4, 1.1, 0.4],
    ['baum', -10.6, 0.8, 1.05, 1], ['baum', 11.4, -0.6, 1.1, 3], ['baum', -8.2, -9.8, 1.1, 5], ['baum', 9.6, -10.4, 1.05, 2], ['baum', 10.2, 9.4, 1, 4], ['baum', -10.4, 10.2, 1, 0.5], ['baum', 0.2, -17.5, 1.15, 2.4],
    ['banane', -6.9, -1.6, 1], ['banane', 7.4, -1.4, 1.05], ['banane', 6.8, 6.0, 0.95], ['banane', -2.9, -8.0, 1], ['farn', -6.2, 2.9, 1.1], ['farn', 6.9, 2.2, 1.1], ['farn', -5.4, -5.4, 1.15], ['farn', 3.0, -7.3, 1.1], ['farn', -4.4, 6.9, 1], ['farn', 4.4, 7.6, 1.1], ['farn', 7.4, -5.6, 1],
    ['busch', -2.9, -7.0, 0.72], ['busch', 2.9, -7.1, 0.72], ['strauch', -2.35, -6.3, 0.85], ['strauch', 2.5, -6.4, 0.8], ['strauch', -7.2, 3.8, 1.3], ['strauch', 7.6, 1.0, 1.2], ['strauch', -6.8, -4.0, 1.3], ['strauch', 5.0, 8.4, 1.2], ['bluete', -6.0, 4.2, 0.9], ['bluete', 6.6, 3.8, 0.9], ['bluete', -5.6, -4.1, 0.8], ['bluete', 6.5, -4.9, 0.85], ['bluete', 1.9, 9.6, 0.8]];
  { const r = zufall(61), weg = (x, z) => (Math.abs(z) > 5 ? Math.abs(x - pfadX(z)) : 99);
    for (let i = 0, n = 0; i < 3000 && n < 130; i++) { const a = r() * 6.283, q = 6.3 + r() * 7, x = Math.cos(a) * q, z = Math.sin(a) * q; if (weg(x, z) < 1.3) continue; plaetze.push(['gras', x, z, 0.7 + r() * 0.8]); n++; }
    for (let i = 0, n = 0; i < 4000 && n < (niedrig ? 34 : 80); i++) { const a = r() * 6.283, q = 11.5 + r() * 20, x = Math.cos(a) * q, z = Math.sin(a) * q; if (weg(x, z) < 2.3) continue; const s = r(); plaetze.push([s < 0.35 ? (r() < 0.5 ? 'fern1' : 'fern2') : s < 0.74 ? 'busch' : s < 0.88 ? 'strauch' : 'farn', x, z, 0.8 + r() * 0.5]); n++; }
    for (let i = 0, n = 0, m = 0; i < 3000 && n < (niedrig ? 34 : 95); i++) { const a = r() * 6.283, q = 14 + r() * 24, x = Math.cos(a) * q, z = Math.sin(a) * q; if (weg(x, z) < 2.6) continue; n++; plaetze.push([m++ % 3 ? 'fernbusch' : 'fernbaum', x, z, 1 + r() * 0.8]); } }
  bewuchs.fuelle(plaetze); const dreieckeBaum = pflanzen(szene, plaetze, hoehe, guete, mond, await ladeLaub(niedrig));
  { const g = [[-6.4, -2.7, 0.42, 1], [6.9, -6.4, 0.5, 2], [6.2, 5.0, 0.4, 3], [-5.6, 5.9, 0.36, 4]].map(([x, z, s, r], i) => { const n = netz(roh[i % 2], hell, x, hoehe(x, z) + 0.35 * s, z, 0, r, 0); n.scale.setScalar(s); n.castShadow = n.receiveShadow = true; n.raycast = () => {}; return n; }); szene.add(...g); }
  const wn = niedrig ? 10 : 26, funken = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffe07a, fog: false }), wn), fr = zufall(5), fo = Array.from({ length: wn }, () => { const a = fr() * 6.283, q = 5 + fr() * 6; return [Math.cos(a) * q, fr() * 1.6 + 0.4, Math.sin(a) * q, fr() * 9]; }); funken.frustumCulled = false; funken.raycast = () => {}; szene.add(funken);

  // ---- Wölkchen, wenn etwas entsteht oder verschwindet; dazu Dampf für den Kessel ----
  const schwade = malen(128, 128, (g) => { const r = zufall(41); for (let i = 0; i < 46; i++) { const a = r() * 6.3, q = Math.sqrt(r()) * 34, R = 9 + r() * 19, x = 64 + Math.cos(a) * q, y = 64 + Math.sin(a) * q, v = g.createRadialGradient(x, y, 0, x, y, R), h = 190 + r() * 65 | 0; v.addColorStop(0, `rgba(${h},${h},${h},.2)`); v.addColorStop(1, `rgba(${h},${h},${h},0)`); g.fillStyle = v; g.fillRect(0, 0, 128, 128); } });
  const wolken = (n, farbe) => { const g = G(); for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: schwade, color: farbe, transparent: true, opacity: 0, depthWrite: false })); s.raycast = () => {}; g.add(s); } g.visible = false; szene.add(g); return g; };
  const pr = zufall(23), puffs = Array.from({ length: 4 }, () => { const g = wolken(niedrig ? 7 : 11, 0xcfc4ae); g.children.forEach((s) => { s.userData = { a: pr() * 6.3, weit: 0.3 + pr() * 1.0, hoch: pr(), dreh: (pr() - 0.5) * 0.9, gross: 0.9 + pr() * 0.8, spaet: pr() * 0.15 }; }); return { g, t: 9, o: new THREE.Vector3() }; }); let pn = 0; const puff = (x, y, z) => { const p = puffs[pn++ % puffs.length]; p.o.set(x, y, z); p.t = 0; p.g.visible = true; }, dampf = wolken(5, 0xb49ab8);

  // ---- Klickflächen ----
  const unsicht = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), ziele = {}, ziel = (id, b, h, t, x, y, z, steh, ry = 0) => { const m = new THREE.Mesh(kasten(b, h, t), unsicht); m.visible = false; m.position.set(x, y, z); m.rotation.y = ry; m.userData.id = id; szene.add(m); ziele[id] = { netz: m, steh }; };
  const figuren = { bastian: B }; B.obj.position.set(0, hoehe(0, 4), 4); szene.add(B.obj);

  // ---- Bauplan aufstellen ----
  let da = [], sperre = null, offen = 0, kreise = []; const st = {};
  const kameras = { total: [[0, 3.5, 11.6], [0, 1.15, -1.5], 42], ankunft: [[-1.6, 2.3, 11.2], [0.3, 1.0, 2.6], 44], wesen: [[0, 2, 3], [0, 1, 0], 38], hindernis: [[0.4, 2.2, 1.2], [0, 1.2, -6.2], 44], rueckweg: [[-1.2, 1.9, 0.4], [0.2, 1.3, 7], 44] };
  // Wie weit ein Wesen in Bastians Höhe zur Seite reicht, samt Kiste, Scheren und Ärmeln
  const umkreis = (w) => w.r ||= (() => { const v = new THREE.Vector3(), m = new THREE.Matrix4(); let r = 0; w.obj.updateMatrixWorld(true); m.copy(w.obj.matrixWorld).invert(); w.obj.traverse((o) => { const p = o.isMesh && o.geometry.attributes.position; if (!p) return; const n = Math.max(1, p.count >> 11); for (let i = 0; i < p.count; i += n) { o.getVertexPosition(i, v); v.applyMatrix4(o.matrixWorld).applyMatrix4(m); if (v.y > 0.15 && v.y < 1.75) r = Math.max(r, Math.hypot(v.x, v.z)); } }); return r; })();
  function richteEin(plan) {
    alle.forEach((g) => { g.visible = false; g.scale.setScalar(1); }); for (const z of Object.values(ziele)) z.netz.removeFromParent(); for (const k of Object.keys(ziele)) delete ziele[k]; delete figuren.wesen; da = []; kreise = []; sperre = null; dampf.visible = false; schild.visible = !!plan; lampen.forEach((l) => { l.visible = !!plan; }); leer.value = plan ? 0 : 9.4;
    lampen.forEach((l, i) => { lichter[i].l.position.set(l.position.x + 0.32, l.position.y + 1.72, l.position.z); lichter[i].von = plan ? lichter[i].s : 0.001; lichter[i].l.color.set(0xffa850); }); if (!plan) return;
    beschrifte(plan.name); let feuer = 0;
    const stelle = (g, x, z, mehr) => { g.position.set(x, hoehe(x, z) - 0.02, z); g.rotation.y = Math.atan2(KAM[0] - x, KAM[1] - z) * 0.72; g.visible = true; da.push({ g, x, z, ...mehr }); };
    plan.dinge.forEach((p, i) => {
      const d = dinge[p.baustein], [x, z] = PLAETZE[i]; stelle(d.g, x, z, { d }); kreise.push([x, z, d.r + 0.25]); const w = Math.atan2((i === 3 ? 4.4 : 0.3) - x, 2.2 - z), s = d.r + 0.56; ziel(p.id, d.b, d.h, d.t, x, hoehe(x, z) + d.h / 2, z, [x + Math.sin(w) * s, z + Math.cos(w) * s], d.g.rotation.y);
      if (d.feuer && !feuer++) { lichter[1].l.position.set(x, hoehe(x, z) + d.feuer + 0.25, z + 0.35); lichter[1].l.color.set(0xff7a34); lichter[1].flackert = true; } if (d.dampf) { dampf.visible = true; dampf.position.set(x, hoehe(x, z) + d.dampf, z); }
    }); if (!feuer) lichter[1].flackert = false;
    { const w = wesen[plan.wesen.koerper], [x, z] = WESEN; stelle(w.obj, x, z, { w }); kreise.push([x, z, umkreis(w) + 0.32]); figuren.wesen = w; ziel('wesen', w.b, w.h, w.t, x, hoehe(x, z) + w.h / 2, z, [x - 1.45, z + 0.8], w.obj.rotation.y); const y = hoehe(x, z) + w.gesicht; kameras.wesen = [[x + 1.0, y + 0.45, z + 4.4], [x - 0.4, y - 0.12, z], 38]; }
    { const h = sperre = hindernisse[plan.hindernis.baustein], [x, z] = SPERRE; stelle(h.g, x, z, { h }); h.g.rotation.y = 0; h.oeffne(offen); ziel('hindernis', h.b, h.h, h.t, x, hoehe(x, z) + h.h / 2, z, [x, z + 1.5]); }
    ziel('ausgang', 3.2, 2.6, 0.4, pfadX(-9), hoehe(0, -9) + 1.2, -9, [0, -4.75]); ziel('rueckweg', 3.4, 2.4, 0.4, pfadX(11.5), hoehe(0, 11.5) + 1.1, 11.5, [0.1, 6.6]);
  }
  // Alles wächst nacheinander aus dem Papier
  async function waechst(plan, lauf, klang) {
    richteEin(plan); const teile = [...da]; for (const t of teile) t.g.visible = false; const o = [schild, ...lampen], kleine = (g, q, s) => g.scale.setScalar(s * Math.max(0.01, q * (1 + 0.3 * Math.sin(q * Math.PI)))); o.forEach((g) => { g.visible = false; }); lichter.forEach((l) => { l.von = 0.001; });
    leer.value = 9.4; const auftritt = async (g, x, z, s = 1) => { puff(x, hoehe(x, z) + 0.7, z); klang?.('puff'); g.visible = true; await lauf(0.5, (q) => kleine(g, q, s)); g.scale.setScalar(s); };
    const flaeche = lauf(1.6 + teile.length * 0.5, (q) => { leer.value = 9.4 * (1 - q) ** 1.4; }); await lauf(0.4, () => {});
    for (const t of teile) await auftritt(t.g, t.x, t.z); await auftritt(schild, ...SCHILD, 0.86); lampen.forEach((l) => { l.visible = true; }); lichter.forEach((l) => { l.von = l.s; }); await flaeche; leer.value = 0;
  }
  function zeige(m) { offen = m.fleckOffen ? 1 : 0; sperre?.oeffne(offen); }
  async function szeneSpiel(name, lauf) { if (name === 'offen' && sperre) { puff(SPERRE[0], hoehe(...SPERRE) + 0.8, SPERRE[1] + 0.3); await lauf(1.5, (q) => sperre.oeffne(q)); offen = 1; } }

  // Vor dem Start einmal alles zeigen, damit im Spiel nichts neu übersetzt wird
  const spaeter = [...alle, ...lampen, schild, dampf, ...puffs.map((p) => p.g)]; let vorher; const allesZeigen = (x) => { if (x) { vorher = spaeter.map((o) => o.visible); szene.traverse((o) => { if (o.frustumCulled) { o.frustumCulled = false; o.userData.sieb = true; } }); } else szene.traverse((o) => { if (o.userData.sieb) { o.frustumCulled = true; delete o.userData.sieb; } }); spaeter.forEach((o, i) => { o.visible = x || vorher[i]; }); };
  const sr = new THREE.Vector3(0, 1, 0).cross(zumMond).normalize(), so = zumMond.clone().cross(sr).normalize(), sm = new THREE.Vector3(), punkt = 28 / (guete === 'hoch' ? 2048 : 1024);
  function blickt(x, z) { if (niedrig) return; sm.set(x * 0.5, 0, z * 0.5); const a = sm.dot(sr), b = sm.dot(so); sm.addScaledVector(sr, Math.round(a / punkt) * punkt - a).addScaledVector(so, Math.round(b / punkt) * punkt - b); mondL.target.position.copy(sm); mondL.position.copy(sm).add(zumMond); }
  const M = new THREE.Matrix4();
  function bewege(dt) {
    zeit.value += dt; const t = zeit.value; for (const f of Object.values(figuren)) f.bewege(dt); for (const x of da) x.d?.lebe?.(t);
    lichter.forEach((l, i) => { const f = i && l.flackert ? 0.82 + 0.18 * Math.sin(t * 9.1) * Math.sin(t * 5.3) : 0.94 + 0.06 * Math.sin(t * 5 + i * 2); l.l.intensity += (l.von * f - l.l.intensity) * Math.min(1, dt * 6); });
    if (dampf.visible) dampf.children.forEach((s, i) => { const q = (t * 0.2 + i / 5) % 1; s.position.set(Math.sin(q * 5 + i) * 0.12, q * 1.2, 0); s.scale.setScalar(0.35 + q * 0.7); s.material.opacity = 0.2 * Math.sin(q * Math.PI); });
    for (const p of puffs) if (p.g.visible) { p.t += dt; if (p.t > 2) p.g.visible = false; else for (const m of p.g.children) { const u = m.userData, q = klemme((p.t - u.spaet) / 1.8, 0, 1), w = 1 - (1 - q) ** 4; m.material.opacity = Math.min(1, q * 14) * (1 - q) ** 1.6 * 0.8; m.material.rotation += u.dreh * dt * (1 - q); m.scale.setScalar(u.gross * (0.5 + w * 1.4)); m.position.set(p.o.x + Math.cos(u.a) * u.weit * w * 1.3, p.o.y - 0.6 + u.hoch * 1.2 * w + q * 0.3, p.o.z + 0.4 + Math.sin(u.a) * u.weit * w * 0.8); } }
    fo.forEach(([x, y, z, p], i) => { const s = 0.4 + 0.8 * Math.max(0, Math.sin(t * 1.3 + p)), X = x + Math.sin(t * 0.4 + p) * 0.7, Z = z + Math.cos(t * 0.33 + p * 2) * 0.7; M.makeScale(s, s, s).setPosition(X, hoehe(X, Z) + y + Math.sin(t * 0.8 + p) * 0.2, Z); funken.setMatrixAt(i, M); }); funken.instanceMatrix.needsUpdate = true;
  }

  const imWeg = () => (sperre ? [...kreise, [...SCHILD, 0.9], ...LAMPEN.map((l) => [...l, 0.4])] : []);
  const erlaubt = (x, z) => { if (z < -4.9) return offen === 1 && Math.abs(x - pfadX(z)) < 0.9 && z > -10; if (z > 6) return Math.abs(x - pfadX(z)) < 1 && z < 11; return Math.hypot(x * 0.92, z) < 6.1; };
  richteEin(null);
  return { boden, spuren, alteSpuren() {}, ziele, figuren, st, zeige, allesZeigen, aufraeumen() {}, daliegend: () => true, blickt, gag() {}, hoehe, szene, szeneSpiel, richteEin, waechst, bewege, hindernisse: imWeg, erlaubt, beweglich: [...alle, schild, ...lampen, ...puffs.map((p) => p.g), dampf], kameras, laeute() {}, dreieckeBaum, start: [0, 3.6], mitteX: 0, hinten: 0.9, zoomMin: 0.75, leise: ['offen'], folge: { offen: { fleckOffen: true } },
    ankunft: { weg: { von: [pfadX(10), 10], nach: [0, 3.6] }, umweg: { von: [pfadX(10), 10], nach: [0, 3.6] } }, abgang: () => (offen ? { nach: [pfadX(-9.5), -9.5], kamera: null } : { nach: [pfadX(10), 10], kamera: 'rueckweg' }) };
}
