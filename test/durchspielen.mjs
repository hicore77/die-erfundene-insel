// Spielt alle vier Verläufe im echten Browser mit Klicks (PC) und Berührungen (iPad, Handy) von Anfang bis Ende durch.
// Die Bildschleife steht still, der Test stellt die Spieluhr. Aufruf: node test/durchspielen.mjs [pc|ipad|handy|handyquer] [--bilder]
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { starte } from '../werkzeug/server.mjs';

const geraete = { pc: { w: 1280, h: 800, g: 'mittel' }, ipad: { w: 820, h: 1180, touch: true, g: 'mittel' }, handy: { w: 390, h: 844, touch: true, g: 'niedrig' }, handyquer: { w: 844, h: 390, touch: true, g: 'niedrig' } };
const wunsch = process.argv.slice(2).filter((a) => geraete[a]), bilder = process.argv.includes('--bilder');
const programm = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p));
const server = await starte(0), adresse = `http://localhost:${server.address().port}/?test&webgl`;
const browser = await chromium.launch({ executablePath: programm, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
if (bilder) fs.mkdirSync('test/bilder', { recursive: true });

async function spiele(name) {
  const g = geraete[name], k = await browser.newContext({ viewport: { width: g.w, height: g.h }, hasTouch: !!g.touch, isMobile: !!g.touch }), p = await k.newPage(), fehler = [];
  p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => m.type() === 'error' && fehler.push(m.text())); p.on('response', (r) => r.status() >= 400 && fehler.push(r.status() + ' ' + r.url()));
  const pruefe = (x, t) => { if (!x) throw new Error(`${name}: ${t}`); };
  const uhr = (s = 1) => p.evaluate((n) => { for (let i = 0; i < n; i++) __spiel.schritt(0.05); }, Math.round(s * 20)).then(() => p.evaluate(() => new Promise((r) => setTimeout(r, 0))));
  const tippe = (x, y) => (g.touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
  const druecke = async (s) => { const e = typeof s === 'string' ? p.locator(s) : s; if (g.touch) await e.tap({ timeout: 30000 }); else await e.click({ timeout: 30000 }); };
  const bild = async (t) => { if (!bilder) return; await p.evaluate(() => __spiel.male()); await p.screenshot({ path: `test/bilder/${name}-${t}.png`, timeout: 60000 }); };
  const sichtbar = (s) => p.locator(s).isVisible();
  const imBild = async (s) => { const b = await p.locator(s).boundingBox(); pruefe(b && b.x >= -1 && b.y >= -1 && b.x + b.width <= g.w + 1 && b.y + b.height <= g.h + 1, `${s} ragt aus dem Bild ${JSON.stringify(b)}`); };

  // Gespräche mit Klicks weiterblättern, Antworten nach Wortlaut wählen
  async function bisRuhe(antworten = [], beiText) {
    for (let i = 0; i < 400; i++) {
      await uhr(0.25);
      if (await sichtbar('#wahl')) { const a = antworten.shift(); pruefe(a, 'unerwartete Auswahl: ' + await p.textContent('#wahl')); await imBild('#wahl'); if (beiText) await beiText('wahl'); await druecke(p.locator('#wahl button', { hasText: a })); continue; }
      if (await sichtbar('#rede')) { await imBild('#rede'); if (beiText) await beiText(await p.textContent('#rede p')); await druecke('#rede'); continue; }
      if (await sichtbar('#ende') || await sichtbar('#kartenblick') || !(await p.evaluate(() => __spiel.beschaeftigt))) { pruefe(!antworten.length, 'Antworten blieben übrig: ' + antworten); return; }
    }
    pruefe(false, 'kommt nicht zur Ruhe');
  }
  // wischt über das Bild, bis sich der Blick um den Winkel gedreht hat
  const wische = async (w) => { const l = -w / 2 * Math.min(g.w, 900); await p.evaluate(async ([a, d, yy]) => { const c = document.getElementById('bild'), e = (t, x, z) => z.dispatchEvent(new PointerEvent(t, { clientX: x, clientY: yy, buttons: 1, bubbles: true, pointerType: 'touch' })); e('pointerdown', a, c); for (let i = 1; i <= 6; i++) e('pointermove', a + d * i / 6 + Math.sign(d) * 13, c); await new Promise((r) => setTimeout(r, 100)); e('pointerup', a + d, c); }, [g.w / 2 - l / 2, l, g.h * 0.12 + 40]); await uhr(1); };
  // sucht einen Bildpunkt, an dem das Ding wirklich anklickbar ist; schwenkt notfalls durch Wischen
  async function finde(id) {
    for (const neben of [null, 0, 0.18, -0.18, 0.35, -0.35]) {
      if (neben !== null) await wische(neben + await p.evaluate((d) => { const z = __spiel.welt.ziele[d], o = z.netz.position.clone(), k = __spiel.kam.position; if (d === 'meer') o.set(-26, 4, -78); else z.netz.getWorldPosition(o); const w = Math.atan2(o.x - k.x, k.z - o.z) - __spiel.blick; return Math.atan2(Math.sin(w), Math.cos(w)); }, id));
      const o = await p.evaluate((d) => { const m = __spiel.ort(d); let best = null; for (let y = 75; y < innerHeight - 95; y += 9) for (let x = 12; x < innerWidth - 10; x += 9) if (__spiel.treffer(x, y) === d && document.elementFromPoint(x, y)?.id === 'bild') { const q = Math.hypot(x - m.x, y - m.y); if (!best || q < best.q) best = { x, y, q }; } return best; }, id);
      if (o) return o;
    }
    pruefe(false, id + ' ist nirgends anklickbar');
  }
  const nimmAusTasche = async (d) => { if (!(await sichtbar('#tasche'))) await druecke('#k-tasche'); await imBild('#tasche'); await druecke(`#tasche [data-ding=${d}]`); };
  async function mach(id, was, antworten, beiText) { // was: 0 Ansehen, 1 Handlung, sonst Gegenstand
    if (typeof was === 'string') { await nimmAusTasche(was); await druecke('#k-tasche'); }
    const o = await finde(id); await tippe(o.x, o.y);
    if (typeof was === 'number') { if (!(await sichtbar('#blase'))) console.log(name, 'keine Blase', id, JSON.stringify(o), await p.evaluate(([x, y]) => [__spiel.treffer(x, y), document.elementFromPoint(x, y)?.outerHTML.slice(0, 80), __spiel.beschaeftigt], [o.x, o.y])); await imBild('#blase'); await druecke(p.locator('#blase button').nth(was)); }
    await bisRuhe(antworten, beiText);
  }
  const dinge = () => p.evaluate(() => __spiel.zustand.dinge.join());
  const merker = () => p.evaluate(() => __spiel.zustand.merker);
  async function insDorf(antwort, zahl, weg = 'weg') {
    pruefe((await merker())[weg + 'Frei'], 'Weg ist nicht frei'); await mach(weg, 1); await uhr(1); await bild('ende-' + antwort); pruefe(await sichtbar('#ende'), 'kein Ende');
    const l = await p.evaluate(() => __spiel.logbuch); pruefe(l.zuletzt === antwort && l.gesehen.length === zahl, 'Logbuch falsch ' + JSON.stringify(l));
  }

  await p.goto(`${adresse}&grafik=${g.g}`); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await bild('titel');
  await druecke('#titelknoepfe button'); await uhr(1); await p.waitForFunction(() => __spiel.pegel > 0.02, null, { timeout: 20000 }).catch(() => pruefe(false, 'keine Stimme zu hören')); await bisRuhe(); await uhr(2); await bild('strand');
  await druecke('#k-zeigen'); await uhr(0.2); await bild('zeigen'); pruefe(await p.locator('#marken i').count() >= 4, 'Zeigen zeigt zu wenig');
  await druecke('#k-hilfe'); await druecke(p.locator('#notiz button', { hasText: 'Deutlicher' })); await imBild('#notiz'); await bild('hilfe'); await druecke(p.locator('#notiz button', { hasText: 'Danke' }));

  // Zoomen: Mausrad oder zwei Finger, danach zurück
  const zoome = (f) => p.evaluate(([t, k]) => { const c = document.getElementById('bild'), X = innerWidth / 2, Y = innerHeight / 2; if (!t) { for (let i = 0; i < 6; i++) c.dispatchEvent(new WheelEvent('wheel', { deltaY: k > 1 ? -100 : 120, clientX: X, clientY: Y, bubbles: true, cancelable: true })); return; } const e = (n, id, d) => c.dispatchEvent(new PointerEvent(n, { pointerId: id, pointerType: 'touch', clientX: X + d, clientY: Y, buttons: 1, bubbles: true })), a = k > 1 ? 40 : 40 / k; e('pointerdown', 91, -a); e('pointerdown', 92, a); for (let i = 1; i <= 6; i++) { const d = a * (1 + (k - 1) * i / 6); e('pointermove', 91, -d); e('pointermove', 92, d); } e('pointerup', 91, 0); e('pointerup', 92, 0); }, [!!g.touch, f]);
  await zoome(2.4); await uhr(1); pruefe(await p.evaluate(() => __spiel.zoom.z) > 1.8, 'Heranzoomen geht nicht'); await bild('nah'); await zoome(0.2); await uhr(1); pruefe(await p.evaluate(() => __spiel.zoom.z) < 1, 'Herauszoomen geht nicht'); await bild('fern'); await p.evaluate(() => { __spiel.zoom.ziel = 1; }); await uhr(1);

  // Einmal ringsum: Der Blick lässt sich beliebig weit drehen, die Kompassrose bringt ihn zurück
  await wische(-2); await wische(-2); await wische(-2); await wische(-2); pruefe(Math.abs(await p.evaluate(() => __spiel.gedreht)) > 6.3, 'Rundumblick geht nicht ganz herum'); await imBild('#k-kompass'); await druecke('#k-kompass'); await uhr(3); pruefe(Math.abs(await p.evaluate(() => __spiel.blick)) < 0.12, 'Kompass bringt den Blick nicht zurück');
  // Späße: ansprechbar und ohne Wirkung auf den Spielstand
  const vorSpass = JSON.stringify([await merker(), await dinge()]); for (const s of ['krabbe', 'liege', 'flasche', 'berg']) { await mach(s, 1); if (s === 'krabbe') await mach(s, 1); await bild(s); } pruefe(JSON.stringify([await merker(), await dinge()]) === vorSpass, 'Spaß verändert den Spielstand'); await druecke('#k-kompass'); await uhr(3);

  // 1. Naturdenkmal
  let einmal = 0;
  await mach('fels', 1); await mach('enno', 1, ['Wo bin ich', 'Ich muss ins Dorf', 'Naturdenkmal'], async (t) => { if (!einmal++) { await uhr(1.5); await bild('enno'); } if (t === 'wahl' && einmal < 90 && (await p.textContent('#wahl')).includes('gekleckst')) { einmal = 99; await bild('wahl'); } });
  await uhr(1.5); await bild('denkmal'); await mach('kuno', 1, ['Welche Art', 'Bis später'], async (t) => { if (t.startsWith('Einlass')) { await uhr(1.2); await bild('kuno'); } });
  await mach('kartenrohr', 1); pruefe(await dinge() === 'karte', 'Karte fehlt'); pruefe(!(await sichtbar('#tasche')), 'Tascheninhalt ist ungefragt offen'); pruefe(!(await p.evaluate(() => __spiel.welt.daliegend('kartenrohr'))), 'Kartenrohr liegt noch am Strand'); await druecke('#k-tasche'); await imBild('#tasche'); await bild('tasche'); await druecke('#k-tasche');
  // Speichern und nach Neuladen fortsetzen
  await druecke('#k-menue'); await imBild('#menue .papier'); await bild('menue'); await druecke(p.locator('#menue button', { hasText: 'Sichern' }).first()); await druecke(p.locator('#menue button', { hasText: 'Weiterspielen' }));
  await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await druecke(p.locator('#titelknoepfe button', { hasText: 'Weiterspielen' })); await uhr(1);
  pruefe((await merker()).szene === 'denkmal' && await dinge() === 'karte', 'Spielstand nach Neuladen falsch');
  await mach('weg', 1); pruefe(!(await sichtbar('#ende')), 'Weg war ohne Karte offen');
  await mach('kuno', 'karte'); await insDorf('denkmal', 1);

  pruefe(await p.evaluate(() => __spiel.welt.spuren.naechste) > 40, 'keine Fußspuren');

  // 2. Reisefertig
  await druecke('#ende button'); await bisRuhe(); await mach('glocke', 1); await mach('enno', 1, ['Ich muss ins Dorf', 'so gut wie weg']); await uhr(1.5); await bild('koffer');
  await mach('fels', 1); await mach('glocke', 1); pruefe((await merker()).felsWeg, 'Fels noch da'); await insDorf('koffer', 2);

  // 3. Gekleckst
  await druecke('#ende button'); await bisRuhe(); await mach('kartenrohr', 1); await mach('kiste', 1); await mach('tonne', 'zwieback'); pruefe(await dinge() === 'karte,brot', 'Brotradierer fehlt: ' + await dinge());
  await nimmAusTasche('brot'); await nimmAusTasche('karte'); await bisRuhe(); pruefe(!(await sichtbar('#kartenblick')), 'Radieren war vor dem Geständnis möglich');
  await mach('enno', 1, ['Ich muss ins Dorf', 'gekleckst']); await nimmAusTasche('brot'); await nimmAusTasche('karte'); await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht'); await imBild('.kartenrahmen'); await imBild('#k-karte-zu'); await bild('karte');
  const r = await p.locator('#kartenbild').boundingBox(), kl = await p.evaluate(() => __spiel.klecks), s = r.width / 1200, zx = (x) => r.x + x * s, zy = (y) => r.y + y * s;
  await p.mouse.move(zx(kl.x - 60), zy(kl.y - 45)); await p.mouse.down(); for (let i = 0; i <= 10; i++) await p.mouse.move(zx(kl.x + (i % 2 ? 60 : -60)), zy(kl.y - 45 + i * 9), { steps: 5 }); await p.mouse.up();
  await uhr(1); await bisRuhe(); pruefe((await merker()).felsWeg, 'Fels nicht radiert'); await insDorf('klecks', 3);

  // 4. Umweg: gestrichelten Pfad auf der Karte nachziehen
  await druecke('#ende button'); await bisRuhe(); await mach('pfad', 1); pruefe(!(await sichtbar('#ende')), 'Pfad war gestrichelt begehbar'); await bild('pfad-gestrichelt'); await druecke('#k-hilfe'); await druecke(p.locator('#notiz button', { hasText: 'gestrichelte' })); await imBild('#notiz'); await druecke(p.locator('#notiz button', { hasText: 'Danke' }));
  await mach('feuer', 1); await mach('kartenrohr', 1); pruefe(await dinge() === 'kohle,karte', 'Kohle fehlt: ' + await dinge()); await mach('pfad', 'karte'); await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht');
  { const r = await p.locator('#kartenbild').boundingBox(), q = r.width / 1200, l = await p.evaluate(() => __spiel.pfadPunkte()); await p.mouse.move(r.x + l[0][0] * q, r.y + l[0][1] * q); await p.mouse.down(); for (const [i, [x, y]] of l.entries()) { await p.mouse.move(r.x + x * q, r.y + y * q, { steps: 2 }); if (i === 14) await bild('karte-pfad'); } await p.mouse.up(); }
  await uhr(1); await bisRuhe(); pruefe((await merker()).pfadFrei, 'Pfad nicht verbunden'); await insDorf('umweg', 4, 'pfad');

  // gesicherten Platz laden
  await druecke('#ende button'); await bisRuhe(); await druecke('#k-menue'); await druecke(p.locator('#menue button', { hasText: 'Laden' }).first()); await uhr(0.5); pruefe((await merker()).szene === 'denkmal' && !(await merker()).wegFrei, 'Platz 1 falsch geladen');
  pruefe(await p.evaluate(() => __spiel.stimmen) > 40, 'Figuren sprechen nicht: ' + await p.evaluate(() => __spiel.stimmen));
  pruefe(!fehler.length, 'Browserfehler: ' + fehler.join(' | ')); await k.close(); return name;
}

let schlecht = 0;
await Promise.all((wunsch.length ? wunsch : Object.keys(geraete)).map(async (n) => { const t = Date.now(); try { await spiele(n); console.log(`${n}: alle vier Verläufe bis zum Ende gespielt (${Math.round((Date.now() - t) / 1000)} s)`); } catch (e) { schlecht++; console.error('FEHLER', e.message.slice(0, 700)); } }));
await browser.close(); server.close(); process.exit(schlecht ? 1 : 0);
