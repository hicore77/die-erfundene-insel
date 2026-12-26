// Bastian, Enno und Kuno: eigene 3D-Figuren mit Skelett. Die Bewegungen (gehen, stehen, reden) stecken in den Modelldateien und werden weich gemischt.
import * as THREE from 'three';
import { netz, rohr, mat, malen, modellMitBewegung, schatten, klemme } from './grund.js';
const { positionLocal, attribute, uniform, vec3 } = THREE.TSL;

export const GEHTEMPO = 0.86; // so schnell (m/s) schieben die Füße in der Gehbewegung nach hinten, gemessen an Bastian

class Figur {
  constructor(gltf, { groesse = 1, start = 0 }) {
    this.obj = new THREE.Group(); const leib = gltf.scene; leib.scale.multiplyScalar(groesse); this.obj.add(leib);
    this.geht = 0; this.redet = 0; this.t = start * 7; this.leib = leib; this.tempo = 1.6; // Schrittempo in m/s, der Gehschritt passt sich an
    this.offen = uniform(0);
    leib.traverse((o) => {
      if (o.isBone) { if (o.name === 'Head') this.kopf = o; return; } if (!o.isMesh) return;
      const a = o.material, m = new THREE.MeshStandardNodeMaterial({ map: a.map, normalMap: a.normalMap, roughness: 0.78, metalness: 0 }); if (a.map) a.map.anisotropy = 8;
      const eins = 1 / (o.getWorldScale(new THREE.Vector3()).x || 1); // Kiefergewicht steckt im Rot-Kanal der Punktfarben
      m.positionNode = positionLocal.add(vec3(0, -eins, -0.2 * eins).mul(attribute('color', 'vec4').x.mul(this.offen))); o.material = m; o.frustumCulled = false; o.raycast = () => {};
    });
    schatten(this.obj); this.mischer = new THREE.AnimationMixer(leib); this.spur = {};
    for (const c of gltf.animations) { const s = this.mischer.clipAction(c); s.play(); s.setEffectiveWeight(0); s.time = c.duration * (start % 1); this.spur[c.name] = s; }
    this.redeart = 0; this.bewege(0);
  }
  bewege(dt) {
    this.t += dt; const S = this.spur, g = S.geh ? klemme(this.geht, 0, 1) : 0, r = klemme(this.redet, 0, 1) * (1 - g);
    if (this.redet < 0.02) this.redeart = Math.floor(this.t / 3) % 2; // nächstes Mal die andere Geste
    if (S.geh) { S.geh.setEffectiveWeight(g); S.geh.setEffectiveTimeScale(this.tempo / GEHTEMPO); this.leib.position.y = -0.028 * g; } S.steh?.setEffectiveWeight((1 - g) * (1 - r));
    const reden = [S.rede1, S.rede2].filter(Boolean); reden.forEach((s, i) => s.setEffectiveWeight(i === this.redeart % reden.length ? r : 0));
    if (this.halt) this.kopf.quaternion.copy(this.halt); // eigene Kopfbewegung vom letzten Bild zurücknehmen
    this.mischer.update(dt);
    if (this.kopf) { this.halt = (this.halt || new THREE.Quaternion()).copy(this.kopf.quaternion); this.kopf.rotation.x += r * (Math.sin(this.t * 6.1) * 0.035 + Math.sin(this.t * 2.3) * 0.03); this.kopf.rotation.y += Math.sin(this.t * 0.43) * 0.07 * (1 - g) + r * Math.sin(this.t * 1.9) * 0.05; }
    this.offen.value = r * Math.max(0, Math.sin(this.t * 15.7) * 0.55 + Math.sin(this.t * 9.1 + 1) * 0.45 + 0.15) * 0.011;
  }
}

export async function bastian() { return new Figur(await modellMitBewegung('bastian'), { groesse: 1.04, start: 0.2 }); }
export async function enno() {
  const f = new Figur(await modellMitBewegung('enno'), { groesse: 1.08, start: 0.55 });
  // Messlatte, schwarz-weiß geteilt, steckt neben ihm im Sand
  const holz = (c) => mat({ color: c, roughness: 0.75 }), hell = holz(0xd9d2c0), dunkel = holz(0x1c1b1e), latte = new THREE.Group();
  for (let i = 0; i < 10; i++) latte.add(netz(rohr(0.024, 0.024, 0.22, 10), i % 2 ? dunkel : hell, 0, 0.05 + i * 0.22, 0)); latte.position.set(0.62, 0, 0.12); latte.rotation.z = -0.05; f.obj.add(schatten(latte)); return f;
}
export async function kuno() { return new Figur(await modellMitBewegung('kuno'), { groesse: 1, start: 0.8 }); }

// Weicher Bodenschatten für die niedrige Grafikstufe
export function fussschatten(f) { const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: malen(64, 64, (g) => { const v = g.createRadialGradient(32, 32, 2, 32, 32, 32); v.addColorStop(0, 'rgba(8,8,16,.6)'); v.addColorStop(1, 'rgba(8,8,16,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 64); }) })); m.position.y = 0.04; m.raycast = () => {}; f.obj.add(m); }
