// Vom gerechneten Bild zum fertigen: Schatten in Ecken und Ritzen, Lichtstrahlen im Dunst, Leuchten heller Stellen, Farbabstimmung.
// Stufen: 0 = nur die Szene, 1 = Leuchten und Farben, 2 = alles.
import * as THREE from 'three';
const { pass, vec2, vec3, vec4, float, uv, uniform, mix, smoothstep, dot, max, abs, exp, perspectiveDepthToViewZ, renderOutput, screenCoordinate, fract, sin, ao, bloom, godrays } = { ...THREE.TSL, ao: THREE.ao, bloom: THREE.bloom, godrays: THREE.godrays };

const LUMA = vec3(0.2126, 0.7152, 0.0722);

export class Bild {
  constructor(R, kam) { this.R = R; this.kam = kam; this.stufe = 0; }
  // szene.userData.mondlicht ist das Licht, das Schatten wirft; ohne Schatten gibt es keine Strahlen
  baue(szene, stufe) {
    this.weg(); this.szene = szene; this.stufe = stufe; if (!stufe) return;
    const { R, kam } = this, licht = szene.userData.mondlicht, s = this.szenenbild = pass(szene, kam, { samples: 4 }), bild = s.getTextureNode(), tiefe = s.getTextureNode('depth');
    const fern = uniform(kam.far), nah = uniform(kam.near), z = (u) => perspectiveDepthToViewZ(tiefe.sample(u).r, nah, fern); this.teile = [];
    let c = bild.rgb;
    if (stufe > 1) {
      // Verdeckung in halber Auflösung, beim Zusammensetzen über Nachbarn gleicher Tiefe geglättet
      const a = ao(tiefe, null, kam); a.resolutionScale = 0.5; a.samples.value = 8; a.radius.value = 0.55; a.thickness.value = 0.7; a.distanceExponent.value = 1.4; a.scale.value = 1.15; const at = a.getTextureNode(), px = this.px = uniform(new THREE.Vector2(1, 1)), z0 = z(uv()).toVar();
      let summe = float(0), gewicht = float(0); for (const [x, y] of [[0, 0], [1.9, 0.7], [-0.7, 1.9], [-1.9, -0.7], [0.7, -1.9], [3.3, 2.6], [-2.6, 3.3], [-3.3, -2.6], [2.6, -3.3]]) { const u = uv().add(px.mul(vec2(x, y))), g = exp(abs(z(u).sub(z0)).div(max(z0.negate().mul(0.03), 0.02)).negate()).add(0.0001); summe = summe.add(at.sample(u).r.mul(g)); gewicht = gewicht.add(g); }
      const frei = mix(summe.div(gewicht), float(1), smoothstep(-28, -60, z0)), hell = dot(c, LUMA); // Helles bleibt hell: verdeckt wird vor allem das Streulicht
      c = c.mul(mix(vec3(frei.mul(0.94), frei, frei.mul(1.03)).min(1), vec3(1), smoothstep(0.35, 1.3, hell).mul(0.75))); this.teile.push(a);
      if (licht?.castShadow) { const g = godrays(tiefe, kam, licht); g.resolutionScale = 0.4; g.raymarchSteps.value = 22; g.density.value = 0.55; g.maxDensity.value = 0.32; g.distanceAttenuation.value = 1.6; const gt = g.getTextureNode(); let q = float(0); for (const [x, y] of [[1.5, 1.5], [-1.5, 1.5], [1.5, -1.5], [-1.5, -1.5], [4, 0], [-4, 0], [0, 4], [0, -4]]) q = q.add(gt.sample(uv().add(px.mul(vec2(x, y)))).r); c = mix(c, vec3(...(szene.userData.strahlen ?? [0.3, 0.42, 0.62])), q.div(8).mul(szene.userData.dunst ?? 0.24)); this.teile.push(g); }
    }
    const b = bloom(vec4(bild.rgb.min(1.25), 1), 0.15, 0.4, 0.85); b.smoothWidth.value = 0.35; c = c.add(b.rgb); this.teile.push(b);
    // Farbabstimmung vor der Tonwertkurve: Schatten kühl, Lichter warm, etwas mehr Kontrast
    const l = dot(c, LUMA), ton = mix(vec3(0.93, 1.0, 1.1), vec3(1.05, 1.0, 0.93), smoothstep(0.03, 0.55, l)); c = max(mix(vec3(l), c, 1.09).mul(ton), 0);
    const r = uv().sub(0.5), rand = smoothstep(0.32, 0.92, r.length()); c = c.mul(rand.mul(0.42).oneMinus());
    const korn = fract(sin(dot(screenCoordinate.xy, vec2(12.9898, 78.233))).mul(43758.5453)).sub(0.5);
    const P = this.kette = new THREE.RenderPipeline(R); P.outputColorTransform = false; P.outputNode = renderOutput(vec4(c, 1)).add(vec4(vec3(korn.mul(0.012)), 0)); this.masse();
  }
  masse() { if (this.px) { const v = this.R.getDrawingBufferSize(new THREE.Vector2()); this.px.value.set(1 / v.x, 1 / v.y); } }
  async uebersetze() { await (this.szenenbild ? this.szenenbild.compileAsync(this.R) : this.R.compileAsync(this.szene, this.kam)); }
  male() { if (this.kette) this.kette.render(); else this.R.render(this.szene, this.kam); }
  weg() { for (const t of this.teile || []) t.dispose?.(); this.szenenbild?.dispose(); this.kette?.dispose(); this.teile = []; this.szenenbild = this.kette = this.px = null; }
  // Misst, wie lange die Grafikkarte für ein Bild braucht (nur WebGPU, sonst null)
  async messe(n = 4) { const q = this.R.backend.device?.queue; if (!q) return null; this.male(); await q.onSubmittedWorkDone(); const t = performance.now(); for (let i = 0; i < n; i++) this.male(); await q.onSubmittedWorkDone(); return (performance.now() - t) / n; }
}
