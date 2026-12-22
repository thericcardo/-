// node --test provino/test
const { test } = require('node:test'), assert = require('node:assert'), fs = require('fs'), vm = require('vm'), path = require('path');
const leggi = f => fs.readFileSync(path.join(__dirname, '../js', f), 'utf8');
const T = vm.runInNewContext(['fotocamera.js', 'scene.js', 'gesso.js', 'exif.js', 'lezioni.js', 'incarichi.js', 'uscite.js'].map(leggi).join('\n') +
  ';({ESERCIZI,INGRESSO,SCENE,scenaDi,errore,risolvi,controlla,leggiExif,LEZIONI,giroIncarichi,soluzioni,LIVELLI,USCITE,voto,analizza,diverse,recente,tecnica,leggiGiudizio,punteggio,premio})', { Math, Date });

for (const [k, e] of Object.entries(T.ESERCIZI)) test(`${k} ${e.testo}`, () => {
  if (e.prove) {
    assert(!T.controlla(e, e.inizio).every(c => c.ok), 'è già risolto in partenza');
    const s = T.risolvi(e); assert(s, 'nessuna soluzione');
    assert(T.controlla(e, s).every(c => c.ok));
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
const pieno = { criteri: Array(5).fill({ voto: 5, perche: 'x' }), foto: Array(3).fill({ bene: 'a', male: 'b', prossima: 'c' }), sintesi: 's' };
test('punteggio: estremi raggiungibili e tetto senza Claude', () => {
  const max = { prep: 100, distinte: 10, tecniche: [100, 100, 100] };
  assert.equal(T.punteggio({ ...max, giudizio: T.leggiGiudizio(pieno) }).totale, 1000);
  assert.equal(T.voto(T.punteggio({ ...max, si: 5 }).totale), 'B');
  assert.equal(T.punteggio({ prep: 0, distinte: 0, tecniche: [0, 0, 0], si: 0 }).totale, 0);
});
test('giudizio malformato o fuori scala', () => {
  for (const g of [null, {}, 'ciao', { ...pieno, criteri: [] }, { ...pieno, foto: [1] }, { ...pieno, criteri: Array(5).fill({ voto: 'boh' }) }]) assert.equal(T.leggiGiudizio(g), null);
  assert.equal(T.leggiGiudizio({ ...pieno, criteri: Array(5).fill({ voto: 99 }) }).criteri[0].voto, 5);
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
