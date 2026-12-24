// Color grading: le stesse curve servono all'anteprima (filtro SVG), al salvataggio (pixel) e ai test.
const VOCI = {
  temp: ['Temperatura', 'fredda', 'calda'], tinta: ['Tinta', 'verde', 'magenta'], contr: ['Contrasto', 'morbido', 'forte'], sat: ['Saturazione', 'spenta', 'accesa'],
  neri: ['Neri sollevati', '', 'slavati'], ombre: ['Colore nelle ombre', 'blu-verde', 'arancio'], luci: ['Colore nelle luci', 'blu-verde', 'arancio']
};
const NEUTRA = Object.fromEntries(Object.keys(VOCI).map(k => [k, 0]));
const minimo = k => k === 'neri' ? 0 : -100;
const somma = (a, b) => Object.fromEntries(Object.keys(VOCI).map(k => [k, (a?.[k] || 0) + (b?.[k] || 0)]));
const dico = (k, v) => v ? `${v > 0 ? '+' : '−'}${Math.abs(v)} ${VOCI[k][v > 0 ? 2 : 1]}` : '0';
const ARANCIO = [.16, .03, -.16]; // il blu-verde è il suo opposto

// Valore d'uscita di un canale (0 rosso, 1 verde, 2 blu) dopo la saturazione.
function curva(p, canale, v) {
  const t = p.temp / 100, m = p.tinta / 100, c = p.contr / 100, chiudi = x => Math.min(1, Math.max(0, x));
  v = chiudi(v * [1 + .28 * t + .08 * m, 1 - .2 * m, 1 - .34 * t + .08 * m][canale]);
  v = c > 0 ? v + (v * v * (3 - 2 * v) - v) * c * 1.3 : v + (.5 + (v - .5) * .4 - v) * -c;
  v = chiudi(v); const alza = .24 * p.neri / 100; v = alza + (1 - alza) * v;
  return chiudi(v + ARANCIO[canale] * (p.ombre / 100 * (1 - v) ** 2 + p.luci / 100 * v * v));
}
const PASSI = 32, tabella = (p, canale) => Array.from({ length: PASSI + 1 }, (_, i) => curva(p, canale, i / PASSI));
const matrice = s => [.213 + .787 * s, .715 - .715 * s, .072 - .072 * s, .213 - .213 * s, .715 + .285 * s, .072 - .072 * s, .213 - .213 * s, .715 - .715 * s, .072 + .928 * s];
// Applica la ricetta ai pixel: serve solo per salvare.
function sviluppaPixel(d, p) {
  const m = matrice(1 + p.sat / 100), T = [0, 1, 2].map(c => tabella(p, c)), leggi = (t, v) => { v = Math.min(1, Math.max(0, v)) * PASSI; const i = Math.min(PASSI - 1, Math.floor(v)); return t[i] + (t[i + 1] - t[i]) * (v - i); };
  for (let i = 0; i < d.length; i += 4) { const r = d[i] / 255, g = d[i + 1] / 255, b = d[i + 2] / 255; for (let c = 0; c < 3; c++) d[i + c] = Math.round(255 * leggi(T[c], m[c * 3] * r + m[c * 3 + 1] * g + m[c * 3 + 2] * b)); }
  return d;
}

const RICETTE = [
  { nome: 'Neutra', p: {}, perche: 'Il punto di partenza. Prima di colorare, i grigi devono essere grigi.' },
  { nome: 'Pellicola', p: { neri: 50, contr: 10, sat: -30, luci: 20 }, perche: 'Neri che non arrivano al nero e colori un po’ spenti: sembra una stampa di anni fa.' },
  { nome: 'Arancio e blu', p: { ombre: -60, luci: 50, contr: 20 }, perche: 'Ombre fredde e luci calde sono quasi opposte. Il soggetto illuminato si stacca dal fondo.' },
  { nome: 'Notte fredda', p: { temp: -40, ombre: -40, contr: 20, sat: -30 }, perche: 'Freddo e poco colore: silenzio, distanza, tensione.' },
  { nome: 'Estate', p: { temp: 30, neri: 20, luci: 30, sat: 10 }, perche: 'Luci calde e neri leggeri: sembra un ricordo, non una cronaca.' },
  { nome: 'Bianco e nero caldo', p: { sat: -100, contr: 30, ombre: 30, luci: 20 }, perche: 'Senza colore restano forme e luce. Il tono caldo toglie la freddezza.' }
];

const fra = (k, a, b, basso, alto) => [VOCI[k][0], s => s[k] >= a && s[k] <= b, s => s[k] < a ? basso : alto];
const copiaStile = (testo, nota, img, bersaglio) => ({
  tipo: 'grade', testo, nota, img, bersaglio: { ...NEUTRA, ...bersaglio }, leve: Object.keys(bersaglio), inizio: { ...NEUTRA },
  prove: Object.keys(bersaglio).map(k => [VOCI[k][0], s => Math.abs(s[k] - bersaglio[k]) <= 20, s => k === 'neri' ? s.neri < bersaglio.neri ? 'Nella foto da copiare i neri sono più grigi: alza.' : 'Hai slavato troppo i neri: abbassa.'
    : `Vai più verso ${s[k] < bersaglio[k] ? VERSO[k][1] : VERSO[k][0]}.`])
});
const VERSO = { temp: ['il freddo', 'il caldo'], tinta: ['il verde', 'il magenta'], contr: ['il morbido', 'il contrasto forte'], sat: ['colori spenti', 'colori accesi'], ombre: ['il blu-verde', 'l’arancio'], luci: ['il blu-verde', 'l’arancio'] };
const regola = (testo, nota, img, leve, soluzione, prove, base) => ({ tipo: 'grade', testo, nota, img, leve, base, inizio: { ...NEUTRA }, soluzione: { ...NEUTRA, ...soluzione }, prove });
const chiedi = (testo, opz, giusta, perche) => ({ tipo: 'testo', testo, opz, giusta, perche });

const COPERTINE_GRADE = { g1: 'mani', g2: 'pali', g3: 'strisce', g4: 'crepes', g5: 'salvagente' };
UNITA.push({ nome: 'Color grading', frase: 'Prima correggi il colore, poi gli fai dire qualcosa', lezioni: [
  { id: 'g1', nome: 'Correggere', es: [
    regola('È troppo gialla. Riportala neutra.', 'Cerca qualcosa che dovrebbe essere bianco o grigio, come la tovaglia, e guarda solo quello.', 'mani', ['temp'], { temp: -60 }, [fra('temp', -75, -45, 'Ora è troppo fredda: torna un po’ verso il caldo.', 'È ancora gialla: vai più verso il freddo.')], { temp: 60 }),
    chiedi('In che ordine lavori sul colore?', ['Prima lo stile, poi la correzione', 'Prima correggo, poi creo lo stile', 'È uguale, il risultato non cambia'], 1, 'Se parti da una foto già gialla, ogni stile la sposta in modo diverso. Con i grigi a posto la stessa ricetta funziona su tutta la serie.'),
    regola('Il cielo è diventato verde. Riportalo al suo grigio-azzurro.', 'La temperatura va dal blu al giallo, la tinta dal verde al magenta. Servono tutte e due.', 'cigni', ['temp', 'tinta'], { temp: 40, tinta: 60 }, [fra('temp', 20, 60, 'È ancora troppo fredda: scaldala.', 'L’hai scaldata troppo.'), fra('tinta', 40, 80, 'C’è ancora verde: vai verso il magenta.', 'Ora è rosa: torna verso il verde.')], { temp: -40, tinta: -60 }),
    chiedi('Un tramonto è arancione. Lo riporti a grigio neutro?', ['Sì, il bilanciamento viene prima', 'Sì, poi aggiungo di nuovo l’arancio alla fine', 'No, quel colore è la luce della scena'], 2, 'Correggi gli errori, non la luce. Il giallo di una lampadina in cucina spesso disturba, quello di un tramonto è il motivo della foto.')] },
  { id: 'g2', nome: 'Contrasto e neri', es: [
    regola('Dalle un’aria da pellicola.', 'Neri che diventano grigi, colori un po’ spenti, contrasto non forte.', 'surf', ['contr', 'sat', 'neri'], { neri: 50, sat: -30 }, [fra('neri', 30, 70, 'I neri sono ancora pieni: sollevali.', 'Così sembra nebbia: abbassa i neri sollevati.'), fra('sat', -50, -10, 'I colori sono quasi spariti: ridanne un po’.', 'I colori sono ancora pieni: spegnili un poco.'), fra('contr', -30, 20, 'È troppo morbida: ridà un po’ di contrasto.', 'Il contrasto forte cancella l’effetto: abbassalo.')]),
    chiedi('Alzi molto il contrasto. Che cosa succede di solito ai colori?', ['Sembrano più accesi', 'Sembrano più spenti', 'Diventano più freddi'], 0, 'La curva allontana fra loro rosso, verde e blu, quindi il colore cresce. Per questo dopo il contrasto spesso si abbassa la saturazione.'),
    regola('Rendi il mare minaccioso.', 'Contrasto forte e colori spenti, ma i neri devono restare neri.', 'pali', ['contr', 'sat', 'neri'], { contr: 60, sat: -50 }, [fra('contr', 40, 90, 'Serve più contrasto.', 'Troppo: nuvole e rocce perdono i dettagli.'), fra('sat', -80, -30, 'Un filo di colore deve restare.', 'Il mare è ancora da cartolina: spegni i colori.'), fra('neri', 0, 10, '', 'Neri slavati tolgono peso: riportali giù.')]),
    chiedi('Vuoi più colore nel paesaggio, ma senza pelle arancione. Che cosa usi?', ['La temperatura, verso il caldo', 'La saturazione, su tutta la foto', 'La vividezza, su tutta la foto'], 2, 'In molti programmi la vividezza alza soprattutto i colori deboli e va piano sui toni della pelle. La saturazione alza tutto allo stesso modo.')] },
  { id: 'g3', nome: 'Due tinte', es: [
    chiedi('Perché ombre blu-verdi e luci arancio funzionano spesso?', ['Sono i colori più luminosi che uno schermo può mostrare', 'Sono quasi opposti, e la pelle è vicina all’arancio', 'Nascondono il rumore nelle zone più scure'], 1, 'Colori opposti si accendono a vicenda. La persona, più calda, si stacca dal fondo freddo. Proprio perché funziona, è anche molto usato.'),
    regola('Ombre fredde, luci calde.', 'È lo stile di tanti film. Colora le due parti senza spostare tutta la foto.', 'strisce', ['temp', 'ombre', 'luci'], { ombre: -50, luci: 40 }, [fra('ombre', -80, -30, 'Le ombre sono diventate irreali: torna indietro.', 'Le ombre non sono ancora fredde: verso il blu-verde.'), fra('luci', 20, 70, 'Scalda di più le luci.', 'Le luci sono diventate arancione puro: riduci.'), fra('temp', -20, 20, 'La temperatura raffredda anche le luci: riportala vicino a zero.', 'La temperatura scalda anche le ombre: riportala vicino a zero.')]),
    regola('Fai sentire freddo in questo garage.', 'Tutta la foto fredda, ombre ancora di più, pochi colori.', 'maggiolino', ['temp', 'sat', 'ombre'], { temp: -40, ombre: -50, sat: -30 }, [fra('temp', -70, -20, 'Sembra un filtro blu: torna un po’ indietro.', 'È ancora calda: abbassa la temperatura.'), fra('ombre', -80, -30, 'Troppo: il nero non si riconosce più.', 'Spingi le ombre verso il blu-verde.'), fra('sat', -60, -10, 'Senza colore il freddo non si sente: ridanne un po’.', 'I colori accesi scaldano l’atmosfera: spegnili un poco.')]),
    regola('Bianco e nero, ma caldo.', 'Togli tutto il colore, poi aggiungine un velo.', 'telefono', ['sat', 'ombre', 'luci'], { sat: -100, ombre: 30, luci: 20 }, [fra('sat', -100, -90, '', 'C’è ancora colore: porta la saturazione al minimo.'), fra('ombre', 10, 60, 'Aggiungi arancio nelle ombre.', 'Così è marrone: ne basta un velo.'), fra('luci', 10, 50, 'Scalda appena anche le luci.', 'La carta non è così gialla: riduci.')])] },
  { id: 'g4', nome: 'Copia uno stile', es: [
    chiedi('Vuoi copiare lo stile di una foto. Che cosa guardi per prima cosa?', ['Il colore di ombre e luci', 'Il nome del filtro che è stato usato', 'La marca della macchina e dell’obiettivo'], 0, 'Copri il soggetto e guarda solo una zona scura e una chiara. Di che colore sono? Il nero è davvero nero? Da lì ricostruisci quasi tutto.'),
    copiaStile('Copia questo stile: tre cursori.', 'A destra la foto da copiare. Parti dai neri.', 'terrazza', { temp: 40, sat: -40, neri: 50 }),
    copiaStile('Ora due tinte e contrasto.', 'Guarda il bianco del piatto e il buio del tavolo.', 'crepes', { contr: 40, ombre: -60, luci: 50 }),
    copiaStile('Quattro cursori insieme.', 'Sistema prima temperatura e neri, poi i dettagli.', 'panchina', { temp: -40, contr: 30, sat: -50, neri: 40 })] },
  { id: 'g5', nome: 'Lo stile giusto', es: [
    regola('Un forno vuole ciambelle invitanti.', 'Un po’ più calde e un po’ più vive, ma credibili. Niente neri slavati.', 'ciambelle', ['temp', 'sat', 'neri'], { temp: 20, sat: 20 }, [fra('temp', 10, 40, 'Scaldale un poco: il freddo toglie l’appetito.', 'La glassa bianca è diventata gialla: riduci.'), fra('sat', 10, 40, 'Un filo di colore in più.', 'Sembrano di plastica: abbassa la saturazione.'), fra('neri', 0, 10, '', 'Neri slavati spengono il cioccolato: riportali giù.')]),
    regola('Un ricordo d’estate, non una pubblicità.', 'Luci calde, neri leggeri, colori mai più accesi di così.', 'salvagente', ['sat', 'neri', 'luci'], { neri: 30, luci: 40, sat: -10 }, [fra('luci', 20, 70, 'Scalda le luci.', 'Il mare è diventato giallo: riduci.'), fra('neri', 20, 60, 'Solleva i neri: i ricordi non hanno neri pieni.', 'Così sembra nebbia: abbassali.'), fra('sat', -40, 0, 'L’arancione del salvagente deve restare: ridagli colore.', 'Così torna una pubblicità: abbassa la saturazione.')]),
    chiedi('Dieci foto della stessa giornata. Come le colori?', ['Uno stile diverso per ognuna', 'Una ricetta sola, poi piccoli ritocchi', 'La ricetta automatica, foto per foto'], 1, 'Una serie si riconosce dal colore. Se cambia a ogni foto, chi guarda nota i filtri e non le immagini.'),
    chiedi('Come capisci se hai esagerato?', ['Guardo se i colori sono tutti ben accesi', 'Chiedo al programma il valore consigliato', 'Faccio una pausa, poi confronto'], 2, 'L’occhio si abitua in pochi minuti. Dopo una pausa l’eccesso salta fuori. Un trucco: fermati quando ti piace, poi torna indietro di un terzo.')] },
  { id: 'gm', nome: 'Laboratorio: una foto tua', laboratorio: true }] });

for (const l of UNITA.at(-1).lezioni) { LEZIONI.push({ ...l, unita: 'Color grading' }); (l.es || []).forEach((e, i) => { ESERCIZI[`${l.id}:${i}`] = e; }); }

// Schermate: esercizio con i cursori e laboratorio libero. app.js passa gli strumenti condivisi.
function schermateGrading({ $, dati, salva, giocato, mostra, testata, segna, esito, imposta, casa, SI, NO, AVANTI }) {
  let conta = 0;
  // Un filtro SVG per ogni immagine: funziona anche aprendo il gioco da file, dove i pixel non si possono leggere.
  function filtro(cv, p) {
    let s = cv.nextElementSibling; if (!s?.classList.contains('ricetta')) { cv.insertAdjacentHTML('afterend', `<svg class="ricetta" width="0" height="0" aria-hidden="true"><filter id="ric${++conta}" color-interpolation-filters="sRGB" x="0" y="0" width="100%" height="100%"></filter></svg>`); s = cv.nextElementSibling; }
    const f = s.firstElementChild;
    f.innerHTML = `<feColorMatrix type="saturate" values="${1 + p.sat / 100}"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${tabella(p, i).map(v => v.toFixed(4)).join(' ')}"/>`).join('')}</feComponentTransfer>`;
    cv.style.filter = `url(#${f.id})`;
  }
  const tela = (cv, im, max = 900) => { const z = Math.min(1, max / Math.max(im.naturalWidth || im.width, im.naturalHeight || im.height)); cv.width = Math.round((im.naturalWidth || im.width) * z); cv.height = Math.round((im.naturalHeight || im.height) * z); cv.getContext('2d', { willReadFrequently: true }).drawImage(im, 0, 0, cv.width, cv.height); };
  const leva = k => `<div class="leva"><label for="l-${k}">${VOCI[k][0]}<output id="v-${k}"></output></label><div><button data-d="${k}" data-v="-10" aria-label="${VOCI[k][0]}: meno">−</button><input type="range" id="l-${k}" min="${minimo(k)}" max="100" step="10"><button data-d="${k}" data-v="10" aria-label="${VOCI[k][0]}: più">+</button></div></div>`;
  function aggiorna(leve, s) { for (const k of leve) { const r = $('#l-' + k); r.value = s[k]; r.setAttribute('aria-valuetext', dico(k, s[k])); $('#v-' + k).textContent = dico(k, s[k]); } }
  const limita = (k, v) => Math.min(100, Math.max(minimo(k), v));
  // Immagine già colorata, ritagliata 3:2. Se il browser non lascia leggere i pixel restituisce ''.
  function stampa(cv, p, w, h) {
    try { const m = document.createElement('canvas'), x = m.getContext('2d'); m.width = w; m.height = h; const z = Math.max(w / cv.width, h / cv.height); x.drawImage(cv, (w - cv.width * z) / 2, (h - cv.height * z) / 2, cv.width * z, cv.height * z); const d = x.getImageData(0, 0, w, h); sviluppaPixel(d.data, p); x.putImageData(d, 0, 0); return m.toDataURL('image/jpeg', .85); } catch { return ''; }
  }
  const prima = `<button class="btn piano" id="prima" aria-pressed="false">Mostra com’era</button>`;

  function esercizio(k, e) {
    let s = { ...e.inizio }, vivo = true, falliti = 0, com = false; const piena = q => somma(e.base, q);
    $('#area').innerHTML = `<div class="macchina"><div class="tavolo ${e.bersaglio ? 'doppio' : ''}"><figure><div><canvas class="mia" role="img" aria-label="La tua versione"></canvas></div>${e.bersaglio ? '<figcaption>La tua</figcaption>' : ''}</figure>${e.bersaglio ? '<figure><div><canvas class="meta" role="img" aria-label="Lo stile da copiare"></canvas></div><figcaption>Da copiare</figcaption></figure>' : ''}</div>
    <div class="leve">${e.leve.map(leva).join('')}${prima}<button class="btn rosso scatta" data-fa="scatta">Controlla</button></div></div><div class="tentativi" hidden><h3>I tuoi tentativi</h3><div class="pellicola"></div></div>`;
    const cv = $('.mia'), im = new Image();
    const disegna = () => { if (!cv.isConnected) return; aggiorna(e.leve, s); filtro(cv, com ? piena(e.inizio) : piena(s)); };
    const cambia = n => { if (!vivo) return; s = { ...s, ...n }; if (com) commuta(); $('#esito').innerHTML = ''; disegna(); };
    const commuta = () => { com = !com; $('#prima').setAttribute('aria-pressed', com); $('#prima').textContent = com ? 'Torna alla tua' : 'Mostra com’era'; disegna(); };
    im.onload = () => { if (!cv.isConnected) return; tela(cv, im); if (e.bersaglio) { tela($('.meta'), im); filtro($('.meta'), piena(e.bersaglio)); } disegna(); }; im.src = `foto/${e.img}.jpg`;
    for (const n of e.leve) $('#l-' + n).oninput = ev => cambia({ [n]: +ev.target.value });
    $('#prima').onclick = commuta;
    function prova(aiutato) {
      if (!vivo) return; if (com) commuta(); disegna();
      const c = controlla(e, s), ok = c.every(x => x.ok), lista = `<ul>${c.map(x => `<li class="prova">${x.ok ? SI : NO}<span>${x.ok ? x.nome : x.aiuto}</span></li>`).join('')}</ul>`;
      if (!aiutato) segna(k, ok);
      if (ok) { vivo = false; $('.leve').inert = true; imposta({ foto: stampa(cv, piena(s), 360, 240) }); return esito(true, aiutato ? 'Ecco una soluzione' : 'Buon colore', lista, AVANTI); }
      falliti++; $('.tentativi').hidden = false;
      $('.tentativi .pellicola').insertAdjacentHTML('afterbegin', `<figure><div class="prova-colore"><canvas></canvas></div><figcaption>${e.leve.map(n => `${VOCI[n][0]} ${dico(n, s[n])}`).join(', ')}</figcaption></figure>`);
      const m = $('.tentativi canvas'); tela(m, cv, 240); filtro(m, piena(s));
      esito(false, 'Non ancora', lista, `${falliti > 2 ? '<button class="btn piano" data-fa="aiuto">Mostrami una soluzione</button>' : ''}<button class="btn" data-fa="riprova">Correggi e riprova</button>`);
    }
    imposta({ azioni: { scatta: () => prova(false), riprova: () => { cambia({}); $('.leve input').focus({ preventScroll: true }); $('.macchina').scrollIntoView({ block: 'nearest' }); }, aiuto: () => { s = { ...risolvi(e) }; prova(true); }, leva: (n, d) => cambia({ [n]: limita(n, s[n] + d) }) } });
    aggiorna(e.leve, s);
  }

  function laboratorio() {
    let s = { ...NEUTRA }, mia = false, com = false, lavoro = 0, grande = null; const leve = Object.keys(VOCI);
    mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo"><h2 tabindex="-1">Laboratorio di color grading</h2><p class="spiega">Carica una foto tua e trova il suo colore. Resta sul tuo dispositivo.</p>
    <div class="modulo"><input type="file" id="file" accept="image/jpeg,image/png,image/webp" aria-label="Scegli una foto"><p id="avviso" class="male" aria-live="polite"></p></div>
    <div class="ricette" role="group" aria-label="Ricette">${RICETTE.map((r, i) => `<button class="btn piano" data-r="${i}">${r.nome}</button>`).join('')}</div><p id="perche" class="spiega" aria-live="polite">Parti da una ricetta, poi togli quello che non serve.</p>
    <div class="macchina"><div class="tavolo"><figure><div><canvas class="mia" role="img" aria-label="La foto con il colore attuale"></canvas></div></figure></div><div class="leve">${leve.map(leva).join('')}${prima}</div></div>
    <div class="az lab"><button class="btn rosso" id="appendi" disabled>Appendi al provino</button><button class="btn piano" id="salva" disabled>Salva la foto</button></div><p class="nota" id="quale">Per ora lavori su una foto di prova. Per salvare o appendere serve una foto tua.</p></div></div>`, 'h2');
    const cv = $('.mia'), disegna = () => { if (!cv.isConnected) return; aggiorna(leve, s); filtro(cv, com ? NEUTRA : s); };
    const commuta = () => { com = !com; $('#prima').setAttribute('aria-pressed', com); $('#prima').textContent = com ? 'Torna alla tua' : 'Mostra com’era'; disegna(); };
    const cambia = n => { s = { ...s, ...n }; if (com) commuta(); disegna(); };
    imposta({ azioni: { leva: (n, d) => cambia({ [n]: limita(n, s[n] + d) }) } }, true);
    const im = new Image(); im.onload = () => { if (cv.isConnected && !mia) { tela(cv, im); disegna(); } }; im.src = 'foto/telefono.jpg';
    for (const n of leve) $('#l-' + n).oninput = ev => cambia({ [n]: +ev.target.value });
    $('#prima').onclick = commuta; disegna();
    $('.ricette').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; const r = RICETTE[b.dataset.r]; cambia({ ...NEUTRA, ...r.p }); $('#perche').textContent = r.perche; };
    $('#file').onchange = async ev => {
      const f = ev.target.files[0], mio = ++lavoro; if (!f) return; const url = URL.createObjectURL(f), foto = new Image(); foto.src = url;
      try { await foto.decode(); if (mio !== lavoro || !cv.isConnected) return; grande = document.createElement('canvas'); tela(grande, foto, 3000); tela(cv, grande); mia = true; $('#avviso').textContent = ''; $('#quale').textContent = 'La copia salvata ha il lato lungo di 3000 pixel al massimo e non contiene i dati di scatto.'; $('#appendi').disabled = $('#salva').disabled = false; disegna(); }
      catch { if (mio === lavoro && cv.isConnected) $('#avviso').textContent = 'Il browser non riesce ad aprire questo file. Esporta la foto in JPEG e riprova.'; } finally { URL.revokeObjectURL(url); }
    };
    $('#appendi').onclick = () => { if (!dati.fatte.gm) dati.punti += 50; dati.fatte.gm = { stelle: 3, foto: stampa(cv, s, 360, 240) }; giocato(); salva(); casa(); };
    $('#salva').onclick = () => {
      const m = document.createElement('canvas'), x = m.getContext('2d'); m.width = grande.width; m.height = grande.height; x.drawImage(grande, 0, 0); const d = x.getImageData(0, 0, m.width, m.height); sviluppaPixel(d.data, s); x.putImageData(d, 0, 0);
      m.toBlob(b => { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = 'provino-color-grading.jpg'; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000); }, 'image/jpeg', .92);
    };
  }
  return { esercizio, laboratorio };
}
