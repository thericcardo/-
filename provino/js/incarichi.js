// Incarichi generati: sempre diversi, ma con almeno una soluzione verificata.
const LIVELLI = [null,
  { nome: 'Assistente', frase: 'Mirino elettronico ed esposimetro', sol: [6, 40], toll: 25 },
  { nome: 'Fotografo', frase: 'Mirino ottico: vedi solo la scena', sol: [3, 14], toll: 17 },
  { nome: 'Maestro', frase: 'Niente esposimetro: conti gli stop', sol: [1, 6], toll: 12 }];
const POSE = 3, PREMI = [30, 20, 10];
const GOCCE = ['Gocce nitide', m => m.soggetto <= 1.6, () => 'Le gocce lasciano una traccia: accorcia il tempo.'];
const SETA = ['Acqua setosa', m => m.soggetto >= 50, () => 'Si distinguono ancora le gocce: allunga il tempo.'];
const SCIA = ['Strada in scia', m => m.sciaSfondo >= 9, () => 'La strada è troppo ferma: allunga il tempo.'];
const INSEGUITO = ['Auto riconoscibile', m => m.soggetto <= 2, () => 'Troppo lungo anche per un buon panning: accorcia il tempo.'];
const LEGGIBILE = ['Città riconoscibile', m => m.sfondo <= 8, () => 'La città è una macchia: chiudi il diaframma.'];
const SAGOMA = ['Sagoma e cielo saturo', m => m.stop <= -1 && m.stop >= -2, m => m.stop > -1 ? 'Serve più scura: da uno a due stop sotto la lettura.' : 'Troppo scura: anche il cielo si spegne.'];
const MODELLI = [
  { scena: 'bici', ev: [11, 15], focali: [35, 50, 85], velocita: [5, 8, 12], testo: 'Una rivista di auto d’epoca vuole la coupé perfettamente ferma.', prove: [FERMO, MANO] },
  { scena: 'panning', ev: [10, 15], focali: [35, 50, 85], velocita: [5, 8, 12], testo: 'Il manifesto del raduno deve far sentire la velocità.', prove: [SCIA, INSEGUITO] },
  { scena: 'ritratto', ev: [5, 10], focali: [50, 85, 135], testo: 'Un’agenzia di viaggi vuole una persona di spalle, con la città ridotta a luci.', prove: [STACCO, MANO] },
  { scena: 'ritratto', ev: [6, 10], focali: [50, 85], testo: 'Un giornale vuole la stessa figura con la città ben leggibile dietro.', prove: [LEGGIBILE, MANO] },
  { scena: 'cascata', ev: [8, 12], focali: [24, 35], testo: 'Un centro benessere vuole acqua che sembri seta.', prove: [SETA] },
  { scena: 'cascata', ev: [9, 13], focali: [24, 35], testo: 'Un marchio di giacche impermeabili vuole contare le gocce.', prove: [GOCCE] },
  { scena: 'monti', ev: [10, 14], focali: [24, 35, 50], testo: 'L’ufficio del turismo vuole nitidi fiori e montagne.', prove: [TUTTO, MANO] },
  { scena: 'palco', ev: [3, 7], focali: [35, 50, 85], testo: 'Un marchio di skate vuole il culmine del salto, nitido. Il flash è vietato.', prove: [FERMO, MANO] },
  { scena: 'tramonto', ev: [10, 14], focali: [50, 85], testo: 'Una casa editrice vuole una copertina: figura in sagoma, mare sfocato.', prove: [['Mare sfocato', m => m.sfondo >= 10, () => 'L’orizzonte è troppo netto: apri il diaframma.'], MANO], espo: SAGOMA },
  { scena: 'notte', ev: [4, 7], focali: [24, 35], testo: 'Il comune vuole la via di notte con le scie delle auto.', prove: [['Scie lunghe', m => m.soggetto >= 200, () => 'L’auto non ha ancora disegnato una scia: allunga il tempo.']] },
  { scena: 'animali', ev: [9, 14], focali: [300, 400], testo: 'Una guida naturalistica vuole il falco nitidissimo.', prove: [FERMO, MANO] },
  { scena: 'macro', ev: [11, 15], focali: [100], testo: 'Un entomologo vuole nitidi il bombo e tutto il fiore.', prove: [['Fiore nitido', m => m.coc(.315) <= 2.6, () => 'I petali escono di fuoco: chiudi il diaframma.'], MANO] },
  { scena: 'cibo', ev: [7, 11], focali: [50], testo: 'Un ristorante vuole il piatto nitido e la sala che sfuma.', prove: [['Piatto nitido', m => m.coc(.66) <= 2, () => 'Il bordo dietro è morbido: chiudi un poco il diaframma.'], ['Sala sfumata', m => m.sfondo >= 7.5, () => 'La sala distrae: apri il diaframma.'], MANO] }];
const luceDi = ev => ev >= 14 ? 'Pieno sole' : ev >= 12 ? 'Cielo velato' : ev >= 10 ? 'Ombra' : ev >= 8 ? 'Tramonto' : ev >= 5 ? 'Sera' : 'Quasi buio';
const intero = (r, a, b) => a + Math.floor(r() * (b - a + 1)), scegli = (r, v) => v[Math.floor(r() * v.length)];

function soluzioni(e) {
  const out = [];
  for (let t = 0; t < 13; t++) for (let a = 0; a < 9; a++) for (let iso = 0; iso < 8; iso++) if (controlla(e, { a, t, iso }).every(c => c.ok)) out.push({ a, t, iso });
  return out;
}
function incaricoScatto(r, liv, mod) {
  const b = SCENE[mod.scena], [min, max] = LIVELLI[liv].sol;
  for (let giro = 0; giro < 400; giro++) {
    // L'inquadratura resta uguale: con un'altra focale cambia la distanza.
    const ev = intero(r, ...mod.ev), focale = scegli(r, mod.focali), fuoco = b.fuoco * focale / b.focale;
    const sc = { ...b, ev, focale, fuoco, livelli: b.livelli.map(l => ({ ...l, dist: l.dist === b.fuoco ? fuoco : l.dist })) };
    if (mod.velocita) sc.velocita = scegli(r, mod.velocita);
    const k = intero(r, 0, 5), limite = [`ISO ${ISO[k]} o meno`, m => m.iso <= k, () => `Il cliente non accetta più di ISO ${ISO[k]}: cerca la luce nel tempo o nel diaframma.`];
    const e = { tipo: 'scatto', modo: 'M', sc, testo: mod.testo, prove: [...mod.prove, mod.espo || ESPOSTA, limite], livello: liv, pose: POSE };
    const n = soluzioni(e).length; if (n < min || n > max) continue;
    const a = limita(Math.round(ev / 2), 0, 8);
    e.nota = `${luceDi(ev)}, ${focale} mm, ${b.panning ? 'segui l’auto in panning' : b.treppiede ? 'sul treppiede' : 'a mano libera'}. Massimo ISO ${ISO[k]}.` + (liv === 3 ? ` Lettura della luce: ${DIAFRAMMI[a]}, ${TEMPI[ev - 1 - a]}, ISO 100.` : '');
    do e.inizio = { a: intero(r, 0, 8), t: intero(r, 0, 12), iso: 0 }; while (controlla(e, e.inizio).every(c => c.ok) || Math.abs(errore(sc, e.inizio)) > 4);
    return e;
  }
  return null;
}
function incaricoLuce(r, liv) {
  const toll = LIVELLI[liv].toll, b = { az: scegli(r, [-1, 1]) * intero(r, 6, 22) * 5, el: intero(r, 1, 11) * 5, dim: intero(r, 0, 4) };
  return {
    tipo: 'luce', testo: 'Ricostruisci questa luce.', nota: 'Il cliente ha solo la foto. Leggi le ombre: dove cadono, quanto scendono, quanto sono nette.', bersaglio: b, livello: liv, pose: POSE,
    inizio: { az: 0, el: 20, dim: b.dim > 2 ? 0 : 4 },
    prove: [['Direzione', l => Math.abs(l.az - b.az) <= toll, l => `Lampada più a ${b.az > l.az ? 'destra' : 'sinistra'}: confronta l’ombra del naso.`],
      ['Altezza', l => Math.abs(l.el - b.el) <= toll, l => b.el > l.el ? 'Lampada più alta: nella foto le ombre scendono di più.' : 'Lampada più bassa: nella foto le ombre scendono meno.'],
      ['Morbidezza', l => Math.abs(l.dim - b.dim) <= 1, l => b.dim > l.dim ? 'Sorgente più grande: nella foto i bordi delle ombre sfumano.' : 'Sorgente più piccola: nella foto i bordi delle ombre sono netti.']]
  };
}
// Stesso seme e livello, stessi cinque incarichi.
function giroIncarichi(seme, liv) {
  const r = casuale((seme * 7919 + liv * 104729) % 2147483646 + 1); r(); r(); r();
  const mod = [...MODELLI], out = [];
  while (out.length < 3) { const e = incaricoScatto(r, liv, mod.splice(Math.floor(r() * mod.length), 1)[0]); if (e) out.push(e); }
  out.splice(1, 0, incaricoLuce(r, liv)); out.push(incaricoLuce(r, liv));
  return out;
}
