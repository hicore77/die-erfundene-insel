// Meer mit echter Dünung, Brandung, Auflaufen am Strand, Spiegelung und Schaum. Himmel mit ziehenden Wolken.
import * as THREE from 'three';
import { zeit, zufall, malen, klemme } from './grund.js';
const { Fn, positionWorld, positionLocal, vec2, vec3, float, mix, smoothstep, sin, cos, normalize, cameraPosition, dot, max, min, pow, abs, clamp, texture, reflect, varying, reflector, fract, exp, fog } = THREE.TSL;

function daten(n, f, farbe = false) { const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = f(x / n, y / n), i = (y * n + x) * 4; d[i] = c[0] * 255; d[i + 1] = c[1] * 255; d[i + 2] = (c[2] ?? 0) * 255; d[i + 3] = 255; } const t = new THREE.DataTexture(d, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 12; t.needsUpdate = true; return t; }
// Kachelbare Kräuselwellen mit spitzen Kämmen: R und G Neigung, B Höhe
function kraeusel(n) {
  const r = zufall(11), w = []; for (let i = 0; i < 46; i++) { const k = 2 + Math.pow(r(), 1.7) * 30, a = 0.6 + (r() + r() + r() - 1.5) * 1.5, kx = Math.round(Math.cos(a) * k), ky = Math.round(Math.sin(a) * k); if (kx || ky) w.push([kx, ky, r() * 6.283, 1 / Math.pow(Math.hypot(kx, ky), 1.12)]); }
  const h = new Float32Array(n * n), S = 6.2832 / n; for (const [kx, ky, p, g] of w) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const c = Math.sin((kx * x + ky * y) * S + p) * 0.5 + 0.5; h[y * n + x] += g * (c * c * 0.75 + c * 0.25); }
  let lo = 9, hi = -9, q = 0; for (const v of h) { lo = Math.min(lo, v); hi = Math.max(hi, v); } const an = (x, y) => h[((y + n) % n) * n + (x + n) % n]; for (let i = 0; i < 4000; i++) { const x = (r() * n) | 0, y = (r() * n) | 0; q += (an(x + 1, y) - an(x - 1, y)) ** 2 + (an(x, y + 1) - an(x, y - 1)) ** 2; } const f = 0.15 / Math.sqrt(q / 8000);
  return daten(n, (u, v) => { const x = Math.round(u * n), y = Math.round(v * n); return [klemme(0.5 + (an(x + 1, y) - an(x - 1, y)) * f, 0, 1), klemme(0.5 + (an(x, y + 1) - an(x, y - 1)) * f, 0, 1), (an(x, y) - lo) / (hi - lo)]; });
}
// R: Schaumnetz (Zellränder), G: weiches Rauschen, B: feines Rauschen
function schaumBild() { const r = zufall(19), zellen = (n) => Array.from({ length: n * n }, () => [r(), r()]); const netze = [[9, zellen(9)], [21, zellen(21)]];
  const git = [4, 8, 16, 32, 64].map((n) => [n, Array.from({ length: n * n }, () => r())]); const g2 = (x) => x * x * (3 - 2 * x), rausch = ([n, d], x, y) => { const X = x * n, Y = y * n, i = Math.floor(X), j = Math.floor(Y), u = g2(X - i), v = g2(Y - j), q = (a, b) => d[((b + n) % n) * n + (a + n) % n]; return (q(i, j) * (1 - u) + q(i + 1, j) * u) * (1 - v) + (q(i, j + 1) * (1 - u) + q(i + 1, j + 1) * u) * v; };
  return daten(512, (x, y) => { const wx = x + (rausch(git[2], x, y) - 0.5) * 0.05, wy = y + (rausch(git[2], y, x) - 0.5) * 0.05; let s = 0; netze.forEach(([n, d], q) => { const X = wx * n, Y = wy * n, i = Math.floor(X), j = Math.floor(Y); let a = 9, b = 9; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const z = d[((j + dy + n) % n) * n + (i + dx + n) % n], e = Math.hypot(i + dx + z[0] - X, j + dy + z[1] - Y); if (e < a) { b = a; a = e; } else if (e < b) b = e; } s += Math.max(0, 1 - (b - a) * (q ? 2.6 : 3.2)) * (q ? 0.45 : 0.65); }); return [Math.min(1, s), rausch(git[0], x, y) * 0.5 + rausch(git[1], x, y) * 0.27 + rausch(git[2], x, y) * 0.15 + rausch(git[3], x, y) * 0.08, rausch(git[3], x, y) * 0.5 + rausch(git[4], x, y) * 0.5]; }); }
let schaumT, kraeuselT; const bilder = (niedrig) => { schaumT ??= schaumBild(); kraeuselT ??= kraeusel(niedrig ? 256 : 512); };

const HORIZONT = vec3(0.06, 0.12, 0.23), ZENIT = vec3(0.008, 0.018, 0.06);
// Dunst: dünn in der Nähe, dichter in der Ferne und am Boden, in Richtung Mond heller
export function baueDunst(szene, mond, ab, dichte) {
  const m = vec3(...mond.clone().normalize().toArray()), weg = positionWorld.sub(cameraPosition), l = weg.length(), licht = pow(max(dot(weg.div(l), m), 0), 5), tief = exp(max(positionWorld.y, 0).mul(-0.09));
  szene.fogNode = fog(HORIZONT.mul(0.8).add(vec3(0.2, 0.22, 0.24).mul(licht)), float(1).sub(exp(max(l.sub(ab), 0).mul(-dichte).mul(tief.mul(0.75).add(0.25)))));
}
export function baueHimmel(szene, mond, niedrig) {
  bilder(niedrig); const m = vec3(...mond.clone().normalize().toArray());
  const sterne = malen(niedrig ? 2048 : 4096, niedrig ? 1024 : 2048, (g, b, h) => { g.fillStyle = '#000'; g.fillRect(0, 0, b, h); const r = zufall(77); for (let i = 0; i < 2300; i++) { const y = Math.pow(r(), 1.3) * h * 0.47, s = r(); g.fillStyle = `rgba(${225 + r() * 30 | 0},235,255,${0.12 + s * s * 0.75})`; g.beginPath(); g.arc(r() * b, y, 0.45 + s * s * s * 1.2, 0, 7); g.fill(); } });
  const hm = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, fog: false, depthWrite: false });
  const d = normalize(positionLocal), hoch = max(d.y, 0), nah = max(dot(d, m), 0);
  const uv1 = d.xz.div(hoch.add(0.16)).mul(0.055).add(vec2(zeit.mul(0.00045), zeit.mul(0.0002))), n = texture(schaumT, uv1).g.mul(0.62).add(texture(schaumT, uv1.mul(3.1).add(0.37)).g.mul(0.28)).add(texture(schaumT, uv1.mul(9.7)).g.mul(0.1));
  const dicht = smoothstep(0.5, 0.72, n).mul(smoothstep(0.015, 0.16, hoch)), rand = smoothstep(0.42, 0.56, n).mul(smoothstep(0.72, 0.54, n));
  const luft = mix(HORIZONT, ZENIT, pow(smoothstep(0, 0.75, hoch), 0.55)).add(vec3(0.34, 0.36, 0.38).mul(pow(nah, 40).mul(0.5).add(pow(nah, 7).mul(0.07))));
  const wolke = mix(vec3(0.014, 0.024, 0.055), vec3(0.06, 0.09, 0.16), smoothstep(0.75, 0.5, n)).add(vec3(0.95, 0.9, 0.8).mul(pow(nah, 18)).mul(rand.mul(0.7).add(0.1)));
  hm.colorNode = mix(luft.add(texture(sterne).rgb.mul(smoothstep(0.02, 0.3, hoch)).mul(pow(nah, 6).oneMinus())), wolke, dicht.mul(0.86));
  const h = new THREE.Mesh(new THREE.SphereGeometry(190, 40, 24), hm); h.renderOrder = -3; h.raycast = () => {}; szene.add(h);
  // Umgebungslicht für Spiegelungen auf Metall, nassem Sand und lackiertem Holz
  const um = malen(256, 128, (g) => { const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#141d3a'); v.addColorStop(0.42, '#3e5680'); v.addColorStop(0.5, '#5d7296'); v.addColorStop(0.52, '#3a352e'); v.addColorStop(1, '#1b1813'); g.fillStyle = v; g.fillRect(0, 0, 256, 128); const w = mond.clone().normalize(), x = (Math.atan2(w.z, w.x) / 6.2832 + 0.5) * 256, y = Math.acos(w.y) / Math.PI * 128, q = g.createRadialGradient(x, y, 1, x, y, 26); q.addColorStop(0, '#fff8e2'); q.addColorStop(0.2, 'rgba(220,225,240,.8)'); q.addColorStop(1, 'rgba(150,170,210,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 128); });
  um.mapping = THREE.EquirectangularReflectionMapping; szene.environment = um; szene.environmentIntensity = 0.75;
}

export function baueMond(szene, mond) {
  const mondBild = malen(512, 512, (g) => { const v = g.createRadialGradient(256, 256, 70, 256, 256, 256); v.addColorStop(0, 'rgba(255,240,200,.55)'); v.addColorStop(0.35, 'rgba(210,220,255,.16)'); v.addColorStop(1, 'rgba(180,200,255,0)'); g.fillStyle = v; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff3cf'; g.beginPath(); g.arc(256, 256, 84, 0, 7); g.fill(); g.save(); g.beginPath(); g.arc(256, 256, 84, 0, 7); g.clip(); const r = zufall(21); // Mondmeere, Krater, dunkler Rand
    [[228, 226, 34], [262, 212, 24], [286, 236, 22], [214, 262, 26], [240, 284, 20], [292, 268, 13], [205, 236, 20]].forEach(([x, y, q]) => { for (let i = 0; i < 14; i++) { const X = x + (r() - 0.5) * q, Y = y + (r() - 0.5) * q, Q = q * (0.4 + r() * 0.6), v2 = g.createRadialGradient(X, Y, 1, X, Y, Q); v2.addColorStop(0, 'rgba(120,118,125,.13)'); v2.addColorStop(1, 'rgba(120,118,125,0)'); g.fillStyle = v2; g.fillRect(0, 0, 512, 512); } });
    for (let i = 0; i < 90; i++) { const x = 172 + r() * 168, y = 172 + r() * 168, q = 1 + r() * r() * 6; g.fillStyle = `rgba(150,145,140,${0.1 + r() * 0.2})`; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); g.strokeStyle = 'rgba(255,255,245,.3)'; g.beginPath(); g.arc(x, y, q, 2.4, 5); g.stroke(); } const rd = g.createRadialGradient(256, 256, 50, 256, 256, 85); rd.addColorStop(0, 'rgba(90,90,110,0)'); rd.addColorStop(1, 'rgba(90,95,120,.4)'); g.fillStyle = rd; g.fillRect(0, 0, 512, 512); g.restore(); });
  const mondN = new THREE.Sprite(new THREE.SpriteMaterial({ map: mondBild, fog: false, depthWrite: false })); mondN.position.copy(mond).normalize().multiplyScalar(150); mondN.scale.setScalar(37); mondN.renderOrder = -2; szene.add(mondN);
}

// d = Abstand zum Ufer in Metern (> 0 Land), a = entlang der Küste
const ufer = (p) => p.x.mul(0.55).add(p.y.mul(0.83)).add(3.2), laengs = (p) => p.x.mul(0.83).sub(p.y.mul(0.55));
const grund = (d) => mix(max(d.mul(0.22), -2.4), d.mul(0.075), smoothstep(-0.02, 0.02, d));
// Brandungswelle: Phase läuft auf den Strand zu, kurz vor dem Ufer steiler und langsamer
const phase = Fn(([p]) => { const d = ufer(p), a = laengs(p); return d.mul(0.62).add(d.mul(d).mul(0.0045)).sub(zeit.mul(0.92)).add(sin(a.mul(0.16)).mul(0.7)).add(sin(a.mul(0.43).add(1.3)).mul(0.28)).negate(); });
const kamm = (f) => pow(sin(f).mul(0.5).add(0.5), 3.2);
const staerke = (p) => { const a = laengs(p); return sin(a.mul(0.21).add(zeit.mul(0.13))).mul(0.25).add(0.8); };
const welle = Fn(([p]) => {
  const d = ufer(p), t = zeit, z = (dx, dz, k, w, h, ph) => sin(p.x.mul(dx * k).add(p.y.mul(dz * k)).sub(t.mul(w)).add(ph)).mul(h);
  const tief = smoothstep(-0.5, -9, d), weit = z(0.5, 0.86, 0.42, 1.25, 0.075, 0).add(z(0.86, 0.5, 0.71, 1.7, 0.045, 1.1)).add(z(-0.25, 0.97, 1.05, 2.1, 0.03, 2.4)).add(z(0.97, -0.2, 1.6, 2.7, 0.016, 0.6)).mul(tief.mul(0.8).add(0.2)).mul(smoothstep(-130, -45, d).mul(0.85).add(0.15));
  const brand = kamm(phase(p)).mul(smoothstep(-17, -4.5, d).mul(smoothstep(0.2, -2.2, d)).mul(0.36)).mul(staerke(p));
  const auflauf = sin(phase(p).add(0.9)).mul(0.05).add(0.045).mul(smoothstep(-3.5, -0.4, d)).mul(staerke(p));
  return weit.add(brand).add(auflauf);
});

export function baueMeer(szene, guete, mond, lampen) {
  bilder(); const m = vec3(...mond.clone().normalize().toArray()), mm = new THREE.MeshBasicNodeMaterial({ fog: false, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  // Netz: nah fein, zum Horizont grob, entlang der Küste ausgerichtet
  const nx = guete === 'niedrig' ? 90 : 170, nz = guete === 'niedrig' ? 90 : 190, geo = new THREE.PlaneGeometry(1, 1, nx, nz), P = geo.attributes.position, L = Math.hypot(0.55, 0.83), ux = 0.55 / L, uz = 0.83 / L;
  for (let i = 0; i < P.count; i++) { const a = P.getX(i) * 2, b = 0.5 - P.getY(i), q = (Math.sign(a) * Math.pow(Math.abs(a), 2.3) * 330), D = 3.6 - 24 * b - 330 * Math.pow(b, 5), d0 = D - 3.2 / L; P.setXYZ(i, ux * d0 + uz * q, 0, uz * d0 - ux * q); }
  geo.computeBoundingSphere();
  const w0 = positionLocal.xz, e = float(0.12), h0 = welle(w0), hoehe = varying(h0), neig = varying(vec2(welle(w0.add(vec2(e, 0))).sub(h0), welle(w0.add(vec2(0, e))).sub(h0)).div(e));
  mm.positionNode = positionLocal.add(vec3(0, h0, 0));
  const p = positionWorld, xz = p.xz, t = zeit, d = ufer(xz), weg = p.sub(cameraPosition), fern = weg.length(), blick = weg.div(fern), nah = smoothstep(75, 12, fern);
  const kr = (s, c, si, vx, vy) => { const k = texture(kraeuselT, vec2(xz.x.mul(c).add(xz.y.mul(si)), xz.y.mul(c).sub(xz.x.mul(si))).mul(s).add(vec2(t.mul(vx), t.mul(vy)))).xy.sub(0.5).mul(2); return vec2(k.x.mul(c).sub(k.y.mul(si)), k.y.mul(c).add(k.x.mul(si))); }; // gedrehtes Wellenbild, Neigung zurückgedreht
  const mitte = smoothstep(130, 25, fern); let krs = kr(0.047, 0.8, 0.6, 0.012, -0.021).mul(0.5).add(kr(0.13, 0.96, -0.28, -0.02, -0.036).mul(0.62)).add(kr(0.37, 0.6, 0.8, 0.045, -0.05).mul(mitte.mul(0.55))); if (guete !== 'niedrig') krs = krs.add(kr(1.13, 0.9, 0.436, -0.07, -0.11).mul(nah.mul(0.42)));
  const glatt = texture(schaumT, xz.mul(0.018).add(t.mul(0.002))).g, rauh = glatt.mul(0.5).add(0.16).mul(smoothstep(0.4, -4, d).mul(0.55).add(0.45)).mul(mix(float(0.5), float(1), smoothstep(230, 40, fern))), N = normalize(vec3(neig.x.negate().sub(krs.x.mul(rauh)), 1, neig.y.negate().sub(krs.y.mul(rauh))));
  const cosT = clamp(dot(blick.negate(), N), 0.02, 1), F = float(0.02).add(pow(cosT.oneMinus(), 5).mul(0.9)).mul(mix(float(1), float(0.72), smoothstep(20, 90, fern))), R = reflect(blick, N), ry = max(R.y, 0.02);
  const nm = max(dot(normalize(vec3(R.x, ry, R.z)), m), 0);
  let spiegel = mix(HORIZONT, ZENIT.mul(1.5), pow(smoothstep(0, 0.75, ry), 0.55)).add(vec3(0.34, 0.36, 0.38).mul(pow(nm, 26).mul(0.2)));
  if (guete === 'hoch') { const sp = reflector({ resolutionScale: 0.5 }); sp.target.rotateX(-Math.PI / 2); szene.add(sp.target); sp.uvNode = sp.uvNode.add(N.xz.mul(vec2(0.09, 0.16))); spiegel = mix(spiegel, sp.rgb, 0.85); }
  const glanz = vec3(1, 0.93, 0.78).mul(pow(nm, 1400).mul(24).add(pow(nm, 240).mul(1.5)).add(pow(nm, 45).mul(0.12)));
  let lampe = vec3(0); for (const [x, y, z, s] of lampen) { const v = vec3(x, y, z).sub(p), q = v.length(); lampe = lampe.add(vec3(1, 0.56, 0.2).mul(pow(max(dot(R, v.div(q)), 0), 260).mul(s * 5)).add(vec3(1, 0.5, 0.18).mul(float(s * 0.035).div(q.mul(q).add(1))))); }
  // Farbe des Wassers: am Strand durchsichtig türkis, draußen tiefes Blau
  const tiefe = max(p.y.sub(grund(d)), 0), truebe = smoothstep(0.0, 1.9, tiefe), koerper = mix(vec3(0.022, 0.125, 0.135), vec3(0.004, 0.02, 0.042), truebe).add(vec3(0.012, 0.1, 0.09).mul(smoothstep(0.12, 0.4, hoehe)));
  // Schaum: brechender Kamm, Schleier dahinter, Saum am Ufer
  const f = phase(xz), folge = fract(f.sub(1.5708).div(6.2832)), netz1 = texture(schaumT, xz.mul(0.27).add(krs.mul(0.02))).r, netz2 = texture(schaumT, xz.mul(0.61).add(vec2(t.mul(0.006), 0))).r, fein = texture(schaumT, xz.mul(1.7)).b, muster = max(netz1, netz2.mul(0.85)).mul(0.75).add(fein.mul(0.35));
  const zone = smoothstep(-6.2, -3.2, d), kr0 = kamm(f), st = staerke(xz), brech = smoothstep(0.62, 0.93, kr0.mul(st).add(fein.mul(0.22))).mul(zone).mul(smoothstep(0.9, -0.6, d));
  const schleier = smoothstep(0.75, 0.0, folge).mul(zone).mul(smoothstep(0.35, 0.95, muster.add(folge.oneMinus().mul(0.22)))).mul(0.62), saum = smoothstep(0.075, 0.012, tiefe.add(fein.mul(0.035))).mul(smoothstep(0.0, 0.006, tiefe)).mul(muster.mul(0.6).add(0.45)), gischt = smoothstep(0.17, 0.24, hoehe.add(krs.x.mul(0.05))).mul(smoothstep(-6, -12, d)).mul(muster).mul(0.35);
  const schaum = clamp(brech.add(schleier).add(saum).add(gischt), 0, 1), schaumF = vec3(0.4, 0.47, 0.57).mul(fein.mul(0.4).add(0.72)).add(lampe.mul(0.4));
  const himmel = HORIZONT.add(vec3(0.34, 0.36, 0.38).mul(pow(max(dot(blick, m), 0), 7).mul(0.09))), dunst = smoothstep(50, 330, fern);
  mm.colorNode = mix(mix(koerper.mul(F.oneMinus()).add(spiegel.mul(F)).add(glanz).add(lampe), schaumF, schaum.mul(0.9)), himmel, dunst.mul(0.92));
  mm.opacityNode = clamp(smoothstep(0.0, 1.5, tiefe).mul(0.8).add(0.16).add(F).add(glanz.x).add(lampe.x), 0, 1).mul(smoothstep(0.0, 0.02, tiefe)).max(schaum.mul(0.93)).max(dunst);
  const meer = new THREE.Mesh(geo, mm); meer.raycast = () => {}; meer.renderOrder = 1; meer.frustumCulled = false; szene.add(meer);
}

// ---------- Kurz vor Sonnenaufgang: warmer Himmel für den Kaffeesee ----------
const RAND = vec3(0.86, 0.42, 0.24), MITTE = vec3(0.3, 0.2, 0.36), OBEN = vec3(0.035, 0.07, 0.19);
const morgenluft = (hoch, nah) => mix(mix(RAND, MITTE, smoothstep(0.0, 0.26, hoch)), OBEN, smoothstep(0.16, 0.85, hoch)).add(vec3(1.0, 0.5, 0.2).mul(pow(nah, 9).mul(0.5).add(pow(nah, 90).mul(1.3)))).mul(mix(float(0.72), float(1), nah));
export function baueMorgen(szene, sonne, niedrig, ab = 14, dichte = 0.014) {
  bilder(niedrig); const s = vec3(...sonne.clone().normalize().toArray()), hm = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, fog: false, depthWrite: false }), d = normalize(positionLocal), hoch = max(d.y, 0), nah = max(dot(d, s), 0);
  const u = d.xz.div(hoch.add(0.14)).mul(vec2(0.034, 0.062)).add(vec2(zeit.mul(0.0004), zeit.mul(0.00015))), n = texture(schaumT, u).g.mul(0.6).add(texture(schaumT, u.mul(3.3).add(0.21)).g.mul(0.28)).add(texture(schaumT, u.mul(10.1)).g.mul(0.12)), dicht = smoothstep(0.47, 0.68, n).mul(smoothstep(0.02, 0.14, hoch)), saum = smoothstep(0.42, 0.55, n).mul(smoothstep(0.7, 0.52, n));
  const wolke = mix(vec3(0.17, 0.1, 0.19), vec3(0.62, 0.3, 0.27), smoothstep(0.66, 0.5, n)).add(vec3(1.3, 0.62, 0.3).mul(saum).mul(pow(nah, 2).mul(0.8).add(0.12)));
  const stern = smoothstep(0.985, 1, texture(schaumT, d.xz.div(hoch.add(0.5)).mul(2.3)).b).mul(smoothstep(0.45, 0.9, hoch)).mul(0.5); hm.colorNode = mix(morgenluft(hoch, nah).add(stern), wolke, dicht.mul(0.8));
  const h = new THREE.Mesh(new THREE.SphereGeometry(190, 40, 24), hm); h.renderOrder = -3; h.raycast = () => {}; szene.add(h);
  const weg = positionWorld.sub(cameraPosition), l = weg.length(), licht = max(dot(weg.div(l), s), 0), tief = exp(max(positionWorld.y, 0).mul(-0.11));
  szene.fogNode = fog(mix(vec3(0.3, 0.21, 0.29), vec3(0.95, 0.5, 0.29), pow(licht, 3)), float(1).sub(exp(max(l.sub(ab), 0).mul(-dichte).mul(tief.mul(0.8).add(0.2)))));
  const um = malen(256, 128, (g) => { const v = g.createLinearGradient(0, 0, 0, 128); v.addColorStop(0, '#3c4a7a'); v.addColorStop(0.3, '#7d6a90'); v.addColorStop(0.46, '#d99a78'); v.addColorStop(0.5, '#eeb184'); v.addColorStop(0.52, '#4a3527'); v.addColorStop(1, '#241810'); g.fillStyle = v; g.fillRect(0, 0, 256, 128); const w = sonne.clone().normalize(), x = (Math.atan2(w.z, w.x) / 6.2832 + 0.5) * 256, y = Math.acos(w.y) / Math.PI * 128, q = g.createRadialGradient(x, y, 1, x, y, 40); q.addColorStop(0, '#fff4d8'); q.addColorStop(0.2, 'rgba(255,205,140,.85)'); q.addColorStop(1, 'rgba(255,160,90,0)'); g.fillStyle = q; g.fillRect(0, 0, 256, 128); });
  um.mapping = THREE.EquirectangularReflectionMapping; szene.environment = um; szene.environmentIntensity = 0.8;
}

// Runder, stiller See in einer Tasse von Landschaft. farbe: Körper, saum: am Rand durchscheinend, creme: Farbe und Menge des Schaums
export function baueRundsee(szene, guete, sonne, [cx, cz], R, y, farbe, saum, creme, menge) {
  bilder(guete === 'niedrig'); const s = vec3(...sonne.clone().normalize().toArray()), m = new THREE.MeshBasicNodeMaterial(), p = positionWorld, q = p.xz.sub(vec2(cx, cz)), r = q.length(), t = zeit, weg = p.sub(cameraPosition), fern = weg.length(), blick = weg.div(fern), rand = smoothstep(R * 0.55, R + 0.1, r);
  const kr = (k, vx, vy) => texture(kraeuselT, p.xz.mul(k).add(vec2(t.mul(vx), t.mul(vy)))).xy.sub(0.5), w = kr(0.09, 0.006, -0.009).add(kr(0.23, -0.011, -0.008).mul(0.7)).add(kr(0.6, 0.012, 0.017).mul(smoothstep(30, 6, fern).mul(0.4))).mul(0.16), N = normalize(vec3(w.x.negate(), 1, w.y.negate())), S = reflect(blick, N), sy = max(S.y, 0.02), nm = max(dot(normalize(vec3(S.x, sy, S.z)), s), 0), F = float(0.02).add(pow(clamp(dot(blick.negate(), N), 0, 1).oneMinus(), 5).mul(0.55));
  let spiegel = morgenluft(sy, nm); if (guete === 'hoch') { const sp = reflector({ resolutionScale: 0.5 }); sp.target.rotateX(-Math.PI / 2); sp.target.position.y = y; szene.add(sp.target); sp.uvNode = sp.uvNode.add(N.xz.mul(vec2(0.12, 0.2))); spiegel = mix(spiegel, sp.rgb, 0.8); } spiegel = spiegel.mul(vec3(0.92, 0.72, 0.58));
  // Schaumspirale: Das Muster dreht sich innen schneller als außen, wie nach dem Umrühren
  const a = r.mul(-0.42).add(t.mul(0.018)), c = cos(a), z = sin(a), v = vec2(q.x.mul(c).sub(q.y.mul(z)), q.x.mul(z).add(q.y.mul(c))), n1 = texture(schaumT, v.mul(vec2(0.045, 0.06))).g, n2 = texture(schaumT, v.mul(0.16)).g, fein = texture(schaumT, v.mul(0.5)).r, blasen = texture(schaumT, p.xz.mul(1.3)).b;
  const arm = sin(THREE.TSL.atan(v.y, v.x).mul(2).add(r.mul(0.9)).add(n1.mul(9))).mul(0.5).add(0.5), spirale = smoothstep(0.68, 1.02, arm.mul(0.55).add(n2.mul(0.7))).mul(smoothstep(0.5, 2.5, r)), kranz = smoothstep(R - 0.42, R - 0.08, r.add(n2.sub(0.5).mul(0.9))), crema = clamp(spirale.mul(0.8).add(kranz.mul(0.85)), 0, 1).mul(menge).mul(fein.mul(0.35).add(0.72)).mul(blasen.mul(0.4).add(0.75));
  const glanz = vec3(1, 0.72, 0.42).mul(pow(nm, 900).mul(9).add(pow(nm, 120).mul(0.7))), koerper = mix(farbe, saum, rand.mul(rand).mul(0.85)).add(creme.mul(n1.mul(0.035)));
  m.colorNode = mix(koerper.mul(F.oneMinus()).add(spiegel.mul(F)).add(glanz), creme.mul(blasen.mul(0.3).add(0.72)), crema); const o = new THREE.Mesh(new THREE.CircleGeometry(R + 0.55, 72).rotateX(-Math.PI / 2), m); o.position.set(cx, y, cz); o.raycast = () => {}; szene.add(o); return o;
}

// Meer in der Ferne bei Sonnenaufgang, von einem Hügel aus gesehen. Eine einzige Fläche, für jede Grafikstufe billig genug
export function baueMorgenmeer(szene, guete, sonne, y, [cx, cz] = [0, 0], R = 185) {
  bilder(guete === 'niedrig'); const s = vec3(...sonne.clone().normalize().toArray()), m = new THREE.MeshBasicNodeMaterial(), p = positionWorld, t = zeit, weg = p.sub(cameraPosition), fern = weg.length(), blick = weg.div(fern);
  const kr = (k, vx, vy) => texture(kraeuselT, p.xz.mul(k).add(vec2(t.mul(vx), t.mul(vy)))).xy.sub(0.5), nah = smoothstep(120, 25, fern), w = kr(0.021, 0.0022, 0.003).add(kr(0.055, -0.004, 0.006).mul(0.8)).add(kr(0.17, 0.01, 0.013).mul(nah.mul(0.7))).mul(0.34), N = normalize(vec3(w.x.negate(), 1, w.y.negate())), S = reflect(blick, N), sy = max(S.y, 0.02), nm = max(dot(normalize(vec3(S.x, sy, S.z)), s), 0), F = float(0.03).add(pow(clamp(dot(blick.negate(), N), 0, 1).oneMinus(), 5).mul(0.75));
  const kamm = texture(kraeuselT, p.xz.mul(0.055).add(vec2(t.mul(-0.004), t.mul(0.006)))).z, n = texture(schaumT, p.xz.mul(0.03)).g, gischt = smoothstep(0.66, 0.84, kamm.add(n.sub(0.5).mul(0.5))).mul(0.3);
  const glanz = vec3(1, 0.7, 0.4).mul(pow(nm, 420).mul(5).add(pow(nm, 60).mul(0.55))), koerper = mix(vec3(0.035, 0.12, 0.17), vec3(0.1, 0.26, 0.29), n);
  m.colorNode = koerper.mul(F.oneMinus()).add(morgenluft(sy, nm).mul(F)).add(glanz).add(vec3(0.9, 0.66, 0.55).mul(gischt)); const o = new THREE.Mesh(new THREE.CircleGeometry(R, 64).rotateX(-Math.PI / 2), m); o.position.set(cx, y, cz); o.raycast = () => {}; szene.add(o); return o;
}
