// Sfida fra amici senza server: il codice contiene il numero della sfida (quindi le foto), le risposte e il nome.
// VERSIONE va aumentata se cambiano le foto o i difetti, altrimenti lo stesso codice darebbe foto diverse. Un test lo controlla.
const VERSIONE = 1, SEMI = 36 ** 5;
const pulisciNome = t => String(t || '').normalize('NFC').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim().slice(0, 12).trim();
const inEsa = t => [...new TextEncoder().encode(t)].map(b => b.toString(16).padStart(2, '0')).join('');
const daEsa = t => new TextDecoder().decode(new Uint8Array((t.match(/../g) || []).map(b => parseInt(b, 16))));
function controllo(t) { let h = 2166136261; for (const c of t) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return ((h >>> 0) % 36 ** 4).toString(36).padStart(4, '0'); }

const finita = esiti => esiti.length === GRADI_OCCHIO && esiti.every(x => x.length === 2);
function sfidaDuello(seme) {
  const r = dado(seme * 7919 + 1);
  return componi(mescola([...FOTO_OCCHIO, ...FOTO].map(f => f.id), r).slice(0, GRADI_OCCHIO), r);
}
// tipo: s = chi lancia la sfida, r = chi risponde.
function scriviCodice({ tipo, seme, esiti, nome }) {
  const t = `PRV${VERSIONE}-${tipo}-${seme.toString(36)}-${parseInt(esiti.flat().join(''), 2).toString(36)}-${inEsa(pulisciNome(nome))}`.toLowerCase();
  return `${t}-${controllo(t)}`.toUpperCase();
}
// Accetta anche il messaggio intero, non solo il codice.
function leggiCodice(testo) {
  const m = String(testo).toLowerCase().match(/prv(\d+)-([sr])-([0-9a-z]{1,5})-([0-9a-z]{1,2})-((?:[0-9a-f]{2})*)-([0-9a-z]{4})(?![0-9a-z])/);
  if (!m) return { errore: 'Qui non trovo un codice. Incolla tutto il messaggio che hai ricevuto.' };
  if (+m[1] !== VERSIONE) return { errore: 'Questo codice viene da un’altra versione del gioco. Ricaricate la pagina tutti e due e rifate la sfida.' };
  const seme = parseInt(m[3], 36), bit = parseInt(m[4], 36);
  if (controllo(m[0].slice(0, -5)) !== m[6] || !seme || bit >= 4 ** GRADI_OCCHIO) return { errore: 'Il codice è rovinato: manca un pezzo o è cambiata una lettera. Fattelo rimandare.' };
  const b = bit.toString(2).padStart(2 * GRADI_OCCHIO, '0');
  return { tipo: m[2], seme, nome: pulisciNome(daEsa(m[5])), esiti: Array.from({ length: GRADI_OCCHIO }, (_, i) => [+b[2 * i], +b[2 * i + 1]]) };
}
const uguali = (a, b) => a.nome === b.nome && a.esiti.join() === b.esiti.join();
// Mette il codice al suo posto. Torna { errore }, { seme } se la sfida c'è già, { invito } se è da giocare.
function apriCodice(duelli, testo) {
  const c = leggiCodice(testo); if (c.errore) return c;
  const d = duelli[c.seme]; if (!d) return { invito: c };
  const io = finita(d.esiti) && { nome: d.nome, esiti: d.esiti };
  if (c.tipo === d.tipo && (c.tipo === 's' || io && uguali(c, io))) return { errore: 'Questo è il tuo codice: mandalo al tuo amico.' };
  if (!d.rivali.some(x => uguali(x, c)) && d.rivali.length < 20) d.rivali.push({ nome: c.nome, esiti: c.esiti });
  return { seme: c.seme };
}
function verdetto(d) {
  const io = puntiOcchio(d.esiti), altri = d.rivali.map(x => puntiOcchio(x.esiti)), sopra = altri.filter(p => p > io).length, pari = altri.filter(p => p === io).length;
  if (!altri.length) return `${io} su 100`;
  if (altri.length === 1) return sopra ? `Hai perso ${io} a ${altri[0]}` : pari ? `Pari: ${io} a ${altri[0]}` : `Hai vinto ${io} a ${altri[0]}`;
  return `Sei ${sopra + 1}° su ${altri.length + 1}${pari ? ', a pari merito' : ''}`;
}

function schermateDuello({ $, vista, dati, salva, mostra, testata, copia, domanda }) {
  const chi = x => x.nome || 'Il tuo amico', campoNome = () => `<label for="nome"><b>Il tuo nome</b> (facoltativo, lo vede il tuo amico)</label><input type="text" id="nome" maxlength="12" autocomplete="nickname" value="${pulisciNome(dati.nome)}">`;
  const campoCodice = testo => `<label for="codice"><b>${testo}</b></label><textarea id="codice" rows="3" autocapitalize="off" autocomplete="off" spellcheck="false"></textarea><p id="avviso" class="male" aria-live="polite"></p><div class="az"><button class="btn piano" data-fa="codice">Apri il codice</button></div>`;
  const prendiNome = () => { if ($('#nome')) { dati.nome = pulisciNome($('#nome').value); salva(); } };
  function crea(seme, tipo, rivali) {
    dati.duelli[seme] = { quando: Date.now(), tipo, nome: dati.nome, esiti: [], rivali };
    Object.entries(dati.duelli).sort((a, b) => b[1].quando - a[1].quando).slice(30).forEach(([k]) => delete dati.duelli[k]);
    salva(); gioca(seme);
  }
  function nuova() { prendiNome(); let s; do s = 1 + Math.floor(Math.random() * (SEMI - 1)); while (dati.duelli[s]); crea(s, 's', []); }
  function gioca(seme) { const d = dati.duelli[seme]; if (!d) return elenco(); if (finita(d.esiti)) return risultato(seme); domanda(d, sfidaDuello(+seme), +seme); }
  function elenco() {
    const v = Object.entries(dati.duelli).sort((a, b) => b[1].quando - a[1].quando);
    mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo"><h2 tabindex="-1">Sfida un amico</h2><p class="spiega">Stesse cinque foto, un solo tentativo, ognuno quando vuole. Alla fine il gioco ti dà un codice da mandare in chat.</p>
    <div class="modulo">${campoNome()}<div class="az"><button class="btn rosso" data-fa="nuova-sfida">Gioca e lancia la sfida</button></div></div>
    <div class="modulo">${campoCodice('Hai ricevuto un codice? Incolla qui il messaggio')}</div>
    ${v.length ? `<h3 class="domanda">Le tue sfide</h3><div class="scelte duelli">${v.map(([k, d]) => `<button class="scelta" data-duello="${k}"><b>${!finita(d.esiti) ? 'Da finire' : d.rivali.length ? verdetto(d) : `${verdetto(d)}, aspetti la risposta`}</b> <span>${d.rivali.length === 1 ? `contro ${d.rivali[0].nome || 'un amico'}, ` : ''}${new Date(d.quando).toLocaleDateString('it-IT', { day: 'numeric', month: 'long' })}</span></button>`).join('')}</div>` : ''}</div></div>`, 'h2');
  }
  let invitato = null;
  function invito(c) {
    invitato = c;
    mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo"><h2 tabindex="-1">${chi(c)} ha fatto ${puntiOcchio(c.esiti)} su 100</h2><p class="spiega">Ora tocca a te: stesse cinque foto, un solo tentativo. Una versione su tre è buona, trovala e di’ che cosa non va in un’altra.</p>
    <div class="modulo">${campoNome()}<div class="az"><button class="btn rosso" data-fa="accetta">Accetta la sfida</button><button class="btn piano" data-fa="amici">Non ora</button></div></div></div></div>`, 'h2');
  }
  function accetta() { const c = invitato; if (!c) return elenco(); prendiNome(); invitato = null; crea(c.seme, 'r', [{ nome: c.nome, esiti: c.esiti }]); }
  function codice() {
    prendiNome(); const e = apriCodice(dati.duelli, $('#codice').value);
    if (e.errore) { $('#avviso').textContent = e.errore; return $('#codice').focus(); }
    if (e.invito) return invito(e.invito);
    salva(); gioca(e.seme);
  }
  function risultato(seme) {
    const d = dati.duelli[seme], io = puntiOcchio(d.esiti), tutti = [{ nome: 'Tu', esiti: d.esiti }, ...d.rivali.map(x => ({ nome: chi(x), esiti: x.esiti }))].sort((a, b) => puntiOcchio(b.esiti) - puntiOcchio(a.esiti));
    const perso = d.rivali.some(x => puntiOcchio(x.esiti) > io), diff = d.rivali.length === 1 ? d.esiti.map((x, i) => puntiOcchio([x]) - puntiOcchio([d.rivali[0].esiti[i]])) : [], k = diff.findIndex(x => x < 0);
    const frase = !d.rivali.length ? 'Ora manda la sfida: copia il messaggio e incollalo in chat, anche a più persone.' : k >= 0 && perso ? `Hai perso punti sulla ${k + 1}ª foto.` : d.tipo === 'r' ? 'Manda la risposta, così lo vede anche il tuo amico.' : perso ? 'Chiedi la rivincita.' : 'Chiedigli se vuole la rivincita.';
    mostra(`<div class="fine largo"><h2 tabindex="-1">${verdetto(d)}</h2><p class="dice">${frase}</p>
    <table class="punti"><caption class="solo-voce">Punti per ogni foto</caption><thead><tr><td></td>${sfidaDuello(+seme).map((e, i) => `<th scope="col"><img src="foto/${fotoOcchio(e.id).file}.jpg" alt="Foto ${i + 1}"></th>`).join('')}<th scope="col">Totale</th></tr></thead><tbody>${tutti.map(x => `<tr><th scope="row">${x.nome}</th>${x.esiti.map(y => `<td>${puntiOcchio([y])}</td>`).join('')}<td><b>${puntiOcchio(x.esiti)}</b></td></tr>`).join('')}</tbody></table>
    <div class="az quattro"><button class="btn" id="copia">${d.tipo === 's' ? 'Copia la sfida' : 'Copia la risposta'}</button>${d.rivali.length ? '<button class="btn piano" data-fa="nuova-sfida">Rivincita</button>' : ''}<button class="btn piano" data-fa="amici">Tutte le sfide</button><button class="btn piano" data-fa="casa">Torna al provino</button></div>
    <div class="modulo">${campoCodice(d.tipo === 's' ? 'Ti ha risposto? Incolla qui il suo messaggio' : 'Hai altri codici di questa sfida? Incollali qui')}</div></div>`, 'h2');
    const cod = scriviCodice({ tipo: d.tipo, seme: +seme, esiti: d.esiti, nome: d.nome });
    copia(d.tipo === 's' ? `Ti sfido a L’occhio, su Provino: ho fatto ${io} su 100. Apri il gioco, tocca “Sfida un amico” e incolla questo messaggio.\n${cod}` : `Ho risposto alla sfida: ${io} su 100. Incolla questo messaggio nel gioco e vedi il confronto.\n${cod}`);
  }
  return { elenco, nuova, gioca, accetta, codice };
}
