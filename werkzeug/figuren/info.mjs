import { NodeIO } from '@gltf-transform/core'; import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const d = await new NodeIO().registerExtensions(ALL_EXTENSIONS).read(process.argv[2]), r = d.getRoot();
console.log(r.listAnimations().map(a => [a.getName(), a.listChannels().length, Math.max(...a.listSamplers().map(s => s.getInput().getMax([])[0])), a.listSamplers()[0].getInput().getCount()]));
console.log(r.listTextures().map(t => [t.getSize(), t.getMimeType(), t.getImage().length])); r.listMeshes().forEach(m => m.listPrimitives().forEach(p => console.log(p.getIndices().getCount() / 3, p.listSemantics(), p.getAttribute('POSITION').getMin([]), p.getAttribute('POSITION').getMax([]))));
const w = (n, t) => { console.log(' '.repeat(t) + n.getName(), n.getTranslation().map(x => +x.toFixed(2)), n.getRotation().map(x => +x.toFixed(2)), n.getScale().map(x => +x.toFixed(3))); n.listChildren().forEach(c => w(c, t + 1)); }; r.listScenes()[0].listChildren().forEach(n => w(n, 0));
