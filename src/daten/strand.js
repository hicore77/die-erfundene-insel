// Ort „Maßstabstrand“: Dinge, Gespräche, Rätsel. Reine Daten, kein Programmcode.
//
// Bedingung (wenn): { merker: wert }. Sonderfälle: 'hat:ding': true/false, 'gesehen:antwort': true (aus Ennos Logbuch).
// Befehle (tue): ['sag', wer, text] ['gib', ding] ['nimm', ding] ['setze', merker, wert]
//                ['gag', name] (nur Bewegung, nie ein Rätselschritt)
// Eine Regel mit reihum: [[Befehle], [Befehle]] liefert bei jedem Mal die nächste Fassung.
//                ['szene', name] ['gespraech', name] ['karte', modus] ['kamera', name] ['klang', name] ['merke', antwort]
//                ['ort', name] (Ortswechsel) ['ende'] ['pause', sekunden]
//                ['eigen', wer, text] (spricht über die eigene Ausrede: {name} und {blick} werden eingesetzt, nie aufgenommen)
// Eine Antwort mit frei: 'name' öffnet das Eingabefeld für eine eigene Ausrede, siehe ausreden.js. Bedingung 'ki': true

export const figuren = {
  bastian: { name: 'Bastian Kringel', farbe: '#8fd0ff' },
  enno: { name: 'Enno Maßlos', farbe: '#ffd27a' },
  kuno: { name: 'Kuno Abriss, Kassenwart', farbe: '#ff9d8a' },
  fels: { name: 'Der Fels', farbe: '#c9c2b2' }
};

export const gegenstaende = {
  karte: { name: 'Seekarte', text: 'Mein Meisterwerk. Vier Stunden Arbeit, davon drei am Rahmen.' },
  zwieback: { name: 'Schiffszwieback', text: 'Hart, trocken, unverwüstlich. Das Schiff hätte man daraus bauen sollen.' },
  brot: { name: 'Brotradierer', text: 'Aufgeweichter Zwieback, zu einer Kugel geknetet. Radiert Bleistift und verdirbt den Appetit.' },
  kohle: { name: 'Kohlestift', text: 'Ein angekohlter Ast. Zeichnet tiefschwarz, vor allem auf Fingern.' }
};

export const kombinationen = {
  'karte+zwieback': [['sag', 'bastian', 'Trockener Zwieback auf Papier? Damit könnte ich die Insel höchstens durchsägen.']],
  'brot+karte': [['karte', 'radieren']],
  'karte+kohle': [['karte', 'zeichnen']],
  'kohle+zwieback': [['sag', 'bastian', 'Jetzt ist der Zwieback außen schwarz. Einen Unterschied schmeckt man nicht.']],
  'brot+kohle': [['sag', 'bastian', 'Radierer und Kohle heben sich gegenseitig auf. Die halte ich lieber getrennt.']]
};

export const start = [{ tue: [
  ['kamera', 'ankunft'],
  ['sag', 'bastian', 'Ich habe Seekarten für die halbe Welt gezeichnet. Und dann laufe ich auf eine Insel auf, die es gar nicht gibt.'],
  ['sag', 'bastian', 'Das weiß ich genau. Ich habe sie erfunden.'],
  ['kamera', null]
] }];

export const dinge = {
  enno: {
    name: 'Enno Maßlos', tat: 'Reden',
    ansehen: [
      { tue: [['sag', 'bastian', 'Uniform, Zollstock, Schnurrbart. Der Schnurrbart ist auf beiden Seiten gleich lang. Er hat nachgemessen.']] }
    ],
    nutzen: [{ tue: [['gespraech', 'enno']] }],
    mit: {
      karte: [
        { wenn: { antwort: '' }, tue: [['sag', 'enno', 'Schöne Karte. Hier steht: „Position ungefähr“. Ungefähr ist keine Position. Ungefähr ist eine Haltung.']] },
        { tue: [['sag', 'enno', 'Ich habe Ihre Karte schon nachgemessen. Sie stimmt. Das beunruhigt mich.']] }
      ],
      zwieback: [{ tue: [['sag', 'enno', 'Danke, ich habe bereits gemessen. Gegessen. Beides.']] }],
      brot: [{ tue: [['sag', 'enno', 'Durchmesser vier Komma zwei. Eine sehr anständige Kugel.']] }],
      kohle: [{ tue: [['sag', 'enno', 'Nehmen Sie den Ast weg. Schwarz auf Rot gibt eine Dienstaufsichtsbeschwerde.']] }]
    }
  },

  fels: {
    name: 'Schwarzer Fels', tat: 'Wegschieben', eigenerName: true,
    nameWenn: [
      { wenn: { szene: 'denkmal' }, name: 'Naturdenkmal' },
      { wenn: { szene: 'koffer' }, name: 'Reisefertiger Fels' }
    ],
    sichtbarWenn: { felsWeg: false },
    ansehen: [
      { wenn: { szene: 'denkmal' }, tue: [['sag', 'bastian', 'Auf dem Schild steht: „Bitte nicht füttern.“']] },
      { wenn: { szene: 'koffer' }, tue: [['sag', 'bastian', 'Drei Koffer, ein Hut. Er reist mit mehr Gepäck als ich.']] },
      { tue: [
        ['sag', 'bastian', 'Schwarz, glänzend, rund mit ein paar Spritzern. Der versperrt den einzigen Weg ins Dorf.'],
        ['sag', 'bastian', 'Die Form kommt mir bekannt vor. Vielleicht von einer Karte.']
      ] }
    ],
    nutzen: [
      { wenn: { szene: 'denkmal' }, tue: [['sag', 'kuno', 'Anfassen kostet extra! Und nur mit Karte!']] },
      { wenn: { szene: 'koffer' }, tue: [['sag', 'fels', 'Hetzen Sie mich nicht. Ich warte auf das Zeichen.'], ['sag', 'bastian', 'Er kann sprechen.'], ['sag', 'enno', 'Alle Reisenden können sprechen. Meistens zu viel.']] },
      { tue: [['sag', 'bastian', 'Uff. Nichts. Ich bin Kartenzeichner. Ich habe Muskeln in genau zwei Fingern.']] }
    ],
    mit: {
      karte: [
        { wenn: { antwort: '' }, tue: [['sag', 'bastian', 'Moment. Auf der Karte ist genau hier ein Klecks. Und hier steht genau dieser Klecks. Nur größer.']] },
        { wenn: { szene: 'koffer' }, tue: [['sag', 'fels', 'Danke, ich reise ohne Karte. Ich bin spontan.']] },
        { tue: [['karte', 'ansehen']] }
      ],
      zwieback: [{ tue: [['sag', 'bastian', 'Zwieback gegen Fels. Unentschieden.']] }],
      brot: [
        { wenn: { antwort: 'klecks' }, tue: [['sag', 'bastian', 'Direkt am Fels reiben bringt nichts. Der Fehler sitzt auf der Karte.']] },
        { tue: [['sag', 'bastian', 'Der Fels ist jetzt an einer Stelle sehr sauber.']] }
      ],
      kohle: [{ tue: [['sag', 'bastian', 'Schwarz auf Schwarz. Mein unauffälligstes Werk.']] }]
    }
  },

  // Erscheint nur nach einer eigenen Ausrede
  aushang: {
    name: 'Amtlicher Aushang', tat: 'Lesen', sichtbarWenn: { aushang: true },
    ansehen: [{ tue: [['eigen', 'bastian', '{blick}']] }],
    nutzen: [{ tue: [['eigen', 'bastian', 'Da steht: „Amtlich festgestellt: {name}.“ Mit Stempel. Damit ist es keine Ausrede mehr.']] }]
  },

  kuno: {
    name: 'Kassenwart', tat: 'Reden', sichtbarWenn: { szene: 'denkmal' },
    ansehen: [{ tue: [['sag', 'bastian', 'Eben war er noch eine Ausrede. Jetzt hat er eine Dienstmütze.']] }],
    nutzen: [
      { wenn: { wegFrei: true }, tue: [['sag', 'kuno', 'Sie haben eine Karte. Sie dürfen durch. So einfach ist das Leben mit Karte.']] },
      { tue: [['gespraech', 'kuno']] }
    ],
    mit: {
      karte: [
        { wenn: { wegFrei: true }, tue: [['sag', 'kuno', 'Schon abgestempelt. Nicht drängeln.']] },
        { tue: [
          ['kamera', 'kuno'],
          ['sag', 'bastian', 'Hier, bitte. Meine Karte.'],
          ['sag', 'kuno', 'Das ist eine Seekarte.'],
          ['sag', 'bastian', 'Steht „Karte“ drauf?'],
          ['sag', 'kuno', 'Steht drauf.'],
          ['sag', 'bastian', 'Und?'],
          ['sag', 'kuno', 'Karte ist Karte. Ich mache die Regeln nicht. Mich gibt es erst seit eben.'],
          ['klang', 'stempel'],
          ['setze', 'gestempelt', true], ['setze', 'wegFrei', true],
          ['szene', 'schranke'],
          ['sag', 'enno', 'Einundzwanzig Uhr vierzehn: erster Besucher. Rekord.'],
          ['kamera', null]
        ] }
      ],
      zwieback: [{ tue: [['sag', 'kuno', 'Bestechung mit Zwieback? Da müsste schon Marmelade drauf sein.']] }],
      brot: [{ tue: [['sag', 'kuno', 'Ist das eine Karte? Nein. Ist das Brot? Auch nicht mehr so richtig.']] }]
    }
  },

  kartenrohr: {
    name: 'Kartenrohr', tat: 'Nehmen', sichtbarWenn: { 'hat:karte': false },
    ansehen: [{ tue: [['sag', 'bastian', 'Mein Kartenrohr! Wasserdicht. Im Gegensatz zum Schiff.']] }],
    nutzen: [{ tue: [
      ['gib', 'karte'], ['klang', 'nehmen'],
      ['sag', 'bastian', 'Das Original. Trocken und unversehrt, bis auf Klecks, Kaffeefleck, Knick und Eselsohr.'],
      ['sag', 'bastian', 'Gut, dass man davon in echt nichts merkt.']
    ] }]
  },

  kiste: {
    name: 'Proviantkiste', tat: 'Durchsuchen',
    ansehen: [{ tue: [['sag', 'bastian', 'Auf der Kiste steht „Verpflegung, erste Klasse“. Das Schiff hatte nur eine Klasse.']] }],
    nutzen: [
      { wenn: { zwiebackGenommen: false }, tue: [
        ['gib', 'zwieback'], ['setze', 'zwiebackGenommen', true], ['klang', 'nehmen'],
        ['sag', 'bastian', 'Schiffszwieback. Überlebt Stürme, Ratten und jedes Gebiss.']
      ] },
      { tue: [['sag', 'bastian', 'Nur noch Krümel. Und einer, der sich bewegt. Den lasse ich da.']] }
    ],
    mit: { karte: [{ tue: [['sag', 'bastian', 'Die Karte kommt nicht wieder in eine Kiste. Sie war gerade erst seekrank.']] }] }
  },

  tonne: {
    name: 'Regentonne', tat: 'Trinken',
    ansehen: [{ tue: [['sag', 'bastian', 'Regenwasser, randvoll. Weicht alles auf. Auch gute Vorsätze.']] }],
    nutzen: [{ tue: [['sag', 'bastian', 'Schmeckt nach Tonne. Mit einer leichten Note von Möwe.']] }],
    mit: {
      zwieback: [{ tue: [
        ['klang', 'wasser'], ['nimm', 'zwieback'], ['gib', 'brot'],
        ['sag', 'bastian', 'Er wird weich! Der erste Zwieback der Seefahrt, der nachgibt.'],
        ['sag', 'bastian', 'Einmal durchkneten, und fertig ist eine Brotkugel. Damit hat man früher radiert.']
      ] }],
      brot: [{ tue: [['sag', 'bastian', 'Noch nasser, und es ist Suppe.']] }],
      karte: [{ tue: [['sag', 'bastian', 'Karte in die Tonne? Dann steht die ganze Insel unter Wasser. Und ich stehe auf der Insel.']] }]
    }
  },

  glocke: {
    name: 'Schiffsglocke', tat: 'Läuten',
    ansehen: [{ tue: [['sag', 'bastian', 'Die Glocke hat als Einzige den Untergang ohne Kratzer überstanden. Einmal läuten hieß: Abfahrt.']] }],
    nutzen: [
      { wenn: { szene: 'koffer', felsWeg: false }, tue: [
        ['klang', 'glocke'], ['kamera', 'fels'],
        ['sag', 'fels', 'Na endlich! Ich dachte schon, das wird heute nichts mehr.'],
        ['szene', 'abreise'],
        ['setze', 'felsWeg', true], ['setze', 'wegFrei', true],
        ['sag', 'enno', 'Einundzwanzig Uhr zwölf: Fels abgereist. Pünktlich. Das macht hier sonst niemand.'],
        ['sag', 'bastian', 'Ich habe also behauptet, er ist bald weg. Und jetzt ist er weg. Das muss ich mir merken.'],
        ['kamera', null]
      ] },
      { wenn: { szene: 'denkmal' }, tue: [['klang', 'glocke'], ['sag', 'kuno', 'Die nächste Führung ist um zehn!']] },
      { tue: [['klang', 'glocke'], ['sag', 'enno', 'Grundloses Bimmeln. Notiert.']] }
    ],
    mit: { zwieback: [{ tue: [['klang', 'glocke'], ['sag', 'bastian', 'Zwieback als Klöppel. Klingt gar nicht schlecht.']] }] }
  },

  wrack: {
    name: 'Wrack', tat: 'Reparieren',
    ansehen: [{ tue: [['sag', 'bastian', 'Die „Gute Hoffnung II“. Über die erste hat damals niemand etwas gesagt. Hätte man sollen.']] }],
    nutzen: [{ tue: [['sag', 'bastian', 'Ich könnte ein neues Schiff zeichnen. Mein letztes wird im Kontor allerdings als Ente geführt.']] }]
  },

  steg: {
    name: 'Maßstab', tat: 'Betreten',
    ansehen: [{ tue: [['sag', 'bastian', 'Schwarz, weiß, schwarz, weiß. Das ist kein Steg. Das ist der Maßstabsbalken aus meiner Kartenecke.']] }],
    nutzen: [{ tue: [['sag', 'enno', 'Betreten nur mit sauberen Schuhen! Sonst wird die Insel länger.']] }]
  },

  meer: {
    name: 'Horizont', tat: 'Schwimmen',
    ansehen: [{ tue: [['sag', 'bastian', 'Nichts als Meer bis zum Horizont. Der ist mir gut gelungen. Ich hatte ein Lineal.']] }],
    nutzen: [{ tue: [['sag', 'bastian', 'Da draußen steht auf meiner Karte „hier ungeheuer“. Das habe ich frei erfunden. Genau das macht mir Sorgen.']] }]
  },

  weg: {
    name: 'Weg ins Dorf', tat: 'Gehen',
    ansehen: [
      { wenn: { wegFrei: true }, tue: [['sag', 'bastian', 'Der Weg ist frei. Oben leuchtet das Dorf Vorläufig.']] },
      { tue: [['sag', 'bastian', 'Dahinter geht es ins Dorf. Davor steht ein Problem.']] }
    ],
    nutzen: [
      { wenn: { wegFrei: true, 'hat:karte': false }, tue: [['gib', 'karte'], ['klang', 'nehmen'], ['sag', 'bastian', 'Moment. Ohne meine Karte gehe ich nirgendwohin. Am Ende verlaufe ich mich auf meiner eigenen Insel.'], ['setze', 'route', 'weg'], ['ort', 'dorf']] },
      { wenn: { wegFrei: true }, tue: [['setze', 'route', 'weg'], ['ort', 'dorf']] },
      { wenn: { szene: 'denkmal' }, tue: [['sag', 'kuno', 'Halt! Einlass nur mit Karte!']] },
      { tue: [['sag', 'bastian', 'Kein Durchkommen. Der Fels muss weg.']] }
    ]
  },

  // ---- Hinter der Startansicht: der zweite Weg ----
  pfad: {
    name: 'Gestrichelter Pfad', tat: 'Gehen',
    nameWenn: [{ wenn: { pfadFrei: true }, name: 'Pfad in den Wald' }],
    ansehen: [
      { wenn: { pfadFrei: true }, tue: [['sag', 'bastian', 'Durchgezogen bis unter die Bäume. Wohin er führt, weiß ich nicht. Ich habe ihn ja nur gezeichnet.']] },
      { tue: [['setze', 'pfadGesehen', true], ['sag', 'bastian', 'Den Weg habe ich damals nur gestrichelt, weil ich mir nicht sicher war. Der Weg ist sich jetzt auch nicht sicher.']] }
    ],
    nutzen: [
      { wenn: { pfadFrei: true, ki: true }, tue: [['gespraech', 'pfadwahl']] }, // unterwegs liegt ein weißer Fleck, siehe fleck.js
      { wenn: { pfadFrei: true }, tue: [['setze', 'route', 'umweg'], ['ort', 'dorf']] },
      { tue: [['setze', 'pfadGesehen', true], ['sag', 'bastian', 'Ein Stück Weg, ein Stück leeres Papier, ein Stück Weg. Wer da hineintritt, steht nirgends. Ich bin lieber irgendwo.']] }
    ],
    mit: {
      karte: [
        { wenn: { pfadFrei: true }, tue: [['karte', 'zeichnen']] },
        { wenn: { 'hat:kohle': true }, tue: [['setze', 'pfadGesehen', true], ['karte', 'zeichnen']] },
        { tue: [['setze', 'pfadGesehen', true], ['sag', 'bastian', 'Auf der Karte ist er auch gestrichelt. Man müsste die Striche verbinden. Aber womit? Meine Federn schreiben gerade Fischen.']] }
      ],
      kohle: [
        { wenn: { pfadFrei: true }, tue: [['sag', 'bastian', 'Der ist schon durchgezogen. Noch ein Strich, und es wird eine Landstraße.']] },
        { tue: [['setze', 'pfadGesehen', true], ['sag', 'bastian', 'Auf den Boden malen hilft nicht. Die Insel hält sich an die Karte, nicht an mich.']] }
      ]
    }
  },

  feuer: {
    name: 'Feuerstelle', tat: 'Stochern',
    ansehen: [
      { wenn: { astGenommen: false }, tue: [['sag', 'bastian', 'Noch warm. Auf dem Schild steht: „Offenes Feuer verbo“. Der Rest ist verbrannt. Daneben liegt ein angekohlter Ast.']] },
      { tue: [['sag', 'bastian', 'Glut, Asche und ein Verbot, das nicht ganz durchgehalten hat.']] }
    ],
    nutzen: [
      { wenn: { astGenommen: false }, tue: [['gib', 'kohle'], ['setze', 'astGenommen', true], ['klang', 'nehmen'], ['sag', 'bastian', 'Ein Ast mit verkohlter Spitze. In meinem Beruf nennt man das Zeichenkohle und verlangt das Zehnfache.']] },
      { tue: [['sag', 'bastian', 'Ich habe genug Kohle. Den Satz sage ich sonst nie.']] }
    ],
    mit: { zwieback: [{ tue: [['sag', 'bastian', 'Toast. Eine Verbesserung ist nicht feststellbar.']] }], karte: [{ tue: [['sag', 'bastian', 'Karte ins Feuer? Dann wird es hier sehr schnell sehr warm.']] }] }
  },

  // ---- Reiner Spaß, hat mit keinem Rätsel zu tun ----
  krabbe: {
    name: 'Strandzoll', tat: 'Verzollen',
    ansehen: [{ tue: [['sag', 'bastian', 'Eine Krabbe mit Dienstmütze und Schranke. Man kann außen herumgehen. Das scheint sie zu kränken.']] }],
    nutzen: [{ reihum: [
      [['gag', 'krabbe'], ['sag', 'bastian', 'Ich habe nichts zu verzollen.'], ['sag', 'enno', 'Ein Strandzoll sind genau zwei Komma fünf vier Zentimeter. Sehr zuverlässiges Tier.']],
      [['gag', 'krabbe'], ['sag', 'bastian', 'Sie hat mich in den Schuh gezwickt. Ich glaube, das war die Quittung.']],
      [['gag', 'krabbe'], ['sag', 'bastian', 'Sie bearbeitet meinen Fall. Seitwärts, wie jedes Amt.']]
    ] }]
  },
  liege: {
    name: 'Liegestuhl', tat: 'Hinlegen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Handtuch und ein Schild: „Reserviert“. Auf einer Insel, die es seit Dienstag gibt.']] }],
    nutzen: [{ reihum: [
      [['sag', 'enno', 'Finger weg! Reserviert seit halb sechs Uhr früh.'], ['sag', 'bastian', 'Von wem denn?'], ['sag', 'enno', 'Vom Handtuch.']],
      [['sag', 'bastian', 'Ich lege mich nicht mit einem Handtuch an.']]
    ] }]
  },
  flasche: {
    name: 'Flaschenpost', tat: 'Lesen',
    ansehen: [{ tue: [['sag', 'bastian', 'Eine Flaschenpost! Jemand da draußen denkt an mich.']] }],
    nutzen: [{ reihum: [
      [['sag', 'bastian', '„Kennen Sie schon Flaschenpost? Schnell, günstig, nass.“ Das ist Werbung. Für Flaschenpost.']],
      [['sag', 'bastian', 'Auf der Rückseite steht: „Zum Abbestellen bitte ins Meer werfen.“ Genau da kam sie her.']]
    ] }]
  }
};

export const gespraeche = {
  enno: {
    anfang: [
      { wenn: { ennoBekannt: false, partien: 0 }, zeilen: [
        ['enno', 'Halt! Sieben Schritte vom Wasser. Das ist der Mindestabstand für Schiffbrüchige.'],
        ['bastian', 'Ich bin gerade erst schiffbrüchig geworden.'],
        ['enno', 'Einundzwanzig Uhr vier. Notiert. Enno Maßlos, Strandvogt. Ich messe hier alles nach.']
      ] },
      { wenn: { ennoBekannt: false, zuletzt: 'denkmal' }, zeilen: [
        ['enno', 'Sie schon wieder. Laut Logbuch stand beim letzten Mal hier ein Kassenhäuschen. Ich habe noch die Quittung.'],
        ['bastian', 'Das muss ein anderer Kartenzeichner gewesen sein.'],
        ['enno', 'Gleiche Nase. Ich habe sie vermessen.']
      ] },
      { wenn: { ennoBekannt: false, zuletzt: 'koffer' }, zeilen: [
        ['enno', 'Ah, Sie. Vom Fels soll ich grüßen. Er hat eine Ansichtskarte geschickt.'],
        ['bastian', 'Der Fels steht doch da.'],
        ['enno', 'Das ist ein anderer. Die sehen sich alle ähnlich.']
      ] },
      { wenn: { ennoBekannt: false, zuletzt: 'klecks' }, zeilen: [
        ['enno', 'Der Mann, der einen Fehler zugegeben hat! Ich habe Ihr Formular eingerahmt.'],
        ['bastian', 'Es gab doch gar kein Formular.'],
        ['enno', 'Jetzt schon.']
      ] },
      { wenn: { ennoBekannt: false, zuletzt: 'umweg' }, zeilen: [
        ['enno', 'Sie! Laut Logbuch haben Sie den Strand beim letzten Mal nie verlassen. Trotzdem waren Sie weg.'],
        ['bastian', 'Ich habe den Hinterweg genommen.'],
        ['enno', 'Der ist nur gestrichelt. Gestrichelt zählt bei mir als halb.']
      ] },
      { wenn: { wegFrei: true }, zeilen: [['enno', 'Der Weg ist frei. Bis zum Dorf sind es achthundertzwölf Schritte. Achthundertelf, wenn Sie sich beeilen.']] },
      { zeilen: [['enno', 'Ja bitte? Fassen Sie sich kurz. Ich messe mit.']] }
    ],
    danach: [['setze', 'ennoBekannt', true]],
    wahl: [
      { text: 'Wo bin ich hier?', einmal: true, zeilen: [
        ['enno', 'Auf Ungefähr.'],
        ['bastian', 'Ungefähr wo?'],
        ['enno', 'Genau.'],
        ['bastian', 'Nein, ich meine: Wie heißt die Insel?'],
        ['enno', 'Ungefähr. Steht so auf der Karte. Welcher Trottel benennt eine Insel so?'],
        ['bastian', 'Das wüsste ich auch gern.']
      ] },
      { text: 'Was messen Sie da eigentlich?', einmal: true, zeilen: [
        ['enno', 'Den Strand. Seit elf Jahren. Er ist jeden Tag verschieden lang. Ich vermute Absicht.'],
        ['bastian', 'Das sind Ebbe und Flut.'],
        ['enno', 'Für Vermutungen habe ich ein eigenes Heft.']
      ] },
      { text: 'Ich muss ins Dorf.', wenn: { antwort: '' }, zeilen: [
        ['enno', 'Da steht ein Fels. Dienstag, kurz nach Mittag. Vorher kein Fels, nachher Fels.'],
        ['bastian', '(Dienstag, kurz nach Mittag. Da habe ich die Karte fertig gezeichnet. Und gekleckst.)'],
        ['enno', 'Sie haben doch Zeichnerfinger. Also frage ich Sie: Was macht der Fels hier?']
      ], weiter: 'frage' },
      { text: 'Welche Karte meint der Kassenwart?', wenn: { szene: 'denkmal', wegFrei: false }, zeilen: [
        ['enno', 'Er sagt, man braucht eine Karte. Welche, sagt er nicht. Das ist eine Lücke in der Vorschrift. Ich liebe Lücken in der Vorschrift.']
      ] },
      { text: 'Worauf wartet der Fels?', wenn: { szene: 'koffer', wegFrei: false }, zeilen: [
        ['enno', 'Auf das Signal zur Abfahrt. Ohne Signal fährt hier niemand ab. Auf Schiffen macht man das mit etwas, das bimmelt.']
      ] },
      { text: 'Wie war das mit dem Brot?', wenn: { antwort: 'klecks', wegFrei: false }, zeilen: [
        ['enno', 'Weiches Brot, zu einer Kugel geknetet. Damit rieb der Lehrling jeden Strich vom Papier. Hartes Brot macht nur Löcher.']
      ] },
      { text: 'Gibt es noch einen anderen Weg ins Dorf?', wenn: { wegFrei: false, pfadFrei: false }, einmal: true, zeilen: [
        ['enno', 'Hinter Ihnen, am Wald. Aber der ist nur gestrichelt. Von achtzehn Schritten sind acht vorhanden.'],
        ['bastian', '(Den habe ich damals nicht zu Ende gezeichnet.)']
      ] },
      { text: 'Ich sehe mich mal um.', schluss: true, zeilen: [['enno', 'Tun Sie das. Aber gleichmäßig.']] }
    ]
  },

  frage: {
    kamera: 'enno',
    anfang: [{ zeilen: [] }],
    wahl: [
      { text: '„Das ist ein Naturdenkmal. Sehr selten, streng geschützt.“', schluss: true, zeilen: [
        ['enno', 'Ein Naturdenkmal? Dann fehlt ja die Kasse.']
      ], tue: [
        ['setze', 'antwort', 'denkmal'], ['merke', 'denkmal'],
        ['kamera', 'fels'], ['setze', 'szene', 'denkmal'], ['szene', 'denkmal'],
        ['sag', 'kuno', 'Willkommen am Naturdenkmal! Einlass nur mit Karte!'],
        ['sag', 'bastian', 'Der stand eben noch nicht da.'],
        ['sag', 'enno', 'Einundzwanzig Uhr neun: Kassenhäuschen. Notiert.'],
        ['kamera', null]
      ] },
      { text: '„Der? Der ist so gut wie weg.“', schluss: true, zeilen: [
        ['enno', 'So gut wie weg? Das hat er mir gar nicht erzählt.']
      ], tue: [
        ['setze', 'antwort', 'koffer'], ['merke', 'koffer'],
        ['kamera', 'fels'], ['setze', 'szene', 'koffer'], ['szene', 'koffer'],
        ['sag', 'bastian', 'Der Fels hat gepackt.'],
        ['sag', 'enno', 'Tatsächlich. Drei Koffer. Jetzt wartet er auf das Zeichen zur Abfahrt.'],
        ['kamera', null]
      ] },
      { text: '„Da habe ich gekleckst. Der Fels ist mein Fehler.“', schluss: true, zeilen: [
        ['enno', '…'],
        ['enno', 'Elf Jahre bin ich Strandvogt. Noch nie hat jemand etwas zugegeben. Ich habe dafür gar kein Formular.']
      ], tue: [
        ['setze', 'antwort', 'klecks'], ['merke', 'klecks'],
        ['sag', 'enno', 'Wenn es ein Klecks auf der Karte ist, dann radieren Sie ihn eben weg.'],
        ['sag', 'bastian', 'Mein Radiergummi liegt auf dem Meeresgrund.'],
        ['sag', 'enno', 'Im Kartenamt hatten wir einen Lehrling, der hat sein Brot nie gegessen. Er hat es verradiert.'],
        ['kamera', null]
      ] },
      { text: 'Eigene Ausrede erfinden …', frei: 'fels', wenn: { ki: true } }
    ]
  },

  kuno: {
    anfang: [
      { wenn: { kunoBekannt: false }, zeilen: [
        ['kuno', 'Einlass nur mit Karte!'],
        ['bastian', 'Was kostet denn eine?'],
        ['kuno', 'Karten verkaufen wir nicht. Wir kontrollieren sie nur.']
      ] },
      { zeilen: [['kuno', 'Ohne Karte kein Einlass. Mit Karte Einlass. Fragen?']] }
    ],
    danach: [['setze', 'kunoBekannt', true]],
    wahl: [
      { text: 'Wo bekomme ich eine Karte her?', einmal: true, zeilen: [
        ['kuno', 'Das fragen alle.'],
        ['bastian', 'Wie viele waren das bisher?'],
        ['kuno', 'Sie.']
      ] },
      { text: 'Welche Art von Karte muss es sein?', einmal: true, zeilen: [
        ['kuno', 'In der Vorschrift steht: Karte. Mehr steht da nicht. Ich habe sie auswendig gelernt. Es ging schnell.']
      ] },
      { text: 'Seit wann arbeiten Sie hier?', einmal: true, zeilen: [
        ['kuno', 'Seit immer. Also seit etwa zwei Minuten.']
      ] },
      { text: 'Bis später.', schluss: true, zeilen: [['kuno', 'Mit Karte, hoffentlich.']] }
    ]
  }
};

// Arbeiten auf der Karte: wann sie möglich sind, was sonst kommt und was danach passiert
export const blaetter = {
  radieren: {
    frei: { antwort: 'klecks', felsWeg: false }, text: 'Reibe mit dem Brotradierer über den Klecks.',
    gesperrt: [
      { wenn: { antwort: '' }, tue: [['sag', 'bastian', 'Einfach so radiere ich nichts weg. Erst müsste ich ja zugeben, dass es ein Klecks ist.']] },
      { wenn: { szene: 'denkmal' }, tue: [['sag', 'bastian', 'Geht nicht mehr. Der Klecks steht jetzt unter Denkmalschutz.']] },
      { wenn: { szene: 'koffer' }, tue: [['sag', 'bastian', 'Der will von allein gehen. Da mische ich mich nicht ein.']] },
      { wenn: { felsWeg: true }, tue: [['sag', 'bastian', 'Schon weg. Fast als wäre ich nie schuld gewesen.']] }
    ],
    geschafft: [
      ['kamera', 'fels'], ['szene', 'radiert'],
      ['setze', 'felsWeg', true], ['setze', 'wegFrei', true],
      ['sag', 'bastian', 'Klecks weg, Fels weg. Wer die Karte ändert, ändert die Insel.'],
      ['sag', 'enno', 'Einundzwanzig Uhr elf: Fels radiert. Dafür brauche ich ein neues Heft.'],
      ['kamera', null]
    ]
  },
  zeichnen: {
    frei: { pfadFrei: false }, text: 'Ziehe mit der Kohle den gestrichelten Pfad nach.',
    gesperrt: [{ tue: [['sag', 'bastian', 'Alle Striche sind verbunden. Mehr Weg gibt das Papier nicht her.']] }],
    geschafft: [
      ['kamera', 'pfad'], ['klang', 'puff'], ['szene', 'pfad'],
      ['setze', 'pfadFrei', true],
      ['sag', 'bastian', 'Strich an Strich. Jetzt ist es ein Weg. Kein schöner, aber ein durchgehender.'],
      ['sag', 'enno', 'Ein neuer Weg, ohne Genehmigung. Wenigstens ist er lückenlos.'],
      ['kamera', null]
    ]
  }
};

// Eigene Hilfe für den zweiten Weg, erscheint erst, wenn man den Pfad bemerkt hat
export const hilfeUmweg = [
  { wenn: { pfadFrei: true }, stufen: ['Der Pfad in den Wald ist jetzt durchgezogen. Er führt ebenfalls ins Dorf.'] },
  { wenn: { 'hat:kohle': false }, stufen: [
    'Der Pfad ist nur gestrichelt, weil er auf der Karte nur gestrichelt ist.',
    'Zum Nachzeichnen braucht Bastian etwas, das schwarz färbt. Wo es gebrannt hat, findet man so etwas.',
    'Nimm den angekohlten Ast aus der Feuerstelle.'
  ] },
  { wenn: { 'hat:karte': false }, stufen: ['Zeichnen kann Bastian nur auf der Karte.', 'Nimm das Kartenrohr am Ufer.'] },
  { stufen: ['Du hast etwas zum Zeichnen und etwas zum Bezeichnen.', 'Wähle den Kohlestift, tippe auf die Seekarte und ziehe den gestrichelten Pfad in einem Zug nach.'] }
];

// Freiwillige Hilfe in Stufen
export const hilfe = [
  { wenn: { wegFrei: true }, stufen: ['Der Weg ins Dorf ist frei. Geh hinauf.'] },
  { wenn: { antwort: '' }, stufen: [
    'Hier misst jemand alles nach. Vielleicht weiß er auch etwas über den Felsen.',
    'Sag Enno, dass du ins Dorf musst.',
    'Rede mit Enno und beantworte seine Frage. Jede der drei Antworten führt weiter, aber jede anders.'
  ] },
  { wenn: { szene: 'denkmal' }, stufen: [
    'Der Kassenwart nimmt seine Vorschrift sehr wörtlich.',
    'In der Vorschrift steht nur „Karte“. Bastian ist Kartenzeichner.',
    'Hol das Kartenrohr am Wasser und benutze die Seekarte mit dem Kassenwart.'
  ] },
  { wenn: { szene: 'koffer' }, stufen: [
    'Der Fels will abreisen. Ihm fehlt nur das Zeichen.',
    'Womit gibt man auf einem Schiff das Signal zur Abfahrt?',
    'Läute die Schiffsglocke am Wrack.'
  ] },
  { wenn: { antwort: 'klecks', 'hat:brot': false }, stufen: [
    'Der Fehler sitzt auf der Karte, nicht am Strand.',
    'Ennos Lehrling hat mit Brot radiert, aber mit weichem.',
    'Nimm den Zwieback aus der Proviantkiste und weiche ihn in der Regentonne ein.'
  ] },
  { wenn: { antwort: 'klecks', 'hat:karte': false }, stufen: [
    'Ein Radierer allein nützt nichts. Es fehlt etwas aus Papier.',
    'Am Wasser liegt ein Rohr.',
    'Nimm das Kartenrohr am Ufer.'
  ] },
  { wenn: { antwort: 'klecks' }, stufen: [
    'Du hast alles, was du brauchst.',
    'Benutze den Brotradierer mit der Seekarte.',
    'Wähle den Brotradierer, tippe auf die Seekarte und reibe über den schwarzen Klecks.'
  ] }
];

export const verlaeufe = {
  denkmal: { titel: 'Naturdenkmal', satz: 'Bastian behauptete, der Fels sei ein Naturdenkmal. Seitdem hat die Insel einen Kassenwart.' },
  koffer: { titel: 'Reisefertig', satz: 'Bastian behauptete, der Fels sei so gut wie weg. Der Fels nahm ihn beim Wort und reiste ab.' },
  klecks: { titel: 'Gekleckst', satz: 'Bastian gab zu, dass er gekleckst hat. Enno hat jetzt ein Formular dafür.' },
  umweg: { titel: 'Umweg', satz: 'Bastian zog den gestrichelten Pfad nach und verschwand im Wald. Enno führt ihn als halb abgereist.' }
};

export const anfangszustand = {
  antwort: '', aushang: false, szene: '', felsWeg: false, wegFrei: false, gestempelt: false,
  zwiebackGenommen: false, ennoBekannt: false, kunoBekannt: false,
  astGenommen: false, pfadGesehen: false, pfadFrei: false, route: ''
};
