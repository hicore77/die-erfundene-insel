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
  hinweis: 'Die KI erfindet daraus live einen Ort mit eigenem Rätsel. Das dauert etwa eine halbe Minute und zählt zu deinem Claude-Kontingent.',
  stimmen: true, // Live-Stimmen im Umweg, etwa 5 Cent je Umweg, freigegeben von Heiko am 27.12.2026 (dienst/stimme.js)
  hinweisStimme: 'Die Stimmen kosten etwa fünf Cent.',
  warten: ['Bastian spitzt die Kohle …', 'Das Papier überlegt noch …', 'Irgendwo wird ein Rätsel zusammengeschraubt …', 'Ein Prüfer läuft den Weg schon einmal ab …'],
  entsteht: 'Da entsteht gerade:', nochmal: 'Das Rätsel ging nicht auf. Es wird umgebaut …',
  abbrechen: 'Lieber etwas Fertiges', frist: 150,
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

// ---------- Fertige Umwege: Ersatz, wenn die KI ausfällt, und zugleich Muster für die Form ----------
export const vorrat = [
  {
    name: 'Amt für Mittagspause',
    satz: 'Dort endete der Dienst erst, als Bastian die Uhr aufzog.',
    ankunft: ['Bastian: Eine Schranke, eine Standuhr und eine Badewanne. Das kann nur eine Behörde sein.'],
    wesen: {
      koerper: 'vogelscheuche', name: 'Oberamtsrat Halm', blick: 'Jacke, Hut, Stroh. Für den gehobenen Dienst reicht das offenbar.',
      gruss: ['Wesen: Halt. Die Schranke bleibt unten, solange hier gearbeitet wird.', 'Bastian: Wer arbeitet denn hier?', 'Wesen: Niemand. Aber das den ganzen Tag.'], wieder: 'Sie schon wieder. Ich war gerade mitten im Nichtstun.',
      fragen: [
        { frage: 'Wann geht die Schranke auf?', antwort: 'Mittags um zwölf. Da habe ich Pause, und dann ist niemand mehr zuständig fürs Verbieten.' },
        { frage: 'Es ist doch mitten in der Nacht.', antwort: 'Für mich zählt nur die Standuhr. Sie zeigt fünf vor zwölf. Seit neun Jahren. Man müsste sie einmal aufziehen.' },
        { frage: 'Wo ist denn der Schlüssel für die Uhr?', antwort: 'Der ist mir beim Baden aus der Hand geglitten. Seitdem bade ich trocken.' }
      ], abschied: 'Ich bleibe hier stehen. Das kann ich.'
    },
    hindernis: { baustein: 'schranke', name: 'Dienstschranke', tat: 'Anheben', blick: 'Rot, weiß, unten. Sie macht ihre Arbeit besser als alle anderen hier.', versuch: 'Sie rührt sich nicht. Sie hat Kündigungsschutz.' },
    dinge: [
      { id: 'wanne', baustein: 'badewanne', name: 'Dienstbadewanne', tat: 'Hineingreifen', blick: 'Randvoll mit Schaum. Ganz unten blinkt etwas, tiefer als mein Arm lang ist.', versuch: 'Mein Arm ist zu kurz, und das Wasser ist aus einem anderen Jahrzehnt. Ich bräuchte etwas mit Stiel.' },
      { id: 'uhr', baustein: 'standuhr', name: 'Standuhr', tat: 'Anstoßen', blick: 'Fünf vor zwölf. Unten ist ein Schlüsselloch zum Aufziehen.', versuch: 'Sie macht einmal „Ti“. Auf das „ck“ warte ich vergeblich.' },
      { id: 'post', baustein: 'briefkasten', name: 'Posteingang', tat: 'Öffnen', blick: 'Auf dem Schild steht: „Eilige Post bitte im nächsten Jahr einwerfen.“', versuch: 'Leer. Nur der Geruch von Suppe ist noch da.' }
    ],
    sachen: [
      { id: 'kelle', bild: 'loeffel', name: 'Suppenkelle', text: 'Eine Kelle mit sehr langem Stiel. Per Post verschickt, ohne Suppe.' },
      { id: 'schluessel', bild: 'schluessel', name: 'Uhrenschlüssel', text: 'Klein, nass und amtlich.' }
    ],
    schritte: [
      { art: 'tun', wo: 'post', gibt: 'kelle', sagt: ['Bastian: Eine Suppenkelle. Absender: „Kantine, geschlossen“.'], tipp: 'Im Posteingang liegt etwas, das niemand abgeholt hat.' },
      { art: 'benutzen', was: 'kelle', wo: 'wanne', gibt: 'schluessel', sagt: ['Bastian: Langer Stiel, tiefer Griff. Ein Schlüssel! Und eine Ente. Die Ente lasse ich drin.'], tipp: 'Auf dem Grund der Wanne blinkt etwas. Dein Arm ist zu kurz, aber ein langer Stiel wäre es nicht.' },
      { art: 'benutzen', was: 'schluessel', wo: 'uhr', oeffnet: true, sagt: ['Bastian: Einmal aufziehen, bitte. Es tickt! Und jetzt schlägt es zwölf.', 'Wesen: Mittag! Ab sofort ist mir alles egal. Guten Appetit.'], tipp: 'Der Oberamtsrat macht erst Pause, wenn die Uhr es sagt.' }
    ],
    extra: [
      { was: 'kelle', wo: 'wesen', sagt: ['Wesen: Suppe? Während der Dienstzeit? Ich bin aus Stroh, nicht aus Zucker.'] },
      { was: 'kelle', wo: 'uhr', sagt: ['Bastian: Ich habe ihr eine gelangt. Es ist immer noch fünf vor zwölf.'] },
      { was: 'schluessel', wo: 'hindernis', sagt: ['Bastian: Kein Schloss. Eine Schranke, die man nicht einmal knacken kann.'] }
    ],
    daneben: ['Dafür fehlt mir ein Antrag. Und dafür der Antrag auf einen Antrag.', 'Das ist hier vermutlich nicht vorgesehen. Hier ist gar nichts vorgesehen.', 'Nein. Aber ich könnte es in dreifacher Ausfertigung nicht tun.'],
    schluss: 'Bastian: Ich gehe, bevor jemand aus der Pause zurückkommt.'
  },
  {
    name: 'Bahnhof ohne Gleise',
    satz: 'Bastian löste dort eine Fahrkarte und ging dann zu Fuß.',
    ankunft: ['Bastian: Ein Bahnsteig im Wald. Keine Gleise, kein Zug, aber schon Verspätung.'],
    wesen: {
      koerper: 'huhn', name: 'Frau Vorsteherin', blick: 'Ein Huhn mit sehr aufrechter Haltung. Es sieht aus, als hätte es schon viele Züge nicht gesehen.',
      gruss: ['Wesen: Vorsicht an der Bahnsteigkante! Es gibt zwar keine, aber die Vorsicht gilt trotzdem.', 'Bastian: Ich möchte nur durch das Tor.', 'Wesen: Nur mit gestempelter Fahrkarte.'], wieder: 'Der nächste Zug fällt aus. Der übernächste hat nie eingefallen.',
      fragen: [
        { frage: 'Wo bekomme ich eine Fahrkarte?', antwort: 'Die blanken liegen im Schrank bei den Mänteln. Gültig werden sie erst mit Stempel.' },
        { frage: 'Und wo ist der Stempel?', antwort: 'In der Kiste mit den Fundsachen. Er ist allerdings knochentrocken. Früher nahmen wir Tinte, heute nehmen wir, was gerade dunkel ist.' },
        { frage: 'Fährt hier jemals ein Zug?', antwort: 'Einmal kam fast einer. Es war dann doch der Wind.' }
      ], abschied: 'Gute Reise. Oder guten Stillstand.'
    },
    hindernis: { baustein: 'tor', name: 'Bahnsteigsperre', tat: 'Aufdrücken', blick: 'Ein Tor im Wald. Links und rechts davon steht zum Beweis noch mehr Wald.', versuch: 'Verriegelt. Das Tor hat meine Fahrkarte nicht gesehen und ist persönlich enttäuscht.' },
    dinge: [
      { id: 'schrank', baustein: 'schrank', name: 'Garderobe erster Klasse', tat: 'Öffnen', blick: 'Ein Kleiderschrank. Auf dem Schild steht: „Schalter 2“. Schalter 1 ist vermutlich eine Kommode.', versuch: 'Nur noch Mäntel. In einem steckt jemand. Nein, das ist nur ein sehr dicker Mantel.' },
      { id: 'fund', baustein: 'kiste', name: 'Fundsachen', tat: 'Durchwühlen', blick: 'Eine Kiste voller Dinge, die niemand verloren haben will.', versuch: 'Drei linke Handschuhe und ein Gebiss. Das Gebiss lächelt. Ich gehe weiter.' },
      { id: 'topf', baustein: 'kessel', name: 'Bordküche', tat: 'Probieren', blick: 'Brombeersuppe. So dunkel, dass der Löffel darin nicht mehr zu sehen ist.', versuch: 'Schmeckt nach Brombeere und Eisenbahn. Meine Zunge ist jetzt lila.' }
    ],
    sachen: [
      { id: 'blanko', bild: 'brief', name: 'Blanko-Fahrkarte', text: 'Einfache Fahrt von „hier“ nach „da“. Ohne Stempel nur ein Zettel mit Ehrgeiz.' },
      { id: 'trocken', bild: 'stempel', name: 'Trockener Stempel', text: 'Er macht „tock“, hinterlässt aber keinen Eindruck.' },
      { id: 'nass', bild: 'stempel', name: 'Brombeerstempel', text: 'Tropft lila. Sehr amtlich, leicht fruchtig.' },
      { id: 'karte', bild: 'brief', name: 'Gültige Fahrkarte', text: 'Gestempelt, gültig und im Notfall essbar.' }
    ],
    schritte: [
      { art: 'tun', wo: 'schrank', gibt: 'blanko', sagt: ['Bastian: Zwischen den Mänteln steckt ein Stapel Fahrkarten. Ich nehme eine. Der Mantel hat nichts gesehen.'], tipp: 'Fahrkarten gibt es dort, wo sonst Mäntel hängen.' },
      { art: 'tun', wo: 'fund', gibt: 'trocken', sagt: ['Bastian: Ein Stempel. Trocken wie die Ansagen hier.'], tipp: 'In den Fundsachen liegt etwas Amtliches.' },
      { art: 'benutzen', was: 'trocken', wo: 'topf', gibt: 'nass', sagt: ['Bastian: Einmal in die Brombeersuppe getunkt. Das ist Tinte mit Stückchen.'], tipp: 'Der Stempel braucht Farbe. In der Bordküche kocht etwas sehr Dunkles.' },
      { art: 'verbinden', was: 'nass', mit: 'blanko', gibt: 'karte', sagt: ['Bastian: Tock. Gültig bis zum Verzehr.'], tipp: 'Stempel und Fahrkarte haben sich in der Tasche schon gefunden, fast.' },
      { art: 'benutzen', was: 'karte', wo: 'wesen', oeffnet: true, sagt: ['Bastian: Einmal hindurch, bitte.', 'Wesen: Gestempelt, lila, leicht klebrig. Alles in Ordnung. Türen öffnen selbsttätig!'], tipp: 'Die Vorsteherin will eine gestempelte Fahrkarte sehen.' }
    ],
    extra: [
      { was: 'blanko', wo: 'wesen', sagt: ['Wesen: Ohne Stempel ist das ein Zettel. Mit Zetteln baue ich Nester.'] },
      { was: 'trocken', wo: 'wesen', sagt: ['Wesen: Aua. Ich bin doch keine Fahrkarte.'] },
      { was: 'nass', wo: 'hindernis', sagt: ['Bastian: Jetzt ist das Tor abgestempelt. Es ist gültig, aber zu.'] }
    ],
    daneben: ['Das steht nicht im Fahrplan. Der Fahrplan steht allerdings auch nirgends.', 'Nein. Aber mit zehn Minuten Verspätung versuche ich es gern noch einmal.', 'Bitte zurücktreten. Vor allem von dieser Idee.'],
    schluss: 'Bastian: Ich fahre jetzt ab. Zu Fuß, aber pünktlich.'
  },
  {
    name: 'Geburtstag eines Steins',
    satz: 'Bastian brachte dort einem Stein die Kerze zum Vierzigmillionsten.',
    ankunft: ['Bastian: Ein gedeckter Tisch und ein Berg Geschenke. Eine Feier. Ich hoffe, sie ist nicht für mich.'],
    wesen: {
      koerper: 'stein', name: 'Herr Basalt', blick: 'Ein Stein mit Hut. Er sieht keinen Tag älter aus als neununddreißig Millionen.',
      gruss: ['Wesen: Psst. Ich habe Geburtstag. Vierzig Millionen, rund.', 'Bastian: Herzlichen Glückwunsch. Wer ist denn alles gekommen?', 'Wesen: Sie. Die anderen sind Sand.'], wieder: 'Sie sind ja noch da. Das ist schon länger, als die meisten Eiszeiten geblieben sind.',
      fragen: [
        { frage: 'Kann man den Geschenkeberg wegräumen?', antwort: 'Erst wird die Kerze ausgepustet, dann wird ausgepackt. Ich habe Prinzipien. Sonst habe ich ja nichts.' },
        { frage: 'Welche Kerze denn?', antwort: 'Die liegt noch beim Kuchen. Sie muss natürlich brennen. Eine kalte Kerze auspusten kann jeder Kiesel.' },
        { frage: 'Was wünscht man sich als Stein?', antwort: 'Ein bisschen Moos. Aber nicht zu schnell.' }
      ], abschied: 'Ich warte. Darin habe ich Übung.'
    },
    hindernis: { baustein: 'haufen', name: 'Geschenkeberg', tat: 'Auspacken', blick: 'Kisten, Kästen, Möbel mit Schleife. Dahinter geht der Weg weiter.', versuch: 'Finger weg, sagt mein Anstand. Erst die Kerze, dann die Geschenke.' },
    dinge: [
      { id: 'tafel', baustein: 'tisch', name: 'Geburtstagstafel', tat: 'Zugreifen', blick: 'Der Kuchen ist aus Kalk. Gedeckt ist für dreihundert, gekommen ist keiner.', versuch: 'Noch ein Stück Kalkkuchen? Mein Zahnarzt lebt davon.' },
      { id: 'feuer', baustein: 'feuerstelle', name: 'Grillplatz', tat: 'Aufwärmen', blick: 'Es brennt schön gleichmäßig. Auf dem Rost liegt ein Kiesel, medium.', versuch: 'Warm. Ich könnte hier stehen bleiben, bis ich auch ein Fossil bin.' }
    ],
    sachen: [
      { id: 'kalt', bild: 'kerze', name: 'Geburtstagskerze', text: 'Eine einzige. Für vierzig Millionen hätte der Kuchen nicht gereicht.' },
      { id: 'heiss', bild: 'kerzean', name: 'Brennende Kerze', text: 'Sie brennt. Ich atme vorsichtshalber nur noch durch die Nase.' }
    ],
    schritte: [
      { art: 'tun', wo: 'tafel', gibt: 'kalt', sagt: ['Bastian: Hier, neben dem Kuchen: die Kerze. Der Kuchen hat mir dabei einen Fingernagel abgenommen.'], tipp: 'Auf einer Geburtstagstafel liegt meistens auch eine Kerze.' },
      { art: 'benutzen', was: 'kalt', wo: 'feuer', gibt: 'heiss', sagt: ['Bastian: Sie brennt. Jetzt bloß nicht niesen.'], tipp: 'Die Kerze muss brennen, bevor man sie auspusten kann.' },
      { art: 'benutzen', was: 'heiss', wo: 'wesen', sagt: ['Wesen: Pffffff.', 'Bastian: Sie haben gar keinen Mund.', 'Wesen: Und trotzdem ist sie aus. Das nenne ich Reife.'], tipp: 'Herr Basalt wartet auf seine brennende Kerze.' },
      { art: 'tun', wo: 'hindernis', nach: 3, oeffnet: true, zuFrueh: 'Bastian: Erst die Kerze, dann die Geschenke. Da ist er hart.', sagt: ['Bastian: Jetzt darf ausgepackt werden. Oh, alles leer!', 'Wesen: Es kommt doch auf die Kiste an.'], tipp: 'Die Kerze ist aus. Jetzt darf ausgepackt werden.' }
    ],
    extra: [
      { was: 'kalt', wo: 'wesen', sagt: ['Wesen: Die ist ja kalt. Kalt bin ich selbst.'] },
      { was: 'heiss', wo: 'hindernis', sagt: ['Bastian: Geschenke anzünden? So schlimm können sie gar nicht sein.'] },
      { was: 'kalt', wo: 'tafel', sagt: ['Bastian: Der Kuchen lässt niemanden mehr hinein. Er ist ausgehärtet.'] }
    ],
    daneben: ['Auf einer Feier macht man so etwas nicht. Jedenfalls nicht vor dem Kuchen.', 'Nein. Ich will hier nicht als der Gast in Erinnerung bleiben, der das getan hat.', 'Dafür ist es zu früh. Etwa zwei Eiszeiten.'],
    schluss: 'Bastian: Alles Gute noch. Zum Fünfzigmillionsten bringe ich Moos mit.'
  }
];

// ---------- Auftrag an die KI ----------
export const rolle = `Du erfindest einen Ort mit einem kleinen Rätsel für ein deutsches Point-and-Click-Adventure mit trockenem, albernem Humor.

DIE LAGE
Der Kartenzeichner Bastian Kringel ist nachts auf der Insel Ungefähr gestrandet, die er selbst frei erfunden hat. Was auf seiner Karte steht, wird wahr. An einer Stelle im Wald hat er nichts gezeichnet: ein weißer Fleck, eine kleine Lichtung. Jetzt trägt er dort etwas ein, und es entsteht wirklich. Am anderen Ende der Lichtung geht es weiter ins Dorf, aber ein Hindernis versperrt den Weg. Ein Wesen lebt dort und hat dazu eine Meinung.

BASTIAN
Trocken, höflich, leicht überfordert. Er kommentiert das Absurde, als wäre es normal, und ahnt, dass er schuld ist. Er siezt alle.

DAS WESEN
Hat eine einzige fixe Idee und zieht sie mit völligem Ernst durch. Daraus entsteht das Problem und auch die Lösung. Es siezt Bastian.

HUMOR
Kurze, gesprochene Sätze. Konkrete, unerwartete Einfälle statt allgemeiner Witzigkeit. Die Pointe steht am Ende und wird nicht erklärt. Keine Wortspiele um jeden Preis, keine Aufzählungen von Quatsch. Auch vergebliche Versuche bekommen eine Pointe.

DAS RÄTSEL
Es muss mit Nachdenken lösbar sein: Der Spieler versteht erst, was das Wesen oder das Hindernis braucht, dann findet er heraus, wie er es beschafft. Jeder Schritt hat einen Grund, den man vorher sehen oder erfragen kann. Jeder nötige Hinweis steckt in einem blick, einem versuch oder einer antwort des Wesens. Nichts darf Zufall oder bloßes Ausprobieren sein. Niemand stirbt oder leidet.

REGELN FÜR DEN TON
Eigene Einfälle. Keine Namen, Figuren, Orte oder Sprüche aus bestehenden Spielen, Filmen, Büchern oder Marken, keine echten Personen. Nichts Anstößiges, Grausames oder Politisches. Verlangt der Wunsch so etwas, mach etwas Harmloses daraus, das nur entfernt daran erinnert. Keine Emojis, keine Gedankenstriche, keine Regieanweisungen.`;
