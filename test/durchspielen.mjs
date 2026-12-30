// Spielt alle vier Wege vom Strand ins Dorf und dort alle drei Erklärungen für das Haus ohne Tür und am Kaffeesee und in Griets Lager je alle drei Antworten im echten Browser mit Klicks (PC) und Berührungen (iPad, Handy) von Anfang bis Ende durch.
// Die Bildschleife steht still, der Test stellt die Spieluhr. Aufruf: node test/durchspielen.mjs [pc|ipad|handy|handyquer] [1 bis 9] [--bilder]
// Durchgang 5 spielt eigene Ausreden mit einer nachgestellten KI durch, samt Nachfrage, Ausfall und Abbruch.
// Durchgang 6 lässt den weißen Fleck erfinden: mit Nachbessern, Neuladen, Hilfe bis zum Ziel, danach Ausfall, Abbruch und Umkehren.
// Durchgang 7 beginnt über die Abkürzung am Kaffeesee, löst ihn dreimal und lädt dazwischen neu.
// Durchgang 8 beginnt über die Abkürzung in Griets Lager und überquert die Schlucht auf alle drei Arten.
// Durchgang 9 spielt die drei Finale am Kreuz über die Abkürzung. Jeder andere Durchgang erreicht das Finale, das zu seinen Antworten gehört.
// Die Durchgänge laufen unabhängig voneinander; bis zu vier gleichzeitig
import { chromium } from 'playwright-core';
import fs from 'node:fs';
import { starte } from '../werkzeug/server.mjs';
import { vorrat } from '../src/daten/fleck.js';

const geraete = { pc: { w: 1280, h: 800, g: 'mittel' }, ipad: { w: 820, h: 1180, touch: true, g: 'mittel' }, handy: { w: 390, h: 844, touch: true, g: 'niedrig' }, handyquer: { w: 844, h: 390, touch: true, g: 'niedrig' } };
const wunsch = process.argv.slice(2).filter((a) => geraete[a]), teile = process.argv.slice(2).filter((a) => /^[1-9]$/.test(a)).map(Number), bilder = process.argv.includes('--bilder');
const programm = [process.env.CHROME, '/usr/bin/google-chrome', '/usr/bin/chromium'].find((p) => p && fs.existsSync(p));
const server = await starte(0), adresse = `http://localhost:${server.address().port}/?test&webgl`;
const browser = await chromium.launch({ executablePath: programm, args: ['--no-sandbox', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
if (bilder) fs.mkdirSync('test/bilder', { recursive: true });

async function spiele(name, teil) {
  const g = geraete[name], k = await browser.newContext({ viewport: { width: g.w, height: g.h }, hasTouch: !!g.touch, isMobile: !!g.touch }), p = await k.newPage(), fehler = [];
  p.on('pageerror', (e) => fehler.push(e.message)); p.on('console', (m) => m.type() === 'error' && fehler.push(m.text())); p.on('response', (r) => r.status() >= 400 && fehler.push(r.status() + ' ' + r.url()));
  const pruefe = (x, t) => { if (!x) throw new Error(`${name} ${teil}: ${t}`); };
  const uhr = (s = 1) => p.evaluate((n) => { for (let i = 0; i < n; i++) __spiel.schritt(0.05); }, Math.round(s * 20)).then(() => p.evaluate(() => new Promise((r) => setTimeout(r, 0))));
  const tippe = (x, y) => (g.touch ? p.touchscreen.tap(x, y) : p.mouse.click(x, y));
  const druecke = async (s) => { const e = typeof s === 'string' ? p.locator(s) : s; if (g.touch) await e.tap({ timeout: 30000 }); else await e.click({ timeout: 30000 }); };
  const bild = async (t) => { if (!bilder) return; await p.evaluate(() => __spiel.male()); await p.screenshot({ path: `test/bilder/${name}-${t}.png`, timeout: 60000 }); };
  const sichtbar = (s) => p.locator(s).isVisible();
  const imBild = async (s) => { const b = await p.locator(s).boundingBox(); pruefe(b && b.x >= -1 && b.y >= -1 && b.x + b.width <= g.w + 1 && b.y + b.height <= g.h + 1, `${s} ragt aus dem Bild ${JSON.stringify(b)}`); };

  // Gespräche mit Klicks weiterblättern, Antworten nach Wortlaut wählen
  async function bisRuhe(antworten = [], beiText) {
    for (let i = 0; i < 600; i++) {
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
      if (neben !== null) await wische(neben + await p.evaluate((d) => { const z = __spiel.welt.ziele[d], o = z.netz.position.clone(), k = __spiel.kam.position; if (z.marke) o.set(...z.marke); else z.netz.getWorldPosition(o); const w = Math.atan2(o.x - k.x, k.z - o.z) - __spiel.blick; return Math.atan2(Math.sin(w), Math.cos(w)); }, id));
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
  // Der neue Ort wird hinter dem Vorhang aufgebaut, das dauert ohne Grafikkarte etwas
  async function insDorf(antwort, zahl, weg = 'weg') {
    pruefe((await merker())[weg + 'Frei'], 'Weg ist nicht frei'); const o = await finde(weg); await tippe(o.x, o.y); await druecke(p.locator('#blase button').nth(1));
    for (let i = 0; i < 60 && !(await sichtbar('#vorhang')); i++) await uhr(0.25); pruefe(await sichtbar('#vorhang'), 'kein Vorhang'); await uhr(1); await bild('vorhang-' + antwort);
    await p.waitForFunction(() => { for (let i = 0; i < 4; i++) __spiel.schritt(0.05); return __spiel.welt?.name === 'dorf' && !__spiel.laedt && document.getElementById('vorhang').hidden; }, null, { timeout: 90000, polling: 60 });
    await uhr(1.5); await bild('ankunft-' + antwort); await bisRuhe(); await uhr(2.5); await bild('dorf-' + antwort);
    const l = await p.evaluate(() => __spiel.logbuch); pruefe(l.zuletzt === antwort && l.gesehen.filter((k) => ['denkmal', 'koffer', 'klecks', 'umweg'].includes(k)).length === zahl, 'Logbuch falsch ' + JSON.stringify(l)); pruefe((await merker()).route === weg.replace('pfad', 'umweg'), 'falsche Ankunft');
  }
  // Zwischen Dorf und See geht es hin und her, jedes Mal hinter dem Vorhang
  const reise = async (id, ziel) => {
    const o = await finde(id); await tippe(o.x, o.y); await druecke(p.locator('#blase button').nth(1)); for (let i = 0; i < 80 && !(await sichtbar('#vorhang')); i++) await uhr(0.25); pruefe(await sichtbar('#vorhang'), 'kein Vorhang nach ' + ziel); await amOrt(ziel);
  };
  const amOrt = async (ziel) => { await p.waitForFunction((z) => { for (let i = 0; i < 4; i++) __spiel.schritt(0.05); return __spiel.welt?.name === z && !__spiel.laedt && document.getElementById('vorhang').hidden; }, ziel, { timeout: 90000, polling: 60 }); await uhr(1.5); await bild('an-' + ziel); await bisRuhe(); await uhr(2); };
  // Eine der drei Antworten auf „Warum wohne ich in Kaffee?“, danach das Rätsel dazu samt Wegen ins Dorf
  async function amSee(antwort) {
    await bild('see'); await mach('uferweg', 1); pruefe(!(await sichtbar('#ende')), 'Der Arm lässt Bastian vorbei'); let n = 0;
    await mach('hier', 1, ['Dürfte ich', { heilwasser: 'Heilwasser', tee: 'eigentlich Tee', tasse: 'meine Tasse' }[antwort]], async (t) => { if (t.startsWith('Hier Ungeheuer, sehr')) { await uhr(1); await bild('see-hier'); } else if (t === 'wahl' && n++ === 1) await bild('see-frage'); });
    pruefe((await merker()).see === antwort, 'Antwort nicht gemerkt'); await uhr(2.5); await bild('see-' + antwort);
    if (antwort === 'heilwasser') { await mach('gaeste', 1); await mach('kurschild', 1); pruefe((await dinge()).includes('oeffnung'), 'Schild fehlt'); await reise('dorfweg', 'dorf'); await mach('nachtschild', 1); await bild('dorf-schildtausch'); pruefe((await dinge()).includes('nachtruhe'), 'Kein Schildertausch'); await reise('griet', 'see'); await mach('kurschild', 'nachtruhe'); }
    if (antwort === 'tee') { await reise('dorfweg', 'dorf'); await mach('kamille', 1); pruefe(!(await dinge()).includes('kamille'), 'Kamille ohne Suppe'); await mach('hedda', 1, ['Teller Suppe', 'schaue mich noch um']); await mach('kamille', 1); await mach('waescheleine', 1); await bild('dorf-waesche'); await nimmAusTasche('kamille'); await nimmAusTasche('tuch'); await bisRuhe(); pruefe((await dinge()).includes('teebeutel'), 'Teebeutel fehlt: ' + await dinge()); await reise('griet', 'see'); await mach('see', 'teebeutel'); }
    if (antwort === 'tasse') {
      const d = await dinge(), brot = d.includes('brot'), kohle = d.includes('kohle'); if (!brot || !kohle) { await mach('see', 'karte'); if (!brot) pruefe(!(await sichtbar('#kartenblick')), 'Radieren ging ohne Brot'); else await reibeWeg(); await reise('dorfweg', 'dorf'); if (!brot) await mach('hedda', 1, ['Weiches aus Brot', 'schaue mich noch um']); if (!kohle) await mach('herd', 1); await reise('griet', 'see'); }
      if (!(await merker()).kaff) { await mach('see', 'karte'); await reibeWeg(); } await uhr(1); await bild('see-eesee'); await mach('see', 'kohle'); await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht zum Schreiben'); const l = await p.evaluate(() => __spiel.pfadPunkte()); await ziehe(l.slice(0, 12), 4); await p.mouse.up(); await bild('karte-tee'); await ziehe(l.slice(12), 4); await p.mouse.up(); await uhr(1.2); await bisRuhe();
    }
    pruefe((await merker()).seeFrei, 'Hier schläft nicht: ' + antwort); await uhr(3); await bild('see-schlaf-' + antwort); await mach('hier', 1);
  }
  const reibeWeg = async () => {
    await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht zum Radieren'); await imBild('.kartenrahmen'); await bild('karte-kaff');
    for (let i = 0; i < 4; i++) { const m = await p.evaluate((k) => __spiel.buchstabe(k), i); await ziehe(Array.from({ length: 13 }, (_, k) => [m.x + (k % 2 ? 40 : -40), m.y - 72 + k * 12]), 4); await p.mouse.up(); } await uhr(1.2); await bisRuhe(); pruefe((await merker()).kaff, 'KAFF steht noch da');
  };
  // Eine der drei Antworten auf „Warum hört der Weg auf?“, danach das Rätsel dazu
  async function amLager(antwort) {
    await bild('lager'); await mach('kreuzweg', 1); pruefe(!(await sichtbar('#ende')), 'Schlucht ist von selbst offen'); let n = 0;
    await mach('griet', 1, ['Gehen wir', { bruecke: 'noch eine Brücke', faehre: 'verkehrt eine Fähre', hosentasche: 'in meiner Hosentasche' }[antwort]], async (t) => { if (t === 'wahl' && n++ === 1) await bild('lager-frage'); });
    pruefe((await merker()).knick === antwort, 'Antwort nicht gemerkt'); await uhr(2.5); await bild('lager-' + antwort);
    const hat = async (x) => (await dinge()).split(',').includes(x), kohle = async () => { if (!(await hat('kohle'))) await mach('feuer', 1); pruefe(await hat('kohle'), 'Kohle fehlt'); };
    if (antwort === 'bruecke') { await mach('bruecke', 1); pruefe(!(await sichtbar('#ende')), 'Brücke ohne Abnahme offen'); await mach('bodo', 1, ['abgenommen', 'nicht aufhalten']); pruefe(await hat('antrag'), 'Antrag fehlt'); await reise('dorfweg', 'dorf'); await mach('briefkasten', 'antrag'); pruefe((await merker()).ennoDa, 'Enno kommt nicht'); await bild('dorf-antrag'); await reise('griet', 'lager'); pruefe((await merker()).gemessen, 'Enno misst nicht'); await bild('lager-enno'); await kohle(); await mach('bauplan', 'kohle', undefined, async (t) => { if (t.startsWith('Ein Wort davor')) { await uhr(1); await bild('lager-bauplan'); } }); }
    if (antwort === 'faehre') { await mach('gondel', 1); await mach('plane', 1); await kohle(); await nimmAusTasche('kohle'); await nimmAusTasche('segeltuch'); await bisRuhe(); pruefe(await hat('horizont'), 'Horizont fehlt: ' + await dinge()); await mach('gondel', 'horizont'); await uhr(1.5); await bild('lager-horizont'); if (!(await hat('zwieback'))) await mach('proviant', 1); await mach('fiete', 'zwieback'); }
    if (antwort === 'hosentasche') { await reise('dorfweg', 'dorf'); await mach('hedda', 1, ['Bügeleisen leihen', 'schaue mich noch um']); pruefe(await hat('eisen'), 'Eisen fehlt'); await uhr(1); await bild('dorf-eisen'); await reise('griet', 'lager'); await mach('feuer', 'eisen'); await mach('plane', 1); await mach('kartentisch', 1); pruefe(!(await sichtbar('#kartenblick')), 'Bügeln ging mit trockenem Tuch'); await mach('regenfass', 'segeltuch'); await mach('kartentisch', 'karte'); await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht zum Bügeln'); await imBild('.kartenrahmen'); await bild('karte-buegeln'); const l = await p.evaluate(() => __spiel.knickPunkte()); await ziehe(l.slice(0, 13), 3); await bild('karte-dampf'); await p.mouse.up(); await ziehe(l.slice(12), 3); await p.mouse.up(); await uhr(1.4); await bisRuhe(); }
    pruefe((await merker()).knickFrei, 'Schlucht ist noch zu: ' + antwort); await uhr(3); await bild('lager-frei-' + antwort);
  }
  // Das Kreuz: Welches der drei Finale kommt, haben die Antworten davor entschieden. Danach die Truhe, die fremde Karte und das Schlussblatt
  async function amKreuz(ausgang, spass) {
    const hat = async (x) => (await dinge()).split(',').includes(x), los = ['Alle bereit'], z = await merker(); pruefe(z.ausgang === ausgang, 'falsches Finale: ' + z.ausgang); await bild('kreuz-' + ausgang);
    if (spass) { const vor = JSON.stringify([z, await dinge()]); for (const s of ['krabbe', 'stumpf', 'hocker', 'palme', 'schiff', 'rueckweg', 'truhe', 'kreuz']) if (s !== 'krabbe' || ausgang !== 'gestaendnisse') await mach(s, 1, s === 'kreuz' && ausgang === 'gestaendnisse' ? ['Noch nicht'] : undefined); pruefe(JSON.stringify([await merker(), await dinge()]) === vor, 'Spaß am Kreuz verändert den Spielstand'); await druecke('#k-kompass'); await uhr(3); }
    const kohle = async () => { if (!(await hat('kohle'))) await mach('feuerstelle', 1); pruefe(await hat('kohle'), 'Kohle fehlt am Kreuz'); }, block = async (satz) => { await mach('zettel', 1); pruefe(await hat('block'), 'Block fehlt'); await kohle(); await nimmAusTasche('kohle'); await nimmAusTasche('block'); await bisRuhe([satz]); };
    if (ausgang === 'ausreden') {
      await mach('strich', 1, ['Balken da wegheben', 'gibt es einen Schalter', 'gleich wieder da']); await mach('schild', 1); pruefe(await hat('brett'), 'Schild fehlt am Kreuz'); await kohle(); await nimmAusTasche('kohle'); await nimmAusTasche('brett'); await bisRuhe(); pruefe(await hat('schalter'), 'Beschwerdeschild fehlt');
      await mach('kreuz', 'schalter'); pruefe((await merker()).schlange && !(await merker()).kreuzFrei, 'keine Schlange'); await uhr(2); await bild('kreuz-schlange'); await block('Der Reihe nach'); await mach('strich', 'nummern'); pruefe(!(await merker()).kreuzFrei, 'Der Reihe nach hebt niemand'); if (!(await hat('nummern'))) { await nimmAusTasche('kohle'); await nimmAusTasche('block'); await bisRuhe(['eine Eins']); } await mach('strich', 'nummern');
    }
    if (ausgang === 'gemischt') {
      await mach('enno', 1, ['kurz zur Seite', 'Bis gleich']); await block('am stärksten'); await mach('kreuz', 'urkunde'); await mach('kreuz', 'seil'); pruefe(await hat('seilende1') && await hat('seilende2'), 'Seilenden fehlen'); await uhr(1); await bild('kreuz-seil');
      await mach('enno', 'seilende1'); await mach('strich', 'seilende2'); pruefe((await merker()).unentschieden && !(await merker()).kreuzFrei, 'kein Unentschieden'); await uhr(1); await bild('kreuz-unentschieden');
      const ende = async () => ['seilende1', 'seilende2'][+!(await hat('seilende1'))]; await mach('palme', await ende()); pruefe((await merker()).umgelenkt, 'Seil geht nicht um die Palme'); await uhr(1); await bild('kreuz-palme'); await mach('strich', await ende()); if (!(await merker()).kreuzFrei) await mach('enno', await ende());
    }
    if (ausgang === 'gestaendnisse') {
      await mach('kreuz', 'seil'); await mach('enno', 1, ['messen Sie die Mitte']); await mach('hedda', 1, ['zählen Sie bis drei']); await mach('kreuz', 1, [...los]); pruefe(!(await merker()).gehoben, 'Kreuz geht ohne Griet hoch'); await mach('griet', 1, ['am Seil']); await uhr(2); await bild('kreuz-posten');
      await mach('kreuz', 1, [...los]); pruefe((await merker()).gehoben && !(await merker()).kreuzFrei, 'Kreuz geht nicht hoch'); await mach('feuerstelle', 1); await mach('truhe', 'scheit'); await mach('kreuz', 1, [...los]);
    }
    pruefe((await merker()).kreuzFrei, 'Kreuz steht noch auf der Truhe: ' + ausgang); await uhr(2); await bild('kreuz-frei-' + ausgang); await mach('kreuz', 1);
    await mach('truhe', 1); await uhr(0.5); pruefe(await sichtbar('#kartenblick'), 'Die fremde Karte öffnet nicht'); await imBild('.kartenrahmen'); await imBild('#k-karte-zu'); await bild('karte-heimat-' + ausgang); await druecke('#k-karte-zu'); await bisRuhe();
  }
  const zumEnde = async (...gesehen) => { if (gesehen[0]) { await mach('kreuzweg', 1); await amOrt('kreuz'); } const m = await merker(), wahr = [m.antwort, m.tuer, m.see, m.knick].filter((x) => ['klecks', 'vergessen', 'tasse', 'hosentasche'].includes(x)).length; await amKreuz(wahr === 0 ? 'ausreden' : wahr === 4 ? 'gestaendnisse' : 'gemischt', !gesehen[0]); await uhr(1); await bild('ende-' + (gesehen.at(-1) || m.ausgang)); pruefe(await sichtbar('#ende'), 'kein Ende'); await imBild('#ende .papier'); gesehen = gesehen.filter(Boolean); const l = await p.evaluate(() => __spiel.logbuch.gesehen); for (const x of gesehen) pruefe(l.includes(x), 'Logbuch kennt nicht: ' + x); };
  // Seile holen, am Wegweiser vorbei zum Kaffeesee, von dort in Griets Lager und über die Schlucht: Ende der Testversion
  async function zuGriet(tuer, see = 'heilwasser', knick = 'faehre') {
    pruefe((await merker()).tuerOffen, 'Tür fehlt: ' + tuer); await uhr(2.5); await bild('tuer-' + tuer); await mach('vorrat', 1); pruefe((await dinge()).includes('seil'), 'Seile fehlen'); await reise('griet', 'see'); await amSee(see); await reise('uferweg', 'lager'); await amLager(knick); await zumEnde(tuer, see, knick);
  }
  // Ein neues Spiel beginnt wieder am Strand
  const vonVorn = async () => { await druecke(await sichtbar('#ende') ? '#ende button' : p.locator('#titelknoepfe button', { hasText: 'Neues Spiel' })); await p.waitForFunction(() => { __spiel.schritt(0.05); return __spiel.welt?.name === 'strand' && !__spiel.laedt && document.getElementById('vorhang').hidden; }, null, { timeout: 90000, polling: 60 }); await bisRuhe(); };
  const ziehe = async (punkte, n = 2) => { const r = await p.locator('#kartenbild').boundingBox(), q = r.width / 1200; await p.mouse.move(r.x + punkte[0][0] * q, r.y + punkte[0][1] * q); await p.mouse.down(); for (const [x, y] of punkte) await p.mouse.move(r.x + x * q, r.y + y * q, { steps: n }); };
  const zeichneTuer = async () => { await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht'); const l = await p.evaluate(() => __spiel.pfadPunkte()); await ziehe(l.slice(0, 22)); await bild('karte-tuer'); await p.mouse.up(); await ziehe(l.slice(20)); await p.mouse.up(); await uhr(1); await bisRuhe(); };

  // Durchgang 2 bis 4 beginnen mit dem Logbuch, das die Durchgänge davor hinterlassen hätten
  await p.addInitScript((l) => { if (l.length && !localStorage.getItem('insel-logbuch')) localStorage.setItem('insel-logbuch', JSON.stringify({ gesehen: l, partien: l.length, zuletzt: l.at(-1) })); }, teil >= 5 ? [] : ['denkmal', 'koffer', 'klecks'].slice(0, teil - 1));
  if (teil >= 5) await p.addInitScript(() => { // antwortet wie im echten Spiel-Link: wachsender Text, Fehler als Objekt, Abbruch über das Signal
    window.__anfragen = []; window.__antworten = []; window.__gesprochen = []; window.__stummGrund = null; const mcp = { callTool: async (dienst, w, e) => { window.__gesprochen.push([dienst, w, e.wer, e.text]); await new Promise((ok) => setTimeout(ok, 60)); if (window.__stummGrund) throw window.__stummGrund; return { payload: { ton: window.__ton } }; } };
    window.claude = { use: async (n) => (n === 'mcp' ? mcp : n !== 'sample' ? null : (nachrichten, o) => new Promise((ok, nein) => {
      window.__anfragen.push(nachrichten); const t = window.__antworten.shift(); o.signal.addEventListener('abort', () => nein({ code: 'cancelled' }));
      if (t === undefined) return; if (typeof t === 'object') return void setTimeout(() => nein(t), 30); let i = 0; const w = () => { i = Math.min(t.length, i + 25); o.onText({ text: t.slice(0, i) }); if (i < t.length) setTimeout(w, 5); else ok({ text: t, truncated: false }); }; setTimeout(w, 30);
    })) };
  });
  await p.goto(`${adresse}&grafik=${g.g}`); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); 
  if (teil === 1) { await bild('titel');
  await druecke(p.locator('#titelknoepfe button', { hasText: 'Neues Spiel' })); await uhr(1); await p.waitForFunction(() => __spiel.pegel > 0.02, null, { timeout: 20000 }).catch(() => pruefe(false, 'keine Stimme zu hören')); await bisRuhe(); await uhr(2); await bild('strand');
  await druecke('#k-zeigen'); await uhr(0.2); await bild('zeigen'); pruefe(await p.locator('#marken i').count() >= 4, 'Zeigen zeigt zu wenig');
  await druecke('#k-hilfe'); await druecke(p.locator('#notiz button', { hasText: 'Deutlicher' })); await imBild('#notiz'); await bild('hilfe'); await druecke(p.locator('#notiz button', { hasText: 'Danke' }));

  // Zoomen: Mausrad oder zwei Finger, danach zurück
  const zoome = (f) => p.evaluate(([t, k]) => { const c = document.getElementById('bild'), X = innerWidth / 2, Y = innerHeight / 2; if (!t) { for (let i = 0; i < 6; i++) c.dispatchEvent(new WheelEvent('wheel', { deltaY: k > 1 ? -100 : 120, clientX: X, clientY: Y, bubbles: true, cancelable: true })); return; } const e = (n, id, d) => c.dispatchEvent(new PointerEvent(n, { pointerId: id, pointerType: 'touch', clientX: X + d, clientY: Y, buttons: 1, bubbles: true })), a = k > 1 ? 40 : 40 / k; e('pointerdown', 91, -a); e('pointerdown', 92, a); for (let i = 1; i <= 6; i++) { const d = a * (1 + (k - 1) * i / 6); e('pointermove', 91, -d); e('pointermove', 92, d); } e('pointerup', 91, 0); e('pointerup', 92, 0); }, [!!g.touch, f]);
  await zoome(2.4); await uhr(1); pruefe(await p.evaluate(() => __spiel.zoom.z) > 1.8, 'Heranzoomen geht nicht'); await bild('nah'); await zoome(0.2); await uhr(1); pruefe(await p.evaluate(() => __spiel.zoom.z) < 1, 'Herauszoomen geht nicht'); await bild('fern'); await p.evaluate(() => { __spiel.zoom.ziel = 1; }); await uhr(1);

  // Einmal ringsum: Der Blick lässt sich beliebig weit drehen, die Kompassrose bringt ihn zurück
  await wische(-2); await wische(-2); await wische(-2); await wische(-2); pruefe(Math.abs(await p.evaluate(() => __spiel.gedreht)) > 6.3, 'Rundumblick geht nicht ganz herum'); await imBild('#k-kompass'); await druecke('#k-kompass'); await uhr(3); pruefe(Math.abs(await p.evaluate(() => __spiel.blick)) < 0.12, 'Kompass bringt den Blick nicht zurück');
  // Späße: ansprechbar und ohne Wirkung auf den Spielstand
  const vorSpass = JSON.stringify([await merker(), await dinge()]); for (const s of ['krabbe', 'liege', 'flasche']) { await mach(s, 1); if (s === 'krabbe') await mach(s, 1); await bild(s); } pruefe(JSON.stringify([await merker(), await dinge()]) === vorSpass, 'Spaß verändert den Spielstand'); await druecke('#k-kompass'); await uhr(3);

  // 1. Naturdenkmal
  let einmal = 0;
  await mach('fels', 1); await mach('enno', 1, ['Wo bin ich', 'Ich muss ins Dorf', 'Naturdenkmal'], async (t) => { if (!einmal++) { await uhr(1.5); await bild('enno'); } if (t === 'wahl' && einmal < 90 && (await p.textContent('#wahl')).includes('gekleckst')) { einmal = 99; await bild('wahl'); } });
  await uhr(1.5); await bild('denkmal'); await mach('kuno', 1, ['Welche Art', 'Bis später'], async (t) => { if (t.startsWith('Einlass')) { await uhr(1.2); await bild('kuno'); } });
  await mach('kartenrohr', 1); pruefe(await dinge() === 'karte', 'Karte fehlt'); pruefe(!(await sichtbar('#tasche')), 'Tascheninhalt ist ungefragt offen'); pruefe(!(await p.evaluate(() => __spiel.welt.daliegend('kartenrohr'))), 'Kartenrohr liegt noch am Strand'); await druecke('#k-tasche'); await imBild('#tasche'); await bild('tasche'); await druecke('#k-tasche');
  // Speichern und nach Neuladen fortsetzen
  await druecke('#k-menue'); await imBild('#menue .papier'); await bild('menue'); await druecke(p.locator('#menue button', { hasText: 'Sichern' }).first()); await druecke(p.locator('#menue button', { hasText: 'Weiterspielen' }));
  await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await druecke(p.locator('#titelknoepfe button', { hasText: 'Weiterspielen' })); await uhr(1);
  pruefe((await merker()).szene === 'denkmal' && await dinge() === 'karte', 'Spielstand nach Neuladen falsch');
  await mach('weg', 1); pruefe(!(await merker()).wegFrei && !(await sichtbar('#vorhang')), 'Weg war ohne Karte offen');
  await mach('kuno', 'karte'); pruefe(await p.evaluate(() => __spiel.welt.spuren.naechste) > 40, 'keine Fußspuren'); await insDorf('denkmal', 1);
  // Dorf, erste Erklärung: Geheimeingang. Vorher die Späße und die Ansichten ringsum
  { const vor = JSON.stringify([await merker(), await dinge()]); for (const s of ['huhn', 'denkmal', 'briefkasten', 'strandweg']) { await mach(s, 1); await bild('dorf-' + s); } for (const s of ['kamille', 'buegeltisch', 'griet', 'vorrat']) await mach(s, 1); pruefe(JSON.stringify([await merker(), await dinge()]) === vor, 'Spaß im Dorf verändert den Spielstand'); await druecke('#k-kompass'); await uhr(3); }
  let zweimal = 0; await mach('hedda', 1, ['Warum reden', 'Wieso heißt', 'Ich suche ein Schiff', 'Geheimeingang'], async () => { if (++zweimal === 2) { await uhr(1.5); await bild('hedda'); } });
  await mach('holz', 1); await mach('herd', 'treibholz'); pruefe(!(await merker()).tuerOffen, 'trockenes Holz qualmt');
  // Mitten im Dorf neu laden: Ort, Ding und Zustand bleiben
  await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await druecke(p.locator('#titelknoepfe button', { hasText: 'Weiterspielen' })); await uhr(1); pruefe(await p.evaluate(() => __spiel.welt.name) === 'dorf' && (await dinge()).includes('treibholz') && (await merker()).tuer === 'geheim', 'Spielstand im Dorf nach Neuladen falsch');
  await druecke('#k-hilfe'); await imBild('#notiz'); await druecke(p.locator('#notiz button', { hasText: 'Danke' }));
  await mach('traenke', 'treibholz'); let qualm = 0; await mach('herd', 'nassholz', undefined, async () => { if (!qualm++) await bild('rauch'); }); await zuGriet('geheim');

  // gesicherten Platz laden
  await vonVorn(); await druecke('#k-menue'); await druecke(p.locator('#menue button', { hasText: 'Laden' }).first()); await uhr(1); pruefe((await merker()).szene === 'denkmal' && !(await merker()).wegFrei, 'Platz 1 falsch geladen');
  }

  // 2. Reisefertig, dann Lieferung: Karte auf den Kopf drehen
  if (teil === 2) { await vonVorn(); await mach('glocke', 1); await mach('enno', 1, ['Ich muss ins Dorf', 'so gut wie weg']); await uhr(1.5); await bild('koffer');
  await mach('fels', 1); await mach('glocke', 1); pruefe((await merker()).felsWeg, 'Fels noch da'); await insDorf('koffer', 2);
  await mach('hedda', 1, ['Ich suche ein Schiff', 'geliefert']); await uhr(2.5); await bild('lieferung'); await mach('tuer', 1); pruefe(!(await merker()).tuerOffen, 'Tür passte schon vorher');
  pruefe(await dinge() === 'karte', 'Karte fehlt im Dorf: ' + await dinge()); await mach('vorrat', 'karte'); await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht zum Drehen');
  { const r = await p.locator('.kartenrahmen').boundingBox(), x = r.x + r.width / 2, y = r.y + r.height / 2, R = Math.min(r.width, r.height) * 0.4; await p.mouse.move(x + R, y); await p.mouse.down(); for (let i = 1; i <= 16; i++) { await p.mouse.move(x + Math.cos(i / 16 * 3.1) * R, y + Math.sin(i / 16 * 3.1) * R, { steps: 2 }); if (i === 7) await bild('karte-drehen'); } await p.mouse.up(); }
  await uhr(1.5); await bisRuhe(); pruefe((await merker()).kopf, 'Haus steht nicht auf dem Kopf'); await mach('tuer', 1); await zuGriet('geliefert', 'tee', 'bruecke');

  }

  // 3. Gekleckst
  if (teil === 3) { await vonVorn(); await mach('kartenrohr', 1); await mach('kiste', 1); await mach('tonne', 'zwieback'); pruefe(await dinge() === 'karte,brot', 'Brotradierer fehlt: ' + await dinge());
  await nimmAusTasche('brot'); await nimmAusTasche('karte'); await bisRuhe(); pruefe(!(await sichtbar('#kartenblick')), 'Radieren war vor dem Geständnis möglich');
  await mach('enno', 1, ['Ich muss ins Dorf', 'gekleckst']); await nimmAusTasche('brot'); await nimmAusTasche('karte'); await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht'); await imBild('.kartenrahmen'); await imBild('#k-karte-zu'); await bild('karte');
  const r = await p.locator('#kartenbild').boundingBox(), kl = await p.evaluate(() => __spiel.klecks), s = r.width / 1200, zx = (x) => r.x + x * s, zy = (y) => r.y + y * s;
  await p.mouse.move(zx(kl.x - 60), zy(kl.y - 45)); await p.mouse.down(); for (let i = 0; i <= 10; i++) await p.mouse.move(zx(kl.x + (i % 2 ? 60 : -60)), zy(kl.y - 45 + i * 9), { steps: 5 }); await p.mouse.up();
  await uhr(1); await bisRuhe(); pruefe((await merker()).felsWeg, 'Fels nicht radiert'); await insDorf('klecks', 3);
  await mach('hedda', 1, ['Ich suche ein Schiff', 'vergessen']); await uhr(2.5); await bild('vorgezeichnet'); await mach('vorrat', 'karte'); pruefe(!(await sichtbar('#kartenblick')), 'Nachziehen ging ohne Kohle'); await mach('herd', 1); await mach('vorrat', 'karte'); await zeichneTuer(); await zuGriet('vergessen', 'tasse', 'hosentasche');

  }

  // 4. Umweg: gestrichelten Pfad auf der Karte nachziehen
  if (teil === 4) { await vonVorn(); await mach('pfad', 1); pruefe(!(await merker()).pfadFrei && !(await sichtbar('#vorhang')), 'Pfad war gestrichelt begehbar'); await bild('pfad-gestrichelt'); await druecke('#k-hilfe'); await druecke(p.locator('#notiz button', { hasText: 'gestrichelte' })); await imBild('#notiz'); await druecke(p.locator('#notiz button', { hasText: 'Danke' }));
  await mach('feuer', 1); await mach('kartenrohr', 1); pruefe(await dinge() === 'kohle,karte', 'Kohle fehlt: ' + await dinge()); await mach('pfad', 'karte'); await uhr(0.3); pruefe(await sichtbar('#kartenblick'), 'Karte öffnet nicht');
  { const l = await p.evaluate(() => __spiel.pfadPunkte()); await ziehe(l.slice(0, 15)); await bild('karte-pfad'); await p.mouse.up(); await ziehe(l.slice(13)); await p.mouse.up(); }
  await uhr(1); await bisRuhe(); pruefe((await merker()).pfadFrei, 'Pfad nicht verbunden'); await insDorf('umweg', 4, 'pfad');
  // Die Kohle vom Strand reicht auch für die Tür
  await mach('hedda', 1, ['Ich suche ein Schiff', 'vergessen']); await nimmAusTasche('kohle'); await nimmAusTasche('karte'); await zeichneTuer(); await zuGriet('vergessen');

  }
  // 5. Eigene Ausreden: Nachfrage, dann ein Wal unter Denkmalschutz; danach Ausfall und Abbruch, die fertigen Antworten gehen weiter
  if (teil === 5) { const ton = fs.readFileSync('material/stimmen/' + fs.readdirSync('material/stimmen').find((f) => f.startsWith('enno-'))).toString('base64'); await p.evaluate((t) => { window.__ton = t; }, ton); await vonVorn(); const live = () => p.evaluate(() => window.__gesprochen); await mach('kartenrohr', 1);
    const bis = async (s, text) => { for (let i = 0; i < 200; i++) { await uhr(0.25); if (await sichtbar(s)) return; if (await sichtbar('#rede') && text !== 0) await druecke('#rede'); } pruefe(false, s + ' erscheint nicht'); };
    const antworten = (...l) => p.evaluate((x) => { window.__antworten.push(...x); }, l), anfragen = () => p.evaluate(() => window.__anfragen.length);
    const zurFrage = async () => { const o = await finde('enno'); await tippe(o.x, o.y); await druecke(p.locator('#blase button').nth(1)); await bis('#wahl'); await druecke(p.locator('#wahl button', { hasText: 'Ich muss ins Dorf' })); await bis('#wahl'); };
    const behaupte = async (t) => { await bis('#eingabe'); await imBild('#eingabe'); await p.fill('#ausrede', t); await druecke('#eingabe button[type=submit]'); };
    await zurFrage(); await imBild('#wahl'); await bild('eigene-wahl'); await druecke('#wahl button.frei'); await bis('#eingabe'); pruefe(await p.locator('#eingabe button[type=submit]').isDisabled(), 'Leere Ausrede lässt sich absenden'); await druecke('#k-zurueck'); await bis('#wahl'); await druecke('#wahl button.frei');
    await antworten('AUSGANG: nachfrage\nENNO: Das ist ein Geräusch. Ich brauche eine Erklärung.', 'AUSGANG: denkmal\nENNO: Ein Wal. Laut Vorschrift gehören Wale ins Wasser, mit höchstens einer Flosse an Land.\nENNO: Seit Dienstag, und noch niemand hat Eintritt kassiert. Das ist ein Versäumnis.\nTITEL: Schlafender Schwarzwal\nBLICK: Jetzt ist es amtlich. Ich hätte ihm wenigstens einen Namen geben sollen.');
    await behaupte('grmpf'); await bis('#eingabe'); await p.fill('#ausrede', 'Das ist ein Wal, der sich nur kurz hingelegt hat. Bitte nicht wecken, er hatte eine lange Woche.'); await bild('eigene-eingabe'); await druecke('#eingabe button[type=submit]'); await bisRuhe([], async (t) => { if (t.startsWith('Ein Wal.')) { await uhr(1); await bild('eigene-antwort'); } });
    pruefe(await p.evaluate(() => __spiel.zustand.eigen?.name) === 'Schlafender Schwarzwal' && (await merker()).szene === 'denkmal' && (await merker()).aushang, 'Ausrede wurde nicht wahr'); pruefe(await p.evaluate(() => window.__anfragen[1].length) === 3, 'Nachfrage fehlt im Auftrag');
    { const l = await live(); pruefe(l.map((x) => x[2]).join() === 'bastian,enno,bastian,enno,enno' && l[3][3].startsWith('Ein Wal.') && l.every((x) => x[0] === 'Ennos Stimme' && x[1] === 'sprich'), 'Live-Sätze falsch: ' + JSON.stringify(l)); pruefe(await p.evaluate(() => __spiel.liveStimmen) >= 3 /* der Test tippt manche Sätze weg, bevor der Ton kommt */, 'Live-Stimme nicht zu hören: ' + await p.evaluate(() => __spiel.liveStimmen)); }
    { const vor = JSON.stringify(await merker()); await mach('aushang', 1); await mach('aushang', 0, undefined, async (t) => pruefe(t.startsWith('Jetzt ist es amtlich'), 'falscher Blick: ' + t)); pruefe(JSON.stringify(await merker()) === vor, 'Aushang verändert den Spielstand'); } await uhr(2); await bild('eigene-aushang');
    await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await druecke(p.locator('#titelknoepfe button', { hasText: 'Weiterspielen' })); await uhr(1); pruefe(await p.evaluate(() => __spiel.zustand.eigen?.name) === 'Schlafender Schwarzwal', 'Ausrede nach Neuladen weg'); pruefe((await live()).length === 0, 'Live-Stimme ohne Live-Satz'); await p.evaluate(() => { window.__stummGrund = { code: 'server_not_connected' }; }); await finde('aushang');
    await mach('kuno', 'karte'); await insDorf('denkmal', 1); await mach('hedda', 1, ['Ich suche ein Schiff', 'vergessen']); await mach('herd', 1); await mach('vorrat', 'karte'); await zeichneTuer(); await zuGriet('vergessen'); pruefe((await p.textContent('#ende')).includes('Schlafender Schwarzwal'), 'Ausrede fehlt auf dem Schlussblatt');
    await vonVorn(); pruefe(!(await p.evaluate(() => __spiel.zustand.eigen)), 'alte Ausrede im neuen Spiel'); await zurFrage(); await antworten({ code: 'rate_limited' }); await druecke('#wahl button.frei'); await behaupte('Er gehört meinem Onkel.'); await bis('#wahl'); await bild('eigene-ausfall'); pruefe((await p.evaluate(() => window.__anfragen.at(-1)[0].content)).includes('lange Woche'), 'Enno erinnert sich nicht');
    const n = await anfragen(); await druecke('#wahl button.frei'); await behaupte('Den hat die Flut gebracht.'); await bis('#warten'); await imBild('#warten'); await bild('eigene-warten'); pruefe(await anfragen() === n + 1, 'Anfrage fehlt'); await druecke('#warten button'); await bis('#wahl', 0);
    await antworten({ code: 'not_granted' }); await druecke('#wahl button.frei'); await behaupte('Er war schon immer da.'); await bis('#wahl'); pruefe(await p.locator('#wahl button.frei').count() === 0, 'Eigene Ausrede wird ohne Erlaubnis noch angeboten'); await druecke(p.locator('#wahl button', { hasText: 'gekleckst' })); await bisRuhe(); pruefe((await merker()).antwort === 'klecks' && !(await merker()).aushang, 'Fertige Antwort geht nach Ausfall nicht');
  }
  // 6. Weißer Fleck: Die nachgestellte KI liefert erst einen kaputten, dann einen brauchbaren Bauplan
  if (teil === 6) { const ton = fs.readFileSync('material/stimmen/' + fs.readdirSync('material/stimmen').find((f) => f.startsWith('enno-'))).toString('base64'), gibTon = () => p.evaluate(async (t) => { window.__ton = t; }, ton); await gibTon();
    const antworten = (...l) => p.evaluate((x) => { window.__antworten.push(...x); }, l), ohneAbsage = async (s, max = 240) => { for (let i = 0; i < max; i++) { await uhr(0.25); if (await sichtbar(s)) return; if (await sichtbar('#rede')) await druecke('#rede'); } pruefe(false, s + ' erscheint nicht'); };
    const fleckDa = () => p.waitForFunction(() => { for (let i = 0; i < 4; i++) __spiel.schritt(0.05); return __spiel.welt?.name === 'fleck' && !__spiel.laedt && document.getElementById('vorhang').hidden; }, null, { timeout: 90000, polling: 60 });
    const name = (d) => p.evaluate((x) => __spiel.zustand.fleck[x]?.name, d), hin = async (text) => { await ohneAbsage('#wahl'); await imBild('#wahl'); await bild('fleck-wahl'); await druecke('#wahl button.frei'); await ohneAbsage('#eingabe'); await imBild('#eingabe'); pruefe(!(await p.locator('#eingabe button[type=submit]').isDisabled()), 'Leeres Feld lässt sich nicht absenden'); if (text) await p.fill('#ausrede', text); await druecke('#eingabe button[type=submit]'); };
    // Wer der Hilfe bis zur letzten Stufe folgt, löst das Rätsel; alles mit echten Klicks
    const loeseMitHilfe = async () => { for (let i = 0; i < 8 && !(await merker()).fleckOffen; i++) { await druecke('#k-hilfe'); while (await p.locator('#notiz button', { hasText: 'Deutlicher' }).count()) await druecke(p.locator('#notiz button', { hasText: 'Deutlicher' })); await imBild('#notiz'); const t = await p.locator('#notiz li').last().textContent(), n = [...t.matchAll(/„([^“]+)“/g)].map((m) => m[1]); await druecke(p.locator('#notiz button', { hasText: 'Danke' }));
      const plan = await p.evaluate(() => __spiel.zustand.fleck), ding = (x) => (x === plan.wesen.name ? 'wesen' : x === plan.hindernis.name ? 'hindernis' : plan.dinge.find((d) => d.name === x)?.id), sache = (x) => 'f-' + plan.sachen.find((d) => d.name === x)?.id; if (t.startsWith('Sprich')) { const q = plan.schritte.find((x) => x.anlass === n[1]); for (const a of [q.falsch[0].antwort, q.richtig]) await mach('wesen', 1, [q.anlass, a], async (art) => { if (art === 'wahl' && a === q.richtig && (await p.textContent('#wahl')).includes(a)) { await imBild('#wahl'); await bild('fleck-frage'); } }); } else if (t.startsWith('Geh')) await mach(ding(n[0]), 1); else if (t.startsWith('Nimm')) await mach(ding(n[1]), sache(n[0])); else { await nimmAusTasche(sache(n[0])); await bild('fleck-tasche'); await nimmAusTasche(sache(n[1])); await bisRuhe(); } if (i === 1) await bild('fleck-mitte'); } pruefe((await merker()).fleckOffen, 'Hilfe führt nicht ans Ziel'); };
    const weiter = async (id, antwort) => { const o = await finde(id); await tippe(o.x, o.y); await druecke(p.locator('#blase button').nth(1)); if (antwort) { await ohneAbsage('#wahl'); await druecke(p.locator('#wahl button', { hasText: antwort })); } await ohneAbsage('#vorhang'); await p.waitForFunction(() => { for (let i = 0; i < 4; i++) __spiel.schritt(0.05); return __spiel.welt?.name === 'dorf' && !__spiel.laedt && document.getElementById('vorhang').hidden; }, null, { timeout: 90000, polling: 60 }); await bisRuhe(); pruefe(!(await dinge()).includes('f-') && (await merker()).route === 'umweg', 'falsch im Dorf angekommen'); };
    const abkuerzung = async () => { const k = p.locator('#titelknoepfe button', { hasText: 'Weißen Fleck' }); await k.waitFor({ timeout: 20000 }); const alt = await p.evaluate(() => document.querySelectorAll('#titelknoepfe button').length); await druecke(k); await uhr(0.2); const ja = p.locator('#titelknoepfe button', { hasText: 'Trotzdem' }); if (alt > 1 && await ja.count() && await ja.isVisible()) await druecke(ja); };
    const gut = JSON.stringify(vorrat.find((v) => v.name === 'Bahnhof ohne Gleise')).replace('Bahnhof ohne Gleise', 'Möwenbahnhof'), kaputt = gut.replace('"gibt":"nass"', '"gibt":"dampflok"');
    await antworten(kaputt, 'Hier ist er:\n' + gut); await abkuerzung(); await hin('Ein Bahnhof für Möwen'); await fleckDa(); await ohneAbsage('#wahl, #kartenblick, #k-tasche:not([hidden])').catch(() => {}); await bisRuhe(); pruefe(await p.evaluate(() => __spiel.zustand.fleck?.name) === 'Möwenbahnhof', 'Umweg wurde nicht erfunden');
    { const a = await p.evaluate(() => window.__anfragen); pruefe(a.length === 2 && a[0][0].content.includes('Ein Bahnhof für Möwen') && a[1].length === 3 && a[1][2].content.includes('nirgends'), 'Nachbessern fehlt'); } await uhr(2); await bild('fleck-da');
    let nah = 0; await mach('wesen', 1, ['Wo bekomme ich', 'Fährt hier', 'Ich sehe mich'], async () => { if (++nah === 3) { await uhr(1.5); await bild('fleck-wesen'); } }); await mach('hindernis', 1); await mach('schrank', 0); await mach('hindernis', 'karte'); pruefe(!(await merker()).fleckOffen, 'Tor ging von selbst auf');
    { const l = await p.evaluate(() => window.__gesprochen); pruefe(l.some((x) => x[2] === 'huhn') && l.some((x) => x[2] === 'bastian') && !l.some((x) => x[2] === 'wesen'), 'Live-Stimmen falsch: ' + JSON.stringify(l.map((x) => x[2]))); }
    await mach('schrank', 1); await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await gibTon(); await druecke(p.locator('#titelknoepfe button', { hasText: 'Weiterspielen' })); await uhr(1); pruefe(await name('wesen') === 'Frau Vorsteherin' && (await dinge()).includes('f-blanko') && await p.evaluate(() => __spiel.welt.name) === 'fleck', 'Umweg nach Neuladen weg'); await bild('fleck-neugeladen');
    await loeseMitHilfe(); await uhr(1); await bild('fleck-offen'); await weiter('ausgang');
    await mach('hedda', 1, ['Ich suche ein Schiff', 'vergessen']); await nimmAusTasche('kohle'); await nimmAusTasche('karte'); await zeichneTuer(); await zuGriet('vergessen'); pruefe((await p.textContent('#ende')).includes('Möwenbahnhof'), 'Umweg fehlt auf dem Schlussblatt');
    // Ausfall der KI: ein fertiger Umweg springt ein, und man kann ihn auch einfach verlassen
    await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await gibTon(); await antworten({ code: 'rate_limited' }); await abkuerzung(); await hin(''); await fleckDa(); await bisRuhe(); pruefe(await p.evaluate(() => __spiel.zustand.fleck?.ausVorrat) && (await p.textContent('#meldung')).includes('rate_limited'), 'Ersatz fehlt'); pruefe((await p.evaluate(() => window.__anfragen[0][0].content)).includes('noch einmal: Möwenbahnhof'), 'Früherer Umweg fehlt im Auftrag'); await weiter('rueckweg', 'Ausradieren');
    // Abbruch beim Warten: ein fertiger Umweg, diesmal bis zum Ziel; jedes Gerät spielt einen anderen
    await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); await gibTon(); const dran = { pc: 'Museum ohne Ausgang', ipad: 'Geburtstag eines Steins', handy: 'Amt für Mittagspause', handyquer: 'Museum ohne Ausgang' }[Object.keys(geraete).find((n) => geraete[n] === g)]; await p.evaluate((n) => { __spiel.logbuch.umwege = n; }, vorrat.map((v) => v.name).filter((n) => n !== dran)); await abkuerzung(); await hin('Ein Museum für Löcher'); await fleckDa(); await ohneAbsage('#warten'); await imBild('#warten'); await bild('fleck-warten'); await druecke('#warten button'); await bisRuhe(); pruefe(await p.evaluate(() => __spiel.zustand.fleck?.ausVorrat && __spiel.zustand.fleck.name) === dran, 'Abbruch liefert keinen Umweg'); await uhr(2); await bild('fleck-fertig'); await loeseMitHilfe(); await weiter('ausgang');
  }
  // 7. Abkürzung vom Titelbild: Späße am See, Neuladen mitten im Rätsel, alle drei Antworten nacheinander
  if (teil === 7) { const probe = async () => { const k = p.locator('#titelknoepfe button', { hasText: 'Kaffeesee' }); await k.waitFor({ timeout: 20000 }); await druecke(k); await uhr(0.2); const ja = p.locator('#titelknoepfe button', { hasText: 'Trotzdem' }); if (await ja.count() && await ja.isVisible()) await druecke(ja); await amOrt('see'); };
    const neu = async () => { await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); };
    await probe(); { const vor = JSON.stringify([await merker(), await dinge()]); for (const s of ['loeffel', 'frosch', 'zucker', 'bank', 'tafel', 'see']) await mach(s, 1); pruefe(JSON.stringify([await merker(), await dinge()]) === vor, 'Spaß am See verändert den Spielstand'); await druecke('#k-kompass'); await uhr(3); }
    await amSee('tasse'); await neu(); await druecke(p.locator('#titelknoepfe button', { hasText: 'Weiterspielen' })); await amOrt('see'); pruefe((await merker()).seeFrei && (await merker()).see === 'tasse', 'Spielstand am See nach Neuladen falsch'); await druecke('#k-hilfe'); await imBild('#notiz'); await druecke(p.locator('#notiz button', { hasText: 'Danke' })); await reise('uferweg', 'lager');
    await neu(); await probe(); await amSee('tee'); await neu(); await probe(); await amSee('heilwasser'); await reise('uferweg', 'lager');
  }
  // 8. Griets Lager vom Titelbild: Späße, Neuladen mitten im Rätsel, alle drei Antworten nacheinander
  if (teil === 8) { const probe = async () => { const k = p.locator('#titelknoepfe button', { hasText: 'Griets Lager' }); await k.waitFor({ timeout: 20000 }); await druecke(k); await uhr(0.2); const ja = p.locator('#titelknoepfe button', { hasText: 'Trotzdem' }); if (await ja.count() && await ja.isVisible()) await druecke(ja); await amOrt('lager'); };
    const neu = async () => { await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); };
    await probe(); { const vor = JSON.stringify([await merker(), await dinge()]); for (const s of ['loecher', 'truhe', 'papagei', 'zelt', 'fernrohr', 'schlucht', 'regenfass', 'plane']) { await mach(s, 1); if (['loecher', 'truhe', 'papagei'].includes(s)) await bild('lager-' + s); } pruefe(JSON.stringify([await merker(), await dinge()]) === vor, 'Spaß im Lager verändert den Spielstand'); await druecke('#k-kompass'); await uhr(3); }
    await amLager('hosentasche'); await neu(); await druecke(p.locator('#titelknoepfe button', { hasText: 'Weiterspielen' })); await amOrt('lager'); pruefe((await merker()).knickFrei && (await merker()).knick === 'hosentasche', 'Spielstand im Lager nach Neuladen falsch'); await druecke('#k-hilfe'); await imBild('#notiz'); await druecke(p.locator('#notiz button', { hasText: 'Danke' })); await zumEnde('hosentasche');
    await neu(); await probe(); await amLager('bruecke'); await zumEnde('bruecke'); await neu(); await probe(); await amLager('faehre'); await zumEnde('faehre');
  }
  // 9. Die drei Finale am Kreuz über die Abkürzung, einmal mit Neuladen mittendrin
  if (teil === 9) for (const [i, titel] of ['Nur Ausreden', 'Mal so, mal so', 'Nur Geständnisse'].entries()) {
    if (i) { await p.reload(); await p.waitForFunction(() => window.__spiel, null, { timeout: 90000 }); } const k = p.locator('#titelknoepfe button', { hasText: 'Finale ausprobieren' }); await k.waitFor({ timeout: 20000 }); await druecke(k); await uhr(0.2); const ja = p.locator('#titelknoepfe button', { hasText: 'Trotzdem' }); if (await ja.count() && await ja.isVisible()) await druecke(ja); await druecke(p.locator('#titelknoepfe button', { hasText: titel })); await amOrt('kreuz'); await zumEnde(null);
  }
  pruefe(await p.evaluate(() => __spiel.stimmen) > (teil === 6 ? 2 : 5) /* der Zähler beginnt beim Neuladen von vorn */, 'Figuren sprechen nicht: ' + await p.evaluate(() => __spiel.stimmen));
  pruefe(!fehler.length, 'Browserfehler: ' + fehler.join(' | ')); await k.close(); return name;
}

let schlecht = 0; const liste = (teile.length ? teile : [1, 2, 3, 4, 5, 6, 7, 8, 9]).flatMap((t) => (wunsch.length ? wunsch : Object.keys(geraete)).map((n) => [n, t]));
await Promise.all([1, 2, 3, 4].map(async () => { while (liste.length) { const [n, teil] = liste.shift(), t = Date.now(); try { await spiele(n, teil); console.log(`${n} ${teil}: ${['Naturdenkmal und Geheimeingang', 'Reisefertig und Lieferung', 'Gekleckst und Vergessen', 'Umweg und Vergessen', 'Eigene Ausreden', 'Weißer Fleck', 'Kaffeesee', 'Griets Lager', 'Die drei Finale'][teil - 1]} bis zum Ende gespielt (${Math.round((Date.now() - t) / 1000)} s)`); } catch (e) { schlecht++; console.error('FEHLER', e.message.slice(0, 700)); } } }));
await browser.close(); server.close(); process.exit(schlecht ? 1 : 0);
