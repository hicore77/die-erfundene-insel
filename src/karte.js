// Bastians Seekarte als gezeichnetes Blatt. Der Klecks lässt sich mit dem Brotradierer wegreiben.
const B = 1200, H = 840, KL = { x: 806, y: 452 };
const fell = '"IM Fell", serif';
let blatt, klecksBild, maske, rest = 1; let falten = [], eisen = null;
// Der gestrichelte Pfad: Bézierkurve vom Strand zum Hinterhof, in neun Teile geteilt. Ungerade Teile fehlen.
const PF = [[918, 520], [858, 590], [790, 545], [744, 474]], TEILE = 9, bz = (t) => [0, 1].map((k) => (1 - t) ** 3 * PF[0][k] + 3 * (1 - t) ** 2 * t * PF[1][k] + 3 * (1 - t) * t * t * PF[2][k] + t ** 3 * PF[3][k]);
// Nahaufnahme von Heddas Vorratshaus: vier blasse Striche ergeben die Tür
const TUER = [[505, 690], [505, 350], [705, 350], [705, 690], [505, 690]], tuerPunkt = (t) => { const i = Math.min(3, Math.floor(t * 4)), q = t * 4 - i; return [0, 1].map((k) => TUER[i][k] + (TUER[i + 1][k] - TUER[i][k]) * q); };
// Nahaufnahme des Kaffeesees: neun Bleistiftbuchstaben, vier davon sollen weg. Danach ist davor Platz für ein T
const WORT = [...'KAFFEESEE'], BX = (i) => 600 + (i - 4) * 100, BY = 440, tPunkt = (t) => (t < 0.5 ? [BX(3) - 46 + t * 2 * 92, BY - 62] : [BX(3), BY - 62 + (t - 0.5) * 2 * 124]);
let reste = [], linie = bz, luecken = [], kohleBild = null; // je Lücke die noch nicht getroffenen Prüfpunkte
function strecke(g, a, b, n = 10) { g.beginPath(); for (let i = 0; i <= n; i++) g[i ? 'lineTo' : 'moveTo'](...bz(a + (b - a) * i / n)); g.stroke(); }

function kleckspfad(g, x, y, s) { g.beginPath(); for (let i = 0; i <= 90; i++) { const a = i / 90 * Math.PI * 2, r = s * (1 + 0.13 * Math.sin(a * 5 + 1) + 0.09 * Math.sin(a * 9) + 0.2 * Math.max(0, Math.sin(a * 3 + 2)) ** 6); g[i ? 'lineTo' : 'moveTo'](x + Math.cos(a) * r, y + Math.sin(a) * r * 0.86); } g.closePath(); }
function kueste(g, s) { g.beginPath(); const n = 120; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, r = s * (1 + 0.11 * Math.sin(a * 3 + 0.6) + 0.07 * Math.sin(a * 5 + 2) + 0.03 * Math.sin(a * 13) + 0.018 * Math.sin(a * 29)); g[i ? 'lineTo' : 'moveTo'](650 + Math.cos(a) * r * 1.5, 420 + Math.sin(a) * r); } g.closePath(); }

// Der Knick quer durch die Insel. Beim Bügeln wird er Stück für Stück glatt
function knick(g) { const k = g.createLinearGradient(596, 0, 612, 0); k.addColorStop(0, 'rgba(70,40,10,0)'); k.addColorStop(0.5, 'rgba(70,40,10,.4)'); k.addColorStop(0.55, 'rgba(255,250,230,.65)'); k.addColorStop(1, 'rgba(255,250,230,0)'); g.fillStyle = k; g.fillRect(596, 0, 16, H); }
const KN = 604, FALTEN = 12, faltenY = (i) => 62 + (i + 0.5) * (H - 124) / FALTEN;
function zeichneBlatt(z, glatt) {
  const c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d');
  const v = g.createRadialGradient(B / 2, H / 2, 200, B / 2, H / 2, 760); v.addColorStop(0, '#f6e9c6'); v.addColorStop(1, '#d9bf86'); g.fillStyle = v; g.fillRect(0, 0, B, H);
  g.strokeStyle = 'rgba(90,60,30,.22)'; g.lineWidth = 1; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(190, 660); const a = -i * Math.PI / 13; g.lineTo(190 + Math.cos(a) * 1500, 660 + Math.sin(a) * 1500); g.stroke(); }
  g.save(); for (let k = 5; k > 0; k--) { kueste(g, 232 + k * 11); g.strokeStyle = `rgba(50,80,90,${0.38 - k * 0.06})`; g.lineWidth = 1.6; g.stroke(); } kueste(g, 232); g.fillStyle = '#efdca8'; g.fill(); g.strokeStyle = '#2b1c10'; g.lineWidth = 3.5; g.stroke(); g.restore();
  // Palmen und Hügel
  g.strokeStyle = '#3b4a2a'; g.fillStyle = '#7f8f56'; g.lineWidth = 1.8; [[480, 330], [510, 350], [455, 365], [540, 322], [850, 330], [882, 348], [420, 470], [446, 492]].forEach(([x, y]) => { g.beginPath(); g.moveTo(x, y + 7); g.quadraticCurveTo(x + 1, y - 10, x + 6, y - 20); g.stroke(); for (let i = 0; i < 6; i++) { const w = -0.35 - i * 0.49, X = x + 6 + Math.cos(w) * 15, Y = y - 20 + Math.sin(w) * 9; g.beginPath(); g.moveTo(x + 6, y - 20); g.quadraticCurveTo((x + 6 + X) / 2, Y - 7, X, Y + 6); g.quadraticCurveTo((x + 6 + X) / 2, Y - 1, x + 6, y - 20); g.fill(); g.stroke(); } });
  g.strokeStyle = '#2b1c10'; [[640, 330, 44], [700, 318, 58], [752, 338, 36]].forEach(([x, y, s]) => { g.beginPath(); g.moveTo(x - s, y); g.quadraticCurveTo(x - s * 0.2, y - s * 1.1, x, y - s * 0.9); g.quadraticCurveTo(x + s * 0.3, y - s, x + s, y); g.stroke(); for (let i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x + i * s * 0.16, y - s * 0.75 + i * 3); g.lineTo(x + i * s * 0.2, y - 6); g.stroke(); } });
  // Häuser, Weg, Kreuz
  g.fillStyle = '#8e2b22'; [[676, 440], [704, 430], [698, 458]].forEach(([x, y]) => { g.fillRect(x, y, 16, 13); g.beginPath(); g.moveTo(x - 4, y); g.lineTo(x + 8, y - 11); g.lineTo(x + 20, y); g.fill(); });
  g.strokeStyle = '#8e2b22'; g.lineWidth = 4; g.setLineDash([13, 9]); g.beginPath(); g.moveTo(898, 500); g.quadraticCurveTo(806, 458, 728, 452); g.stroke(); g.setLineDash([]);
  g.lineWidth = 7; g.beginPath(); g.moveTo(556, 238); g.lineTo(582, 264); g.moveTo(582, 238); g.lineTo(556, 264); g.stroke();
  g.lineCap = 'round'; g.strokeStyle = '#5a3a20'; g.lineWidth = 6; for (let i = 0; i < TEILE; i += 2) strecke(g, i / TEILE, (i + 1) / TEILE); if (z.pfadFrei) { g.strokeStyle = 'rgba(18,14,14,.88)'; g.lineWidth = 7; strecke(g, 0, 1, 60); } g.lineCap = 'butt';
  // Beschriftung
  g.fillStyle = '#2b1c10'; g.textAlign = 'center'; const t = (s, x, y, f) => { g.font = f; g.fillText(s, x, y); };
  t('Ungefähr', 600, 590, `64px ${fell}`); g.fillStyle = 'rgba(70,66,72,.82)'; t(z.see !== 'tasse' || !z.kaff ? 'Kaffeesee' : z.seeFrei ? 'Teesee' : '   eesee', 520, 438, `italic 24px ${fell}`); g.fillStyle = '#2b1c10'; t('Vorläufig', 690, 492, `italic 27px ${fell}`); t('Weg, vermutlich', 880, 694, `italic 22px ${fell}`); t('Maßstabstrand', 1010, 548, `italic 27px ${fell}`); t('hier ungeheuer', 210, 250, `italic 32px ${fell}`); t('Position: ungefähr', 1000, 118, `italic 25px ${fell}`);
  g.save(); g.translate(238, 292); g.lineWidth = 3; g.strokeStyle = '#2b1c10'; g.beginPath(); for (let i = 0; i < 4; i++) g.arc(-60 + i * 40, 20, 18, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(-88, 6, 12, 0, 7); g.stroke(); g.restore();
  g.save(); g.translate(270, 118); g.textAlign = 'center'; t('Die Insel', 0, 0, `44px ${fell}`); t('nach bestem Wissen gezeichnet von B. Kringel', 0, 32, `italic 21px ${fell}`); g.restore();
  // Kompass, Maßstab
  g.save(); g.translate(190, 660); g.fillStyle = '#2b1c10'; g.strokeStyle = '#2b1c10'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 62, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { g.save(); g.rotate(i * Math.PI / 4); const l = i % 2 ? 44 : 78; g.beginPath(); g.moveTo(0, -l); g.lineTo(9, -9); g.lineTo(0, 0); g.fill(); g.beginPath(); g.moveTo(0, -l); g.lineTo(-9, -9); g.lineTo(0, 0); g.closePath(); g.stroke(); g.restore(); } t('N', 0, -86, `27px ${fell}`); g.restore();
  for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#2b1c10' : '#fff6da'; g.fillRect(820 + i * 30, 740, 30, 11); } g.strokeStyle = '#2b1c10'; g.lineWidth = 2; g.strokeRect(820, 740, 240, 11); g.fillStyle = '#2b1c10'; t('0', 820, 730, `21px ${fell}`); t('5', 940, 730, `21px ${fell}`); t('10 Schritte', 1060, 730, `21px ${fell}`);
  // Das Männchen neben dem Maßstab
  g.lineWidth = 2.6; g.lineCap = 'round'; g.beginPath(); g.arc(1092, 697, 7, 0, 7); g.moveTo(1092, 704); g.lineTo(1093, 728); g.lineTo(1085, 750); g.moveTo(1093, 728); g.lineTo(1102, 749); g.moveTo(1080, 719); g.lineTo(1092, 711); g.lineTo(1106, 717); g.stroke(); g.lineCap = 'butt';
  // Kaffeefleck, Knick, Eselsohr
  g.strokeStyle = 'rgba(110,62,20,.42)'; g.lineWidth = 11; g.beginPath(); g.arc(520, 430, 56, 0.3, 5.9); g.stroke(); g.lineWidth = 4; g.beginPath(); g.arc(522, 431, 63, 1, 4); g.stroke();
  if (!glatt && !(z.knick === 'hosentasche' && z.knickFrei)) knick(g);
  // Rahmen
  g.strokeStyle = '#2b1c10'; g.lineWidth = 3; g.strokeRect(22, 22, B - 44, H - 44); g.strokeRect(40, 40, B - 80, H - 80); g.fillStyle = '#2b1c10'; for (let i = 0; i < 28; i += 2) { const s = (B - 44) / 28; g.fillRect(22 + i * s, 22, s, 18); g.fillRect(22 + i * s, H - 40, s, 18); } for (let i = 0; i < 20; i += 2) { const s = (H - 44) / 20; g.fillRect(22, 22 + i * s, 18, s); g.fillRect(B - 40, 22 + i * s, 18, s); }
  g.fillStyle = '#0b1230'; g.beginPath(); g.moveTo(B, H); g.lineTo(B - 92, H); g.lineTo(B, H - 92); g.fill(); g.fillStyle = '#c9ad72'; g.strokeStyle = '#2b1c10'; g.beginPath(); g.moveTo(B - 92, H); g.lineTo(B, H - 92); g.lineTo(B - 82, H - 82); g.closePath(); g.fill(); g.stroke();
  if (z.gestempelt) { g.save(); g.translate(980, 250); g.rotate(-0.22); g.strokeStyle = g.fillStyle = 'rgba(142,43,34,.85)'; g.lineWidth = 6; g.beginPath(); g.ellipse(0, 0, 118, 58, 0, 0, 7); g.stroke(); t('Karte', 0, -4, `36px ${fell}`); t('geprüft: ist Karte', 0, 26, `italic 23px ${fell}`); g.restore(); }
  if (z.szene === 'denkmal') { g.fillStyle = '#8e2b22'; t('Naturdenkmal', KL.x + 6, KL.y - 58, `italic 25px ${fell}`); }
  return c;
}

function zeichneHaus() {
  const c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'), v = g.createRadialGradient(B / 2, H / 2, 200, B / 2, H / 2, 760); v.addColorStop(0, '#f6e9c6'); v.addColorStop(1, '#d9bf86'); g.fillStyle = v; g.fillRect(0, 0, B, H);
  g.strokeStyle = '#2b1c10'; g.lineWidth = 3; g.strokeRect(22, 22, B - 44, H - 44); g.lineJoin = g.lineCap = 'round'; const zug = (p, b = 5) => { g.lineWidth = b; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.stroke(); };
  g.fillStyle = 'rgba(142,43,34,.16)'; g.beginPath(); g.moveTo(290, 300); g.lineTo(385, 120); g.lineTo(840, 110); g.lineTo(930, 292); g.fill(); g.fill(); zug([[340, 700], [330, 300], [880, 292], [892, 700]], 7); zug([[290, 300], [385, 120], [840, 110], [930, 292], [290, 300]], 7); g.strokeStyle = 'rgba(43,28,16,.5)'; for (let i = 0; i < 17; i++) zug([[312 + i * 38, 296], [400 + i * 27, 122]], 2); for (let i = 0; i < 6; i++) if (i !== 1 && i !== 2 && i !== 3) zug([[334 + i * 108, 302], [338 + i * 108, 698]], 2); g.strokeStyle = '#2b1c10';
  zug([[150, 704], [300, 698], [620, 706], [1060, 698]], 5); zug([[760, 420], [820, 420], [820, 470], [760, 470], [760, 420]], 4); zug([[790, 420], [790, 470]], 3); zug([[760, 445], [820, 445]], 3); for (const x of [190, 240, 960, 1010]) zug([[x, 700], [x + 8, 672], [x + 14, 700], [x + 26, 668], [x + 28, 700]], 3);
  g.fillStyle = '#2b1c10'; g.textAlign = 'center'; const t = (s, x, y, f) => { g.font = f; g.fillText(s, x, y); }; t('Ausschnitt: Vorratshaus', 600, 782, `40px ${fell}`); t('Tür, siehe später', 1010, 420, `italic 27px ${fell}`); zug([[930, 440], [800, 520], [722, 520]], 2);
  g.strokeStyle = 'rgba(95,95,105,.42)'; for (let k = 0; k < 2; k++) zug(TUER.map(([x, y], i) => [x + k * 3, y + (i % 2) * k * 3]), 2.4); g.beginPath(); g.arc(676, 530, 10, 0, 7); g.stroke(); return c;
}
function buchstabe(g, b, i, staerke = 1) { g.save(); g.translate(BX(i), BY + 62 + Math.sin(i * 2.3) * 5); g.rotate(Math.sin(i * 1.7) * 0.03); g.font = `176px ${fell}`; g.textAlign = 'center'; const r = (n) => Math.abs(Math.sin(i * 12.9 + n * 78.2) * 43758.5) % 1; for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(74,72,82,${0.24 * staerke})`; g.fillText(b, (r(k) - 0.5) * 6, (r(k + 9) - 0.5) * 6); } g.restore(); }
function zeichneSee(z, modus) {
  const c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'), v = g.createRadialGradient(B / 2, H / 2, 200, B / 2, H / 2, 760); v.addColorStop(0, '#f6e9c6'); v.addColorStop(1, '#d9bf86'); g.fillStyle = v; g.fillRect(0, 0, B, H); g.strokeStyle = '#2b1c10'; g.lineWidth = 3; g.strokeRect(22, 22, B - 44, H - 44);
  // Der Fleck: kräftiger Rand, zweiter Abdruck, Spritzer, in der Mitte ein Hauch
  g.save(); g.translate(600, 420); g.scale(1.42, 1); const f = g.createRadialGradient(0, 0, 60, 0, 0, 330); f.addColorStop(0, 'rgba(120,70,25,.07)'); f.addColorStop(0.86, 'rgba(120,70,25,.12)'); f.addColorStop(1, 'rgba(120,70,25,.3)'); g.fillStyle = f; g.beginPath(); g.arc(0, 0, 330, 0, 7); g.fill(); g.strokeStyle = 'rgba(100,54,16,.5)'; g.lineWidth = 22; g.beginPath(); g.arc(0, 0, 326, 0.4, 6.0); g.stroke(); g.strokeStyle = 'rgba(100,54,16,.28)'; g.lineWidth = 8; g.beginPath(); g.arc(9, 5, 348, 1.1, 4.4); g.stroke(); g.fillStyle = 'rgba(100,54,16,.4)'; [[372, 190, 9], [392, 160, 5], [-380, -170, 8], [-360, 215, 6], [352, -230, 7]].forEach(([x, y, r]) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }); g.restore();
  // Der Bewohner, klein und schlecht getroffen
  g.strokeStyle = '#2b1c10'; g.lineWidth = 4; g.lineCap = 'round'; g.beginPath(); g.moveTo(560, 268); g.bezierCurveTo(545, 215, 575, 205, 570, 172); g.bezierCurveTo(566, 140, 618, 138, 624, 164); g.lineTo(598, 178); g.bezierCurveTo(602, 215, 580, 225, 596, 268); g.stroke(); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(645 + i * 46, 268, 19 - i * 4, Math.PI, 0); g.stroke(); } g.beginPath(); g.arc(590, 158, 3, 0, 7); g.stroke(); g.lineCap = 'butt';
  g.fillStyle = '#2b1c10'; g.textAlign = 'center'; g.font = `40px ${fell}`; g.fillText('Ausschnitt: Kaffeefleck', 600, 806); g.font = `italic 27px ${fell}`; g.fillText('Tasse stand hier', 600, 640);
  WORT.forEach((b, i) => { if (i > 3) buchstabe(g, b, i); else if (modus === 'tee') buchstabe(g, b, i, 0.08); });
  if (modus === 'tee') { g.strokeStyle = 'rgba(95,95,105,.5)'; g.lineWidth = 3; g.setLineDash([9, 9]); g.beginPath(); g.moveTo(...tPunkt(0)); g.lineTo(...tPunkt(0.499)); g.moveTo(...tPunkt(0.5)); g.lineTo(...tPunkt(1)); g.stroke(); g.setLineDash([]); }
  return c;
}
// Die zweite Karte: Bastians Heimatstadt, blaue Tinte, fremde Handschrift. Sie ist noch nicht trocken
function zeichneHeimat(z) {
  const c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'), v = g.createRadialGradient(B / 2, H / 2, 200, B / 2, H / 2, 780); v.addColorStop(0, '#f8f2df'); v.addColorStop(1, '#d6cdb2'); g.fillStyle = v; g.fillRect(0, 0, B, H); const blau = '#232c5c'; g.strokeStyle = g.fillStyle = blau; g.lineJoin = g.lineCap = 'round';
  let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, zug = (p, b = 3, zu) => { g.lineWidth = b; g.beginPath(); p.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x + (r() - 0.5) * 2.4, y + (r() - 0.5) * 2.4)); if (zu) g.closePath(); g.stroke(); };
  const hand = (t, x, y, px, wo = 'center') => { g.save(); g.translate(x, y); g.transform(1, -0.02, 0.32, 1, 0, 0); g.textAlign = wo; g.font = `${px}px ${fell}`; g.fillText(t, 0, 0); g.restore(); }; // aufrecht gesetzt und nach links geneigt
  // Küste und Hafenbecken mit Tiefenlinien
  const kuestenlinie = [[40, 640], [120, 610], [200, 626], [285, 590], [350, 600], [352, 672], [470, 676], [474, 596], [560, 604], [566, 690], [690, 694], [694, 612], [790, 604], [880, 640], [960, 610], [1050, 652], [1160, 622]]; for (let k = 1; k < 5; k++) { g.globalAlpha = 0.42 - k * 0.08; zug(kuestenlinie.map(([x, y]) => [x, y + k * 13]), 1.8); } g.globalAlpha = 1; g.save(); g.beginPath(); kuestenlinie.forEach(([x, y], i) => g[i ? 'lineTo' : 'moveTo'](x, y)); g.lineTo(1160, 40); g.lineTo(40, 40); g.closePath(); g.fillStyle = 'rgba(214,190,130,.35)'; g.fill(); g.restore(); zug(kuestenlinie, 4.5);
  // Häuser am Hafen und auf dem Hang
  const haus = (x, y, b, h, d) => { g.save(); g.fillStyle = r() < 0.5 ? 'rgba(168,70,52,.32)' : 'rgba(60,80,130,.2)'; g.beginPath(); g.moveTo(x - 5, y - h); g.lineTo(x + b / 2, y - h - d); g.lineTo(x + b + 5, y - h); g.closePath(); g.fill(); g.restore(); zug([[x, y], [x, y - h], [x + b, y - h], [x + b, y]], 2.4); zug([[x - 5, y - h], [x + b / 2, y - h - d], [x + b + 5, y - h]], 2.6); zug([[x + b * 0.4, y - h * 0.45], [x + b * 0.4, y - h * 0.72], [x + b * 0.68, y - h * 0.72], [x + b * 0.68, y - h * 0.45]], 1.5, true); };
  for (const [y, x0, x1] of [[400, 80, 330], [470, 70, 350], [545, 90, 340], [330, 120, 330], [412, 880, 1110], [486, 870, 1120], [560, 880, 1110], [336, 900, 1090]]) for (let x = x0; x < x1 - 40; x += 54 + r() * 20) haus(x, y + r() * 12, 34 + r() * 14, 26 + r() * 12, 14 + r() * 10);
  // Der schiefe Turm, Schiffe, Möwen
  g.save(); g.translate(395, 560); g.rotate(0.13); zug([[-24, 0], [-22, -190], [22, -190], [24, 0]], 3.4); zug([[-32, -190], [0, -250], [32, -190], [-32, -190]], 3.4); zug([[-9, -150], [-9, -172], [9, -172], [9, -150]], 2, true); for (let i = 0; i < 6; i++) zug([[-22, -20 - i * 22], [22, -24 - i * 22]], 1.2); g.restore();
  for (const [x, y, q] of [[410, 725, 1], [628, 742, 0.8], [900, 745, 1.15], [190, 720, 0.75]]) { g.save(); g.translate(x, y); g.scale(q, q); zug([[-34, -6], [-24, 12], [26, 12], [38, -8], [-34, -6]], 2.6); zug([[0, -6], [0, -62]], 2.6); zug([[3, -58], [28, -16], [3, -14]], 2.2, true); g.restore(); } for (const [x, y] of [[510, 150], [560, 128], [820, 172], [300, 190]]) { g.lineWidth = 2; g.beginPath(); g.arc(x - 9, y, 9, 3.5, 6.1); g.arc(x + 9, y, 9, 3.3, 5.9); g.stroke(); }
  // Bastians Haus, aufgeschnitten: Innen sitzt jemand am Zeichentisch
  g.fillStyle = '#fbf6e6'; g.fillRect(505, 250, 300, 310); g.fillStyle = 'rgba(168,70,52,.42)'; g.beginPath(); g.moveTo(480, 254); g.lineTo(655, 140); g.lineTo(830, 254); g.closePath(); g.fill(); g.fillStyle = blau; zug([[505, 560], [505, 252], [805, 252], [805, 560], [505, 560]], 5); zug([[480, 254], [655, 140], [830, 254], [480, 254]], 5); zug([[735, 190], [735, 138], [768, 138], [768, 212]], 3.6); for (let i = 0; i < 3; i++) { g.lineWidth = 2; g.beginPath(); g.arc(760 + i * 13, 118 - i * 20, 9 + i * 4, 0, 7); g.stroke(); }
  zug([[600, 470], [762, 432]], 5); zug([[622, 466], [610, 556]], 4); zug([[740, 440], [752, 556]], 4); zug([[640, 456], [730, 434], [736, 446], [648, 468]], 2, true); // Tisch und Blatt
  zug([[532, 556], [540, 498], [594, 498], [600, 556]], 3.4); zug([[534, 498], [530, 420]], 3.4); // Stuhl
  g.lineWidth = 3.6; g.beginPath(); g.arc(582, 372, 25, 0, 7); g.stroke(); zug([[562, 356], [560, 342], [574, 348], [584, 336], [594, 348], [606, 346], [604, 362]], 3); g.beginPath(); g.arc(590, 370, 2.6, 0, 7); g.arc(602, 370, 2.6, 0, 7); g.fill(); g.lineWidth = 2; g.beginPath(); g.arc(596, 380, 6, 0.3, 2.4); g.stroke();
  g.fillStyle = 'rgba(168,55,47,.6)'; g.beginPath(); g.moveTo(560, 402); g.lineTo(604, 402); g.lineTo(604, 494); g.lineTo(552, 494); g.closePath(); g.fill(); g.fillStyle = blau; zug([[560, 400], [552, 496], [606, 496], [604, 400]], 3.4, true); zug([[582, 404], [580, 492]], 2); for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(590, 424 + i * 24, 2.6, 0, 7); g.fill(); } zug([[600, 414], [636, 440], [676, 444]], 4); zug([[676, 446], [690, 420]], 3); zug([[600, 494], [622, 508], [618, 552], [636, 554]], 4);
  zug([[660, 300], [660, 350], [720, 350], [720, 300]], 3, true); zug([[690, 300], [690, 350]], 2); zug([[660, 325], [720, 325]], 2);
  // Beschriftung und Pfeil
  hand('Kleckerhaven', 250, 122, 62); hand('nach der Natur', 246, 158, 25); hand(z.ausgang === 'ausreden' ? 'Bastian, frei erfunden' : 'Bastian, vorläufig', 990, 226, 38); zug([[905, 240], [840, 300], [700, 366], [626, 376]], 2.6); zug([[644, 362], [622, 376], [646, 386]], 2.6); hand('Turm, soll so', 420, 290, 22); hand('Hafen', 520, 790, 30); hand('zu Hause (seins)', 655, 592, 26);
  // Noch feucht: glänzende Tropfen und eine Spur vom Ärmel
  for (const [x, y, q] of [[1086, 262, 11], [1108, 284, 5], [1070, 290, 4], [868, 238, 4]]) { g.fillStyle = blau; g.beginPath(); g.ellipse(x, y, q, q * 0.86, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(200,215,255,.8)'; g.beginPath(); g.ellipse(x - q * 0.3, y - q * 0.32, q * 0.28, q * 0.18, -0.6, 0, 7); g.fill(); } g.strokeStyle = 'rgba(35,44,92,.13)'; g.lineWidth = 26; g.beginPath(); g.moveTo(1010, 236); g.quadraticCurveTo(1080, 262, 1150, 250); g.stroke();
  g.strokeStyle = blau; g.lineWidth = 2.6; g.strokeRect(26, 26, B - 52, H - 52); return c;
}
// modus: null zum Ansehen, sonst die Arbeit, die ansteht
export function vorbereiten(z, modus) {
  if (modus === 'heimat') { eisen = null; blatt = zeichneHeimat(z); klecksBild = document.createElement('canvas'); kohleBild = document.createElement('canvas'); for (const c of [klecksBild, kohleBild]) { c.width = B; c.height = H; } return; }
  eisen = null; const tuer = modus === 'tuer'; linie = tuer ? tuerPunkt : bz; blatt = tuer ? zeichneHaus() : zeichneBlatt(z); maske = null; luecken = []; if (tuer) for (let i = 0; i < 4; i++) luecken.push([0.1, 0.35, 0.65, 0.9].map((q) => tuerPunkt((i + q) / 4))); else for (let i = 1; i < TEILE; i += 2) luecken.push([0.2, 0.5, 0.8].map((q) => bz((i + q) / TEILE))); kohleBild = document.createElement('canvas'); kohleBild.width = B; kohleBild.height = H; klecksBild = document.createElement('canvas'); klecksBild.width = B; klecksBild.height = H; rest = 1; eisen = null;
  if (modus === 'kaff' || modus === 'tee') { blatt = zeichneSee(z, modus); linie = tPunkt; luecken = modus === 'tee' ? [0, 0.5].map((a) => [0.06, 0.25, 0.44].map((q) => tPunkt(a + q))) : []; if (modus === 'kaff') { const g = klecksBild.getContext('2d', { willReadFrequently: true }); for (let i = 0; i < 4; i++) buchstabe(g, WORT[i], i); reste = [0, 1, 2, 3].map((i) => ({ voll: Math.max(1, tinte(i)), da: true })); } return; }
  if (modus === 'buegeln') { blatt = zeichneBlatt(z, true); falten = Array.from({ length: FALTEN }, (_, i) => i); eisen = { x: KN + 120, y: 120 }; tuch(); return; }
  if (z.felsWeg || tuer) return;
  const g = klecksBild.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#0c0d15'; kleckspfad(g, KL.x, KL.y, 40); g.fill(); [[-66, 20, 8], [62, -26, 9], [50, 40, 6], [-48, -40, 5], [78, 10, 4]].forEach(([x, y, r]) => { g.beginPath(); g.arc(KL.x + x, KL.y + y, r, 0, 7); g.fill(); });
  g.fillStyle = 'rgba(150,170,220,.5)'; g.beginPath(); g.ellipse(KL.x - 13, KL.y - 15, 9, 5, -0.6, 0, 7); g.fill();
  maske = zaehle();
}
function zaehle() { const d = klecksBild.getContext('2d').getImageData(KL.x - 90, KL.y - 70, 180, 140).data; let n = 0; for (let i = 3; i < d.length; i += 16) if (d[i] > 90) n++; return n; }
const tinte = (i) => { const d = klecksBild.getContext('2d').getImageData(BX(i) - 50, BY - 75, 100, 160).data; let n = 0; for (let k = 3; k < d.length; k += 16) if (d[k] > 60) n++; return n; };
// Welcher Buchstabe liegt unter dem Finger? -1 = keiner
export const amBuchstaben = (p) => (Math.abs(p.y - BY) > 95 ? -1 : WORT.findIndex((_, i) => Math.abs(p.x - BX(i)) < 50));
export const wort = WORT, buchstabenOrt = (i) => ({ x: BX(i), y: BY });
// Reibt an K, A, F und F und liefert, wie viele davon noch zu lesen sind
export function reibeWort(a, b) {
  const g = klecksBild.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 44; g.strokeStyle = 'rgba(0,0,0,.8)'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + 0.01, b.y); g.stroke(); g.globalCompositeOperation = 'source-over';
  reste.forEach((r, i) => { if (r.da && tinte(i) / r.voll < 0.35) { r.da = false; g.clearRect(BX(i) - 50, BY - 95, 100, 200); } }); return reste.filter((r) => r.da).length;
}
export function male(ziel) { const g = ziel.getContext('2d'); g.drawImage(blatt, 0, 0); g.drawImage(klecksBild, 0, 0); g.drawImage(kohleBild, 0, 0); if (eisen) buegeleisen(g, eisen); }
// Das feuchte Tuch auf dem Knick: Wo das Eisen war, ist es trocken und das Papier darunter glatt
function tuch() {
  const g = klecksBild.getContext('2d'), x = KN - 190, b = 380, y = 34, h = H - 68; g.clearRect(0, 0, B, H); g.save(); g.shadowColor = 'rgba(40,20,5,.5)'; g.shadowBlur = 16; g.shadowOffsetY = 5; g.fillStyle = 'rgba(226,222,208,.8)'; g.fillRect(x, y, b, h); g.restore(); g.strokeStyle = 'rgba(120,100,70,.13)'; g.lineWidth = 1; for (let i = 0; i < b; i += 7) { g.beginPath(); g.moveTo(x + i, y); g.lineTo(x + i, y + h); g.stroke(); } for (let i = 0; i < h; i += 7) { g.beginPath(); g.moveTo(x, y + i); g.lineTo(x + b, y + i); g.stroke(); }
  g.strokeStyle = 'rgba(120,95,60,.55)'; g.lineWidth = 2.5; g.setLineDash([12, 7]); g.strokeRect(x + 9, y + 9, b - 18, h - 18); g.setLineDash([]); const hoch = (H - 124) / FALTEN;
  for (let i = 0; i < FALTEN; i++) { const Y = faltenY(i), offen = falten.includes(i), v = g.createLinearGradient(KN - 46, 0, KN + 46, 0); if (offen) { v.addColorStop(0, 'rgba(70,40,10,0)'); v.addColorStop(0.46, 'rgba(70,40,10,.42)'); v.addColorStop(0.5, 'rgba(50,28,8,.72)'); v.addColorStop(0.55, 'rgba(255,252,240,.95)'); v.addColorStop(1, 'rgba(255,252,240,0)'); } else { v.addColorStop(0, 'rgba(255,250,232,0)'); v.addColorStop(0.5, 'rgba(255,250,232,.6)'); v.addColorStop(1, 'rgba(255,250,232,0)'); } g.fillStyle = v; g.fillRect(KN - 46, Y - hoch / 2, 92, hoch + 0.5); }
}
function buegeleisen(g, { x, y }) { // von oben gesehen, die Spitze zeigt nach unten
  g.save(); g.translate(x, y); for (let i = 0; i < 5; i++) { const a = g.createRadialGradient(-50 + i * 25, -92 - i % 2 * 22, 2, -50 + i * 25, -92 - i % 2 * 22, 34); a.addColorStop(0, 'rgba(255,255,255,.5)'); a.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = a; g.fillRect(-100, -160, 200, 120); }
  g.shadowColor = 'rgba(30,15,5,.55)'; g.shadowBlur = 14; g.shadowOffsetY = 7; g.fillStyle = '#343a47'; g.strokeStyle = '#14161c'; g.lineWidth = 4; g.beginPath(); g.moveTo(-42, -62); g.lineTo(42, -62); g.quadraticCurveTo(54, 14, 0, 74); g.quadraticCurveTo(-54, 14, -42, -62); g.fill(); g.shadowColor = 'transparent'; g.stroke(); g.strokeStyle = 'rgba(255,140,60,.75)'; g.lineWidth = 3; g.beginPath(); g.moveTo(-36, -54); g.quadraticCurveTo(-46, 12, 0, 63); g.quadraticCurveTo(46, 12, 36, -54); g.stroke();
  g.strokeStyle = '#2c190b'; g.lineWidth = 24; g.lineCap = 'round'; g.beginPath(); g.moveTo(0, -40); g.lineTo(0, 22); g.stroke(); g.strokeStyle = '#8a5a30'; g.lineWidth = 17; g.stroke(); g.restore();
}
export const amKnick = (p) => Math.abs(p.x - KN) < 85;
export const knickPunkte = (n = 24) => Array.from({ length: n + 1 }, (_, i) => [KN, 50 + (H - 100) * i / n]);
// Fährt mit dem Eisen von a nach b, liefert die Zahl der noch geknickten Stücke
export function buegle(a, b) { const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) / 12)); eisen = { x: b.x, y: b.y }; for (let k = 0; k <= n; k++) { const x = a.x + (b.x - a.x) * k / n, y = a.y + (b.y - a.y) * k / n; if (Math.abs(x - KN) < 62) falten = falten.filter((i) => Math.abs(faltenY(i) - y) > 34); } tuch(); return falten.length; }
// Reibt von a nach b, liefert den Rest des Kleckses (1 = ganz, 0 = weg)
export function reibe(a, b) { const g = klecksBild.getContext('2d'); g.globalCompositeOperation = 'destination-out'; g.lineCap = 'round'; g.lineWidth = 34; g.strokeStyle = 'rgba(0,0,0,.75)'; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x + 0.01, b.y); g.stroke(); g.globalCompositeOperation = 'source-over'; rest = zaehle() / Math.max(1, maske); return rest; }
export function raeumeRest() { klecksBild.getContext('2d').clearRect(0, 0, B, H); }
export const amKlecks = (p) => Math.hypot(p.x - KL.x, p.y - KL.y) < 95;
export const klecksOrt = KL;
// Zeichnet mit Kohle von a nach b, liefert die Zahl der noch offenen Lücken
export function zeichne(a, b) {
  const g = kohleBild.getContext('2d'), l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.max(1, Math.ceil(l / 3)); g.fillStyle = 'rgba(16,13,14,.5)';
  for (let i = 0; i <= n; i++) { const x = a.x + (b.x - a.x) * i / n, y = a.y + (b.y - a.y) * i / n; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x + (Math.random() - 0.5) * 5, y + (Math.random() - 0.5) * 5, 1 + Math.random() * 2.4, 0, 7); g.fill(); } luecken = luecken.map((q) => q.filter(([u, v]) => Math.hypot(u - x, v - y) > 30)); }
  return luecken.filter((q) => q.length).length;
}
export const amPfad = (p) => { for (let i = 0; i <= 80; i++) { const [x, y] = linie(i / 80); if (Math.hypot(p.x - x, p.y - y) < 48) return true; } return false; };
export const pfadPunkte = (n = 24) => Array.from({ length: n + 1 }, (_, i) => linie(i / n));
