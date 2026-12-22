# Provino

Gioco per imparare la fotografia sbagliando: si scatta con una fotocamera simulata, si compone, si sposta la luce, poi si esce a fare una foto vera.

**Avvio:** apri `index.html` nel browser. Non c'è nulla da installare.
**Test:** `node --test provino/test/prove.test.js`

| File | Contenuto |
|---|---|
| `js/fotocamera.js` | esposizione, profondità di campo, mosso, rumore |
| `js/scene.js` | scene disegnate in codice e inquadratura |
| `js/gesso.js` | testa in gesso con ombre calcolate |
| `js/exif.js` | lettura dei dati di scatto dai JPEG |
| `js/lezioni.js` | testi, obiettivi e soluzioni: qui si aggiungono gli esercizi |
| `js/incarichi.js` | incarichi generati, tre livelli, giro del giorno |
| `js/leggere.js` | 45 foto vere divise in 5 temi: esercizi, analisi, crediti |
| `foto/` | le 45 foto: Art Institute of Chicago, Cleveland Museum of Art e Skitterphoto (CC0), NASA |
| `js/uscite.js` | uscite: esercizi, analisi delle foto, punteggio da 0 a 1000 |
| `js/uscite-ui.js` | caricamento, scelta delle tre foto, pagella |
| `js/app.js` | schermate, progressi, ripasso, missioni |

## Il voto delle uscite

| Parte | Punti | Chi decide |
|---|---|---|
| Preparazione | 100 | esercizi riusciti al primo colpo |
| Rullino | 100 | 10 per ogni foto davvero diversa |
| Tecnica | 100 | misure su esposizione, nitidezza e dati di scatto |
| Sguardo | 700 | Claude, oppure chi gioca (al massimo 490) |

Lo sguardo si divide in composizione 250, interesse 150, cornice 100, colore e luce 100, fuoco 50, scelta 50. Una foto singola si può far valutare su un solo tema: cinque domande da 200 punti.

E, D, C, B e A valgono 200 punti ciascuna. S è solo 1000. Il giudizio di Claude funziona soltanto quando il gioco è aperto da claude.ai, con il consenso di chi gioca.

## Limiti

- Le soglie di nitidezza ed esposizione sono tarate sulle scene del gioco, non su foto vere.
- I progressi stanno nel browser: niente account né sincronizzazione.
- Nelle missioni il gioco controlla solo i dati di scatto, che si possono alterare. La qualità la giudica chi gioca.
- Le missioni accettano solo JPEG.
- La sfocatura è approssimata e il simulatore usa solo stop interi.
