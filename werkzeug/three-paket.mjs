// Baut vendor/three-paket.js: Three.js mit WebGPU, TSL und GLB-Lader in einer Datei. Aufruf: node werkzeug/three-paket.mjs
import { build } from 'esbuild';
await build({
  stdin: { contents: `export * from 'three/webgpu'; export * as TSL from 'three/tsl'; export { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'; export { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'; export { clone as klone } from 'three/addons/utils/SkeletonUtils.js'; export { ao } from 'three/addons/tsl/display/GTAONode.js'; export { bloom } from 'three/addons/tsl/display/BloomNode.js'; export { godrays } from 'three/addons/tsl/display/GodraysNode.js'; export { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';`, resolveDir: process.cwd() },
  bundle: true, format: 'esm', minify: true, outfile: 'vendor/three-paket.js', legalComments: 'inline',
  plugins: [{ name: 'three', setup(b) { b.onResolve({ filter: /^three$/ }, () => b.resolve('three/webgpu', { resolveDir: process.cwd(), kind: 'import-statement' })); } }]
});
