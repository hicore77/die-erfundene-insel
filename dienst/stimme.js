// Kleiner Dienst für Cloudflare Workers: spricht Live-Sätze mit den Stimmen von Fish Audio.
// Er ist als Connector (MCP) an claude.ai angeschlossen, damit das Spiel im privaten Link ihn aufrufen darf. Der Schlüssel bleibt bei Cloudflare.
// Bindungen: FISH_AUDIO_KEY (Geheimnis), WEG (Geheimnis, letzter Teil der Adresse), ZAEHLER (KV), TAG (Bytes je Tag, 20000 sind 0,30 $)
const STIMMEN = {
  bastian: { id: '6d94fdb513734653adb6b86356ffa9d4', art: 'trocken, amüsiert' },
  enno: { id: '09dec3bd3e1642ea873ea0855d09c3c1', art: 'amtlich, trocken' },
  // Wesen vom weißen Fleck, benannt nach ihrem Körper. Das Spiel spielt sie höher oder tiefer ab (src/daten/fleck.js, lagen)
  moewe: { id: '2c96d68b356b422a8c7036e75a042112', art: 'hochnäsig, trocken' },
  huhn: { id: '970654b23d4b41f4bb2fd6ba838e3259', art: 'streng, wichtig' },
  krabbe: { id: '46d7f044534b48ebab8ffa26c7fc3523', art: 'gereizt, wichtig' },
  vogelscheuche: { id: '69b258a568a54643a930b9c7698010a0', art: 'müde, trocken' },
  stein: { id: '52c4b7e78af343d7aed558478a19e6cb', art: 'langsam, trocken' },
  beamter: { id: '46d7f044534b48ebab8ffa26c7fc3523', art: 'amtlich, gelangweilt' }
};
const WERKZEUG = {
  name: 'sprich', title: 'Satz sprechen', description: 'Spricht einen kurzen deutschen Satz mit der Stimme einer Spielfigur und liefert ihn als MP3 (Base64). Jeder Aufruf kostet einen Bruchteil eines Cents.',
  inputSchema: { type: 'object', properties: { wer: { type: 'string', enum: Object.keys(STIMMEN) }, text: { type: 'string', minLength: 1, maxLength: 260 } }, required: ['wer', 'text'], additionalProperties: false },
  annotations: { readOnlyHint: true, destructiveHint: false, openWorldHint: true }
};
const base64 = (puffer) => { const b = new Uint8Array(puffer); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode(...b.subarray(i, i + 8192)); return btoa(s); };

async function sprich({ wer, text } = {}, env) {
  const st = Object.hasOwn(STIMMEN, wer) && STIMMEN[wer], satz = typeof text === 'string' ? text.replace(/[[\]()„“"<>]/g, '').replace(/\s+/g, ' ').trim() : '';
  if (!st || !/\p{L}/u.test(satz) || satz.length > 260) throw new Error('ungueltig');
  // Erst zählen, dann sprechen: So kann auch eine Panne die Tagesgrenze nicht überschreiten
  const auftrag = `[${st.art}] ${satz}`, tag = 'bytes-' + new Date().toISOString().slice(0, 10), bisher = +(await env.ZAEHLER.get(tag)) || 0, neu = bisher + new TextEncoder().encode(auftrag).length;
  if (neu > (+env.TAG || 20000)) throw new Error('tagesgrenze');
  await env.ZAEHLER.put(tag, String(neu), { expirationTtl: 60 * 60 * 24 * 40 });
  const r = await fetch('https://api.fish.audio/v1/tts', { method: 'POST', headers: { authorization: 'Bearer ' + env.FISH_AUDIO_KEY, model: 's3-pro', 'content-type': 'application/json' }, body: JSON.stringify({ text: auftrag, reference_id: st.id, format: 'mp3', mp3_bitrate: 64, latency: 'balanced' }) });
  if (!r.ok) { console.error('Fish Audio', r.status, (await r.text()).slice(0, 200)); throw new Error('fish-' + r.status); }
  return { art: 'audio/mpeg', ton: base64(await r.arrayBuffer()) };
}

async function antwort(m, env) {
  if (m?.method === 'initialize') return { protocolVersion: m.params?.protocolVersion || '2025-06-18', capabilities: { tools: {} }, serverInfo: { name: 'ennos-stimme', title: 'Ennos Stimme', version: '1.1.0' } };
  if (m?.method === 'ping') return {};
  if (m?.method === 'tools/list') return { tools: [WERKZEUG] };
  if (m?.method === 'tools/call' && m.params?.name === WERKZEUG.name) {
    try { return { content: [{ type: 'text', text: JSON.stringify(await sprich(m.params.arguments, env)) }] }; }
    catch (e) { return { isError: true, content: [{ type: 'text', text: e.message }] }; }
  }
  return null;
}

export default {
  async fetch(anfrage, env) {
    if (!env.WEG || new URL(anfrage.url).pathname !== '/' + env.WEG) return new Response('Hier wohnt niemand.', { status: 404 });
    if (anfrage.method !== 'POST') return new Response(null, { status: 405, headers: { allow: 'POST' } });
    let m; try { m = await anfrage.json(); } catch { return Response.json({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'kein JSON' } }, { status: 400 }); }
    if (m?.id === undefined) return new Response(null, { status: 202 }); // Benachrichtigungen brauchen keine Antwort
    const result = await antwort(m, env);
    return Response.json(result ? { jsonrpc: '2.0', id: m.id, result } : { jsonrpc: '2.0', id: m.id, error: { code: -32601, message: 'unbekannt' } });
  }
};
