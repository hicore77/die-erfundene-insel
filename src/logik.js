// Spiellogik ohne Grafik. Liest die Daten eines Kapitels mit seinen Orten und spricht über „bühne“ mit Welt und Oberfläche.
import { gesagt } from './daten/sprechtext.js';
import { auftrag } from './ausrede.js';
import * as umweg from './umweg.js';

export const NEIN = ['Das passt zusammen wie Möwe und Benimmregeln.', 'Nein. Und das sagt jemand, der Inseln erfindet.', 'Interessante Idee. Schlecht, aber interessant.', 'Das habe ich auf der Akademie anders gelernt.'];

export class Spiel {
  constructor(daten, buehne, logbuch) {
    this.d = daten; this.b = buehne;
    this.logbuch = logbuch || { gesehen: [], zuletzt: '', partien: 0 };
    this.neu();
  }

  neu() { this.z = { wo: this.d.erster, besucht: [], merker: { ...this.d.anfangszustand }, dinge: [], gefragt: [], hilfe: {}, fertig: false }; this.entwurf = null; this.richteEin(null); }
  get ort() { return this.d.orte[this.z.wo]; }
  lade(z) { this.z = JSON.parse(JSON.stringify(z)); this.z.merker = { ...this.d.anfangszustand, ...this.z.merker }; this.z.wo ??= this.d.erster; this.z.besucht ??= this.z.vorspann ? [this.d.erster] : []; this.richteEin(this.z.fleck); }
  sichere() { return JSON.parse(JSON.stringify(this.z)); }

  wert(k) {
    if (k.startsWith('hat:')) return this.z.dinge.includes(k.slice(4));
    if (k.startsWith('gesehen:')) return this.logbuch.gesehen.includes(k.slice(8));
    if (k === 'ki') return !!this.b.ki?.();
    if (k === 'partien') return this.logbuch.partien;
    if (k === 'zuletzt') return this.logbuch.zuletzt;
    return this.z.merker[k];
  }
  gilt(w) { return !w || Object.entries(w).every(([k, v]) => this.wert(k) === v); }
  erste(liste) { return (liste || []).find((r) => this.gilt(r.wenn)); }

  sichtbar(id) { return this.gilt(this.ort.dinge[id].sichtbarWenn); }
  name(id) { const d = this.ort.dinge[id]; return (d.eigenerName && this.z.eigen?.name) || (this.erste(d.nameWenn) || d).name; }

  async tue(befehle) {
    for (const [i, [art, a, w]] of (befehle || []).entries()) {
      const z = this.z; if (art === 'live') { const n = befehle.slice(i + 1).find(([x]) => x === 'live'); if (n) this.b.vorab?.(n[1], n[2]); }
      if (art === 'sag') await this.b.sag(a, w);
      else if (art === 'live') await this.b.sag(a, w, true);
      else if (art === 'erfinde') await this.erfinde();
      else if (art === 'eigen') { const e = z.eigen; if (e) await this.b.sag(a, w.replace(/\{(\w+)\}/g, (_, k) => e[k]), true); }
      else if (art === 'gib') { if (!z.dinge.includes(a)) z.dinge.push(a); this.b.geaendert(); }
      else if (art === 'nimm') { z.dinge = z.dinge.filter((x) => x !== a); this.b.geaendert(); }
      else if (art === 'setze') { z.merker[a] = w; this.b.geaendert(); }
      else if (art === 'merke') this.antwortGewaehlt = a;
      else if (art === 'gespraech') await this.gespraech(a);
      else if (art === 'karte') await this.b.karte(a);
      else if (art === 'ort') { if (z.wo === this.d.erster) this.verbuche(); const her = w || z.merker.route; await this.b.ort(a, her); z.wo = a; z.dinge = z.dinge.filter((x) => !x.startsWith('f-')); await this.b.angekommen?.(her); await this.vorspann(); }
      else if (art === 'wenn') { if (this.gilt(a)) await this.tue(w); }
      else if (art === 'regeln') await this.tue(this.erste(this.ort.regeln[a])?.tue);
      else if (art === 'bilanz') { Object.assign(z.merker, this.d.bilanz(z.merker)); this.b.geaendert(); }
      else if (art === 'ende') { this.schliesseAb(); await this.b.ende(); }
      else if (art === 'gag' || art === 'szene' || art === 'kamera' || art === 'klang' || art === 'pause') await this.b[art](a);
      else throw new Error('Unbekannter Befehl: ' + art);
    }
  }

  // Ennos Logbuch: Der Strand zählt, sobald man ihn verlässt, alles andere am Ende des Kapitels
  notiere(k) { const l = this.logbuch; if (!l.gesehen.includes(k)) l.gesehen.push(k); }
  verbuche() { const l = this.logbuch, a = this.z.merker.route === 'umweg' ? 'umweg' : this.z.merker.antwort; this.notiere(a); l.zuletzt = a; l.partien++; }
  schliesseAb() { for (const k of ['tuer', 'see', 'knick', 'ausgang']) if (this.z.merker[k]) this.notiere(this.z.merker[k]); this.z.fertig = true; this.b.geaendert(); }

  // Anfang eines Ortes beim ersten Betreten. Später gelten die Regeln unter „wieder“, etwa wenn inzwischen jemand eingetroffen ist
  get empfang() { return this.erste(this.z.besucht.includes(this.z.wo) ? this.ort.wieder : this.ort.start); }
  async vorspann() { const z = this.z, r = this.empfang; if (!z.besucht.includes(z.wo)) z.besucht.push(z.wo); else if (!r) return; if (r) await this.tue(r.tue); this.b.geaendert(); }

  // was: 'ansehen', 'nutzen' oder der Name eines Gegenstands
  async aktion(id, was) {
    const d = this.ort.dinge[id];
    const regeln = was === 'ansehen' || was === 'nutzen' ? d[was] : (d.mit || {})[was];
    const r = this.erste(regeln);
    await this.tue(r ? this.fassung(r, id + was) : this.passtNicht());
  }

  // Späße mit mehreren Fassungen wechseln sich ab; der Zähler gehört nicht zum Spielstand
  fassung(r, k) { if (!r.reihum) return r.tue; this.reihe ??= {}; const n = this.reihe[k] = (this.reihe[k] ?? -1) + 1; return r.reihum[n % r.reihum.length]; }

  passtNicht() { const eigen = this.ort.daneben?.length ? this.ort.daneben : null, s = eigen || NEIN; this.nein = ((this.nein ?? -1) + 1) % s.length; return [[eigen ? 'live' : 'sag', 'bastian', s[this.nein]]]; }

  // Ein Eintrag ist entweder eine Liste von Befehlen oder von Regeln mit „wenn“
  async kombiniere(a, b) {
    const k = [a, b].sort().join('+'), l = this.ort.kombinationen[k] || Object.values(this.d.orte).map((o) => o.kombinationen[k]).find(Boolean);
    await this.tue((l && !Array.isArray(l[0]) ? this.erste(l)?.tue : l) || this.passtNicht());
  }

  async gespraech(id) {
    const g = this.d.gespraeche[id];
    const anfang = this.erste(g.anfang);
    await this.b.kamera(g.kamera || id);
    await this.rede(anfang?.reihum ? this.fassung(anfang, id) : anfang ? anfang.zeilen : [], g.live);
    await this.tue(g.danach);
    for (;;) {
      const offen = g.wahl.map((w, i) => ({ ...w, k: id + i })).filter((w) => this.gilt(w.wenn) && !(w.einmal && this.z.gefragt.includes(w.k)));
      const w = offen[await this.b.waehle(offen.map((o) => o.text), offen.findIndex((o) => o.frei))];
      if (w.frei) { if (await (w.frei === 'fleck' ? this.zeichneEin() : this.ausrede(w.frei))) { await this.b.kamera(null); return; } continue; }
      if (w.einmal) this.z.gefragt.push(w.k);
      await this.rede([...(w.stumm ? [] : [['bastian', gesagt(w.text)]]), ...w.zeilen], g.live);
      await this.tue(w.tue);
      if (w.weiter) { await this.gespraech(w.weiter); return; }
      if (w.schluss) { await this.b.kamera(null); return; }
    }
  }

  // Bei live entstandenen Sätzen wird die Stimme der nächsten Zeile schon geholt, während die jetzige läuft
  async rede(zeilen, live) { for (const [i, [wer, t]] of zeilen.entries()) { if (live && zeilen[i + 1]) this.b.vorab?.(...zeilen[i + 1]); await this.b.sag(wer, t, live); } }

  // Eigene Ausrede: tippen lassen, die Figur live antworten lassen, dann in eine der vorbereiteten Antworten münden.
  // Liefert false, wenn der Spieler zurück will oder keine brauchbare Antwort kommt. Dann steht wieder die Auswahl da.
  async ausrede(id) {
    const a = this.d.ausreden[id], verlauf = [], l = this.logbuch;
    for (;;) {
      const text = await this.b.tippe(a); if (!text) return false; verlauf.push([text]);
      const antwort = this.b.antworte(a, auftrag(a, verlauf, l.ausreden)); // läuft schon, während Bastian spricht
      await this.b.sag('bastian', text, true); const r = await antwort.hoere((t) => this.b.sag(a.wer, t, true));
      if (!r) { if (!antwort.abgebrochen) { await this.b.sag(a.wer, a.stoerung); this.b.melde?.(a.stoerungHinweis); } return false; }
      if (r.ausgang === 'nachfrage') { if (verlauf.length > a.nachfragen) return false; verlauf.at(-1)[1] = r.zeilen.join(' '); continue; }
      this.z.eigen = { text, name: r.name, blick: r.blick }; l.ausreden = [...(l.ausreden || []), text].slice(-6);
      await this.tue(a.aushang); await this.tue(this.d.gespraeche[a.gespraech].wahl.find((w) => w.tue?.some(([art, x]) => art === 'merke' && x === a.ausgaenge[r.ausgang].antwort)).tue); return true;
    }
  }

  // ---------- Der weiße Fleck: ein Ort, den die KI in dieser Partie erfindet ----------
  // Setzt einen geprüften Bauplan als Ort ein. Ohne Bauplan bleibt der Fleck leer
  richteEin(plan) {
    const d = this.d; if (!d.orte.fleck || !d.umweg) return; for (const k of Object.keys(d.gegenstaende)) if (k.startsWith('f-')) delete d.gegenstaende[k];
    const o = d.orte.fleck = plan ? umweg.baue(plan) : d.leererFleck; Object.assign(d.gegenstaende, o.gegenstaende); Object.assign(d.gespraeche, o.gespraeche); Object.assign(d.figuren, o.figuren);
  }
  // Der Spieler trägt etwas ein (oder nichts). Die KI fängt sofort an, während Bastian schon losläuft
  async zeichneEin() {
    const text = await this.b.tippe(this.d.umweg); if (text == null) return false; this.z.wunsch = text; this.entwurf = this.b.entwerfe(text, this.logbuch.umwege || []);
    await this.tue([['setze', 'route', 'umweg'], ['ort', 'fleck']]); return true;
  }
  async erfinde() {
    const l = this.logbuch, z = this.z, frueher = l.umwege || [], lauf = this.entwurf || this.b.entwerfe(z.wunsch || '', frueher); this.entwurf = null; // nach einem Neuladen fehlt der Entwurf, dann beginnt er hier
    const p = await lauf.warte() || umweg.ersatz(frueher); if (p.ausVorrat && !lauf.abgebrochen) this.b.melde?.(this.d.umweg.ersatzHinweis + (lauf.grund ? ` (Grund: ${lauf.grund})` : ''));
    z.fleck = p; l.umwege = [...frueher, p.name].slice(-6); this.richteEin(p); await this.b.waechst(p); await this.tue(this.ort.ankunft);
  }

  // Arbeiten auf der Karte, zum Beispiel 'radieren' oder 'drehen'
  blattFrei(modus) { return this.gilt(this.d.blaetter[modus].frei); }
  async blattGesperrt(modus) { const r = this.erste(this.d.blaetter[modus].gesperrt); if (r) await this.tue(r.tue); }
  async blattFertig(modus) { await this.tue(this.d.blaetter[modus].geschafft); }

  // Hilfe: liefert bisher gezeigte Stufen und ob es noch mehr gibt
  hilfe(mehr, liste = 'hilfe') {
    const l = this.ort[liste], j = l.findIndex((h) => this.gilt(h.wenn)), h = l[j], i = (this.z.wo === this.d.erster ? '' : this.z.wo) + (liste === 'hilfe' ? j : liste + j);
    let n = this.z.hilfe[i] || 0;
    if (mehr || n === 0) n = Math.min(h.stufen.length, n + 1);
    this.z.hilfe[i] = n;
    return { stufen: h.stufen.slice(0, n), mehr: n < h.stufen.length };
  }
}
