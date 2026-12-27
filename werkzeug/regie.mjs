// Stimmen und Regieanweisungen für werkzeug/stimmen.mjs. Alle Stimmen sind bei Fish Audio als lizenziert geführt, Heddas Stimme kommt vom Anbieter selbst.
export const stimmen = {
  bastian: { id: '6d94fdb513734653adb6b86356ffa9d4', name: 'Marius', art: 'trocken, amüsiert' },
  enno: { id: '09dec3bd3e1642ea873ea0855d09c3c1', name: 'Sven Eifler', art: 'amtlich, trocken' },
  kuno: { id: '46d7f044534b48ebab8ffa26c7fc3523', name: 'Harley D. Bieder', art: 'übereifrig, streng', filter: 'asetrate=44100*1.06,aresample=44100,atempo=0.98' },
  fels: { id: '52c4b7e78af343d7aed558478a19e6cb', name: 'Jens', art: 'gemächlich, mürrisch', filter: 'asetrate=44100*0.8,aresample=44100,atempo=1.12,aecho=0.8:0.5:28:0.22' },
  hedda: { id: 'b5b77e8422b948efbf13be1e567a406c', name: 'Amelie (Fish Official)', art: 'herzlich, verschmitzt', beiseite: '[beiseite, trocken]' },
  hier: { id: '970654b23d4b41f4bb2fd6ba838e3259', name: 'Gute-Nacht-Geschichte', art: 'todmüde, sanft, höflich', filter: 'asetrate=44100*0.9,aresample=44100,atempo=1.05' },
  gast: { id: '2c96d68b356b422a8c7036e75a042112', name: 'Thomas', art: 'aufgeregt, pflichtbewusst', filter: 'asetrate=44100*1.08,aresample=44100' }
};
// Schlüssel des Satzes: wie er gespielt wird. Alle anderen bekommen die Grundart der Figur.
export const regie = {
  'bastian-uy19lm': 'erschöpft, trocken', 'bastian-183a5dr': 'kleinlaut', 'bastian-1d3ez5l': 'trocken, amüsiert', 'bastian-6m29m7': 'angestrengt, dann resigniert',
  'bastian-4yesfk': 'verblüfft', 'bastian-1ulerw4': 'nachdenklich, dann erschrocken', 'bastian-1qvf39t': 'ungläubig', 'bastian-1z0jrs2': 'freundlich', 'bastian-1f8agmx': 'listig', 'bastian-vpmoqp': 'ungeduldig fragend',
  'bastian-g75ejj': 'erfreut', 'bastian-fs77zb': 'leicht angewidert', 'bastian-sf4vy0': 'angewidert, wie ein Weinkenner', 'bastian-p94n7v': 'begeistert', 'bastian-gslf78': 'besorgt', 'bastian-15zoy7b': 'nachdenklich', 'bastian-dvsw4z': 'zunehmend besorgt',
  'bastian-1hmxhp9': 'resigniert', 'bastian-hgsvdu': 'erleichtert', 'bastian-c6ihz1': 'empört', 'bastian-1qk5k1x': 'verwirrt', 'bastian-1a7arng': 'verwirrt', 'bastian-1qt5e1d': 'ratlos', 'bastian-12jr8p3': 'fragend', 'bastian-qqeabr': 'geduldig erklärend',
  'bastian-pmguvc': 'ertappt, unschuldig', 'bastian-1f1ozz2': 'neugierig', 'bastian-xh97io': 'flüsternd, schuldbewusst', 'bastian-shzryn': 'verblüfft', 'bastian-lu3v7t': 'übertrieben selbstsicher', 'bastian-1jlhacy': 'betont beiläufig', 'bastian-1e3230u': 'fassungslos', 'bastian-v6d2vb': 'zerknirscht', 'bastian-5njhxo': 'betrübt',
  'enno-40dccr': 'laut, streng, deutlich', 'bastian-480ts6': 'staunend', 'bastian-ol48ir': 'stolz', 'bastian-b24hds': 'neugierig', 'bastian-uq8a94': 'neugierig', 'bastian-1g7sonw': 'neugierig', 'bastian-1cac4g3': 'fragend', 'bastian-11vbhfe': 'fragend', 'bastian-1vqf38o': 'neugierig', 'bastian-1g4d9vm': 'fragend', 'bastian-14tuhob': 'fragend',
  'enno-plhy85': 'streng, laut', 'enno-xha2d9': 'amtlich, trocken', 'enno-9skort': 'ernst, pedantisch', 'enno-1dqxkqp': 'misstrauisch', 'enno-u5ukcp': 'leise, beunruhigt', 'enno-168mtfs': 'anerkennend', 'enno-14rbufn': 'feierlich', 'enno-4whlkg': 'missbilligend', 'enno-19dy5j0': 'misstrauisch', 'enno-1cvt28l': 'begeistert',
  'enno-1o8helj': 'trocken', 'enno-3nqhvl': 'abfällig', 'enno-lcddzo': 'lauernd', 'enno-1vr2g2k': 'schwärmerisch', 'enno-rt05l2': 'erschrocken', 'enno-dpdcbf': 'gekränkt', 'enno-1ot7rmx': 'gerührt, fassungslos', 'enno-1e0yr3b': 'anerkennend',
  'kuno-1ut4nce': 'laut, empört', 'kuno-j5ohke': 'laut, streng', 'kuno-1fy05vn': 'laut ausrufend', 'kuno-1iyrmcu': 'laut, feierlich', 'kuno-10m2un6': 'freundlich, zufrieden', 'kuno-c8qsef': 'skeptisch', 'kuno-1iokvf8': 'widerwillig', 'kuno-104s9yt': 'trocken', 'kuno-cregi7': 'stolz', 'kuno-tvrsxl': 'nachdenklich', 'kuno-1xreiyo': 'empört',
  'fels-1ix0rm': 'erleichtert, laut', 'fels-wy9oh9': 'gut gelaunt',
  'hedda-1ji0hhs': 'laut rufend, dann verschmitzt', 'hedda-us6f5v': 'überschwänglich, erfreut', 'hedda-yl07eo': 'begeistert', 'hedda-1chh8b1': 'trocken', 'hedda-15742kp': 'verblüfft, begeistert', 'hedda-o3n4t3': 'streng, laut', 'hedda-1jgpf3e': 'begeistert', 'hedda-5vit9z': 'trocken', 'hedda-1echh1b': 'trocken', 'hedda-rtgpkv': 'lauernd, neugierig', 'hedda-1uc8m5g': 'misstrauisch',
  'hedda-8fwk77': 'erleichtert, laut', 'hedda-1kt0m0t': 'lachend, laut', 'hedda-16ttt8q': 'noch lachend', 'hedda-1dw3jfz': 'überrascht, aufmerksam', 'hedda-1tszi0o': 'entsetzt, laut', 'hedda-1h6jqxt': 'verblüfft, dann verschwörerisch', 'hedda-1khbj1x': 'lauschend, anerkennend', 'hedda-4tavxe': 'trocken',
  'bastian-1hkrrse': 'schmerzhaft, hastig, dann stolz', 'bastian-10u265a': 'aufgeregt', 'bastian-k7mqmn': 'stolz', 'bastian-ivd185': 'trocken, müde', 'bastian-z44n4j': 'flüsternd, schuldbewusst', 'bastian-lcwqx9': 'übertrieben selbstsicher', 'bastian-yu7yok': 'betont beiläufig', 'bastian-mletch': 'zerknirscht', 'bastian-1h72g90': 'geheimnisvoll', 'bastian-cqrn6o': 'benommen, würdevoll',
  'bastian-ms27no': 'neugierig', 'bastian-tuccnf': 'fragend', 'bastian-1jcf56j': 'neugierig', 'bastian-evhrkf': 'fragend', 'bastian-1xnos9s': 'neugierig', 'bastian-1hrsibw': 'neugierig', 'bastian-1bh5aam': 'höflich, unsicher', 'bastian-1ipu85y': 'erfreut'
};
