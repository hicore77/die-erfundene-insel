// Spiellogik ohne Grafik. Liest die Daten eines Ortes und spricht über „bühne“ mit Welt und Oberfläche.
import { gesagt } from './daten/sprechtext.js';

export const NEIN = ['Das passt zusammen wie Möwe und Benimmregeln.', 'Nein. Und das sagt jemand, der Inseln erfindet.', 'Interessante Idee. Schlecht, aber interessant.', 'Das habe ich auf der Akademie anders gelernt.'];

export class Spiel {
  constructor(daten, buehne, logbuch) {
    this.d = daten; this.b = buehne;
    this.logbuch = logbuch || { gesehen: [], zuletzt: '', partien: 0 };
    this.neu();
  }

  neu() { this.z = { merker: { ...this.d.anfangszustand }, dinge: [], gefragt: [], hilfe: {}, vorspann: false, fertig: false }; }
  lade(z) { this.z = JSON.parse(JSON.stringify(z)); this.z.merker = { ...this.d.anfangszustand, ...this.z.merker }; }
  sichere() { return JSON.parse(JSON.stringify(this.z)); }

  wert(k) {
    if (k.startsWith('hat:')) return this.z.dinge.includes(k.slice(4));
    if (k.startsWith('gesehen:')) return this.logbuch.gesehen.includes(k.slice(8));
    if (k === 'partien') return this.logbuch.partien;
    if (k === 'zuletzt') return this.logbuch.zuletzt;
    return this.z.merker[k];
  }
  gilt(w) { return !w || Object.entries(w).every(([k, v]) => this.wert(k) === v); }
  erste(liste) { return (liste || []).find((r) => this.gilt(r.wenn)); }

  sichtbar(id) { return this.gilt(this.d.dinge[id].sichtbarWenn); }
  name(id) { const d = this.d.dinge[id]; return (this.erste(d.nameWenn) || d).name; }

  async tue(befehle) {
    for (const [art, a, w] of befehle || []) {
      const z = this.z;
      if (art === 'sag') await this.b.sag(a, w);
      else if (art === 'gib') { if (!z.dinge.includes(a)) z.dinge.push(a); this.b.geaendert(); }
      else if (art === 'nimm') { z.dinge = z.dinge.filter((x) => x !== a); this.b.geaendert(); }
      else if (art === 'setze') { z.merker[a] = w; this.b.geaendert(); }
      else if (art === 'merke') this.antwortGewaehlt = a;
      else if (art === 'gespraech') await this.gespraech(a);
      else if (art === 'karte') await this.b.karte(a);
      else if (art === 'ende') { this.schliesseAb(); await this.b.ende(); }
      else if (art === 'gag' || art === 'szene' || art === 'kamera' || art === 'klang') await this.b[art](a);
      else throw new Error('Unbekannter Befehl: ' + art);
    }
  }

  schliesseAb() {
    const l = this.logbuch, a = this.z.merker.route === 'umweg' ? 'umweg' : this.z.merker.antwort;
    if (!l.gesehen.includes(a)) l.gesehen.push(a);
    l.zuletzt = a; l.partien++; this.z.fertig = true; this.b.geaendert();
  }

  async vorspann() { if (this.z.vorspann) return; this.z.vorspann = true; await this.tue(this.d.start); this.b.geaendert(); }

  // was: 'ansehen', 'nutzen' oder der Name eines Gegenstands
  async aktion(id, was) {
    const d = this.d.dinge[id];
    const regeln = was === 'ansehen' || was === 'nutzen' ? d[was] : (d.mit || {})[was];
    const r = this.erste(regeln);
    await this.tue(r ? this.fassung(r, id + was) : [['sag', 'bastian', this.passtNicht()]]);
  }

  // Späße mit mehreren Fassungen wechseln sich ab; der Zähler gehört nicht zum Spielstand
  fassung(r, k) { if (!r.reihum) return r.tue; this.reihe ??= {}; const n = this.reihe[k] = (this.reihe[k] ?? -1) + 1; return r.reihum[n % r.reihum.length]; }

  passtNicht() {
    const s = NEIN;
    this.nein = ((this.nein ?? -1) + 1) % s.length; return s[this.nein];
  }

  async kombiniere(a, b) {
    const k = [a, b].sort().join('+');
    await this.tue(this.d.kombinationen[k] || [['sag', 'bastian', this.passtNicht()]]);
  }

  async gespraech(id) {
    const g = this.d.gespraeche[id];
    const anfang = this.erste(g.anfang);
    await this.b.kamera(id === 'frage' ? 'enno' : id);
    for (const [wer, t] of anfang ? anfang.zeilen : []) await this.b.sag(wer, t);
    await this.tue(g.danach);
    for (;;) {
      const offen = g.wahl.map((w, i) => ({ ...w, k: id + i })).filter((w) => this.gilt(w.wenn) && !(w.einmal && this.z.gefragt.includes(w.k)));
      const w = offen[await this.b.waehle(offen.map((o) => o.text))];
      if (w.einmal) this.z.gefragt.push(w.k);
      await this.b.sag('bastian', gesagt(w.text));
      for (const [wer, t] of w.zeilen) await this.b.sag(wer, t);
      await this.tue(w.tue);
      if (w.weiter) { await this.gespraech(w.weiter); return; }
      if (w.schluss) { await this.b.kamera(null); return; }
    }
  }

  // Arbeiten auf der Karte: 'radieren' (Klecks) und 'zeichnen' (gestrichelter Pfad)
  blatt(modus) { return modus === 'radieren' ? this.d.klecks : this.d.pfad; }
  blattFrei(modus) { const m = this.z.merker; return modus === 'radieren' ? m.antwort === 'klecks' && !m.felsWeg : !m.pfadFrei; }
  async blattGesperrt(modus) { const r = this.erste(this.blatt(modus).gesperrt); if (r) await this.tue(r.tue); }
  async blattFertig(modus) { await this.tue(this.blatt(modus).geschafft); }

  // Hilfe: liefert bisher gezeigte Stufen und ob es noch mehr gibt
  hilfe(mehr, liste = 'hilfe') {
    const j = this.d[liste].findIndex((h) => this.gilt(h.wenn)), h = this.d[liste][j], i = liste === 'hilfe' ? j : liste + j;
    let n = this.z.hilfe[i] || 0;
    if (mehr || n === 0) n = Math.min(h.stufen.length, n + 1);
    this.z.hilfe[i] = n;
    return { stufen: h.stufen.slice(0, n), mehr: n < h.stufen.length };
  }
}
