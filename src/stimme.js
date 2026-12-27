// Live-Stimme für Sätze, die erst im Spiel entstehen. Im privaten Spiel-Link geht die Anfrage über den Connector „Ennos Stimme“
// an den eigenen Dienst bei Cloudflare (dienst/stimme.js), der Schlüssel und Tagesgrenze verwaltet. Fehlt er, bleibt es bei Untertiteln.
const DIENST = 'Ennos Stimme';
let mcp = null, gesperrt = false; const geholt = new Map();
const ENDGUELTIG = ['server_not_connected', 'server_not_found', 'selection_required', 'needs_reauth', 'not_in_manifest', 'blocked_by_policy', 'approval_required', 'not_granted', 'not_declared', 'capability_disabled', 'capability_removed'];
try { Promise.resolve(window.claude?.use?.('mcp')).then((m) => { mcp = m || null; }, () => {}); } catch { /* ohne Live-Stimme */ }
async function frage(wer, text) {
  try {
    const { payload } = await mcp.callTool(DIENST, 'sprich', { wer, text }, { cache: false }), b = atob(payload.ton);
    return Uint8Array.from(b, (c) => c.charCodeAt(0)).buffer;
  } catch (e) {
    const grund = e?.result?.content?.[0]?.text || ''; if (ENDGUELTIG.includes(e?.code) || /tagesgrenze|fish-40[123]/.test(grund)) gesperrt = true;
    console.warn('Live-Stimme:', grund || e?.code || e?.message); throw e;
  }
}
export const stimme = {
  get bereit() { return !!mcp && !gesperrt; },
  // Liefert die Aufnahme als Versprechen oder null. Derselbe Satz wird nur einmal bezahlt.
  hole(wer, text) {
    const k = wer + '|' + text; if (geholt.has(k)) return geholt.get(k); if (!this.bereit) return null;
    const p = frage(wer, text); geholt.set(k, p); p.catch(() => geholt.delete(k)); return p;
  }
};
