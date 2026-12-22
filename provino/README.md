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
| `js/leggere.js` | 60 foto vere divise in 5 temi: esercizi, analisi, crediti |
| `js/occhio-foto.js` | le 60 foto usate solo nella sfida: titolo, autore, pagina d'origine, soggetto |
| `js/duello.js` | sfida fra amici: codici, confronto, schermate |
| `js/grading.js` | color grading: curve, ricette, esercizi, laboratorio |
| `js/occhio.js` | la sfida del giorno: rovina apposta due versioni su tre, con difetti noti |
| `foto/` | le 60 foto da leggere e, in `foto/occhio/`, le 60 della sfida (Skitterphoto, CC0). Fonti delle prime: Art Institute of Chicago, Cleveland Museum of Art e Skitterphoto (CC0), NASA |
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

## L'occhio

Cinque foto al giorno, uguali per tutti, un solo tentativo. Per ogni foto si sceglie la versione buona fra tre (10 punti) e si dice che cosa non va in un'altra (10 punti). I difetti li aggiunge il gioco, sempre più lievi dalla prima alla quinta foto. Il gioco confronta la media degli ultimi 7 giorni con quella dei 7 precedenti.

Le foto sono 120: 60 usate solo qui (`js/occhio-foto.js`, `foto/occhio/`) e le 60 di "Leggere le foto". I due gruppi si alternano ogni 12 giorni, quindi ognuna torna dopo 24 giorni con altri difetti. Se cambia il numero di foto va cambiato anche `GIORNI_GIRO`.

## Grafica

Il fondo è un grigio neutro perché un colore intorno a una foto cambia come la si vede. Le fotografie sono l'unico colore; il rosso segna azioni principali, scelte ed errori. Carattere: Familjen Grotesk. Lezione da fare: negativo; fatta: a colori. La foto di apertura cambia ogni giorno e non è mai una di quelle della sfida del giorno.

## Sfida un amico

Non c'è un server. Chi lancia la sfida gioca cinque foto e manda un codice in chat; chi lo incolla riceve le stesse foto e rimanda il suo. Il codice contiene il numero della sfida, le risposte e il nome, se scritto. Un codice può andare a più persone.

- Il controllo nel codice scopre gli errori di copia, non chi vuole barare.
- La sfida non dà punti, altrimenti si potrebbero accumulare senza limite.
- Se cambiano le foto o i difetti va aumentata `VERSIONE` in `js/duello.js`: un test fallisce se te ne dimentichi.

## Color grading

Cinque lezioni (correggere, contrasto e neri, due tinte, copiare uno stile, scegliere lo stile giusto) e un laboratorio con una foto propria, che si può salvare. Le stesse curve servono all'anteprima (filtro SVG, funziona anche da file), al salvataggio (pixel) e ai test.

- I cursori sono globali: niente maschere, curve libere o colori selettivi. I numeri non corrispondono a quelli di Lightroom.
- Copiare uno stile ha una risposta esatta, con tolleranza ±20. Negli altri esercizi gli intervalli accettati sono una scelta di gusto.
- Il file salvato è un JPEG a 8 bit, lato lungo massimo 3000 pixel, senza dati di scatto.

## Limiti

- Le soglie di nitidezza ed esposizione sono tarate sulle scene del gioco, non su foto vere.
- I progressi stanno nel browser: niente account né sincronizzazione.
- Nelle missioni il gioco controlla solo i dati di scatto, che si possono alterare. La qualità la giudica chi gioca.
- Le missioni accettano solo JPEG.
- La sfocatura è approssimata e il simulatore usa solo stop interi.
