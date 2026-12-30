// Ort „Das Kreuz“: das Finale von Kapitel 1. Welches der drei Rätsel hier wartet, entscheiden alle Antworten davor. Reine Daten, Befehle wie in strand.js.
// Nur Ausreden: Die Erfundenen beschweren sich und heben den Balken selbst weg. Gemischt: Tauziehen. Nur Geständnisse: Drei Helfer brauchen den richtigen Platz.

export const anreise = { oben: 'Den Hügel hinauf. Griet zählt unterwegs schon das Gold …' };

// Zieht Bilanz über alle Antworten im Kapitel. Der weiße Fleck zählt nicht, dort hat Bastian niemandem etwas behauptet
const AUSREDEN = ['denkmal', 'koffer', 'geheim', 'geliefert', 'heilwasser', 'tee', 'bruecke', 'faehre'], GESTAENDNISSE = ['klecks', 'vergessen', 'tasse', 'hosentasche'];
export function bilanz(m) {
  const l = [m.antwort, m.tuer, m.see, m.knick], a = l.some((x) => AUSREDEN.includes(x)), g = l.some((x) => GESTAENDNISSE.includes(x));
  return { ausgang: !g ? 'ausreden' : !a ? 'gestaendnisse' : 'gemischt', erfundene: a, bewohner: g };
}

export const figuren = { strich: { name: 'Herr Strich', farbe: '#e9e4d6' } };

export const gegenstaende = {
  block: { name: 'Notizblock', text: 'Ein Block voller leerer Zettel. Das Papier kommt mir bekannt vor. Die Handschrift nicht.' },
  brett: { name: 'Holzschild', text: 'Vorne steht „Schöne Aussicht“. Hinten steht nichts. Hinten gefällt es mir besser.' },
  schalter: { name: 'Schild „Beschwerdestelle“', text: '„Beschwerdestelle“. Eine Stelle, ein Schild, kein Personal. Fast wie echt.' },
  nummern: { name: 'Wartenummern', text: 'Ein Stapel Wartenummern. Der Mensch hat das Rad erfunden und danach gleich das hier.' },
  urkunde: { name: 'Urkunde', text: 'Eine Urkunde über ein Kreuz. Den Stempel habe ich dazugemalt. Er ist das Beste daran.' },
  seilende1: { name: 'Seilende', text: 'Das eine Ende vom Seil. Am anderen Ende hängt das andere Ende, dazwischen ein Kreuz.' },
  seilende2: { name: 'Anderes Seilende', text: 'Das andere Ende vom Seil. Es hält sich für das erste.' },
  scheit: { name: 'Holzscheit', text: 'Ein dickes Stück Brennholz. Es wollte ins Feuer. Jetzt hat es Aussichten.' }
};

const A = 'ausreden', M = 'gemischt', E = 'gestaendnisse';
const wer = { kuno: { antwort: 'denkmal' }, fels: { antwort: 'koffer' }, gast: { see: 'heilwasser' }, bodo: { knick: 'bruecke' }, fiete: { knick: 'faehre' } };
const jeder = (zeilen) => Object.entries(zeilen).map(([k, t]) => ['wenn', wer[k], [['kamera', k], ['sag', k, t]]]);

// ---- Schluss der Rätsel mit den Erfundenen: Bastian bessert nach, und Herr Strich bekommt Hände ----
const haende = [
  ['kamera', 'strich'], ['klang', 'reiben'], ['setze', 'haende', true], ['szene', 'haende'],
  ['sag', 'strich', 'Hände! Ich habe Hände! Eins, zwei, drei, vier, fünf … sechs.'],
  ['sag', 'bastian', 'Ungefähr fünf.'],
  ['sag', 'strich', 'Der nimmt nicht einmal das zurück. Danke. Ich gehe jetzt eine Tür aufmachen. Irgendeine.']
];

// ---- Nur Ausreden: die Wartenummern ----
const falscheNummer = [['nimm', 'nummern'], ['setze', 'nummer', '']];
const gibNummern = [
  { wenn: { nummer: 'reihe' }, tue: [
    ['kamera', 'strich'], ['sag', 'strich', 'Nummer eins. Das bin ja ich! Zurücktreten, bitte.'], ['kamera', 'kreuz'], ['szene', 'versuch'],
    ['sag', 'strich', 'Klemmt. Nummer zwei, bitte!'], ['szene', 'versuch'],
    ['sag', 'griet', 'So wird das nichts. Da kommt ja wieder nur einer nach dem anderen dran.'],
    ...falscheNummer, ['kamera', null]
  ] },
  { wenn: { nummer: 'dreizehn' }, tue: [
    ['kamera', 'strich'], ['sag', 'strich', 'Dreizehn. Gut, dann warten wir auf die Zwölf.'],
    ['sag', 'bastian', 'Wer hat denn die Zwölf?'], ['sag', 'strich', 'Niemand. Das kann also dauern.'],
    ['sag', 'bastian', '(Eine Schlange, in der keiner drankommt. Das gibt es sonst nur auf dem Festland.)'],
    ...falscheNummer, ['kamera', null]
  ] },
  { tue: [
    ['nimm', 'nummern'], ['kamera', 'strich'],
    ['sag', 'strich', 'Nummer eins! Na bitte. Ich bin dran.'],
    ...jeder({ kuno: 'Hier steht auch eine Eins. Also bin ich dran. Karte ist Karte.', fels: 'Ich habe auch die Eins. Endlich ruft mich jemand auf.', gast: 'Wir haben dreimal die Eins. Das muss vom Arzt kommen.', bodo: 'Eins. Dann bringe ich es hinter mich und mache danach Pause.', fiete: 'Ich bin auch die Eins. Mir ist schlecht, aber ich bin dran.' }),
    ['kamera', 'strich'], ['sag', 'strich', 'Moment. Wenn wir alle dran sind, drängelt ja keiner!'],
    ['sag', 'strich', 'Alle auf einmal, Leute! Das ist der beste Schalter meines Lebens!'],
    ['kamera', 'total'], ['klang', 'balken'], ['setze', 'kreuzFrei', true], ['szene', 'heben'],
    ['sag', 'griet', 'Zwei Tonnen! Und am Ende hat die Krabbe den Ausschlag gegeben.'],
    ['kamera', 'truhe'], ['sag', 'strich', 'Da ist ja gar kein Schalter. Da ist eine Kiste.'],
    ['sag', 'bastian', 'Das stimmt. Der Schalter bin ich. Ich habe Sie alle erfunden, und zwar im Vorbeigehen. Das war nicht nett.'],
    ['kamera', 'strich'], ['sag', 'strich', 'Hm. Und was steht jetzt unter „Erledigung“?'],
    ['sag', 'bastian', 'Geben Sie mir die Karte und zwei Minuten. Ich bessere nach.'],
    ...haende, ['kamera', null]
  ] }
];

// ---- Gemischt: Urkunde und Tauziehen ----
const abgelehnt = [['nimm', 'urkunde'], ['setze', 'urkunde', '']];
const zeigUrkunde = [
  { wenn: { urkunde: 'vogt' }, tue: [['kamera', 'strich'], ['sag', 'strich', '„Gehört dem Strandvogt“? Das unterschreibe ich nicht. Ich kann gar nicht unterschreiben. Aber wenn ich könnte, dann nicht!'], ...abgelehnt, ['kamera', null]] },
  { wenn: { urkunde: 'strich' }, tue: [['kamera', 'enno'], ['sag', 'enno', '„Gehört den Gezeichneten“? Einspruch! Herr Strich hat ja nicht einmal eine Schuhgröße!'], ...abgelehnt, ['kamera', null]] },
  { wenn: { urkunde: 'mir' }, tue: [['kamera', 'enno'], ['sag', 'enno', 'Ihnen? Niemals!'], ['kamera', 'strich'], ['sag', 'strich', 'Niemals!'], ['kamera', 'hedda'], ['sag', 'hedda', 'Sie sind sich einig. Fußnote: Das erste Mal heute.'], ...abgelehnt, ['kamera', null]] },
  { tue: [
    ['nimm', 'urkunde'], ['setze', 'urkundeDa', true], ['klang', 'nehmen'], ['szene', 'aushang'], ['kamera', 'enno'],
    ['sag', 'enno', '„Es gehört, wer am stärksten daran zieht.“ Kraft in Zahlen! Das kann ich messen!'],
    ['kamera', 'strich'], ['sag', 'strich', 'Ziehen können wir. Ich bestehe ja praktisch aus Schnur.'],
    ['kamera', 'hedda'], ['sag', 'hedda', 'Beide sind einverstanden. Fußnote: Beide glauben, sie gewinnen.'],
    ['kamera', null]
  ] }
];
const gewonnen = [
  ['kamera', 'total'], ['klang', 'balken'], ['setze', 'kreuzFrei', true], ['szene', 'rutschen'],
  ['kamera', 'enno'], ['sag', 'enno', 'Es kommt! Es kommt zu mir! Drei Schritt und ein Daumen!'],
  ['kamera', 'strich'], ['sag', 'strich', 'Wir haben gezogen, und es hat sich bewegt. Also gewonnen!'],
  ['kamera', 'hedda'], ['sag', 'hedda', 'Beide haben gewonnen. Fußnote: Das passiert, wenn keiner auf die Palme achtet.'],
  ['sag', 'enno', 'Und wem gehört es jetzt?'],
  ['sag', 'bastian', 'Allen. Auf meiner Karte ist es ohnehin nur ein Zeichen. Und Sie, Herr Strich, bekommen etwas anderes. Halten Sie bitte still.'],
  ...haende, ['kamera', 'enno'], ['sag', 'enno', 'Sechs. Ich habe nachgezählt.'], ['kamera', null]
];
const remis = [
  ['kamera', 'total'], ['szene', 'tauziehen'], ['kamera', 'enno'], ['sag', 'enno', 'Hau ruck! Es bewegt sich! Nein. Das war ich.'],
  ['kamera', 'strich'], ['sag', 'strich', 'Wir ziehen nach rechts, die ziehen nach links!'],
  ['kamera', 'hedda'], ['sag', 'hedda', 'Unentschieden. Fußnote: Das Kreuz führt.'],
  ['sag', 'enno', 'Pause! Halten Sie das mal, ich muss das Ergebnis eintragen.'],
  ['setze', 'ennoZieht', false], ['setze', 'strichZieht', false], ['setze', 'unentschieden', true], ['gib', 'seilende1'], ['gib', 'seilende2'], ['szene', 'stand'],
  ['sag', 'bastian', 'Jetzt habe ich wieder beide Enden. Solange die einen links ziehen und die anderen rechts, wird das nichts.'],
  ['kamera', null]
];
// Ein Seilende an eine Seite geben. Haben beide eins, wird gezogen
const reiche = (ende, ich, andere, figur, satz) => [
  { wenn: { [ich]: true }, tue: [['sag', figur, figur === 'enno' ? 'Ich habe schon eins. Beide Enden, das wäre Seilspringen.' : 'Ich habe schon ein Ende. Zwei halte ich nicht. Ich halte schon eins nur mit gutem Willen.']] },
  { wenn: { [andere]: true, umgelenkt: true }, tue: [['nimm', ende], ['setze', ich, true], ['szene', 'stand'], ['sag', figur, satz], ...gewonnen] },
  { wenn: { [andere]: true }, tue: [['nimm', ende], ['setze', ich, true], ['szene', 'stand'], ['sag', figur, satz], ...remis] },
  { tue: [['nimm', ende], ['setze', ich, true], ['klang', 'nehmen'], ['szene', 'stand'], ['sag', figur, satz], ['sag', 'bastian', 'Bitte erst ziehen, wenn die andere Seite auch eins hat. Sonst ist es Diebstahl.']] }
];
const ennoSatz = 'Ein Seil! Hanf, dreifach gedreht, mit zwei Knoten. Einer davon sogar absichtlich.', strichSatz = 'Endlich etwas, das genauso dünn ist wie ich. Alle Mann hinter mich!';
const umlenken = [
  { wenn: { umgelenkt: true }, tue: [['sag', 'bastian', 'Einmal herum genügt. Bei zweimal gehört das Kreuz am Ende der Palme.']] },
  { tue: [
    ['kamera', 'palme'], ['klang', 'reiben'], ['setze', 'umgelenkt', true], ['szene', 'stand'],
    ['sag', 'bastian', 'Einmal um den Stamm und wieder zurück. Wer jetzt rechts am Seil zieht, zieht in Wahrheit nach links.'],
    ['sag', 'bastian', 'Das sage ich aber keinem. Gewinnen soll ja Spaß machen.'], ['kamera', null]
  ] }
];

// ---- Nur Geständnisse: Wer misst, wer zählt, wer zieht? ----
const PLATZ = { postenEnno: 'enno', postenHedda: 'hedda', postenGriet: 'griet' };
const stelle = (wen, posten) => [...Object.keys(PLATZ).filter((k) => k !== wen).map((k) => ['wenn', { [k]: posten }, [['setze', k, '']]]), ['setze', wen, posten], ['kamera', 'total'], ['szene', 'posten']];
const schicke = (wen, figur, saetze) => [
  { text: 'Stellen Sie sich bitte an den Balken und messen Sie die Mitte.', schluss: true, wenn: { ausgang: E, kreuzFrei: false, [wen]: null }, posten: 'balken' },
  { text: 'Steigen Sie bitte auf den Baumstumpf und zählen Sie bis drei.', schluss: true, wenn: { ausgang: E, kreuzFrei: false, [wen]: null }, posten: 'stumpf' },
  { text: 'Ziehen Sie bitte am Seil.', schluss: true, wenn: { ausgang: E, kreuzFrei: false, seilDran: true, [wen]: null }, posten: 'seil' }
].map(({ posten, wenn, ...w }) => { const { [wen]: _, ...rest } = wenn; return { ...w, wenn: rest, zeilen: [[figur, saetze[posten]]], tue: stelle(wen, posten) }; });
const richtig = { postenEnno: 'balken', postenHedda: 'stumpf', postenGriet: 'seil' };
const los = [
  { wenn: { ...richtig, gehoben: true, keil: true }, tue: [
    ['kamera', 'total'], ['sag', 'enno', 'Mitte! Genau hier! Auf den Daumen!'], ['sag', 'hedda', 'Eins! Zwei! Drei! Fußnote: Hoch damit!'],
    ['klang', 'balken'], ['szene', 'anheben'], ['sag', 'bastian', 'Und das Scheit dazwischen!'],
    ['sag', 'griet', 'Es hält! Noch einmal, und dann ist er mir egal!'],
    ['klang', 'balken'], ['setze', 'kreuzFrei', true], ['szene', 'umkippen'],
    ['kamera', 'hedda'], ['sag', 'hedda', 'Er liegt. Fußnote: Es geht also auch ohne Schwindeln.'],
    ['kamera', 'enno'], ['sag', 'enno', 'Drei Leute, ein Scheit und die Wahrheit. Ich weiß gar nicht, in welche Spalte ich das schreibe.'],
    ['kamera', 'griet'], ['sag', 'griet', 'Dafür stelle ich keine Rechnung. Wenn Sie das weitererzählen, stelle ich doch eine.'], ['kamera', null]
  ] },
  { wenn: { ...richtig, gehoben: true }, tue: [['sag', 'bastian', 'Alle stehen richtig, und der Balken würde auch hochgehen. Und sofort wieder herunter. Ich muss etwas zum Unterschieben bereithalten.']] },
  { wenn: richtig, tue: [
    ['kamera', 'total'], ['sag', 'enno', 'Die Mitte ist hier! Genau hier!'], ['sag', 'hedda', 'Eins! Zwei! Drei! Fußnote: Ziehen!'],
    ['klang', 'balken'], ['szene', 'handbreit'], ['sag', 'griet', 'Er kommt! Er kommt! Er … geht wieder.'],
    ['sag', 'bastian', 'Eine Handbreit hoch, und schon war er wieder unten. Aber er war oben!'],
    ['sag', 'hedda', 'Da müsste einer schnell etwas unterschieben. Fußnote: Einer steht hier noch herum. Er trägt eine Weste.'],
    ['setze', 'gehoben', true], ['kamera', null]
  ] },
  { wenn: { postenEnno: 'balken', postenGriet: 'stumpf', postenHedda: 'seil' }, tue: [
    ['kamera', 'total'], ['sag', 'griet', 'Ein Taler! Zwei Taler! Drei Taler!'], ['sag', 'hedda', 'Moment. Fußnote: Wofür zahle ich das?'], ['szene', 'versuch'],
    ['sag', 'bastian', 'Wenn Griet zählt, wird es teuer. Und Hedda hat vor lauter Fußnoten nicht gezogen.'], ['kamera', null]
  ] },
  { wenn: { postenHedda: 'balken', postenEnno: 'stumpf', postenGriet: 'seil' }, tue: [
    ['kamera', 'total'], ['sag', 'hedda', 'Die Mitte ist ungefähr drei Suppenkellen von hier.'], ['sag', 'enno', 'Eins Komma null! Eins Komma eins! Eins Komma zwei!'],
    ['sag', 'griet', 'Bis der bei drei ist, bin ich in Rente!'], ['szene', 'versuch'],
    ['sag', 'bastian', 'Gezogen hat sie. Nur wusste keiner, wo und wann.'], ['kamera', null]
  ] },
  { wenn: { postenHedda: 'balken', postenGriet: 'stumpf', postenEnno: 'seil' }, tue: [
    ['kamera', 'total'], ['sag', 'griet', 'Zum Ersten! Zum Zweiten! Zum Dritten, verkauft!'], ['szene', 'versuch'],
    ['sag', 'enno', 'Ich habe das Seil um genau einen Daumen bewegt. Mehr steht nirgends.'],
    ['sag', 'hedda', 'Und ich habe Maß genommen. Fußnote: Der Balken trägt Größe sehr groß.'],
    ['sag', 'bastian', 'Dreimal daneben. Das ist auf seine Art auch genau.'], ['kamera', null]
  ] },
  { wenn: { postenGriet: 'balken', postenHedda: 'stumpf', postenEnno: 'seil' }, tue: [
    ['kamera', 'total'], ['sag', 'griet', 'Zwei Tonnen. Für Sie anderthalb.'], ['sag', 'hedda', 'Eins! Zwei! Drei!'], ['szene', 'versuch'],
    ['sag', 'enno', 'Sofort! Ich messe nur schnell noch das Seil.'],
    ['sag', 'bastian', 'Hedda hat man bis zum Strand gehört. Der Rest war weniger überzeugend.'], ['kamera', null]
  ] },
  { wenn: { postenGriet: 'balken', postenEnno: 'stumpf', postenHedda: 'seil' }, tue: [
    ['kamera', 'total'], ['sag', 'enno', 'Eins Komma null! Eins Komma null eins!'], ['sag', 'hedda', 'Ich ziehe bei drei. Fußnote: Wecken Sie mich.'], ['szene', 'versuch'],
    ['sag', 'griet', 'Ich habe die Mitte gemessen. Sie lohnt sich nicht.'], ['kamera', null]
  ] },
  { wenn: { seilDran: false }, tue: [
    ['kamera', 'total'], ['szene', 'durcheinander'], ['sag', 'enno', 'Hau …'], ['sag', 'griet', '… ruck!'], ['sag', 'hedda', 'Jetzt? Fußnote: Ach, eben.'],
    ['sag', 'bastian', 'Jeder schiebt woanders, und keiner zieht. Wir brauchen erst einmal ein Seil am Kreuz. Und dann eine Ordnung.'], ['kamera', null]
  ] },
  { tue: [['sag', 'bastian', 'Es fehlt noch jemand auf seinem Platz. Einer an den Balken, einer auf den Baumstumpf, einer ans Seil. Die Frage ist nur, wer.']] }
];

const eigenwillig = [['sag', 'bastian', 'Ich stemme … ich stemme … Der Balken hat nichts gemerkt. Mein Rücken schon.']];

export const kombinationen = {
  'block+kohle': [
    { wenn: { ausgang: A, kreuzFrei: false, schlange: true, 'hat:nummern': false }, tue: [['gespraech', 'nummernwahl']] },
    { wenn: { ausgang: A, 'hat:nummern': true }, tue: [['sag', 'bastian', 'Erst die alten Nummern verteilen. Sonst brauche ich selbst eine.']] },
    { wenn: { ausgang: M, kreuzFrei: false, streit: true, urkundeDa: false, 'hat:urkunde': false }, tue: [['gespraech', 'urkundenwahl']] },
    { wenn: { ausgang: M, 'hat:urkunde': true }, tue: [['sag', 'bastian', 'Eine Urkunde reicht. Zwei widersprechen sich, das ist ein Naturgesetz.']] },
    { tue: [['sag', 'bastian', 'Papier und Kohle. Ich könnte alles aufschreiben. Mir fehlt nur jemand, der es lesen will.']] }
  ],
  'brett+kohle': [['nimm', 'brett'], ['gib', 'schalter'], ['klang', 'reiben'], ['sag', 'bastian', 'Umdrehen, schreiben, fertig: „Beschwerdestelle“. Mit Kohle, in Schönschrift. So entstehen Ämter.']],
  'brett+block': [['sag', 'bastian', 'Lauter leere Flächen. Für einen Kartenzeichner ist das wie Durst.']],
  'block+karte': [['sag', 'bastian', 'Eine Kopie der Insel? Dann gäbe es zwei. Und zweimal Heddas Suppe.']],
  'block+brot': [['sag', 'bastian', 'Der Block ist leer. Ich kann nichts wegradieren, was noch gar nicht falsch ist.']],
  'seilende1+seilende2': [['sag', 'bastian', 'Beide Enden zusammengeknotet. Jetzt hat das Seil keine Enden mehr. Mir wird schwindelig, ich mache es wieder auf.']],
  'karte+schalter': [['sag', 'bastian', 'Auf der Karte ist kein Schalter eingezeichnet. Genau darüber wollen sie sich ja beschweren.']],
  'karte+scheit': [['sag', 'bastian', 'Papier und Brennholz sollte man nicht so lange nebeneinander tragen.']]
};

export const start = [{ tue: [
  ['kamera', 'ankunft'],
  ['sag', 'bastian', 'Das Kreuz! Auf der Karte waren das zwei kleine Striche. Hier sind es zwei Balken, und jeder ist länger als mein Boot.'],
  ['kamera', 'truhe'],
  ['sag', 'griet', 'Eine Truhe! Ich grabe zwölf Löcher, und das Ding schaut hier einfach oben heraus!'],
  ['sag', 'bastian', 'Sie hat nur einen Haken. Auf dem Deckel steht das Kreuz.'],
  ['kamera', 'griet'],
  ['sag', 'griet', 'Zwei Tonnen, wenn Sie mich fragen. Das muss herunter. Tragen Sie es weg, ich passe solange auf.'],
  ['wenn', { ausgang: A }, [
    ['kamera', 'strich'], ['sag', 'strich', 'Da ist er! Das ist der Mann!'],
    ['sag', 'bastian', 'Kennen wir uns?'],
    ['sag', 'strich', 'Strich mein Name. Ich bin das Männchen neben dem Maßstab. Sie haben mich hingekritzelt, damit man sieht, wie groß alles ist.'],
    ['sag', 'strich', 'Fünf Linien und ein Kreis. Ich habe nicht einmal Hände! Wissen Sie, wie oft ich schon vor Türen stand?'],
    ...jeder({ kuno: 'Und mich gibt es erst seit gestern Abend. Ich hatte noch nie Urlaub!', fels: 'Ich sitze seit gestern auf gepackten Koffern. Keiner sagt mir, wohin ich eigentlich reise.', gast: 'Wir sind hier zur Kur. Aber wovon wir krank sind, weiß kein Mensch.', bodo: 'Ich habe Hunger, Feierabend und keine Kindheit. Da stimmt doch etwas nicht.', fiete: 'Ich bin seekrank, und zwar ohne See. Wer denkt sich so etwas aus?' }),
    ['kamera', 'strich'], ['sag', 'strich', 'Und dann ist da noch die Krabbe. Die war eigentlich ein Fleck. Wir alle möchten uns beschweren. Über Sie.'], ['kamera', null]
  ]],
  ['wenn', { ausgang: M }, [
    ['kamera', 'strich'], ['sag', 'strich', 'Finger weg! Das Kreuz gehört uns!'],
    ['sag', 'bastian', 'Und wer ist „uns“?'],
    ['sag', 'strich', 'Strich mein Name. Ich bin das Männchen neben dem Maßstab. Sie haben mich hingekritzelt. Das Kreuz haben Sie auch hingekritzelt. Wir sind also verwandt.'],
    ...jeder({ kuno: 'Mich gibt es erst seit gestern Abend. Da hält man zusammen.', fels: 'Ich nehme es gern mit. Ein Koffer wäre noch frei.', gast: 'Wir hätten es gern neben der Liegewiese. Als Schattenspender.', bodo: 'Das ist Bauholz. Bauholz gehört zum Bau. Der Bau bin ich.', fiete: 'Ich brauche es als Mast. Zum Festhalten.' }),
    ['kamera', 'enno'], ['sag', 'enno', 'Nichts da! Es steht auf dieser Insel, also gehört es der Insel. Ich habe es soeben vermessen. Zwei Balken, beide gleich lang. Mir kamen die Tränen.'],
    ['kamera', 'hedda'], ['sag', 'hedda', 'Ich wollte ja im Dorf warten. Fußnote: Aber man hat das Geschrei bis in die Küche gehört.'], ['kamera', null]
  ]],
  ['wenn', { ausgang: E }, [
    ['kamera', 'enno'], ['sag', 'enno', 'Halt! Nicht ohne uns anfangen!'],
    ['sag', 'bastian', 'Herr Maßlos! Frau Fußnote! Was machen Sie denn hier oben?'],
    ['kamera', 'hedda'], ['sag', 'hedda', 'Helfen. Sie haben uns jedes Mal die Wahrheit gesagt. Fußnote: Das hat hier noch nie einer durchgehalten.'],
    ['kamera', 'griet'], ['sag', 'griet', 'Und kosten tut es auch nichts? Dann mache ich mit. Alle Mann anpacken!'],
    ['kamera', 'total'], ['szene', 'durcheinander'], ['sag', 'enno', 'Zu früh!'], ['sag', 'hedda', 'Zu spät!'], ['sag', 'griet', 'Zu schwer!'],
    ['sag', 'bastian', 'Drei Leute, drei Richtungen. Das braucht eine Ordnung.'], ['kamera', null]
  ]]
] }];
export const wieder = [];

export const dinge = {
  kreuz: {
    name: 'Kreuz', tat: 'Anpacken', nameWenn: [{ wenn: { ausgang: E, kreuzFrei: false, seilDran: true }, name: 'Kreuz am Seil' }],
    ansehen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'bastian', 'Jetzt liegt es woanders. Auf meiner Karte müsste ich das eigentlich nachtragen. Später.']] },
      { wenn: { keil: true }, tue: [['sag', 'bastian', 'Ich halte das Scheit bereit. Sobald der Balken hochgeht, schiebe ich es darunter. Und danach die Hände schnell weg.']] },
      { wenn: { schalterDa: true }, tue: [['sag', 'bastian', 'Ein Kreuz, zwei Tonnen schwer, mit Beschwerdestelle. Je länger ich hinschaue, desto normaler wird es.']] },
      { wenn: { urkundeDa: true }, tue: [['sag', 'bastian', 'Meine Urkunde hängt am Balken. „Dieses Kreuz gehört, wer am stärksten daran zieht.“ Grammatik war Wahlfach.']] },
      { tue: [['sag', 'bastian', 'Zwei rote Balken, über Kreuz. Ein Fuß steht in der Erde, der andere genau auf der Truhe. So schlampig habe ich das gezeichnet.']] }
    ],
    nutzen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'bastian', 'Es steht gut, wo es steht. Zum ersten Mal.']] },
      { wenn: { ausgang: E }, tue: [['gespraech', 'loswahl']] },
      { wenn: { ausgang: A, schlange: true }, reihum: [
        [['sag', 'strich', 'Hinten anstellen!'], ['sag', 'bastian', 'Aber ich arbeite hier.'], ['sag', 'strich', 'Das sagen sie alle.']],
        eigenwillig
      ] },
      { wenn: { ausgang: M, seilDran: true }, tue: [['sag', 'bastian', 'Ich ziehe nicht selbst. Sonst gehört es am Ende mir, und ich muss es nach Hause tragen.']] },
      { wenn: { ausgang: M }, reihum: [
        [['sag', 'enno', 'Hände weg! Eigentum der Insel!'], ['sag', 'strich', 'Hände weg! Falls Sie welche haben!'], ['sag', 'bastian', 'Beim Verbieten sind sie sich schon einmal einig.']],
        eigenwillig
      ] },
      { reihum: [eigenwillig, [['sag', 'griet', 'Aus den Knien heben!'], ['sag', 'bastian', 'Meine Knie sind Akademiker.']]] }
    ],
    mit: {
      schalter: [
        { wenn: { schalterGesagt: false }, tue: [['sag', 'bastian', 'Eine Beschwerdestelle, von der noch niemand weiß. Das wäre eine sehr ruhige. Ich sollte erst Herrn Strich davon erzählen.']] },
        { tue: [
          ['nimm', 'schalter'], ['klang', 'holz'], ['setze', 'schalterDa', true], ['kamera', 'kreuz'], ['szene', 'aushang'],
          ['kamera', 'strich'], ['sag', 'strich', '„Beschwerdestelle“. Na also, da steht es ja. Warum denn nicht gleich?'], ['sag', 'strich', 'Alle Mann anstellen! Der Größe nach! Oder nach Strichstärke!'],
          ['kamera', 'total'], ['setze', 'schlange', true], ['szene', 'posten'],
          ['kamera', 'kreuz'], ['sag', 'strich', 'Ich zuerst. Und … hepp!'], ['szene', 'versuch'], ['sag', 'strich', 'Der Schalter klemmt.'],
          ['kamera', 'griet'], ['sag', 'griet', 'Zwei Tonnen! Da hebt doch einer allein nichts!'],
          ['kamera', 'strich'], ['sag', 'strich', 'Alle auf einmal? Drängeln? Wir sind erfunden, gute Frau, aber nicht unerzogen. Es ist immer nur einer dran.'], ['kamera', null]
        ] }
      ],
      brett: [{ wenn: { ausgang: A }, tue: [['sag', 'bastian', '„Schöne Aussicht“, direkt unter zwei Tonnen Holz. Das wäre die letzte. Hinten ist das Schild noch leer, da ginge etwas Besseres.']] }],
      urkunde: zeigUrkunde,
      seil: [
        { wenn: { ausgang: E, seilDran: false }, tue: [
          ['nimm', 'seil'], ['klang', 'reiben'], ['setze', 'seilDran', true], ['kamera', 'kreuz'], ['szene', 'seil'],
          ['sag', 'bastian', 'Drei Seile, zwei Knoten, oben um den linken Balken. Wer jetzt von links zieht, hebt rechts den Fuß von der Truhe.'],
          ['sag', 'griet', 'Wer Seile bringt, bindet Seile. Auch alter Seemannsbrauch.'], ['kamera', null]
        ] },
        { wenn: { ausgang: M, urkundeDa: true }, tue: [
          ['nimm', 'seil'], ['gib', 'seilende1'], ['gib', 'seilende2'], ['klang', 'reiben'], ['setze', 'seilDran', true], ['kamera', 'kreuz'], ['szene', 'seil'],
          ['sag', 'bastian', 'Das Seil liegt fest um den Balken. Zwei Enden sind übrig. Und zwei Parteien. Das geht auf.'], ['kamera', null]
        ] },
        { wenn: { ausgang: M }, tue: [['sag', 'enno', 'Halt! Hier wird nichts angebunden, solange nicht schriftlich feststeht, wem es gehört!'], ['sag', 'strich', 'Genau! Wo steht das?']] },
        { tue: [['sag', 'bastian', 'Allein ziehe ich das nicht von der Stelle. Und die Herrschaften da drüben rühren für mich keinen Finger. Einer hat auch gar keinen.']] }
      ],
      seilende1: [{ tue: [['sag', 'bastian', 'Das Seil hängt schon am Kreuz. Jetzt braucht es jemanden am anderen Ende.']] }],
      seilende2: [{ tue: [['sag', 'bastian', 'Das Seil hängt schon am Kreuz. Jetzt braucht es jemanden am anderen Ende.']] }],
      scheit: [
        { wenn: { gehoben: true }, tue: [['nimm', 'scheit'], ['setze', 'keil', true], ['szene', 'stand'], ['sag', 'bastian', 'Ich lege das Scheit neben den Balken und mich daneben. Beim nächsten Mal schiebe ich es unter. Von mir aus kann es losgehen.']] },
        { tue: [['sag', 'bastian', 'Dazwischen passt nicht einmal ein Blatt Papier. Der Balken müsste erst ein Stück hochgehen.']] }
      ],
      brot: [{ tue: [['sag', 'bastian', 'Radieren hilft nur auf der Karte. Und wenn ich das Kreuz ausradiere, ist auch die Stelle weg, an der der Schatz liegt.']] }],
      kohle: [{ tue: [['sag', 'bastian', 'Noch ein Strich, und es ist ein Stern. Dann gräbt Griet nach Schnuppen.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Auf der Karte ist es so groß wie ein Fingernagel. Ich hätte einen kleineren Finger nehmen sollen.']] }]
    }
  },
  truhe: {
    name: 'Truhe', tat: 'Öffnen',
    ansehen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'bastian', 'Die Truhe ist frei. Sie sieht aus, als hätte sie auf jemanden gewartet.']] },
      { tue: [['sag', 'bastian', 'Eine alte Truhe, halb in der Erde. Auf dem Deckel steht ein Balkenfuß, und im Schloss steckt eine Spinne. Sie wirkt zuständig.']] }
    ],
    nutzen: [
      { wenn: { kreuzFrei: true }, tue: [
        ['kamera', 'truhe'], ['klang', 'holz'], ['szene', 'truheauf'],
        ['sag', 'griet', 'Und? Gold? Silber? Sagen Sie wenigstens Kupfer!'],
        ['sag', 'bastian', 'Papier.'],
        ['sag', 'griet', 'Papier. Drei Wochen und zwölf Löcher. Für Papier.'],
        ['sag', 'bastian', 'Es ist eine Karte.'],
        ['karte', 'heimat'],
        ['kamera', 'fund'],
        ['sag', 'bastian', 'Das ist Kleckerhaven. Meine Stadt! Der Hafen, der schiefe Turm. Und das da ist mein Haus.'],
        ['sag', 'griet', 'Da sitzt einer drin. Am Zeichentisch. Mit Ihrer Weste.'],
        ['wenn', { ausgang: A }, [['sag', 'bastian', 'Und darunter steht: „Bastian, frei erfunden“.']]],
        ['wenn', { ausgang: M }, [['sag', 'bastian', 'Und darunter steht: „Bastian, vorläufig“.']]],
        ['wenn', { ausgang: E }, [['sag', 'bastian', 'Und darunter steht: „Bastian, vorläufig“.']]],
        ['sag', 'griet', 'Haben Sie das gezeichnet?'],
        ['sag', 'bastian', 'Nein. Das ist nicht meine Schrift. Und Menschen kann man gar nicht zeichnen. Das lernt man im ersten Semester.'],
        ['wenn', { erfundene: true }, [['kamera', 'strich'], ['sag', 'strich', 'Ach.'], ['sag', 'strich', 'Dann willkommen im Verein, Kollege.'], ['kamera', 'fund']]],
        ['wenn', { ausgang: E }, [['kamera', 'enno'], ['sag', 'enno', 'Wenn das stimmt, dann hat Sie jemand vermessen. Und zwar besser als ich.'], ['kamera', 'fund']]],
        ['sag', 'bastian', 'Die Tinte ist noch feucht, Griet. Wer auch immer das war, er zeichnet noch.'],
        ['sag', 'griet', 'Kleckerhaven. Drei Tage mit meinem Schiff, zwei bei Rückenwind. Vielleicht hat der Herr ja Gold im Haus.'],
        ['sag', 'bastian', 'Moment. Wer meine Karte ändert, ändert die Insel. Und wer diese hier ändert …'],
        ['sag', 'griet', '… ändert Sie. Geben Sie her. Und auf keinen Fall in die Hosentasche!'],
        ['kamera', 'schiff'], ['klang', 'balken'],
        ['sag', 'griet', 'Alle Mann an Bord! Also Sie.'], ['szene', 'abfahrt'],
        ['sag', 'bastian', 'Kurs Kleckerhaven. Ich will wissen, wer mich zeichnet. Und ob er auch die Haare so gemeint hat.'],
        ['ende']
      ] },
      { reihum: [
        [['gag', 'truhe'], ['sag', 'bastian', 'Ich ziehe am Deckel, und der Balken steht darauf. Das ist kein fairer Kampf.']],
        [['sag', 'griet', 'Haben Sie schon geklopft?'], ['klang', 'holz'], ['sag', 'bastian', 'Ja.'], ['sag', 'griet', 'Und?'], ['sag', 'bastian', 'Es hat niemand „Herein“ gesagt.']]
      ] }
    ],
    mit: {
      scheit: [
        { wenn: { gehoben: true, keil: false }, tue: [['nimm', 'scheit'], ['setze', 'keil', true], ['szene', 'stand'], ['sag', 'bastian', 'Ich lege das Scheit auf den Deckel und halte es fest. Sobald der Balken hochgeht, schiebe ich es darunter. Von mir aus kann es losgehen.']] },
        { tue: [['sag', 'bastian', 'Zwischen Deckel und Balken passt noch nichts. Der Balken müsste erst ein Stück hochgehen.']] }
      ],
      seil: [{ tue: [['sag', 'bastian', 'Die Truhe kommt nicht unter dem Kreuz hervor. Das Kreuz muss von der Truhe herunter. Das Seil gehört also an den Balken.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Laut meiner Karte liegt hier ein Schatz. Ich habe nur nie eingetragen, welcher.']] }]
    }
  },
  zettel: {
    name: 'Zettel am Balken', tat: 'Abnehmen', sichtbarWenn: { kreuzFrei: false },
    ansehen: [
      { wenn: { blockWeg: true }, tue: [['sag', 'bastian', 'Da hängt schon wieder ein neuer. „Der Block war abgezählt.“ Ich habe mich umgedreht. Da war niemand.']] },
      { reihum: [
        [['sag', 'bastian', '„Jetzt ist er da.“ Dieselbe fremde Handschrift. Ordentlich, leicht nach links geneigt. So schreibt einer, der sich beim Denken nicht zuschauen lässt.']],
        [['sag', 'bastian', 'Eben stand da noch „Jetzt ist er da“. Jetzt steht da „Er liest es noch einmal“.']]
      ] }
    ],
    nutzen: [
      { wenn: { blockWeg: true }, reihum: [
        [['sag', 'bastian', 'Ich nehme ihn ab, und darunter hängt der nächste. „Bitte auch diesen hängen lassen.“']],
        [['sag', 'bastian', '„Ich sehe das.“ Gut. Ich lasse die Zettel jetzt in Ruhe.']]
      ] },
      { wenn: { ausgang: E }, reihum: [
        [['sag', 'bastian', 'Ich habe ihn abgenommen. Auf der Rückseite steht: „Wieder aufhängen.“ Ich habe ihn wieder aufgehängt.']],
        [['sag', 'enno', 'Der Zettel hing vorhin einen Daumen höher!'], ['sag', 'bastian', 'Das war nicht ich.'], ['sag', 'enno', 'Das macht es ja so unheimlich.']]
      ] },
      { tue: [['gib', 'block'], ['klang', 'nehmen'], ['setze', 'blockWeg', true], ['sag', 'bastian', 'Hinter dem Zettel klemmt ein ganzer Block, alles noch leer. Den nehme ich mit. Wer mir ungefragt schreibt, spendet auch Papier.']] }
    ],
    mit: { kohle: [{ tue: [['sag', 'bastian', 'Ich habe „Wer sind Sie?“ daruntergeschrieben. Einen Moment später stand daneben: „Erst Sie.“']] }], brot: [{ tue: [['sag', 'bastian', 'Tinte. Die geht nicht heraus. Hier schreibt jemand, der sich sicher ist.']] }] }
  },
  schild: {
    name: 'Aussichtsschild', tat: 'Abnehmen', sichtbarWenn: { schildWeg: false },
    ansehen: [{ tue: [['sag', 'bastian', '„Schöne Aussicht. Täglich außer nachts.“ Das Schild hängt an einem einzigen Nagel. Der Nagel hängt auch schon.']] }],
    nutzen: [
      { wenn: { ausgang: A, schalterGesagt: true }, tue: [['gib', 'brett'], ['klang', 'nehmen'], ['setze', 'schildWeg', true], ['szene', 'stand'], ['sag', 'bastian', 'Ein Ruck, und ich habe es. Hinten ist es ganz leer. Die Aussicht bleibt auch ohne Schild schön, die kennt das.']] },
      { reihum: [
        [['sag', 'bastian', 'Ich habe daran gerüttelt. Es wackelt, aber es bleibt höflich.']],
        [['sag', 'griet', 'Lassen Sie es hängen! Wo Aussicht steht, kann man Eintritt nehmen!']]
      ] }
    ],
    mit: { kohle: [{ tue: [['sag', 'bastian', 'Vorne ist kein Platz mehr. Ich müsste es abnehmen und umdrehen. Und wissen, wofür.']] }] }
  },
  feuerstelle: {
    name: 'Feuerstelle', tat: 'Hineingreifen',
    ansehen: [{ tue: [['sag', 'bastian', 'Eine kleine Feuerstelle, noch warm. Griet war nie hier oben, und Enno macht kein Feuer ohne Genehmigung. Wer war es dann?']] }],
    nutzen: [
      { wenn: { ausgang: E, 'hat:scheit': true }, tue: [['sag', 'bastian', 'Ein Scheit genügt. Mit zweien wäre ich ein Lagerfeuer auf Reisen.']] },
      { wenn: { ausgang: E, keil: true }, tue: [['sag', 'bastian', 'Ein Scheit genügt. Es liegt schon bereit.']] },
      { wenn: { ausgang: E, kreuzFrei: false }, tue: [['gib', 'scheit'], ['klang', 'nehmen'], ['sag', 'bastian', 'Ein dickes Scheit ist noch übrig. Das trägt zur Not auch einen Balken.']] },
      { wenn: { 'hat:kohle': false }, tue: [['gib', 'kohle'], ['klang', 'nehmen'], ['sag', 'bastian', 'Ein verkohltes Stöckchen. Das schreibt besser als mein letzter Füller. Und kleckst nicht.']] },
      { tue: [['sag', 'bastian', 'Kohle habe ich noch. Wärme eigentlich auch. Mir fehlt nur Ruhe.']] }
    ],
    mit: { karte: [{ tue: [['sag', 'bastian', 'Wenn die Karte brennt, brennt die Insel. Den Satz sollte ich mir auf die Karte schreiben. Mit etwas Feuerfestem.']] }] }
  },
  stumpf: {
    name: 'Baumstumpf', tat: 'Hinaufsteigen',
    ansehen: [
      { wenn: { ausgang: E }, tue: [['sag', 'bastian', 'Ein Baumstumpf mit Aussicht über den ganzen Hügel. Wer hier oben etwas ruft, den hören alle.']] },
      { tue: [['sag', 'bastian', 'Ein Baumstumpf. Früher war er höher.']] }
    ],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'Ich stehe oben. Eine Rede halten? Mir fällt nur ein, wie man wieder herunterkommt.']],
      [['sag', 'bastian', 'Achtundvierzig Jahresringe. Dabei gibt es die Insel erst seit drei Wochen. Ich habe wohl fest aufgedrückt.']]
    ] }]
  },
  palme: {
    name: 'Gerillte Palme', tat: 'Abtasten',
    ansehen: [
      { wenn: { umgelenkt: true, kreuzFrei: false }, tue: [['sag', 'bastian', 'Das Seil läuft einmal um den Stamm. Von vorn sieht man es kaum. Von hinten auch nicht, da ist ja der Stamm.']] },
      { tue: [['sag', 'bastian', 'Ein dicker, blanker Stamm mit tiefen Rillen. Hier hat jemand oft ein Seil herumgeführt. Oder die Palme trägt Ringelsocken.']] }
    ],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'Glatt poliert. Ein Seil würde hier laufen wie auf einer Rolle.']],
      [['klang', 'holz'], ['sag', 'bastian', 'Ich habe an der Palme gerüttelt. Eine Kokosnuss hat zurückgewackelt.']]
    ] }],
    mit: {
      seilende1: umlenken, seilende2: umlenken,
      seil: [{ tue: [['sag', 'bastian', 'Die Palme will ich nicht umziehen. Das Seil gehört zuerst ans Kreuz.']] }]
    }
  },
  griet: {
    name: 'Griet Zinnober', tat: 'Reden',
    ansehen: [{ reihum: [
      [['sag', 'bastian', 'Griet bewacht die Truhe. Neben ihr steckt schon ein Preisschild im Boden.']],
      [['sag', 'bastian', 'Sie rechnet. Man sieht es an den Lippen. Bei „mal zwei“ lächelt sie.']]
    ] }],
    nutzen: [{ tue: [['gespraech', 'grietKreuz']] }],
    mit: {
      seil: [{ tue: [['sag', 'griet', 'Nicht mir. Dem Kreuz. Ich hänge nirgends fest.']] }],
      scheit: [{ tue: [['sag', 'griet', 'Brennholz? Bei Sonnenaufgang? Behalten Sie es, Sie werden schon etwas zum Unterschieben finden.']] }],
      block: [{ tue: [['sag', 'griet', 'Leere Zettel? So fangen Rechnungen an. Sehr schön.']] }],
      karte: [{ tue: [['sag', 'griet', 'Diesmal glaube ich Ihrer Karte. Ich stehe ja drauf.']] }]
    }
  },
  strich: {
    name: 'Herr Strich', tat: 'Reden', sichtbarWenn: { erfundene: true },
    ansehen: [
      { wenn: { haende: true }, tue: [['sag', 'bastian', 'Er winkt. Er winkt jedem. Er wird damit wohl nicht mehr aufhören.']] },
      { reihum: [
        [['sag', 'bastian', 'Ein Strichmännchen, lebensgroß. Ich habe es in vier Sekunden gezeichnet. Es hat in zwei davon gewackelt.']],
        [['sag', 'bastian', 'Von der Seite ist er nur eine Linie. Auf Gruppenbildern muss das sehr einsam sein.']]
      ] }
    ],
    nutzen: [{ tue: [['gespraech', 'strich']] }],
    mit: {
      schalter: [{ tue: [['sag', 'strich', '„Beschwerdestelle“. Schön. Und wo ist sie? Ein Schild in der Hand gilt nicht. Es muss irgendwo hängen.']] }],
      brett: [{ tue: [['sag', 'strich', '„Schöne Aussicht“. Machen Sie sich lustig? Ich habe keine Augen. Gut, zwei Punkte. Aber mehr war Ihnen das nicht wert!']] }],
      nummern: gibNummern,
      urkunde: zeigUrkunde,
      seilende1: reiche('seilende1', 'strichZieht', 'ennoZieht', 'strich', strichSatz), seilende2: reiche('seilende2', 'strichZieht', 'ennoZieht', 'strich', strichSatz),
      kohle: [{ wenn: { haende: false }, tue: [['sag', 'strich', 'Kommen Sie mir nicht mit dem Stift zu nahe! Beim letzten Mal wurde daraus ein Leben.']] }, { tue: [['sag', 'strich', 'Danke, sechs genügen.']] }],
      brot: [{ tue: [['sag', 'strich', 'Ist das ein Radiergummi? Legen Sie das weg. Ganz langsam.']] }],
      karte: [{ tue: [['sag', 'strich', 'Da bin ich, unten rechts neben dem Maßstab. Ich sehe schlank aus.']] }],
      seil: [{ tue: [['sag', 'strich', 'Ein Verwandter?'], ['sag', 'bastian', 'Ein Seil.'], ['sag', 'strich', 'Schade.']] }]
    }
  },
  krabbe: {
    name: 'Krabbe', tat: 'Ansprechen', sichtbarWenn: { erfundene: true },
    ansehen: [{ tue: [['sag', 'bastian', 'Eine Krabbe mit Dienstmütze. Laut Herrn Strich war sie einmal ein Fleck. Sie hat etwas daraus gemacht.']] }],
    nutzen: [{ reihum: [
      [['gag', 'krabbe'], ['sag', 'bastian', 'Und Sie möchten sich auch beschweren?'], ['sag', 'bastian', 'Sie hat genickt. Seitwärts.']],
      [['gag', 'krabbe'], ['sag', 'bastian', 'Sie schnappt im Takt. Entweder ist sie wütend, oder sie hört etwas, das ich nicht höre.']]
    ] }],
    mit: { zwieback: [{ tue: [['gag', 'krabbe'], ['sag', 'bastian', 'Sie hat den Zwieback begutachtet, abgelehnt und mir quittiert.']] }] }
  },
  kuno: {
    name: 'Kuno Abriss', tat: 'Reden', sichtbarWenn: { antwort: 'denkmal' },
    ansehen: [{ tue: [['sag', 'bastian', 'Der Kassenwart vom Strand. Sein Kassentisch ist mitgekommen. Ich frage nicht, wer ihn getragen hat.']] }],
    nutzen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'kuno', 'Ich habe zum ersten Mal etwas gehoben, das keine Eintrittskarte war. Mir gefällt das. Es reißt nicht.']] },
      { reihum: [
        [['sag', 'kuno', 'Ich arbeite auch sonntags. Dabei hat es mich an einem Sonntag noch nie gegeben.'], ['sag', 'bastian', 'Seit wann haben Sie denn den Posten?'], ['sag', 'kuno', 'Seit eben. Ich bin schon Dienstältester.']],
        [['sag', 'kuno', 'Wer passt jetzt am Strand auf den Fels auf?'], ['sag', 'bastian', 'Läuft er denn weg?'], ['sag', 'kuno', 'Ich bin ja auch weggelaufen.']]
      ] }
    ],
    mit: { karte: [{ tue: [['sag', 'kuno', 'Karte ist Karte. Aber die hier hatte ich schon.']] }] }
  },
  fels: {
    name: 'Reisender Fels', tat: 'Reden', sichtbarWenn: { antwort: 'koffer' },
    ansehen: [{ tue: [['sag', 'bastian', 'Der Fels vom Strand, mit Hut und Koffern. Für einen Fels ist er weit gekommen. Für einen Reisenden eher nicht.']] }],
    nutzen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'fels', 'Ich habe geholfen und bin dabei drei Schritte gegangen. Das ist für mich eine Weltreise.']] },
      { reihum: [
        [['sag', 'fels', 'Ich wollte eigentlich in die Berge. Zur Familie.'], ['sag', 'bastian', 'Sind die auch so schwer?'], ['sag', 'fels', 'Meine Tante ist ein Gebirge.']],
        [['sag', 'bastian', 'Was ist denn in den Koffern?'], ['sag', 'fels', 'Kies. Falls ich unterwegs Kinder treffe.']]
      ] }
    ]
  },
  gast: {
    name: 'Kurgäste', tat: 'Reden', sichtbarWenn: { see: 'heilwasser' },
    ansehen: [{ tue: [['sag', 'bastian', 'Die Kurgäste, noch immer im Bademantel. Die Gurkenscheiben sind frisch gewechselt. Man legt Wert auf sich.']] }],
    nutzen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'gast', 'Schweres Heben, zweimal täglich. Steht das auf dem Kurplan? Dann hat es geholfen.']] },
      { reihum: [
        [['sag', 'gast', 'Ist das hier die Bergluft? Wir hätten gern drei Portionen.']],
        [['sag', 'bastian', 'Schläft Hier denn noch?'], ['sag', 'gast', 'Tief und fest. Wir haben uns herausgeschlichen. Das Schild hat nichts gemerkt.']]
      ] }
    ],
    mit: { schalter: [{ tue: [['sag', 'gast', 'Ein Schild! Das ist ordentlich beschriftet. Wo es hängt, da stellen wir uns an.']] }] }
  },
  bodo: {
    name: 'Bodo Pause', tat: 'Reden', sichtbarWenn: { knick: 'bruecke' },
    ansehen: [{ tue: [['sag', 'bastian', 'Bodo hat die Brücke verlassen. Er macht jetzt hier Pause. Der Mann ist überall einsetzbar.']] }],
    nutzen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'bodo', 'Zwei Tonnen, freihändig, ohne Helm. Erzählen Sie das bloß keinem. Sonst wollen das alle.']] },
      { reihum: [
        [['sag', 'bodo', 'Schöne Balken. Wer hat die denn aufgestellt?'], ['sag', 'bastian', 'Ich. Mit der Feder.'], ['sag', 'bodo', 'Sieht man. Da ist nichts im Lot. Respekt.']],
        [['sag', 'bodo', 'Meine Frau sagt immer, ich soll mehr unter Leute.'], ['sag', 'bastian', 'Haben Sie denn eine Frau?'], ['sag', 'bodo', 'Weiß ich nicht. Das müssten doch Sie wissen.']]
      ] }
    ]
  },
  fiete: {
    name: 'Fiete Flau', tat: 'Reden', sichtbarWenn: { knick: 'faehre' },
    ansehen: [{ tue: [['sag', 'bastian', 'Fiete steht auf festem Boden und hält sich trotzdem an der Luft fest.']] }],
    nutzen: [
      { wenn: { kreuzFrei: true }, tue: [['sag', 'fiete', 'Ich habe etwas gehoben, und nichts ist hochgekommen. Außer dem Kreuz.']] },
      { reihum: [
        [['sag', 'fiete', 'Von hier oben sieht man das Meer. Es bewegt sich. Muss das sein?']],
        [['sag', 'fiete', 'Der Hügel schwankt.'], ['sag', 'bastian', 'Der Hügel steht still.'], ['sag', 'fiete', 'Dann ist er gerade im Hafen.']]
      ] }
    ]
  },
  enno: {
    name: 'Enno Maßlos', tat: 'Reden', sichtbarWenn: { bewohner: true },
    ansehen: [{ reihum: [
      [['sag', 'bastian', 'Enno misst den Hügel. Danach misst er nach. Danach ist er etwas ruhiger.']],
      [['sag', 'bastian', 'Er hat sich „Kreuz, 2 Balken“ notiert und zweimal unterstrichen. Einmal für jeden Balken.']]
    ] }],
    nutzen: [{ tue: [['gespraech', 'ennoKreuz']] }],
    mit: {
      urkunde: zeigUrkunde,
      seilende1: reiche('seilende1', 'ennoZieht', 'strichZieht', 'enno', ennoSatz), seilende2: reiche('seilende2', 'ennoZieht', 'strichZieht', 'enno', ennoSatz),
      karte: [{ tue: [['sag', 'enno', 'Der Hügel stimmt! Ungefähr. Ich habe mich daran gewöhnt. Es kribbelt nur noch ein bisschen.']] }],
      block: [{ tue: [['sag', 'enno', 'Kariertes Papier wäre mir lieber. Aber man nimmt, was hängt.']] }]
    }
  },
  hedda: {
    name: 'Hedda Fußnote', tat: 'Reden', sichtbarWenn: { bewohner: true },
    ansehen: [{ tue: [['sag', 'bastian', 'Hedda hat die Kelle mitgebracht. Man weiß bei ihr nie, ob als Werkzeug oder als Argument.']] }],
    nutzen: [{ tue: [['gespraech', 'heddaKreuz']] }],
    mit: {
      urkunde: zeigUrkunde,
      seilende1: [{ tue: [['sag', 'hedda', 'Ich bin Schiedsrichterin. Fußnote: Dem Strandvogt gehört das eine Ende, dem dünnen Herrn das andere.']] }],
      seilende2: [{ tue: [['sag', 'hedda', 'Ich bin Schiedsrichterin. Fußnote: Dem Strandvogt gehört das eine Ende, dem dünnen Herrn das andere.']] }],
      brot: [{ tue: [['sag', 'hedda', 'Das ist mein Brot! Fußnote: Es hat sich gut gehalten. Zu gut.']] }]
    }
  },

  // ---- Reiner Spaß, hat mit keinem Rätsel zu tun ----
  hocker: {
    name: 'Klapphocker', tat: 'Hinsetzen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Klapphocker, davor lauter frische Bleistiftspäne. Von hier sieht man das Kreuz, das Lager und das Dorf. Hier hat jemand gesessen und gezeichnet.']] }],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'Er ist noch warm. Und er hat genau meine Höhe.']],
      [['sag', 'bastian', 'Unter dem Sitz steht: „Nicht setzen, komme gleich wieder.“']]
    ] }],
    mit: { karte: [{ tue: [['sag', 'bastian', 'Die Aussicht von hier passt genau auf meine Karte. Dabei habe ich sie daheim gezeichnet, mit Blick auf eine Brandmauer.']] }] }
  },
  schiff: {
    name: 'Griets Schiff', tat: 'Hinüberschauen',
    ansehen: [{ tue: [['sag', 'bastian', 'Da unten in der Bucht liegt Griets Schiff. Braune Streifen laufen am Rumpf herunter. Das ist dann wohl die Suppe.']] }],
    nutzen: [{ reihum: [
      [['kamera', 'schiff'], ['sag', 'griet', 'Die „Mahnung“. Zwei Masten, ein Anker, achtzehn Suppen.'], ['sag', 'bastian', 'Warum heißt sie so?'], ['sag', 'griet', 'Weil sie immer dreimal kommt.'], ['kamera', null]],
      [['kamera', 'schiff'], ['sag', 'bastian', 'Die Möwen fliegen einen Bogen um das Schiff. Wegen der Suppe. Möwen!'], ['kamera', null]]
    ] }]
  },
  rueckweg: {
    name: 'Weg zum Lager', tat: 'Zurückgehen',
    ansehen: [{ tue: [['sag', 'bastian', 'Da geht es hinunter zum Lager. Von hier oben sehen Griets Löcher aus wie ein Käse mit Zelt.']] }],
    nutzen: [{ reihum: [
      [['sag', 'griet', 'Hiergeblieben! Wer so kurz vor dem Schatz geht, bekommt nichts davon!'], ['sag', 'bastian', 'Bekomme ich sonst etwas?'], ['sag', 'griet', 'Nein. Aber dann wissen Sie, warum.']],
      [['sag', 'bastian', 'Jetzt umkehren? Alles, was ich brauche, ist hier oben. Oder es war nie da.']]
    ] }]
  }
};

export const gespraeche = {
  grietKreuz: {
    kamera: 'griet',
    anfang: [
      { wenn: { kreuzFrei: true }, zeilen: [['griet', 'Die Truhe ist frei! Machen Sie auf! Mir zittert die Kasse!']] },
      { wenn: { ausgang: A, schlange: true }, zeilen: [['griet', 'Eine Schlange vor einem Balken. Ich hätte Getränke mitbringen sollen.']] },
      { wenn: { ausgang: A }, zeilen: [['griet', 'Beschweren wollen die sich! Der Balken ist schon schwer genug.']] },
      { wenn: { ausgang: M, unentschieden: true }, zeilen: [['griet', 'So viel Kraft, und keiner verdient etwas daran.']] },
      { wenn: { ausgang: M }, zeilen: [['griet', 'Mir ist gleich, wem es gehört. Es soll nur von meiner Truhe herunter.']] },
      { zeilen: [['griet', 'Gratisarbeit! Wenn das jemand von der Zunft sieht, bin ich erledigt.']] }
    ],
    wahl: [
      { text: 'Was, glauben Sie, ist in der Truhe?', einmal: true, wenn: { kreuzFrei: false }, zeilen: [
        ['griet', 'Gold. Oder Silber. Zur Not Kupfer. Unter Kupfer fange ich an zu weinen.'],
        ['bastian', 'Und wenn es etwas ist, das man nicht verkaufen kann?'],
        ['griet', 'So etwas gibt es nicht. Ich habe schon einmal einen Nebel verkauft.']
      ] },
      { text: 'Haben Sie eine Idee, wie der Balken wegkommt?', wenn: { ausgang: A, kreuzFrei: false, schlange: false }, zeilen: [
        ['griet', 'Da drüben stehen lauter Leute, die dringend etwas von Ihnen wollen. Solche Leute lasse ich immer erst einmal tragen.'],
        ['griet', 'Man muss ihnen nur erzählen, dass das, was sie wollen, darunter liegt.']
      ] },
      { text: 'Es hebt immer nur einer.', wenn: { ausgang: A, kreuzFrei: false, schlange: true }, zeilen: [
        ['griet', 'Natürlich. Es ist ja auch immer nur einer dran. Ordentliche Leute, furchtbar.'],
        ['griet', 'In der Stadt zieht man vorher eine Nummer. Wer aufgerufen wird, darf. Ich habe früher mit Nummern gehandelt. Die Eins war immer sofort weg.']
      ] },
      { text: 'Wie einigt man zwei Leute, die beide recht haben wollen?', wenn: { ausgang: M, kreuzFrei: false, urkundeDa: false }, zeilen: [
        ['griet', 'Schriftlich. Und so, dass jeder denkt, er gewinnt. So sind alle meine Verträge.'],
        ['bastian', 'Und wer gewinnt wirklich?'],
        ['griet', 'Wer den Vertrag schreibt.']
      ] },
      { text: 'Beide Seiten ziehen gleich stark.', wenn: { ausgang: M, kreuzFrei: false, unentschieden: true }, zeilen: [
        ['griet', 'Die einen nach links, die anderen nach rechts. Das hebt sich auf, wie bei meiner Buchhaltung.'],
        ['griet', 'An Bord führt man das Seil um einen Pfosten. Dann zieht der Matrose nach hinten, und das Segel geht nach vorn. Der Matrose merkt das gar nicht.']
      ] },
      { text: 'Wie hebt man so ein Kreuz?', wenn: { ausgang: E, kreuzFrei: false }, zeilen: [
        ['griet', 'Zu viert. Einer sagt, wo. Einer sagt, wann. Und einer macht es.'],
        ['bastian', 'Das sind drei.'],
        ['griet', 'Der Vierte steht herum und trägt eine Weste.']
      ] },
      { text: 'Was können Sie besonders gut?', einmal: true, wenn: { ausgang: E, kreuzFrei: false }, zeilen: [
        ['griet', 'Festhalten. Was ich einmal in der Hand habe, das gebe ich nicht mehr her. Ich habe schon einen Anker gehoben, weil unten die Liegegebühr stieg.']
      ] },
      ...schicke('postenGriet', 'griet', { balken: 'Messen? Gut. Ich messe grundsätzlich zu meinen Gunsten.', stumpf: 'Zählen kann ich. Ich zähle sogar im Schlaf. Taler.', seil: 'Seil ist gut. Wenn am anderen Ende ein Schatz hängt, ziehe ich Ihnen den ganzen Hügel weg.' }),
      { text: 'Ich kümmere mich darum.', schluss: true, zeilen: [['griet', 'Das hoffe ich. Ich stehe hier auf eigene Rechnung.']] }
    ]
  },

  strich: {
    kamera: 'strich',
    anfang: [
      { wenn: { haende: true }, zeilen: [['strich', 'Schauen Sie! Ich kann zeigen! Da! Und da! Und da!']] },
      { wenn: { ausgang: A, schlange: true }, zeilen: [['strich', 'Ich bin dran, aber der Schalter klemmt. Hinter mir wird man schon unruhig.']] },
      { wenn: { ausgang: A }, zeilen: [['strich', 'Ja? Aber fassen Sie sich kurz. Ich bin auch kurz gefasst.']] },
      { wenn: { ausgang: M, unentschieden: true }, zeilen: [['strich', 'Unentschieden! Ich bin nur noch halb so dick wie vorher. Und ich war schon vorher eine Linie.']] },
      { zeilen: [['strich', 'Das Kreuz bleibt bei uns. Es ist der einzige Verwandte, der etwas geworden ist.']] }
    ],
    wahl: [
      { text: 'Was wollen Sie eigentlich von mir?', einmal: true, wenn: { haende: false }, zeilen: [
        ['strich', 'Hände. Und einen Grund, warum es mich gibt. In dieser Reihenfolge.'],
        ['strich', 'Man wird erfunden, dann wird man hingestellt, und dann sagt einem keiner, wozu!'],
        ['bastian', 'So geht es den meisten. Auch denen mit Händen.']
      ] },
      { text: 'Es tut mir leid.', einmal: true, wenn: { ausgang: A, haende: false }, zeilen: [
        ['strich', 'Das nehmen wir gern zu Protokoll. Haben Sie ein Protokoll?'],
        ['bastian', 'Nein.'],
        ['strich', 'Sehen Sie. Kommt mit auf die Liste.']
      ] },
      { text: 'Könnten Sie den Balken da wegheben?', wenn: { ausgang: A, schalterGesagt: false }, zeilen: [
        ['strich', 'Für Sie? Für Sie rühre ich keinen Finger. Und dreimal dürfen Sie raten, warum.']
      ] },
      { text: '„Für Beschwerden gibt es einen Schalter.“', wenn: { ausgang: A, schalterGesagt: false }, zeilen: [
        ['strich', 'Einen Schalter? Wo?'],
        ['bastian', 'Unter dem Kreuz. Man muss es nur anheben.'],
        ['strich', 'Da steht aber nichts dran.'],
        ['bastian', 'Es wird jeden Augenblick …'],
        ['strich', 'Nein! Mit Ihren Augenblicken haben wir schlechte Erfahrungen, wir sind welche. Erst wenn es angeschrieben steht!']
      ], tue: [['setze', 'schalterGesagt', true]] },
      { text: 'Was brauchen Sie noch mal, um mir den Schalter zu glauben?', wenn: { ausgang: A, schalterGesagt: true, schalterDa: false }, zeilen: [
        ['strich', 'Ein Schild! Mit „Beschwerdestelle“ darauf, ordentlich aufgehängt, und zwar dort, wo sie ist. Wir sind gebrannte Kinder.']
      ] },
      { text: 'Können nicht alle gleichzeitig heben?', wenn: { ausgang: A, schlange: true, kreuzFrei: false }, zeilen: [
        ['strich', 'Es darf nur heben, wer dran ist. Und dran ist immer nur einer.'],
        ['bastian', 'Und woher weiß man, wer dran ist?'],
        ['strich', 'An einem ordentlichen Schalter gibt es Nummern. Hier gibt es nicht einmal das. Kommt auch auf die Liste.']
      ] },
      { text: 'Darf ich das Kreuz kurz zur Seite stellen?', wenn: { ausgang: M, urkundeDa: false }, zeilen: [
        ['strich', 'Erst wenn feststeht, wem es gehört. Und zwar schriftlich! Gesagt haben Sie schon genug.'],
        ['bastian', 'Und wenn ich es aufschreibe?'],
        ['strich', 'Dann lesen wir es, und dann sind wir beleidigt. Es sei denn, wir hätten eine Aussicht zu gewinnen.']
      ], tue: [['setze', 'streit', true]] },
      { text: 'Haben Sie genug Leute zum Ziehen?', einmal: true, wenn: { ausgang: M, urkundeDa: true, kreuzFrei: false }, zeilen: [
        ['strich', 'Mich, die Krabbe und wen Sie sich sonst noch ausgedacht haben. Genau so viel Kraft wie die da drüben. Das haben wir ausgerechnet.']
      ] },
      { text: 'Ich bin gleich wieder da.', schluss: true, zeilen: [['strich', 'Das haben Sie damals auch gesagt. Da hatte ich noch keine Arme.']] }
    ]
  },

  ennoKreuz: {
    kamera: 'enno',
    anfang: [
      { wenn: { kreuzFrei: true }, zeilen: [['enno', 'Das Kreuz steht jetzt drei Schritt weiter links. Ich muss alles neu vermessen. Danke!']] },
      { wenn: { ausgang: M, unentschieden: true }, zeilen: [['enno', 'Unentschieden, auf den Daumen genau. Ich habe es eingetragen, und dann habe ich mich gefreut, und dann habe ich mich geärgert.']] },
      { wenn: { ausgang: M }, zeilen: [['enno', 'Dieses Kreuz ist Inselgut! Ich habe es im Logbuch, mit Skizze!']] },
      { zeilen: [['enno', 'Ich bin bereit. Ich war schon um vier Uhr bereit. Da wusste ich nur noch nicht, wofür.']] }
    ],
    wahl: [
      { text: 'Wer passt denn jetzt auf den Strand auf?', einmal: true, zeilen: [
        ['enno', 'Das Meer.'],
        ['bastian', 'Allein?'],
        ['enno', 'Es kommt und geht. Aber es ist pünktlich.']
      ] },
      { text: 'Darf ich das Kreuz kurz zur Seite stellen?', wenn: { ausgang: M, urkundeDa: false }, zeilen: [
        ['enno', 'Erst muss feststehen, wem es gehört. Und zwar schriftlich, mit Urkunde!'],
        ['bastian', 'Und wer stellt so eine Urkunde aus?'],
        ['enno', 'Jeder, der ein Papier und einen Stift hat. So steht es in meiner Urkunde.']
      ], tue: [['setze', 'streit', true]] },
      { text: 'Was können Sie besonders gut?', einmal: true, wenn: { ausgang: E, kreuzFrei: false }, zeilen: [
        ['enno', 'Ich finde bei allem die Mitte. Bei Torten, bei Stränden, bei Streit. Das macht mich auf Festen nicht beliebt.']
      ] },
      ...schicke('postenEnno', 'enno', { balken: 'Die Mitte! Es gibt nichts Schöneres als eine Mitte. Außer zwei Hälften.', stumpf: 'Bis drei zählen. Mit wie vielen Stellen hinter dem Komma?', seil: 'Ziehen. Gut. Um wie viel genau?' }),
      { text: 'Bis gleich, Herr Maßlos.', schluss: true, zeilen: [['enno', '„Gleich“ sind vier Minuten. Ich stoppe mit.']] }
    ]
  },

  heddaKreuz: {
    kamera: 'hedda',
    anfang: [
      { wenn: { kreuzFrei: true }, zeilen: [['hedda', 'Machen Sie die Truhe auf. Fußnote: Wenn Suppe drin ist, war ich das nicht.']] },
      { wenn: { ausgang: M, unentschieden: true }, zeilen: [['hedda', 'Beide ziehen in ihre Richtung. Fußnote: Wie beim Tischtuch, nur ohne Geschirr.']] },
      { wenn: { ausgang: M }, zeilen: [['hedda', 'Zwei Erwachsene streiten um ein Kreuz. Fußnote: Einer davon ist eine Zeichnung. Ich sage nicht, welcher.']] },
      { zeilen: [['hedda', 'Sagen Sie mir, wo ich stehen soll. Fußnote: Wenn es keiner sagt, stehe ich im Weg.']] }
    ],
    wahl: [
      { text: 'Wollten Sie nicht im Dorf warten?', einmal: true, zeilen: [
        ['hedda', 'Ich warte seit zwanzig Jahren. Fußnote: Heute habe ich gemerkt, dass man dabei auch gehen kann.']
      ] },
      { text: 'Wie bringe ich die beiden zusammen?', wenn: { ausgang: M, urkundeDa: false }, zeilen: [
        ['hedda', 'Meine Gäste streiten immer um die letzte Kelle. Ich sage dann: Wer sie will, muss sie sich verdienen. Fußnote: Bei meiner Suppe hört der Streit dann auf.']
      ] },
      { text: 'Was können Sie besonders gut?', einmal: true, wenn: { ausgang: E, kreuzFrei: false }, zeilen: [
        ['hedda', 'Rufen. Wenn ich „Suppe ist fertig“ rufe, hört man das bis zum See. Fußnote: Dann ist die Insel plötzlich wie leer gefegt.']
      ] },
      ...schicke('postenHedda', 'hedda', { balken: 'Messen? Ich koche nach Gefühl. Fußnote: Das Gefühl ist meistens Reue.', stumpf: 'Bis drei, laut und deutlich. Fußnote: Die Fußnote kommt nach der Drei.', seil: 'Ich ziehe sonst nur Nudelteig. Fußnote: Der wehrt sich weniger.' }),
      { text: 'Bin gleich wieder da.', schluss: true, zeilen: [['hedda', 'Lassen Sie sich Zeit. Fußnote: Die Suppe kocht unten allein weiter. Sie braucht mich nicht mehr.']] }
    ]
  },

  loswahl: { // nur Geständnisse: das Kommando
    kamera: 'kreuz',
    anfang: [{ zeilen: [] }],
    wahl: [
      { text: 'Alle bereit? Und … los!', stumm: true, schluss: true, zeilen: [['bastian', 'Alle bereit? Und … los!']], tue: [['regeln', 'los']] },
      { text: 'Noch nicht. Erst einmal überlegen.', stumm: true, schluss: true, zeilen: [['bastian', 'Moment noch. Ich überlege im Stehen. Das sieht aus wie Führung.']] }
    ]
  },

  nummernwahl: { // was Bastian auf die Zettel schreibt
    kamera: 'zettel',
    anfang: [{ zeilen: [['bastian', 'Wartenummern, von Hand geschrieben. Nur welche?']] }],
    wahl: [
      { text: 'Der Reihe nach: eins, zwei, drei …', stumm: true, schluss: true, zeilen: [['bastian', 'Eins, zwei, drei und so weiter. So macht man das. Glaube ich.']], tue: [['gib', 'nummern'], ['setze', 'nummer', 'reihe'], ['klang', 'reiben']] },
      { text: 'Auf jeden Zettel eine Eins.', stumm: true, schluss: true, zeilen: [['bastian', 'Eins. Eins. Eins. Und für die Krabbe eine kleine Eins.']], tue: [['gib', 'nummern'], ['setze', 'nummer', 'eins'], ['klang', 'reiben']] },
      { text: 'Auf jeden Zettel eine Dreizehn.', stumm: true, schluss: true, zeilen: [['bastian', 'Dreizehn. Das klingt nach einem gut besuchten Schalter.']], tue: [['gib', 'nummern'], ['setze', 'nummer', 'dreizehn'], ['klang', 'reiben']] }
    ]
  },

  urkundenwahl: { // wem das Kreuz gehören soll
    kamera: 'zettel',
    anfang: [{ zeilen: [['bastian', '„Urkunde. Dieses Kreuz gehört …“ Ja, wem denn?']] }],
    wahl: [
      { text: '„… dem Strandvogt.“', stumm: true, schluss: true, zeilen: [['bastian', '„… dem Strandvogt.“ Er hat immerhin eine Uniform.']], tue: [['gib', 'urkunde'], ['setze', 'urkunde', 'vogt'], ['klang', 'reiben']] },
      { text: '„… den Gezeichneten.“', stumm: true, schluss: true, zeilen: [['bastian', '„… den Gezeichneten.“ Das klingt gleich nach einer sehr traurigen Oper.']], tue: [['gib', 'urkunde'], ['setze', 'urkunde', 'strich'], ['klang', 'reiben']] },
      { text: '„… dem, der am stärksten daran zieht.“', stumm: true, schluss: true, zeilen: [['bastian', '„… wer am stärksten daran zieht.“ Dann haben beide etwas, worauf sie sich freuen können.']], tue: [['gib', 'urkunde'], ['setze', 'urkunde', 'zug'], ['klang', 'reiben']] },
      { text: '„… bis auf Weiteres mir.“', stumm: true, schluss: true, zeilen: [['bastian', '„… bis auf Weiteres mir.“ Man wird ja noch fragen dürfen.']], tue: [['gib', 'urkunde'], ['setze', 'urkunde', 'mir'], ['klang', 'reiben']] }
    ]
  }
};
export const regeln = { los };

export const blaetter = {};

export const hilfe = [
  { wenn: { kreuzFrei: true }, stufen: ['Das Kreuz ist weg. Öffne die Truhe.'] },
  // Nur Ausreden
  { wenn: { ausgang: A, schalterGesagt: false }, stufen: [
    'Der Balken ist zu schwer für dich. Aber hier stehen Leute, die dringend etwas von dir wollen.',
    'Sie wollen sich beschweren. Sie heben alles hoch, wenn sie glauben, dass darunter eine Beschwerdestelle ist.',
    'Rede mit Herrn Strich und erzähl ihm, dass es für Beschwerden einen Schalter gibt.'
  ] },
  { wenn: { ausgang: A, schalterDa: false, 'hat:schalter': true }, stufen: ['Das Schild hilft erst, wenn es an der richtigen Stelle hängt.', 'Benutze das Schild „Beschwerdestelle“ mit dem Kreuz.'] },
  { wenn: { ausgang: A, schalterDa: false, 'hat:brett': true, 'hat:kohle': true }, stufen: ['Die Rückseite vom Schild ist noch leer.', 'Lege in der Tasche Holzschild und Kohlestift zusammen.'] },
  { wenn: { ausgang: A, schalterDa: false, 'hat:brett': true }, stufen: ['Auf die Rückseite vom Schild gehört etwas. Du brauchst etwas zum Schreiben.', 'Greif in die Feuerstelle, da liegt Kohle. Lege sie dann mit dem Schild zusammen.'] },
  { wenn: { ausgang: A, schalterDa: false }, stufen: [
    'Herr Strich glaubt nur noch, was angeschrieben steht. Es fehlt ein Schild.',
    'Hier oben hängt schon eines, es steht nur das Falsche darauf. Und Schilder haben zwei Seiten.',
    'Nimm das Aussichtsschild ab, beschrifte es mit Kohle aus der Feuerstelle und häng es ans Kreuz.'
  ] },
  { wenn: { ausgang: A, 'hat:nummern': true }, stufen: ['Die Nummern sind fertig.', 'Gib Herrn Strich die Wartenummern.'] },
  { wenn: { ausgang: A }, stufen: [
    'Sie heben brav einer nach dem anderen. Frag Herrn Strich, woran man merkt, wer dran ist.',
    'An einem ordentlichen Schalter gibt es Wartenummern. Papier hängt hinter dem Zettel am Balken, schreiben kannst du mit Kohle.',
    'Heben müssen alle zugleich. Also müssen auch alle zugleich dran sein. Welche Nummer kommt immer zuerst?',
    'Nimm den Notizblock, lege ihn mit der Kohle zusammen, schreib auf jeden Zettel eine Eins und gib sie Herrn Strich.'
  ] },
  // Gemischt
  { wenn: { ausgang: M, streit: false }, stufen: ['Zwei Seiten streiten um das Kreuz. Hör dir an, was sie brauchen, bevor es jemand anfassen darf.', 'Frag Enno oder Herrn Strich, ob du das Kreuz zur Seite stellen darfst.'] },
  { wenn: { ausgang: M, urkundeDa: false, 'hat:urkunde': true }, stufen: ['Die Urkunde muss jemand lesen.', 'Benutze die Urkunde mit dem Kreuz. Gefällt sie einer Seite nicht, schreib eine neue.'] },
  { wenn: { ausgang: M, urkundeDa: false }, stufen: [
    'Beide wollen es schriftlich. Papier hängt hinter dem Zettel am Balken, Kohle liegt in der Feuerstelle.',
    'Lege Notizblock und Kohle zusammen. Wichtig ist, was du schreibst: Keine Seite darf schon verloren haben.',
    'Schreib, dass das Kreuz dem gehört, der am stärksten daran zieht. Häng die Urkunde ans Kreuz.'
  ] },
  { wenn: { ausgang: M, seilDran: false }, stufen: ['Beide wollen ziehen. Woran denn?', 'Benutze die Seile mit dem Kreuz.'] },
  { wenn: { ausgang: M, umgelenkt: true }, stufen: ['Das Seil läuft um die Palme. Jetzt ziehen beide in dieselbe Richtung, sie wissen es nur nicht.', 'Gib ein Seilende Enno und das andere Herrn Strich.'] },
  { wenn: { ausgang: M, unentschieden: false }, stufen: ['Das Seil hat zwei Enden, und hier streiten zwei Seiten.', 'Gib ein Seilende Enno und das andere Herrn Strich.'] },
  { wenn: { ausgang: M }, stufen: [
    'Links und rechts heben sich auf. Beide müssten in dieselbe Richtung ziehen, ohne dass sie es merken.',
    'Frag Griet, wie man das auf einem Schiff macht. Und sieh dir die Palme mit den Rillen an.',
    'Führe ein Seilende um die gerillte Palme. Gib danach beide Enden wieder Enno und Herrn Strich.'
  ] },
  // Nur Geständnisse
  { wenn: { seilDran: false }, stufen: ['Drei Leute wollen helfen, aber es gibt nichts zum Ziehen.', 'Benutze die Seile mit dem Kreuz.'] },
  { wenn: { gehoben: true, keil: true, ...richtig }, stufen: ['Alles ist bereit.', 'Pack das Kreuz an und gib das Kommando.'] },
  { wenn: { gehoben: true, 'hat:scheit': true, keil: false }, stufen: ['Unter den Balken gehört etwas Dickes, sobald er hochgeht.', 'Benutze das Holzscheit mit dem Kreuz.'] },
  { wenn: { gehoben: true, keil: false }, stufen: ['Der Balken geht hoch und fällt wieder herunter. Jemand muss schnell etwas unterschieben. Du zum Beispiel.', 'In der Feuerstelle liegt noch ein dickes Scheit. Nimm es und benutze es mit dem Kreuz.'] },
  { wenn: { gehoben: false, ...richtig }, stufen: ['Jeder steht richtig.', 'Pack das Kreuz an und gib das Kommando.'] },
  { stufen: [
    'Drei Leute, drei Aufgaben: am Balken die Mitte messen, auf dem Baumstumpf laut bis drei zählen, am Seil ziehen.',
    'Frag jeden, was er besonders gut kann. Dann schick ihn im Gespräch auf seinen Platz und pack das Kreuz an.',
    'Enno misst am Balken, Hedda zählt auf dem Baumstumpf, Griet zieht am Seil.'
  ] }
];

export const verlaeufe = {
  ausreden: { titel: 'Nur Ausreden', satz: 'Alle Erfundenen wollten sich beschweren und hatten die Nummer eins. Also hoben sie das Kreuz gemeinsam vom vermeintlichen Schalter.' },
  gemischt: { titel: 'Mal so, mal so', satz: 'Bewohner und Erfundene zogen um die Wette an einem Seil. Beide haben gewonnen, weil eine Palme im Weg stand.' },
  gestaendnisse: { titel: 'Nur Geständnisse', satz: 'Enno maß, Hedda zählte, Griet zog umsonst. Und Bastian hat zum ersten Mal mit angepackt.' }
};

export const anfangszustand = { ausgang: '', erfundene: false, bewohner: false, kreuzFrei: false, haende: false, blockWeg: false, schildWeg: false, schalterGesagt: false, schalterDa: false, schlange: false, nummer: '', streit: false, urkunde: '', urkundeDa: false, seilDran: false, ennoZieht: false, strichZieht: false, unentschieden: false, umgelenkt: false, postenEnno: '', postenHedda: '', postenGriet: '', gehoben: false, keil: false };

// Abkürzungen zum Ausprobieren: gleich am Kreuz beginnen, einmal je Finale
const bisHier = { route: 'weg', felsWeg: true, wegFrei: true, ennoBekannt: true, zwiebackGenommen: true, tuerOffen: true, heddaBekannt: true, seeFrei: true, hierBekannt: true, knickFrei: true, grietBekannt: true, lagerDa: true };
const probeMit = (antworten) => { const m = { ...bisHier, ...antworten }; return { wo: 'kreuz', besucht: ['strand', 'dorf', 'see', 'lager'], dinge: ['karte', 'seil'], merker: { ...m, ...bilanz(m) } }; };
export const proben = {
  'Nur Ausreden': probeMit({ antwort: 'denkmal', tuer: 'geheim', see: 'heilwasser', knick: 'faehre' }),
  'Mal so, mal so': probeMit({ antwort: 'koffer', tuer: 'vergessen', see: 'heilwasser', knick: 'bruecke' }),
  'Nur Geständnisse': probeMit({ antwort: 'klecks', tuer: 'vergessen', see: 'tasse', knick: 'hosentasche' })
};
export const probe = proben['Mal so, mal so'];
