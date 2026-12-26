// Baut die Fassung für den privaten Vorschau-Link: 3D-Modelle stecken dort in modelle.js, weil .glb-Dateien nicht überall ausgeliefert werden.
// Aufruf: node werkzeug/vorschau.mjs <zielordner>
import fs from 'node:fs';
const ziel = process.argv[2]; if (!ziel) throw new Error('Zielordner fehlt'); fs.mkdirSync(ziel, { recursive: true });
for (const d of ['stil.css', 'src', 'vendor', 'material']) fs.cpSync(d, `${ziel}/${d}`, { recursive: true, filter: (p) => !p.endsWith('.glb') });
const m = Object.fromEntries(fs.readdirSync('material/modelle').map((f) => ['material/modelle/' + f, 'data:model/gltf-binary;base64,' + fs.readFileSync('material/modelle/' + f).toString('base64')]));
fs.writeFileSync(`${ziel}/modelle.js`, 'window.__dateien = ' + JSON.stringify(m) + ';\n');
fs.writeFileSync(`${ziel}/index.html`, fs.readFileSync('index.html', 'utf8').replace('<script type="module"', '<script src="modelle.js"></script>\n<script type="module"'));
