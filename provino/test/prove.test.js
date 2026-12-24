// node --test provino/test
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const leggi = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const T = vm.runInNewContext(['fotocamera.js', 'scene-posti.js', 'scene-foto.js', 'scene.js', 'gesso.js', 'exif.js', 'lezioni.js', 'grading.js', 'incarichi.js', 'uscite.js', 'leggere.js', 'occhio-foto.js', 'occhio.js', 'ritorno.js', 'duello.js'].map(leggi).join('\n') +
  ';({segnaGiorno,tornatoDopo,testoGiorni,FOTO_SCENE,POSTI_SCENE,PANORAMI,dentroPanorama,ESERCIZI,INGRESSO,SCENE,scenaDi,errore,risolvi,controlla,leggiExif,LEZIONI,giroIncarichi,soluzioni,LIVELLI,USCITE,voto,analizza,diverse,recente,tecnica,leggiGiudizio,punteggio,premio,CRITERI,FOTO,SEZIONI,dentro,leggiRitaglio,richiestaSezione,richiesta,sfidaOcchio,difettiDi,DIFETTI,INDIZI,ESCLUSI,simili,puntiOcchio,andamento,puntoDebole,sfidaDuello,scriviCodice,leggiCodice,apriCodice,verdetto,pulisciNome,finita,VERSIONE,FOTO_OCCHIO,fotoOcchio,curva,tabella,sviluppaPixel,somma,NEUTRA,VOCI,RICETTE,UNITA})', { Math, Date, TextEncoder, TextDecoder });

for (const [k, e] of Object.entries(T.ESERCIZI)) test(`${k} ${e.testo}`, () => {
  if (e.prove) {
    assert(!T.controlla(e, e.inizio).every(c => c.ok), 'è già risolto in partenza');
    const s = T.risolvi(e); assert(s, 'nessuna soluzione');
    assert(T.controlla(e, s).every(c => c.ok));
  } else if (e.tipo === 'tocca') {
    assert(e.perche); for (const [x, y] of e.zone) assert(T.dentro(e.zone, x, y)); let n = 0;
    for (let i = 0; i < 2500; i++) n += T.dentro(e.zone, i % 50 * 2 + 1, Math.floor(i / 50) * 2 + 1); assert(n / 2500 < .3, 'zona troppo grande: si indovina a caso');
  } else {
    assert(e.giusta >= 0 && e.giusta < e.opz.length); assert(e.perche);
    if (e.tipo === 'foto') for (const o of e.opz) assert.equal(T.errore(T.scenaDi(e), o), 0, 'le foto a confronto devono avere la stessa esposizione');
  }
});
test('il test d’ingresso usa esercizi pratici esistenti', () => T.INGRESSO.forEach(k => assert(T.ESERCIZI[k].prove)));

for (const liv of [1, 2, 3]) test(`incarichi, livello ${liv}: 60 giri risolvibili`, () => {
  const testi = new Set();
  for (let seme = 1; seme <= 60; seme++) {
    const g = T.giroIncarichi(seme, liv); assert.equal(g.length, 5);
    for (const e of g) {
      assert(!T.controlla(e, e.inizio).every(c => c.ok), 'parte già risolto');
      assert(T.controlla(e, T.risolvi(e)).every(c => c.ok), 'la soluzione mostrata non funziona');
      if (e.tipo === 'scatto') { const n = T.soluzioni(e).length, [a, b] = T.LIVELLI[liv].sol; assert(n >= a && n <= b); assert(!/undefined|NaN/.test(e.nota), e.nota); testi.add(e.testo); }
    }
  }
  assert(testi.size >= 6, 'poca varietà: ' + testi.size);
});
test('il giro del giorno è uguale per tutti', () => {
  const f = s => JSON.stringify(T.giroIncarichi(s, 2)); assert.equal(f(20261222), f(20261222)); assert.notEqual(f(20261222), f(20261223));
});

test('voti: 200 punti a lettera, S solo a 1000', () => {
  assert.equal([0, 199, 200, 400, 600, 800, 999, 1000].map(T.voto).join(''), 'EEDCBAAS'); assert(T.premio(1000) > T.premio(999) * 2);
});
const pieno = { criteri: Array(6).fill({ voto: 5, perche: 'x' }), foto: Array(3).fill({ bene: 'a', male: 'b', prossima: 'c' }), sintesi: 's' };
test('punteggio: estremi raggiungibili e tetto senza Claude', () => {
  const max = { prep: 100, distinte: 10, tecniche: [100, 100, 100] };
  assert.equal(T.punteggio({ ...max, giudizio: T.leggiGiudizio(pieno) }).totale, 1000);
  assert.equal(T.voto(T.punteggio({ ...max, si: Array(6).fill(true) }).totale), 'B');
  assert.equal(T.punteggio({ prep: 0, distinte: 0, tecniche: [0, 0, 0], si: [] }).totale, 0);
});
test('giudizio malformato o fuori scala', () => {
  for (const g of [null, {}, 'ciao', { ...pieno, criteri: [] }, { ...pieno, foto: [1] }, { ...pieno, criteri: Array(6).fill({ voto: 'boh' }) }]) assert.equal(T.leggiGiudizio(g), null);
  assert.equal(T.leggiGiudizio({ ...pieno, criteri: Array(6).fill({ voto: 99 }) }).criteri[0].voto, 5);
});
test('foto doppie contano una volta', () => { const a = Array(768).fill(10), b = Array(768).fill(80); assert.equal(T.diverse([a, a, b, a]), 2); });
test('analisi: bianca, nera e nitida', () => {
  const w = 320, h = 240, img = f => { const d = new Uint8ClampedArray(w * h * 4); for (let i = 0; i < w * h; i++) d[i * 4] = d[i * 4 + 1] = d[i * 4 + 2] = f(i % w, i / w | 0); return d; };
  assert.equal(T.analizza(img(() => 255), w, h).punti.esposizione, 0); assert.equal(T.analizza(img(() => 0), w, h, true).punti.esposizione, 0);
  assert.equal(T.analizza(img((x, y) => (x >> 3) + (y >> 3) & 1 ? 190 : 60), w, h).punti.nitidezza, 40);
  assert.equal(T.analizza(img(x => 125 + 65 * Math.sin(x / 12)), w, h).punti.nitidezza, 0);
});

function jpeg(le) {
  const b = Buffer.alloc(200), w16 = (v, o) => le ? b.writeUInt16LE(v, o) : b.writeUInt16BE(v, o), w32 = (v, o) => le ? b.writeUInt32LE(v, o) : b.writeUInt32BE(v, o);
  b.writeUInt32BE(0xFFD8FFE1, 0); b.writeUInt16BE(190, 4); b.write('Exif\0\0', 6); const B = 12;
  b.write(le ? 'II' : 'MM', B); w16(42, B + 2); w32(8, B + 4);
  const voce = (o, tag, tipo, n) => { w16(tag, o); w16(tipo, o + 2); w32(n, o + 4); };
  w16(1, B + 8); voce(B + 10, 0x8769, 4, 1); w32(26, B + 18);
  w16(4, B + 26); let o = B + 28;
  voce(o, 0x829A, 5, 1); w32(90, o + 8); voce(o + 12, 0x829D, 5, 1); w32(98, o + 20);
  voce(o + 24, 0x8827, 3, 1); w16(800, o + 32); voce(o + 36, 0x9003, 2, 20); w32(106, o + 44);
  w32(1, B + 90); w32(500, B + 94); w32(28, B + 98); w32(10, B + 102); b.write('2026:12:20 18:30:00', B + 106);
  return b.buffer.slice(b.byteOffset, b.byteOffset + b.length);
}
for (const le of [true, false]) test(`EXIF ${le ? 'little' : 'big'} endian`, () => {
  const r = T.leggiExif(jpeg(le));
  assert.equal(r.t, 1 / 500); assert.equal(r.f, 2.8); assert.equal(r.iso, 800); assert.equal(r.data.getDate(), 20);
});
test('file senza dati o non JPEG', () => { assert.equal(T.leggiExif(new ArrayBuffer(50)), null); assert.equal(T.leggiExif(jpeg(true).slice(0, 40)), null); });
test('leggere le foto: dati completi e risposte non sempre nella stessa posizione', () => {
  for (const f of T.FOTO) {
    assert(fs.existsSync(path.join(__dirname, '../foto', f.id + '.jpg')), f.id); assert(T.SEZIONI.some(s => s.id === f.sez)); assert.equal(f.legge.length, 5); assert(f.meglio && f.credito && f.linee);
    for (const e of f.es) if (e.tipo === 'confronto') for (const { r: [x, y, w, h] } of e.opz) assert(x >= 0 && y >= 0 && x + w <= 1 && y + h <= 1);
  }
  for (const s of T.SEZIONI) assert.equal(T.FOTO.filter(f => f.sez === s.id).length, 12, s.id);
  for (const s of T.SEZIONI) for (const g of ['Cibo', 'Strada', 'Viaggi']) assert.ok(T.FOTO.some(f => f.sez === s.id && f.genere === g), s.id + ' senza ' + g);
  const autori = {}; for (const f of T.FOTO.filter(f => f.credito.includes('Skitterphoto'))) { const a = f.credito.split(',')[0]; autori[a] = (autori[a] || 0) + 1; }
  assert.ok(Object.keys(autori).length >= 15, 'troppo pochi autori di oggi');
  assert.equal(new Set(T.FOTO.map(f => f.id)).size, 60); assert(!T.FOTO.some(f => T.USCITE.some(u => u.id === f.id) || T.LEZIONI.some(l => l.id === f.id)));
});
test('la composizione pesa più di ogni altra voce', () => {
  assert.equal(T.CRITERI.reduce((a, c) => a + c[2], 0), 700); assert(T.CRITERI.slice(1).every(c => c[2] < T.CRITERI[0][2]));
});
test('ritagli proposti: si accettano solo quelli sensati', () => {
  assert.equal(T.leggiRitaglio({ x: .1, y: 0, w: .8, h: .9 }).join(), '0.1,0,0.8,0.9');
  for (const r of [null, {}, { x: .5, y: 0, w: .8, h: 1 }, { x: 0, y: 0, w: 1, h: 1 }, { x: 0, y: 0, w: .1, h: .1 }, { x: '0', y: 0, w: .8, h: .8 }, { x: -.1, y: 0, w: .8, h: .8 }]) assert.equal(T.leggiRitaglio(r), null);
  assert(T.richiestaSezione(T.SEZIONI[0]).includes('ritaglio')); assert(!/undefined/.test(T.richiesta(T.USCITE[0], true, 10) + T.richiestaSezione(T.SEZIONI[1])));
});

// Se una regola che non guarda la foto indovina spesso, l'esercizio non insegna niente.
test('i confronti non si indovinano senza guardare', () => {
  const c = T.FOTO.map(f => f.es.find(e => e.tipo === 'confronto')), n = c.length;
  const quota = f => c.filter(f).length / n, area = o => o.r[2] * o.r[3], intera = o => o.r.join() === '0,0,1,1' && !o.filtro;
  for (const e of c) { assert.equal(e.opz.length, 3, e.testo); assert.equal(new Set(e.opz.map(o => JSON.stringify(o))).size, 3, e.testo); }
  // Un'opzione sbagliata deve sembrare possibile: niente francobolli, niente filtri che distruggono la foto.
  for (const e of c) for (const o of e.opz) {
    assert(area(o) >= .2 * area(e.opz[e.giusta]), 'ritaglio troppo piccolo: ' + e.testo);
    for (const [, f, v] of o.filtro.matchAll(/([\w-]+)\(([\d.]+)/g)) {
      const [min, max] = { blur: [0, 2], brightness: [.5, 1.7], contrast: [.7, 1.3], saturate: [.3, 2.2], sepia: [0, .6] }[f] || [];
      assert(+v >= min && +v <= max, `filtro troppo evidente ${o.filtro}: ${e.testo}`);
    }
  }
  assert(quota(e => intera(e.opz[e.giusta])) <= .5, 'vince troppo spesso l’originale');
  assert(quota(e => e.opz.every(o => area(o) <= area(e.opz[e.giusta]))) <= .5, 'vince troppo spesso la più ampia');
  for (const i of [0, 1, 2]) assert(Math.abs(quota(e => e.giusta === i) - 1 / 3) < .1, `posizione ${i}`);
});
test('le domande sulle foto non si indovinano dalla forma', () => {
  const d = T.FOTO.map(f => f.es.find(e => e.tipo === 'testo')), n = d.length, l = e => e.opz.map(o => o.length);
  const quota = f => d.filter(f).length / n;
  for (const e of d) { assert.equal(e.opz.length, 3, e.testo); assert(Math.max(...l(e)) - Math.min(...l(e)) <= 14, e.testo); }
  assert(quota(e => l(e)[e.giusta] === Math.max(...l(e))) <= .42, 'vince troppo spesso la più lunga');
  assert(quota(e => l(e)[e.giusta] === Math.min(...l(e))) <= .42, 'vince troppo spesso la più corta');
  for (const i of [0, 1, 2]) assert(Math.abs(quota(e => e.giusta === i) - 1 / 3) < .1, `posizione ${i}`);
});

const giorni = Array.from({ length: 400 }, (_, i) => new Date(Date.UTC(2026, 11, 22 + i)).toISOString().slice(0, 10));
test('L’occhio: 400 giorni validi, uguali per tutti, foto ripetute solo dopo 24 giorni', () => {
  assert.equal(T.FOTO_OCCHIO.length, 60); const tutte = [...T.FOTO, ...T.FOTO_OCCHIO].map(f => f.id); assert.equal(new Set(tutte).size, 120);
  for (const g of tutte) { assert(T.difettiDi(g).length >= 3, g); const f = T.fotoOcchio(g); assert(f.nome && /CC0|NASA|pubblico/i.test(f.credito), g + ' ' + f.credito); assert(fs.existsSync(path.join(__dirname, '../foto', f.file + '.jpg')), g); }
  for (const id of [...Object.keys(T.INDIZI), ...Object.keys(T.ESCLUSI)]) assert(tutte.includes(id), id);
  const visti = {};
  giorni.forEach((g, i) => {
    const s = T.sfidaOcchio(g); assert.equal(JSON.stringify(s), JSON.stringify(T.sfidaOcchio(g))); assert.equal(s.length, 5);
    for (const e of s) {
      if (visti[e.id] != null) assert.equal(i - visti[e.id], 24, `${e.id} torna troppo presto`); visti[e.id] = i;
      assert.equal(e.opz.length, 3); assert.equal(e.opz.filter(o => !o.difetto).length, 1); assert.equal(e.opz[e.giusta].difetto, '');
      assert(e.chiedi >= 0 && e.chiedi !== e.giusta); assert.equal(new Set(e.cause).size, 3);
      for (const c of e.cause) { assert(T.DIFETTI[c]); for (const d of e.cause) assert(!(c !== d && T.simili(c, d)), `${e.id}: ${c} e ${d} si confondono`); }
      for (const o of e.opz) { if (o.difetto) assert(e.cause.includes(o.difetto)); const [x, y, w, h] = o.r; assert(x >= -1e-9 && y >= -1e-9 && x + w <= 1 + 1e-9 && y + h <= 1 + 1e-9 && w > .55, `${g} ${e.id} ${o.r}`); }
      const s0 = T.INDIZI[e.id]?.s, r = e.opz[e.giusta].r; // la versione buona non taglia mai il soggetto
      if (s0) assert(r[0] <= s0[0] + 1e-9 && r[1] <= s0[1] + 1e-9 && r[0] + r[2] >= s0[0] + s0[2] - 1e-9 && r[1] + r[3] >= s0[1] + s0[3] - 1e-9, `${g} ${e.id}: soggetto tagliato nella buona`);
    }
  });
});
test('L’occhio: posizione e zoom non fanno indovinare', () => {
  const e = giorni.flatMap(T.sfidaOcchio), quota = f => e.filter(f).length / e.length, w = o => o.r[2];
  for (const i of [0, 1, 2]) assert(Math.abs(quota(x => x.giusta === i) - 1 / 3) < .04, `posizione ${i}`);
  for (const i of [0, 1, 2]) assert(Math.abs(quota(x => x.opz[x.chiedi].difetto === x.cause[i]) - 1 / 3) < .04, `risposta ${i}`);
  const larga = quota(x => x.opz.every(o => w(o) <= w(x.opz[x.giusta]))), stretta = quota(x => x.opz.every(o => w(o) >= w(x.opz[x.giusta])));
  assert(larga < .45 && stretta < .45, `zoom: ${larga} ${stretta}`);
  const conta = {}; for (const x of e) for (const o of x.opz) if (o.difetto) conta[o.difetto] = (conta[o.difetto] || 0) + 1;
  for (const d of Object.keys(T.DIFETTI)) assert(conta[d] > 100, `${d} quasi mai usato: ${conta[d]}`);
});
test('L’occhio: punti, medie e punto debole', () => {
  assert.equal(T.puntiOcchio([[1, 1], [1, 0], [0, 1], [0, 0], [1, 1]]), 60);
  const a = T.andamento({ '2026-12-22': 80, '2026-12-16': 60, '2026-12-15': 40, '2026-12-09': 20, '2026-12-08': 100 }, '2026-12-22');
  assert.equal(a.ora, 70); assert.equal(a.prima, 30); assert.equal(a.migliore, 100); assert.equal(T.andamento({ '2026-12-22': 50 }, '2026-12-22').prima, null);
  assert.equal(T.puntoDebole({ storta: [1, 4], scura: [2, 3], bordo: [0, 2] }), 'storta'); assert.equal(T.puntoDebole({ storta: [4, 4] }), '');
});

test('color grading: neutra non cambia niente, ogni cursore va nel verso giusto', () => {
  for (let c = 0; c < 3; c++) for (let v = 0; v <= 1; v += .1) assert(Math.abs(T.curva(T.NEUTRA, c, v) - v) < 1e-9);
  const px = (p, ...rgb) => [...T.sviluppaPixel([...rgb, 255], { ...T.NEUTRA, ...p })];
  assert.deepEqual(px({}, 10, 128, 240), [10, 128, 240, 255]);
  const g = [128, 128, 128]; let q = px({ temp: 50 }, ...g); assert(q[0] > 128 && q[2] < 128); q = px({ temp: -50 }, ...g); assert(q[0] < 128 && q[2] > 128);
  q = px({ tinta: 50 }, ...g); assert(q[1] < 128 && q[0] > 128); q = px({ neri: 50 }, 0, 0, 0); assert(q[0] > 20 && q[0] === q[2]);
  q = px({ sat: -100 }, 200, 80, 40); assert(Math.abs(q[0] - q[2]) <= 1); q = px({ contr: 60 }, 60, 128, 200); assert(q[0] < 60 && Math.abs(q[1] - 128) <= 1 && q[2] > 200);
  const buio = px({ ombre: -60 }, 40, 40, 40), luce = px({ ombre: -60 }, 230, 230, 230); assert(buio[2] - buio[0] > 25 && luce[2] - luce[0] < 6, 'le ombre non devono colorare le luci');
  const chiaro = px({ luci: 60 }, 220, 220, 220), nero = px({ luci: 60 }, 30, 30, 30); assert(chiaro[0] - chiaro[2] > 25 && nero[0] - nero[2] < 6);
  for (const p of T.RICETTE) for (let c = 0; c < 3; c++) { const t = T.tabella({ ...T.NEUTRA, ...p.p }, c); t.forEach((v, i) => { assert(v >= 0 && v <= 1); if (i) assert(v >= t[i - 1] - 1e-9, p.nome + ': toni invertiti'); }); }
});
test('color grading: esercizi con dati coerenti', () => {
  const es = Object.entries(T.ESERCIZI).filter(([k]) => /^g\d/.test(k)); assert.equal(es.length, 20);
  for (const [k, e] of es) {
    if (e.tipo === 'testo') { assert.equal(e.opz.length, 3, k); continue; }
    assert(fs.existsSync(path.join(__dirname, '../foto', e.img + '.jpg')), k);
    for (const [n, v] of Object.entries(T.risolvi(e))) { assert(T.VOCI[n]); assert(v % 10 === 0 && (e.leve.includes(n) || v === 0), `${k}: ${n} non raggiungibile`); }
    for (const n of e.leve) for (const v of [-100, 100]) for (const c of T.controlla(e, { ...e.inizio, [n]: n === 'neri' ? Math.max(0, v) : v })) assert(c.ok || c.aiuto.length > 5, `${k}: manca un aiuto`);
    if (e.base) for (const n of Object.keys(e.base)) assert.equal(e.base[n] + T.risolvi(e)[n], 0, `${k}: la soluzione deve essere neutra`);
  }
  const d = es.filter(([, e]) => e.tipo === 'testo').map(([, e]) => e), piu = d.filter(e => e.opz[e.giusta].length === Math.max(...e.opz.map(o => o.length))).length;
  assert(piu <= d.length / 2, 'vince troppo spesso la più lunga: ' + piu); for (const i of [0, 1, 2]) assert(d.filter(e => e.giusta === i).length >= 2);
});

const perfetti = [[1, 1], [1, 1], [1, 1], [1, 1], [1, 1]], meta = [[1, 0], [0, 1], [1, 1], [0, 0], [1, 0]];
test('sfida fra amici: stesso codice, stesse foto; ogni sfida è valida', () => {
  for (let k = 1; k <= 400; k++) {
    const seme = k * 151007 % 60466175 + 1, s = T.sfidaDuello(seme); assert.equal(JSON.stringify(s), JSON.stringify(T.sfidaDuello(seme))); assert.equal(new Set(s.map(e => e.id)).size, 5);
    for (const e of s) { assert.equal(e.opz.filter(o => !o.difetto).length, 1); assert(e.chiedi >= 0 && e.chiedi !== e.giusta); assert.equal(new Set(e.cause).size, 3); for (const o of e.opz) assert(o.r.every(v => v >= -1e-9 && v <= 1 + 1e-9)); }
  }
});
test('sfida fra amici: se cambiano foto o difetti va aumentata VERSIONE', () => {
  const impronta = require('node:crypto').createHash('sha256').update(JSON.stringify([1, 2024, 777777, 60466175].map(T.sfidaDuello))).digest('hex').slice(0, 12);
  assert.equal(`${T.VERSIONE}:${impronta}`, '1:68be8c9f497b', 'le stesse sfide darebbero foto diverse: aumenta VERSIONE e aggiorna questa riga');
});
test('sfida fra amici: il codice va e torna, anche dentro un messaggio', () => {
  for (const nome of ['', 'Zoë', 'Anna Maria 2', '山田太郎', 'Лена']) for (const esiti of [perfetti, meta, perfetti.map(() => [0, 0])]) for (const seme of [1, 35, 60466175]) for (const tipo of ['s', 'r']) {
    const c = T.scriviCodice({ tipo, seme, esiti, nome }), l = T.leggiCodice(`Ti sfido!\n${c}\nInviato dal telefono`);
    assert.deepEqual(JSON.parse(JSON.stringify(l)), { tipo, seme, nome, esiti }); assert.equal(T.leggiCodice(` ${c.toLowerCase()}. `).seme, seme);
  }
  const c = T.scriviCodice({ tipo: 's', seme: 12345, esiti: meta, nome: 'Ugo' });
  for (let i = 0; i < c.length; i++) { const x = c[i] === '7' ? '8' : '7'; assert(T.leggiCodice(c.slice(0, i) + x + c.slice(i + 1)).errore, 'errore non visto alla lettera ' + i); assert(T.leggiCodice(c.slice(0, i)).errore); }
  assert(T.leggiCodice('').errore && T.leggiCodice('ciao').errore); assert(!/[<>&"']/.test(T.pulisciNome('<img src=x onerror="a">')));
});
test('sfida fra amici: giro completo fra due persone e in gruppo', () => {
  const anna = {}, ugo = {}; anna[99] = { tipo: 's', nome: 'Anna', esiti: meta, rivali: [] };
  const invio = T.scriviCodice({ ...anna[99], seme: 99 }); assert(T.apriCodice(anna, invio).errore, 'il proprio codice non si gioca');
  const { invito } = T.apriCodice(ugo, invio); assert.equal(invito.nome, 'Anna'); ugo[99] = { tipo: 'r', nome: 'Ugo', esiti: perfetti, rivali: [{ nome: invito.nome, esiti: invito.esiti }] };
  assert.equal(T.verdetto(ugo[99]), 'Hai vinto 100 a 50'); const risposta = T.scriviCodice({ ...ugo[99], seme: 99 });
  assert(T.apriCodice(ugo, risposta).errore); assert.equal(T.apriCodice(anna, risposta).seme, 99); T.apriCodice(anna, risposta); assert.equal(anna[99].rivali.length, 1); assert.equal(T.verdetto(anna[99]), 'Hai perso 50 a 100');
  T.apriCodice(anna, T.scriviCodice({ tipo: 'r', seme: 99, esiti: meta, nome: 'Anna' })); assert.equal(anna[99].rivali.length, 2); assert.equal(T.verdetto(anna[99]), 'Sei 2° su 3, a pari merito');
  assert.equal(T.apriCodice(ugo, invio).seme, 99); assert.equal(ugo[99].rivali.length, 1);
});

test('scene: ogni livello ha la sua foto e il suo posto, e i punti stanno dentro i panorami', () => {
  const src = leggi('scene.js'), nomi = [...src.matchAll(/foto\(([^)]*)\)/g)].flatMap(m => [...m[1].matchAll(/'(\w+)'/g)].map(x => x[1])); assert(nomi.length > 20);
  for (const n of nomi) assert(T.FOTO_SCENE[n]?.startsWith('data:image/webp') && T.POSTI_SCENE[n]?.length === 4, n);
  for (const [n, p] of Object.entries(T.PANORAMI)) {
    assert(T.FOTO_SCENE['pan_' + n], n); for (const [x, y] of Object.values(p.punti)) assert(x > 0 && x < 1200 && y > 0 && y < p.alto, n);
    for (const r of [0, 6, -10]) { const v = T.dentroPanorama(p, { x: 0, y: 0, z: 1100, r }), a = Math.abs(r) * Math.PI / 180, w = v.z * (Math.cos(a) + Math.sin(a) / 1.5) / 2, h = v.z * (Math.sin(a) + Math.cos(a) / 1.5) / 2; assert(v.x - w > -1 && v.x + w < 1201 && v.y - h > -1 && v.y + h < p.alto + 1, `${n} esce dalla foto a ${r}°`); }
  }
});
for (const [k, e] of Object.entries(T.ESERCIZI)) if (e.tipo === 'quadro') test(`${k}: l’inquadratura di partenza sta dentro la foto`, () => { const v = T.dentroPanorama(T.PANORAMI[e.pan], e.inizio); for (const n of 'xyz') assert(Math.abs(v[n] - e.inizio[n]) < 1, `${n}: ${e.inizio[n]} diventa ${v[n]}`); });
test('ritorno: conta chi rigioca proprio il giorno dopo, anche a cavallo di mese', () => {
  const gioca = (...g) => { const d = { giorni: [], primo: '', daPrima: false, ultimo: '' }; for (const x of g) { T.segnaGiorno(d, x); d.ultimo = x; } return d; };
  assert.equal(T.tornatoDopo(gioca('2026-12-31', '2027-01-01'), '2027-01-01'), 'sì');
  assert.equal(T.tornatoDopo(gioca('2026-12-24'), '2026-12-24'), null); assert.equal(T.tornatoDopo(gioca('2026-12-24'), '2026-12-25'), null, 'la giornata è ancora aperta');
  assert.equal(T.tornatoDopo(gioca('2026-12-24'), '2026-12-26'), 'no'); assert.equal(T.tornatoDopo(gioca('2026-12-24', '2026-12-26', '2026-12-27'), '2026-12-27'), 'no');
  assert.equal(gioca('2026-12-24', '2026-12-24').giorni.length, 1);
  const vecchio = { giorni: [], primo: '', daPrima: false, ultimo: '2026-12-20' }; T.segnaGiorno(vecchio, '2026-12-24'); T.segnaGiorno(vecchio, '2026-12-25'); assert.equal(T.tornatoDopo(vecchio, '2026-12-25'), null);
  assert.match(T.testoGiorni(gioca('2026-12-24', '2026-12-25', '2026-12-30'), '2026-12-30'), /Primo giorno: 24\/12\/2026\nGiorno dopo: sì\nGiorni giocati: 3 su 7/);
});
test('home: le foto di apertura e delle uscite esistono', () => {
  const app = leggi('app.js'), apertura = [...app.match(/const APERTURE = \[[\s\S]*?\];/)[0].matchAll(/id: '(\w+)'/g)].map(m => 'apertura/' + m[1]); assert(apertura.length >= 5);
  for (const f of [...apertura, ...T.USCITE.map(u => u.cop)]) assert(fs.existsSync(path.join(__dirname, '../foto', f + '.jpg')), f);
});
