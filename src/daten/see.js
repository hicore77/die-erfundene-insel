// Ort „Kaffeesee“: Dinge, Gespräche und das Rätsel um Hier Ungeheuer, der nicht schlafen kann. Reine Daten, Befehle wie in strand.js.
// Zwischen See und Dorf geht es hin und zurück, weil zu jeder der drei Antworten etwas aus dem Dorf gehört.

export const anreise = { weg: 'Hundert Schritte und eine Strophe später …', umweg: 'Hundert Schritte und eine Strophe später …', dorf: 'Hundert Schritte zurück. Man hört ihn schon von Weitem …' };

export const figuren = {
  hier: { name: 'Hier Ungeheuer', farbe: '#8fe3c4' },
  gast: { name: 'Kurgäste', farbe: '#f4e3ff' }
};

export const gegenstaende = {
  oeffnung: { name: 'Schild „Durchgehend geöffnet“', text: '„Durchgehend geöffnet“. Ein Schild, das keine Pause kennt. Wie alle hier.' },
  nachtruhe: { name: 'Schild „Nachtruhe“', text: '„Nachtruhe“. Schon beim Lesen werde ich ganz …' },
  kamille: { name: 'Kamille', text: 'Ein Strauß Kamille. Verschrieben von einer Wirtin, gegen ihre eigene Suppe.' },
  tuch: { name: 'Geschirrtuch', text: 'Ein Geschirrtuch, frisch gewaschen. In der Ecke ist etwas eingestickt: „siehe Rückseite“. Auf der Rückseite steht: „siehe Vorderseite“.' },
  teebeutel: { name: 'Riesenteebeutel', text: 'Kamille im Geschirrtuch, oben verknotet. Reicht für eine Tasse von achtzig Schritt Umfang.' },
  knoedel: { name: 'Knödel von gestern', text: 'Eingeweichtes Brot, zur Kugel geknetet. Der Koch nennt es Knödel, der Kartenzeichner Radiergummi.' }
};

const seekarte = [ // Karte mit dem See: erst radieren, dann zeichnen
  { wenn: { see: 'tasse', kaff: false, 'hat:brot': true }, tue: [['karte', 'kaff']] },
  { wenn: { see: 'tasse', kaff: false, 'hat:knoedel': true }, tue: [['karte', 'kaff']] },
  { wenn: { see: 'tasse', kaff: false }, tue: [['sag', 'bastian', '„Kaffeesee“, in meiner schönsten Bleistiftschrift. Tinte hätte extra gekostet. Weg bekomme ich das nur mit weichem Brot, und meins ist gerade aus.']] },
  { wenn: { see: 'tasse', seeFrei: false, 'hat:kohle': true }, tue: [['karte', 'tee']] },
  { wenn: { see: 'tasse', seeFrei: false }, tue: [['sag', 'bastian', 'Vorn fehlt noch ein Buchstabe. Und mir fehlt etwas zum Schreiben. Heddas Herd hätte Kohle.']] },
  { wenn: { see: '' }, tue: [['sag', 'bastian', 'Auf der Karte ist genau hier ein brauner Ring. Vier Stunden Arbeit, eine Tasse Kaffee, kein Untersetzer.']] },
  { tue: [['karte', 'ansehen']] }
];
const radieren = [
  { wenn: { see: 'tasse', kaff: false }, tue: [['karte', 'kaff']] },
  { wenn: { see: 'tasse' }, tue: [['sag', 'bastian', 'Radiert ist genug. Wenn ich weitermache, wohnt er in einem Loch.']] },
  { tue: [['sag', 'bastian', 'Kaffee geht nicht aus Papier. Das weiß jeder, der schon einmal beides hatte.']] }
];
const schreiben = [
  { wenn: { see: 'tasse', kaff: true, seeFrei: false }, tue: [['karte', 'tee']] },
  { wenn: { see: 'tasse', seeFrei: false }, tue: [['sag', 'bastian', 'Ein T vor „Kaffeesee“? Tkaffeesee. Das kann nicht einmal er aussprechen, und der hat drei Mägen. Erst muss etwas weg.']] },
  { tue: [['sag', 'bastian', 'Ich beschrifte nichts um, solange mich niemand dazu zwingt. So bin ich ausgebildet.']] }
];

export const kombinationen = {
  'kamille+tuch': [
    ['nimm', 'kamille'], ['nimm', 'tuch'], ['gib', 'teebeutel'], ['klang', 'nehmen'],
    ['sag', 'bastian', 'Blüten hinein, vier Zipfel hoch, Knoten drauf. Der größte Teebeutel meiner Laufbahn. Es ist auch der erste.']
  ],
  'karte+knoedel': radieren, 'brot+karte': radieren, 'karte+kohle': schreiben,
  'karte+zwieback': [['sag', 'bastian', 'Harter Zwieback macht Löcher ins Papier. Dann hat der See einen Abfluss.']],
  'brot+knoedel': [['sag', 'bastian', 'Zwei Kugeln. Noch eine, und ich trete auf.']],
  'knoedel+zwieback': [['sag', 'bastian', 'Vorspeise und Vorspeise.']],
  'kohle+knoedel': [['sag', 'bastian', 'Gegrillt. Hedda würde sagen: Fußnote: endlich.']],
  'kohle+nachtruhe': [['sag', 'bastian', 'Daran ist nichts zu verbessern. Ein Wort, und alle legen sich hin.']],
  'kohle+oeffnung': [['sag', 'bastian', 'Ich streiche „geöffnet“ durch und schreibe „geschlossen“. Hm. Handschriftliche Änderungen sehen immer nach mir aus.']],
  'kamille+seil': [['sag', 'bastian', 'Ein Blumengebinde. Wem soll ich das überreichen? Dem Ungeheuer?']],
  'karte+tuch': [['sag', 'bastian', 'Die Karte ist trocken. Der Fleck darauf seit drei Wochen auch.']],
  'seil+teebeutel': [['sag', 'bastian', 'Eine Schnur zum Herausziehen wäre stilvoll. Aber die Seile sind für Griet, und ich habe es eilig.']]
};

export const start = [{ tue: [
  ['kamera', 'ankunft'], ['klang', 'summen'],
  ['sag', 'hier', '♪ Schlaf ein, du kleines Ungetier, der Mond ist zu, die Nacht ist hier …'],
  ['sag', 'bastian', 'Ein See. Kreisrund, braun, und er dampft. Er riecht nach Büro.'],
  ['kamera', 'hier'],
  ['sag', 'hier', '♪ … der Fisch macht seine Augen zu, nur einer nicht, und der bist duuu …'],
  ['sag', 'bastian', 'Und mittendrin sitzt etwas mit sehr viel Hals und singt sich in den Schlaf. Es klappt nicht.'],
  ['kamera', null]
] }];

export const dinge = {
  hier: {
    name: 'Ungeheuer', tat: 'Reden',
    nameWenn: [{ wenn: { hierBekannt: true }, name: 'Hier Ungeheuer' }],
    ansehen: [
      { wenn: { seeFrei: true }, tue: [['sag', 'bastian', 'Er schläft. Er schnarcht im Dreivierteltakt.']] },
      { wenn: { see: 'heilwasser' }, tue: [['sag', 'bastian', 'Ein Seeungeheuer mit Bademütze und Trillerpfeife. Ich habe schon Leute mit weniger Würde ein Amt führen sehen.']] },
      { wenn: { see: 'tee' }, tue: [['sag', 'bastian', 'Er hält eine Tasse und spreizt den kleinen Arm ab. Hellwach, aber mit Haltung.']] },
      { wenn: { see: 'tasse', kaff: true }, tue: [['sag', 'bastian', 'Er hat Schluckauf. Bei der Halslänge braucht der eine Weile bis oben.']] },
      { tue: [['sag', 'bastian', 'Augenringe wie Tassenränder. Der Arme hat seit Wochen kein Auge zugemacht. Und er hat große.']] }
    ],
    nutzen: [
      { wenn: { seeFrei: true }, reihum: [
        [['klang', 'schnarchen'], ['sag', 'hier', '… noch fünf Jahre …']],
        [['klang', 'schnarchen'], ['sag', 'hier', '… nein, Großmutter, ich habe mir den Hals schon gewaschen … den ganzen …']],
        [['sag', 'bastian', 'Den wecke ich nicht. Wer singt sonst wieder?']]
      ] },
      { tue: [['gespraech', 'hier']] }
    ],
    mit: {
      karte: [
        { wenn: { seeFrei: true }, tue: [['sag', 'bastian', 'Er schläft. Endlich jemand, der bei meinen Karten schlafen darf.']] },
        { wenn: { see: 'tasse' }, tue: [['sag', 'hier', 'Da steht es doch, schwarz auf weiß: Kaffeesee. Nehmen Sie sich das vor, nicht mich.']] },
        { tue: [['sag', 'hier', 'Oh, eine Karte! Oben links, das bin ich. „Hier Ungeheuer“. Mein Name, in Schreibschrift! Wer das gezeichnet hat, muss ein guter Mensch sein.'], ['sag', 'bastian', '(Ich sage es ihm später. Per Post.)']] }
      ],
      zwieback: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Danke, nein. Die Krümel! Ich liege doch hier drin.']] }],
      brot: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Eine graue Kugel. Nach drei Wochen ohne Schlaf sieht für mich alles so aus.']] }],
      knoedel: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Schwer im Magen macht müde, sagt man. Ich habe drei Mägen. Dafür bräuchte ich den ganzen Topf und einen freien Tag.']] }],
      kohle: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Nicht unter die Augen, bitte. Die Ringe sind echt.']] }],
      seil: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Oh, Griets neue Seile? Die alten waren etwas zäh. Ich hielt sie für Nudeln.']] }],
      kamille: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Blumen! Für mich? Das hat noch nie jemand … ich esse sie später.'], ['sag', 'bastian', 'Bitte nicht essen. Die gehören aufgegossen, und zwar im Ganzen.']] }],
      tuch: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Eine Augenbinde? Lieb gemeint. Ich habe es schon mit zwei Segeln versucht.']] }],
      teebeutel: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Nicht mir in die Hand. In den See! Ich trinke immer das ganze Bett.']] }],
      oeffnung: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Nehmen Sie es bloß weit weg. Zu Leuten, die gern geöffnet haben.']] }],
      nachtruhe: [{ wenn: { seeFrei: false }, tue: [['sag', 'hier', 'Mich müssen Sie nicht überzeugen! Hängen Sie es dahin, wo die Gäste es lesen!']] }]
    }
  },

  see: {
    name: 'Kaffeesee', tat: 'Probieren',
    nameWenn: [{ wenn: { see: 'heilwasser' }, name: 'Heilwasser' }, { wenn: { see: 'tee', seeFrei: true }, name: 'Kamillensee' }, { wenn: { see: 'tee' }, name: 'Schwarzteesee' }, { wenn: { see: 'tasse', seeFrei: true }, name: 'Teesee' }, { wenn: { see: 'tasse', kaff: true }, name: 'Eesee' }],
    ansehen: [
      { wenn: { see: 'heilwasser' }, tue: [['sag', 'bastian', 'Dasselbe Wasser wie vorher. Nur kostet es jetzt Kurtaxe.']] },
      { wenn: { see: 'tee', seeFrei: true }, tue: [['sag', 'bastian', 'Goldgelb, und der Beutel zieht noch. In vier Minuten wäre er perfekt. In vier Wochen ist er ein Moor.']] },
      { wenn: { see: 'tee' }, tue: [['sag', 'bastian', 'Schwarztee, bis zum Rand. Mit Zitrone. Die Zitrone hat einen eigenen Anlegeplatz verdient.']] },
      { wenn: { see: 'tasse', seeFrei: true }, tue: [['sag', 'bastian', 'Teesee, nach Großmutters Rezept. Ich stehe lieber nicht zu nah am Dampf, ich muss noch laufen können.']] },
      { wenn: { see: 'tasse', kaff: true }, tue: [['sag', 'bastian', 'Eesee. Ein See, dem vorn etwas fehlt. Er schwappt unsicher.']] },
      { tue: [['sag', 'bastian', 'Kreisrund, mit braunem Rand. Einen so sauberen Kreis bekommt man nur mit einem Zirkel hin. Oder mit einer Tasse.']] }
    ],
    nutzen: [
      { wenn: { see: 'heilwasser' }, tue: [['sag', 'bastian', 'Schmeckt immer noch nach Kaffee. Aber ich fühle mich schon viel teurer.']] },
      { wenn: { see: 'tee' }, tue: [['sag', 'bastian', 'Kräftig. Etwas Seetang im Abgang. Hier hat offenbar jemand mitgebadet.']] },
      { wenn: { see: 'tasse', seeFrei: true }, tue: [['sag', 'bastian', 'Hui. Ein Schluck, und die Insel hat zwei Horizonte. Ich hatte nur einen gezeichnet.']] },
      { reihum: [
        [['sag', 'bastian', 'Stark, schwarz, zu lange gestanden. Eindeutig meiner.']],
        [['sag', 'bastian', 'Noch ein Schluck, und ich singe mit.']]
      ] }
    ],
    mit: {
      karte: seekarte, brot: radieren, knoedel: radieren, kohle: schreiben,
      zwieback: [{ tue: [['klang', 'wasser'], ['nimm', 'zwieback'], ['gib', 'brot'], ['sag', 'bastian', 'Zwieback, in Kaffee getunkt. Dafür wurde er erfunden. Jetzt ist er weich genug für ernsthafte Arbeit.']] }],
      seil: [{ tue: [['sag', 'bastian', 'Die Tiefe messen? Eine Tasse tief. Umgerechnet: sehr.']] }],
      kamille: [
        { wenn: { see: 'tee', seeFrei: false }, tue: [['sag', 'bastian', 'Einzeln schwimmen die Blüten nur herum. Das ist kein Tee, das ist ein Gesteck. Ich brauche etwas, das sie zusammenhält und trotzdem Wasser durchlässt.']] },
        { tue: [['sag', 'bastian', 'Zu schade zum Hineinwerfen. Ich habe dafür Suppe gegessen.']] }
      ],
      tuch: [{ tue: [['sag', 'bastian', 'Aufwischen? Da müsste ich mehrmals gehen.']] }],
      teebeutel: [
        { wenn: { see: 'tee', seeFrei: false }, tue: [
          ['nimm', 'teebeutel'], ['kamera', 'see'], ['klang', 'wasser'], ['szene', 'kamille'], ['setze', 'seeFrei', true],
          ['sag', 'hier', 'Mmh. Das ist ja … Kamille. Wie früher … bei …'],
          ['kamera', 'hier'],
          ['sag', 'hier', 'Der Herr entschuldigen mich. Ich ziehe jetzt … vier Minuten …'],
          ['klang', 'schnarchen'],
          ['sag', 'bastian', 'Er schläft. Der kleine Arm ist immer noch abgespreizt.'],
          ['kamera', null]
        ] },
        { tue: [['sag', 'bastian', 'Der zieht schon genug, der See.']] }
      ],
      oeffnung: [{ tue: [['sag', 'bastian', 'Schilder versenken ist verboten. Stand auf einem Schild.']] }],
      nachtruhe: [{ tue: [['sag', 'bastian', 'Der See kann nicht lesen. Die darin schon.']] }]
    }
  },

  // ---- Nur nach „Heilwasser“ ----
  kurschild: {
    name: 'Schild „Durchgehend geöffnet“', tat: 'Abnehmen', sichtbarWenn: { see: 'heilwasser' },
    nameWenn: [{ wenn: { seeFrei: true }, name: 'Schild „Nachtruhe“' }, { wenn: { schildAb: true }, name: 'Leerer Schildpfosten' }],
    ansehen: [
      { wenn: { seeFrei: true }, tue: [['sag', 'bastian', '„Nachtruhe“. Das wirksamste Schlafmittel, das ich je an einen Nagel gehängt habe.']] },
      { wenn: { schildAb: true }, tue: [['sag', 'bastian', 'Ein Pfosten ohne Schild. Die Gäste sehen ihn an wie einen Vorgesetzten, der überlegt.']] },
      { tue: [['sag', 'bastian', '„Durchgehend geöffnet“. Darum baden sie durchgehend. Kurgäste tun genau das, was dasteht.']] }
    ],
    nutzen: [
      { wenn: { seeFrei: true }, tue: [['sag', 'bastian', 'Das bleibt hängen. Ich habe hier noch nie etwas so Friedliches angerichtet.']] },
      { wenn: { schildAb: false }, tue: [
        ['kamera', 'schild'], ['klang', 'nehmen'], ['szene', 'schildab'], ['gib', 'oeffnung'], ['setze', 'schildAb', true],
        ['sag', 'gast', 'Das Schild ist weg! Was machen wir denn jetzt?'],
        ['sag', 'bastian', 'Baden Sie doch einfach weiter.'],
        ['sag', 'gast', 'Haben wir das schriftlich?'],
        ['kamera', null]
      ] },
      { wenn: { 'hat:oeffnung': true }, tue: [['sag', 'gast', 'Hängen Sie irgendetwas hin! Wir wissen nicht, ob wir ausatmen dürfen!']] },
      { tue: [['sag', 'gast', 'Kommt da noch etwas? Wir warten. Glauben wir.']] }
    ],
    mit: {
      nachtruhe: [{ tue: [
        ['nimm', 'nachtruhe'], ['kamera', 'schild'], ['klang', 'stempel'], ['szene', 'nachtruhe'], ['setze', 'seeFrei', true],
        ['sag', 'gast', 'Nachtruhe! Endlich sagt uns das einmal jemand.'],
        ['sag', 'gast', 'Pssst!'],
        ['kamera', 'hier'],
        ['sag', 'hier', 'Heißt das … Feierabend?'],
        ['sag', 'bastian', 'So steht es auf dem Schild.'],
        ['sag', 'hier', 'Dann muss ich ja … dann bin ich geradezu verpflichtet …'],
        ['klang', 'schnarchen'],
        ['kamera', null]
      ] }],
      oeffnung: [{ tue: [['sag', 'bastian', 'Wieder hinhängen? Dann fängt alles von vorn an, nur nasser.']] }],
      karte: [{ tue: [['sag', 'gast', 'Eine Karte! Wo steht, was wir tun sollen? „Hier Ungeheuer“? Wir sind doch gar keine!']] }],
      kohle: [
        { wenn: { seeFrei: true }, tue: [['sag', 'bastian', 'Nicht anfassen. Es wirkt.']] },
        { wenn: { schildAb: true }, tue: [['sag', 'bastian', 'Ich habe „Ruhe“ auf den Pfosten geschrieben.'], ['sag', 'gast', 'Handschriftlich! Da könnte ja jeder kommen. Wir folgen nur gedruckten Schildern.']] },
        { tue: [['sag', 'gast', 'Finger weg! Handschriftliche Änderungen an Schildern gelten nicht. Das steht auf einem Schild.']] }
      ],
      tuch: [{ tue: [['sag', 'gast', 'Eine weiße Fahne? Wem ergeben wir uns?']] }]
    }
  },
  gaeste: {
    name: 'Kurgäste', tat: 'Ansprechen', sichtbarWenn: { see: 'heilwasser' },
    ansehen: [
      { wenn: { seeFrei: true }, tue: [['sag', 'bastian', 'Sie schlafen im Wasser. Im Bademantel. Vorschriftsmäßig.']] },
      { tue: [['sag', 'bastian', 'Drei Kurgäste im Bademantel, mit Gurken auf den Augen. Wie sie trotzdem jedes Schild lesen, ist ihr Geheimnis.']] }
    ],
    nutzen: [
      { wenn: { seeFrei: true }, tue: [['sag', 'gast', 'Pssst! Lesen Sie denn keine Schilder?']] },
      { wenn: { schildAb: true }, tue: [['sag', 'gast', 'Ohne Schild sind wir nur nasse Leute.']] },
      { reihum: [
        [['sag', 'gast', 'Herrlich, dieses Heilwasser! Ich spüre meine Knie nicht mehr.'], ['sag', 'bastian', 'Das ist Kaffee.'], ['sag', 'gast', 'Seit wann sind Sie Arzt?']],
        [['sag', 'gast', 'Herr Bademeister! Der da steht außerhalb des Beckens!'], ['sag', 'hier', 'Außerhalb ist erlaubt. Ich wäre es selbst gern.']],
        [['sag', 'bastian', 'Wollen Sie nicht einmal schlafen gehen?'], ['sag', 'gast', 'Wo steht das?']]
      ] }
    ],
    mit: {
      nachtruhe: [{ wenn: { seeFrei: false }, tue: [['sag', 'gast', 'Sie halten das ja nur in der Hand. Ein Schild gilt erst, wenn es hängt.']] }],
      oeffnung: [{ tue: [['sag', 'gast', 'Das gehört an den Pfosten! In Ihrer Hand ist es bloß eine Meinung.']] }],
      knoedel: [{ tue: [['sag', 'gast', 'Steht der auf dem Diätplan?']] }]
    }
  },

  uferweg: {
    name: 'Uferweg zu Griets Lager', tat: 'Weitergehen',
    ansehen: [
      { wenn: { seeFrei: true }, tue: [['sag', 'bastian', 'Frei. Er hat den Arm mit ins Bett genommen.']] },
      { tue: [['sag', 'bastian', 'Quer über dem Weg liegt ein Arm, so dick wie ein Mast. Er gehört dem Sänger. Er dirigiert damit.']] }
    ],
    nutzen: [
      { wenn: { seeFrei: true }, tue: [['ort', 'lager', 'ufer']] },
      { reihum: [
        [['gag', 'takt'], ['sag', 'bastian', 'Eins, zwei, und bei drei schlägt der Arm auf den Weg. Ich wollte bei zwei hinüber. Es war dann doch schon drei.']],
        [['gag', 'takt'], ['sag', 'hier', 'Vorsicht, hier kommt der Refrain!'], ['sag', 'bastian', 'Solange er wach ist, komme ich da nicht vorbei.']]
      ] }
    ],
    mit: {
      karte: [{ tue: [['sag', 'bastian', 'Auf der Karte ist der Weg frei. Den Arm habe ich nie gezeichnet, da bin ich mir sicher.']] }],
      seil: [{ tue: [['sag', 'bastian', 'Einen Arm fesseln, der stärker ist als mein Schiff? Mein Schiff hat gegen Sand verloren.']] }]
    }
  },
  dorfweg: {
    name: 'Weg ins Dorf', tat: 'Zurückgehen',
    ansehen: [{ tue: [['sag', 'bastian', 'Zurück ins Dorf Vorläufig. Hundert Schritte, bergab eher neunzig.']] }],
    nutzen: [{ tue: [['ort', 'dorf', 'see']] }]
  },

  tafel: {
    name: 'Ortsschild', tat: 'Abschrauben',
    ansehen: [
      { wenn: { see: 'tasse', kaff: true, seeFrei: false }, tue: [['sag', 'bastian', '„Eesee. Name folgt.“ Das Schild ist schneller als ich.']] },
      { tue: [['sag', 'bastian', 'Auf dem Schild steht immer das, was auf der Insel gerade gilt. Es muss einen sehr fleißigen Maler geben. Oder ich bin es.']] }
    ],
    nutzen: [{ tue: [['sag', 'bastian', 'Es ist nicht angeschraubt. Es ist überzeugt.']] }],
    mit: {
      karte: [{ tue: [['sag', 'bastian', 'Karte und Schild sind sich einig. Wer von beiden abschreibt, weiß ich. Es ist das Schild.']] }],
      brot: [{ tue: [['sag', 'bastian', 'Auf dem Schild radiere ich mir einen Wolf. Echt wird nur, was auf der Karte steht.']] }],
      knoedel: [{ tue: [['sag', 'bastian', 'Jetzt hat das Schild einen Fettfleck. Echt wird nur, was auf der Karte steht.']] }],
      kohle: [{ tue: [['sag', 'bastian', 'Ich schreibe „bitte leise“ darunter. Er singt trotzdem weiter. Echt wird nur, was auf der Karte steht.']] }]
    }
  },

  // ---- Reiner Spaß, hat mit keinem Rätsel zu tun ----
  loeffel: {
    name: 'Riesiger Löffel', tat: 'Umrühren',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Löffel, so lang wie ein Ruderboot, und er steckt verkehrt herum darin. Ich habe meinen Kaffee schwarz getrunken. Der Löffel ist nicht von mir.']] }],
    nutzen: [{ reihum: [
      [['gag', 'loeffel'], ['sag', 'hier', 'Bitte nicht umrühren! Mir wird schwindelig, und dann bin ich wach und seekrank.']],
      [['gag', 'loeffel'], ['sag', 'bastian', 'Auf dem Stiel ist etwas eingeritzt. Eine fremde Handschrift. „Ordentlicher zeichnen“, steht da.'], ['sag', 'bastian', 'Das gefällt mir nicht.']],
      [['sag', 'bastian', 'Ich fasse ihn nicht mehr an. Er hat eine Meinung.']]
    ] }]
  },
  frosch: {
    name: 'Frosch', tat: 'Beruhigen',
    ansehen: [{ tue: [['sag', 'bastian', 'Ein Frosch, der aus dem See trinkt. Er hat seit März nicht geblinzelt.']] }],
    nutzen: [{ reihum: [
      [['gag', 'frosch'], ['sag', 'bastian', 'Ganz ruhig. Einatmen. Ausatmen. Nicht alles davon gleichzeitig.']],
      [['gag', 'frosch'], ['sag', 'bastian', 'Er hat mir gerade drei Geschäftsideen erzählt. Zwei davon waren gut.']],
      [['gag', 'frosch'], ['sag', 'bastian', 'Er vibriert. Wenn man ihn auf einen Tisch setzt, sortiert er das Besteck.']]
    ] }]
  },
  zucker: {
    name: 'Würfelfelsen', tat: 'Ablecken',
    ansehen: [{ tue: [['sag', 'bastian', 'Drei weiße Felsen, vollkommen würfelförmig. Der Geologe in mir staunt. Der Kaffeetrinker nicht.']] }],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'Zucker. Ich habe an einem Felsen geleckt, und ich hatte recht.']],
      [['sag', 'bastian', 'Einmal ist Forschung. Zweimal ist Frühstück.']]
    ] }]
  },
  bank: {
    name: 'Aussichtsbank', tat: 'Hinsetzen',
    ansehen: [{ tue: [['sag', 'bastian', 'Eine Bank mit Blick auf einen Baumstamm. Auf dem Messingschild steht: „Schönste Aussicht der Insel. Vorläufig.“']] }],
    nutzen: [{ reihum: [
      [['sag', 'bastian', 'Der Baumstamm ist wirklich gut gelungen. Ich hatte an dem Tag einen neuen Bleistift.']],
      [['sag', 'bastian', 'Er hat sich nicht verändert. Das mag ich an ihm.']]
    ] }]
  }
};

export const gespraeche = {
  hier: {
    anfang: [
      { wenn: { hierBekannt: false }, zeilen: [
        ['bastian', 'Verzeihung. Sind Sie das Ungeheuer?'],
        ['hier', 'Hier.'],
        ['bastian', 'Ja, hier. Sind Sie es?'],
        ['hier', 'Hier Ungeheuer, sehr angenehm. Vorname Hier. Steht so auf der Karte. Meine Eltern hätten lieber Klaus gehabt.']
      ] },
      { wenn: { see: 'heilwasser', 'hat:nachtruhe': true }, zeilen: [['hier', 'Was haben Sie da? Ein Schild mit nur einem Wort? Hängen Sie es auf, bevor sie Wassergymnastik verlangen!']] },
      { wenn: { see: 'heilwasser', schildAb: true }, zeilen: [['hier', 'Jetzt schauen sie alle mich an. Ich weiß doch auch nicht, was wir dürfen!']] },
      { wenn: { see: 'heilwasser' }, zeilen: [['hier', 'Nicht vom Beckenrand springen! Entschuldigung. Das kommt jetzt von allein.']] },
      { wenn: { see: 'tee' }, zeilen: [['hier', 'Ah, der Herr Kartenzeichner. Nehmen Sie doch Platz. Ein Tässchen? Es ist noch See da.']] },
      { wenn: { see: 'tasse', kaff: true }, zeilen: [['hier', 'Ich wohne jetzt in einem – hick – Eesee. Machen Sie das bitte fertig. Oder sagen Sie mir wenigstens, wie man es ausspricht.']] },
      { wenn: { see: 'tasse' }, zeilen: [['hier', 'Sie haben es zugegeben. Seitdem bin ich nicht mehr böse. Nur noch wach.']] },
      { zeilen: [['hier', 'Ja? Ich habe Zeit. Es ist kurz vor dem Einschlafen, und zwar seit drei Wochen.']] }
    ],
    danach: [['setze', 'hierBekannt', true]],
    wahl: [
      { text: 'Warum singen Sie so laut?', einmal: true, zeilen: [
        ['hier', 'Das ist ein Schlaflied. Ich singe es für mich. Leider bin ich ein dankbares Publikum und verlange jedes Mal eine Zugabe.'],
        ['bastian', 'Im Dorf hört man Sie auch.'],
        ['hier', 'Und? Schlafen die schon?']
      ] },
      { text: 'Haben Sie es mit Schäfchenzählen versucht?', einmal: true, zeilen: [
        ['hier', 'In der ersten Woche habe ich die Schafe gezählt. Inzwischen zählen die Schafe mich.'],
        ['bastian', 'Und?'],
        ['hier', 'Eins. Danach schlafen sie sofort. Ich bin sehr neidisch.']
      ] },
      { text: 'Dürfte ich bitte vorbei? Ihr Arm liegt auf dem Weg.', wenn: { see: '' }, zeilen: [
        ['hier', 'Den brauche ich zum Dirigieren. Wenn ich schlafe, rolle ich ihn ein. Aber ich schlafe ja nicht.'],
        ['hier', 'Früher wohnte ich im Meer. Oben links, ruhige Lage. Vor drei Wochen wache ich auf und liege in heißem Kaffee.'],
        ['bastian', '(Vor drei Wochen. Da habe ich meine Tasse auf der Karte abgestellt. Randvoll.)'],
        ['hier', 'Sie haben Zeichnerfinger. Sie kennen sich mit Gegenden aus. Sagen Sie mir: Warum wohne ich in Kaffee?']
      ], weiter: 'seefrage' },
      { text: 'Warum schicken Sie die Gäste nicht nach Hause?', wenn: { see: 'heilwasser', seeFrei: false }, zeilen: [
        ['hier', 'Habe ich versucht. „Wo steht das?“, haben sie gefragt. Es stand nirgends. Seitdem baden sie.'],
        ['hier', 'Bei Hedda in der Taverne hängt so ein schönes Schild neben der Tür. Das hat sie meinetwegen aufgehängt. Ich habe es nur nie gelesen. Ich war so müde.']
      ] },
      { text: 'Macht Tee denn nicht müde?', wenn: { see: 'tee', seeFrei: false }, zeilen: [
        ['hier', 'Das kommt auf die Sorte an, mein Bester. Dies ist Schwarztee. Ich könnte jetzt Klavier spielen. Vierhändig. Allein.'],
        ['hier', 'Zum Schlafen nimmt man etwas mit Blüten. Klein, weiß, in der Mitte gelb. Das riecht nach Krankenbett und gutem Willen.']
      ] },
      { text: 'Erzählen Sie noch einmal von Ihrer Großmutter.', wenn: { see: 'tasse', seeFrei: false }, zeilen: [
        ['hier', 'Sie wohnte in einem Teesee. T, E, E, S, E, E. So stand es auf ihrer Karte, und so schmeckte es auch.'],
        ['hier', 'Auf Ihrer Karte steht Kaffeesee. Das ist hinten schon ganz richtig. Es ist nur vorn so aufgeregt.']
      ] },
      { text: 'Womit radiert man denn am See?', wenn: { see: 'tasse', kaff: false, 'hat:brot': false, 'hat:knoedel': false }, zeilen: [
        ['bastian', 'Im Kontor haben wir weiches Brot genommen. Zu einer Kugel geknetet.'],
        ['hier', 'Weiches Brot in Kugelform? Hier nennt man das Knödel. Hedda hat immer welche von gestern. Von heute hat sie nie welche.']
      ] },
      { text: 'Ich will nicht weiter stören.', schluss: true, zeilen: [['hier', 'Sie stören nicht. Sie sind der Höhepunkt der Nacht. Strophe vierhundertzwölf!']] }
    ]
  },

  seefrage: {
    kamera: 'hier',
    anfang: [{ zeilen: [] }],
    wahl: [
      { text: '„Das ist kein Kaffee. Das ist Heilwasser.“', schluss: true, zeilen: [
        ['hier', 'Heilwasser? Dann bin ich also gesund. Ich hatte es mir angenehmer vorgestellt.']
      ], tue: [
        ['setze', 'see', 'heilwasser'], ['merke', 'heilwasser'], ['kamera', 'see'], ['szene', 'kurbad'],
        ['sag', 'gast', 'Herr Bademeister! Ist das Wasser auch wirklich braun?'],
        ['kamera', 'hier'],
        ['sag', 'hier', 'Was für ein Bademeister?'],
        ['sag', 'bastian', 'Sie haben da eine Mütze auf.'],
        ['sag', 'hier', 'Oh nein.'],
        ['kamera', 'schild'],
        ['sag', 'gast', 'Hier steht: „Durchgehend geöffnet“. Also baden wir durchgehend!'],
        ['kamera', null]
      ] },
      { text: '„Das ist eigentlich Tee.“', schluss: true, zeilen: [
        ['hier', 'Tee! Das ändert natürlich alles.']
      ], tue: [
        ['setze', 'see', 'tee'], ['merke', 'tee'], ['kamera', 'see'], ['szene', 'tee'],
        ['kamera', 'hier'],
        ['sag', 'hier', 'Schwarztee. Kräftig. Jetzt bin ich wach und vornehm.'],
        ['sag', 'bastian', 'Sie spreizen da einen Arm ab.'],
        ['sag', 'hier', 'Den kleinen. Das macht man so. Für die Müdigkeit wäre allerdings eine andere Sorte besser.'],
        ['kamera', null]
      ] },
      { text: '„Da stand meine Tasse. Der See ist ein Kaffeefleck.“', schluss: true, zeilen: [
        ['hier', 'Sie haben Ihre Tasse auf mir abgestellt.'],
        ['bastian', 'Es war eine sehr volle Tasse.'],
        ['hier', 'Drei Wochen, und Sie sind der Erste, der sich entschuldigt.'],
        ['bastian', 'Ich habe mich noch gar nicht entschuldigt.'],
        ['hier', 'Ich war so frei.']
      ], tue: [
        ['setze', 'see', 'tasse'], ['merke', 'tasse'],
        ['sag', 'hier', 'Wissen Sie, meine Großmutter wohnte in einem Teesee. Zwei Schlucke, und man schlief bis Donnerstag.'],
        ['sag', 'bastian', 'Was war denn das für ein Tee?'],
        ['sag', 'hier', 'Wasser, Rum und das Wort Tee.'],
        ['sag', 'bastian', 'Den Fleck bekomme ich nicht aus dem Papier. Kaffee bleibt. Aber was daneben steht, ist nur Bleistift.'],
        ['kamera', null]
      ] }
    ]
  }
};

export const blaetter = {
  kaff: {
    frei: { see: 'tasse', kaff: false }, text: 'Aus KAFFEESEE soll TEESEE werden. Reibe weg, was stört.',
    gesperrt: [{ tue: [['sag', 'bastian', 'Hier wird nichts mehr radiert. Die übrigen Buchstaben sind unschuldig.']] }],
    geschafft: [
      ['kamera', 'hier'], ['szene', 'eesee'], ['setze', 'kaff', true],
      ['sag', 'hier', 'Was steht da jetzt? „Eesee“? Was ist denn ein – hick!'],
      ['klang', 'hick'],
      ['sag', 'bastian', 'Das ist nur vorläufig.'],
      ['sag', 'hier', 'Das sagen hier – hick – alle. Es wurde sogar ein Dorf danach benannt.'],
      ['kamera', null]
    ]
  },
  tee: {
    frei: { see: 'tasse', kaff: true, seeFrei: false }, text: 'Vor EESEE ist Platz für einen Buchstaben. Zeichne ihn mit der Kohle.',
    gesperrt: [
      { wenn: { seeFrei: true }, tue: [['sag', 'bastian', 'Teesee. Richtig geschrieben und richtig müde.']] },
      { tue: [['sag', 'bastian', 'Da ist noch kein Platz. Erst muss vorn etwas weg.']] }
    ],
    geschafft: [
      ['kamera', 'see'], ['szene', 'teesee'], ['setze', 'seeFrei', true],
      ['kamera', 'hier'],
      ['sag', 'hier', 'Oh. Das ist … Großmutters Sorte. Man riecht das Wort Tee kaum.'],
      ['sag', 'hier', 'Wecken Sie mich … Donners…'],
      ['klang', 'schnarchen'],
      ['sag', 'bastian', 'Vier Buchstaben weg, einer dazu. So wenig habe ich noch nie gearbeitet. Doch, einmal. Daher der Fleck.'],
      ['kamera', null]
    ]
  }
};

export const hilfe = [
  { wenn: { seeFrei: true }, stufen: ['Hier schläft, und sein Arm liegt nicht mehr im Weg. Geh den Uferweg weiter zu Griets Lager.'] },
  { wenn: { see: '' }, stufen: [
    'Der Weg wird erst frei, wenn der Sänger schläft.',
    'Rede mit ihm und bitte ihn, dich vorbeizulassen.',
    'Beantworte seine Frage nach dem Kaffee. Jede der drei Antworten führt weiter, aber jede anders.'
  ] },
  { wenn: { see: 'heilwasser', schildAb: false }, stufen: [
    'Hier kann erst schlafen, wenn die Kurgäste Ruhe geben. Achte darauf, woher sie wissen, was sie tun sollen.',
    'Kurgäste befolgen jedes Schild. Dieses hier sagt „Durchgehend geöffnet“.',
    'Nimm das Schild am Ufer ab. Im Dorf gibt es ein passenderes, und jemanden, der tauscht.'
  ] },
  { wenn: { see: 'heilwasser', 'hat:nachtruhe': true }, stufen: ['Ein Schild gilt erst, wenn es hängt.', 'Benutze das Schild „Nachtruhe“ mit dem leeren Schildpfosten.'] },
  { wenn: { see: 'heilwasser' }, stufen: [
    'Der Pfosten ist leer. Welches Schild würde alle ins Bett schicken?',
    'Neben Heddas Tavernentür hängt „Nachtruhe“. Hergeben will sie es nur gegen ein besseres.',
    'Geh ins Dorf und benutze das Schild „Durchgehend geöffnet“ mit Heddas Schild.'
  ] },
  { wenn: { see: 'tee', 'hat:teebeutel': true }, stufen: ['Der Teebeutel ist fertig. Fehlt nur noch heißes Wasser, möglichst viel.', 'Benutze den Riesenteebeutel mit dem See.'] },
  { wenn: { see: 'tee', 'hat:kamille': true, 'hat:tuch': true }, stufen: ['Einzelne Blüten schwimmen nur herum. Sie müssen zusammenbleiben.', 'Lege Kamille und Geschirrtuch zusammen: beide in der Tasche nacheinander antippen.'] },
  { wenn: { see: 'tee', 'hat:kamille': true }, stufen: [
    'Lose Blüten ergeben keinen Tee. Womit hält man sie zusammen?',
    'Etwas aus dünnem Stoff wäre gut. Wo trocknet im Dorf die Wäsche?',
    'Nimm das Geschirrtuch von der Wäscheleine im Hinterhof und lege es mit der Kamille zusammen.'
  ] },
  { wenn: { see: 'tee' }, stufen: [
    'Schwarztee hält wach. Eine andere Sorte macht müde.',
    'Kleine weiße Blüten, in der Mitte gelb: Hedda hat sie im Blumenkasten. Sie gibt sie aber nur Leuten, denen schlecht ist.',
    'Bestell bei Hedda einen Teller Suppe. Danach bekommst du die Kamille.'
  ] },
  { wenn: { see: 'tasse', kaff: true, 'hat:kohle': true }, stufen: ['Auf der Karte steht jetzt EESEE. Großmutter wohnte in einem Teesee.', 'Benutze die Seekarte mit dem See und zeichne ein großes T vor EESEE.'] },
  { wenn: { see: 'tasse', kaff: true }, stufen: ['Vorn fehlt ein Buchstabe. Zum Zeichnen brauchst du Kohle.', 'Hol dir ein Stück Kohle aus Heddas Herd im Dorf.'] },
  { wenn: { see: 'tasse', 'hat:brot': true }, stufen: ['Der Fleck bleibt, aber die Beschriftung ist nur Bleistift.', 'Benutze die Seekarte mit dem See.', 'Reibe die Buchstaben K, A, F und F weg.'] },
  { wenn: { see: 'tasse', 'hat:knoedel': true }, stufen: ['Der Fleck bleibt, aber die Beschriftung ist nur Bleistift.', 'Benutze die Seekarte mit dem See.', 'Reibe die Buchstaben K, A, F und F weg.'] },
  { wenn: { see: 'tasse', 'hat:zwieback': true }, stufen: ['Die Beschriftung auf der Karte ist nur Bleistift. Weiches Brot radiert so etwas.', 'Zwieback ist auch Brot, nur nicht weich. Hier gibt es reichlich Flüssigkeit.', 'Benutze den Schiffszwieback mit dem See.'] },
  { stufen: [
    'Die Beschriftung auf der Karte ist nur Bleistift. Bleistift lässt sich mit weichem Brot radieren.',
    'Eine Kugel aus weichem Brot? Frag im Dorf die Wirtin, was sie zur Suppe serviert.',
    'Frag Hedda nach Brot. Sie hat Knödel von gestern.'
  ] }
];

export const verlaeufe = {
  heilwasser: { titel: 'Heilwasser', satz: 'Bastian behauptete, der Kaffeesee sei ein Heilbad. Seitdem hat die Insel Kurgäste, und sie halten sich an jedes Schild.' },
  tee: { titel: 'Tee', satz: 'Bastian behauptete, es sei Tee. Der See wurde vornehm und erst mit Kamille müde.' },
  tasse: { titel: 'Untersetzer', satz: 'Bastian gab zu, dass da seine Tasse stand. Aus dem Kaffeesee wurde ein Teesee, nach Großmutters Rezept.' }
};

export const anfangszustand = { see: '', seeFrei: false, hierBekannt: false, schildAb: false, uebel: false, kaff: false };

// Abkürzung zum Ausprobieren: gleich am Kaffeesee beginnen, so als wären Strand und Dorf geschafft
export const probe = { wo: 'see', besucht: ['strand', 'dorf'], dinge: ['karte', 'seil'], merker: { route: 'weg', antwort: 'klecks', felsWeg: true, wegFrei: true, ennoBekannt: true, zwiebackGenommen: true, tuer: 'vergessen', tuerOffen: true, heddaBekannt: true } };
