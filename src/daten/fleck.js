// Ort „Weißer Fleck“: eine Lichtung, die auf Bastians Karte leer geblieben ist. Was dort steht, erfindet die KI in jeder Partie neu.
// Hier stehen nur Daten: die Bausteine, aus denen sie wählen darf, ihre Regeln und fertige Umwege als Ersatz.
// src/umweg.js prüft jeden Bauplan, spielt ihn einmal komplett durch und macht daraus Dinge, Gespräche und Hilfe wie an jedem anderen Ort.
//
// Neue Befehle: ['live', wer, text] spricht einen Satz, der erst im Spiel entstanden ist. ['erfinde'] füllt den weißen Fleck.

export const anreise = { umweg: 'Drei Kurven später hört die Karte einfach auf …' };

export const figuren = { wesen: { name: 'Jemand', farbe: '#b9e6a0' } };
export const gegenstaende = {};
export const kombinationen = {};
export const gespraeche = {
  // Am Strand, sobald der Pfad durchgezogen ist und die KI antworten kann
  pfadwahl: {
    kamera: 'pfad',
    anfang: [{ zeilen: [] }],
    wahl: [
      { text: 'Dem Pfad ins Dorf folgen.', stumm: true, schluss: true, zeilen: [], tue: [['setze', 'route', 'umweg'], ['ort', 'dorf']] },
      { text: 'Abbiegen und den weißen Fleck ausfüllen …', frei: 'fleck' },
      { text: 'Noch hierbleiben.', stumm: true, schluss: true, zeilen: [] }
    ]
  }
};
export const blaetter = {};
export const dinge = {};
export const hilfe = [{ stufen: ['Hier ist noch nichts. Das ändert sich gleich.'] }];
export const verlaeufe = {};
export const start = [{ tue: [
  ['kamera', 'ankunft'],
  ['live', 'bastian', 'Hier habe ich nichts gezeichnet. Und genau das steht hier auch.'],
  ['erfinde'],
  ['kamera', null]
] }];

// Merker: s1 bis s6 sind die Schritte des Rätsels
export const anfangszustand = { fleckOffen: false, wesenBekannt: false, s1: false, s2: false, s3: false, s4: false, s5: false, s6: false };

// Texte rund um das Erfinden
export const umweg = {
  kopf: 'Was ist auf dem weißen Fleck?', platzhalter: 'Ein Bahnhof für Möwen, ein Museum für Löcher …', knopf: 'Einzeichnen', knopfLeer: 'Überrasch mich', zurueck: 'Zurück', laenge: 120, leer: true,
  hinweis: 'Die KI erfindet daraus live einen Ort mit eigenem Rätsel. Das dauert ein bis zwei Minuten und zählt zu deinem Claude-Kontingent.',
  stimmen: true, // Live-Stimmen im Umweg, etwa 5 Cent je Umweg, freigegeben von Heiko am 27.12.2026 (dienst/stimme.js)
  hinweisStimme: 'Die Stimmen kosten etwa fünf Cent.',
  warten: ['Bastian spitzt die Kohle …', 'Das Papier überlegt noch …', 'Irgendwo wird ein Rätsel zusammengeschraubt …', 'Es ist eine Schraube übrig. Das macht nichts …', 'Ein Prüfer läuft den Weg schon einmal ab …', 'Der Prüfer hat sich verlaufen. Das ist ein gutes Zeichen …', 'Ein Witz wird gestrichen. Er war besser als dieser hier …', 'Jemand streicht den Wald noch einmal grün nach …', 'Das Hindernis übt, im Weg zu stehen …', 'Bastian tut, als hätte er das alles so geplant …', 'Die Hinweise verstecken sich. Einer kichert …', 'Gleich. Und das ist kein Zeitmaß …'],
  entsteht: 'Da entsteht gerade:', nochmal: 'Das Rätsel ging nicht auf. Es wird umgebaut …', feiner: 'Das Rätsel war zu leicht. Es wird verfeinert …',
  abbrechen: 'Lieber etwas Fertiges', frist: 240,
  ersatzHinweis: 'Die KI hat diesmal nichts Brauchbares geliefert. Dafür gibt es einen fertigen Umweg.',
  probe: { pfadGesehen: true, pfadFrei: true, felsWeg: false } // Abkürzung vom Titelbild
};

// Wie viel höher oder tiefer die Live-Stimme klingt
export const lagen = { moewe: 1.24, huhn: 1.3, krabbe: 1.36, vogelscheuche: 0.96, stein: 0.82, beamter: 1.04 };

// ---------- Bausteine, die es als 3D-Teile gibt. Der Text erklärt der KI, was man sieht ----------
export const bausteine = {
  wesen: {
    moewe: 'große Möwe auf einem Pfahl', huhn: 'Huhn, etwa kniehoch', krabbe: 'große rote Krabbe auf einer Kiste', vogelscheuche: 'Vogelscheuche mit Strohhut und Jacke', stein: 'aufrechter grauer Stein mit Hut', beamter: 'strenger Mann in Uniform hinter einem Pult'
  },
  hindernis: {
    fels: 'dicker schwarzer Fels, rollt beiseite', schranke: 'rot-weiße Schranke, geht hoch', tor: 'zweiflügeliges Holztor, schwingt auf', gestruepp: 'dichtes Dornengestrüpp, zieht sich zurück', haufen: 'hoher Haufen aus Kisten und Möbeln, fällt zusammen'
  },
  dinge: {
    kiste: 'Holzkiste mit Deckel', tonne: 'Regentonne voll Wasser', glocke: 'Glocke an einem Balken', feuerstelle: 'brennende Feuerstelle', briefkasten: 'gelber Briefkasten auf einem Pfosten', brunnen: 'gemauerter Ziehbrunnen mit Dach', tisch: 'gedeckter Tisch mit Tischdecke', kessel: 'dampfender Kessel auf Dreibein', sockel: 'leerer Denkmalsockel', standuhr: 'hohe Standuhr', badewanne: 'frei stehende Badewanne voll Schaum', schrank: 'Kleiderschrank'
  },
  bilder: {
    schluessel: 'Schlüssel', flasche: 'Flasche', brief: 'Zettel oder Brief', feder: 'Feder', muschel: 'Muschel', hut: 'Hut', loeffel: 'Löffel', kerze: 'Kerze', kerzean: 'brennende Kerze', fisch: 'Fisch', blume: 'Blume', stempel: 'Stempel', eimer: 'Eimer', buch: 'Buch', seil: 'Seil', knochen: 'Knochen', ei: 'Ei', muenze: 'Münze', lupe: 'Lupe', socke: 'Socke', kuchen: 'Kuchen', zahnrad: 'Zahnrad'
  }
};

// ---------- Fertige Umwege: Ersatz, wenn die KI ausfällt. Die ersten zwei bekommt sie außerdem als Muster ----------
export const vorrat = [
  {
    kern: {
      regel: 'Aus diesem Museum darf niemand hinaus. Nur Leihgaben verlassen das Haus.', irrtum: 'Der Spieler sucht einen Ausgang oder eine Eintrittskarte. Beides gibt es, beides hilft nur hinein.',
      dreh: 'Bastian wird selbst zum Ausstellungsstück und lässt sich verleihen.', spuren: 'Etikett aus Schildchen und Stempel; der Titel des fehlenden Werks steht auf dem leeren Sockel.', verworfen: 'Wärter bestechen, Schlüssel stehlen'
    },
    name: 'Museum ohne Ausgang',
    satz: 'Bastian hing dort kurz in der Sammlung und wurde dann verliehen.',
    ankunft: ['Bastian: Ein Museum. Mitten im Wald, ohne Wände. Man sieht, wo gespart wurde.'],
    wesen: {
      koerper: 'krabbe', name: 'Kustos Zwick', blick: 'Eine Krabbe mit Haltung. Sie bewacht alles gleichzeitig, weil sie nach beiden Seiten laufen kann.',
      gruss: ['Wesen: Willkommen im Museum! Der Eintritt ist frei.', 'Bastian: Wie schön. Und der Austritt?', 'Wesen: Den hat noch nie jemand verlangt. Hinaus dürfen nur Leihgaben.'],
      wieder: ['Ah, der Besucher. Sie waren vorhin schon ein Höhepunkt.', 'Sie wieder. Ich überlege, Sie in den Rundgang aufzunehmen.', 'Bitte nicht so nah an mich heran. Ich bin zwar kein Original, aber empfindlich.'],
      fragen: [
        { frage: 'Ich möchte nur kurz hindurch.', antwort: 'Das sagte der letzte Besucher auch. Er ist jetzt der Kleiderschrank.' },
        { frage: 'Was genau ist eine Leihgabe?', antwort: 'Sie steht auf einem Sockel, trägt ein gestempeltes Schildchen und beschwert sich nicht. Zwei von drei Punkten schaffen Sie nie.' },
        { frage: 'Warum ist der Sockel leer?', antwort: 'Unser Hauptwerk ist verschollen. Das Dorf wartet seit elf Jahren darauf. Ich habe geschrieben, es sei unterwegs.' },
        { nach: 4, frage: 'Und, wie sehe ich aus?', antwort: 'Lebensecht. Fast zu lebensecht. Die Nase ist übertrieben.' }
      ],
      karte: 'Eine Karte, auf der ich drauf bin? Dann hängt das Museum jetzt im Museum. Mir wird schwindelig.', ablehnung: 'Bitte nichts berühren. Auch nicht das, was Sie selbst mitgebracht haben.', abschied: 'Bitte in Laufrichtung staunen.'
    },
    hindernis: { baustein: 'tor', name: 'Leihverkehr', tat: 'Aufdrücken', blick: 'Ein großes Tor. Darauf steht: „Nur für Kunst.“', versuch: ['Es rührt sich nicht. Ich bin ihm offenbar zu gegenständlich.', 'Ich habe mich dagegengelehnt und bedeutend geschaut. Nichts.'] },
    dinge: [
      { id: 'sockel', baustein: 'sockel', name: 'Leerer Sockel', tat: 'Hinaufsteigen', blick: 'Auf der Plakette steht: „Mann, der sich verlaufen hat. Unbekannter Meister.“ Der Mann fehlt. Das passt immerhin zum Titel.', versuch: ['Ich stehe oben. Ohne Schildchen bin ich nur jemand, der auf einem Sockel steht.', 'Wieder nichts. Ein Kunstwerk braucht ein Schildchen, sonst ist es ein Vorfall.'] },
      { id: 'depot', baustein: 'schrank', name: 'Depot', tat: 'Öffnen', blick: 'Ein Kleiderschrank voller Schildchen für Werke, die noch keiner gemacht hat.', versuch: ['Nur noch das Schild „Bitte nicht lesen“. Zu spät.', 'Ich mache wieder zu. Drinnen hat etwas geseufzt.'] },
      { id: 'kasse', baustein: 'kiste', name: 'Museumskasse', tat: 'Durchsuchen', blick: 'Eine Kiste mit Schlitz. Auf dem Zettel steht: „Spenden bitte passend.“ Zu wem, steht da nicht.', versuch: ['Ein Knopf und ein Schuldschein vom Museum an sich selbst.', 'Der Schuldschein ist inzwischen verjährt.'] }
    ],
    sachen: [
      { id: 'schild', bild: 'brief', name: 'Blankes Schildchen', text: 'Leer. Es könnte alles werden. Beneidenswert.' },
      { id: 'stempel', bild: 'stempel', name: 'Leihstempel', text: 'Er stempelt „Leihgabe“. Und dann klein darunter: „Zurück egal wann“.' },
      { id: 'etikett', bild: 'brief', name: 'Leihgaben-Etikett', text: 'Gestempelt und amtlich. Jetzt fehlt nur noch jemand, dem alles egal ist.' }
    ],
    schritte: [
      { art: 'tun', wo: 'depot', gibt: 'schild', sagt: ['Bastian: Ein Schildchen ohne Kunst. Sonst ist es hier umgekehrt.'], tipp: 'Kunst erkennt man am Schildchen. Irgendwo müssen die Schildchen ja aufgehoben werden.' },
      { art: 'tun', wo: 'kasse', gibt: 'stempel', sagt: ['Bastian: Ein Stempel mit der Aufschrift „Leihgabe“. Er lag unter dem Geld. Also unter nichts.'], tipp: 'Verliehen wird nur gegen Stempel. Und gestempelt wird, wo kassiert wird.' },
      { art: 'verbinden', was: 'stempel', mit: 'schild', gibt: 'etikett', sagt: ['Bastian: Zack. Was immer ich jetzt damit beklebe, gehört mir nicht.'], tipp: 'Schildchen und Stempel stecken schon in derselben Tasche. Sie müssen sich nur noch kennenlernen.' },
      { art: 'benutzen', was: 'etikett', wo: 'sockel', sagt: ['Bastian: Ich hänge das Schildchen vor den Sockel und stelle mich dahinter. Nicht blinzeln.', 'Wesen: Moment. Der Sockel ist ja voll!'], tipp: 'Hinaus dürfen nur Leihgaben. Ein Sockel ist frei, und ein Kunstwerk fehlt. Sieh einmal an dir herunter.' },
      { art: 'antworten', nach: 4, anlass: 'Guten Tag, ich bin Kunst.', frage: ['Wesen: Das behaupten viele. Wie lautet denn Ihr Titel?'], richtig: 'Mann, der sich verlaufen hat.', falsch: [{ antwort: 'Dame mit Hut.', sagt: ['Wesen: Die hängt links. Und sie hat den schöneren Hut.'] }, { antwort: 'Ohne Titel.', sagt: ['Wesen: Ohne Titel sind hier nur die Praktikanten.'] }, { antwort: 'Kartenzeichner bei Nacht.', sagt: ['Wesen: Zu unwahrscheinlich. Wer zeichnet denn nachts Karten?'] }], hinweis: 'sockel', oeffnet: true, sagt: ['Wesen: Das Hauptwerk! Elf Jahre überfällig! Raus mit Ihnen, das Dorf wartet!', 'Bastian: Ich wurde noch nie so freundlich hinausgeworfen.'], tipp: 'Das verschollene Werk hat einen Namen. Er steht dort, wo es fehlt.' }
    ],
    extra: [
      { was: 'schild', wo: 'sockel', sagt: ['Bastian: Ein leeres Schildchen an einem leeren Sockel. Zwei Besucher hätten jetzt geklatscht.'] },
      { was: 'schild', wo: 'wesen', sagt: ['Wesen: Ich trage kein Schildchen. Ich bin das Personal. Leider.'] },
      { was: 'stempel', wo: 'wesen', sagt: ['Wesen: Nicht auf den Panzer! Beim letzten Mal war ich drei Wochen in einer Wanderausstellung.'] },
      { was: 'stempel', wo: 'hindernis', sagt: ['Bastian: Jetzt ist das Tor verliehen. Es steht nur noch da, weil es keiner abholt.'] },
      { was: 'stempel', wo: 'depot', sagt: ['Bastian: Ich habe den Schrank gestempelt. Er wirkt erleichtert.'] },
      { was: 'etikett', wo: 'hindernis', sagt: ['Bastian: Das Tor wäre jetzt Kunst. Kunst steht aber erst recht im Weg.'] },
      { was: 'etikett', wo: 'wesen', sagt: ['Wesen: Mich verleiht niemand. Ich habe es versucht. Ich kam am selben Abend zurück.'] }
    ],
    daneben: ['Bitte nicht berühren. Das gilt jetzt offenbar auch für meine Ideen.', 'Das wäre moderne Kunst. Dafür fehlt mir die Ausbildung.', 'Ich trete drei Schritte zurück und betrachte den Einfall. Nein. Auch aus der Ferne nicht.'],
    schluss: 'Bastian: Im Dorf erwarten sie also ein Kunstwerk. Ich werde sie nicht als Erster enttäuschen.'
  },
  {
    kern: {
      regel: 'Erst Kerze, dann Rede, dann Geschenke.', irrtum: 'Der Spieler packt einfach aus. Bastian bringt es nicht übers Herz.', dreh: 'Was einen Stein liebenswert macht, ist genau das, was er sowieso nicht kann: weglaufen.',
      spuren: 'Kerze vom Tisch und Feuer; die Grußkarte am Geschenkeberg.', verworfen: 'Stein wegrollen, Sprengstoff'
    },
    name: 'Geburtstag eines Steins',
    satz: 'Bastian hielt dort eine Rede auf jemanden, der nie weggelaufen war.',
    ankunft: ['Bastian: Ein gedeckter Tisch und ein Berg Geschenke. Eine Feier. Ich hoffe, sie ist nicht für mich.'],
    wesen: {
      koerper: 'stein', name: 'Herr Basalt', blick: 'Ein Stein mit Hut. Er sieht keinen Tag älter aus als neununddreißig Millionen.',
      gruss: ['Wesen: Psst. Ich habe Geburtstag. Vierzig Millionen, rund.', 'Bastian: Herzlichen Glückwunsch. Wer ist denn alles gekommen?', 'Wesen: Sie. Die anderen sind Sand.'],
      wieder: ['Sie sind ja noch da. Das ist schon länger, als die meisten Eiszeiten geblieben sind.', 'Setzen Sie sich. Ich stehe auch schon seit dem Tertiär.', 'Schon wieder Sie. Für mich war das jetzt pausenlos.'],
      fragen: [
        { frage: 'Kann man den Geschenkeberg wegräumen?', antwort: 'Erst die Kerze, dann die Rede, dann die Geschenke. Ich habe Prinzipien. Sonst habe ich ja nichts.' },
        { frage: 'Was für eine Kerze denn?', antwort: 'Eine, die brennt. Eine kalte Kerze auspusten kann jeder Kiesel.' },
        { frage: 'Wer hat denn Geschenke geschickt?', antwort: 'Der Berg. Wir sehen uns selten. Aber er schreibt immer so nette Karten dazu.' },
        { nach: 3, frage: 'Was haben Sie sich gewünscht?', antwort: 'Das darf ich nicht sagen. Sonst erfüllt es sich nicht. Es ist Moos.' }
      ],
      karte: 'Das bin ich? So klein? Vor dreißig Millionen Jahren war ich noch ein Kontinent.', ablehnung: 'Nett gemeint. Aber mir geht es wie den meisten Steinen. Ich habe schon alles und kann nichts halten.', abschied: 'Ich warte. Darin habe ich Übung.'
    },
    hindernis: { baustein: 'haufen', name: 'Geschenkeberg', tat: 'Auspacken', blick: 'Obenauf steckt eine Karte: „Lieber Basalt, danke, dass du nie weggelaufen bist. Dein Berg.“', versuch: ['Finger weg, sagt mein Anstand. Und Herr Basalt schaut her. Vermutlich.', 'Ich habe ein Paket geschüttelt. Es hat zurückgeschüttelt.'] },
    dinge: [
      { id: 'tafel', baustein: 'tisch', name: 'Geburtstagstafel', tat: 'Zugreifen', blick: 'Der Kuchen ist aus Kalk. Gedeckt ist für dreihundert, gekommen ist einer, und der wollte nur vorbei.', versuch: ['Noch ein Stück Kalkkuchen? Mein Zahnarzt lebt davon.', 'Ich habe die Serviette gegessen. Sie war der bessere Kuchen.'] },
      { id: 'feuer', baustein: 'feuerstelle', name: 'Grillplatz', tat: 'Aufwärmen', blick: 'Es brennt schön gleichmäßig. Auf dem Rost liegt ein Kiesel, medium.', versuch: ['Warm. Ich könnte hier stehen bleiben, bis ich auch ein Fossil bin.', 'Der Kiesel ist jetzt durch. Ich sage lieber nichts.'] }
    ],
    sachen: [
      { id: 'kalt', bild: 'kerze', name: 'Geburtstagskerze', text: 'Eine einzige. Für vierzig Millionen hätte der Kuchen nicht gereicht.' },
      { id: 'heiss', bild: 'kerzean', name: 'Brennende Kerze', text: 'Sie brennt. Ich atme vorsichtshalber nur noch durch die Nase.' }
    ],
    schritte: [
      { art: 'tun', wo: 'tafel', gibt: 'kalt', sagt: ['Bastian: Neben dem Kuchen liegt die Kerze. Der Kuchen hat mir dabei einen Fingernagel abgenommen.'], tipp: 'Auf einer Geburtstagstafel fehlt selten eine Kerze. Höchstens ein Gast.' },
      { art: 'benutzen', was: 'kalt', wo: 'feuer', gibt: 'heiss', sagt: ['Bastian: Sie brennt. Jetzt bloß nicht niesen.'], tipp: 'Auspusten kann man nur, was brennt.' },
      { art: 'benutzen', was: 'heiss', wo: 'wesen', sagt: ['Wesen: Pffffff.', 'Bastian: Sie haben gar keinen Mund.', 'Wesen: Und trotzdem ist sie aus. Das nenne ich Reife.'], tipp: 'Herr Basalt wartet auf etwas zum Auspusten.' },
      { art: 'antworten', anlass: 'Ich möchte eine Rede halten.', frage: ['Wesen: Endlich! Aber bitte etwas Persönliches. Was schätzt man an mir am meisten?'], richtig: 'Dass Sie nie weglaufen.', falsch: [{ antwort: 'Ihre Spontaneität.', sagt: ['Wesen: Ich habe mich zuletzt vor zwei Millionen Jahren bewegt. Und da wurde ich geschoben.'] }, { antwort: 'Ihren Tanzstil.', sagt: ['Wesen: Das war ein Erdbeben. Ich war nur anwesend.'] }, { antwort: 'Ihre weiche Seite.', sagt: ['Wesen: Die ist unten. Dort wohnt ein Käfer. Er spricht nicht gut von mir.'] }], hinweis: 'hindernis', sagt: ['Wesen: Das hat der Berg auch geschrieben. Entschuldigung. Ich habe da etwas im Auge. Es ist Sand.'], tipp: 'Zu einer guten Rede gehört etwas Persönliches. Der Berg kennt ihn am längsten.' },
      { art: 'tun', wo: 'hindernis', nach: [3, 4], oeffnet: true, zuFrueh: 'Bastian: Erst Kerze und Rede, dann die Geschenke. Da ist er hart.', sagt: ['Bastian: Jetzt darf ausgepackt werden. Oh. Es sind dreihundert Mal Socken.', 'Wesen: Ich habe keine Füße. Aber es ist der Gedanke, der wärmt.'], tipp: 'Die Kerze ist aus, die Rede ist gehalten. Mehr Anstand kann keiner verlangen.' }
    ],
    extra: [
      { was: 'kalt', wo: 'wesen', sagt: ['Wesen: Die ist ja kalt. Kalt bin ich selbst.'] },
      { was: 'kalt', wo: 'tafel', sagt: ['Bastian: Der Kuchen lässt niemanden mehr hinein. Er ist ausgehärtet.'] },
      { was: 'kalt', wo: 'hindernis', sagt: ['Bastian: Ich lege die Kerze dazu. Der Berg findet, das sei zu wenig, und gibt sie zurück.'] },
      { was: 'heiss', wo: 'hindernis', sagt: ['Bastian: Geschenke anzünden? So schlimm können sie gar nicht sein.'] },
      { was: 'heiss', wo: 'tafel', sagt: ['Bastian: Der Kuchen ist jetzt gebrannter Kalk. Ein anderes Rezept, derselbe Geschmack.'] },
      { was: 'heiss', wo: 'feuer', sagt: ['Bastian: Feuer zu Feuer. Die beiden kennen sich schon.'] }
    ],
    daneben: ['Auf einer Feier macht man so etwas nicht. Jedenfalls nicht vor dem Kuchen.', 'Nein. Ich will hier nicht als der Gast in Erinnerung bleiben, der das getan hat.', 'Dafür ist es zu früh. Etwa zwei Eiszeiten.'],
    schluss: 'Bastian: Alles Gute noch. Zum Fünfzigmillionsten bringe ich Moos mit.'
  },
  {
    name: 'Amt für Mittagspause',
    satz: 'Bastian war dort eine Minute lang Beamter und hat nichts verboten.',
    ankunft: ['Bastian: Eine Schranke, eine Standuhr und eine Badewanne. Das kann nur eine Behörde sein.'],
    wesen: {
      koerper: 'vogelscheuche', name: 'Oberamtsrat Halm', blick: 'Jacke, Hut, Stroh. Für den gehobenen Dienst reicht das offenbar.',
      gruss: ['Wesen: Halt. Die Schranke bleibt unten, solange hier gearbeitet wird.', 'Bastian: Wer arbeitet denn hier?', 'Wesen: Niemand. Aber das den ganzen Tag.'],
      wieder: ['Sie schon wieder. Ich war gerade mitten im Nichtstun.', 'Nehmen Sie eine Nummer. Es gibt nur die Sieben, und die habe ich.', 'Ich habe Sie vermerkt. Unter „Sonstiges Wetter“.'],
      fragen: [
        { frage: 'Wann geht die Schranke auf?', antwort: 'Sobald ich Pause habe und meine Vertretung nichts dagegen hat. Pause ist mittags um zwölf.' },
        { frage: 'Es ist doch mitten in der Nacht.', antwort: 'Für mich zählt nur die Standuhr. Sie zeigt fünf vor zwölf. Seit neun Jahren. Es sind die längsten fünf Minuten im Haus.' },
        { frage: 'Kann man die Uhr nicht aufziehen?', antwort: 'Der Schlüssel ist mir beim Baden aus der Hand geglitten. Seitdem bade ich trocken.' },
        { nach: 3, frage: 'Guten Appetit. Und die Schranke?', antwort: 'Dafür ist jetzt meine Vertretung zuständig. Wenn eine käme. Erkennen würde ich sie am Dienstspruch.' }
      ],
      karte: 'Ich bin hier eingezeichnet? Ohne Antrag? Dann habe ich neun Jahre lang schwarz gearbeitet.', ablehnung: 'Dafür bin ich nicht zuständig. Für das andere auch nicht.', abschied: 'Ich bleibe hier stehen. Das kann ich.'
    },
    hindernis: { baustein: 'schranke', name: 'Dienstschranke', tat: 'Anheben', blick: 'Rot, weiß, unten. Sie macht ihre Arbeit besser als alle anderen hier.', versuch: ['Sie rührt sich nicht. Sie hat Kündigungsschutz.', 'Ich wollte einfach außen herum gehen. Da steht: „Außen herum nur mit Schranke.“'] },
    dinge: [
      { id: 'wanne', baustein: 'badewanne', name: 'Dienstbadewanne', tat: 'Hineingreifen', blick: 'Randvoll mit Schaum. Ganz unten blinkt etwas, tiefer als mein Arm lang ist.', versuch: ['Mein Arm ist zu kurz, und das Wasser ist aus einem anderen Jahrzehnt.', 'Jetzt hat mich da unten etwas zurückgegriffen. Es war mein anderer Arm.'] },
      { id: 'uhr', baustein: 'standuhr', name: 'Standuhr', tat: 'Anstoßen', blick: 'Unten ist ein Schlüsselloch zum Aufziehen. Auf dem Pendel ist eingraviert: „Morgen ist auch noch ein Amt.“', versuch: ['Sie macht einmal „Ti“. Auf das „ck“ warte ich vergeblich.', 'Da war das „ck“. Es klang beleidigt.'] },
      { id: 'post', baustein: 'briefkasten', name: 'Posteingang', tat: 'Öffnen', blick: 'Auf dem Schild steht: „Eilige Post bitte im nächsten Jahr einwerfen.“', versuch: ['Leer. Nur der Geruch von Suppe ist noch da.', 'Immer noch leer. Ich fühle mich schon fast angestellt.'] }
    ],
    sachen: [
      { id: 'kelle', bild: 'loeffel', name: 'Suppenkelle', text: 'Eine Kelle mit sehr langem Stiel. Per Post verschickt, ohne Suppe.' },
      { id: 'schluessel', bild: 'schluessel', name: 'Uhrenschlüssel', text: 'Klein, nass und amtlich.' }
    ],
    schritte: [
      { art: 'tun', wo: 'post', gibt: 'kelle', sagt: ['Bastian: Eine Suppenkelle. Absender: „Kantine, geschlossen“.'], tipp: 'Im Posteingang liegt etwas, das niemand abgeholt hat.' },
      { art: 'benutzen', was: 'kelle', wo: 'wanne', gibt: 'schluessel', sagt: ['Bastian: Langer Stiel, tiefer Griff. Ein Schlüssel! Und eine Ente. Die Ente lasse ich drin, sie ist im Dienst.'], tipp: 'Auf dem Grund der Wanne blinkt etwas. Dein Arm ist zu kurz, aber ein langer Stiel wäre es nicht.' },
      { art: 'benutzen', was: 'schluessel', wo: 'uhr', sagt: ['Bastian: Einmal aufziehen, bitte. Es tickt! Und jetzt schlägt es zwölf.', 'Wesen: Mittag! Neun Jahre habe ich gespart. Ich nehme sie alle auf einmal.'], tipp: 'Der Oberamtsrat macht erst Pause, wenn die Uhr es sagt.' },
      { art: 'antworten', nach: 3, anlass: 'Ich bin Ihre Vertretung.', frage: ['Wesen: So sehen Sie auch aus. Wie lautet der Dienstspruch?'], richtig: 'Morgen ist auch noch ein Amt.', falsch: [{ antwort: 'Der Bürger ist König.', sagt: ['Wesen: Hinaus! Sie sind ja vom Beschwerdemanagement!'] }, { antwort: 'Ordnung muss sein.', sagt: ['Wesen: Sie muss gar nichts. Sie ist Beamtin.'] }, { antwort: 'Was du heute kannst besorgen.', sagt: ['Wesen: Pst! Wenn das jemand hört, fängt am Ende noch einer an.'] }], hinweis: 'uhr', oeffnet: true, sagt: ['Wesen: Herr Kollege! Dann übernehmen Sie das Verbieten.', 'Bastian: Ich verbiete hiermit nichts. So schnell war ich noch nie mit der Arbeit fertig.'], tipp: 'Ein Dienstspruch gehört dorthin, wo ihn alle sehen, die auf Feierabend warten.' }
    ],
    extra: [
      { was: 'kelle', wo: 'wesen', sagt: ['Wesen: Suppe? Während der Dienstzeit? Ich bin aus Stroh, nicht aus Zucker.'] },
      { was: 'kelle', wo: 'uhr', sagt: ['Bastian: Ich habe ihr eine gelangt. Es ist immer noch fünf vor zwölf.'] },
      { was: 'kelle', wo: 'hindernis', sagt: ['Bastian: Ich hebele. Die Kelle biegt sich, die Schranke nicht. Eine Behörde gibt nicht nach.'] },
      { was: 'kelle', wo: 'post', sagt: ['Bastian: Annahme verweigert. Dabei wollte ich sie nur zurücksenden.'] },
      { was: 'schluessel', wo: 'hindernis', sagt: ['Bastian: Kein Schloss. Eine Schranke, die man nicht einmal knacken kann.'] },
      { was: 'schluessel', wo: 'wesen', sagt: ['Wesen: Mich muss niemand aufziehen. Das erledigen die Kollegen.'] }
    ],
    daneben: ['Dafür fehlt mir ein Antrag. Und dafür der Antrag auf einen Antrag.', 'Das ist hier vermutlich nicht vorgesehen. Hier ist gar nichts vorgesehen.', 'Nein. Aber ich könnte es in dreifacher Ausfertigung nicht tun.'],
    schluss: 'Bastian: Ich gehe, bevor mir noch jemand eine Pension anbietet.'
  },
  {
    name: 'Bahnhof ohne Gleise',
    satz: 'Bastian löste dort eine Fahrkarte und ging dann zu Fuß.',
    ankunft: ['Bastian: Ein Bahnsteig im Wald. Keine Gleise, kein Zug, aber schon Verspätung.'],
    wesen: {
      koerper: 'huhn', name: 'Frau Vorsteherin', blick: 'Ein Huhn mit sehr aufrechter Haltung. Es sieht aus, als hätte es schon viele Züge nicht gesehen.',
      gruss: ['Wesen: Vorsicht an der Bahnsteigkante! Es gibt zwar keine, aber die Vorsicht gilt trotzdem.', 'Bastian: Ich möchte nur durch das Tor.', 'Wesen: Nur mit gestempelter Fahrkarte. Wir sind ja nicht irgendein Wald.'],
      wieder: ['Der nächste Zug fällt aus. Der übernächste ist ihm nachgefallen.', 'Bitte nicht drängeln. Auch allein nicht.', 'Wir bitten um Ihr Verständnis. Wenn Sie keins haben, haben wir Formulare.'],
      fragen: [
        { frage: 'Wo bekomme ich eine Fahrkarte?', antwort: 'An Schalter zwei. Schalter eins ist nur zur Beruhigung da.' },
        { frage: 'Und wo wird gestempelt?', antwort: 'Der Stempel ging verloren und wurde abgegeben. Er ist allerdings knochentrocken. Früher nahmen wir Tinte. Heute nehmen wir, was dunkel genug ist.' },
        { frage: 'Fährt hier jemals ein Zug?', antwort: 'Einmal kam fast einer. Es war dann doch der Wind. Er war pünktlich.' },
        { nach: 2, frage: 'Der Stempel macht ja gar nichts.', antwort: 'Er macht „tock“. Mehr hat die Bahn nie versprochen.' }
      ],
      karte: 'Ein Bahnhof, und keine einzige Linie eingezeichnet? Das ist der ehrlichste Streckenplan, den ich je gesehen habe.', ablehnung: 'Das ist Sperrgepäck. Alles, was ich nicht tragen will, ist Sperrgepäck.', abschied: 'Gute Reise. Oder guten Stillstand.'
    },
    hindernis: { baustein: 'tor', name: 'Bahnsteigsperre', tat: 'Aufdrücken', blick: 'Ein Tor im Wald. Links und rechts davon steht zum Beweis noch mehr Wald.', versuch: ['Verriegelt. Das Tor hat meine Fahrkarte nicht gesehen und ist persönlich enttäuscht.', 'Ich habe „Zug fährt ab“ gerufen. Das Tor hat gelacht.'] },
    dinge: [
      { id: 'schrank', baustein: 'schrank', name: 'Schalter zwei', tat: 'Öffnen', blick: 'Ein Kleiderschrank mit Öffnungszeiten. Er hat jeden zweiten Dienstag, den es nicht gibt.', versuch: ['Nur noch Mäntel. In einem steckt jemand. Nein, das ist nur ein sehr dicker Mantel.', 'Der dicke Mantel hat „Besetzt“ gesagt.'] },
      { id: 'fund', baustein: 'kiste', name: 'Fundsachen', tat: 'Durchwühlen', blick: 'Eine Kiste voller Dinge, die niemand verloren haben will.', versuch: ['Drei linke Handschuhe und ein Gebiss. Das Gebiss lächelt. Ich gehe weiter.', 'Das Gebiss lächelt immer noch. Jetzt breiter.'] },
      { id: 'topf', baustein: 'kessel', name: 'Bordküche', tat: 'Probieren', blick: 'Brombeersuppe. So dunkel, dass der Löffel darin seit Jahren vermisst wird.', versuch: ['Schmeckt nach Brombeere und Eisenbahn. Meine Zunge ist jetzt lila.', 'Die Zunge ist immer noch lila. Das geht wohl nicht mehr raus.'] }
    ],
    sachen: [
      { id: 'blanko', bild: 'brief', name: 'Blanko-Fahrkarte', text: 'Einfache Fahrt von „hier“ nach „da“. Ohne Stempel nur ein Zettel mit Ehrgeiz.' },
      { id: 'trocken', bild: 'stempel', name: 'Trockener Stempel', text: 'Er macht „tock“, hinterlässt aber keinen Eindruck.' },
      { id: 'nass', bild: 'stempel', name: 'Brombeerstempel', text: 'Tropft lila. Sehr amtlich, leicht fruchtig.' },
      { id: 'karte', bild: 'brief', name: 'Gültige Fahrkarte', text: 'Gestempelt, gültig und im Notfall essbar.' }
    ],
    schritte: [
      { art: 'tun', wo: 'schrank', gibt: 'blanko', sagt: ['Bastian: Zwischen den Mänteln steckt ein Stapel Fahrkarten. Ich nehme eine. Der Mantel hat nichts gesehen.'], tipp: 'Fahrkarten gibt es am Schalter. Auch wenn der Schalter Kleiderbügel hat.' },
      { art: 'tun', wo: 'fund', gibt: 'trocken', sagt: ['Bastian: Ein Stempel. Trocken wie die Ansagen hier.'], tipp: 'Was auf einem Bahnhof verloren geht, landet immer am selben Ort.' },
      { art: 'benutzen', was: 'trocken', wo: 'topf', gibt: 'nass', sagt: ['Bastian: Einmal in die Brombeersuppe getunkt. Das ist Tinte mit Stückchen.'], tipp: 'Der Stempel braucht Farbe. Meine Zunge hätte da eine Empfehlung.' },
      { art: 'verbinden', was: 'nass', mit: 'blanko', gibt: 'karte', sagt: ['Bastian: Tock. Gültig bis zum Verzehr.'], tipp: 'In der Tasche liegt jetzt alles, was eine Fahrkarte zum Glück braucht.' },
      { art: 'benutzen', was: 'karte', wo: 'wesen', oeffnet: true, sagt: ['Wesen: Gestempelt, lila, leicht klebrig. Alles in Ordnung. Türen öffnen selbsttätig!', 'Bastian: Und der Zug?', 'Wesen: Der Zug sind Sie. Bitte pünktlich abfahren.'], tipp: 'Die Vorsteherin will eine gestempelte Fahrkarte sehen. Und am liebsten einen Zug.' }
    ],
    extra: [
      { was: 'blanko', wo: 'wesen', sagt: ['Wesen: Ohne Stempel ist das ein Zettel. Mit Zetteln baue ich Nester.'] },
      { was: 'blanko', wo: 'topf', sagt: ['Bastian: Die Fahrkarte ist jetzt durchgeweicht. Ich nehme eine trockene Ecke davon und tue, als wäre nichts.'] },
      { was: 'trocken', wo: 'wesen', sagt: ['Wesen: Aua. Ich bin doch keine Fahrkarte.'] },
      { was: 'trocken', wo: 'blanko', sagt: ['Bastian: Tock. Kein Abdruck, aber die Fahrkarte weiß jetzt, wie es sich anfühlen würde.'] },
      { was: 'nass', wo: 'wesen', sagt: ['Wesen: Jetzt bin ich entwertet. Das ist mir im Dienst noch nie passiert.'] },
      { was: 'nass', wo: 'hindernis', sagt: ['Bastian: Jetzt ist das Tor abgestempelt. Es ist gültig, aber zu.'] },
      { was: 'karte', wo: 'hindernis', sagt: ['Bastian: Das Tor kann nicht lesen. Es zeigt mit dem Riegel auf das Huhn.'] }
    ],
    daneben: ['Das steht nicht im Fahrplan. Der Fahrplan steht allerdings auch nirgends.', 'Nein. Aber mit zehn Minuten Verspätung versuche ich es gern noch einmal.', 'Bitte zurücktreten. Vor allem von dieser Idee.'],
    schluss: 'Bastian: Ich fahre jetzt ab. Zu Fuß, aber pünktlich.'
  }
];

// ---------- Auftrag an die KI ----------
export const rolle = `Du erfindest einen Ort mit einem kleinen, überraschenden Rätsel für ein deutsches Point-and-Click-Adventure mit trockenem, albernem Humor. Der Spieler soll mindestens dreimal laut lachen und am Ende denken: Natürlich, darauf hätte ich kommen können.

DIE LAGE
Der Kartenzeichner Bastian Kringel ist nachts auf der Insel Ungefähr gestrandet, die er selbst frei erfunden hat. Was auf seiner Karte steht, wird wahr. An einer Stelle im Wald hat er nichts gezeichnet: ein weißer Fleck, eine kleine Lichtung. Jetzt trägt er dort etwas ein, und es entsteht wirklich. Am anderen Ende der Lichtung geht es weiter ins Dorf, aber ein Hindernis versperrt den Weg. Ein Wesen lebt dort und hat dazu eine Meinung.

BASTIAN
Trocken, höflich, leicht überfordert. Er kommentiert das Absurde, als wäre es normal, und ahnt, dass er schuld ist. Er siezt alle.

DAS WESEN
Hat eine einzige fixe Idee und zieht sie mit völligem Ernst durch. Es hält sich selbst nie für komisch. Es hat eine kleine wunde Stelle, die man gern hat: Es wartet, hofft oder schämt sich für etwas. Es siezt Bastian.

SO ENTSTEHT DAS RÄTSEL
Fülle zuerst das Feld "kern" aus. Alles andere folgt daraus.
1. Erfinde eine absurde Regel, die hier streng gilt. Beispiel: Aus dem Museum dürfen nur Leihgaben hinaus.
2. Das Hindernis ist die wörtliche Folge dieser Regel.
3. Der naheliegende Versuch scheitert komisch und zeigt dabei, wie die Regel wirklich funktioniert.
4. Die Lösung bricht die Regel nicht. Sie nimmt sie beim Wort und wendet sie gegen sich selbst. Das ist der Dreh. Beispiel: Bastian wird selbst zur Leihgabe.
5. Zwei Spuren führen dorthin. Man kann sie in beliebiger Reihenfolge verfolgen, und am Ende laufen sie zusammen.
Jeder Schritt hat einen Grund, den man vorher sehen oder erfragen kann. Der wichtigste Hinweis steckt in einem Witz, den man beim ersten Lesen nur für einen Witz hält. Nichts darf Zufall oder bloßes Ausprobieren sein. Niemand stirbt oder leidet.
Schwach ist: Das Wesen will eine Blume, die Blume liegt in der Kiste, Bastian bringt sie. Das ist ein Botengang.
Schwach ist auch: Das Wesen erklärt, was man womit machen muss.

HUMOR
Kurze, gesprochene Sätze. Das Komische entsteht, weil alle das Absurde ernst nehmen und zu Ende denken.
Baue Pointen so: Der erste Satz ist völlig normal, der letzte kippt ihn. Das wichtigste Wort steht ganz am Ende. Danach kommt nichts mehr, vor allem keine Erklärung.
Nimm genaue Einzelheiten statt allgemeinem Unsinn. „Er ist sehr alt“ ist kein Witz. „Er sieht keinen Tag älter aus als neununddreißig Millionen“ ist einer.
Gute Quellen: falsche Bescheidenheit, übertriebene Zuständigkeit, ein Einwand gegen das Falsche, eine höfliche Antwort auf etwas Unmögliches, ein Gegenstand mit Gefühlen, eine Zahl, die zu genau ist.
Ein Scherz kehrt zurück: Etwas aus der Begrüßung kommt später noch zweimal vor, jedes Mal etwas schlimmer, zuletzt in "schluss" oder im letzten Schritt.
Der zweite Eintrag in "versuch" setzt auf den ersten noch einen drauf. Auch falsche Antworten und falsche Versuche sind kleine Belohnungen und keine Absagen.
Verwirf je Witz den ersten Einfall, der dir kommt. Vermeide Wörter wie verrückt, komisch, seltsam, magisch, skurril. Keine Wortspiele um jeden Preis, keine Aufzählungen von Quatsch, keine zwei Pointen mit demselben Bau hintereinander.

REGELN FÜR DEN TON
Eigene Einfälle. Keine Namen, Figuren, Orte oder Sprüche aus bestehenden Spielen, Filmen, Büchern oder Marken, keine echten Personen. Nichts Anstößiges, Grausames oder Politisches. Verlangt der Wunsch so etwas, mach etwas Harmloses daraus, das nur entfernt daran erinnert. Keine Emojis, keine Gedankenstriche, keine Regieanweisungen.`;
