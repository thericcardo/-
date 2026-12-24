// Ogni controllo: [etichetta, funzione(misure) -> vero se riuscito, cosa fare se no]
const ESPOSTA = ['Esposizione corretta', m => Math.abs(m.stop) <= .5, m => m.stop > 0 ? `È troppo chiara di ${m.stop} stop: fai entrare meno luce.` : `È troppo scura di ${-m.stop} stop: fai entrare più luce.`];
const FERMO = ['Soggetto nitido', m => m.soggetto <= 1.6, () => 'Il soggetto si è spostato mentre l’otturatore era aperto: accorcia il tempo.'];
const MANO = ['Mano ferma', m => m.mosso <= 1.8, () => 'Tutta l’immagine è mossa: a mano libera il tempo deve stare intorno a 1/focale o più breve.'];
const STACCO = ['Sfondo sfocato', m => m.sfondo >= 18, () => 'Lo sfondo si legge ancora troppo: apri il diaframma (numero f più piccolo).'];
const TUTTO = ['Nitido dai fiori ai monti', m => m.sfondo <= 2.5, () => 'I monti sono ancora morbidi: chiudi il diaframma (numero f più grande).'];
const p = (a, t, iso) => ({ a, t, iso });
const vicino = (a, b, d = .07) => Math.abs(a - b) <= d;

const UNITA = [
  { nome: 'Tempo', frase: 'Quanto a lungo entra la luce', lezioni: [
    { id: 't1', nome: 'Fermare', es: [
      { tipo: 'foto', testo: 'In quale foto l’otturatore è rimasto aperto meno?', scena: 'bici', opz: [p(8, 5, 0), p(3, 10, 0)], giusta: 1, perche: 'Una è a 1/30: in quel tempo l’auto percorre quasi 30 cm. A 1/1000 meno di uno.' },
      { tipo: 'scatto', testo: 'Ferma l’auto.', nota: 'Scegli il tempo, il resto lo regola la fotocamera. Attenzione: il mirino non mostra il movimento. Lo vedi solo dopo lo scatto.', scena: 'bici', modo: 'S', inizio: p(8, 5, 0), prove: [FERMO, ESPOSTA] },
      { tipo: 'testo', testo: 'L’auto ora passa a metà distanza da te, alla stessa velocità. Per fermarla ti serve un tempo…', opz: ['più breve', 'uguale', 'più lungo'], giusta: 0, perche: 'Conta la velocità sul sensore, non sulla strada. Da vicino attraversa il fotogramma in metà tempo.' },
      { tipo: 'scatto', testo: 'Fai sentire la velocità: auto nitida, strada in scia.', nota: 'Qui segui l’auto ruotando la fotocamera (panning). Il tempo deve essere lungo, ma non troppo.', scena: 'panning', modo: 'S', inizio: p(3, 10, 0), prove: [['Strada in scia', m => m.sciaSfondo >= 9, () => 'La strada è ancora ferma: allunga il tempo.'], ['Auto riconoscibile', m => m.soggetto <= 2, () => 'Con un tempo così lungo nessuno segue l’auto alla perfezione: accorcialo un poco.'], ESPOSTA] }] },
    { id: 't2', nome: 'Lasciar scorrere', es: [
      { tipo: 'scatto', testo: 'Trasforma la cascata in seta.', nota: 'La fotocamera è sul treppiede.', scena: 'cascata', modo: 'S', inizio: p(1, 8, 0), prove: [['Acqua setosa', m => m.soggetto >= 50, () => 'Si distinguono ancora le gocce: allunga il tempo.'], ESPOSTA] },
      { tipo: 'testo', testo: 'Fotografi a mano libera con un 200 mm su pieno formato, senza stabilizzatore. Qual è il tempo più lungo prudente?', opz: ['1/30', '1/60', '1/250', '1/4000'], giusta: 2, perche: 'La regola pratica è 1/focale: circa 1/200. Il valore pieno più vicino e sicuro è 1/250.' },
      { tipo: 'scatto', testo: 'Stessa cascata, ma ferma ogni goccia.', scena: 'cascata', modo: 'S', inizio: p(7, 2, 0), prove: [['Gocce nitide', m => m.soggetto <= 1.6, () => 'Le gocce lasciano ancora una traccia: accorcia il tempo.'], ESPOSTA] },
      { tipo: 'testo', testo: 'Uno stabilizzatore eccellente ti aiuta a fermare un cane che corre?', opz: ['Sì, riduce ogni mosso', 'No, corregge solo il movimento della fotocamera'], giusta: 1, perche: 'Lo stabilizzatore compensa le tue mani. Il cane si muove comunque.' }] },
    { id: 'tm', nome: 'Missione: sospeso', missione: 'Fotografa qualcosa che si muove, e fermalo.', nota: 'Un salto, dell’acqua versata, un cane che corre. Serve molta luce.', tel: 'Con il telefono non scegli il tempo: esci in pieno sole e sarà lui ad accorciarlo.', dati: [['Tempo di 1/500 o più breve', e => e.t <= 1 / 490]], occhio: ['Il soggetto è nitido se ingrandisco la foto', 'Ho scelto un istante che racconta il gesto'] }] },
  { nome: 'Diaframma', frase: 'Quanto è profonda la nitidezza', lezioni: [
    { id: 'd1', nome: 'Staccare', es: [
      { tipo: 'foto', testo: 'Quale ritratto è stato fatto con il diaframma più aperto?', scena: 'ritratto', opz: [p(0, 7, 0), p(6, 7, 6)], giusta: 0, perche: 'A f/1.4 la zona nitida è sottile e le luci diventano dischi. L’altra è a f/11.' },
      { tipo: 'testo', testo: 'Quale apertura è fisicamente più larga?', opz: ['f/2', 'f/8', 'f/16'], giusta: 0, perche: 'f/2 significa focale diviso 2: su un 50 mm il foro è di 25 mm. A f/16 è di circa 3.' },
      { tipo: 'scatto', testo: 'Isola la figura dalla città.', nota: '85 mm, a mano libera. Scegli diaframma e ISO, la fotocamera regola il tempo.', scena: 'ritratto', modo: 'A', inizio: p(7, 0, 0), prove: [STACCO, MANO, ESPOSTA] },
      { tipo: 'testo', testo: 'Sei già alla massima apertura e lo sfondo non è abbastanza sfocato. Cosa provi?', opz: ['Alzo gli ISO', 'Mi avvicino al soggetto', 'Avvicino il soggetto allo sfondo'], giusta: 1, perche: 'Avvicinarti riduce la profondità di campo. Gli ISO non la toccano, e accostare il soggetto allo sfondo peggiora le cose.' }] },
    { id: 'd2', nome: 'Tenere tutto', es: [
      { tipo: 'scatto', testo: 'Nitidi sia i fiori a 80 cm sia le montagne.', nota: 'A fuoco ci sono i fiori. Sei sul treppiede.', scena: 'monti', treppiede: true, modo: 'A', inizio: p(1, 0, 0), prove: [TUTTO, ESPOSTA] },
      { tipo: 'foto', testo: 'Quale delle due è a f/16?', scena: 'monti', treppiede: true, opz: [p(1, 9, 0), p(7, 3, 0)], giusta: 1, perche: 'Guarda le creste: a f/2 sono una macchia, a f/16 si contano.' },
      { tipo: 'testo', testo: 'Perché non usare sempre f/22?', opz: ['La diffrazione ammorbidisce tutta l’immagine', 'L’obiettivo si rovina', 'I colori si invertono'], giusta: 0, perche: 'Attraverso un foro molto piccolo la luce si allarga. Si guadagna profondità ma si perde dettaglio ovunque.' },
      { tipo: 'scatto', testo: 'Senza treppiede: fiori, montagne e mano ferma.', nota: 'Ora controlli tutto. Con 35 mm resta a 1/30 o più breve: qualcosa dovrà cedere.', scena: 'monti', modo: 'M', inizio: p(1, 8, 0), prove: [TUTTO, MANO, ESPOSTA] }] },
    { id: 'dm', nome: 'Missione: distacco', missione: 'Separa un soggetto dal suo sfondo.', nota: 'Avvicinati molto e cerca uno sfondo lontano. Funziona anche con il telefono, senza modalità ritratto.', dati: [['Diaframma f/2.8 o più aperto', e => e.f <= 2.85]], occhio: ['Il punto più importante è a fuoco', 'Lo sfondo non distrae'] }] },
  { nome: 'Esposizione', frase: 'Scambiare una cosa con un’altra', lezioni: [
    { id: 'e1', nome: 'Contare gli stop', es: [
      { tipo: 'testo', testo: 'Da 1/125 passi a 1/250. Quanta luce entra?', opz: ['Il doppio', 'La metà', 'Un quarto'], giusta: 1, perche: 'Metà tempo, metà luce: è uno stop in meno.' },
      { tipo: 'testo', testo: 'Sei a f/4 e 1/125. Vuoi f/2 mantenendo la stessa esposizione. Quale tempo?', opz: ['1/30', '1/250', '1/500', '1/1000'], giusta: 2, perche: 'Da f/4 a f/2 ci sono due stop di luce in più (f/2.8, f/2). Li togli con due stop di tempo: 1/250, 1/500.' },
      { tipo: 'scatto', testo: 'Tutto manuale: ferma l’auto ed esponi bene.', nota: 'Usa l’esposimetro: l’indice deve stare al centro.', scena: 'bici', modo: 'M', inizio: p(6, 6, 0), prove: [FERMO, ESPOSTA] },
      { tipo: 'isto', testo: 'A quale foto appartiene questo istogramma?', scena: 'bici', opz: [p(4, 11, 0), p(4, 9, 0), p(4, 7, 0)], giusta: 2, perche: 'I toni sono ammassati a destra, contro il bordo: le luci sono bruciate e il dettaglio lì non si recupera.' }] },
    { id: 'e2', nome: 'Poca luce', es: [
      { tipo: 'foto', testo: 'Quale foto è stata scattata a ISO 12800?', scena: 'palco', opz: [p(1, 6, 3), p(4, 7, 7)], giusta: 1, perche: 'La grana nelle ombre la tradisce. Più ISO vuol dire amplificare un segnale con poca luce dentro.' },
      { tipo: 'scatto', testo: 'Skate di notte, al culmine del salto: figura nitida, a mano libera, senza superare ISO 3200.', scena: 'palco', modo: 'M', inizio: p(4, 7, 0), prove: [FERMO, MANO, ESPOSTA, ['ISO 3200 o meno', m => m.iso <= 5, () => 'Hai ancora diaframma o tempo da spendere prima di alzare così gli ISO.']] },
      { tipo: 'testo', testo: 'Devi scegliere: foto un po’ rumorosa oppure soggetto mosso per errore. Quale salvi?', opz: ['Rumorosa e nitida', 'Pulita e mossa'], giusta: 0, perche: 'Il rumore si riduce dopo. Un volto mosso no.' },
      { tipo: 'testo', testo: 'Un campo di neve in automatico viene grigio. Cosa fai?', opz: ['Compenso a −1', 'Compenso a +1 o +2', 'Alzo la saturazione'], giusta: 1, perche: 'L’esposimetro riporta tutto verso un grigio medio. Se la scena è bianca, devi dirgli tu di schiarire.' }] },
    { id: 'em', nome: 'Missione: penombra', missione: 'Fotografa una persona o un oggetto in un luogo buio.', nota: 'Una lampada, una vetrina, la luce del frigorifero. Niente flash.', dati: [['ISO 800 o più', e => e.iso >= 800]], occhio: ['Il soggetto non è mosso', 'Il buio è rimasto buio'] }] },
  { nome: 'Inquadratura', frase: 'Decidere cosa resta fuori', lezioni: [
    { id: 'c1', nome: 'Dare un posto', es: [
      { tipo: 'quadro', testo: 'Metti il faro su un terzo del fotogramma.', nota: 'Trascina la scena. Anche uno zoom diverso può aiutare.', pan: 'faro', inizio: { x: 720, y: 440, z: 900, r: 0 }, prove: [['Faro intero', (v, q) => q('cima')[1] > .01 && q('base')[1] < .99, () => 'Il faro è tagliato o fuori dal bordo.'], ['Su una linea dei terzi', (v, q) => vicino(q('faro')[0], 1 / 3) || vicino(q('faro')[0], 2 / 3), () => 'Porta il faro su una delle due linee verticali della griglia.']] },
      { tipo: 'quadro', testo: 'Raddrizza la riva e toglila dal centro.', pan: 'barca', inizio: { x: 600, y: 410, z: 800, r: 6 }, prove: [['Riva dritta', v => Math.abs(v.r) <= .5, () => 'La riva pende ancora: usa l’inclinazione.'], ['Riva su un terzo', v => { const y = nelFotogramma([v.x, PANORAMI.barca.orizzonte], v)[1]; return vicino(y, 1 / 3) || vicino(y, 2 / 3); }, () => 'Dai più spazio agli alberi o all’acqua: scegli quale conta.']] },
      { tipo: 'testo', testo: 'La regola dei terzi va rispettata…', opz: ['sempre', 'quando aiuta ciò che vuoi dire', 'solo nei paesaggi'], giusta: 1, perche: 'È un punto di partenza. Il prossimo scatto la infrange apposta.' },
      { tipo: 'quadro', testo: 'Il ponte è simmetrico: sfrutta il centro.', pan: 'ponte', inizio: { x: 500, y: 430, z: 760, r: -3 }, prove: [['Ponte al centro', (v, q) => vicino(q('fuga')[0], .5, .02), () => 'Quasi simmetrico sembra un errore: centra il punto in cui si uniscono i binari.'], ['Orizzonte dritto', v => Math.abs(v.r) <= .5, () => 'La simmetria chiede un orizzonte perfettamente dritto.']] }] },
    { id: 'c2', nome: 'Togliere', es: [
      { tipo: 'quadro', testo: 'La barca va verso sinistra. Lasciale dove andare.', pan: 'barca', inizio: { x: 660, y: 400, z: 760, r: 0 }, prove: [['Barca intera', (v, q) => q('albero')[1] > .005 && q('scafo')[1] < .99, () => 'L’albero o lo scafo sono tagliati: allarga lo zoom o spostati in verticale.'], ['Spazio davanti alla prua', (v, q) => q('barca')[0] >= .57 && q('barca')[0] < .85, () => 'Serve più acqua davanti, a sinistra, che dietro.']] },
      { tipo: 'quadro', testo: 'Solo la lanterna: fai sparire le case e riempi il fotogramma.', pan: 'faro', inizio: { x: 600, y: 430, z: 1000, r: 0 }, prove: [['Case fuori', (v, q) => q('case')[1] > 1.02 || q('case')[0] < -.02, () => 'Le case si vedono ancora: spostati in alto o stringi.'], ['Lanterna grande', v => v.z <= 460, () => 'La lanterna è ancora piccola: stringi l’inquadratura.'], ['Lanterna intera', (v, q) => q('cima')[0] > .2 && q('cima')[0] < .8 && q('cima')[1] > .03 && q('cima')[1] < .6, () => 'La lanterna è tagliata: riportala verso il centro.']] },
      { tipo: 'testo', testo: 'Dalla testa del tuo soggetto sembra spuntare un palo. Qual è la soluzione migliore?', opz: ['Faccio un passo di lato', 'Lo tolgo dopo al computer', 'Uso il flash'], giusta: 0, perche: 'Un passo costa un secondo e cambia il rapporto fra soggetto e sfondo.' },
      { tipo: 'testo', testo: 'Vuoi un soggetto più grande con lo sfondo che resta ampio e lontano. Meglio…', opz: ['zoomare da dove sei', 'avvicinarti con un grandangolo'], giusta: 1, perche: 'La prospettiva dipende dalla distanza. Zoomare ingrandisce tutto insieme, avvicinarti cambia le proporzioni.' }] },
    { id: 'cm', nome: 'Missione: tre passi', missione: 'Fotografa lo stesso soggetto da tre punti diversi e scegli la foto migliore.', nota: 'In piedi, in ginocchio, da vicinissimo. Carica solo quella che tieni.', dati: [], occhio: ['Ho davvero scattato da tre punti diversi', 'So dire perché le altre due sono più deboli', 'Ho controllato i quattro bordi'] }] },
  { nome: 'Luce', frase: 'Da dove viene e quanto è grande', lezioni: [
    { id: 'l1', nome: 'Direzione', es: [
      { tipo: 'luce', testo: 'Dividi il volto a metà: un lato illuminato, l’altro in ombra.', inizio: { az: 0, el: 20, dim: 1 }, prove: [['Luce laterale', l => Math.abs(l.az) >= 75 && Math.abs(l.az) <= 105, () => 'Porta la lampada di fianco, vicino a 90°.'], ['Non troppo alta', l => l.el <= 35, () => 'Abbassala: dall’alto scava le orbite.']] },
      { tipo: 'luce', testo: 'Cerca la luce Rembrandt: un triangolo chiaro sulla guancia in ombra.', nota: 'L’ombra del naso deve toccare quella della guancia.', inizio: { az: 90, el: 0, dim: 1 }, prove: [['Di tre quarti', l => Math.abs(l.az) >= 35 && Math.abs(l.az) <= 57, () => 'Cerca un punto a metà fra frontale e laterale.'], ['Dall’alto', l => l.el >= 38 && l.el <= 52, l => l.el < 38 ? 'Alza la lampada: l’ombra del naso deve scendere.' : 'È troppo alta: gli occhi spariscono.'], ['Ombra leggibile', l => l.dim <= 2, () => 'Con una sorgente così grande il triangolo si scioglie: rimpiccioliscila.']] },
      { tipo: 'luce', testo: 'Lascia solo un contorno luminoso.', inizio: { az: 40, el: 20, dim: 1 }, prove: [['Luce da dietro', l => Math.abs(l.az) >= 135, () => 'Porta la lampada dietro la testa.']] },
      { tipo: 'testo', testo: 'Vuoi far risaltare la trama di un muro di pietra. La luce arriva…', opz: ['frontale', 'radente, di lato'], giusta: 1, perche: 'Radente, ogni sporgenza proietta la sua ombra. Frontale, le ombre si nascondono dietro la pietra.' }] },
    { id: 'l2', nome: 'Morbidezza', es: [
      { tipo: 'luce', testo: 'Ritratto morbido: ombre che sfumano, volto ancora modellato.', inizio: { az: 0, el: 20, dim: 0 }, prove: [['Sorgente grande', l => l.dim >= 3, () => 'Ingrandisci la sorgente: è la dimensione a sfumare le ombre.'], ['Volto modellato', l => Math.abs(l.az) >= 25 && Math.abs(l.az) <= 75, () => 'Frontale appiattisce, laterale divide: cerca il mezzo.']] },
      { tipo: 'testo', testo: 'Il sole è enorme. Perché a mezzogiorno fa ombre dure?', opz: ['Perché è molto potente', 'Perché visto da qui è piccolo', 'Perché è giallo'], giusta: 1, perche: 'Conta quanto è grande vista dal soggetto. Il sole occupa mezzo grado, un cielo coperto tutto il cielo.' },
      { tipo: 'testo', testo: 'Per ammorbidire la luce di un softbox devi…', opz: ['avvicinarlo', 'allontanarlo', 'abbassare la potenza'], giusta: 0, perche: 'Da vicino appare più grande. Allontanandolo diventa un punto, e le ombre tornano nette.' },
      { tipo: 'luce', testo: 'Drammatico: di lato e con ombre nette.', inizio: { az: 20, el: 30, dim: 4 }, prove: [['Di lato', l => Math.abs(l.az) >= 70 && Math.abs(l.az) <= 110, () => 'Sposta la lampada di fianco.'], ['Ombre nette', l => l.dim <= 1, () => 'La sorgente è troppo grande: rimpiccioliscila.']] }] },
    { id: 'lm', nome: 'Missione: finestra', missione: 'Fai un ritratto alla luce di una sola finestra.', nota: 'Spegni tutto il resto. Fai girare la persona, non spostarti tu.', dati: [], occhio: ['Una sola sorgente di luce', 'Si capisce da dove arriva', 'Ho provato almeno due angoli'] }] }
];
const LEZIONI = UNITA.flatMap(u => u.lezioni.map(l => ({ ...l, unita: u.nome })));
const ESERCIZI = Object.fromEntries(LEZIONI.flatMap(l => (l.es || []).map((e, i) => [`${l.id}:${i}`, e])));
// Uno scatto per unità: la prima che non riesce è il punto di partenza.
const INGRESSO = ['t1:1', 'd1:2', 'e1:2', 'c1:0', 'l1:1'];

const scenaDi = e => e.sc || { ...SCENE[e.scena], ...(e.treppiede && { treppiede: true }), ...e.cambia };
const LIBERE = { S: ['t'], A: ['a', 'iso'], M: ['t', 'a', 'iso'] };
const libere = e => e.leve || LIBERE[e.modo];
function controlla(e, s) {
  let arg;
  if (e.tipo === 'scatto') arg = [misura(scenaDi(e), automatico(scenaDi(e), s, e.modo))];
  if (e.tipo === 'quadro') arg = [s, n => nelFotogramma(PANORAMI[e.pan].punti[n], s)];
  if (e.tipo === 'luce' || e.tipo === 'grade') arg = [s];
  return e.prove.map(([nome, ok, aiuto]) => { const v = ok(...arg); return { nome, ok: v, aiuto: v ? '' : aiuto(...arg) }; });
}
// Cerca una soluzione per tentativi: serve al pulsante di aiuto e ai test.
function risolvi(e) {
  if (e.bersaglio || e.soluzione) return e.bersaglio || e.soluzione;
  const prova = s => controlla(e, s).every(c => c.ok);
  if (e.tipo === 'scatto') {
    const sc = scenaDi(e), v = (n, da, a) => !libere(e).includes(n) ? [e.inizio?.[n]] : Array.from({ length: a - da + 1 }, (_, i) => da + i);
    for (const d of v('d', 0, sc.distanze?.length - 1)) for (const f of v('f', ...(sc.focali || [0, 0]))) for (const iso of v('iso', 0, 7)) for (const a of v('a', 0, 8)) for (const t of v('t', 0, 12))
      if (prova({ a, t, iso, f, d })) return automatico(sc, { a, t, iso, f, d }, e.modo);
  }
  if (e.tipo === 'luce') for (let dim = 0; dim < 5; dim++) for (let el = 45; el >= -20; el -= 5) for (let az = 0; az <= 180; az += 5) if (prova({ az, el, dim })) return { az, el, dim };
  if (e.tipo === 'quadro') for (const z of [e.inizio.z, 900, 700, 440]) for (let y = 300; y <= 620; y += 10) for (let x = 250; x <= 1000; x += 10) if (prova(dentroPanorama(PANORAMI[e.pan], { x, y, z, r: 0 }))) return dentroPanorama(PANORAMI[e.pan], { x, y, z, r: 0 });
  return null;
}
