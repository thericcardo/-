{
const vista = document.getElementById('vista'), $ = s => vista.querySelector(s), CHIAVE = 'provino-v1';
const VUOTO = { punti: 0, serie: 0, ultimo: '', fatte: {}, errori: [], partenza: null, mezzo: '', record: {}, delGiorno: null, muto: false, uscite: {}, lette: {}, sez: {}, occhio: {}, difetti: {}, occhioOra: null, duelli: {}, nome: '', giorni: [], primo: '', daPrima: false };
let dati = { ...VUOTO }, turno = null;
try { dati = { ...VUOTO, ...JSON.parse(localStorage.getItem(CHIAVE) || '{}') }; } catch { /* senza salvataggio si gioca lo stesso */ }
dati.errori = dati.errori.filter(k => ESERCIZI[k]); // via gli esercizi tolti da una versione all'altra
const salva = () => { try { localStorage.setItem(CHIAVE, JSON.stringify(dati)); } catch { /* idem */ } };
const giorno = d => new Date(Date.now() - d * 864e5).toLocaleDateString('sv');
function giocato() { segnaGiorno(dati, giorno(0)); if (dati.ultimo !== giorno(0)) { dati.serie = dati.ultimo === giorno(1) ? dati.serie + 1 : 1; dati.ultimo = giorno(0); } }

// L'otturatore si apre e si chiude dopo il tempo scelto: 1/15 e 1 s si distinguono a orecchio.
let audio;
function suona(note) {
  if (dati.muto) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume();
    for (const [quando, f, dur, vol] of note) {
      const t = audio.currentTime + quando, g = audio.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); g.connect(audio.destination); let n;
      if (f) { n = audio.createOscillator(); n.type = 'triangle'; n.frequency.value = f; }
      else { n = audio.createBufferSource(); n.buffer = audio.createBuffer(1, audio.sampleRate * dur, audio.sampleRate); const d = n.buffer.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
      n.connect(g); n.start(t); n.stop(t + dur);
    }
  } catch { /* senza audio si gioca lo stesso */ }
}
const suonaEsito = ok => suona(ok ? [[.08, 523, .16, .12], [.2, 784, .28, .12]] : [[.08, 196, .28, .14]]);
const bottoneSuono = () => `<button class="btn piano" data-fa="suono" aria-pressed="${!dati.muto}">${dati.muto ? 'Suono spento' : 'Suono acceso'}</button>`;

const SI = '<svg viewBox="0 0 20 20" role="img" aria-label="Riuscito"><path d="M3 11l5 5L17 4" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>';
const NO = '<svg viewBox="0 0 20 20" role="img" aria-label="Da sistemare"><path d="M4 4l12 12M16 4L4 16" fill="none" stroke="currentColor" stroke-width="3.5"/></svg>';
const COPERTINE = { t1: 'bici', t2: 'cascata', d1: 'ritratto', d2: 'monti', e1: 'notte', e2: 'palco', c1: 'faro', c2: 'barca', l1: 'gesso', l2: 'gesso' };
function copertina(cv, id) {
  const n = COPERTINE[id];
  if (COPERTINE_GRADE[id]) { const im = new Image(); im.onload = () => { cv.width = 360; cv.height = 240; const z = Math.max(360 / im.naturalWidth, 240 / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z; cv.getContext('2d').drawImage(im, (360 - w) / 2, (240 - h) / 2, w, h); }; im.src = `foto/${COPERTINE_GRADE[id]}.jpg`; return; }
  if (n === 'gesso') return illumina(cv, id === 'l1' ? { az: 90, el: 10, dim: 1 } : { az: -45, el: 30, dim: 4 });
  const sc = SCENE[n] || SCENE[USCITE.find(u => u.id === id)?.scena || id];
  if (PANORAMI[n]) return inquadra(cv, n, PANORAMI[n].vista);
  cv.width = 900; cv.height = 600; const x = cv.getContext('2d'); x.scale(1.5, 1.5); sc.livelli.forEach(l => l.disegna(x));
}

const ordine = () => { const k = (dati.partenza || 0) * 3; return [...LEZIONI.slice(k), ...LEZIONI.slice(0, k)]; };
const prossima = () => ordine().find(l => !dati.fatte[l.id]);
function mostra(html, fuoco) { vista.innerHTML = html; scrollTo(0, 0); $(fuoco)?.focus({ preventScroll: true }); }

// Una fotografia al giorno in apertura. Stanno a parte: non compaiono né nelle letture né nella sfida.
const APERTURE = [
  { id: 'garzetta', nome: 'Una garzetta col pesce nel becco', credito: 'Glenn Benson, NASA, 2019', punto: '50% 12%' },
  { id: 'eclissi', nome: 'Eclissi parziale all’alba', credito: 'Aubrey Gemignani, NASA, 2021', punto: '50% 60%' },
  { id: 'falco', nome: 'Falco pescatore', credito: 'Glenn Benson, NASA, 2019', punto: '50% 38%' },
  { id: 'superluna', nome: 'La superluna dietro una gru', credito: 'Bill Ingalls, NASA, 2017', punto: '50% 18%' },
  { id: 'ponte', nome: 'Luna piena sul ponte', credito: 'Bill Ingalls, NASA, 2025', punto: '50% 15%' }];
const fotoApertura = () => APERTURE[numeroGiorno(giorno(0)) % APERTURE.length];
function casa() {
  turno = null; uscite.lascia(); const n = prossima(), nuovo = dati.partenza === null;
  const serie = dati.ultimo === giorno(0) || dati.ultimo === giorno(1) ? dati.serie : 0;
  const f = fotoApertura();
  mostra(`<div class="home"><section class="apertura"><figure><img src="foto/apertura/${f.id}.jpg" alt="${f.nome}" style="object-position:${f.punto}"></figure>
  <div class="lato"><div class="marca"><h1 tabindex="-1">Provino</h1>
  <div class="nome-spiegato ${nuovo ? '' : 'visto'}"><div class="striscia" aria-hidden="true">${['0% 60%;--z:1.9', '100% 40%;--z:1.5', '50% 50%;--z:1', '12% 90%;--z:2.4', '60% 0%;--z:2'].map((v, i) => `<span${i === 2 ? ' class="buona"' : ''}><img src="foto/strisce.jpg" alt="" style="--p:${v}">${i === 2 ? '<svg class="matita" viewBox="0 0 300 210"><path d="M170 14C60 2 8 50 12 112c4 66 80 90 160 86 78-4 122-42 116-100C282 34 200 4 120 22"/></svg>' : ''}</span>`).join('')}</div>
  <p>In fotografia il provino è il foglio con tutti gli scatti in miniatura: si guardano insieme e si segna quello buono. Qui impari a riconoscerlo.</p></div>
  <p class="credito">${f.nome}. ${f.credito}</p></div>
  ${nuovo ? '' : `<div class="conti"><p><b>${serie}</b>${serie === 1 ? 'giorno' : 'giorni'} di fila</p><p><b>${dati.punti}</b>punti</p><p><b>${Object.keys(dati.fatte).length}/${LEZIONI.length}</b>lezioni</p></div>`}
  <div class="invito"><p class="dice">${nuovo ? 'Un tutorial ti spiega l’errore. Qui lo commetti, poi capisci perché.' : n ? n.missione ? `Ti aspetta una missione con una foto vera: ${n.nome.split(': ').pop()}.` : `La prossima lezione: ${n.nome.replace(/^./, l => l.toLowerCase())}.` : 'Rullino finito. Ora riempi fuori il prossimo.'}</p>
  <div class="bottoni">${nuovo ? '<button class="btn rosso" data-fa="ingresso">Trova il mio livello</button><button class="btn piano" data-fa="zero">Parto da zero</button>'
    : `${n ? `<button class="btn rosso" data-apri="${n.id}">Continua</button>` : ''}<button class="btn piano" data-fa="ripasso" ${dati.errori.length ? '' : 'disabled'}>${dati.errori.length ? `Ripassa ${dati.errori.length} ${dati.errori.length === 1 ? 'errore' : 'errori'}` : 'Nessun errore da ripassare'}</button>`}</div>
  <p class="nota">${nuovo ? 'Per il livello bastano cinque scatti. ' : ''}I progressi restano in questo browser.${dati.primo ? ' <button class="testuale" id="copia">Copia i miei giorni di gioco</button>' : ''}</p></div></div></section>
  ${riquadroOcchio()}<section class="sezione incarichi"><div class="testo"><h2>Incarichi</h2><p>Cinque clienti, tre pose ciascuno. Ogni giro è diverso.</p>
  <div class="bottoni"><button class="btn" data-inc="0">${dati.delGiorno?.data === giorno(0) ? `Oggi: ${dati.delGiorno.punti} su 150. Rigioca` : 'Giro del giorno, uguale per tutti'}</button></div></div>
  <div class="gradi">${[1, 2, 3].map(l => `<button data-inc="${l}"><b>${LIVELLI[l].nome}</b><span>${LIVELLI[l].frase}</span><span>${dati.record[l] ? `Record ${dati.record[l]} su 150` : 'Mai giocato'}</span></button>`).join('')}</div></section>
  <section class="sezione"><div class="testo"><h2>Leggere le foto</h2><p>Sessanta fotografie vere, di oggi e di ieri, da smontare pezzo per pezzo. Poi tocca a una tua.</p></div><div class="pellicola cinque">${SEZIONI.map(s => { const f = FOTO.filter(x => x.sez === s.id), n = f.filter(x => dati.lette[x.id]).length; return `<button class="foto" data-sez="${s.id}"><span class="imm"><img src="foto/${f[0].id}.jpg" alt="" loading="lazy"></span><span class="nome">${s.nome}</span><span class="voto">${dati.sez[s.id] ? `La tua: ${dati.sez[s.id].voto}, ${dati.sez[s.id].punti}` : `${n} su ${f.length}`}</span></button>`; }).join('')}</div></section>
  <section class="sezione"><div class="testo"><h2>Uscite</h2><p>Esercizi mirati, poi dieci foto vere. Ne scegli tre e ricevi un voto da E a S.</p></div><div class="pellicola otto">${USCITE.map(u => { const f = dati.uscite[u.id]; return `<button class="foto" data-uscita="${u.id}"><span class="imm">${f?.foto ? `<img src="${f.foto}" alt="">` : `<img src="foto/${u.cop}.jpg" alt="" loading="lazy">`}</span><span class="nome">${u.nome}</span><span class="voto">${f?.voto ? `Voto ${f.voto}, ${f.punti}` : f?.prep != null ? 'Pronto per uscire' : 'Da fare'}</span></button>`; }).join('')}</div></section><div class="lezioni">${UNITA.map(u => `<section class="sezione"><div class="testo"><h2>${u.nome}</h2><p>${u.frase}</p></div><div class="pellicola">${u.lezioni.map(l => {
    const f = dati.fatte[l.id], qui = !nuovo && l === u.lezioni.find(q => q.id === n?.id);
    return `<button class="foto ${f ? '' : 'neg'}" data-apri="${l.id}"><span class="imm">${f?.foto ? `<img src="${f.foto}" alt="">` : l.missione || l.laboratorio ? '<span class="vuota"><svg viewBox="0 0 60 44" fill="none" stroke="#fff" stroke-width="4"><path d="M3 11h13l5-8h18l5 8h13v30H3z"/><circle cx="30" cy="25" r="9"/></svg></span>' : `<canvas data-cop="${l.id}"></canvas>`}</span>
    <span class="nome">${l.nome}</span><span class="voto">${f ? l.missione || l.laboratorio ? 'Foto tua' : ['', 'Riuscito', 'Buono', 'Perfetto'][f.stelle] : l.laboratorio ? 'Prova libera' : l.missione ? 'Con foto vera' : 'Da sviluppare'}</span>${qui ? '<svg class="matita" viewBox="0 0 300 210"><path d="M170 14C60 2 8 50 12 112c4 66 80 90 160 86 78-4 122-42 116-100C282 34 200 4 120 22"/></svg>' : ''}</button>`;
  }).join('')}</div></section>`).join('')}</div></div>`);
  if (dati.primo) copia(testoGiorni(dati, giorno(0)));
  disegnaAnteprima(); const c = [...vista.querySelectorAll('[data-cop]')];
  scene.then(function uno() { const k = c.shift(); if (k?.isConnected) { copertina(k, k.dataset.cop); setTimeout(uno); } });
}

// L'occhio: la sfida del giorno. Si gioca una volta sola; a metà si può uscire e riprendere.
const dataIt = d => d.split('-').reverse().join('/');
function settimana(oggi) {
  const n = numeroGiorno(oggi), g = Array.from({ length: 7 }, (_, i) => new Date((n - 6 + i) * 864e5).toISOString().slice(0, 10));
  return `<ol class="sette" aria-label="Ultimi sette giorni">${g.map(d => { const p = dati.occhio[d]; return `<li><b>${p ?? '–'}</b><span class="col"><i style="height:${p ?? 0}%"></i></span><span>${d === oggi ? 'oggi' : 'DLMMGVS'[new Date(d + 'T12:00Z').getUTCDay()]}</span></li>`; }).join('')}</ol>`;
}
function riquadroOcchio() {
  const oggi = giorno(0), p = dati.occhio[oggi], ora = dati.occhioOra?.data === oggi && dati.occhioOra.esiti.length ? dati.occhioOra.esiti.filter(x => x.length > 1).length + 1 : 0;
  return `<section class="sezione occhio"><div class="testo"><h2>L’occhio</h2><p>${p != null ? 'Fatta. Domani ne trovi altre cinque.' : 'Cinque foto al giorno, uguali per tutti. Due versioni su tre le ho rovinate: trova quella buona e di’ che cosa non va nelle altre.'}</p>
  <div class="bottoni"><button class="btn ${p != null ? 'piano' : ''}" data-fa="occhio">${p != null ? `Oggi: ${p} su 100` : ora ? `Riprendi dalla ${ora}ª foto` : 'Gioca la sfida di oggi'}</button><button class="btn piano" data-fa="amici">Sfida un amico</button></div></div>
  ${p != null ? cinqueFoto(oggi, dati.occhioOra?.data === oggi ? dati.occhioOra.esiti : []) : `<div class="anteprima" data-foto="${Math.min(4, Math.max(0, ora - 1))}">${[0, 1, 2].map(k => `<button data-fa="occhio" aria-label="Gioca: versione ${'ABC'[k]}"><canvas></canvas></button>`).join('')}</div>`}
  ${Object.keys(dati.occhio).length ? settimana(oggi) : ''}</section>`;
}
const cinqueFoto = (data, esiti) => `<div class="pellicola cinquefoto">${sfidaOcchio(data).map((e, i) => { const f = fotoOcchio(e.id); return `<figure><img src="foto/${f.file}.jpg" alt="${f.nome}">${esiti[i] ? `<figcaption>${puntiOcchio([esiti[i]])} su 20</figcaption>` : ''}</figure>`; }).join('')}</div>`;
// In home si vedono le tre versioni della prossima foto: è la domanda, non la risposta.
function disegnaAnteprima() {
  const a = $('.anteprima'); if (!a) return;
  const e = sfidaOcchio(giorno(0))[+a.dataset.foto], im = new Image();
  im.onload = () => a.querySelectorAll('canvas').forEach((c, k) => disegnaVersione(c, im, e.opz[k])); im.src = `foto/${fotoOcchio(e.id).file}.jpg`;
}
function disegnaVersione(c, im, o) {
  const [x, y, a, b] = o.r, W = im.naturalWidth, H = im.naturalHeight, w = c.width = Math.round(W * a), h = c.height = Math.round(H * b), q = c.getContext('2d');
  if (o.gradi) { const g = o.gradi * Math.PI / 180, z = Math.cos(g) + Math.max(w / h, h / w) * Math.abs(Math.sin(g)); q.translate(w / 2, h / 2); q.rotate(g); q.scale(z, z); q.translate(-w / 2, -h / 2); }
  q.drawImage(im, W * x, H * y, w, h, 0, 0, w, h);
  if (o.tinta) { q.globalCompositeOperation = 'multiply'; q.globalAlpha = o.tinta[1]; q.fillStyle = o.tinta[0]; q.fillRect(0, 0, w, h); }
  c.style.filter = o.filtro || ''; c.classList.add('vera');
}
function sfida() {
  const oggi = giorno(0); if (dati.partenza === null) dati.partenza = 0;
  if (dati.occhio[oggi] != null) return fineSfida(oggi);
  if (dati.occhioOra?.data !== oggi) dati.occhioOra = { data: oggi, esiti: [] };
  salva(); domandaOcchio();
}
// Ogni risposta si salva subito: uscire e rientrare non dà un secondo tentativo.
function domandaOcchio(ora = dati.occhioOra, giro = sfidaOcchio(ora.data), duello = 0) {
  const i = ora.esiti.findIndex(x => x.length < 2), n = i < 0 ? ora.esiti.length : i;
  if (n >= giro.length) return duello ? duelli.gioca(duello) : fineSfida(ora.data);
  const e = giro[n], f = fotoOcchio(e.id); turno = duello ? { duello } : { occhio: true };
  mostra(`<div class="gioco">${testata(n, giro.length)}<div class="corpo"><h2 tabindex="-1">Quale tieni?</h2><p class="spiega">Foto ${n + 1} di ${giro.length}. Una versione è buona, le altre due le ho rovinate io${n ? n > 2 ? ', e di poco' : '' : ': qui si vede bene, poi sempre meno'}.</p>
  <div class="scelte foto2 tris">${e.opz.map((_, k) => `<button class="scelta" data-i="${k}"><canvas></canvas><span>Foto ${'ABC'[k]}</span></button>`).join('')}</div><div id="perche"></div></div><div id="esito" aria-live="polite"></div></div>`, 'h2');
  const im = new Image(), carte = [...vista.querySelectorAll('.tris .scelta')];
  im.onload = () => { if (!carte[0].isConnected) return; if (im.naturalHeight > im.naturalWidth) $('.tris').classList.add('alte'); carte.forEach((c, k) => disegnaVersione(c.firstChild, im, e.opz[k])); };
  im.src = `foto/${f.file}.jpg`;
  const perche = scelta => {
    const ok = scelta === e.giusta, q = ok ? e.chiedi : scelta, causa = e.opz[q].difetto;
    carte.forEach((c, k) => { c.disabled = true; if (k === e.giusta) c.classList.add('giusta'); else if (k === scelta) c.classList.add('sbagliata'); if (k === q) c.classList.add('sotto'); });
    $('#perche').innerHTML = `<h3 class="domanda" tabindex="-1">${ok ? 'Sì, è la ' + 'ABC'[e.giusta] + '.' : `No, quella buona è la ${'ABC'[e.giusta]}.`} Che cosa non va nella ${'ABC'[q]}?</h3><div class="scelte cause">${e.cause.map(k => `<button class="scelta" data-k="${k}">${DIFETTI[k].nome}</button>`).join('')}</div>`;
    $('.domanda').focus({ preventScroll: true }); $('#perche').scrollIntoView({ block: 'nearest' });
    $('.cause').onclick = ev => {
      const b = ev.target.closest('.scelta'); if (!b || b.disabled) return; const bene = b.dataset.k === causa;
      ora.esiti[n] = [ok ? 1 : 0, bene ? 1 : 0]; const c = dati.difetti[causa] ||= [0, 0]; c[0] += bene ? 1 : 0; c[1]++; if (n === giro.length - 1) duello ? giocato() : registraOcchio(ora); salva(); suonaEsito(bene);
      vista.querySelectorAll('.cause .scelta').forEach(x => { x.disabled = true; if (x.dataset.k === causa) x.classList.add('giusta'); }); if (!bene) b.classList.add('sbagliata');
      e.opz.forEach((o, k) => { carte[k].querySelector('span').textContent = `Foto ${'ABC'[k]}: ${o.difetto ? DIFETTI[o.difetto].nome.replace(/^./, l => l.toLowerCase()) : 'quella buona'}`; });
      esito(bene, `${DIFETTI[causa].nome}${bene ? '' : ': era questo'}. ${puntiOcchio([ora.esiti[n]])} punti su 20`, `<p>${DIFETTI[causa].perche}</p><p class="nota">${f.nome}. ${f.credito}</p>`, `<button class="btn" ${duello ? `data-duello="${duello}"` : 'data-fa="occhio"'}>Avanti</button>`);
    };
  };
  if (ora.esiti[n]) return perche(ora.scelta);
  $('.tris').onclick = ev => { const b = ev.target.closest('.scelta'); if (!b || b.disabled) return; const k = +b.dataset.i, ok = k === e.giusta; ora.esiti[n] = [ok ? 1 : 0]; ora.scelta = k; salva(); suonaEsito(ok); perche(k); };
}
// Il risultato si segna all'ultima risposta, anche se poi si chiude la pagina.
function registraOcchio({ data, esiti }) {
  if (dati.occhio[data] != null) return;
  const p = dati.occhio[data] = puntiOcchio(esiti); dati.punti += p; giocato();
  Object.keys(dati.occhio).sort().slice(0, -90).forEach(k => delete dati.occhio[k]);
}
function fineSfida(data) {
  turno = null; const ora = dati.occhioOra, esiti = ora?.data === data ? ora.esiti : [];
  const tot = dati.occhio[data], a = andamento(dati.occhio, data), k = puntoDebole(dati.difetti), righe = esiti.map(([x, y]) => (x ? '■' : '□') + (y ? '■' : '□')).join(' ');
  const frase = a.prima != null ? a.ora > a.prima ? `Negli ultimi sette giorni fai in media ${a.ora}, nei sette prima ${a.prima}: stai migliorando.` : a.ora < a.prima ? `Negli ultimi sette giorni fai in media ${a.ora}, nei sette prima ${a.prima}. Rallenta e guarda prima i bordi.` : `La tua media è ferma a ${a.ora}.` : 'Fra una settimana ti dico se il tuo occhio migliora.';
  mostra(`<div class="fine largo"><h2 tabindex="-1">L’occhio: ${tot} su 100</h2><p class="dice">${frase}</p>${cinqueFoto(data, esiti)}${settimana(data)}
  ${k ? `<p>Il difetto che ti sfugge di più: <b>${DIFETTI[k].nome.toLowerCase()}</b>. ${DIFETTI[k].perche}</p>` : ''}<p>La prossima sfida arriva domani.</p>
  <div class="az"><button class="btn" data-fa="casa">Torna al provino</button>${righe ? '<button class="btn piano" id="copia">Copia il risultato</button>' : ''}</div></div>`, 'h2');
  if (righe) copia(`Provino, L’occhio del ${dataIt(data)}: ${tot}/100\n${righe}`);
}

function sezione(id) {
  if (dati.partenza === null) { dati.partenza = 0; salva(); }
  const s = SEZIONI.find(x => x.id === id); turno = null;
  mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo"><h2 tabindex="-1">${s.nome}. ${s.frase}.</h2>
  <div class="pellicola museo">${FOTO.filter(f => f.sez === id).map(f => `<button class="foto" data-leggi="${f.id}"><span class="imm"><img src="foto/${f.id}.jpg" alt=""></span><span class="nome">${f.nome}</span><span class="voto">${f.genere ? f.genere + ', ' : ''}${dati.lette[f.id] ? 'già letta' : 'da leggere'}</span></button>`).join('')}</div>
  <div class="tua"><h3>Ora una foto tua, solo su questo</h3><ul class="piano-uscita">${s.domande.map(d => `<li>${d}</li>`).join('')}</ul>${dati.sez[id] ? `<p>Il tuo migliore: <b>${dati.sez[id].voto}, ${dati.sez[id].punti} su 1000</b>.</p>` : ''}
  <input type="file" id="mia" class="carica" accept="image/jpeg" aria-label="Scegli una foto"><p id="avviso" class="male" aria-live="polite"></p><div id="anteprima"></div><div id="giudici"></div></div></div></div>`, 'h2');
  uscite.proponi(s);
}
const segni = (f, zone) => `<svg class="segni" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="${f.linee}"/>${(zone || []).map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}"/>`).join('')}</svg>`;
function leggiFoto(id) { turno = { lettura: id, coda: FOTO.find(f => f.id === id).es.map((_, i) => `${id}:${i}`), i: 0, sbagliati: [], foto: '' }; esercizio(); }
function lettura(id) {
  const f = FOTO.find(x => x.id === id), s = SEZIONI.find(x => x.id === f.sez), altra = FOTO.find(x => x.sez === f.sez && !dati.lette[x.id]);
  mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo lettura"><h2 tabindex="-1">${f.nome}</h2><div class="due"><div><div class="tavola"><img src="foto/${id}.jpg" alt="${f.nome}">${segni(f)}</div><p class="nota">${f.credito}${f.scatto ? `<br><b>Dati di scatto:</b> ${f.scatto}` : ''}</p><button class="btn piano" id="linee" aria-pressed="true">Nascondi le linee</button></div>
  <div><dl>${SEZIONI.map((x, i) => `<dt class="${x === s ? 'qui' : ''}">${x.nome}</dt><dd>${f.legge[i]}</dd>`).join('')}</dl><div class="meglio"><h3>Che cosa si può migliorare</h3><p>${f.meglio}</p></div>
  <div class="az">${altra ? `<button class="btn rosso" data-leggi="${altra.id}">Leggi la prossima</button>` : ''}<button class="btn" data-sez="${s.id}">${altra ? `Torna a ${s.nome.toLowerCase()}` : 'Ora una foto tua'}</button><button class="btn piano" data-rileggi="${id}">Rifai gli esercizi</button></div></div></div></div></div>`, 'h2');
  $('#linee').onclick = ev => { const b = ev.currentTarget, su = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', su); b.textContent = su ? 'Nascondi le linee' : 'Mostra le linee'; $('.segni').style.opacity = su ? 1 : 0; };
}
// Si tocca un punto della foto. Da tastiera: frecce per spostare il mirino, Invio per confermare.
function toccaFoto(k, e) {
  const f = FOTO.find(x => x.id === e.img); let x = 50, y = 50, vivo = true;
  $('#area').innerHTML = `<div class="tavola tocca" tabindex="0" role="application" aria-label="${f.nome}. Frecce per spostare il mirino, Invio per confermare"><img src="foto/${f.id}.jpg" alt="" draggable="false"><i class="croce" hidden></i></div>`;
  const t = $('.tocca'), c = $('.croce'), metti = () => { c.hidden = false; c.style.left = x + '%'; c.style.top = y + '%'; };
  const prova = () => {
    if (!vivo) return; vivo = false; metti(); const ok = dentro(e.zone, x, y); segna(k, ok); if (!ok) turno.coda.push(k);
    c.className = 'croce ' + (ok ? 'si' : 'no'); t.insertAdjacentHTML('beforeend', segni(f, e.zone));
    esito(ok, ok ? 'Visto' : 'Non lì', `<p>${e.perche}${ok ? '' : ' Te la ripropongo fra poco.'}</p>`, AVANTI);
  };
  t.onclick = ev => { if (!vivo) return; const r = t.getBoundingClientRect(); x = (ev.clientX - r.left) / r.width * 100; y = (ev.clientY - r.top) / r.height * 100; prova(); };
  t.onkeydown = ev => { const d = { ArrowLeft: [-3, 0], ArrowRight: [3, 0], ArrowUp: [0, -3], ArrowDown: [0, 3] }[ev.key]; if (d && vivo) { ev.preventDefault(); x = limita(x + d[0], 0, 100); y = limita(y + d[1], 0, 100); metti(); } else if (ev.key === 'Enter') { ev.preventDefault(); prova(); } };
}

function apri(id) {
  const l = LEZIONI.find(x => x.id === id); if (dati.partenza === null) { dati.partenza = 0; salva(); }
  if (l.laboratorio) return grading.laboratorio();
  if (l.missione) return missione(l);
  turno = { id, coda: l.es.map((_, i) => `${id}:${i}`), i: 0, sbagliati: [], foto: '' }; esercizio();
}

const testata = (fatti, tot) => !tot ? `<div class="cima"><button class="btn piano" data-fa="casa">Esci</button></div>` : `<div class="cima"><button class="btn piano" data-fa="casa">Esci</button><div class="avanza" role="progressbar" aria-label="Avanzamento" aria-valuemin="0" aria-valuemax="${tot}" aria-valuenow="${fatti}">${Array.from({ length: tot }, (_, i) => `<i class="${i < fatti ? 'si' : ''}"></i>`).join('')}</div>${bottoneSuono()}</div>`;
const barre = isto => { const m = Math.max(...isto.slice(1, 63)) || 1; return isto.map(v => `<i style="height:${Math.min(100, v / m * 100)}%"></i>`).join(''); };

const giri = {};
const incarichiDi = g => giri[g.seme + ':' + g.liv] ||= giroIncarichi(g.seme, g.liv);
const trova = k => turno.giro ? incarichiDi(turno.giro)[k] : ESERCIZI[k];

// La home compare subito; le foto delle scene arrivano dopo e gli esercizi le aspettano.
let scenePronte = false; const scene = caricaScene().then(() => { scenePronte = true; });
function esercizio() {
  if (!scenePronte) { const t = turno; return scene.then(() => { if (turno === t) esercizio(); }); }
  if (turno.i >= turno.coda.length) return fine();
  const k = turno.coda[turno.i], e = trova(k);
  mostra(`<div class="gioco">${testata(turno.i, turno.coda.length)}<div class="corpo"><h2 tabindex="-1">${e.testo}</h2>${e.nota ? `<p class="spiega">${e.nota}</p>` : ''}<div id="area"></div></div><div id="esito" aria-live="polite"></div></div>`, 'h2');
  e.tipo === 'grade' ? grading.esercizio(k, e) : e.tipo === 'tocca' ? toccaFoto(k, e) : e.prove ? pratica(k, e) : scelta(k, e);
}

function segna(k, ok) {
  suonaEsito(ok); if (turno.giro) return;
  const primo = !turno.sbagliati.includes(k);
  if (!ok) { if (primo) turno.sbagliati.push(k); if (!turno.ingresso && !dati.errori.includes(k)) dati.errori.push(k); }
  else { if (!turno.ingresso) dati.punti += primo ? 10 : 5; if (primo) dati.errori = dati.errori.filter(x => x !== k); }
  salva();
}
function esito(ok, titolo, corpo, azioni) {
  $('#esito').innerHTML = `<div class="esito ${ok ? '' : 'no'}"><div><div class="txt"><h3>${titolo}</h3>${corpo}</div><div class="az">${azioni}</div></div></div>`;
  $('#esito .btn:last-child').focus({ preventScroll: true });
  if (innerWidth <= 860) $('.mirino')?.scrollIntoView({ block: 'start' });
}
const AVANTI = '<button class="btn" data-fa="avanti">Avanti</button>';

function scelta(k, e) {
  const conFoto = e.tipo === 'foto' || e.tipo === 'isto', sc = conFoto && scenaDi(e), vere = e.tipo === 'confronto';
  $('#area').innerHTML = `${e.tipo === 'isto' ? '<div class="isto grande" role="img" aria-label="Istogramma addossato al bordo destro"></div>' : ''}<div class="scelte ${conFoto || vere ? 'foto2' : ''}">${e.opz.map((o, i) => `<button class="scelta" data-i="${i}">${conFoto || vere ? `<canvas></canvas><span>Foto ${'ABC'[i]}</span>` : o}</button>`).join('')}</div>`;
  if (conFoto) vista.querySelectorAll('.scelta canvas').forEach((c, i) => { const m = scatta(c, sc, e.opz[i]); if (e.tipo === 'isto' && i === e.giusta) $('.isto').innerHTML = barre(m.isto); });
  if (vere) {
    const im = new Image(), cc = [...vista.querySelectorAll('.scelta canvas')];
    im.onload = () => cc.forEach((c, i) => { const { r, filtro } = e.opz[i], w = im.naturalWidth * r[2], h = im.naturalHeight * r[3]; c.width = w; c.height = h; c.style.filter = filtro; c.classList.add('vera'); c.getContext('2d').drawImage(im, im.naturalWidth * r[0], im.naturalHeight * r[1], w, h, 0, 0, w, h); });
    im.src = `foto/${e.img}.jpg`;
  }
  $('.scelte').onclick = ev => {
    const b = ev.target.closest('.scelta'); if (!b || b.disabled) return;
    const ok = +b.dataset.i === e.giusta; segna(k, ok); if (!ok) turno.coda.push(k);
    vista.querySelectorAll('.scelta').forEach((x, i) => {
      x.disabled = true; if (i === e.giusta) x.classList.add('giusta');
      if (conFoto) x.querySelector('span').textContent += `: ${DIAFRAMMI[e.opz[i].a]}, ${TEMPI[e.opz[i].t]}, ISO ${ISO[e.opz[i].iso]}`;
    });
    if (!ok) b.classList.add('sbagliata');
    esito(ok, ok ? 'Giusto' : 'Non è questa', `<p>${e.perche}${ok ? '' : ' Te la ripropongo fra poco.'}</p>`, AVANTI);
  };
}

const LEVE = {
  scatto: [['t', 'Tempo', 0, 12, 1, v => TEMPI[v]], ['a', 'Diaframma', 0, 8, 1, v => DIAFRAMMI[v]], ['iso', 'ISO', 0, 7, 1, v => ISO[v]]],
  quadro: [['z', 'Zoom', 360, 1100, 20, v => (1100 / v).toFixed(1).replace('.', ',') + '×'], ['r', 'Inclinazione', -10, 10, .5, v => String(v).replace('.', ',').replace('-', '−') + '°']],
  luce: [['az', 'Angolo', -180, 180, 5, v => Math.abs(v) + '°' + (v > 0 && v < 180 ? ' destra' : v < 0 && v > -180 ? ' sinistra' : '')], ['el', 'Altezza', -30, 80, 5, v => String(v).replace('-', '−') + '°'], ['dim', 'Sorgente', 0, 4, 1, v => ['Sole', 'Lampada', 'Ombrello', 'Softbox', 'Cielo coperto'][v]]]
};

function pratica(k, e) {
  const tipo = e.tipo, sc = tipo === 'scatto' && scenaDi(e); let s = { ...e.inizio }, attesa = 0, rifinisci = 0, falliti = 0, vivo = true, espone = false; const liv = e.livello || 1;
  const leve = [...LEVE[tipo]];
  if (e.inizio.d != null) leve.unshift(['d', 'A fuoco a', 0, sc.distanze.length - 1, 1, v => distanza(sc.distanze[v])]);
  if (e.inizio.f != null) leve.unshift(['f', 'Focale', ...sc.focali, 1, v => FOCALI[v] + ' mm']);
  const auto = n => e.modo === 'A' && n === 't' || e.modo === 'S' && n !== 't' && n !== 'f' && n !== 'd';
  const libera = n => tipo !== 'scatto' || libere(e).includes(n);
  $('#area').innerHTML = `<div class="macchina"><div class="mirino ${tipo === 'scatto' ? '' : 'trascina'}"><canvas ${tipo === 'scatto' ? 'role="img" aria-label="Mirino"' : `tabindex="0" role="application" aria-label="${tipo === 'luce' ? 'Volto di gesso: frecce per spostare la luce' : 'Scena: frecce per spostare l’inquadratura'}"`}></canvas>${tipo === 'quadro' ? '<div class="griglia"></div>' : ''}<div class="lampo"></div><span class="stato"></span></div>
  <div class="leve">${tipo === 'scatto' ? '<div class="isto" aria-hidden="true"></div><div class="espo"><p><span>Scura</span><span id="stop"></span><span>Chiara</span></p><div><i></i></div></div>' : ''}
  ${leve.map(([n, nome, min, max, passo]) => libera(n) ? `<div class="leva"><label for="l-${n}">${nome}<output id="v-${n}"></output></label><div><button data-d="${n}" data-v="${-passo}" aria-label="${nome}: meno">−</button><input type="range" id="l-${n}" min="${min}" max="${max}" step="${passo}"><button data-d="${n}" data-v="${passo}" aria-label="${nome}: più">+</button></div></div>` : `<div class="leva auto"><label>${nome}, ${auto(n) ? 'automatico' : 'fisso'}<output id="v-${n}"></output></label></div>`).join('')}
  ${e.bersaglio ? '<div class="cliente"><p>Foto del cliente</p><canvas role="img" aria-label="Luce da ricostruire"></canvas></div>' : ''}
  ${tipo === 'luce' && !e.bersaglio ? '<svg class="pianta" viewBox="0 0 130 104" aria-hidden="true"><circle cx="65" cy="52" r="38" fill="none" stroke="#a08770" stroke-width="2" stroke-dasharray="4 5"/><circle cx="65" cy="52" r="12" fill="#fff"/><path d="M61 62l4 8 4-8z" fill="#fff"/><path d="M56 95h18v9H56z" fill="#fff"/><circle id="lamp" r="8" fill="#f0934f"/></svg>' : ''}
  <button class="btn rosso scatta" data-fa="scatta">Scatta</button></div></div><div class="tentativi" hidden><h3>I tuoi tentativi</h3><div class="pellicola"></div></div>`;
  if (e.bersaglio) illumina($('.cliente canvas'), e.bersaglio);
  const cv = $('.mirino canvas');

  function disegna(finale, veloce) {
    clearTimeout(rifinisci);
    if (!cv.isConnected) return;
    if (tipo === 'scatto') s = automatico(sc, s, e.modo);
    for (const [n, , , , , f] of leve) { $('#v-' + n).textContent = f(s[n]); const r = $('#l-' + n); if (r) { r.value = s[n]; r.setAttribute('aria-valuetext', f(s[n])); } }
    if (tipo === 'scatto') {
      const m = scatta(cv, sc, s, { mirino: !finale, veloce: !finale && veloce, ottico: !finale && liv > 1 }), cieco = !finale && liv > 1; $('.isto').hidden = cieco; if (!cieco) $('.isto').innerHTML = barre(m.isto);
      $('.espo').hidden = liv === 3 && !finale;
      $('.espo i').style.left = 50 + limita(m.stop, -3, 3) * 16.6 + '%'; $('#stop').textContent = m.stop ? `${m.stop > 0 ? '+' : '−'}${Math.abs(m.stop)} stop` : 'Corretta';
    }
    if (tipo === 'quadro') inquadra(cv, e.pan, s);
    if (veloce && tipo !== 'quadro') rifinisci = setTimeout(() => disegna(false), 160);
    if (tipo === 'luce') { illumina(cv, s, veloce ? 2 : 1); if ($('#lamp')) { const a = s.az * Math.PI / 180; $('#lamp').setAttribute('cx', 65 + 38 * Math.sin(a)); $('#lamp').setAttribute('cy', 52 + 38 * Math.cos(a)); } }
    $('.stato').textContent = (finale ? 'Foto scattata' : liv > 1 && tipo === 'scatto' ? 'Mirino ottico' : 'Mirino') + (e.pose ? `, pose rimaste: ${e.pose - falliti}` : '');
  }
  const cambia = nuovo => {
    if (!vivo || espone) return; s = { ...s, ...nuovo }; if (tipo === 'quadro') s = dentroPanorama(PANORAMI[e.pan], s); $('#esito').innerHTML = '';
    if (!attesa) attesa = requestAnimationFrame(() => { attesa = 0; disegna(false, true); });
  };
  const muovi = (dx, dy) => {
    if (tipo === 'quadro') { const a = -s.r * Math.PI / 180, q = s.z; cambia({ x: s.x - (dx * Math.cos(a) - dy * Math.sin(a)) * q, y: s.y - (dx * Math.sin(a) + dy * Math.cos(a)) * q }); }
    else cambia({ az: limita(Math.round(s.az + dx * 220), -180, 180), el: limita(Math.round(s.el - dy * 160), -30, 80) });
  };
  $('.leve').oninput = ev => cambia({ [ev.target.id.slice(2)]: +ev.target.value });
  if (tipo !== 'scatto') {
    let da = null;
    cv.onpointerdown = ev => { da = [ev.clientX, ev.clientY]; cv.setPointerCapture(ev.pointerId); };
    cv.onpointermove = ev => { if (!da) return; const l = cv.clientWidth; muovi((ev.clientX - da[0]) / l, (ev.clientY - da[1]) / l); da = [ev.clientX, ev.clientY]; };
    cv.onpointerup = cv.onpointercancel = () => { da = null; };
    cv.onkeydown = ev => { const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[ev.key]; if (d) { ev.preventDefault(); muovi(d[0] * .025, d[1] * .035); } };
  }
  // Buio e suono durano quanto l'esposizione, da un decimo a un secondo.
  function prova(aiutato) {
    if (!vivo || espone) return; espone = true; cancelAnimationFrame(attesa); attesa = 0;
    const t = tipo === 'scatto' ? 2 ** -s.t : .01, l = $('.lampo');
    suona([[0, 0, .035, .35], [t + .03, 0, .05, .25]]); l.classList.add('buio');
    setTimeout(() => { if (!cv.isConnected) return; espone = false; l.classList.remove('buio'); sviluppa(aiutato); }, Math.max(.1, t) * 1000);
  }
  const miniatura = (w, h) => { const m = document.createElement('canvas'); m.width = w; m.height = h; const z = Math.max(w / cv.width, h / cv.height); m.getContext('2d').drawImage(cv, (w - cv.width * z) / 2, (h - cv.height * z) / 2, cv.width * z, cv.height * z); return m.toDataURL('image/jpeg', .8); };
  const etichetta = q => leve.map(([n, , , , , f]) => (n === 'iso' ? 'ISO ' : '') + f(q[n])).join(', ');
  function sviluppa(aiutato) {
    disegna(true);
    const c = controlla(e, s), ok = c.every(x => x.ok);
    if (!aiutato) segna(k, ok);
    const lista = `<ul>${c.map(x => `<li class="prova">${x.ok ? SI : NO}<span>${x.ok ? x.nome : x.aiuto}</span></li>`).join('')}</ul>`;
    if (ok || turno.ingresso) {
      vivo = false; $('.leve').inert = true;
      if (ok) turno.foto = miniatura(360, 240);
      if (turno.giro) { const p = PREMI[falliti]; turno.esiti.push({ pose: falliti + 1, punti: p, foto: miniatura(240, 160) }); return esito(true, `Consegnata: ${p} punti`, lista, AVANTI); }
      return esito(ok, aiutato ? 'Ecco una soluzione' : ok ? 'Buona la foto' : 'Non ancora', lista, AVANTI);
    }
    falliti++;
    $('.tentativi').hidden = false; $('.tentativi .pellicola').insertAdjacentHTML('afterbegin', `<figure><img src="${miniatura(240, 160)}" alt=""><figcaption>${etichetta(s)}</figcaption></figure>`);
    if (e.pose && falliti >= e.pose) {
      vivo = false; $('.leve').inert = true; turno.esiti.push({ pose: 0, punti: 0, foto: miniatura(240, 160) }); $('.stato').textContent = 'Pose finite';
      return esito(false, 'Il cliente non può aspettare', `${lista}<p>Avrebbe funzionato: <b>${etichetta(risolvi(e))}</b>.</p>`, AVANTI);
    }
    esito(false, 'Guarda cosa è successo', lista, `${falliti > 2 ? '<button class="btn piano" data-fa="aiuto">Mostrami una soluzione</button>' : ''}<button class="btn" data-fa="riprova">Correggi e riprova</button>`);
  }
  turno.azioni = {
    scatta: () => prova(false), riprova: () => { cambia({}); $('.leve input')?.focus({ preventScroll: true }); $('.macchina').scrollIntoView({ block: 'nearest' }); },
    aiuto: () => { s = { ...s, ...risolvi(e) }; prova(true); }, leva: (n, d) => { const L = leve.find(x => x[0] === n); cambia({ [n]: limita(s[n] + d, L[2], L[3]) }); }
  };
  disegna(false);
}

function iniziaGiro(liv) {
  const oggi = liv === 0, seme = oggi ? +giorno(0).replace(/-/g, '') : 1 + Math.floor(Math.random() * 1e6);
  turno = { giro: { seme, liv: liv || 2, oggi: oggi ? giorno(0) : '' }, coda: [0, 1, 2, 3, 4], i: 0, sbagliati: [], esiti: [], foto: '' }; esercizio();
}
function fineGiro(t) {
  const tot = t.esiti.reduce((a, x) => a + x.punti, 0), { liv, oggi } = t.giro, prima = dati.record[liv] || 0;
  const v = voto(Math.round(tot / 150 * 1000)); dati.punti += tot + (v === 'S' ? 100 : 0); giocato(); dati.record[liv] = Math.max(prima, tot);
  if (oggi && dati.delGiorno?.data !== oggi) dati.delGiorno = { data: oggi, punti: tot }; // conta solo il primo giro
  salva();
  const righe = t.esiti.map(x => x.pose ? '□'.repeat(x.pose - 1) + '■' : '□□□').join(' ');
  mostra(`<div class="fine largo"><h2 tabindex="-1">Voto ${v}: ${tot} punti su 150</h2><p class="dice">${tot > prima && prima ? `Nuovo record da ${LIVELLI[liv].nome.toLowerCase()}. Prima era ${prima}.` : tot === 150 ? 'Cinque clienti, cinque pose: 100 punti di premio. Sali di livello.' : `${t.esiti.filter(x => x.pose).length} clienti soddisfatti su 5.`}</p>
  <div class="pellicola">${t.esiti.map(x => `<figure><img src="${x.foto}" alt=""><figcaption>${x.pose ? `${x.pose}ª posa, ${x.punti} punti` : 'Non consegnata'}</figcaption></figure>`).join('')}</div>
  <div class="az"><button class="btn" data-fa="casa">Torna al provino</button><button class="btn piano" data-inc="${liv}">Altri cinque clienti</button>${oggi ? '<button class="btn piano" id="copia">Copia il risultato</button>' : ''}</div></div>`, 'h2');
  if (oggi) copia(`Provino, giro del ${dataIt(oggi)}: ${tot}/150\n${righe}`);
}
function copia(testo) {
  $('#copia').onclick = async ev => { const b = ev.currentTarget; try { await navigator.clipboard.writeText(testo); b.textContent = 'Copiato'; } catch { b.outerHTML = '<textarea id="testo" rows="2" readonly aria-label="Risultato da copiare"></textarea>'; $('#testo').value = testo; $('#testo').select(); } };
}

function fine() {
  const t = turno; let titolo, testo; turno = null;
  if (t.giro) return fineGiro(t);
  if (t.uscita) {
    const n = USCITE.find(u => u.id === t.uscita).es.length, d = dati.uscite[t.uscita] ||= {}; d.prep = Math.max(d.prep || 0, Math.round(100 * (n - t.sbagliati.length) / n)); giocato(); salva();
    return uscite.apri(t.uscita, 2);
  }
  if (t.lettura) { dati.lette[t.lettura] = Math.max(1, 3 - t.sbagliati.length); giocato(); salva(); return lettura(t.lettura); }
  if (t.ingresso) {
    const u = INGRESSO.findIndex(k => t.sbagliati.includes(k)); dati.partenza = Math.max(0, u);
    titolo = u < 0 ? 'Cinque su cinque' : `Parti da: ${UNITA[u].nome.toLowerCase()}`;
    testo = u < 0 ? 'La tecnica c’è. Punta alle missioni: sono i lezioni con la macchina fotografica.' : `Ti sono riusciti ${5 - t.sbagliati.length} scatti su 5. Gli altri argomenti restano aperti, puoi entrare dove vuoi.`;
  } else {
    giocato();
    if (t.ripasso) { titolo = 'Ripasso finito'; testo = dati.errori.length ? `Restano ${dati.errori.length} da rivedere: spariscono quando riescono al primo colpo.` : 'Nessun errore in sospeso.'; }
    else {
      const st = Math.max(1, 3 - t.sbagliati.length), v = dati.fatte[t.id]; dati.fatte[t.id] = { stelle: Math.max(st, v?.stelle || 0), foto: t.foto || v?.foto || '' };
      titolo = 'Fotogramma sviluppato'; testo = t.sbagliati.length ? `${t.sbagliati.length === 1 ? 'Un esercizio non è riuscito' : t.sbagliati.length + ' esercizi non sono riusciti'} al primo colpo: ${t.sbagliati.length === 1 ? 'lo trovi' : 'li trovi'} nel ripasso.` : 'Tutto al primo colpo.';
    }
  }
  salva();
  mostra(`<div class="fine"><h2 tabindex="-1">${titolo}</h2><p class="dice">${testo}</p>${t.foto && !t.ingresso ? `<div class="pellicola"><img src="${t.foto}" alt="La tua ultima foto riuscita" style="width:100%"></div>` : ''}<div><button class="btn" data-fa="casa">Torna al provino</button></div></div>`, 'h2');
}

function missione(l) {
  turno = null; let img = '', buoni = false;
  const nota = dati.mezzo === 'telefono' && l.tel ? l.tel : l.nota;
  mostra(`<div class="gioco">${testata(0, 1)}<div class="corpo"><h2 tabindex="-1">${l.missione}</h2><p class="spiega">${nota}</p>
  <div class="modulo">${l.tel ? `<div><button class="btn piano" data-fa="mezzo">${dati.mezzo === 'telefono' ? 'Scatto con una fotocamera' : 'Scatto con il telefono'}</button></div>` : ''}
  <div><h3>La foto</h3><p class="spiega">JPEG originale, scattato negli ultimi 7 giorni${l.dati.length ? `. ${l.dati.map(d => d[0]).join(', ')}` : ''}. Resta sul tuo dispositivo.</p></div>
  <input type="file" id="file" accept="image/jpeg" aria-label="Scegli la foto"><div id="letto" aria-live="polite"></div>
  <fieldset style="border:0;padding:0;margin:0"><legend style="padding:0"><h3>Ora giudicala tu</h3></legend>${l.occhio.map((o, i) => `<label class="sp"><input type="checkbox" id="o${i}">${o}</label>`).join('')}</fieldset>
  <div><button class="btn rosso" id="appendi" disabled>Appendi al provino</button></div></div></div></div>`, 'h2');
  const abilita = () => { $('#appendi').disabled = !(buoni && [...vista.querySelectorAll('.sp input')].every(c => c.checked)); };
  vista.querySelectorAll('.sp input').forEach(c => { c.onchange = abilita; });
  let giro = 0;
  $('#file').onchange = async ev => {
    const f = ev.target.files[0], letto = $('#letto'), mio = ++giro; buoni = false; abilita(); if (!f) { letto.innerHTML = ''; return; }
    const url = URL.createObjectURL(f), im = new Image(); im.src = url; im.alt = 'La foto scelta';
    try { await im.decode(); } catch { if (mio === giro) letto.innerHTML = '<p class="male">Il browser non riesce ad aprire questo file. Esporta la foto in JPEG e riprova.</p>'; return; }
    const x = leggiExif(await f.arrayBuffer()); if (mio !== giro || !letto.isConnected) return;
    const c = [];
    if (!x) c.push([!l.dati.length, l.dati.length ? 'Mancano i dati di scatto. Usa il file originale: le app di messaggistica li cancellano.' : 'Mancano i dati di scatto: la data non si può controllare, mi fido.']);
    else {
      const eta = x.data ? (Date.now() - x.data) / 864e5 : NaN;
      c.push([isNaN(eta) ? !l.dati.length : eta > -1 && eta <= 7, isNaN(eta) ? 'Data di scatto assente' : eta <= 7 && eta > -1 ? 'Scattata negli ultimi 7 giorni' : 'Non è degli ultimi 7 giorni: la missione chiede una foto nuova']);
      l.dati.forEach(([n, ok]) => c.push([!!ok(x), n]));
    }
    buoni = c.every(q => q[0]);
    const v = x ? [x.f && `f/${+x.f.toFixed(1)}`, x.t && (x.t < .4 ? `1/${Math.round(1 / x.t)} s` : `${+x.t.toFixed(1)} s`), x.iso && `ISO ${x.iso}`].filter(Boolean).join(', ') : '';
    letto.innerHTML = `${v ? `<p><b>${v}</b></p>` : ''}<ul>${c.map(q => `<li class="prova ${q[0] ? '' : 'male'}">${q[0] ? SI : NO}<span>${q[1]}</span></li>`).join('')}</ul>`; letto.prepend(im);
    const m = document.createElement('canvas'); m.width = 360; m.height = 240; const z = Math.max(360 / im.naturalWidth, 240 / im.naturalHeight), w = im.naturalWidth * z, h = im.naturalHeight * z;
    m.getContext('2d').drawImage(im, (360 - w) / 2, (240 - h) / 2, w, h); img = m.toDataURL('image/jpeg', .8); abilita();
  };
  $('#appendi').onclick = () => { if (!dati.fatte[l.id]) dati.punti += 50; dati.fatte[l.id] = { stelle: 3, foto: img }; giocato(); salva(); casa(); };
  vista.dataset.missione = l.id;
}

vista.onclick = ev => {
  const b = ev.target.closest('button'); if (!b) return;
  if (b.dataset.apri) return apri(b.dataset.apri);
  if (b.dataset.sez) return sezione(b.dataset.sez);
  if (b.dataset.leggi) return dati.lette[b.dataset.leggi] ? lettura(b.dataset.leggi) : leggiFoto(b.dataset.leggi);
  if (b.dataset.rileggi) return leggiFoto(b.dataset.rileggi);
  if (b.dataset.uscita) { if (dati.partenza === null) { dati.partenza = 0; salva(); } return uscite.apri(b.dataset.uscita); }
  if (b.dataset.prep) { turno = { uscita: b.dataset.prep, coda: USCITE.find(u => u.id === b.dataset.prep).es.map((_, i) => `${b.dataset.prep}:${i}`), i: 0, sbagliati: [], foto: '' }; return esercizio(); }
  if (b.dataset.scatto || b.dataset.giudice) return uscite.clic(b);
  if (b.dataset.duello) return duelli.gioca(b.dataset.duello);
  if (b.dataset.inc) return iniziaGiro(+b.dataset.inc);
  if (b.dataset.d) return turno?.azioni?.leva(b.dataset.d, +b.dataset.v);
  const fa = b.dataset.fa;
  if (fa === 'casa') casa();
  if (fa === 'occhio') sfida();
  if (fa === 'amici') { if (dati.partenza === null) { dati.partenza = 0; salva(); } turno = null; duelli.elenco(); }
  if (fa === 'nuova-sfida') duelli.nuova();
  if (fa === 'accetta') duelli.accetta();
  if (fa === 'codice') duelli.codice();
  if (fa === 'zero') { dati.partenza = 0; salva(); casa(); }
  if (fa === 'ingresso') { turno = { ingresso: true, coda: [...INGRESSO], i: 0, sbagliati: [], foto: '' }; esercizio(); }
  if (fa === 'ripasso') { turno = { ripasso: true, coda: dati.errori.slice(0, 5), i: 0, sbagliati: [], foto: '' }; esercizio(); }
  if (fa === 'suono') { dati.muto = !dati.muto; salva(); b.textContent = dati.muto ? 'Suono spento' : 'Suono acceso'; b.setAttribute('aria-pressed', !dati.muto); }
  if (fa === 'mezzo') { dati.mezzo = dati.mezzo === 'telefono' ? '' : 'telefono'; salva(); missione(LEZIONI.find(l => l.id === vista.dataset.missione)); }
  if (fa === 'avanti') { turno.i++; esercizio(); }
  if (['scatta', 'riprova', 'aiuto'].includes(fa)) turno?.azioni?.[fa]();
};

const grading = schermateGrading({ $, dati, salva, giocato, mostra, testata, segna, esito, casa, SI, NO, AVANTI, imposta: (x, nuovo) => { turno = nuovo ? x : Object.assign(turno, x); } });
const duelli = schermateDuello({ $, vista, dati, salva, mostra, testata, copia, domanda: domandaOcchio });
const uscite = schermateUscite({ vista, $, dati, salva, giocato, mostra, testata, SI, NO, suonaEsito });

// Se la pagina si aggiorna a metà lezione, si riprende dallo stesso esercizio.
const hot = window.claude?.hot, avvia = d => { if (d?.turno?.occhio) sfida(); else if (d?.turno?.duello) duelli.gioca(d.turno.duello); else if (d?.turno?.giro || d?.turno?.coda?.every(k => ESERCIZI[k]) && d.turno.coda) { turno = d.turno; esercizio(); } else casa(); };
hot?.snapshot(() => ({ turno: turno && { ...turno, azioni: undefined } }));
hot?.ready ? hot.ready(avvia) : avvia(hot?.data);
}
