// Kapitel 1: fügt die Orte zusammen. Figuren, Gegenstände, Gespräche und Merker gelten im ganzen Kapitel,
// Dinge, Hilfe und Anfang gehören zum jeweiligen Ort. Ein neuer Ort braucht nur eine Zeile hier und seine 3D-Szene in src/welt.
import * as strand from './strand.js';
import * as dorf from './dorf.js';
import * as see from './see.js';
import * as lager from './lager.js';
import * as kreuz from './kreuz.js';
import * as leererFleck from './fleck.js';
export { ausreden } from './ausreden.js';
export { umweg } from './fleck.js';
export { bilanz } from './kreuz.js';
export { leererFleck };

export const orte = { strand, dorf, see, lager, kreuz, fleck: leererFleck }; // der Fleck bekommt seinen Inhalt erst im Spiel
export const erster = 'strand';
const alle = (k) => Object.assign({}, ...Object.values(orte).map((o) => o[k]));
export const figuren = alle('figuren'), gegenstaende = alle('gegenstaende'), gespraeche = alle('gespraeche'), blaetter = alle('blaetter'), anfangszustand = alle('anfangszustand');
