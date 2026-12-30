// Geräusche: Aufnahmen aus Hicore Ride, dazu kleine berechnete Klänge. Außerdem die Stimmen der Figuren.
import { bytes } from './welt/grund.js';
let ac, summe, meer, puffer = {}, an = true, bereit = false;
let stimmweg, messer, probe, jetzt = null, laut = 1; const geholt = new Map(); // Sprachaufnahmen bleiben gepackt im Speicher
const hole = (k) => { if (!geholt.has(k)) geholt.set(k, Promise.resolve(window.__stimmen).then(() => bytes('material/stimmen/' + k + '.mp3')).catch((e) => { geholt.delete(k); throw e; })); return geholt.get(k); };
async function lade(n) { try { puffer[n] = await ac.decodeAudioData(await bytes('material/klang/' + n + '.mp3')); } catch (e) { console.warn('Klang fehlt:', n, e.message); } }
function spiele(n, laut = 1, schleife = false, tempo = 1) { if (!puffer[n]) return; const q = ac.createBufferSource(), g = ac.createGain(); q.buffer = puffer[n]; q.loop = schleife; q.playbackRate.value = tempo; g.gain.value = laut; q.connect(g).connect(summe); q.start(); return g; }
function ton(f, f2, dauer, laut, art = 'sine', wann = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wann; o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer); o.connect(g).connect(summe); o.start(t); o.stop(t + dauer); }
function rauschen(dauer, laut, f) { const b = ac.createBuffer(1, ac.sampleRate * dauer, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const q = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = b; fi.type = 'bandpass'; fi.frequency.value = f; g.gain.value = laut; q.connect(fi).connect(g).connect(summe); q.start(); }
// Live-Sätze sind nicht nachbearbeitet: Stille an den Rändern weglassen und so laut machen wie die Aufnahmen. Liefert Anfang, Ende, Verstärkung
const LAUT = 0.13; // mittlere Lautstärke der festen Aufnahmen
function zuschnitt(b) {
  const d = b.getChannelData(0), r = b.sampleRate, f = Math.round(r * 0.02), n = Math.floor(d.length / f); let a = -1, z = 0, q = 0, m = 0, spitze = 0;
  for (let i = 0; i < n; i++) { let e = 0; for (let j = i * f; j < (i + 1) * f; j++) { e += d[j] * d[j]; spitze = Math.max(spitze, Math.abs(d[j])); } e /= f; if (e > 1e-4) { if (a < 0) a = i; z = i + 1; q += e; m++; } }
  if (a < 0) return [0, b.duration, 1]; return [Math.max(0, a * f / r - 0.05), Math.min(b.duration, z * f / r + 0.12), Math.min(3, 0.9 / spitze, LAUT / Math.sqrt(q / m))];
}
export const klang = {
  async starte() { // braucht eine Berührung oder einen Klick
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); summe = ac.createGain(); summe.gain.value = an ? 1 : 0; summe.connect(ac.destination); ac.resume?.();
    stimmweg = ac.createGain(); stimmweg.gain.value = laut; messer = ac.createAnalyser(); messer.fftSize = 1024; probe = new Float32Array(1024); stimmweg.connect(summe);
    await Promise.all(['meer', 'wind', 'moewe', 'kirchturm'].map(lade)); bereit = true;
    meer = spiele('meer', 0.3, true); spiele('wind', 0.08, true);
    setInterval(() => { if (!document.hidden && Math.random() < 0.4) spiele('moewe', 0.1 + Math.random() * 0.12, false, 0.9 + Math.random() * 0.3); }, 9000);
  },
  // Lädt die Aufnahmen nach und nach im Hintergrund
  async vorrat(liste) { const l = [...liste]; await Promise.all([1, 2, 3].map(async () => { for (let k; (k = l.shift());) await hole(k).catch(() => {}); })); },
  stimmlaut(x) { laut = x; if (stimmweg) stimmweg.gain.value = x; },
  // Spielt eine Aufnahme (Schlüssel) oder einen Live-Satz (Versprechen auf die Datei). „los“ meldet, wann sie wirklich beginnt (true) oder dass sie ausfällt (false)
  sprich(k, lage = 1) { // lage: höher oder tiefer als aufgenommen, 1 = unverändert
    jetzt?.stopp(); const live = typeof k !== 'string', s = { aus: false, quelle: null, dauer: 0, stopp() { s.aus = true; if (jetzt === s) { jetzt = null; meer?.gain.setTargetAtTime(0.3, ac.currentTime, 0.4); } try { s.quelle?.stop(); } catch { /* schon zu Ende */ } } };
    s.los = (async () => {
      if (!ac || ac.state !== 'running') return false;
      try { const b = await ac.decodeAudioData((await (live ? k : hole(k))).slice(0)); if (s.aus) return false; const q = s.quelle = ac.createBufferSource(), [ab, bis, g] = live ? zuschnitt(b) : [0, b.duration, 1], v = ac.createGain(); q.buffer = b; q.playbackRate.value = lage; v.gain.value = g; s.dauer = (bis - ab) / lage; q.connect(v); v.connect(messer); v.connect(stimmweg); q.onended = () => s.stopp(); q.start(0, ab, bis - ab); meer?.gain.setTargetAtTime(0.17, ac.currentTime, 0.15); return true; } catch (e) { console.warn('Stimme fehlt:', live ? 'live' : k, e?.message || e?.code); return false; }
    })(); jetzt = s; return s;
  },
  // Lautstärke der laufenden Stimme für den Mund, 0 bis etwa 1, sonst null
  pegel() { if (!jetzt?.quelle) return null; messer.getFloatTimeDomainData(probe); let q = 0; for (const v of probe) q += v * v; return Math.min(1.15, Math.sqrt(q / probe.length) * 7); },
  schalte(x) { an = x; if (summe) summe.gain.value = x ? 1 : 0; },
  spiel(n) {
    if (!ac || !bereit) return;
    if (n === 'glocke') { ton(880, 872, 2.6, 0.3); ton(1318, 1310, 1.8, 0.14); ton(2210, 2200, 1, 0.08); }
    else if (n === 'stempel') { rauschen(0.12, 0.9, 260); ton(130, 60, 0.12, 0.4); }
    else if (n === 'nehmen') { ton(420, 640, 0.09, 0.14, 'triangle'); ton(640, 960, 0.12, 0.12, 'triangle', 0.08); }
    else if (n === 'wasser') { rauschen(0.5, 0.6, 700); ton(300, 900, 0.16, 0.14); ton(240, 760, 0.2, 0.1, 'sine', 0.15); }
    else if (n === 'puff') { rauschen(1, 0.55, 190); rauschen(0.7, 0.12, 900); ton(95, 48, 0.3, 0.22); }
    else if (n === 'moewe') spiele('moewe', 0.5, false, 1.25);
    else if (n === 'zischen') { rauschen(0.35, 0.2, 5200); rauschen(0.2, 0.1, 3000); }
    else if (n === 'summen') [196, 247, 294, 247, 220, 196].forEach((f, i) => { ton(f, f * 0.99, 0.62, 0.13, 'triangle', i * 0.42); ton(f / 2, f / 2, 0.6, 0.12, 'sine', i * 0.42); });
    else if (n === 'schnarchen') { ton(74, 112, 0.9, 0.2, 'sawtooth'); rauschen(1, 0.3, 230); ton(420, 260, 0.7, 0.06, 'sine', 1.05); }
    else if (n === 'hick') { ton(210, 640, 0.11, 0.26); ton(520, 190, 0.09, 0.14, 'triangle', 0.1); }
    else if (n === 'holz') { rauschen(0.05, 0.5, 900); ton(210, 120, 0.09, 0.3, 'triangle'); ton(180, 105, 0.09, 0.22, 'triangle', 0.16); }
    else if (n === 'balken') { ton(64, 92, 0.9, 0.2, 'sawtooth'); rauschen(1.1, 0.35, 210); ton(148, 205, 0.5, 0.05, 'sawtooth', 0.35); }
    else if (n === 'reiben') rauschen(0.09, 0.16, 2400);
    else if (n === 'schritt') rauschen(0.07, 0.1, 900);
  }
};
