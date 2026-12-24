// Fotocamera simulata. Tutto è in stop interi, quindi le equivalenze tornano esatte.
const W = 600, H = 400, PX_MM = W / 36;
// Le misure sono in pixel su 600x400; l'immagine esce a RIS volte tanto. Mentre si trascina una leva scende a 1.
let RIS = 1.5, RW = 900, RH = 600;
const risoluzione = r => { RIS = r; RW = W * r; RH = H * r; };
const DIAFRAMMI = ['f/1.4','f/2','f/2.8','f/4','f/5.6','f/8','f/11','f/16','f/22'];
const TEMPI = ['1 s','1/2','1/4','1/8','1/15','1/30','1/60','1/125','1/250','1/500','1/1000','1/2000','1/4000'];
const ISO = ['100','200','400','800','1600','3200','6400','12800'];
const FOCALI = [24, 35, 50, 85, 135, 200, 300, 400];
const distanza = m => m >= 1000 ? 'infinito' : m < 1 ? `${Math.round(m * 100)} cm` : `${String(m).replace('.', ',')} m`;
const limita = (v, a, b) => Math.max(a, Math.min(b, v));

// Stop di errore: positivo = sovraesposta.
const errore = (sc, s) => sc.ev - (s.a + 1 + s.t - s.iso);

// Automatismi: 'S' = scegli il tempo, 'A' = scegli il diaframma, 'M' = manuale.
function automatico(sc, s, modo) {
  s = { ...s };
  if (modo === 'S') { s.iso = 0; s.a = limita(sc.ev - 1 - s.t, 0, 8); s.iso = limita(-errore(sc, s), 0, 7); }
  if (modo === 'A') s.t = limita(sc.ev - 1 - s.a + s.iso, 0, 12);
  return s;
}

// Applica alla scena la focale (s.f) e la distanza di messa a fuoco (s.d) scelte da chi scatta.
function regolata(sc, s) {
  if (s.f == null && s.d == null) return sc;
  const focale = s.f != null ? FOCALI[s.f] : sc.focale;
  return { ...sc, focale, k: s.f != null ? focale / sc.base : 1, soggetto: sc.fuoco, fuoco: s.d != null ? sc.distanze[s.d] : sc.fuoco };
}

// Misure fisiche dello scatto, in pixel sull'immagine larga 600.
function misura(sc, s) {
  sc = regolata(sc, s);
  const N = 2 ** ((s.a + 1) / 2), t = 2 ** -s.t, f = sc.focale;
  const coc = d => d === sc.fuoco ? 0 : f * f / (N * (sc.fuoco * 1000 - f)) * Math.abs(d - sc.fuoco) / d * PX_MM;
  const scia = sc.velocita ? sc.velocita * 1000 * f / ((sc.soggetto || sc.fuoco) * 1000 - f) * PX_MM * t : 0;
  return {
    stop: errore(sc, s), sfondo: coc(sc.sfondo), coc,
    soggetto: sc.panning ? scia * .04 : scia, sciaSfondo: sc.panning ? scia : 0,
    mosso: sc.treppiede || sc.panning ? 0 : t * f * 1.5, iso: s.iso, t: s.t, a: s.a, focale: f
  };
}

const LIN = new Float32Array(256).map((_, i) => { i /= 255; return i <= .04045 ? i / 12.92 : ((i + .055) / 1.055) ** 2.4; });
const SRGB = new Uint8ClampedArray(4097).map((_, i) => { i /= 4096; return 255 * (i <= .0031308 ? i * 12.92 : 1.055 * i ** (1 / 2.4) - .055); });

function casuale(seme) { return () => { seme = seme * 16807 % 2147483647; return seme / 2147483647; }; }

function lineare(disegna) {
  const c = document.createElement('canvas'); c.width = RW; c.height = RH;
  const x = c.getContext('2d', { willReadFrequently: true }); x.scale(RIS, RIS); disegna(x);
  const d = x.getImageData(0, 0, RW, RH).data, o = new Float32Array(d.length);
  for (let i = 0; i < d.length; i += 4) {
    const a = d[i + 3] / 255;
    o[i] = LIN[d[i]] * a; o[i + 1] = LIN[d[i + 1]] * a; o[i + 2] = LIN[d[i + 2]] * a; o[i + 3] = a;
  }
  return o;
}

// Media mobile lungo un asse: una passata è la scia del movimento, tre sono la sfocatura.
function media(src, larg, oriz) {
  const r = Math.round((larg - 1) / 2); if (r < 1) return src;
  const out = new Float32Array(src.length), n = oriz ? RW : RH, m = oriz ? RH : RW;
  const passo = oriz ? 4 : RW * 4, riga = oriz ? RW * 4 : 4, k = 1 / (2 * r + 1);
  for (let j = 0; j < m; j++) for (let c = 0; c < 4; c++) {
    const b = j * riga + c; let s = 0;
    for (let i = -r; i <= r; i++) s += src[b + limita(i, 0, n - 1) * passo];
    for (let i = 0; i < n; i++) {
      out[b + i * passo] = s * k;
      s += src[b + Math.min(i + r + 1, n - 1) * passo] - src[b + Math.max(i - r, 0) * passo];
    }
  }
  return out;
}
function sfoca(src, diam) {
  if (diam < 1.6) return src;
  const l = Math.max(3, diam * .55);
  for (let i = 0; i < 3; i++) src = media(media(src, l, true), l, false);
  return src;
}

// opz.mirino: come in una mirrorless, si vedono esposizione e profondità di campo,
// ma non il movimento né il rumore. Quelli si scoprono solo scattando.
// opz.ottico: come in una reflex, si vede la scena e basta.
const cacheLivelli = new WeakMap();
// Con una focale più lunga si ridisegna la scena ingrandita attorno al suo centro d'interesse.
function livello(l, k = 1, [cx, cy] = [W / 2, H / 2]) {
  const c = cacheLivelli.get(l.disegna); if (c?.k === k && c.ris === RIS) return c.dati;
  const dati = lineare(x => { x.translate(cx * (1 - k), cy * (1 - k)); x.scale(k, k); l.disegna(x); });
  cacheLivelli.set(l.disegna, { k, ris: RIS, dati }); return dati;
}
function scatta(canvas, sc, s, opz = {}) {
  risoluzione(opz.veloce ? 1 : 1.5);
  const m = { ...misura(sc, s), ...(opz.ottico && { stop: 0, coc: () => 0 }) }, { k = 1, centro = [W / 2, H / 2] } = regolata(sc, s), tot = new Float32Array(RW * RH * 4);
  sc.livelli.forEach(l => {
    let p = sfoca(livello(l, k, centro), m.coc(l.dist) * RIS);
    if (!opz.mirino) {
      const v = l.mobile ? m.soggetto : m.sciaSfondo;
      if (v > 1.5) p = media(p, Math.min(v, 380) * RIS, sc.asse !== 'y');
      if (m.mosso > 1.8) { const q = Math.min(m.mosso, 60) * RIS; p = media(media(p, q, true), q * .6, false); }
    }
    for (let k = 0; k < tot.length; k += 4) {
      const a = 1 - p[k + 3];
      tot[k] = p[k] + tot[k] * a; tot[k + 1] = p[k + 1] + tot[k + 1] * a; tot[k + 2] = p[k + 2] + tot[k + 2] * a;
    }
    if (l.luci && (opz.mirino || m.mosso < Math.max(3, m.coc(l.dist)))) { // punti luce: fuori fuoco diventano dischi
      const R = Math.max(2, m.coc(l.dist) / 2) * RIS;
      for (const [x0, y0, r, g, b, e] of l.luci) {
        const lx = (centro[0] + (x0 - centro[0]) * k) * RIS, ly = (centro[1] + (y0 - centro[1]) * k) * RIS;
        const q = e * 14 / ((R / RIS) ** 2 + 6);
        for (let y = Math.max(0, Math.floor(ly - R)); y <= Math.min(RH - 1, ly + R); y++)
          for (let x = Math.max(0, Math.floor(lx - R)); x <= Math.min(RW - 1, lx + R); x++) {
            const u = limita(R - Math.hypot(x - lx, y - ly) + .5, 0, 1); if (!u) continue;
            const k = (y * RW + x) * 4; tot[k] += r * q * u; tot[k + 1] += g * q * u; tot[k + 2] += b * q * u;
          }
      }
    }
    if (l.scie && !opz.mirino && m.soggetto > 4) { // fari e fanali: più lungo è il tempo, più lunga e tenue è la striscia
      const v = Math.min(m.soggetto, 1300) * RIS, q = 60 / (m.soggetto + 60) + .35;
      for (const [x0, y0, r, g, b, e] of l.scie) for (let dy = -3; dy <= 3; dy += 1 / RIS) {
        const y = Math.round((y0 + dy) * RIS), forza = e * q * Math.exp(-dy * dy / 2.2);
        for (let x = Math.max(0, Math.round(x0 * RIS - v / 2)); x < Math.min(RW, x0 * RIS + v / 2); x++) {
          const k = (y * RW + x) * 4, u = Math.min(1, (v / 2 - Math.abs(x - x0 * RIS)) / 30) * forza; tot[k] += r * u; tot[k + 1] += g * u; tot[k + 2] += b * u;
        }
      }
    }
  });
  const g = 2 ** m.stop, rumore = opz.mirino ? 0 : .0045 * 2 ** (s.iso / 2), rnd = casuale(77);
  const img = new ImageData(RW, RH), o = img.data, isto = new Array(64).fill(0);
  for (let k = 0; k < tot.length; k += 4) {
    const n0 = rumore ? (rnd() + rnd() - 1) * rumore : 0; let lum = 0;
    for (let c = 0; c < 3; c++) {
      let v = tot[k + c] * g;
      if (rumore) v += (n0 + (rnd() - .5) * rumore) * (.5 + Math.sqrt(Math.min(v, 1)) * 2);
      o[k + c] = SRGB[limita(v, 0, 1) * 4096 | 0]; lum += o[k + c] * [.3, .59, .11][c];
    }
    o[k + 3] = 255; isto[Math.min(63, lum >> 2)]++;
  }
  canvas.width = RW; canvas.height = RH; canvas.getContext('2d').putImageData(img, 0, 0);
  return { ...m, isto };
}
