# Neue Figuren einbauen

Vorher hier `npm install` ausführen. Das Spiel selbst braucht diesen Ordner nicht.

1. `node klein.mjs roh.glb klein.glb`: Texturen auf 2048 Pixel verkleinern, falls nötig.
2. `node vor.mjs klein.glb vor.glb 22000`: nach vorn drehen (Tripo-Modelle schauen nach +x; bei Modellen, die schon nach +z schauen, die Drehung im Programm weglassen), vereinfachen, Prüfbild `vor.jpg`.
3. Skelett erzeugen lassen (Meshy-Skelett, Datei `skelett.glb`).
4. `node fertig.mjs figur.glb skelett.glb <Mundhöhe in m> steh=quelle.glb rede1=quelle.glb geh=quelle.glb`: überträgt aus jeder Quelle (`datei.glb` oder eine schon fertige Figur mit Clipnamen, z. B. `kuno.glb#rede1`) die Bewegung mit den meisten Kanälen, bei Gleichstand die erste, setzt das Kiefergewicht und komprimiert.
5. Ergebnis nach `material/modelle/`, in `src/welt/figuren.js` eintragen.
