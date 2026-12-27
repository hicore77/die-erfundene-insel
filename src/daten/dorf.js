// Ort „Dorf Vorläufig“: Dinge, Gespräche, Rätsel „Haus ohne Tür“. Reine Daten, Befehle wie in strand.js.
// Hierher führen zwei Wege: route 'weg' endet auf dem Dorfplatz, route 'umweg' in Heddas Hinterhof.

// Steht auf dem Vorhang, während der Ort aufgebaut wird
export const anreise = { weg: 'Achthundertelf Schritte später …', umweg: 'Einige Wurzeln, zwei Spinnweben und einen Zaun später …', see: 'Hundert Schritte zurück ins Dorf …', lager: 'Den Trampelpfad hinunter. Er war die ganze Zeit da …' };

export const figuren = {
  hedda: { name: 'Hedda Fußnote', farbe: '#f2a7c0' }
};

export const gegenstaende = {
  treibholz: { name: 'Treibholz', text: 'Trockenes Treibholz. Es ist einmal um die halbe Welt geschwommen, um hier auf einem Stapel zu liegen.' },
  nassholz: { name: 'Nasses Treibholz', text: 'Jetzt ist es wieder nass. Es wirkt zufriedener.' },
  seil: { name: 'Seile', text: 'Drei Seile, ordentlich aufgerollt. Auf dem Anhänger steht: „Seil, vermutlich“.' }
};

// Den See ändert Bastian nur dort, wo er sieht, was dabei herauskommt
const erstAmSee = { wenn: { see: 'tasse', seeFrei: false }, tue: [['sag', 'bastian', 'Das mache ich am See. Dann sehe ich wenigstens gleich, was ich angerichtet habe.']] };
const tausch = [
  ['nimm', 'oeffnung'], ['gib', 'nachtruhe'], ['klang', 'nehmen'], ['szene', 'tausch'], ['setze', 'getauscht', true],
  ['sag', 'hedda', '„Durchgehend geöffnet“! Das ist ja noch schöner als die Suppe. Fußnote: Alles ist schöner als die Suppe.'],
  ['sag', 'bastian', 'Dafür nehme ich die Nachtruhe mit.'],
  ['sag', 'hedda', 'Bitte. Ich hatte sie nie.']
];

// Bügeleisen leihen und Post einwerfen, beides für Griets Lager
const eisenLeihen = [
  ['gib', 'eisen'], ['setze', 'eisenWeg', true], ['klang', 'nehmen'],
  ['sag', 'hedda', 'Eine ganze Schlucht! Und ich ärgere mich über Kragen. Hier, nehmen Sie. Fußnote: Papier nur mit einem feuchten Tuch dazwischen. Ich hatte einmal ein Kochbuch.'],
  ['sag', 'bastian', 'Hatte?'],
  ['sag', 'hedda', 'Seitdem gibt es nur noch Suppe.']
];
const einwerfen = [
  ['nimm', 'antrag'], ['kamera', 'briefkasten'], ['klang', 'stempel'],
  ['sag', 'bastian', 'Antrag auf Abnahme, eingeworfen. „Leerung: bald.“ Na gut. Dann kann es ja nur noch Wochen …'],
  ['klang', 'glocke'], ['setze', 'ennoDa', true],
  ['kamera', 'hedda'],
  ['sag', 'hedda', 'Haben Sie das gesehen? Der Strandvogt! Quer über den Platz, mit einem Brief im Mund und dem Maßband in der Hand. Fußnote: Er hat „Endlich!“ gerufen.'],
  ['sag', 'bastian', 'So schnell war noch nie ein Amt.'],
  ['kamera', null]
];

export const kombinationen = {
  'karte+kohle': [erstAmSee, { tue: [['karte', 'tuer']] }],
  'karte+knoedel': [erstAmSee, { tue: [['sag', 'bastian', 'Radieren mit Knödel. Nur nicht hier, hier wohnt die Köchin.']] }],
  'brot+karte': [erstAmSee, { tue: [['sag', 'bastian', 'Radieren? Im Dorf wohnen Leute. Am Ende fehlt jemandem das Dach.']] }],
  'karte+treibholz': [['sag', 'bastian', 'Holz auf Papier. So ähnlich fing das Papier auch an.']],
  'karte+nassholz': [['sag', 'bastian', 'Nasses Holz an meine Karte? Der Kaffeefleck reicht mir.']],
  'kohle+treibholz': [['sag', 'bastian', 'Ich könnte ein Gesicht darauf malen. Dann müsste ich ihm aber einen Namen geben.']]
};

export const start = [
  { wenn: { route: 'umweg' }, tue: [
    ['kamera', 'hof'],
    ['sag', 'bastian', 'Mülltonnen, Wäscheleine, Holzstapel. Ich bin entweder in einem Hinterhof oder in meiner Wohnung.'],
    ['kamera', 'hedda'],
    ['sag', 'hedda', 'Wer kommt denn da hinten herum? Den Hintereingang benutzen nur Lieferanten. Fußnote: und Könige auf der Flucht.'],
    ['sag', 'bastian', 'Kartenzeichner. Auf der Flucht vor einem Strandvogt.'],
    ['sag', 'hedda', 'Das lasse ich gelten.'],
    ['kamera', null]
  ] },
  { tue: [
    ['kamera', 'ankunft'],
    ['sag', 'bastian', 'Das Dorf Vorläufig. Auf der Karte sind es drei Häuschen, je vier Striche. Zwei davon habe ich im Halbschlaf gezeichnet. Man sieht, welche.'],
    ['kamera', 'hedda'],
    ['sag', 'hedda', 'Ein Gast! Über den Hauptweg! Willkommen in der „Legende“. Fußnote: Die Legende ist die Suppe.'],
    ['kamera', null]
  ] }
];

export const dinge = {
  hedda: {
    name: 'Hedda Fußnote', tat: 'Reden',
    ansehen: [{ tue: [['sag', 'bastian', 'Die Wirtin. Sie redet in Fußnoten. Ich glaube, unten an der Schürze steht das Kleingedruckte.']] }],
    nutzen: [{ tue: [['gespraech', 'hedda']] }],
    mit: {
      karte: [{ tue: [['sag', 'hedda', 'Hübsch. Mein Haus ist schief. Fußnote: Es war gerade, bis es jemand so gezeichnet hat.']] }],
      zwieback: [{ tue: [['sag', 'hedda', 'Schiffszwieback! Den hebe ich auf. Fußnote: Mir fehlt noch eine Stufe an der Treppe.']] }],
      oeffnung: [{ tue: tausch }],
      nachtruhe: [{ tue: [['sag', 'hedda', 'Getauscht ist getauscht. Fußnote: Ich habe seit eben durchgehend geöffnet, ich habe gar keine Zeit für Reklamationen.']] }],
      kamille: [{ tue: [['sag', 'hedda', 'Ziehen lassen, trinken, hinlegen. Fußnote: In dieser Reihenfolge. Mein Onkel hat es andersherum versucht.']] }],
      tuch: [{ tue: [['sag', 'hedda', 'Das Tuch bekomme ich wieder. Fußnote: gebügelt.']] }],
      teebeutel: [{ tue: [['sag', 'hedda', 'So große Tassen habe ich nicht. Fußnote: Aber ich höre, Sie haben da etwas in Aussicht.']] }],
      knoedel: [{ tue: [['sag', 'hedda', 'Umtausch ausgeschlossen. Fußnote: Aus gutem Grund.']] }],
      brot: [{ tue: [['sag', 'hedda', 'Ist das ein Knödel? Fußnote: Falls nein, dann bitte weg von meinen Knödeln.']] }],
      kohle: [{ tue: [['sag', 'hedda', 'Damit schreibe ich sonst die Speisekarte. Fußnote: Sie besteht aus einem Wort.']] }],
      treibholz: [{ tue: [['sag', 'hedda', 'Für den Herd, sehr aufmerksam. Fußnote: Trocken brennt es sauber, nass qualmt es wie mein Onkel.']] }],
      nassholz: [{ tue: [['sag', 'hedda', 'Nass? Das qualmt nur. Fußnote: Rauch kriecht in jede Ritze, das merken Sie noch in drei Wochen.']] }],
      eisen: [{ tue: [['sag', 'hedda', 'Erst heiß machen, dann bügeln, dann zurückbringen. Fußnote: Die meisten hören nach dem zweiten Punkt auf.']] }],
      heisseisen: [{ tue: [['sag', 'hedda', 'Damit bitte nicht auf die Leute zeigen. Fußnote: Mein Onkel ist seitdem sehr faltenfrei.']] }],
      segeltuch: [{ tue: [['sag', 'hedda', 'Für die Leine? Die ist voll. Fußnote: Der Strumpf braucht Platz.']] }],
      nasstuch: [{ tue: [['sag', 'hedda', 'Sie tropfen auf meine Veranda. Fußnote: Das ist das erste Mal, dass hier gewischt wird.']] }],
      horizont: [{ tue: [['sag', 'hedda', 'Sehr schön. Fußnote: Hängen Sie ihn etwas höher, dann sieht das Dorf größer aus.']] }],
      antrag: [{ tue: [['sag', 'hedda', 'Post gehört in den Briefkasten, dort drüben. Fußnote: In die Suppe geht auch, das dauert nur länger.']] }],
      seil: [{ tue: [['sag', 'hedda', 'Behalten Sie die ruhig. Fußnote: Zurückbringen dürfen Sie sie trotzdem.']] }]
    }
  },

  vorrat: {
    name: 'Haus ohne Tür', tat: 'Hineingehen',
    nameWenn: [{ wenn: { tuerOffen: true }, name: 'Vorratshaus' }],
    ansehen: [
      { wenn: { tuerOffen: true }, tue: [['sag', 'bastian', 'Ein Haus mit Tür. Man unterschätzt das, bis man keine hat.']] },
      { wenn: { kopf: true }, tue: [['sag', 'bastian', 'Es steht auf dem Dach. Die übrigen Häuser tun so, als hätten sie nichts gesehen.']] },
      { wenn: { tuer: 'geheim' }, tue: [['sag', 'bastian', 'Irgendwo hier ist jetzt ein Geheimeingang. Er ist wirklich gut gemacht. Man müsste sehen können, wo es durch die Ritzen zieht.']] },
      { wenn: { tuer: 'geliefert' }, tue: [['sag', 'bastian', 'Das Haus wartet auf seine Tür. Die Tür wartet auf ein Haus, das andersherum steht.']] },
      { wenn: { tuer: 'vergessen' }, tue: [['sag', 'bastian', 'Ganz schwach sieht man Bleistiftstriche. Da war einmal eine Tür geplant. Ich wurde wohl zum Essen gerufen.']] },
      { tue: [['sag', 'bastian', 'Vier Wände, ein Dach, ein Fenster für Mäuse. Keine Tür. Das kommt davon, wenn man Häuser mit vier Strichen zeichnet.']] }
    ],
    nutzen: [
      { wenn: { tuerOffen: true, 'hat:seil': false }, tue: [
        ['gib', 'seil'], ['klang', 'nehmen'],
        ['sag', 'bastian', 'Seile! Dazu Suppe in Fässern und ein Käse, der mich gegrüßt hat.'],
        ['sag', 'hedda', 'Dann ab zu Griet, den Wegweiser entlang. Fußnote: Sagen Sie ihr, sie schuldet mir noch neunzehn Suppen.']
      ] },
      { wenn: { tuerOffen: true }, tue: [['sag', 'bastian', 'Die Seile habe ich. Mit dem Käse möchte ich nicht allein sein.']] },
      { wenn: { kopf: true }, tue: [['sag', 'bastian', 'Kopfüber steht es schon. Jetzt fehlt nur noch die Tür. Die lehnt ja daneben.']] },
      { tue: [['sag', 'bastian', 'Ich bin gegen die Wand gelaufen. Als Kartenzeichner nenne ich das eine Vermessung.']] }
    ],
    mit: {
      karte: [
        { wenn: { tuer: 'geliefert', kopf: false }, tue: [['karte', 'drehen']] },
        { wenn: { tuer: 'vergessen', tuerOffen: false, 'hat:kohle': true }, tue: [['karte', 'tuer']] },
        { wenn: { tuer: 'vergessen', tuerOffen: false }, tue: [['sag', 'bastian', 'Auf der Karte ist die Tür genauso blass. Ich müsste sie nachziehen, mit etwas richtig Schwarzem.']] },
        { tue: [['karte', 'ansehen']] }
      ],
      kohle: [
        { wenn: { tuer: 'vergessen', tuerOffen: false }, tue: [['sag', 'bastian', 'Direkt auf die Wand? Dann habe ich ein bemaltes Haus. Echt wird nur, was auf der Karte steht.']] },
        { tue: [['sag', 'bastian', 'Ich male nicht auf fremde Häuser. Außer auf Papier, da mache ich es beruflich.']] }
      ],
      treibholz: [{ tue: [['sag', 'bastian', 'Klopf, klopf. Niemand da. Und wenn, könnte er nicht aufmachen.']] }],
      nassholz: [
        { wenn: { tuer: 'geheim', tuerOffen: false }, tue: [['sag', 'bastian', 'Nasses Holz allein zeigt mir nichts. Es müsste qualmen.']] },
        { tue: [['sag', 'bastian', 'Klopf, klatsch. Kein Fortschritt.']] }
      ]
    }
  },

  tuer: {
    name: 'Gelieferte Tür', tat: 'Einbauen', sichtbarWenn: { tuer: 'geliefert', tuerOffen: false },
    ansehen: [{ tue: [['sag', 'bastian', 'Eine schöne Tür. Auf dem Lieferschein steht: „Nur für Häuser, die auf dem Kopf stehen. Umtausch ausgeschlossen.“']] }],
    nutzen: [
      { wenn: { kopf: true }, tue: [
        ['kamera', 'vorrat'], ['klang', 'stempel'], ['szene', 'einbau'], ['setze', 'tuerOffen', true],
        ['sag', 'bastian', 'Passt! Eine richtige Tür in einem falschen Haus.'],
        ['sag', 'hedda', 'Und der Käse hängt jetzt an der Decke. Fußnote: Da kommt wenigstens keine Maus hin.'],
        ['kamera', null]
      ] },
      { tue: [['sag', 'bastian', 'Die Angeln sitzen verkehrt herum, die Klinke auch. Entweder drehe ich die Tür um oder das Haus.'], ['sag', 'hedda', 'Die Tür ist vom Umtausch ausgeschlossen. Fußnote: Das Haus nicht.']] }
    ],
    mit: {
      karte: [
        { wenn: { kopf: false }, tue: [['karte', 'drehen']] },
        { tue: [['sag', 'bastian', 'Gedreht ist genug. Mir ist noch vom Schiff schwindelig.']] }
      ],
      kohle: [{ tue: [['sag', 'bastian', 'Ich könnte „oben“ und „unten“ vertauschen. Aber die Tür kann lesen, fürchte ich.']] }]
    }
  },

  herd: {
    name: 'Herd', tat: 'Hineingreifen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Herd im Freien. Er zieht gut. Der Rauch treibt genau zum Vorratshaus hinüber, wenn es denn einmal raucht.']] }],
    nutzen: [
      { wenn: { 'hat:kohle': false }, tue: [
        ['gib', 'kohle'], ['klang', 'nehmen'],
        ['sag', 'bastian', 'Heiß, heiß, heiß! Aber jetzt habe ich einen Kohlestift.'],
        ['sag', 'hedda', 'Dafür habe ich eine Zange. Fußnote: hatte. Sie ist in der Suppe.']
      ] },
      { tue: [['sag', 'bastian', 'Einmal fasst man in einen Herd. Beim zweiten Mal ist es kein Versehen mehr.']] }
    ],
    mit: {
      nassholz: [
        { wenn: { tuer: 'geheim', tuerOffen: false }, tue: [
          ['nimm', 'nassholz'], ['kamera', 'vorrat'], ['szene', 'rauch'], ['setze', 'tuerOffen', true],
          ['sag', 'bastian', 'Da! Der Rauch zieht durch einen Spalt. Der Spalt hat vier Ecken und eine Klinke.'],
          ['sag', 'hedda', 'Der Geheimeingang! Direkt vorn in der Mitte. Fußnote: Das ist ja das Geheime daran.'],
          ['kamera', null]
        ] },
        { tue: [['sag', 'bastian', 'Das gäbe nur Qualm. Dafür brauche ich erst einen guten Grund. Oder einen schlechten.']] }
      ],
      treibholz: [
        { wenn: { tuer: 'geheim', tuerOffen: false }, tue: [['sag', 'bastian', 'Brennt hell und sauber, kein bisschen Rauch. Ich ziehe es wieder heraus. Es ist zu trocken.']] },
        { tue: [['sag', 'hedda', 'Danke, es ist warm genug. Fußnote: Fragen Sie die Suppe.']] }
      ],
      eisen: [{ tue: [['nimm', 'eisen'], ['gib', 'heisseisen'], ['klang', 'reiben'], ['sag', 'bastian', 'Schön heiß. Es hält die Wärme gut. Besser als ich.']] }],
      heisseisen: [{ tue: [['sag', 'bastian', 'Noch heißer, und es bügelt sich durch die Tasche.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Karte in den Herd? Dann hätten wir hier bald ein sehr warmes Dorf.']] }],
      zwieback: [{ tue: [['sag', 'bastian', 'Zweimal gebacken ist er schon, daher der Name. Beim dritten Mal wird er ein Dachziegel.']] }],
      brot: [{ tue: [['sag', 'bastian', 'Ein Radierer im Ofen gibt höchstens Radierbrötchen.']] }]
    }
  },

  holz: {
    name: 'Holzstapel', tat: 'Nehmen',
    ansehen: [{ tue: [['sag', 'bastian', 'Treibholz, säuberlich gestapelt und knochentrocken. Hier liegt mehr Schiff als in manchem Hafen.']] }],
    nutzen: [
      { wenn: { 'hat:treibholz': false, 'hat:nassholz': false, tuerOffen: false }, tue: [['gib', 'treibholz'], ['klang', 'nehmen'], ['sag', 'bastian', 'Ein Scheit Treibholz. Es riecht nach Abenteuer. Und nach Fisch.']] },
      { wenn: { tuerOffen: true }, tue: [['sag', 'bastian', 'Kein Holz mehr. Ich habe schon genug angestellt.']] },
      { tue: [['sag', 'bastian', 'Eins reicht. Ich will ja kein Schiff daraus bauen. Noch nicht.']] }
    ]
  },

  traenke: {
    name: 'Tränke', tat: 'Trinken',
    ansehen: [{ tue: [['sag', 'bastian', 'Eine Pferdetränke. Pferde gibt es hier keine. Ich habe sie auf der Karte vergessen.']] }],
    nutzen: [{ tue: [['sag', 'bastian', 'Ich trinke nicht aus einer Tränke. Ich bin schiffbrüchig, nicht beschlagen.']] }],
    mit: {
      treibholz: [{ tue: [['klang', 'wasser'], ['nimm', 'treibholz'], ['gib', 'nassholz'], ['sag', 'bastian', 'Vollgesogen bis zum letzten Astloch. Das brennt nicht mehr. Das qualmt höchstens.']] }],
      nassholz: [{ tue: [['sag', 'bastian', 'Noch nasser geht nicht. Dann wäre es Wasser mit Maserung.']] }],
      segeltuch: [
        { wenn: { knick: 'hosentasche' }, tue: [['klang', 'wasser'], ['nimm', 'segeltuch'], ['gib', 'nasstuch'], ['sag', 'bastian', 'Eingetaucht und ausgewrungen. Endlich hat die Tränke auch einmal etwas zu tun.']] },
        { tue: [['sag', 'bastian', 'Auf nassem Tuch hält keine Kohle. Das bleibt trocken.']] }
      ],
      heisseisen: [{ tue: [['sag', 'bastian', 'Dann wäre es wieder kalt. Und die Tränke eine Suppe.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Die Karte bleibt trocken. Sonst haben hier alle einen feuchten Keller.']] }],
      zwieback: [{ tue: [['klang', 'wasser'], ['nimm', 'zwieback'], ['gib', 'brot'], ['sag', 'bastian', 'Weich geworden. Eine Brotkugel. Vielleicht mögen Pferde so etwas.']] }],
      kohle: [{ tue: [['sag', 'bastian', 'Dann hätte ich Tinte. Und keinen Stift.']] }]
    }
  },

  griet: {
    name: 'Wegweiser zu Griets Lager', tat: 'Hingehen',
    ansehen: [{ tue: [['sag', 'bastian', '„Griets Lager, hundert Schritte. Ohne Seile zweihundert, wegen Rückweg.“']] }],
    nutzen: [
      { wenn: { lagerDa: true }, tue: [['ort', 'lager', 'dorf']] },
      { wenn: { 'hat:seil': true }, tue: [['ort', 'see']] },
      { wenn: { tuer: '' }, tue: [['sag', 'bastian', 'Griet kenne ich nicht. Ich frage lieber erst jemanden, der sie kennt.']] },
      { tue: [['sag', 'bastian', 'Ohne Seile nimmt Griet mich nicht mit. Und die Seile liegen in einem Haus ohne Tür.']] }
    ]
  },

  strandweg: {
    name: 'Weg zum Strand', tat: 'Zurückgehen',
    ansehen: [{ tue: [['sag', 'bastian', 'Unten liegt der Strand. Ein kleiner Lichtpunkt geht auf und ab. Enno misst.']] }],
    nutzen: [{ tue: [['sag', 'bastian', 'Zurück zu Enno? Er würde meine Abwesenheit vermessen und sie zu kurz finden.']] }]
  },

  nachtschild: {
    name: 'Schild „Nachtruhe“', tat: 'Abnehmen',
    nameWenn: [{ wenn: { getauscht: true }, name: 'Schild „Durchgehend geöffnet“' }],
    ansehen: [
      { wenn: { getauscht: true }, tue: [['sag', 'bastian', '„Durchgehend geöffnet“. Heddas Suppe kennt jetzt keinen Feierabend mehr. Es tut mir für alle leid.']] },
      { tue: [['sag', 'bastian', 'Neben der Tür hängt ein Schild: „Nachtruhe“. Von irgendwo hinter dem Dorf singt jemand dagegen an.']] }
    ],
    nutzen: [
      { wenn: { getauscht: true }, tue: [['sag', 'hedda', 'Das bleibt hängen! Fußnote: Heute war schon jemand da. Sie.']] },
      { wenn: { 'hat:oeffnung': true }, tue: [['sag', 'hedda', 'Das Schild nehmen und ein Loch dalassen? Fußnote: Ein leerer Nagel ist schlechte Werbung.'], ['sag', 'bastian', 'Ich hätte da zufällig ein anderes.'], ...tausch] },
      { wenn: { see: 'heilwasser' }, tue: [['sag', 'hedda', 'Das Schild nehmen und ein Loch dalassen? Fußnote: Ein leerer Nagel ist schlechte Werbung. Bringen Sie mir ein besseres, dann reden wir.']] },
      { tue: [['sag', 'hedda', 'Hände weg, das hängt da wegen des Gesangs. Fußnote: Es hilft nicht. Aber ich habe es gesagt.']] }
    ],
    mit: {
      oeffnung: [{ tue: tausch }],
      kohle: [{ tue: [['sag', 'bastian', 'Ich schreibe „bitte“ dazu. Nein. Dann hält sich erst recht niemand daran.']] }]
    }
  },

  waescheleine: {
    name: 'Wäscheleine', tat: 'Abnehmen',
    ansehen: [{ tue: [['sag', 'bastian', 'Geschirrtücher, Schürzen, ein einzelner Strumpf. Der Strumpf hat eine eigene Klammer mit Namen.']] }],
    nutzen: [
      { wenn: { see: 'tee', seeFrei: false, 'hat:tuch': false, 'hat:teebeutel': false }, tue: [['gib', 'tuch'], ['klang', 'nehmen'], ['sag', 'bastian', 'Ein Geschirrtuch, dünn und sauber. Ich hinterlasse dafür ein schlechtes Gewissen. Es trocknet noch.']] },
      { wenn: { see: 'tee' }, tue: [['sag', 'bastian', 'Eins genügt. Den Strumpf rühre ich nicht an, der gehört jemandem mit Klammern.']] },
      { tue: [['sag', 'bastian', 'Fremde Wäsche nehme ich nur im Notfall ab. Noch ist nur alles schiefgegangen, das ist kein Notfall.']] }
    ],
    mit: { seil: [{ tue: [['sag', 'bastian', 'Drei Leinen mehr, und Hedda wäscht auch noch für die Nachbarinsel.']] }] }
  },

  kamille: {
    name: 'Blumenkasten', tat: 'Pflücken',
    ansehen: [{ tue: [['sag', 'bastian', 'Kamille. Beruhigt den Magen, sogar durch bloßes Danebenstehen.']] }],
    nutzen: [
      { wenn: { uebel: true, 'hat:kamille': false, 'hat:teebeutel': false, seeFrei: false }, tue: [['gib', 'kamille'], ['klang', 'nehmen'], ['sag', 'hedda', 'Nehmen Sie, nehmen Sie. Fußnote: So grün wie Sie ist hier sonst nur der Käse.'], ['sag', 'bastian', 'Ein ganzer Strauß. So viel Magen habe ich gar nicht.']] },
      { wenn: { uebel: true }, tue: [['sag', 'bastian', 'Mir geht es wieder besser. Ich möchte es dabei belassen.']] },
      { tue: [['sag', 'hedda', 'Finger weg von meiner Kamille! Fußnote: Sie bekommen welche, wenn Ihnen schlecht ist.'], ['sag', 'bastian', 'Mir ist nicht schlecht.'], ['sag', 'hedda', 'Sie haben die Suppe noch nicht probiert.']] }
    ]
  },

  buegeltisch: {
    name: 'Bügeltisch', tat: 'Bügeln',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Bügeltisch auf der Veranda. Die Tischdecken hier sind glatter als das Meer.']] }],
    nutzen: [
      { wenn: { eisenWeg: true }, tue: [['sag', 'hedda', 'Ohne Eisen ist das nur ein Tisch. Fußnote: So ruhig war es hier noch nie. Die Tischdecken entspannen sich.']] },
      { wenn: { knick: 'hosentasche' }, tue: [['sag', 'hedda', 'Das Eisen bleibt hier. Fußnote: Es ist verliehen, an mich.'], ['sag', 'bastian', 'Ich müsste damit eine Schlucht ausbügeln.'], ...eisenLeihen] },
      { tue: [['sag', 'hedda', 'Das Eisen bleibt hier. Fußnote: Es ist verliehen, an mich.']] }
    ],
    mit: { eisen: [{ wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Das mache ich drüben im Lager, mit Blick auf die Schlucht. Beim Bügeln will ich sehen, was ich platt mache.']] }], heisseisen: [{ wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Das mache ich drüben im Lager, mit Blick auf die Schlucht. Beim Bügeln will ich sehen, was ich platt mache.']] }], nasstuch: [{ wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Das mache ich drüben im Lager, mit Blick auf die Schlucht. Beim Bügeln will ich sehen, was ich platt mache.']] }], karte: [{ wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Das mache ich drüben im Lager, mit Blick auf die Schlucht. Beim Bügeln will ich sehen, was ich platt mache.']] }, { tue: [['sag', 'hedda', 'Den Knick bügele ich Ihnen gern heraus. Fußnote: heute nicht, heute ist Suppe.']] }] }
  },

  // ---- Reiner Spaß, hat mit keinem Rätsel zu tun ----
  huhn: {
    name: 'Bürgermeisterin', tat: 'Vorsprechen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Huhn mit Amtskette. Es sieht mich an, als hätte ich einen Antrag vergessen.']] }],
    nutzen: [{ reihum: [
      [['gag', 'huhn'], ['sag', 'bastian', 'Frau Bürgermeisterin? Ich hätte da eine Frage.'], ['sag', 'hedda', 'Einstimmig gewählt. Fußnote: Die andere Kandidatin war die Suppe.']],
      [['gag', 'huhn'], ['sag', 'bastian', 'Sie hat genickt. Dann hat sie einen Wurm gegessen. Ich glaube, das war der Beschluss.']],
      [['gag', 'huhn'], ['sag', 'bastian', 'Sie vertagt mich.']]
    ] }]
  },
  denkmal: {
    name: 'Denkmal', tat: 'Hinaufsteigen',
    ansehen: [{ tue: [['sag', 'bastian', '„Dem Gründer des Dorfes. Figur folgt.“ Der Sockel ist schon sehr würdevoll.']] }],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'Ich stelle mich kurz darauf. Nein. Zu viel Verantwortung.']],
      [['sag', 'hedda', 'Da oben darf nur der Gründer stehen. Fußnote: Wir suchen noch jemanden, der schuld ist.'], ['sag', 'bastian', 'Schöner Sockel. Ich gehe dann mal weiter.']]
    ] }]
  },
  briefkasten: {
    name: 'Briefkasten', tat: 'Öffnen',
    ansehen: [{ tue: [['sag', 'bastian', 'Leerung: „bald“. Das Dorf heißt nicht umsonst Vorläufig.']] }],
    mit: { antrag: [{ tue: einwerfen }] },
    nutzen: [{ wenn: { 'hat:antrag': true }, tue: einwerfen }, { reihum: [
      [['sag', 'bastian', 'Ein Brief vom Fels? Nein. Nur ein Prospekt für Flaschenpost. Die sind wirklich überall.']],
      [['sag', 'bastian', 'Jetzt ist ein Zettel darin: „Bitte nicht in fremde Briefkästen schauen.“ Das ging schnell.']]
    ] }]
  }
};

export const gespraeche = {
  hedda: {
    anfang: [
      { wenn: { knickFrei: true }, zeilen: [['hedda', 'Man kann wieder zum Kreuz gehen, höre ich. Fußnote: Ich warte hier. Ich warte bei Schätzen immer hier.']] },
      { wenn: { knick: 'bruecke', ennoDa: true }, zeilen: [['hedda', 'Seit der Strandvogt weg ist, misst hier keiner mehr nach. Fußnote: Die Suppenteller sind sofort kleiner geworden.']] },
      { wenn: { knick: 'bruecke' }, zeilen: [['hedda', 'Sie haben eine Brücke bauen lassen! In einem Tag! Fußnote: Auf mein Dach warte ich seit elf Jahren.']] },
      { wenn: { knick: 'faehre' }, zeilen: [['hedda', 'Eine Fähre ohne Wasser. Fußnote: Hier wundert sich keiner mehr. Wir haben auch ein Rathaus mit Federn.']] },
      { wenn: { knick: 'hosentasche', eisenWeg: true }, zeilen: [['hedda', 'Und, ist die Insel schon glatt? Fußnote: Vergessen Sie die Ecken nicht. Die Ecken vergessen alle.']] },
      { wenn: { knick: 'hosentasche' }, zeilen: [['hedda', 'In der Hosentasche! Fußnote: Die Insel ist also vom Sitzen so schief. Ich dachte immer, das wäre die Suppe.']] },
      { wenn: { seeFrei: true }, zeilen: [['hedda', 'Hören Sie das? Nichts. Fußnote: Ich habe vor Schreck die Suppe umgerührt.']] },
      { wenn: { see: 'heilwasser', getauscht: true }, zeilen: [['hedda', 'Durchgehend geöffnet! Fußnote: Ich müsste jetzt nur noch jemanden finden, der durchgehend isst.']] },
      { wenn: { see: 'heilwasser' }, zeilen: [['hedda', 'Drei Leute im Bademantel haben gefragt, ob die Suppe ärztlich angeordnet ist. Fußnote: Seit heute ja.']] },
      { wenn: { see: 'tee', uebel: true }, zeilen: [['hedda', 'Na, wieder Farbe im Gesicht? Fußnote: Ich meine eine andere.']] },
      { wenn: { see: 'tee' }, zeilen: [['hedda', 'Der ganze See ist jetzt Tee, höre ich. Und das Ungeheuer spreizt einen Arm ab. Fußnote: Es singt trotzdem.']] },
      { wenn: { see: 'tasse' }, zeilen: [['hedda', 'Sie waren das also mit dem Kaffee. Fußnote: Das Dorf schläft seit drei Wochen nicht. Wir haben Ihnen einen Dankesbrief geschrieben, er ist sehr kurz.']] },
      { wenn: { 'hat:seil': true }, zeilen: [['hedda', 'Immer noch hier? Griet wartet nicht gern. Fußnote: Griet wartet überhaupt nicht.']] },
      { wenn: { heddaBekannt: false, route: 'umweg' }, zeilen: [
        ['hedda', 'So, der Herr vom Hinterhof. Ich bin Hedda, mir gehört die „Legende“. Fußnote: Vorn stehen die Gäste, hinten stehen die Eimer. Sie dürfen jetzt vorn stehen.'],
        ['bastian', 'Bastian Kringel. Ein Aufstieg. Danke.']
      ] },
      { wenn: { heddaBekannt: false }, zeilen: [
        ['hedda', 'Hedda, Wirtin. Setzen Sie sich. Fußnote: Die Stühle kommen nächste Woche.'],
        ['bastian', 'Bastian Kringel. Ich stehe gern.']
      ] },
      { wenn: { tuerOffen: true }, zeilen: [['hedda', 'Eine Tür! Man kann hineingehen und sogar wieder heraus. Fußnote: Holen Sie sich die Seile.']] },
      { zeilen: [['hedda', 'Suppe? Fußnote: Das war keine Frage, es gibt nichts anderes.']] }
    ],
    danach: [['setze', 'heddaBekannt', true]],
    wahl: [
      { text: 'Warum reden Sie in Fußnoten?', einmal: true, zeilen: [
        ['hedda', 'Weil im Haupttext kein Platz war.'],
        ['bastian', 'Und was steht im Haupttext?'],
        ['hedda', 'Siehe Fußnote.']
      ] },
      { text: 'Wieso heißt das Dorf Vorläufig?', einmal: true, zeilen: [
        ['hedda', 'So steht es auf der Karte. Seitdem wird hier nichts fertig. Fußnote: Das Rathaus ist ein Huhn.'],
        ['bastian', '(Ich wollte mir noch einen besseren Namen überlegen. Dann war die Tinte trocken.)']
      ] },
      { text: 'Ich suche ein Schiff, das hier wegfährt.', wenn: { tuer: '' }, zeilen: [
        ['hedda', 'Griet Zinnober hat eins. Sie nimmt jeden mit, der ihr Seile bringt. Fußnote: Ihre alten hat das Ungeheuer gegessen.'],
        ['bastian', 'Und wo bekomme ich Seile?'],
        ['hedda', 'In meinem Vorratshaus, dort drüben. Da liegt alles. Nur hinein kommt keiner, es hat keine Tür.'],
        ['hedda', 'Sie kennen sich doch mit Plänen aus. Warum hat mein Vorratshaus keine Tür?']
      ], weiter: 'tuerfrage' },
      { text: 'Wie findet man einen Geheimeingang?', wenn: { tuer: 'geheim', tuerOffen: false }, zeilen: [
        ['hedda', 'Man sieht ihn nicht, aber es zieht. Rauch findet jede Ritze. Fußnote: Mein Herd raucht leider nie, ich habe nur trockenes Holz.']
      ] },
      { text: 'Die Tür passt nicht.', wenn: { tuer: 'geliefert', tuerOffen: false }, zeilen: [
        ['hedda', 'Sie ist für ein Haus, das auf dem Kopf steht. Fußnote: Auf einer Karte ist oben immer da, wo man sie hält.']
      ] },
      { text: 'Womit zieht man einen Strich nach?', wenn: { tuer: 'vergessen', tuerOffen: false }, zeilen: [
        ['hedda', 'Ich schreibe die Speisekarte mit Kohle aus dem Herd. Fußnote: Die Wand lassen Sie in Ruhe. Klären Sie das mit Ihrer Karte.']
      ] },
      { text: 'Am See singt jemand und lässt mich nicht vorbei.', wenn: { hierBekannt: true, see: '' }, zeilen: [
        ['hedda', 'Das Ungeheuer. Es findet seit drei Wochen keinen Schlaf. Fußnote: wir auch nicht. Ich habe ein Schild aufgehängt.'],
        ['hedda', 'Es fragt jeden, warum es in Kaffee wohnt. Fußnote: Bisher wusste es keiner. Sie werden gerade rot.']
      ] },
      { text: 'Wie wird man Kurgäste los?', wenn: { see: 'heilwasser', schildAb: false }, zeilen: [
        ['hedda', 'Gar nicht. Sie baden, solange da ein Schild steht, das es erlaubt. Fußnote: Kurgäste glauben alles, was gedruckt ist.']
      ] },
      { text: 'Tauschen wir Schilder?', wenn: { 'hat:oeffnung': true }, zeilen: [], tue: tausch },
      { text: 'Einen Teller Suppe, bitte.', wenn: { see: 'tee', uebel: false, seeFrei: false }, zeilen: [
        ['hedda', 'Sie bestellen sie? Freiwillig? Fußnote: Setzen Sie sich vorher hin. Ach so, die Stühle.']
      ], tue: [
        ['klang', 'wasser'], ['setze', 'uebel', true],
        ['sag', 'bastian', 'Sie schmeckt nach Fisch, nach Käse und ganz leicht nach Zange.'],
        ['sag', 'bastian', 'Mir ist schlecht.'],
        ['sag', 'hedda', 'Na also. Dann dürfen Sie jetzt an die Kamille. Fußnote: So trägt sich hier ein Geschäft das andere.']
      ] },
      { text: 'Womit hält man lose Blüten zusammen?', wenn: { see: 'tee', 'hat:kamille': true, 'hat:tuch': false }, zeilen: [
        ['hedda', 'Mit einem Teebeutel. Fußnote: In Seegröße habe ich keine. Höchstens Geschirrtücher, die hängen hinten auf der Leine.']
      ] },
      { text: 'Haben Sie etwas Weiches aus Brot?', wenn: { see: 'tasse', kaff: false, 'hat:knoedel': false }, zeilen: [
        ['hedda', 'Knödel von gestern. Fußnote: Gestern waren es auch schon die von gestern.'],
        ['bastian', 'Wunderbar. Ich möchte damit radieren.'],
        ['hedda', 'Das ist das Netteste, was je jemand damit vorhatte.']
      ], tue: [['gib', 'knoedel'], ['klang', 'nehmen']] },
      { text: 'Dürfte ich mir Ihr Bügeleisen leihen?', wenn: { knick: 'hosentasche', eisenWeg: false }, zeilen: [
        ['hedda', 'Das Eisen bleibt hier. Fußnote: Es ist verliehen, an mich.'],
        ['bastian', 'Ich müsste damit eine Schlucht ausbügeln.']
      ], tue: eisenLeihen },
      { text: 'Wer nimmt auf dieser Insel Brücken ab?', wenn: { knick: 'bruecke', ennoDa: false }, zeilen: [
        ['hedda', 'Der Strandvogt nimmt alles ab. Fußnote: Mir zum Beispiel die Laune. Man muss ihm nur schreiben, er wartet seit Jahren auf Post.']
      ] },
      { text: 'Was hilft gegen Seekrankheit?', wenn: { knick: 'faehre', knickFrei: false }, zeilen: [
        ['hedda', 'Meine Suppe. Fußnote: Danach weiß man, dass es noch schlimmer geht. Die Seeleute nehmen etwas Trockenes und schauen dabei auf den Horizont.']
      ] },
      { text: 'Ich schaue mich noch um.', schluss: true, zeilen: [['hedda', 'Gern. Fußnote: Nur schauen kostet nichts, die Suppe auch nicht. Das sollte Ihnen zu denken geben.']] }
    ]
  },

  tuerfrage: {
    kamera: 'hedda',
    anfang: [{ zeilen: [] }],
    wahl: [
      { text: '„Es hat einen Geheimeingang.“', schluss: true, zeilen: [
        ['hedda', 'Einen Geheimeingang? Davon weiß ich nichts.'],
        ['bastian', 'Das ist ja das Geheime.']
      ], tue: [
        ['setze', 'tuer', 'geheim'], ['merke', 'geheim'], ['kamera', 'vorrat'], ['szene', 'geheim'],
        ['sag', 'hedda', 'Jetzt klappert da drüben etwas. Sehen kann ich nichts. Fußnote: Gut gemacht, wirklich gut.'],
        ['sag', 'bastian', 'So geheim, dass ihn niemand findet. Ich auch nicht.'],
        ['kamera', null]
      ] },
      { text: '„Die Tür wird noch geliefert.“', schluss: true, zeilen: [
        ['hedda', 'Endlich! Darauf warte ich, seit es das Haus gibt.']
      ], tue: [
        ['setze', 'tuer', 'geliefert'], ['merke', 'geliefert'], ['kamera', 'vorrat'], ['szene', 'lieferung'],
        ['sag', 'bastian', 'Das nenne ich pünktlich. Da ist sie ja schon.'],
        ['sag', 'hedda', 'Sie lehnt verkehrt herum. Fußnote: Nein, sie lehnt richtig. Das Haus steht verkehrt herum.'],
        ['kamera', null]
      ] },
      { text: '„Die habe ich vergessen. Das Haus ist von mir.“', schluss: true, zeilen: [
        ['hedda', 'Vergessen! Er hat die Tür vergessen!'],
        ['hedda', 'So habe ich seit der Einweihung nicht gelacht. Fußnote: Da kam auch keiner hinein.']
      ], tue: [
        ['setze', 'tuer', 'vergessen'], ['merke', 'vergessen'], ['kamera', 'vorrat'], ['szene', 'vorgezeichnet'],
        ['sag', 'hedda', 'Moment. Da an der Wand, ganz blass: Bleistift. Sie hatten doch eine Tür vor!'],
        ['sag', 'bastian', 'Dann muss ich sie nur noch richtig nachziehen.'],
        ['kamera', null]
      ] }
    ]
  }
};

// Arbeiten auf der Karte, die es nur hier gibt
export const blaetter = {
  drehen: {
    frei: { tuer: 'geliefert', kopf: false }, text: 'Fasse die Karte an und drehe sie auf den Kopf.',
    gesperrt: [{ tue: [['sag', 'bastian', 'Die Karte liegt richtig herum. Ausnahmsweise das ganze Dorf auch.']] }],
    geschafft: [
      ['kamera', 'vorrat'], ['szene', 'kopfstand'], ['setze', 'kopf', true],
      ['sag', 'bastian', 'Karte gedreht, Haus gedreht. Zum Glück ist der Rest vom Dorf festgenagelt.'],
      ['sag', 'hedda', 'Meine Suppenfässer! Fußnote: Es war ohnehin die von gestern.'],
      ['kamera', null]
    ]
  },
  tuer: {
    frei: { tuer: 'vergessen', tuerOffen: false }, text: 'Ziehe mit der Kohle die blasse Tür nach.',
    gesperrt: [
      { wenn: { tuer: 'vergessen' }, tue: [['sag', 'bastian', 'Die Tür ist drin. Eine zweite wäre schon eine Flucht.']] },
      { wenn: { tuer: '' }, tue: [['sag', 'bastian', 'Ich zeichne nicht einfach drauflos. Beim letzten Mal kam eine Insel dabei heraus.']] },
      { tue: [['sag', 'bastian', 'Hier nachzeichnen? Ich habe Hedda gerade etwas anderes erzählt. Da muss ich jetzt durch.']] }
    ],
    geschafft: [
      ['kamera', 'vorrat'], ['szene', 'gezeichnet'], ['setze', 'tuerOffen', true],
      ['sag', 'bastian', 'Vier Striche und ein Punkt für die Klinke. Fertig ist die Tür.'],
      ['sag', 'hedda', 'So einfach war das? Fußnote: Das behalten wir für uns.'],
      ['kamera', null]
    ]
  }
};

// Freiwillige Hilfe in Stufen
export const hilfe = [
  { wenn: { knickFrei: true }, stufen: ['Der Weg zum Kreuz ist frei. Folge dem Wegweiser zu Griets Lager.'] },
  { wenn: { knick: 'bruecke', 'hat:antrag': true }, stufen: ['Du hast einen Antrag, und der muss in die Post.', 'Benutze den Antrag mit dem Briefkasten am Dorfplatz.'] },
  { wenn: { knick: 'bruecke', ennoDa: true }, stufen: ['Der Strandvogt ist zur Brücke gerannt. Folge dem Wegweiser zu Griets Lager.'] },
  { wenn: { knick: 'bruecke' }, stufen: ['Für die Brücke brauchst du einen Antrag. Den hat Bodo in Griets Lager.'] },
  { wenn: { knick: 'faehre' }, stufen: ['Der Fährmann braucht etwas Trockenes und einen Horizont. Beides findest du in Griets Lager.'] },
  { wenn: { knick: 'hosentasche', eisenWeg: false }, stufen: ['Ein Knick im Papier geht nur auf eine Art wieder heraus.', 'Rede mit Hedda und bitte sie um ihr Bügeleisen.'] },
  { wenn: { knick: 'hosentasche', 'hat:eisen': true }, stufen: ['Das Eisen ist noch kalt. Leg es in den Herd oder in Griets Lagerfeuer.'] },
  { wenn: { knick: 'hosentasche' }, stufen: ['Mit dem heißen Eisen geht es zurück zu Griets Kartentisch. Ein feuchtes Tuch gehört auch dazu.'] },
  { wenn: { lagerDa: true }, stufen: ['Griet wartet in ihrem Lager. Folge dem Wegweiser.'] },
  { wenn: { see: 'heilwasser', seeFrei: false, 'hat:nachtruhe': true }, stufen: ['Du hast das Schild „Nachtruhe“. Ein Schild gilt erst, wenn es hängt.', 'Geh zurück zum See und hänge es an den leeren Pfosten.'] },
  { wenn: { see: 'heilwasser', seeFrei: false, 'hat:oeffnung': true }, stufen: [
    'Die Kurgäste befolgen jedes gedruckte Schild. Hängt hier im Dorf ein passenderes?',
    'Neben der Tavernentür hängt „Nachtruhe“. Hedda will dort keinen leeren Nagel.',
    'Benutze das Schild „Durchgehend geöffnet“ mit dem Schild „Nachtruhe“.'
  ] },
  { wenn: { see: 'heilwasser', seeFrei: false }, stufen: ['Am See baden Kurgäste, und Hier darf nicht schlafen. Woher wissen sie, dass sie baden sollen?', 'Nimm am See das Schild „Durchgehend geöffnet“ vom Pfosten und bring es Hedda.'] },
  { wenn: { see: 'tee', seeFrei: false, 'hat:teebeutel': true }, stufen: ['Der Riesenteebeutel ist fertig. Am See wartet das Wasser dazu.'] },
  { wenn: { see: 'tee', seeFrei: false, 'hat:kamille': true, 'hat:tuch': true }, stufen: ['Blüten und Tuch zusammen ergeben etwas, das man ziehen lassen kann.', 'Lege in der Tasche Kamille und Geschirrtuch zusammen.'] },
  { wenn: { see: 'tee', seeFrei: false, 'hat:kamille': true }, stufen: ['Lose Blüten schwimmen nur herum. Du brauchst einen Beutel aus dünnem Stoff.', 'Im Hinterhof trocknet Wäsche. Nimm ein Geschirrtuch von der Leine.'] },
  { wenn: { see: 'tee', seeFrei: false, uebel: true }, stufen: ['Dir ist schlecht genug. Jetzt darfst du an Heddas Blumenkasten.'] },
  { wenn: { see: 'tee', seeFrei: false }, stufen: [
    'Schwarztee hält wach. Welche Pflanze im Dorf macht ruhig?',
    'Hedda hat Kamille im Blumenkasten. Sie gibt sie nur Leuten, denen schlecht ist.',
    'Bestell bei Hedda einen Teller Suppe und pflücke danach die Kamille.'
  ] },
  { wenn: { see: 'tasse', seeFrei: false, kaff: true, 'hat:kohle': true }, stufen: ['Kohle hast du. Zeichne am See ein T vor EESEE.'] },
  { wenn: { see: 'tasse', seeFrei: false, kaff: true }, stufen: ['Auf der Karte fehlt ein T. Zum Zeichnen brauchst du Kohle.', 'Greif in Heddas Herd.'] },
  { wenn: { see: 'tasse', seeFrei: false, 'hat:knoedel': true }, stufen: ['Mit dem Knödel kannst du radieren. Geh zurück zum See und benutze dort die Karte.'] },
  { wenn: { see: 'tasse', seeFrei: false, 'hat:brot': true }, stufen: ['Mit dem Brotradierer kannst du radieren. Geh zurück zum See und benutze dort die Karte.'] },
  { wenn: { see: 'tasse', seeFrei: false }, stufen: ['Bleistift radiert man mit weichem Brot. Wer hat hier Essen, das weicher ist, als es sein sollte?', 'Frag Hedda nach etwas Weichem aus Brot.'] },
  { wenn: { 'hat:seil': true }, stufen: ['Du hast die Seile. Folge dem Wegweiser zu Griets Lager.'] },
  { wenn: { tuerOffen: true }, stufen: ['Das Vorratshaus hat jetzt eine Tür.', 'Geh hinein und hol die Seile.'] },
  { wenn: { tuer: '' }, stufen: [
    'Die Wirtin kennt jeden im Dorf. Auch jemanden mit Schiff.',
    'Sag Hedda, dass du ein Schiff suchst.',
    'Rede mit Hedda und beantworte ihre Frage nach der Tür. Jede der drei Antworten führt weiter, aber jede anders.'
  ] },
  { wenn: { tuer: 'geheim', 'hat:nassholz': true }, stufen: ['Nasses Holz qualmt.', 'Lege das nasse Treibholz in den Herd.'] },
  { wenn: { tuer: 'geheim', 'hat:treibholz': true }, stufen: [
    'Trockenes Holz brennt zu sauber.',
    'Mach das Treibholz nass. Auf dem Platz steht eine Tränke.'
  ] },
  { wenn: { tuer: 'geheim' }, stufen: [
    'Einen Geheimeingang sieht man nicht, aber es zieht durch seine Ritzen.',
    'Rauch macht Zugluft sichtbar. Der Herd steht günstig, nur raucht er nicht.',
    'Nimm Treibholz vom Stapel im Hinterhof links neben der Taverne, mach es in der Tränke nass und lege es in den Herd.'
  ] },
  { wenn: { tuer: 'geliefert', kopf: false }, stufen: [
    'Lies den Lieferschein an der Tür.',
    'Die Tür passt nur, wenn das Haus auf dem Kopf steht. Wer die Karte ändert, ändert die Insel.',
    'Benutze die Seekarte mit dem Haus ohne Tür und drehe sie auf den Kopf.'
  ] },
  { wenn: { tuer: 'geliefert' }, stufen: ['Das Haus steht auf dem Kopf. Jetzt passt die Tür.', 'Tippe auf die gelieferte Tür und baue sie ein.'] },
  { wenn: { 'hat:kohle': false }, stufen: [
    'Die Tür ist schon vorgezeichnet, nur viel zu blass.',
    'Zum Nachziehen brauchst du etwas richtig Schwarzes. Hedda schreibt damit ihre Speisekarte.',
    'Greif in den Herd und nimm ein Stück Kohle.'
  ] },
  { stufen: ['Echt wird nur, was auf der Karte steht.', 'Wähle den Kohlestift, tippe auf die Seekarte und ziehe die blasse Tür nach.'] }
];

export const verlaeufe = {
  geheim: { titel: 'Geheimeingang', satz: 'Bastian behauptete, es gebe einen Geheimeingang. Man fand ihn erst, als es qualmte.' },
  geliefert: { titel: 'Lieferung', satz: 'Bastian behauptete, die Tür werde noch geliefert. Seitdem steht das Vorratshaus auf dem Kopf.' },
  vergessen: { titel: 'Vergessen', satz: 'Bastian gab zu, dass er die Tür vergessen hat. Hedda erzählt es seitdem jedem Gast. Es gab noch keinen zweiten.' }
};

export const anfangszustand = { tuer: '', tuerOffen: false, kopf: false, heddaBekannt: false, getauscht: false };
