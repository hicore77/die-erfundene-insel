// Prüft den Stimmdienst (dienst/stimme.js) ohne Cloudflare und ohne Kosten: Fish Audio ist nachgestellt.
import dienst from '../dienst/stimme.js'; import { stimmen } from '../werkzeug/regie.mjs';
const pruefe = (x, t) => { if (!x) throw new Error(t); };
const kv = new Map(), env = { FISH_AUDIO_KEY: 'geheim', WEG: 'abc', TAG: '400', ZAEHLER: { get: async (k) => kv.get(k) ?? null, put: async (k, v) => { kv.set(k, v); } } };
const an = []; let status = 200; globalThis.fetch = async (url, o) => { an.push([url, o]); return new Response(status === 200 ? new Uint8Array(20000).fill(7) : 'nein', { status }); };
const ruf = async (m, weg = 'abc', method = 'POST') => dienst.fetch(new Request('https://x.dev/' + weg, { method, body: method === 'POST' ? JSON.stringify(m) : undefined }), env);
const werkzeug = async (a) => (await (await ruf({ jsonrpc: '2.0', id: 1, method: 'tools/call', params: { name: 'sprich', arguments: a } })).json()).result;
console.error = () => {};
pruefe((await ruf({}, 'falsch')).status === 404 && (await ruf({}, '')).status === 404 && (await ruf(null, 'abc', 'GET')).status === 405, 'Zugang');
pruefe((await (await ruf({ jsonrpc: '2.0', id: 0, method: 'initialize', params: { protocolVersion: '2025-03-26' } })).json()).result.protocolVersion === '2025-03-26', 'Begrüßung');
pruefe((await ruf({ jsonrpc: '2.0', method: 'notifications/initialized' })).status === 202, 'Benachrichtigung');
pruefe((await (await ruf({ jsonrpc: '2.0', id: 2, method: 'tools/list' })).json()).result.tools[0].name === 'sprich', 'Werkzeugliste');
pruefe((await (await ruf({ jsonrpc: '2.0', id: 3, method: 'quatsch' })).json()).error.code === -32601, 'Unbekanntes');
const r = await werkzeug({ wer: 'enno', text: 'Ein Wal [schreit]. Das ist (fast) amtlich.' }); pruefe(Buffer.from(JSON.parse(r.content[0].text).ton, 'base64').length === 20000, 'Ton kommt nicht heil an');
const k = JSON.parse(an[0][1].body); pruefe(k.text === '[amtlich, trocken] Ein Wal schreit. Das ist fast amtlich.' && k.reference_id === stimmen.enno.id, 'Auftrag: ' + k.text); pruefe(!JSON.stringify(r).includes('geheim'), 'Schlüssel verraten');
for (const a of [{ wer: 'kuno', text: 'Halt' }, { wer: 'constructor', text: 'Halt' }, { wer: 'enno', text: '...' }, { wer: 'enno', text: 'a'.repeat(300) }, undefined]) pruefe((await werkzeug(a)).content[0].text === 'ungueltig', 'Unsinn angenommen');
pruefe(an.length === 1, 'Unsinn hat Geld gekostet'); status = 402; pruefe((await werkzeug({ wer: 'bastian', text: 'Hallo.' })).content[0].text === 'fish-402', 'Fehler von Fish Audio'); status = 200;
let n = 0; while (n < 20 && !(await werkzeug({ wer: 'bastian', text: 'Der Fels ist ein Wal.' })).isError) n++; const vorher = an.length;
pruefe(n > 0 && n < 20 && (await werkzeug({ wer: 'enno', text: 'Noch einer.'.repeat(5) })).content[0].text === 'tagesgrenze' && an.length === vorher, 'Tagesgrenze hält nicht'); pruefe(+[...kv.values()][0] <= 400, 'zu viel gezählt');
console.log('Stimmdienst: Zugang, Ton, Fehler und Tagesgrenze in Ordnung');

// Jedes Wesen vom weißen Fleck hat eine Stimme und eine Tonlage
{ const quelle = (await import('node:fs')).readFileSync(new URL('../dienst/stimme.js', import.meta.url), 'utf8'), { bausteine, lagen } = await import('../src/daten/fleck.js'); for (const k of Object.keys(bausteine.wesen)) { if (!new RegExp(`\\n  ${k}: \\{ id: '[0-9a-f]{32}'`).test(quelle) || !lagen[k]) throw new Error('Stimme fehlt: ' + k); } }
