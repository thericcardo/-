// L'occhio: cinque foto al giorno, uguali per tutti. Una versione è buona, due sono state rovinate apposta:
// la risposta giusta non dipende dai gusti, perché il difetto lo aggiunge il gioco.
const GIORNI_GIRO = 12, GRADI_OCCHIO = 5;
// Per ogni difetto: nome, spiegazione e cinque intensità, dalla più evidente alla più sottile.
const DIFETTI = {
  storta: { nome: 'È storta', perche: 'Cerca una riga che dovrebbe essere dritta: un orizzonte, un muro, una ringhiera. Attiva la griglia nel mirino e controllala prima di scattare.', grado: [5, 4, 3.2, 2.5, 1.9] },
  bordo: { nome: 'Il bordo taglia il soggetto', perche: 'Prima di scattare fai il giro dei quattro bordi con lo sguardo. Se il soggetto ne tocca uno, fai mezzo passo indietro.', grado: [.36, .29, .23, .18, .14] },
  chiara: { nome: 'È troppo chiara', perche: 'Guarda le zone più luminose: hanno perso i dettagli. Togli un po’ di esposizione, le ombre si recuperano meglio delle luci.', grado: [1.9, 1.7, 1.52, 1.4, 1.3] },
  scura: { nome: 'È troppo scura', perche: 'Le ombre si sono chiuse e il soggetto pesa meno. Alza l’esposizione finché le ombre tornano leggibili.', grado: [.42, .5, .58, .65, .72] },
  calda: { nome: 'Ha una dominante gialla', perche: 'Guarda i bianchi e i grigi: tendono al giallo. Succede con le lampadine, e si corregge con il bilanciamento del bianco.', grado: [.75, .6, .48, .38, .3] },
  fredda: { nome: 'Ha una dominante blu', perche: 'Guarda i bianchi e i grigi: tendono al blu. Succede all’ombra, e si corregge con il bilanciamento del bianco.', grado: [.75, .6, .48, .38, .3] },
  satura: { nome: 'I colori sono troppo accesi', perche: 'Se tutti i colori gridano, nessuno comanda. Quando aggiungi saturazione, fermati e poi torna indietro di metà.', grado: [3, 2.5, 2.1, 1.85, 1.65] },
  piatta: { nome: 'Ha poco contrasto', perche: 'Manca un nero vero e manca un bianco vero, quindi le forme si staccano poco. Capita con il cielo coperto o l’obiettivo sporco.', grado: [.42, .5, .58, .65, .71] },
  sfocata: { nome: 'Non è a fuoco', perche: 'Cerca il dettaglio più fine, come un occhio o una scritta: è morbido. Tocca il soggetto sullo schermo e tieni fermo il telefono.', grado: [2.6, 2, 1.6, 1.25, 1] }
};
// Difetti che si somigliano: mai insieme fra le risposte.
const SIMILI = [['chiara', 'piatta'], ['scura', 'piatta'], ['satura', 'calda'], ['chiara', 'calda'], ['scura', 'fredda']];
const simili = (a, b) => SIMILI.some(c => c.includes(a) && c.includes(b));
// s: il soggetto [x, y, w, h], se tagliarlo si nota; d: c'è una riga dritta; m: senza colori da alterare.
const INDIZI = {
  strisce: { s: [.49, .37, .1, .34], d: 1 }, vicolo: { s: [.46, .49, .07, .24] }, arco: { s: [.49, .62, .12, .18], d: 1, m: 1 },
  rosa: { s: [.06, .26, .88, .33] }, sashimi: { s: [.17, .05, .64, .92] }, terrazza: { s: [.35, .2, .46, .78] },
  tram: { s: [.37, .1, .63, .65], d: 1, m: 1 }, arancia: { s: [.3, .4, .28, .3] }, telefono: { s: [.1, .33, .72, .67], d: 1 },
  surf: { s: [.28, .34, .68, .28], d: 1 }, cigni: { s: [.07, .05, .79, .88] }, crepes: { s: [.12, .3, .59, .7] },
  cupola: { s: [.26, .08, .55, .72] }, salvagente: { s: [.15, .12, .48, .8], d: 1 }, spruzzi: { d: 1 }, tisana: { s: [.09, .05, .84, .85] },
  torta: { s: [.04, .2, .86, .77] }, maggiolino: { s: [.41, .41, .4, .34] }, pali: { d: 1 }, binari: { d: 1, m: 1 }, ponte: { m: 1 }, neve: { m: 1 },
  luna: { d: 1 }, eclissi: { d: 1 }, terra: { s: [.49, .45, .16, .13] }, alba: { s: [.08, .36, .16, .16], d: 1 }, persiane: { m: 1 },
  tordo: { s: [.18, .1, .82, .9] }, filanda: { s: [.51, .36, .15, .5], m: 1 }, organetto: { s: [.22, .3, .76, .6], d: 1, m: 1 }, transito: { m: 1 },
  passerella: { m: 1 }, barche: { d: 1, m: 1 }, stagno: { d: 1, m: 1 }, portale: { s: [.32, .52, .2, .34], d: 1, m: 1 }, fiume: { m: 1 },
  lunarossa: { s: [.24, .12, .41, .42], d: 1 }, brigantino: { d: 1, m: 1 }, julia: { s: [.32, .14, .36, .5], m: 1 }, alligatore: { s: [0, .38, .66, .3] },
  canton: { m: 1 }, farfalla: { s: [.43, .37, .13, .2] }, paralumi: { s: [.15, .3, .56, .63], m: 1 }, panchina: { s: [.31, .28, .64, .66], d: 1 },
  manifesti: { s: [.16, .34, .72, .54], m: 1 }, capolinea: { m: 1 }
};
// Difetti esclusi: in queste foto qualcuno potrebbe preferirli, quindi non sarebbero errori.
const ESCLUSI = {
  spruzzi: ['satura', 'calda', 'fredda'], alba: ['satura', 'calda', 'fredda', 'chiara', 'scura'], luna: ['satura', 'calda', 'fredda', 'chiara'], lunarossa: ['satura', 'calda', 'fredda', 'chiara'], lumini: ['calda', 'scura'],
  grotta: ['calda', 'fredda', 'satura'], arancia: ['calda', 'fredda', 'satura'], maggiolino: ['chiara', 'calda'], ombre: ['chiara', 'fredda', 'satura'], paracadute: ['fredda', 'satura'], eclissi: ['chiara', 'fredda'],
  terra: ['fredda', 'satura'], delta: ['fredda', 'satura'], ponteblu: ['fredda', 'satura'], torrazzo: ['chiara'], arco: ['chiara'], strisce: ['chiara', 'calda'], kitty: ['satura'], stagno: ['chiara'], telefono: ['calda', 'satura']
};
for (const f of FOTO_OCCHIO) { INDIZI[f.id] = { s: f.s, d: f.d }; ESCLUSI[f.id] = f.esclusi; }
const fotoOcchio = id => FOTO_OCCHIO.find(f => f.id === id) || { ...FOTO.find(f => f.id === id), file: id };
const dado = seme => () => { seme = seme + 0x6D2B79F5 | 0; let t = Math.imul(seme ^ seme >>> 15, 1 | seme); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const mescola = (v, r) => { v = [...v]; for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; };

// Finestra larga z che contiene il soggetto con un po' d'aria. Lo zoom cambia sempre, così non è un indizio.
const tiene = (s, z) => !s || s[2] + .06 <= z && s[3] + .06 <= z;
function finestra(s, z, r) {
  return [0, 1].map(k => {
    if (!s) return (1 - z) / 2;
    const min = Math.max(0, s[k] + s[k + 2] + .03 - z), max = Math.min(1 - z, s[k] - .03), a = Math.min(Math.max(0, min), 1 - z), b = Math.max(a, Math.min(max, 1 - z));
    return Math.min(b, Math.max(a, (1 - z) * (.35 + .3 * r())));
  }).concat(z, z);
}
// Sposta la finestra finché un lato entra nel soggetto. Nessun taglio dove il soggetto esce già dalla foto.
function tagli(s, p, r) {
  return mescola([[0, -1], [0, 1], [1, -1], [1, 1]], r).map(([k, verso]) => {
    const dentroPer = p * s[k + 2], j = 1 - k, spazio = verso < 0 ? s[k] : 1 - s[k] - s[k + 2]; if (spazio < .03) return null;
    const filo = verso < 0 ? s[k] + dentroPer : s[k] + s[k + 2] - dentroPer, z = Math.min(.74 + .12 * r(), verso < 0 ? 1 - filo : filo); if (z < .58) return null;
    const o = []; o[k] = verso < 0 ? filo : filo - z; o[j] = Math.min(1 - z, Math.max(0, s[j] + s[j + 2] / 2 - z / 2)); return [o[0], o[1], z, z];
  }).filter(Boolean);
}
function difettiDi(id) {
  const { s, d, m } = INDIZI[id] || {}, v = ['chiara', 'scura', 'piatta', 'sfocata'];
  if (!m) v.push('calda', 'fredda', 'satura'); if (d && tiene(s, .86)) v.push('storta'); if (s && tagli(s, .2, () => .5).length) v.push('bordo');
  return v.filter(x => !ESCLUSI[id]?.includes(x));
}
function versione(id, difetto, grado, r) {
  const { s } = INDIZI[id] || {}, forza = difetto && DIFETTI[difetto].grado[grado];
  if (difetto === 'bordo') { const [t] = tagli(s, forza, r); if (t) return { r: t, difetto }; }
  const z = tiene(s, .86) ? .84 + .06 * r() : .97 + .03 * r(), v = { r: finestra(s, tiene(s, z) ? z : 1, r), difetto: difetto || '' };
  if (difetto === 'storta') { v.gradi = forza * (r() < .5 ? -1 : 1); v.r = finestra(s, .97, r); } // raddrizzando i bordi si perde circa un decimo
  if (difetto === 'calda' || difetto === 'fredda') v.tinta = [difetto === 'calda' ? '#ffd98a' : '#9cc4ff', forza];
  v.filtro = { chiara: 'brightness', scura: 'brightness', satura: 'saturate', piatta: 'contrast', sfocata: 'blur' }[difetto] || '';
  if (v.filtro) v.filtro += `(${forza}${difetto === 'sfocata' ? 'px' : ''})`;
  return v;
}
const numeroGiorno = data => Math.round(Date.UTC(...data.split('-').map((x, i) => i === 1 ? x - 1 : +x)) / 864e5);
// Dal 23/12/2026: 12 giorni con le foto della sfida, poi 12 con quelle di "Leggere le foto".
// L'ordine è fisso: ognuna torna dopo 24 giorni, con difetti e difficoltà diversi.
function sfidaOcchio(data) {
  const n = numeroGiorno(data), blocco = Math.floor((n - numeroGiorno('2026-12-23')) / GIORNI_GIRO), nuove = blocco % 2 === 0;
  const da = (nuove ? n - numeroGiorno('2026-12-23') - blocco * GIORNI_GIRO : n % GIORNI_GIRO) * GRADI_OCCHIO, r = dado(n * 7919);
  return componi(mescola(mescola((nuove ? FOTO_OCCHIO : FOTO).map(f => f.id), dado(104729)).slice(da, da + GRADI_OCCHIO), r), r);
}
// Cinque foto, dalla più facile alla più difficile.
function componi(foto, r) {
  const usati = {};
  return foto.map((id, grado) => {
    const v = mescola(difettiDi(id), r), scelte = [], va = (a, b) => a !== b && !simili(a, b);
    // Due difetti e una terza risposta plausibile, che non si confondano fra loro. Prima quelli meno usati oggi.
    for (const a of v) for (const b of v) if (va(a, b)) { const c = v.find(x => va(x, a) && va(x, b)); if (c) scelte.push([a, b, c]); }
    const peso = ([a, b]) => (usati[a] || 0) + (usati[b] || 0), [a, b, c] = scelte.sort((x, y) => peso(x) - peso(y))[0];
    for (const x of [a, b]) usati[x] = (usati[x] || 0) + 1;
    const opz = mescola([versione(id, '', grado, r), versione(id, a, grado, r), versione(id, b, grado, r)], r), quale = r() < .5 ? a : b;
    return { id, opz, giusta: opz.findIndex(o => !o.difetto), cause: mescola([a, b, c], r), chiedi: opz.findIndex(o => o.difetto === quale) };
  });
}
// I punti di un giorno: 10 per aver scelto bene, 10 per il perché. Le medie dicono se si migliora.
const puntiOcchio = esiti => esiti.reduce((t, [a, b]) => t + (a ? 10 : 0) + (b ? 10 : 0), 0);
function andamento(storia, data) {
  const n = numeroGiorno(data), media = (a, b) => { const v = Object.entries(storia).filter(([g]) => { const d = n - numeroGiorno(g); return d >= a && d < b; }).map(x => x[1]); return v.length ? Math.round(v.reduce((t, x) => t + x, 0) / v.length) : null; };
  return { ora: media(0, 7), prima: media(7, 14), migliore: Math.max(0, ...Object.values(storia)) };
}
const puntoDebole = conti => { const v = Object.entries(conti).filter(([k, [, t]]) => DIFETTI[k] && t >= 3).map(([k, [ok, t]]) => [k, ok / t]).sort((a, b) => a[1] - b[1])[0]; return v && v[1] < .7 ? v[0] : ''; };
