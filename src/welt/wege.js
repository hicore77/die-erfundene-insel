// Wegsuche: führt um Hindernisse herum, statt an ihnen entlangzurutschen.
import { Vector3 } from 'three';

// hindernisse: Kreise [x, z, Radius] für alles, was sich bewegt oder erst später auftaucht. belegt(x, z): was fest dasteht. erlaubt(x, z): begehbarer Boden. Beides kostet nur sehr viel Umweg und sperrt nie ganz,
// deshalb gibt es von überall nach überall einen Weg, auch wenn Bastian einmal im Hindernis steht.
const RASTER = 0.25, KREIS = 60, BODEN = 12, SEITEN = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, Math.SQRT2], [1, -1, Math.SQRT2], [-1, 1, Math.SQRT2], [-1, -1, Math.SQRT2]];

export function findeWeg([ax, az], [bx, bz], hindernisse, erlaubt, belegt = () => false) {
  // Steht das Ziel oder Bastian selbst dicht an einem Ding, zählt dessen Kreis nur bis dorthin
  const kreise = hindernisse.map(([x, z, r]) => [x, z, Math.min(r, Math.hypot(ax - x, az - z) - 0.02, Math.hypot(bx - x, bz - z) - 0.02)]).filter((k) => k[2] > 0.1);
  const last = (x, z) => { for (const [hx, hz, r] of kreise) if ((x - hx) ** 2 + (z - hz) ** 2 < r * r) return KREIS; if (belegt(x, z) && (x - bx) ** 2 + (z - bz) ** 2 > 0.16 && (x - ax) ** 2 + (z - az) ** 2 > 0.16) return KREIS; return erlaubt(x, z) ? 0 : BODEN; };
  const frei = (x0, z0, x1, z1) => { const n = Math.ceil(Math.hypot(x1 - x0, z1 - z0) / 0.1); for (let i = 1; i < n; i++) if (last(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)) return false; return true; };
  if (frei(ax, az, bx, bz)) return [[bx, bz]];

  // A* auf einem Raster, dessen Punkte vom Ziel aus gezählt werden
  const rand = 9, x0 = Math.floor((Math.min(ax, bx) - rand - bx) / RASTER), z0 = Math.floor((Math.min(az, bz) - rand - bz) / RASTER), nx = Math.ceil((Math.abs(ax - bx) + 2 * rand) / RASTER) + 2, nz = Math.ceil((Math.abs(az - bz) + 2 * rand) / RASTER) + 2;
  const X = (i) => bx + (x0 + i % nx) * RASTER, Z = (i) => bz + (z0 + Math.floor(i / nx)) * RASTER, nr = (x, z) => Math.round((x - bx) / RASTER) - x0 + (Math.round((z - bz) / RASTER) - z0) * nx;
  const start = nr(ax, az), ziel = nr(bx, bz), weit = new Float32Array(nx * nz).fill(Infinity), her = new Int32Array(nx * nz).fill(-1), schwer = new Float32Array(nx * nz).fill(-1), fertig = new Uint8Array(nx * nz), rest = (i) => Math.hypot(X(i) - bx, Z(i) - bz) / RASTER;
  const halde = [], hoch = (k) => { while (k) { const e = (k - 1) >> 1; if (halde[e][0] <= halde[k][0]) break; [halde[e], halde[k]] = [halde[k], halde[e]]; k = e; } }, tief = () => { let k = 0; for (;;) { let m = k; for (const c of [2 * k + 1, 2 * k + 2]) if (c < halde.length && halde[c][0] < halde[m][0]) m = c; if (m === k) return; [halde[m], halde[k]] = [halde[k], halde[m]]; k = m; } };
  weit[start] = 0; halde.push([rest(start), start]);
  while (halde.length) {
    const i = halde[0][1], e = halde.pop(); if (halde.length) { halde[0] = e; tief(); } if (fertig[i]) continue; fertig[i] = 1; if (i === ziel) break;
    for (const [dx, dz, l] of SEITEN) { const cx = i % nx + dx, j = i + dx + dz * nx; if (cx < 0 || cx >= nx || j < 0 || j >= nx * nz || fertig[j]) continue; if (schwer[j] < 0) schwer[j] = last(X(j), Z(j)); const w = weit[i] + l * (1 + schwer[j]); if (w < weit[j]) { weit[j] = w; her[j] = i; halde.push([w + rest(j), j]); hoch(halde.length - 1); } }
  }
  const roh = []; for (let i = ziel; i !== -1 && i !== start; i = her[i]) roh.push([X(i), Z(i)]); roh.reverse(); roh[roh.length ? roh.length - 1 : 0] = [bx, bz];
  // Ecken abkürzen, wo die gerade Linie frei ist
  const weg = []; let von = [ax, az]; for (let k = 0; k < roh.length;) { let m = roh.length - 1; while (m > k && !frei(...von, ...roh[m])) m--; weg.push(roh[m]); von = roh[m]; k = m + 1; } return weg;
}

// Liest aus den Netzen einer fertig gebauten Szene ab, wo zwischen Knöchel und Kopf etwas im Weg steht.
// Neue Dinge eines Ortes werden damit von selbst umgangen, niemand muss sie eintragen. ohne: Gruppen, die sich bewegen.
export function belegung(szene, hoehe, ohne, [x0, z0, x1, z1] = [-12, -8, 12, 28]) {
  const M = 0.125, nx = Math.ceil((x1 - x0) / M), nz = Math.ceil((z1 - z0) / M), roh = new Uint8Array(nx * nz), dick = new Uint8Array(nx * nz), weg = new Set(ohne), [a, b, c] = [new Vector3(), new Vector3(), new Vector3()];
  const besuche = (o) => {
    if (!o.visible || weg.has(o) || o.isInstancedMesh || o.isSkinnedMesh || o.isSprite) return; for (const k of o.children) besuche(k); if (!o.isMesh) return;
    const p = o.geometry.attributes.position, ix = o.geometry.index, n = p.count, w = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { a.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); w[i * 3] = a.x; w[i * 3 + 1] = a.y; w[i * 3 + 2] = a.z; }
    for (let t = 0, m = (ix ? ix.count : n); t < m; t += 3) {
      const i = (ix ? ix.getX(t) : t) * 3, j = (ix ? ix.getX(t + 1) : t + 1) * 3, k = (ix ? ix.getX(t + 2) : t + 2) * 3;
      if (Math.min(w[i], w[j], w[k]) > x1 || Math.max(w[i], w[j], w[k]) < x0 || Math.min(w[i + 2], w[j + 2], w[k + 2]) > z1 || Math.max(w[i + 2], w[j + 2], w[k + 2]) < z0) continue;
      const boden = hoehe(w[i], w[i + 2]); if (Math.min(w[i + 1], w[j + 1], w[k + 1]) > boden + 2.4 || Math.max(w[i + 1], w[j + 1], w[k + 1]) < boden) continue;
      a.set(w[i], w[i + 1], w[i + 2]); b.set(w[j], w[j + 1], w[j + 2]); c.set(w[k], w[k + 1], w[k + 2]); const l = Math.max(a.distanceTo(b), b.distanceTo(c), a.distanceTo(c)); if (l > 14) continue; // Himmel, Meer, Boden
      const s = Math.max(1, Math.ceil(l / 0.11)); for (let u = 0; u <= s; u++) for (let v = 0; v <= s - u; v++) { const q = (s - u - v) / s, x = a.x * q + (b.x * u + c.x * v) / s, y = a.y * q + (b.y * u + c.y * v) / s, z = a.z * q + (b.z * u + c.z * v) / s, gx = Math.floor((x - x0) / M), gz = Math.floor((z - z0) / M); if (gx < 0 || gz < 0 || gx >= nx || gz >= nz || roh[gx + gz * nx]) continue; const h = y - hoehe(x, z); if (h > 0.18 && h < 1.7) roh[gx + gz * nx] = 1; }
    }
  };
  szene.updateMatrixWorld(true); besuche(szene);
  for (let z = 2; z < nz - 2; z++) for (let x = 2; x < nx - 2; x++) if (roh[x + z * nx]) for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) if (i * i + j * j <= 5) dick[x + i + (z + j) * nx] = 1; // so breit ist Bastian
  return (x, z) => { const gx = Math.floor((x - x0) / M), gz = Math.floor((z - z0) / M); return gx >= 0 && gz >= 0 && gx < nx && gz < nz && dick[gx + gz * nx] === 1; };
}
