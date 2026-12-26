// Bäume aus Hicore Ride: Astgerüst nach EZ-Tree, Fototexturen, gedrehte Zweigkarten.
import * as THREE from 'three';
import { EZ_P, ezGrow } from '../baumgeruest.js';
import { mat, textur, zeit, zufall, klemme } from './grund.js';
const { positionLocal, positionWorld, sin, vec3, uv } = THREE.TSL;

export function baum(art, hoehe, samen, frei = 0) {
  const P = structuredClone(EZ_P[art]); P.rl = 1;
  const { B, L } = ezGrow(THREE, P, samen);
  let oben = 0; for (let i = 1; i < L.v.length; i += 3) oben = Math.max(oben, L.v[i]);
  const s = hoehe / oben, v = [], n = [], c = [], u = [], ix = [], r = zufall(samen * 31 + 7);
  const mitte = new THREE.Vector3(); for (let i = 0; i < L.v.length; i += 3) mitte.add(new THREE.Vector3(L.v[i], L.v[i + 1], L.v[i + 2]));
  mitte.multiplyScalar(3 / L.v.length);
  let R = 0.5; for (let i = 0; i < L.v.length; i += 3) R = Math.max(R, Math.hypot(L.v[i] - mitte.x, L.v[i + 1] - mitte.y, L.v[i + 2] - mitte.z));
  for (let q = 0; q < L.v.length / 12; q++) {
    const o = q * 12; let tief = 1e9; const m = new THREE.Vector3();
    for (let j = 0; j < 4; j++) { tief = Math.min(tief, L.v[o + j * 3 + 1]); m.add(new THREE.Vector3(L.v[o + j * 3], L.v[o + j * 3 + 1], L.v[o + j * 3 + 2])); }
    if (tief * s < frei) continue;
    m.multiplyScalar(0.25).sub(mitte); const l = m.length() || 1; m.divideScalar(l);
    const hell = (0.6 + 0.5 * klemme(m.y * 0.5 + 0.5, 0, 1)) * (0.65 + 0.4 * klemme(l / R, 0, 1)) * (0.88 + r() * 0.24), b = v.length / 3;
    for (let j = 0; j < 4; j++) { v.push(L.v[o + j * 3] * s, L.v[o + j * 3 + 1] * s, L.v[o + j * 3 + 2] * s); n.push(m.x, m.y, m.z); c.push(hell, hell, hell); u.push(L.uv[q * 8 + j * 2], L.uv[q * 8 + j * 2 + 1]); }
    ix.push(b, b + 1, b + 2, b, b + 2, b + 3);
  }
  const F = THREE.Float32BufferAttribute, blatt = new THREE.BufferGeometry(), ast = new THREE.BufferGeometry();
  blatt.setAttribute('position', new F(v, 3)); blatt.setAttribute('normal', new F(n, 3)); blatt.setAttribute('color', new F(c, 3)); blatt.setAttribute('uv', new F(u, 2)); blatt.setIndex(ix);
  ast.setAttribute('position', new F(B.v.map((x) => x * s), 3)); ast.setAttribute('normal', new F(B.n, 3)); ast.setAttribute('uv', new F(B.uv.map((x, i) => (i & 1 ? x * s / 1.6 : x)), 2)); ast.setIndex(B.i);
  return { ast, blatt };
}

export async function wald(szene, plaetze, hoeheAn, viel) {
  const [kf, ka, kr, ef, ea, er] = await Promise.all([textur('bv_kiefer'), textur('bv_kiefer_a', 1, false), textur('bv_rinde_kiefer'), textur('ez_eiche'), textur('ez_eiche_a', 1, false), textur('ez_rinde')]);
  const laub = (map, alphaMap, color) => {
    const m = mat({ map, alphaMap, color, alphaTest: 0.42, side: THREE.DoubleSide, vertexColors: true, roughness: 1 });
    const p = positionWorld, w = sin(zeit.mul(1.1).add(p.x.mul(0.6)).add(p.z.mul(0.4))).mul(0.05).add(sin(zeit.mul(3.1).add(p.x.mul(3)).add(p.y.mul(2))).mul(0.014));
    m.positionNode = positionLocal.add(vec3(w, 0, w.mul(0.6)).mul(uv().y.mul(0.6).add(0.4))); return m;
  };
  const stoff = { kiefer: [mat({ map: kr }), laub(kf, ka, 0xb9d6b0)], laub: [mat({ map: er }), laub(ef, ea, 0xbcd896)] };
  const sorten = { kiefer: ['pine_small', 6.4, 11, 1.2, 'kiefer'], kiefer2: ['pine_medium', 8.6, 23, 2, 'kiefer'], eiche: ['oak_small', 5.6, 5, 1.4, 'laub'], busch: ['bush_1', 1.5, 3, 0, 'laub'], busch2: ['bush_2', 1.1, 9, 0, 'laub'] };
  let dreiecke = 0;
  for (const [name, [art, h, samen, frei, st]] of Object.entries(sorten)) {
    const orte = plaetze.filter((p, i) => p[0] === name && (viel || !p[4])); if (!orte.length) continue;
    const g = baum(art, h, samen, frei), M = new THREE.Object3D();
    [g.ast, g.blatt].forEach((geo, k) => {
      const I = new THREE.InstancedMesh(geo, stoff[st][k], orte.length); I.castShadow = true; I.receiveShadow = !!k === false; I.frustumCulled = false; I.raycast = () => {};
      orte.forEach(([, x, z, s], i) => { M.position.set(x, hoeheAn(x, z) - 0.12, z); M.rotation.y = i * 2.4 + x; M.scale.setScalar(s); M.updateMatrix(); I.setMatrixAt(i, M.matrix); });
      szene.add(I); dreiecke += geo.index.count / 3 * orte.length;
    });
  }
  return dreiecke;
}
