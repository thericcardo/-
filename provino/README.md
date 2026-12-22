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
| `js/app.js` | schermate, progressi, ripasso, missioni |

## Limiti

- I progressi stanno nel browser: niente account né sincronizzazione.
- Nelle missioni il gioco controlla solo i dati di scatto, che si possono alterare. La qualità la giudica chi gioca.
- Le missioni accettano solo JPEG.
- La sfocatura è approssimata e il simulatore usa solo stop interi.
