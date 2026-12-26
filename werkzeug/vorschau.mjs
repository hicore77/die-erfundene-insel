// Baut die Fassung für den privaten Vorschau-Link: 3D-Modelle stecken dort in modelle.js, weil .glb-Dateien nicht überall ausgeliefert werden.
// Aufruf: node werkzeug/vorschau.mjs <zielordner>
import fs from 'node:fs';
const ziel = process.argv[2]; if (!ziel) throw new Error('Zielordner fehlt'); fs.mkdirSync(ziel, { recursive: true });
for (const d of ['stil.css', 'src', 'vendor', 'material']) fs.cpSync(d, `${ziel}/${d}`, { recursive: true, filter: (p) => !p.endsWith('.glb') && !p.includes('stimmen/') });
const m = Object.fromEntries(fs.readdirSync('material/modelle').map((f) => ['material/modelle/' + f, 'data:model/gltf-binary;base64,' + fs.readFileSync('material/modelle/' + f).toString('base64')]));
const paket = (o) => 'window.__dateien = Object.assign(window.__dateien || {}, ' + JSON.stringify(o) + ');\n';
fs.writeFileSync(`${ziel}/modelle.js`, paket(m));
// Die Stimmen kommen als ein Paket, das im Hintergrund lädt
const st = Object.fromEntries(fs.readdirSync('material/stimmen').map((f) => ['material/stimmen/' + f, 'data:audio/mpeg;base64,' + fs.readFileSync('material/stimmen/' + f).toString('base64')]));
fs.writeFileSync(`${ziel}/stimmen.js`, paket(st) + 'window.__stimmenDa();\n');
fs.writeFileSync(`${ziel}/index.html`, fs.readFileSync('index.html', 'utf8').replace('<script type="module"', '<script>window.__stimmen = new Promise((ok) => { window.__stimmenDa = ok; });</script>\n<script async src="stimmen.js"></script>\n<script src="modelle.js"></script>\n<script type="module"'));
