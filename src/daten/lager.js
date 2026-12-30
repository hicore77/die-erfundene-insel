// Ort „Griets Lager“: Dinge, Gespräche und das Rätsel um die Schlucht, die eigentlich ein Knick in der Karte ist. Reine Daten, Befehle wie in strand.js.
// Vom Lager geht es direkt ins Dorf und zurück. Bügeleisen, Briefkasten und Wirtin stehen dort.

export const anreise = { ufer: 'Hundert Schritte und einen verlorenen Schuh später …', dorf: 'Den Trampelpfad wieder hinauf …' };

export const figuren = {
  griet: { name: 'Griet Zinnober', farbe: '#ff9d7a' },
  bodo: { name: 'Bodo Pause', farbe: '#e8cf9a' },
  fiete: { name: 'Fiete Flau', farbe: '#bfe08a' },
  echo: { name: 'Echo', farbe: '#c9d6e8' }
};

export const gegenstaende = {
  segeltuch: { name: 'Segeltuch', text: 'Ein Stück Segeltuch, geliehen. Leer, weiß und bereit für Größeres.' },
  nasstuch: { name: 'Nasses Segeltuch', text: 'Nasses Segeltuch. Es tropft mir in die Tasche. Dort war es bisher der einzige trockene Ort der Insel.' },
  horizont: { name: 'Horizont', text: 'Ein waagerechter Strich auf Segeltuch. Mein aufgeräumtestes Werk.' },
  antrag: { name: 'Antrag auf Abnahme', text: '„Antrag auf Abnahme eines Bauwerks“. Unter „Begründung“ steht schon: „ist fertig“.' },
  eisen: { name: 'Bügeleisen', text: 'Heddas Bügeleisen. Kalt und schwer. Mit so etwas ankern andere Leute.' },
  heisseisen: { name: 'Heißes Bügeleisen', text: 'Heddas Bügeleisen, glühend heiß. Ich trage es wie ein Ei.' }
};

const abdruck = [['nimm', 'eisen'], ['gib', 'heisseisen'], ['klang', 'reiben']];
const buegeln = [ // die Karte auf Griets Tisch bügeln: heißes Eisen, feuchtes Tuch
  { wenn: { knick: 'hosentasche', knickFrei: false, 'hat:heisseisen': true, 'hat:nasstuch': true }, tue: [['karte', 'buegeln']] },
  { wenn: { knick: 'hosentasche', knickFrei: false, 'hat:heisseisen': true, 'hat:segeltuch': true }, tue: [['sag', 'bastian', 'Heißes Eisen, trockenes Tuch, darunter Papier. So fangen Waldbrände an. Das Tuch muss erst nass werden.']] },
  { wenn: { knick: 'hosentasche', knickFrei: false, 'hat:heisseisen': true }, tue: [['sag', 'bastian', 'Glühendes Eisen direkt aufs Papier? Wenn die Karte brennt, brennt die Insel. Ich stehe auf der Insel. Da muss etwas Feuchtes dazwischen.']] },
  { wenn: { knick: 'hosentasche', knickFrei: false, 'hat:eisen': true }, tue: [['sag', 'bastian', 'Mit kaltem Eisen kann ich den Knick höchstens beschweren. Es muss erst heiß werden.']] },
  { wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Ein glatter Tisch, gut zum Bügeln. Mir fehlt nur noch alles andere.']] }
];
const erstTisch = [
  { wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Doch nicht freihändig. Dafür brauche ich eine glatte Unterlage. Griet hat im Lager einen Kartentisch, mit Blick auf die Schlucht.']] },
  { tue: [['sag', 'bastian', 'Es gibt im Moment nichts zu bügeln. Den Satz wollte ich schon immer einmal sagen.']] }
];

const seefest = [ // sobald der Fährmann beides hat
  ['kamera', 'fiete'], ['setze', 'knickFrei', true], ['szene', 'seefest'],
  ['sag', 'fiete', 'Moment. Der Magen liegt. Der Blick liegt. Alles liegt!'],
  ['sag', 'fiete', 'Zwanzig Jahre bin ich im Dienst, und heute sehe ich zum ersten Mal, wie das Boot aussieht. Es ist ja blau!'],
  ['sag', 'griet', 'Wunderbar. Jetzt soll er fahren, bevor er weiterschaut.'],
  ['kamera', null]
];
const aufhaengen = [['nimm', 'horizont'], ['kamera', 'gondel'], ['klang', 'nehmen'], ['szene', 'horizont'], ['setze', 'horizont', true]];
const horizont = [
  { wenn: { magen: true }, tue: [
    ...aufhaengen,
    ['sag', 'bastian', 'Bitte sehr. Ein Horizont, frisch aufgehängt.'],
    ['sag', 'fiete', 'Oh, ist der gerade. So einen geraden hatten wir nicht einmal auf See.'],
    ...seefest
  ] },
  { tue: [
    ...aufhaengen,
    ['sag', 'bastian', 'Bitte sehr. Ein Horizont, frisch aufgehängt.'],
    ['sag', 'fiete', 'Oh, ist der gerade. Die Wand schwankt gar nicht mehr. Jetzt schwankt nur noch das Frühstück.'],
    ['kamera', null]
  ] }
];
const fuettern = [
  { wenn: { magen: true }, tue: [['sag', 'fiete', 'Danke, einer genügt. Er liegt da unten wie ein Anker.']] },
  { wenn: { horizont: true }, tue: [
    ['nimm', 'zwieback'], ['setze', 'magen', true], ['klang', 'reiben'],
    ['sag', 'fiete', 'Trocken. Staubtrocken. Das ist ja, als würde man ein Regal essen. Herrlich.'],
    ...seefest
  ] },
  { tue: [
    ['nimm', 'zwieback'], ['setze', 'magen', true], ['klang', 'reiben'],
    ['sag', 'fiete', 'Trocken. Staubtrocken. Das ist ja, als würde man ein Regal essen. Herrlich.'],
    ['sag', 'fiete', 'Der Magen hält. Jetzt müsste nur noch die Wand da drüben stillstehen.']
  ] }
];

export const kombinationen = {
  'kohle+segeltuch': [
    { wenn: { knick: 'faehre' }, tue: [
      ['nimm', 'segeltuch'], ['gib', 'horizont'], ['klang', 'reiben'],
      ['sag', 'bastian', 'Ein Strich, von links nach rechts. Fertig. Ich nenne ihn „Horizont“. Die Akademie hätte dafür drei Semester gebraucht.']
    ] },
    { wenn: { knick: 'hosentasche' }, tue: [['sag', 'bastian', 'Das Tuch kommt gleich auf die Karte. Was ich daraufmale, habe ich danach in der Landschaft.']] },
    { tue: [['sag', 'bastian', 'Eine leere Leinwand. Mir fällt nichts ein. Das war mein Problem schon auf der Akademie.']] }
  ],
  'eisen+karte': erstTisch, 'heisseisen+karte': erstTisch, 'karte+nasstuch': erstTisch, 'heisseisen+nasstuch': erstTisch,
  'eisen+nasstuch': [['sag', 'bastian', 'Kaltes Eisen auf nassem Tuch. Das ergibt Rost mit Muster.']],
  'eisen+segeltuch': [['sag', 'bastian', 'Beides zusammen wäre ein sehr kleines Schiff, das sofort untergeht.']],
  'heisseisen+segeltuch': [['sag', 'bastian', 'Das trockene Tuch würde mir unter dem Eisen verkohlen. Nass wäre es etwas anderes.']],
  'eisen+kohle': [['sag', 'bastian', 'Die paar Krümel Kohle machen das Eisen nicht warm. Nur schwarz. Und danach die Karte, und danach die Insel.']],
  'heisseisen+zwieback': [['sag', 'bastian', 'Gebügelter Zwieback. Er ist jetzt noch flacher als sein Geschmack.']],
  'karte+segeltuch': [['sag', 'bastian', 'Ich habe die Karte zugedeckt. Es ist sofort Abend geworden. Ich decke sie lieber wieder auf.']],
  'segeltuch+seil': [['sag', 'bastian', 'Tuch und Seile. Das ist fast ein Schiff. Es fehlt nur das Schiff.']],
  'horizont+karte': [['sag', 'bastian', 'Auf meiner Karte ist gar kein Horizont. Der liegt immer knapp daneben.']],
  'horizont+kohle': [['sag', 'bastian', 'Noch ein Strich, und es sind Schienen. Ein guter Künstler weiß, wann er aufhört.']],
  'horizont+seil': [['sag', 'bastian', 'Zum Aufhängen, ja. Aber erst dort, wo ihn jemand braucht.']],
  'antrag+kohle': [['sag', 'bastian', 'Ich habe ihn ausgefüllt. Unter „Beruf“ steht jetzt „bedauerlich“.']],
  'antrag+karte': [['sag', 'bastian', 'Zwei Blatt Papier, die beide behaupten, etwas sei fertig.']]
};

export const start = [{ tue: [
  ['setze', 'lagerDa', true], ['kamera', 'ankunft'],
  ['sag', 'bastian', 'Griets Lager. Ein Zelt, ein Feuer und mehr Löcher als Boden. Entweder sucht sie etwas, oder die Maulwürfe hier tragen Stiefel.'],
  ['kamera', 'schlucht'],
  ['sag', 'bastian', 'Und dahinter eine Schlucht, quer durch die Insel. Schnurgerade. So gerade ist in der Natur nichts.'],
  ['sag', 'bastian', '(Oh. Ich weiß genau, was das ist.)'],
  ['kamera', 'griet'],
  ['sag', 'griet', 'Halt! Keinen Schritt weiter! Da ist Loch zwölf!'],
  ['sag', 'bastian', 'Welches Loch zwölf?'],
  ['gag', 'loch'],
  ['sag', 'griet', 'Das da.'],
  ['sag', 'griet', 'Herausklettern ist umsonst. Hineinfallen steht auf dem Beleg.'],
  ['kamera', null]
] }];

// Beim erneuten Betreten, zum Beispiel wenn inzwischen jemand eingetroffen ist
const messung = [
  ['sag', 'enno', 'Nicht stören, ich nehme ab! Neun, zehn, elf, zwölf …'],
  ['sag', 'enno', '… und ein Daumen.'],
  ['sag', 'bastian', 'Das ist doch wunderbar.'],
  ['sag', 'enno', 'Das ist eine Katastrophe! Im Plan steht zwölf. Zwölf Schritt, kein Daumen! Diese Brücke ist um einen Daumen zu lang. Abgelehnt!'],
  ['kamera', 'bodo'],
  ['sag', 'bodo', 'Dann reiße ich sie eben wieder ab. Aber erst nach der Pause.'],
  ['setze', 'gemessen', true],
  ['kamera', null]
];
export const wieder = [
  { wenn: { knick: 'bruecke', ennoDa: true, gemessen: false, route: 'umweg' }, tue: [
    ['kamera', 'enno'],
    ['sag', 'enno', 'Sie! Sie sind doch der Herr, der am Strand plötzlich weg war! Ich habe Ihre Fußspuren vermessen. Sie hören mitten im Gebüsch auf.'],
    ...messung
  ] },
  { wenn: { knick: 'bruecke', ennoDa: true, gemessen: false }, tue: [
    ['kamera', 'enno'],
    ['sag', 'enno', 'Ah, Sie schon wieder! Stellen Sie sich vor: Ich habe Post bekommen! Einen Antrag! Ich habe ihn eingerahmt.'],
    ...messung
  ] }
];

export const dinge = {
  griet: {
    name: 'Griet Zinnober', tat: 'Reden',
    ansehen: [{ reihum: [
      [['sag', 'bastian', 'Die Schatzsucherin. Roter Mantel, ein Bündel Belege im Gürtel und ein Blick, der mich gerade auf Wiederverkauf prüft.']],
      [['sag', 'bastian', 'Am Gürtel trägt sie eine kleine Waage. Damit wiegt sie wohl ab, was sie sagt. Und berechnet es danach.']]
    ] }],
    nutzen: [{ tue: [['gespraech', 'griet']] }],
    mit: {
      karte: [
        { wenn: { knickFrei: true }, tue: [['sag', 'griet', 'Behalten Sie die Karte. Zeigen Sie mir lieber die Stelle mit dem Schatz. Zu Fuß.']] },
        { wenn: { knick: 'hosentasche' }, tue: [['sag', 'griet', 'Da ist er ja, der Knick. Man sieht sogar den Abdruck vom Hosenknopf.'], ['sag', 'bastian', 'Das ist ein Vulkan.']] },
        { tue: [['sag', 'griet', 'Noch eine Karte? Danke, ich habe schon eine. Was würden Sie dafür nehmen? Nein, sagen Sie nichts. Halb so viel.']] }
      ],
      seil: [{ tue: [['sag', 'griet', 'Sehr schöne Seile. Behalten Sie sie. Wer Seile bringt, trägt Seile. Das ist alter Seemannsbrauch, seit eben.']] }],
      zwieback: [{ tue: [['sag', 'griet', 'Danke, ich habe noch ein ganzes Fass davon. Damit beschwere ich nachts das Zelt.']] }],
      brot: [{ tue: [['sag', 'griet', 'Was ist das? Ein Knödel? Ein Radiergummi? Egal. Vier Taler.']] }],
      knoedel: [{ tue: [['sag', 'griet', 'Von Hedda? Vorsicht. Damit habe ich Loch drei gegraben. Aus Versehen. Er ist mir heruntergefallen.']] }],
      kohle: [{ tue: [['sag', 'griet', 'Wollen Sie etwas unterschreiben? Ich hätte da immer etwas.']] }],
      segeltuch: [{ tue: [['sag', 'griet', 'Die Leihuhr läuft. Ich habe zwar keine Uhr, aber sie läuft.']] }],
      nasstuch: [{ tue: [['sag', 'griet', 'Nass zurückgegeben zählt doppelt. Wasser ist hier Handelsware.']] }],
      horizont: [{ tue: [['sag', 'griet', 'Ein Strich? Und wo kommt der Schatz hin?']] }],
      antrag: [{ tue: [['sag', 'griet', 'Ein Formular! Geben Sie es bitte weg. Mir hat einmal eins zugezwinkert.']] }],
      eisen: [{ tue: [['sag', 'griet', 'Heddas Eisen! Sie gibt mir nicht einmal einen Löffel. Machen Sie es heiß, und dann ran an die Falte.']] }],
      heisseisen: [{ tue: [['sag', 'griet', 'Weg von meinem Mantel! Der ist aus dem Ausland. Glaube ich. Die Rechnung war es jedenfalls.']] }]
    }
  },

  schlucht: {
    name: 'Schlucht', tat: 'Hineinrufen', nameWenn: [{ wenn: { knick: 'hosentasche', knickFrei: true }, name: 'Bügelfalte' }, { wenn: { knick: 'hosentasche' }, name: 'Knick' }],
    ansehen: [
      { wenn: { knick: 'hosentasche', knickFrei: true }, tue: [['sag', 'bastian', 'Von der Schlucht ist nur eine feine Linie geblieben. Eine Bügelfalte. Die Insel sieht jetzt richtig angezogen aus.']] },
      { wenn: { knick: 'hosentasche' }, tue: [['sag', 'bastian', 'Mein Knick. Zwölf Schritt breit und so tief wie mein schlechtes Gewissen. Wo kein Knick ist, da ist auch keine Schlucht.']] },
      { tue: [['sag', 'bastian', 'Schnurgerade, auf beiden Seiten gleich steil. Ich kenne die Schlucht. Ich kenne auch die Hose dazu.']] }
    ],
    nutzen: [
      { wenn: { knick: 'hosentasche', knickFrei: true }, tue: [['sag', 'bastian', 'Hallo?'], ['sag', 'echo', 'Hmpf.']] },
      { reihum: [
        [['sag', 'bastian', 'Hallo! Ist da jemand?'], ['sag', 'echo', 'Nein.']],
        [['sag', 'bastian', 'Echo!'], ['sag', 'echo', 'Ja, bitte?'], ['sag', 'bastian', 'Du sollst das wiederholen.'], ['sag', 'echo', 'Fang du doch an.']],
        [['sag', 'bastian', 'Wie tief ist es da unten?'], ['sag', 'echo', 'Geht so.']],
        [['sag', 'bastian', 'Ich habe mich verzeichnet!'], ['sag', 'echo', 'Das wissen wir.']]
      ] }
    ],
    mit: {
      karte: [
        { wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Knick auf der Karte, Knick in der Insel. Glattstreichen mit der Hand hilft nicht. Das habe ich schon bei der Hose versucht.']] },
        { tue: [['karte', 'ansehen']] }
      ],
      kohle: [{ tue: [['sag', 'bastian', 'Die Schlucht ausmalen? So viel Kohle hat die ganze Insel nicht.']] }],
      seil: [{ tue: [['sag', 'bastian', 'Drei Seile, zusammen neun Schritt. Die Schlucht hat zwölf. Mir fehlt ein Seil. Oder eine gute Ausrede.']] }],
      zwieback: [{ tue: [['sag', 'bastian', 'Hineinwerfen und zählen, bis er aufschlägt? Lieber nicht. Er würde unten etwas kaputt machen.']] }],
      brot: [{ tue: [['sag', 'bastian', 'Eine Schlucht kann man nicht wegradieren. Da ist ja schon nichts.']] }],
      knoedel: [{ tue: [['sag', 'bastian', 'Eine Schlucht kann man nicht wegradieren. Da ist ja schon nichts.']] }],
      eisen: [{ tue: [['sag', 'bastian', 'Direkt an der Schlucht bügeln? Das Eisen ist so groß wie meine Hand, die Schlucht so groß wie mein Fehler. Auf der Karte ist sie kleiner.']] }],
      heisseisen: [{ tue: [['sag', 'bastian', 'Direkt an der Schlucht bügeln? Das Eisen ist so groß wie meine Hand, die Schlucht so groß wie mein Fehler. Auf der Karte ist sie kleiner.']] }],
      horizont: [{ tue: [['sag', 'bastian', 'Hier vorn sieht ihn keiner. Er gehört ans Boot, wo der arme Mann hinschaut.']] }]
    }
  },

  kreuzweg: {
    name: 'Weg zum Kreuz', tat: 'Weitergehen',
    ansehen: [
      { wenn: { knickFrei: true }, tue: [['sag', 'bastian', 'Da drüben geht es weiter, bis zum Kreuz. Zwei dicke Balken, wie ich sie gezeichnet habe. Nur hatte ich sie kleiner in Erinnerung.']] },
      { tue: [['sag', 'bastian', 'Der Weg geht bis an die Kante und hört auf. Genau gegenüber geht er weiter, als hätte ihn nur kurz jemand unterbrochen.']] }
    ],
    nutzen: [
      { wenn: { knickFrei: true }, tue: [['bilanz'], ['ort', 'kreuz', 'oben']] },
      { reihum: [
        [['sag', 'bastian', 'Zwölf Schritt. Mein persönlicher Rekord im Weitsprung war eine Pfütze. Ich habe sie nicht geschafft.']],
        [['sag', 'griet', 'Nur zu, springen Sie! Warten Sie, ich schreibe Ihnen vorher noch schnell den Beleg.']]
      ] }
    ],
    mit: { seil: [{ tue: [['sag', 'bastian', 'Werfen, festmachen, hinüberhangeln. Beim Werfen hapert es, vor dem Hangeln graut mir, und festmachen kann ich nur Termine.']] }] }
  },

  // ---- Nur nach „Da kommt noch eine Brücke hin“ ----
  bodo: {
    name: 'Bauarbeiter', tat: 'Reden', sichtbarWenn: { knick: 'bruecke' }, nameWenn: [{ wenn: { bodoBekannt: true }, name: 'Bodo Pause' }],
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Bauarbeiter mit Bleistift hinter dem Ohr. Der Bleistift ist noch nie angespitzt worden. Man erkennt den erfahrenen Mann.']] }],
    nutzen: [{ tue: [['gespraech', 'bodo']] }],
    mit: {
      karte: [{ tue: [['sag', 'bodo', 'Schöner Plan. Bisschen viel drauf. Ich nehme immer nur einen Strich, dann bleibt es übersichtlich.']] }],
      antrag: [{ tue: [['sag', 'bodo', 'Nicht zu mir zurück damit. In den Briefkasten! Bei mir wird er nur schmutzig.']] }],
      zwieback: [{ tue: [['sag', 'bodo', 'Danke, ich habe schon einen Hammer.']] }],
      kohle: [{ tue: [['sag', 'bodo', 'Zum Anzeichnen? Ich zeichne nie an. Dann sieht hinterher auch keiner, dass es danebenging.']] }],
      seil: [{ tue: [['sag', 'bodo', 'Ein Richtfest! Da gehört ein Kranz dran. Und ein Fass. Den Kranz kann man auch weglassen.']] }]
    }
  },
  bruecke: {
    name: 'Brücke', tat: 'Hinübergehen', sichtbarWenn: { knick: 'bruecke' },
    ansehen: [
      { wenn: { knickFrei: true }, tue: [['sag', 'bastian', 'Eine abgenommene Brücke. Der Stempel hält sie zusammen.']] },
      { tue: [['sag', 'bastian', 'Eine solide Brücke. Davor hängt ein Schild: „Betreten erst nach Abnahme. Abnahme erst nach Betreten.“']] }
    ],
    nutzen: [
      { wenn: { knickFrei: true }, tue: [['bilanz'], ['ort', 'kreuz', 'oben']] },
      { wenn: { gemessen: true }, tue: [['sag', 'enno', 'Zurück! Der letzte Daumen dieser Brücke ist ungenehmigt!']] },
      { tue: [['sag', 'bodo', 'Halt, halt, halt. Die ist noch nicht abgenommen. Wenn Sie jetzt durchbrechen, bin ich schuld. Nachher ist es der Stempel.']] }
    ],
    mit: {
      karte: [{ tue: [['sag', 'bastian', 'Auf meiner Karte ist hier keine Brücke. Sie steht trotzdem da. Ich habe es eben sehr überzeugend gesagt.']] }],
      kohle: [
        { wenn: { gemessen: true, knickFrei: false }, tue: [['sag', 'bastian', 'Auf die Brücke schreiben bringt nichts. Die Brücke ist ja in Ordnung. Nur der Plan weiß es noch nicht.']] },
        { tue: [['sag', 'bodo', 'Nicht beschmieren! Das ist Neubau.']] }
      ],
      seil: [{ tue: [['sag', 'bastian', 'Die Brücke hält schon. Es fehlt nur jemand, der das unterschreibt.']] }],
      antrag: [{ tue: [['sag', 'bastian', 'Daran festnageln? Bodo sagt, der Antrag muss in einen Briefkasten. Die Brücke ist keiner. Sie hat keine Klappe.']] }]
    }
  },
  bauplan: {
    name: 'Bauplan', tat: 'Lesen', sichtbarWenn: { knick: 'bruecke' },
    ansehen: [
      { wenn: { knickFrei: true }, tue: [['sag', 'bastian', '„Länge: ungefähr zwölf Schritt.“ Der ehrlichste Bauplan, an dem ich je mitgearbeitet habe.']] },
      { wenn: { gemessen: true }, tue: [['sag', 'bastian', '„Länge: zwölf Schritt.“ Keine Entschuldigung, kein Spielraum. Dabei wäre vor der Zahl noch schön Platz für ein Wort.']] },
      { tue: [['sag', 'bastian', 'Ein Strich und darunter: „Länge: zwölf Schritt“. Das ist der ganze Plan. Als Fachmann bin ich gerührt.']] }
    ],
    nutzen: [{ reihum: [
      [['sag', 'bastian', '„Länge: zwölf Schritt.“ Er hängt verkehrt herum. Bei einem einzigen Strich fällt das nicht auf.']],
      [['sag', 'bodo', 'Schön, nicht? Den Strich habe ich mit der Wasserwaage gezogen. Das Wasser war leider alle.']]
    ] }],
    mit: {
      kohle: [
        { wenn: { knickFrei: true }, tue: [['sag', 'bastian', 'Ein „ungefähr“ genügt. Zwei wären schon Politik.']] },
        { wenn: { gemessen: true }, tue: [
          ['kamera', 'bauplan'], ['klang', 'reiben'], ['szene', 'ungefaehr'],
          ['sag', 'bastian', 'Ein Wort davor, und zwar das schönste, das ich kenne: „ungefähr“.'],
          ['kamera', 'enno'],
          ['sag', 'enno', 'Augenblick. Im Plan steht ja: „ungefähr zwölf Schritt“. Und gemessen habe ich zwölf und einen Daumen. Das ist … ungefähr zwölf.'],
          ['sag', 'enno', 'Das stimmt ja ganz genau!'],
          ['klang', 'stempel'], ['szene', 'abnahme'], ['setze', 'knickFrei', true],
          ['kamera', 'bodo'],
          ['sag', 'bodo', 'Abgenommen! Und ich habe keinen Finger gerührt.'],
          ['sag', 'enno', 'Das hätte ich auch bemerkt.'],
          ['kamera', null]
        ] },
        { tue: [['sag', 'bastian', 'Noch hat sich keiner beschwert. Ich verbessere nichts, bevor es falsch ist. Da bin ich altmodisch.']] }
      ],
      brot: [{ tue: [['sag', 'bastian', 'Die Zahl wegradieren? Ein Plan ohne Zahl ist ein Bild. Und Bilder nimmt keiner ab.']] }],
      knoedel: [{ tue: [['sag', 'bastian', 'Die Zahl wegradieren? Ein Plan ohne Zahl ist ein Bild. Und Bilder nimmt keiner ab.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Bodos Plan ist besser als meine Karte. Es steht weniger drauf, das falsch sein kann.']] }],
      antrag: [{ tue: [['sag', 'bastian', 'Dazuhängen? Da liest ihn höchstens Bodo. Und der hat Pause.']] }]
    }
  },
  enno: {
    name: 'Enno Maßlos', tat: 'Reden', sichtbarWenn: { knick: 'bruecke', ennoDa: true },
    ansehen: [
      { wenn: { knickFrei: true }, tue: [['sag', 'bastian', 'Er strahlt. Er hat etwas gefunden, das stimmt. Das ist hier noch nicht oft vorgekommen.']] },
      { tue: [['sag', 'bastian', 'Der Strandvogt. Er schaut die Brücke an wie ein Arzt, der gleich „Oje“ sagt.']] }
    ],
    nutzen: [{ tue: [['gespraech', 'ennoLager']] }],
    mit: {
      karte: [{ tue: [['sag', 'enno', 'Bitte einzeln eintreten. Erst die Brücke, dann die Insel.']] }],
      kohle: [{ wenn: { knickFrei: false }, tue: [['sag', 'enno', 'Mich brauchen Sie nicht zu beschriften. Für mich zählt nur, was im Plan steht!']] }],
      zwieback: [{ tue: [['sag', 'enno', 'Bestechung! Im Dienst! Wie viel wiegt er?']] }],
      seil: [{ tue: [['sag', 'enno', 'Drei Seile, je drei Schritt. Endlich einmal etwas, das aufgeht.']] }]
    }
  },

  // ---- Nur nach „Hier verkehrt eine Fähre“ ----
  gondel: {
    name: 'Fähre', tat: 'Einsteigen', sichtbarWenn: { knick: 'faehre' },
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Fährboot über einem Abgrund. Es hat sogar einen Anker. Der hängt auch nur so da und wundert sich.']] }],
    nutzen: [
      { wenn: { knickFrei: true }, tue: [['kamera', 'gondel'], ['sag', 'fiete', 'Bitte alles einsteigen! Festhalten ist freiwillig, aber sehr beliebt.'], ['bilanz'], ['ort', 'kreuz', 'oben']] },
      { reihum: [
        [['sag', 'fiete', 'Noch nicht einsteigen! Dann schaukelt es. Und wenn es schaukelt, sehe ich mein Frühstück wieder. Es war Suppe.']],
        [['sag', 'bastian', 'Solange der Fährmann diese Farbe hat, steige ich nicht ein. Ich habe nur das eine Hemd.']]
      ] }
    ],
    mit: {
      horizont,
      segeltuch: [{ tue: [['sag', 'fiete', 'Da hängt ein weißes Tuch, und nichts ist drauf. Das ist ja wie Nebel! Nehmen Sie das weg!'], ['sag', 'bastian', 'Es fehlt etwas darauf, an dem er sich festhalten kann. Mit den Augen.']] }],
      kohle: [{ tue: [['sag', 'fiete', 'Nicht aufs Boot malen! Das Boot glaubt noch, es sei auf See.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Auf der Karte ist hier kein Wasser und kein Boot. Ich sage es ihm lieber nicht.']] }],
      seil: [{ tue: [['sag', 'fiete', 'Festbinden? Woran denn? Sagen Sie jetzt bitte nicht, wir hingen in der Luft.']] }],
      zwieback: [{ tue: [['sag', 'bastian', 'Das Boot braucht keinen Proviant. Der Fährmann schon.']] }]
    }
  },
  fiete: {
    name: 'Fährmann', tat: 'Reden', sichtbarWenn: { knick: 'faehre' }, nameWenn: [{ wenn: { fieteBekannt: true }, name: 'Fiete Flau' }],
    ansehen: [
      { wenn: { knickFrei: true }, tue: [['sag', 'bastian', 'Er hat Farbe im Gesicht. Eine von den üblichen.']] },
      { tue: [['sag', 'bastian', 'Der Fährmann ist grün im Gesicht und hält sich an einem Geländer fest. Da ist kein Geländer.']] }
    ],
    nutzen: [{ tue: [['gespraech', 'fiete']] }],
    mit: {
      zwieback: fuettern, horizont,
      brot: [{ tue: [['sag', 'fiete', 'Das ist ja weich! Und feucht! Trocken muss es sein, staubtrocken, sonst bekommt es da unten Gesellschaft.']] }],
      knoedel: [{ tue: [['sag', 'fiete', 'Rund. Er rollt. Bitte, bitte nehmen Sie ihn weg.']] }],
      segeltuch: [{ tue: [['sag', 'fiete', 'Weiß, und nichts drauf. Wie Nebel. Oh nein.']] }],
      kohle: [{ tue: [['sag', 'fiete', 'Kohle? Mein Großvater hat auf Kohle geschworen. Er ist dann doch lieber Schneider geworden.']] }],
      karte: [{ tue: [['sag', 'fiete', 'Nicht vor meinem Gesicht wedeln! Sehen Sie nicht, wie die Insel schwankt?']] }],
      seil: [{ tue: [['sag', 'fiete', 'Lieb gemeint. Aber wenn ich mich festbinde, wird mir im Stehen schlecht.']] }]
    }
  },

  // ---- Lagerplatz ----
  kartentisch: {
    name: 'Griets Kartentisch', tat: 'Benutzen',
    ansehen: [
      { wenn: { knick: 'hosentasche', knickFrei: false }, tue: [['sag', 'bastian', 'Ein großer Tisch, glatt gescheuert. Darauf könnte man essen, zeichnen oder eine Insel bügeln.']] },
      { tue: [['sag', 'bastian', 'Griets Schatzkarte. Lauter Kreuze und gestrichelte Linien. Am Rand steht: „Größe vierzig, Nahtzugabe beachten“.']] }
    ],
    nutzen: [...buegeln, { reihum: [
      [['sag', 'bastian', 'Der Tisch war einmal Griets Kajütentür. Die Klinke ist noch dran. Ich habe sie gedrückt. Jemand hat „Besetzt!“ gerufen.']],
      [['sag', 'griet', 'Finger weg von der Karte! Fettflecken mindern den Wert. Den habe ich selbst noch nicht gefunden.']]
    ] }],
    mit: {
      karte: [...buegeln, { tue: [['sag', 'bastian', 'Meine Karte neben Griets Karte. Eine von beiden ist frei erfunden. Es ist nicht die, die man denkt.']] }],
      heisseisen: [...buegeln, { tue: [['sag', 'griet', 'Nicht auf meinen Tisch! Der war einmal eine Tür!']] }],
      eisen: [...buegeln, { tue: [['sag', 'griet', 'Nicht auf meinen Tisch! Der war einmal eine Tür!']] }],
      nasstuch: buegeln,
      kohle: [{ tue: [['sag', 'griet', 'Wehe, Sie malen noch ein Kreuz dazu! Ich grabe das alles!']] }]
    }
  },
  feuer: {
    name: 'Lagerfeuer', tat: 'Hineingreifen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Lagerfeuer mit einem Topf darüber. Im Topf ist nichts. Griet sagt, das spart Zutaten.']] }],
    nutzen: [
      { wenn: { 'hat:kohle': false }, tue: [['gib', 'kohle'], ['klang', 'nehmen'], ['sag', 'bastian', 'Au. Ein angekohlter Ast, wie gemacht zum Zeichnen. Warum liegen die nie im Kalten?']] },
      { reihum: [
        [['sag', 'bastian', 'Kohle habe ich schon. Meine Finger auch.']],
        [['sag', 'griet', 'Aufwärmen, ein Taler. Dafür dürfen Sie auch gucken.']]
      ] }
    ],
    mit: {
      eisen: [
        { wenn: { knickFrei: false }, tue: [...abdruck, ['sag', 'bastian', 'Mitten in die Glut damit. Es zischt schon, wenn ich es nur ansehe. Heiß genug.']] }
      ],
      heisseisen: [{ tue: [['sag', 'bastian', 'Noch heißer, und es bügelt sich durch die Tasche.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Karte ins Feuer? Dann hätte sich das mit der Schlucht erledigt. Mit allem anderen auch.']] }],
      zwieback: [{ tue: [['sag', 'bastian', 'Ich habe ihn hineingehalten. Das Feuer ist zurückgewichen.']] }],
      nasstuch: [{ tue: [['sag', 'bastian', 'Trocknen? Es ist doch gerade erst nass geworden. Ich brauche es genau so.']] }],
      segeltuch: [{ tue: [['sag', 'griet', 'Das ist geliehen! Verbrannt gilt als gekauft!']] }],
      horizont: [{ tue: [['sag', 'bastian', 'Nein. Wer den Horizont verbrennt, hat danach keine Aussichten mehr.']] }],
      antrag: [{ tue: [['sag', 'bastian', 'So werden Anträge sonst erst nach drei Jahren bearbeitet.']] }]
    }
  },
  regenfass: {
    name: 'Regenfass', tat: 'Trinken',
    ansehen: [{ tue: [['sag', 'bastian', 'Regenwasser bis zum Rand. Daran ein Schild: „Becher ein Taler. Becher zurzeit nicht vorhanden.“']] }],
    nutzen: [{ reihum: [
      [['klang', 'wasser'], ['sag', 'bastian', 'Schmeckt nach Wolke. Nach einer, die schon länger unterwegs war.']],
      [['sag', 'griet', 'Das macht einen Taler!'], ['sag', 'bastian', 'Es hat hineingeregnet.'], ['sag', 'griet', 'Auf mein Grundstück.']]
    ] }],
    mit: {
      segeltuch: [
        { wenn: { knick: 'hosentasche' }, tue: [['klang', 'wasser'], ['nimm', 'segeltuch'], ['gib', 'nasstuch'], ['sag', 'bastian', 'Einmal ganz hinein, einmal auswringen. Jetzt ist es ein feuchtes Tuch und ich bin ein feuchter Zeichner.']] },
        { tue: [['sag', 'bastian', 'Auf nassem Tuch hält keine Kohle. Das bleibt trocken.']] }
      ],
      nasstuch: [{ tue: [['sag', 'bastian', 'Noch nasser geht nicht. Es läuft schon über.']] }],
      eisen: [{ tue: [['sag', 'bastian', 'Dann rostet es. Und dann bügelt Hedda mich.']] }],
      heisseisen: [{ tue: [['sag', 'bastian', 'Es würde herrlich zischen. Und dann wäre es wieder kalt. Ich muss jetzt sehr erwachsen sein.']] }],
      zwieback: [{ tue: [['klang', 'wasser'], ['nimm', 'zwieback'], ['gib', 'brot'], ['sag', 'bastian', 'Und schon ist er weich. Zum Radieren wunderbar. Zu allem anderen nicht.']] }],
      horizont: [{ tue: [['sag', 'bastian', 'Dann verläuft er. Ein verlaufener Horizont ist der Albtraum jedes Seemanns.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Die Karte bleibt trocken. Ein Ungeheuer hat sich schon über den letzten Fleck beschwert.']] }],
      kohle: [{ tue: [['sag', 'bastian', 'Das gäbe Suppe. Heddas Rezept, wenn ich mich nicht irre.']] }]
    }
  },
  plane: {
    name: 'Segeltuch', tat: 'Nehmen', sichtbarWenn: { segelWeg: false },
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Stück Segel, zum Trocknen aufgehängt. Am Rand sind Zahnabdrücke. Ich kenne da jemanden am See.']] }],
    nutzen: [
      { wenn: { knick: 'faehre' }, tue: [['gib', 'segeltuch'], ['setze', 'segelWeg', true], ['klang', 'nehmen'], ['sag', 'griet', 'Zwei Taler Leihgebühr! Wofür brauchen Sie das?'], ['sag', 'bastian', 'Für die Kunst.'], ['sag', 'griet', 'Drei Taler.']] },
      { wenn: { knick: 'hosentasche' }, tue: [['gib', 'segeltuch'], ['setze', 'segelWeg', true], ['klang', 'nehmen'], ['sag', 'griet', 'Zwei Taler Leihgebühr! Wofür brauchen Sie das?'], ['sag', 'bastian', 'Zum Bügeln.'], ['sag', 'griet', 'Endlich einmal ein Mann mit Plänen.']] },
      { reihum: [
        [['sag', 'griet', 'Halt! Wofür brauchen Sie das Tuch?'], ['sag', 'bastian', 'Das weiß ich noch nicht.'], ['sag', 'griet', 'Dann ist es unverkäuflich. Ich verkaufe nur an Leute mit Notlage.']],
        [['sag', 'bastian', 'Ich wüsste gerade nicht, wozu. Und ohne Grund nehmen heißt hier „mieten“.']]
      ] }
    ]
  },
  proviant: {
    name: 'Proviantfass', tat: 'Hineingreifen',
    ansehen: [{ tue: [['sag', 'bastian', 'Schiffszwieback, bis oben hin. Auf dem Deckel steht „Eiserne Reserve“. Das Eisen ist wörtlich gemeint.']] }],
    nutzen: [
      { wenn: { 'hat:zwieback': true }, tue: [['sag', 'bastian', 'Einen habe ich schon. Mit zweien gilt man als bewaffnet.']] },
      { wenn: { knick: 'faehre', magen: false }, tue: [['gib', 'zwieback'], ['klang', 'nehmen'], ['sag', 'bastian', 'Ein Schiffszwieback. Trockener wird es nicht. Ich habe damit an das Fass geklopft. Das Fass hat nachgegeben.']] },
      { reihum: [
        [['sag', 'griet', 'Finger weg, der ist abgezählt!'], ['sag', 'bastian', 'Wie viele sind es denn?'], ['sag', 'griet', 'Weiß ich nicht. Gezählt hat ihn der Händler.']],
        [['sag', 'bastian', 'Ich habe keinen Hunger. Und wenn, dann nicht so.']]
      ] }
    ],
    mit: { knoedel: [{ tue: [['sag', 'bastian', 'Einen Knödel dazulegen? Am Ende vertragen sie sich und gründen etwas.']] }] }
  },
  dorfweg: {
    name: 'Trampelpfad ins Dorf', tat: 'Zurückgehen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Trampelpfad, direkt ins Dorf. Das hätte mir auch jemand früher sagen können. Zum Beispiel ich. Ich habe ihn gezeichnet.']] }],
    nutzen: [{ tue: [['ort', 'dorf', 'lager']] }]
  },

  // ---- Reiner Spaß, hat mit keinem Rätsel zu tun ----
  papagei: {
    name: 'Papagei', tat: 'Ansprechen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein grüner Papagei mit Möwenschnabel, Möwenfüßen und Möwenblick. Die Farbe ist noch feucht.']] }],
    nutzen: [{ reihum: [
      [['gag', 'papagei'], ['sag', 'bastian', 'Sag einmal „Goldstücke“!'], ['klang', 'moewe'], ['sag', 'bastian', 'Er hat einen starken Akzent.']],
      [['gag', 'papagei'], ['sag', 'griet', 'Er lernt noch!'], ['sag', 'bastian', 'Seit wann?'], ['sag', 'griet', 'Seit er mir das Fischbrötchen gestohlen hat.']],
      [['klang', 'moewe'], ['sag', 'bastian', 'Er hat mir auf den Schuh … Auch grün.']]
    ] }],
    mit: { zwieback: [{ tue: [['gag', 'papagei'], ['sag', 'bastian', 'Er hat hineingepickt. Jetzt schielt er.']] }] }
  },
  loecher: {
    name: 'Löcher', tat: 'Hineinschauen',
    ansehen: [{ tue: [['sag', 'bastian', 'Loch neben Loch, alle ordentlich nummeriert. In Loch neun steckt ein Zettel: „Hier auch nicht.“']] }],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'In Loch vier wohnt jetzt ein Krebs. Er hat sich eine Fußmatte hingelegt.']],
      [['gag', 'loch'], ['sag', 'bastian', 'Loch zwölf. Wir kennen uns.']],
      [['sag', 'bastian', 'Loch acht liegt in Loch sieben. An dem Tag war sie besonders gründlich.']]
    ] }]
  },
  truhe: {
    name: 'Schatztruhe', tat: 'Öffnen',
    ansehen: [{ tue: [['sag', 'bastian', 'Eine Schatztruhe mit drei Schlössern und Eisenbändern. Mein Herz klopft. Nicht vor Gier. Vor Neid auf den, der sie gezeichnet hat.']] }],
    nutzen: [{ reihum: [
      [['gag', 'truhe'], ['sag', 'bastian', 'Belege. Bis zum Rand voll mit Belegen, sortiert nach Jahr und Ärger.']],
      [['gag', 'truhe'], ['sag', 'bastian', 'Ganz unten liegt ein einzelner Taler. Er hat auch einen Beleg.']],
      [['sag', 'griet', 'Weg von meiner Buchhaltung! Einen Schatz stiehlt man mir jederzeit. Die Buchhaltung will nie einer.']]
    ] }]
  },
  zelt: {
    name: 'Zelt', tat: 'Hineinschauen',
    ansehen: [{ tue: [['sag', 'bastian', 'Griets Zelt. Rot, geflickt und in alle Richtungen verankert. Es sieht aus, als wäre es schon einmal ohne sie abgereist.']] }],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'Eine Hängematte, ein Kissen und am Kissen ein Preisschild.']],
      [['sag', 'griet', 'Übernachtung sechs Taler. Mit Frühstück fünf.'], ['sag', 'bastian', 'Mit Frühstück ist es billiger?'], ['sag', 'griet', 'Sie haben das Frühstück noch nicht gesehen.']]
    ] }],
    mit: { kohle: [{ tue: [['sag', 'griet', 'Jeder Strich auf dem Zelt kostet extra!']] }] }
  },
  fernrohr: {
    name: 'Fernrohr', tat: 'Hindurchschauen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Fernrohr, auf das Kreuz da drüben gerichtet. Einwurf zwei Taler. Der Schlitz ist mit Suppe verklebt.']] }],
    nutzen: [{ reihum: [
      [['kamera', 'kreuz'], ['sag', 'bastian', 'Das Kreuz! Am Balken hängt ein Zettel. Warten Sie … „Nicht so weit vorbeugen, Bastian.“'], ['sag', 'bastian', 'Ich habe mich gerade vorgebeugt. Und meine Handschrift ist das nicht.'], ['kamera', null]],
      [['kamera', 'kreuz'], ['sag', 'bastian', 'Jetzt hängt da ein neuer Zettel. „Danke.“'], ['kamera', null]],
      [['sag', 'bastian', 'Ich schaue lieber nicht noch einmal. Am Ende antwortet er wieder.']]
    ] }]
  }
};

export const gespraeche = {
  griet: {
    anfang: [
      { wenn: { grietBekannt: false }, zeilen: [
        ['bastian', 'Bastian Kringel. Hedda schickt mich. Ich bringe drei Seile und suche ein Schiff.'],
        ['griet', 'Griet Zinnober. Ich habe ein Schiff und suche drei Seile. So etwas nennt man Marktwirtschaft.'],
        ['griet', 'Aber erst der Schatz, dann das Schiff. Er liegt da drüben, unter dem Kreuz. Die Seile tragen Sie. Wer Seile bringt, trägt Seile.']
      ] },
      { wenn: { knickFrei: true }, zeilen: [['griet', 'Der Weg ist frei, und Sie stehen hier herum. Auf wessen Rechnung?']] },
      { wenn: { knick: 'bruecke', gemessen: true }, zeilen: [['griet', 'Wegen eines Daumens! Ich habe schon ganze Schiffe gekauft, da fehlte mehr.']] },
      { wenn: { knick: 'bruecke' }, zeilen: [['griet', 'Eine fertige Brücke, und keiner darf drauf. Ich habe den Mann gefragt, was es kostet, wenn er wegschaut. Er schaut schon seit einer Stunde weg. Umsonst.']] },
      { wenn: { knick: 'faehre' }, zeilen: [['griet', 'Ein Fährmann, dem schon vom Dastehen schlecht wird. Bei mir hätte der nie angefangen. Bei mir hätte er gleich aufgehört.']] },
      { wenn: { knick: 'hosentasche' }, zeilen: [['griet', 'In der Hosentasche! Andere Leute haben da ein Taschentuch.']] },
      { zeilen: [['griet', 'Ja? Reden ist umsonst. Zuhören kostet.']] }
    ],
    danach: [['setze', 'grietBekannt', true]],
    wahl: [
      { text: 'Warum graben Sie so viele Löcher?', einmal: true, zeilen: [
        ['griet', 'Weil auf meiner Schatzkarte lauter Kreuze sind. Vierhundert Taler. Echtes Original, vierzehnte Auflage.'],
        ['bastian', 'Darf ich? Das ist keine Schatzkarte. Das ist ein Schnittmuster. Für eine Weste.'],
        ['griet', 'Ach. Deshalb lag in Loch neun ein Knopf.']
      ] },
      { text: 'Hedda sagt, Sie schulden ihr noch Suppen.', einmal: true, zeilen: [
        ['griet', 'Neunzehn Stück. Eine habe ich gegessen. Mit den anderen achtzehn habe ich mein Schiff abgedichtet.'],
        ['bastian', 'Und das hält?'],
        ['griet', 'Es fährt sogar gegen die Strömung. Es will nur weg von der Suppe.']
      ] },
      { text: 'Ist der Papagei echt?', einmal: true, zeilen: [
        ['griet', 'Selbstverständlich. Er war bei der Lieferung nur noch weiß.'],
        ['bastian', 'Das ist eine Möwe.'],
        ['griet', 'Ein Papagei kostet neunzig Taler. Ein Eimer grüne Farbe kostet zwei. Rechnen Sie selbst.']
      ] },
      { text: 'Das Kreuz sieht man ja schon. Gehen wir?', wenn: { knick: '' }, zeilen: [
        ['griet', 'Sehen ja, hinkommen nein. Der Weg geht bis zur Kante, und dann ist Schluss. Drüben geht er weiter, als wäre nichts gewesen.'],
        ['griet', 'Ich habe es sogar mit Anlauf versucht.'],
        ['bastian', 'Und?'],
        ['griet', 'Fragen Sie das Echo. Das lacht heute noch.'],
        ['griet', 'Sie haben Tintenfinger, Sie sind vom Fach. Also: Warum hört der Weg auf?']
      ], weiter: 'knickfrage' },
      { text: 'Wer nimmt hier eine Brücke ab?', wenn: { knick: 'bruecke', ennoDa: false }, zeilen: [
        ['griet', 'Jemand mit Stempel, der nichts lieber tut als nachmessen. Ich kenne so einen nicht. Ich meide solche Leute beruflich.'],
        ['bastian', '(Ich kenne so einen. Er misst gerade einen Strand.)'],
        ['griet', 'Fragen Sie den Mann mit dem Bleistift. Solche Leute haben immer ein Formular dabei.']
      ] },
      { text: 'Die Brücke ist um einen Daumen zu lang. Was nun?', wenn: { knick: 'bruecke', gemessen: true, knickFrei: false }, zeilen: [
        ['griet', 'Alte Kaufmannsregel: Nie die Ware ändern. Immer nur das, was auf dem Papier steht.'],
        ['bastian', 'Ist das nicht Betrug?'],
        ['griet', 'Nur, wenn es genau ist.']
      ] },
      { text: 'Was hilft gegen Seekrankheit?', wenn: { knick: 'faehre', magen: false }, zeilen: [
        ['griet', 'Etwas Trockenes in den Magen. Sehr trocken. In meinem Proviantfass ist nichts anderes.']
      ] },
      { text: 'Woher bekommt man hier einen Horizont?', wenn: { knick: 'faehre', horizont: false }, zeilen: [
        ['griet', 'Zu kaufen gibt es keinen, danach habe ich schon gefragt. Den müsste jemand machen. So schwer kann das nicht sein. Es ist ja nur ein Strich.'],
        ['bastian', '(Striche kann ich. Es müsste nur etwas Großes, Helles sein, zum Aufhängen.)']
      ] },
      { text: 'Wie bekommt man einen Knick wieder glatt?', wenn: { knick: 'hosentasche', knickFrei: false }, zeilen: [
        ['griet', 'Wie bei jeder Bluse: heißes Eisen, feuchtes Tuch. Ohne Tuch verkohlt es. Von meinem letzten Kaufvertrag ist nur das Kleingedruckte übrig.'],
        ['griet', 'Das einzige Bügeleisen der Insel steht bei Hedda im Dorf. Sie bügelt damit sogar Strümpfe. Einzeln.']
      ] },
      { text: 'Ich sehe mich noch etwas um.', schluss: true, zeilen: [['griet', 'Umsehen ist umsonst. Anfassen zwei Taler, Hineinfallen vier.']] }
    ]
  },

  knickfrage: {
    kamera: 'griet',
    anfang: [{ zeilen: [] }],
    wahl: [
      { text: '„Da kommt noch eine Brücke hin.“', schluss: true, zeilen: [
        ['griet', 'Das höre ich seit Jahren, und zwar überall. Wann denn?'],
        ['bastian', 'Jeden Augenblick.']
      ], tue: [
        ['setze', 'knick', 'bruecke'], ['merke', 'bruecke'], ['kamera', 'bruecke'], ['szene', 'baustelle'],
        ['sag', 'bodo', 'So. Fertig.'],
        ['sag', 'griet', 'Das ging aber schnell.'],
        ['sag', 'bodo', 'Wir haben gestern angefangen. Da gab es uns noch gar nicht. Das spart unheimlich Zeit.'],
        ['kamera', 'bodo'],
        ['sag', 'bodo', 'Nur draufgehen dürfen Sie nicht. Die ist noch nicht abgenommen.'],
        ['sag', 'bastian', 'Und wer nimmt sie ab?'],
        ['sag', 'bodo', 'Ich nicht. Ich habe jetzt Pause.'],
        ['kamera', null]
      ] },
      { text: '„Hier verkehrt eine Fähre.“', schluss: true, zeilen: [
        ['griet', 'Eine Fähre. Da unten ist kein Tropfen Wasser.'],
        ['bastian', 'Deshalb ist sie ja so leise.']
      ], tue: [
        ['setze', 'knick', 'faehre'], ['merke', 'faehre'], ['kamera', 'gondel'], ['szene', 'faehre'],
        ['sag', 'fiete', 'Willkommen an Bord der … der … oh nein.'],
        ['sag', 'bastian', 'Das Boot schwebt. Worauf schwimmt es denn?'],
        ['kamera', 'fiete'],
        ['sag', 'fiete', 'Auf Vertrauen. Bitte fragen Sie nicht weiter, es sinkt schon.'],
        ['sag', 'griet', 'Was hat der Mann?'],
        ['sag', 'fiete', 'Seekrank. Seit zwanzig Jahren. Man weiß gar nicht, wovon.'],
        ['kamera', null]
      ] },
      { text: '„Das ist ein Knick. Die Karte war in meiner Hosentasche.“', schluss: true, zeilen: [
        ['griet', 'In Ihrer Hosentasche.'],
        ['bastian', 'Hinten links. Ich habe auch darauf gesessen.'],
        ['griet', 'Drei Wochen suche ich einen Weg um diese Schlucht herum. Und in Wahrheit war es ein Weg um Ihren Hintern.']
      ], tue: [
        ['setze', 'knick', 'hosentasche'], ['merke', 'hosentasche'], ['kamera', 'schlucht'],
        ['sag', 'echo', 'Hintern! Hintern! Hintern!'],
        ['sag', 'bastian', 'Das wiederholt es natürlich.'],
        ['kamera', 'griet'],
        ['sag', 'griet', 'Sie machen das wieder glatt. Hedda im Dorf hat ein Bügeleisen. Und ich habe einen Tisch.'],
        ['kamera', null]
      ] }
    ]
  },

  bodo: {
    anfang: [
      { wenn: { bodoBekannt: false }, zeilen: [
        ['bodo', 'Pause. Bodo Pause.'],
        ['bastian', 'Heißen Sie so, oder machen Sie eine?'],
        ['bodo', 'Ja.']
      ] },
      { wenn: { knickFrei: true }, zeilen: [['bodo', 'Abgenommen, gestempelt, fertig. Jetzt kann ich endlich Feierabend machen. Vorher war es ja nur Pause.']] },
      { wenn: { gemessen: true }, zeilen: [['bodo', 'Ein Daumen zu lang. Ich weiß sogar, welcher Daumen das war. Meiner. Der lag beim Messen dazwischen.']] },
      { zeilen: [['bodo', 'Ich stehe hier nur. Es sieht aus wie Arbeit, aber das macht die Erfahrung.']] }
    ],
    danach: [['setze', 'bodoBekannt', true]],
    wahl: [
      { text: 'Arbeiten Sie hier ganz allein?', einmal: true, zeilen: [
        ['bodo', 'Wir sind zu fünft. Einer arbeitet, vier schauen zu.'],
        ['bastian', 'Und wo sind die anderen?'],
        ['bodo', 'Der eine ist krank. Da lohnt sich das Zuschauen nicht.']
      ] },
      { text: 'Die Brücke sieht doch fertig aus.', einmal: true, zeilen: [
        ['bodo', 'Fertig ja, abgenommen nein. Das ist wie bei mir. Da sagt meine Frau auch immer: Fertig bist du, aber abgenommen hast du nicht.']
      ] },
      { text: 'Wie bekomme ich die Brücke abgenommen?', wenn: { ennoDa: false, 'hat:antrag': false }, zeilen: [
        ['bodo', 'Mit einem Antrag auf Abnahme. Hier, bitte. Ausfüllen müssen Sie ihn nicht, das hat noch nie einer gemerkt.'],
        ['bodo', 'Den werfen Sie in einen Briefkasten. Dann kommt jemand mit Maßband angerannt. Die riechen das.']
      ], tue: [['gib', 'antrag'], ['klang', 'nehmen']] },
      { text: 'Wo ist denn der nächste Briefkasten?', wenn: { 'hat:antrag': true }, zeilen: [
        ['bodo', 'Im Dorf, am Platz. Leerung ist „bald“. Für ein Amt ist das schnell.']
      ] },
      { text: 'Können Sie die Brücke etwas kürzen?', wenn: { gemessen: true, knickFrei: false }, zeilen: [
        ['bodo', 'Um einen Daumen? Meinen brauche ich noch. Da ändere ich doch lieber die Zahl im … nein, das wäre ja Arbeit.'],
        ['bastian', '(Im Plan. Da steht überhaupt nur eine einzige Zahl.)']
      ] },
      { text: 'Ich will Sie nicht aufhalten.', schluss: true, zeilen: [['bodo', 'Das kann keiner. Ich stehe ja schon.']] }
    ]
  },

  ennoLager: {
    kamera: 'enno',
    anfang: [
      { wenn: { knickFrei: true }, zeilen: [['enno', 'Zwölf Schritt und ein Daumen sind ungefähr zwölf. Ich habe es dreimal nachgerechnet und war jedes Mal glücklich.']] },
      { zeilen: [['enno', 'Zwölf Schritt und ein Daumen. Im Plan steht zwölf. Ich werde heute Nacht nicht schlafen.']] }
    ],
    wahl: [
      { text: 'Können Sie nicht ein Auge zudrücken?', einmal: true, zeilen: [
        ['enno', 'Mit einem Auge sehe ich nur die halbe Brücke. Und die wäre dann viel zu kurz!']
      ] },
      { text: 'Wer passt solange auf den Strand auf?', einmal: true, zeilen: [
        ['enno', 'Der ist abgeschlossen.'],
        ['bastian', 'Ein Strand?'],
        ['enno', 'Ich habe ein Band davorgespannt. Und das Meer weiß Bescheid.']
      ] },
      { text: 'Wann stimmt so eine Brücke denn?', wenn: { knickFrei: false }, zeilen: [
        ['enno', 'Wenn sie so ist, wie es im Plan steht. Die Brücke kann nichts dafür. Der Plan ist zu streng.'],
        ['enno', 'Sonst ist auf dieser Insel doch alles nur ungefähr! Der Strand, die Uhrzeit, das Dorf. Nur in diesem Plan steht einfach „zwölf“. Unheimlich ist das.']
      ] },
      { text: 'Ich lasse Sie in Ruhe messen.', schluss: true, zeilen: [['enno', 'Danke. So etwas Schönes hat noch nie jemand zu mir gesagt.']] }
    ]
  },

  fiete: {
    anfang: [
      { wenn: { fieteBekannt: false }, zeilen: [
        ['fiete', 'Fiete Flau. Fährmann in vierter Generation. Mein Urgroßvater war auch schon grün.']
      ] },
      { wenn: { knickFrei: true }, zeilen: [['fiete', 'Mir ist … gut. Das ist ganz ungewohnt. Kann man sich damit anstecken?']] },
      { wenn: { magen: true }, zeilen: [['fiete', 'Der Magen hält still. Aber die Wand da drüben schwankt. Und das ist eine Wand!']] },
      { wenn: { horizont: true }, zeilen: [['fiete', 'Ein wunderschöner Horizont. Jetzt müsste der Magen nur noch mitmachen.']] },
      { zeilen: [['fiete', 'Nicht so fest auftreten, bitte. Das Boot merkt das.']] }
    ],
    danach: [['setze', 'fieteBekannt', true]],
    wahl: [
      { text: 'Wie wird man hier seekrank?', einmal: true, zeilen: [
        ['fiete', 'Das frage ich mich auch! Kein Wasser, kein Wind, keine Wellen. Man weiß gar nicht, wovon.'],
        ['bastian', 'Vielleicht vom Abgrund?'],
        ['fiete', 'Welcher Ab… Warum sagen Sie so etwas?']
      ] },
      { text: 'Warum sind Sie denn Fährmann geworden?', einmal: true, zeilen: [
        ['fiete', 'Familienbetrieb. Meine Schwester hat es schlimmer getroffen. Sie hat Höhenangst geerbt und den Leuchtturm.']
      ] },
      { text: 'Was kostet die Überfahrt?', einmal: true, zeilen: [
        ['fiete', 'Hin zwei Taler, zurück nichts. Zurück war ich noch nie.']
      ] },
      { text: 'Können Sie mich hinüberfahren?', wenn: { knickFrei: false }, zeilen: [
        ['fiete', 'Sobald ich den Kopf heben kann, ohne dass der Magen mitkommt. Dafür braucht es zweierlei.'],
        ['fiete', 'Etwas Trockenes zu essen. Und einen Horizont! Auf See schaut man auf den Horizont, und alles wird ruhig. Hier gibt es keinen. Hier gibt es nur Wand.']
      ] },
      { text: 'Ich lasse Sie lieber in Ruhe.', schluss: true, zeilen: [['fiete', 'Danke. Bitte leise gehen. Und nicht so bergab.']] }
    ]
  }
};

export const blaetter = {
  buegeln: {
    frei: { knick: 'hosentasche', knickFrei: false }, text: 'Das Tuch liegt auf der Karte, das Eisen ist heiß. Fahre am Knick entlang, von oben bis unten.',
    gesperrt: [{ tue: [['sag', 'bastian', 'Glatter wird sie nicht. Sonst rutschen die Bewohner.']] }],
    geschafft: [
      ['kamera', 'schlucht'], ['szene', 'glatt'], ['setze', 'knickFrei', true], ['nimm', 'heisseisen'], ['nimm', 'nasstuch'],
      ['sag', 'echo', 'He! Es wird eng hier! Es wird – mmpf.'],
      ['sag', 'bastian', 'Zu. Die ganze Schlucht. Drüben ist jetzt gleich hier.'],
      ['kamera', 'griet'],
      ['sag', 'griet', 'Drei Wochen Arbeit für mich, drei Minuten Hausarbeit für Sie. Was verlangen Sie für die Stunde?'],
      ['sag', 'bastian', 'Das Eisen bringt bitte jemand Hedda zurück. Ich schwitze.'],
      ['kamera', null]
    ]
  }
};

export const hilfe = [
  { wenn: { knickFrei: true }, stufen: ['Der Weg ist frei. Geh hinüber, zum Kreuz.'] },
  { wenn: { knick: '' }, stufen: [
    'Zum Kreuz geht es nur über die Schlucht. Griet versucht das schon seit drei Wochen.',
    'Rede mit Griet und frag sie, ob ihr losgehen könnt.',
    'Beantworte ihre Frage, warum der Weg aufhört. Jede der drei Antworten führt weiter, aber jede anders.'
  ] },
  { wenn: { knick: 'bruecke', gemessen: true, 'hat:kohle': false }, stufen: ['Brücke und Plan passen nicht zusammen. Eines von beiden lässt sich leicht ändern.', 'Der Plan braucht ein Wort mehr. Etwas zum Schreiben steckt im Lagerfeuer.'] },
  { wenn: { knick: 'bruecke', gemessen: true }, stufen: [
    'Brücke und Plan passen nicht zusammen. Eines von beiden lässt sich leicht ändern.',
    'Enno sagt, auf dieser Insel sei sonst alles nur ungefähr. Im Bauplan steht das nicht.',
    'Benutze den Kohlestift mit dem Bauplan.'
  ] },
  { wenn: { knick: 'bruecke', 'hat:antrag': true }, stufen: ['Ein Antrag wirkt erst, wenn er in der Post ist.', 'Geh den Trampelpfad ins Dorf und wirf den Antrag in den Briefkasten am Platz.'] },
  { wenn: { knick: 'bruecke' }, stufen: [
    'Die Brücke ist fertig, aber noch nicht abgenommen. Wer liebt es, Dinge nachzumessen?',
    'Rede mit dem Bauarbeiter. Er weiß, wie man so jemanden herbeiruft.',
    'Frag Bodo, wie die Brücke abgenommen wird. Er gibt dir einen Antrag, und der gehört in den Briefkasten im Dorf.'
  ] },
  { wenn: { knick: 'faehre', 'hat:horizont': true }, stufen: ['Der Horizont ist fertig. Er muss nur noch dort hängen, wo Fiete hinschaut.', 'Benutze den Horizont mit der Fähre.'] },
  { wenn: { knick: 'faehre', horizont: false, 'hat:segeltuch': true, 'hat:kohle': true }, stufen: ['Fiete braucht einen Horizont. Ein Horizont ist im Grunde nur ein Strich.', 'Lege in der Tasche Segeltuch und Kohlestift zusammen.'] },
  { wenn: { knick: 'faehre', horizont: false, 'hat:segeltuch': true }, stufen: ['Auf das Tuch gehört ein Strich. Dafür brauchst du etwas zum Zeichnen.', 'Greif ins Lagerfeuer, da liegt Kohle. Lege sie dann mit dem Segeltuch zusammen.'] },
  { wenn: { knick: 'faehre', horizont: false }, stufen: [
    'Rede mit dem Fährmann und frag, ob er dich hinüberfährt. Er braucht zwei Dinge.',
    'Einen Horizont kann ein Kartenzeichner selbst zeichnen. Er braucht dazu nur etwas Großes, Helles.',
    'Im Lager hängt ein Segeltuch. Nimm es und lege es mit Kohle zusammen.'
  ] },
  { wenn: { knick: 'faehre', 'hat:zwieback': true }, stufen: ['Fiete braucht noch etwas Trockenes für den Magen.', 'Gib ihm den Schiffszwieback.'] },
  { wenn: { knick: 'faehre' }, stufen: ['Fiete braucht noch etwas Trockenes für den Magen. Griet hat davon ein ganzes Fass.', 'Greif ins Proviantfass und gib Fiete den Zwieback.'] },
  { wenn: { knick: 'hosentasche', 'hat:heisseisen': true, 'hat:nasstuch': true }, stufen: ['Heißes Eisen, feuchtes Tuch, jetzt fehlt nur noch der Tisch.', 'Benutze die Seekarte mit Griets Kartentisch und fahre am Knick entlang.'] },
  { wenn: { knick: 'hosentasche', eisenWeg: false }, stufen: [
    'Wo kein Knick ist, ist auch keine Schlucht. Wie bekommt man Papier glatt?',
    'Frag Griet nach dem Knick. Das einzige Bügeleisen der Insel steht im Dorf.',
    'Geh den Trampelpfad ins Dorf und bitte Hedda um ihr Bügeleisen.'
  ] },
  { wenn: { knick: 'hosentasche', 'hat:eisen': true }, stufen: ['Das Eisen ist noch kalt.', 'Benutze das Bügeleisen mit dem Lagerfeuer.'] },
  { wenn: { knick: 'hosentasche', 'hat:segeltuch': true }, stufen: ['Das heiße Eisen darf nicht direkt aufs Papier. Dazwischen gehört etwas Feuchtes.', 'Benutze das Segeltuch mit dem Regenfass.'] },
  { stufen: ['Das heiße Eisen darf nicht direkt aufs Papier. Dazwischen gehört ein feuchtes Tuch.', 'Im Lager hängt ein Segeltuch. Nimm es und mach es im Regenfass nass.'] }
];

export const verlaeufe = {
  bruecke: { titel: 'Brücke', satz: 'Bastian behauptete, da komme noch eine Brücke hin. Sie kam sofort und war um einen Daumen zu lang.' },
  faehre: { titel: 'Fähre', satz: 'Bastian behauptete, hier verkehre eine Fähre. Seitdem schwebt ein Boot über dem Abgrund, und der Fährmann fragt besser nicht, warum.' },
  hosentasche: { titel: 'Hosentasche', satz: 'Bastian gab zu, dass die Schlucht ein Knick ist. Dann hat er die Insel gebügelt.' }
};

export const anfangszustand = { knick: '', knickFrei: false, grietBekannt: false, bodoBekannt: false, fieteBekannt: false, lagerDa: false, ennoDa: false, gemessen: false, magen: false, horizont: false, eisenWeg: false, segelWeg: false };

// Abkürzung zum Ausprobieren: gleich in Griets Lager beginnen, so als wären Strand, Dorf und Kaffeesee geschafft
export const probe = { wo: 'lager', besucht: ['strand', 'dorf', 'see'], dinge: ['karte', 'seil'], merker: { route: 'weg', antwort: 'klecks', felsWeg: true, wegFrei: true, ennoBekannt: true, zwiebackGenommen: true, tuer: 'vergessen', tuerOffen: true, heddaBekannt: true, see: 'heilwasser', seeFrei: true, hierBekannt: true, schildAb: true, getauscht: true } };
