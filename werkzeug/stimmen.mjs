// Nimmt fehlende Sätze mit Fish Audio auf (KOSTENPFLICHTIG, etwa 15 $ je Million Zeichen) und legt sie in material/stimmen ab.
// Aufruf: node werkzeug/stimmen.mjs [--los] [--roh ordner] [--neu schlüssel,schlüssel] [--nur schlüssel,schlüssel]   Ohne --los wird nur gezählt.
// Der Schlüssel kommt aus FISH_AUDIO_KEY und gehört nie in dieses Repository. Braucht ffmpeg.
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
import * as kapitel from '../src/daten/kapitel1.js'; import { kapitelSaetze } from '../src/daten/sprechtext.js'; import { NEIN } from '../src/logik.js'; import { stimmen, regie } from './regie.mjs';
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? '' : process.argv[i + 1]; }, roh = arg('--roh') || fs.mkdtempSync(path.join(os.tmpdir(), 'stimmen-')), neu = arg('--neu').split(','), nur = arg('--nur').split(',').filter(Boolean);
const ziel = 'material/stimmen', saetze = kapitelSaetze(kapitel, NEIN); fs.mkdirSync(ziel, { recursive: true }); fs.mkdirSync(roh, { recursive: true });
const wort = (k, w, t) => `[${regie[k] || stimmen[w].art}] ${t.replace(/[()„“♪]/g, '').replace(/Eesee/g, 'Ehsee').replace(/ Fußnote:/g, ` ${stimmen[w].beiseite || ''} Fußnote:`)}`, wavVon = (k) => path.join(roh, k + '.wav');
const offen = [...saetze].filter(([k]) => (!nur.length || nur.includes(k)) && (neu.includes(k) || (!fs.existsSync(`${ziel}/${k}.mp3`) && !fs.existsSync(wavVon(k))))), bytes = offen.reduce((s, [k, [w, t]]) => s + Buffer.byteLength(wort(k, w, t)), 0);
console.log(`${saetze.size} Sätze, davon ${offen.length} aufzunehmen, rund ${(bytes * 15e-6).toFixed(3)} $`); for (const k of Object.keys(regie)) if (!saetze.has(k)) console.warn('Regie ohne Satz:', k);
if (!process.argv.includes('--los')) process.exit();
const schlange = [...offen];
await Promise.all([1, 2, 3, 4].map(async () => { for (let s; (s = schlange.shift());) {
  const [k, [w, t]] = s; let r;
  for (let v = 0; v < 4; v++) { r = await fetch('https://api.fish.audio/v1/tts', { method: 'POST', headers: { authorization: 'Bearer ' + process.env.FISH_AUDIO_KEY, model: 's3-pro', 'content-type': 'application/json' }, body: JSON.stringify({ text: wort(k, w, t), reference_id: stimmen[w].id, format: 'wav' }) }); if (r.status !== 429 && r.status < 500) break; await new Promise((ok) => setTimeout(ok, 2000 * (v + 1))); }
  if (!r.ok) { console.error(k, r.status, (await r.text()).slice(0, 200)); process.exitCode = 1; continue; } fs.writeFileSync(wavVon(k), Buffer.from(await r.arrayBuffer()));
} }));
// Stille abschneiden, gleiche Lautstärke, klein speichern; dazu die Liste mit den Längen
const dauer = {};
for (const [k, [w]] of saetze) {
  const aus = `${ziel}/${k}.mp3`; if (fs.existsSync(wavVon(k)) && (!fs.existsSync(aus) || fs.statSync(aus).mtimeMs < fs.statSync(wavVon(k)).mtimeMs)) {
    const still = 'silenceremove=start_periods=1:start_threshold=-46dB:start_silence=0.04', f = ['aresample=44100', stimmen[w].filter, still, 'areverse', still, 'areverse', 'loudnorm=I=-18:TP=-2', 'aresample=44100'].filter(Boolean).join(',');
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wavVon(k), '-af', f, '-ac', '1', '-b:a', '64k', '-map_metadata', '-1', aus]);
  }
  if (fs.existsSync(aus)) dauer[k] = +(+execFileSync('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', aus])).toFixed(2);
}
for (const f of fs.readdirSync(ziel)) if (!saetze.has(f.replace('.mp3', ''))) fs.rmSync(`${ziel}/${f}`);
fs.writeFileSync('src/daten/stimmen.js', '// Von werkzeug/stimmen.mjs erzeugt: vorhandene Aufnahmen und ihre Länge in Sekunden\nexport const aufnahmen = ' + JSON.stringify(dauer, null, 1) + ';\n');
