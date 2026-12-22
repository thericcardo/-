// Leggere le foto: fotografie vere di pubblico dominio, divise per tema, con esercizi e analisi.
const SEZIONI = [
  { id: 'composizione', nome: 'Composizione', frase: 'Come le forme guidano l’occhio', domande: ['L’occhio trova subito il soggetto?', 'Linee e forme portano verso di lui?', 'I pesi si bilanciano?', 'Primo piano e sfondo si distinguono?', 'Hai tolto tutto quello che non serve?'] },
  { id: 'cornice', nome: 'Cornice', frase: 'Che cosa succede ai bordi', domande: ['I bordi sono puliti?', 'Il soggetto ha spazio e non è tagliato a caso?', 'Il formato, verticale o orizzontale, serve al soggetto?', 'Orizzonte e linee verticali sono voluti?', 'Il vuoto o il primo piano aggiungono qualcosa?'] },
  { id: 'colore', nome: 'Colore e luce', frase: 'Pochi colori, scelti bene', domande: ['Si riconoscono due o tre colori principali?', 'Il colore più forte cade sul soggetto?', 'Lo sfondo evita di rubare attenzione?', 'La temperatura dei colori serve all’atmosfera?', 'Funzionerebbe anche in bianco e nero?'] },
  { id: 'fuoco', nome: 'Fuoco', frase: 'Dire che cosa conta', domande: ['È nitido il punto che conta?', 'Lo sfocato aiuta il soggetto?', 'La profondità di campo è quella giusta?', 'Il mosso è assente, oppure voluto?', 'Nessuna zona nitida distrae?'] },
  { id: 'interesse', nome: 'Interesse', frase: 'Perché guardarla due volte', domande: ['Succede qualcosa?', 'Il momento è scelto bene?', 'Il punto di vista è diverso dal solito?', 'La foto lascia una domanda aperta?', 'La guarderesti una seconda volta?'] }
];
const TUTTA = [0, 0, 1, 1];
// zone: ellissi [x, y, rx, ry] da toccare; linee: tracciati SVG. Tutto in centesimi della foto.
const tocca = (testo, zone, perche) => ({ tipo: 'tocca', testo, zone, perche });
// Ogni versione è un ritaglio [x, y, w, h] in frazioni, con un eventuale filtro CSS.
const confronta = (testo, a, b, giusta, perche) => ({ tipo: 'confronto', testo, opz: [a, b].map(([r, filtro]) => ({ r, filtro: filtro || '' })), giusta, perche });

const FOTO = [
  { id: 'binari', sez: 'composizione', nome: 'La mano dell’uomo', credito: 'Alfred Stieglitz, 1902. Art Institute of Chicago, CC0', linee: 'M84 100C66 84 44 74 43 61M100 83C82 74 68 66 61 61M59 100C48 86 34 76 31 62M18 100L29 62',
    es: [tocca('I binari sono frecce. Tocca il soggetto che ti fanno cercare.', [[56, 40, 10, 32]], 'La locomotiva e il suo fumo. Le rotaie partono larghe dal bordo basso e si stringono verso il fondo, dove c’è lei.'),
      confronta('Quale versione ti porta dentro la scena?', [[.42, .02, .32, .7]], [TUTTA], 1, 'Nel ritaglio la locomotiva è più grande ma ferma. Con i binari l’occhio fa un percorso prima di arrivarci.'),
      domanda('Perché la locomotiva si nota subito, pur essendo piccola?', ['È esattamente al centro', 'Il fumo scuro stacca sul cielo chiaro', 'È l’unica cosa nitida'], 1, 'È il contrasto più forte dell’immagine, ed è alto e isolato. Il contrasto pesa più della dimensione.')],
    legge: ['Le rotaie occupano metà foto e lavorano tutte come linee guida.', 'Il bordo basso taglia i binari dove sono più larghi: sembra di starci sopra.', 'Quasi solo grigi. Le rotaie lucide sono gli accenti chiari nella parte scura.', 'La foschia ammorbidisce il fondo e separa i piani.', 'Il fumo dice che qualcosa si muove verso di noi.'],
    meglio: 'Il palo a sinistra è alto e scuro, quindi compete con il fumo. Due passi di lato lo avrebbero allontanato dal centro della scena.' },
  { id: 'ponte', sez: 'composizione', nome: 'Il ponte di terza classe', credito: 'Alfred Stieglitz, 1907. Art Institute of Chicago, CC0', linee: 'M0 63L81 45M8 0L27 53M99 28L90 78',
    es: [tocca('Una forma chiara divide la foto in due mondi. Toccala.', [[20, 58, 24, 9], [58, 49, 27, 9]], 'La passerella. Taglia in diagonale e separa chi sta sopra da chi sta sotto.'),
      confronta('Quale versione racconta di più?', [TUTTA], [[0, 0, 1, .42]], 0, 'Solo con i due ponti insieme si vede la divisione. Il ritaglio mostra una folla, l’originale mostra una differenza.'),
      domanda('Ci sono decine di persone. Che cosa tiene insieme la foto?', ['Tutti guardano in macchina', 'Un solo volto grande in primo piano', 'Poche forme semplici: passerella, albero, scala'], 2, 'Prova a socchiudere gli occhi: restano tre o quattro linee forti. Se la struttura regge così, può contenere molti dettagli.')],
    legge: ['Due diagonali opposte, albero e passerella, reggono una scena affollata.', 'Albero e scala chiudono i lati come due quinte.', 'La passerella chiara stacca dal buio sotto coperta.', 'Quasi tutto è leggibile, perché qui conta l’insieme.', 'La divisione fra i due gruppi è il vero soggetto.'],
    meglio: 'La parte bassa è molto scura e alcune figure si confondono. Un’esposizione un po’ più chiara avrebbe separato meglio le persone.' },
  { id: 'neve', sez: 'cornice', nome: 'Il Flatiron nella neve', credito: 'Alfred Stieglitz, 1903. Art Institute of Chicago, CC0', linee: 'M34 0C44 28 56 40 63 45L67 100M74 0L69 40L64 46',
    es: [tocca('Un elemento vicino fa da cornice al palazzo. Toccalo.', [[66, 68, 8, 34], [46, 24, 13, 26], [71, 22, 9, 24]], 'L’albero biforcuto. È vicino e scuro, quindi spinge il palazzo lontano e gli dà scala.'),
      confronta('In quale versione senti la distanza dal palazzo?', [[.18, .1, .37, .5]], [TUTTA], 1, 'Senza l’albero manca un termine di paragone. Un primo piano scuro crea profondità.'),
      domanda('Perché il formato verticale?', ['Palazzo e albero sono entrambi alti', 'Il verticale è più elegante', 'Per avere meno neve'], 0, 'Il formato segue la forma del soggetto. In orizzontale avresti perso la cima dell’albero o aggiunto alberi inutili ai lati.')],
    legge: ['La Y dell’albero ripete lo slancio del palazzo.', 'I rami entrano dai bordi e chiudono il cielo.', 'Tronco quasi nero, palazzo grigio, cielo bianco: tre toni, tre distanze.', 'Il palazzo è più tenue del tronco e per questo sembra lontano.', 'Il palazzo sembra uscire dal bosco.'],
    meglio: 'Un ramo attraversa la cima del palazzo. Un passo a sinistra o a destra poteva liberarla.' },
  { id: 'luna', sez: 'cornice', nome: 'Prima del lancio', credito: 'NASA/Bill Ingalls, 2009', linee: 'M82 14L37 86M0 91.5H100',
    es: [tocca('Quasi tutta la foto è vuota. Tocca ciò che dà senso a quel vuoto.', [[82, 13, 8, 9]], 'La luna, in alto a destra. Con le torri in basso a sinistra crea una diagonale che attraversa tutto il cielo.'),
      confronta('Quale bordo è più tranquillo?', [TUTTA], [[0, .1, .842, .9]], 0, 'Nella seconda la luna tocca il bordo e l’occhio esce dalla foto. Lascia aria, oppure taglia in modo deciso.'),
      domanda('L’orizzonte è bassissimo. Quando conviene?', ['Quando il cielo è la parte interessante', 'Sempre, è una regola', 'Quando il terreno è pieno di dettagli'], 0, 'Dai più spazio alla parte che racconta di più. Qui la terra è una striscia nera, il cielo ha colore e luna.')],
    legge: ['Due soggetti piccoli e lontani si bilanciano in diagonale.', 'Orizzonte dritto e molto basso, luna staccata dai bordi.', 'Una sola sfumatura dall’arancio al grigio blu.', 'Le torri sono nitide e si leggono come sagome.', 'Il vuoto mette attesa: sta per succedere qualcosa.'],
    meglio: 'La luna è vicina all’angolo. Un po’ più di cielo a destra l’avrebbe resa più stabile.' },
  { id: 'eclissi', sez: 'cornice', nome: 'L’eclissi sul monumento', credito: 'NASA/Bill Ingalls, 2024', linee: 'M50.5 0V44M22 100L50.5 44L85 100',
    es: [tocca('Una forma fa da freccia verso il sole. Tocca la sua punta.', [[50.5, 47, 9, 9]], 'La punta del monumento. Funziona come una freccia verso la falce.'),
      confronta('Quale versione è più forte?', [[0, 0, .63, 1]], [TUTTA], 1, 'La simmetria funziona solo se è precisa. Appena fuori centro sembra un errore.'),
      domanda('Il soggetto è al centro. È un errore?', ['Sì, va sempre sui terzi', 'No: le forme sono simmetriche e il centro le rafforza'], 1, 'I terzi sono un punto di partenza. Con forme simmetriche il centro dà ordine e forza.')],
    legge: ['Triangolo e falce sull’asse centrale: due forme e basta.', 'La base del monumento esce in basso e fa da piedistallo.', 'Grigi freddi, con un po’ di bruno in basso.', 'I bordi della falce e della punta sono netti contro nuvole morbide.', 'Il fotografo ha scelto un posto preciso per allineare due cose lontanissime.'],
    meglio: 'La falce è appena a sinistra della punta. In una simmetria così pulita anche uno scarto piccolo si nota.' },
  { id: 'terra', sez: 'colore', nome: 'Il sorgere della Terra', credito: 'NASA/Bill Anders, 1968', linee: 'M0 74C20 74 60 81 100 86',
    es: [tocca('Tocca il colore più importante della foto.', [[57, 52, 10, 9]], 'Il blu della Terra. È l’unico colore acceso fra nero e grigio, quindi l’occhio va lì.'),
      confronta('Quale versione dice «qui c’è vita»?', [TUTTA, 'grayscale(1)'], [TUTTA], 1, 'In bianco e nero la composizione resta, ma la Terra diventa grigia come la Luna. Qui il colore è il significato.'),
      domanda('Vuoi far risaltare un colore. Che cosa fai?', ['Aumento la saturazione di tutto', 'Gli metto intorno toni neutri'], 1, 'Se tutto è saturo, niente risalta. Un colore solo su fondo neutro basta anche se è piccolo.')],
    legge: ['Un cerchio piccolo sopra una linea lunga e inclinata.', 'Tanto nero intorno: la Terra sembra sola.', 'Un solo accento blu su nero e grigio.', 'Superficie lunare e Terra sono entrambe leggibili, benché lontanissime.', 'Casa nostra vista da fuori: il punto di vista è il soggetto.'],
    meglio: 'C’è molto nero in alto. Un taglio più stretto darebbe peso alla Terra, ma toglierebbe solitudine: è una scelta, non un errore.' },
  { id: 'alba', sez: 'colore', nome: 'Alba a Baikonur', credito: 'NASA/Bill Ingalls, 2010', linee: 'M0 86C20 75 45 66 70 54M22 100C20 84 28 77 45 67',
    es: [tocca('Tocca il punto più caldo e luminoso.', [[15, 47, 9, 11]], 'Il sole. È l’ancora della foto: tutto il resto è arancio più scuro oppure nero.'),
      confronta('Quale temperatura di colore serve all’alba?', [TUTTA], [TUTTA, 'hue-rotate(185deg) saturate(.7)'], 0, 'I toni caldi raccontano il primo sole. Il bilanciamento del bianco automatico spesso li spegne: impostalo su luce diurna.'),
      domanda('Perché si vedono i binari, se il terreno è nero?', ['Il fotografo ha usato il flash', 'Il metallo riflette il cielo'], 1, 'Con il sole basso e di fronte, le superfici lucide si accendono. Cerca rotaie, acqua, asfalto bagnato.')],
    legge: ['Le rotaie arancioni entrano dal basso e portano verso la rampa.', 'Il sole a sinistra bilancia la rampa a destra.', 'Due colori soli: arancio e nero.', 'Le sagome delle torri sono nette contro il cielo.', 'La quiete prima di un lancio.'],
    meglio: 'La parte bassa a destra è solo nera. Tagliandone un po’ i binari peserebbero di più.' },
  { id: 'persiane', sez: 'colore', nome: 'Raggi di sole', credito: 'Alfred Stieglitz, 1889. Art Institute of Chicago, CC0', linee: 'M12 34L60 22M12 45L62 36M12 56L45 66',
    es: [tocca('Tocca il punto da cui arriva la luce.', [[10, 37, 13, 25]], 'La finestra a sinistra. Le righe sul muro e sulla tovaglia sono l’ombra delle persiane.'),
      confronta('Quale luce crea più atmosfera?', [TUTTA, 'brightness(2.6) contrast(.55)'], [TUTTA], 1, 'Schiarire le ombre mostra più stanza e toglie mistero. Il nero decide che cosa non guardare.'),
      domanda('Di solito quando trovi righe di luce così?', ['A mezzogiorno, con il cielo coperto', 'Quando il sole è diretto e basso'], 1, 'Serve una luce piccola e diretta, come il sole. Le nuvole la allargano e cancellano le righe.')],
    legge: ['La figura china chiude a destra e guarda verso la finestra.', 'Finestra e sedia fanno da limiti, il resto cade nel nero.', 'Senza colore restano righe chiare e ombra.', 'Trama della tovaglia e righe sul muro si leggono bene.', 'Si vede scrivere una lettera, ma non a chi.'],
    meglio: 'La parete è piena di dettagli proprio sopra la testa. Con meno oggetti il volto emergerebbe prima.' },
  { id: 'tordo', sez: 'fuoco', nome: 'Il tordo americano', credito: 'NASA, 1999', linee: 'M18 17L33 17M33 17L100 85M40 100L100 91',
    es: [tocca('In un ritratto un punto deve essere nitido prima di tutti. Toccalo.', [[33, 17, 7, 9]], 'L’occhio. Vale per persone e animali: se è sfocato, la foto sembra sbagliata.'),
      confronta('Quale ritaglio tiene il soggetto più vivo?', [[.1, 0, .6, .7]], [[.36, .26, .6, .7]], 0, 'Con occhio e becco c’è un carattere. Senza, restano solo piume nitide.'),
      domanda('Perché i rami dietro disturbano poco?', ['Sono lontani dal piano di fuoco e quindi sfocati', 'Sono più scuri'], 0, 'Lo sfocato li trasforma in macchie. Per ottenerlo avvicinati, apri il diaframma e scegli uno sfondo lontano.')],
    legge: ['Il corpo segue la diagonale, dal becco alla coda.', 'C’è spazio davanti al becco, nella direzione dello sguardo.', 'Petto arancio contro azzurro: colori quasi opposti.', 'Occhio e piume nitidi, rami in gran parte sfocati.', 'La posa è attenta, sembra sul punto di volare.'],
    meglio: 'Un ramo passa dietro il becco e la coda è tagliata dal bordo. Un passo di lato e un’inquadratura più larga risolvevano entrambi.' },
  { id: 'filanda', sez: 'fuoco', nome: 'La filanda', credito: 'Lewis Hine, 1908. Art Institute of Chicago, CC0', linee: 'M0 0L55 36M0 100L55 52M100 95L66 50',
    es: [tocca('Tutto porta a un solo punto a fuoco. Toccalo.', [[58.5, 60, 8, 27]], 'La bambina. I macchinari vicini sono sfocati, quindi l’occhio li attraversa e si ferma su di lei.'),
      confronta('Quale versione fa sentire quanto è grande la fabbrica?', [TUTTA], [[.46, .22, .4, .7]], 0, 'I rocchetti sfocati in primo piano sembrano non finire. Lo sfocato davanti al soggetto crea profondità.'),
      domanda('Come ottieni un primo piano sfocato e il soggetto nitido?', ['Chiudo il diaframma a f/16', 'Mi metto vicino ai macchinari e metto a fuoco lei'], 1, 'Conta la distanza fra gli oggetti e il piano di fuoco. Più ti avvicini al primo piano, più si scioglie.')],
    legge: ['Macchine e finestre convergono verso il fondo, accanto a lei.', 'A sinistra le macchine escono dal bordo: sembrano infinite.', 'Il vestito chiaro stacca dalle macchine scure.', 'Nitida lei, sfocato il vicino e più morbido il lontano.', 'Una bambina al lavoro, piccola fra le macchine: la scala è la denuncia.'],
    meglio: 'La figura in fondo spunta proprio dietro la testa. Spostandosi un poco si separavano.' },
  { id: 'organetto', sez: 'interesse', nome: 'Il suonatore d’organetto', credito: 'Eugène Atget, 1898-99. Art Institute of Chicago, CC0', linee: 'M37 40L60 48L80 45',
    es: [tocca('Tocca il gesto che accende la foto.', [[80, 45, 12, 10], [67, 49, 14, 7]], 'Il viso alzato e il braccio teso verso di lui. Il resto è fermo, lei no.'),
      confronta('Quale versione ha più vita?', [[0, .26, .6, .7]], [TUTTA], 1, 'Da solo è il ritratto di un mestiere. In due c’è un contrasto: lui serio, lei luminosa.'),
      domanda('Vuoi una foto così per strada. Che cosa fai?', ['Preparo l’inquadratura e aspetto il gesto', 'Scatto appena vedo qualcosa'], 0, 'Lo sfondo resta, il gesto passa. Se l’inquadratura è pronta devi pensare solo al momento.')],
    legge: ['Tre masse vicine: lui, l’organetto, lei.', 'Muro e persiane fanno da fondale semplice.', 'Toni seppia. Le figure scure staccano dal muro chiaro.', 'Le persone sono nitide quanto basta, il fondo è morbido.', 'Lui guarda verso di noi, lei guarda altrove: viene voglia di sapere dove.'],
    meglio: 'La macchia scura in basso a destra attira l’occhio. Un taglio più alto la toglieva senza perdere le ruote.' },
  { id: 'astronauta', sez: 'interesse', nome: 'Nel vuoto', credito: 'NASA, 1984', linee: 'M0 45C25 42 75 42 100 45',
    es: [tocca('Tocca il soggetto.', [[53.8, 21.5, 7, 7]], 'È minuscolo e si trova subito, perché è l’unica cosa nel nero.'),
      confronta('Quale versione dà le vertigini?', [TUTTA], [[.4, .08, .28, .28]], 0, 'Da vicino vedi una tuta. Da lontano vedi un uomo solo sopra un pianeta. La scala crea l’emozione.'),
      domanda('Quando conviene tenere il soggetto piccolo?', ['Quando conta il rapporto con il luogo', 'Mai: bisogna sempre riempire il fotogramma'], 0, '«Avvicinati» è un buon consiglio, ma toglie il luogo. Se la storia è la distanza, allontanati.')],
    legge: ['Un punto sopra una curva enorme.', 'Il nero vuoto è metà del racconto.', 'Tuta bianca su nero, blu e bianco sotto: tre toni puliti.', 'La figura è nitida, e si riconosce anche se piccola.', 'Nessun cavo, nessun appiglio: la domanda nasce da sola.'],
    meglio: 'La figura è vicina alla linea centrale. Più a lato lo spazio vuoto davanti a lei sarebbe sembrato ancora più grande.' }
];
for (const f of FOTO) f.es.forEach((e, i) => { ESERCIZI[`${f.id}:${i}`] = Object.assign(e, { img: f.id }); });
const dentro = (zone, x, y) => zone.some(([cx, cy, rx, ry]) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1);

function richiestaSezione(s) {
  return `Sei un docente di fotografia severo ma utile. Valuta in italiano la foto di uno studente considerando soltanto questo tema: ${s.nome} (${s.frase.toLowerCase()}).
Dai un voto intero da 0 a 5 a ciascuna domanda:
${s.domande.map(d => '- ' + d).join('\n')}
${REGOLE}
Rispondi solo con questo JSON:
{"criteri":[{"voto":3,"perche":"una frase"}, ... 5 elementi nell'ordine dato],"foto":[{"bene":"...","male":"...","prossima":"...","ritaglio":null}],"sintesi":"due frasi al massimo"}`;
}
