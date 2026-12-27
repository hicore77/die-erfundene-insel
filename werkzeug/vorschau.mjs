// Baut die Fassung für den privaten Vorschau-Link: 3D-Modelle stecken dort in modelle.js, weil .glb-Dateien nicht überall ausgeliefert werden.
// Aufruf: node werkzeug/vorschau.mjs <zielordner>
import fs from 'node:fs';
const ziel = process.argv[2]; if (!ziel) throw new Error('Zielordner fehlt'); fs.mkdirSync(ziel, { recursive: true });
for (const d of ['stil.css', 'src', 'vendor', 'material']) fs.cpSync(d, `${ziel}/${d}`, { recursive: true, filter: (p) => !p.endsWith('.glb') && !p.includes('stimmen/') });
const m = Object.fromEntries(fs.readdirSync('material/modelle').map((f) => ['material/modelle/' + f, 'data:model/gltf-binary;base64,' + fs.readFileSync('material/modelle/' + f).toString('base64')]));
const paket = (o) => 'window.__dateien = Object.assign(window.__dateien || {}, ' + JSON.stringify(o) + ');\n';
fs.writeFileSync(`${ziel}/modelle.js`, paket(m));
// Die Stimmen kommen in Paketen zu höchstens 15 MB, die im Hintergrund laden; eine einzelne Datei darf im Link nur 32 MB haben
const pakete = [{}]; let voll = 0; for (const f of fs.readdirSync('material/stimmen')) { const t = 'data:audio/mpeg;base64,' + fs.readFileSync('material/stimmen/' + f).toString('base64'); if (voll + t.length > 15e6) { pakete.push({}); voll = 0; } pakete.at(-1)['material/stimmen/' + f] = t; voll += t.length; }
pakete.forEach((o, i) => fs.writeFileSync(`${ziel}/stimmen${i || ''}.js`, paket(o) + 'window.__stimmenDa();\n'));
fs.writeFileSync(`${ziel}/index.html`, fs.readFileSync('index.html', 'utf8').replace('<script type="module"', `<script>window.__stimmen = new Promise((ok) => { let fehlen = ${pakete.length}; window.__stimmenDa = () => { if (!--fehlen) ok(); }; });</script>\n${pakete.map((_, i) => `<script async src="stimmen${i || ''}.js"></script>`).join('\n')}\n<script src="modelle.js"></script>\n<script type="module"`));
