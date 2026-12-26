// Geräusche: Aufnahmen aus Hicore Ride, dazu kleine berechnete Klänge.
import { bytes } from './welt/grund.js';
let ac, summe, puffer = {}, an = true, bereit = false;
async function lade(n) { try { puffer[n] = await ac.decodeAudioData(await bytes('material/klang/' + n + '.mp3')); } catch (e) { console.warn('Klang fehlt:', n, e.message); } }
function spiele(n, laut = 1, schleife = false, tempo = 1) { if (!puffer[n]) return; const q = ac.createBufferSource(), g = ac.createGain(); q.buffer = puffer[n]; q.loop = schleife; q.playbackRate.value = tempo; g.gain.value = laut; q.connect(g).connect(summe); q.start(); }
function ton(f, f2, dauer, laut, art = 'sine', wann = 0) { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + wann; o.type = art; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(f2, t + dauer); g.gain.setValueAtTime(laut, t); g.gain.exponentialRampToValueAtTime(0.0008, t + dauer); o.connect(g).connect(summe); o.start(t); o.stop(t + dauer); }
function rauschen(dauer, laut, f) { const b = ac.createBuffer(1, ac.sampleRate * dauer, ac.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2; const q = ac.createBufferSource(), fi = ac.createBiquadFilter(), g = ac.createGain(); q.buffer = b; fi.type = 'bandpass'; fi.frequency.value = f; g.gain.value = laut; q.connect(fi).connect(g).connect(summe); q.start(); }
export const klang = {
  async starte() { // braucht eine Berührung oder einen Klick
    if (ac) { if (ac.state === 'suspended') ac.resume(); return; }
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); summe = ac.createGain(); summe.gain.value = an ? 1 : 0; summe.connect(ac.destination); ac.resume?.();
    await Promise.all(['meer', 'wind', 'moewe', 'kirchturm'].map(lade)); bereit = true;
    spiele('meer', 0.3, true); spiele('wind', 0.08, true);
    setInterval(() => { if (!document.hidden && Math.random() < 0.4) spiele('moewe', 0.1 + Math.random() * 0.12, false, 0.9 + Math.random() * 0.3); }, 9000);
  },
  schalte(x) { an = x; if (summe) summe.gain.value = x ? 1 : 0; },
  spiel(n) {
    if (!ac || !bereit) return;
    if (n === 'glocke') { ton(880, 872, 2.6, 0.3); ton(1318, 1310, 1.8, 0.14); ton(2210, 2200, 1, 0.08); }
    else if (n === 'stempel') { rauschen(0.12, 0.9, 260); ton(130, 60, 0.12, 0.4); }
    else if (n === 'nehmen') { ton(420, 640, 0.09, 0.14, 'triangle'); ton(640, 960, 0.12, 0.12, 'triangle', 0.08); }
    else if (n === 'wasser') { rauschen(0.5, 0.6, 700); ton(300, 900, 0.16, 0.14); ton(240, 760, 0.2, 0.1, 'sine', 0.15); }
    else if (n === 'puff') rauschen(0.6, 0.5, 420);
    else if (n === 'reiben') rauschen(0.09, 0.16, 2400);
    else if (n === 'schritt') rauschen(0.07, 0.1, 900);
  }
};
