// Scene fatte di livelli fotografici. dist/fuoco/sfondo in metri, velocita in m/s, ev a ISO 100.
// Le coordinate restano quelle di un fotogramma 600x400, qualunque sia la risoluzione di uscita.
const IMMAGINI = {};
const caricaScene = async () => {
  if (document.readyState === 'loading') await new Promise(ok => document.addEventListener('DOMContentLoaded', ok, { once: true }));
  await Promise.all(Object.entries(FOTO_SCENE).map(async ([n, src]) => { const im = new Image(); im.src = src; await im.decode(); IMMAGINI[n] = im; }));
};
// I pezzi che finiscono in _c sono dettagli ad alta risoluzione: entrano solo quando si stringe.
const foto = (...nomi) => x => {
  x.imageSmoothingQuality = 'high';
  for (const n of nomi) if (!n.endsWith('_c') || x.getTransform().a > 2.2) x.drawImage(IMMAGINI[n], ...POSTI_SCENE[n]);
};
const strada = foto('bici_f'), epoca = foto('bici_s');

const base = { fuoco: 10, sfondo: 25, focale: 50, ev: 14 };
const SCENE = {
  bici: { ...base, velocita: 8, livelli: [{ disegna: strada, dist: 25 }, { disegna: epoca, dist: 10, mobile: true }] },
  panning: { ...base, velocita: 8, panning: true, livelli: [{ disegna: strada, dist: 25 }, { disegna: epoca, dist: 10, mobile: true }] },
  ritratto: { ev: 8, focale: 85, fuoco: 2, sfondo: 20, livelli: [{ disegna: foto('ritratto_f'), dist: 20, luci: LUCI_SCENE.ritratto }, { disegna: foto('ritratto_s'), dist: 2 }] },
  monti: { ev: 11, focale: 35, fuoco: .8, sfondo: 1000, livelli: [{ disegna: foto('monti_f', 'monti_c'), dist: 1000 }, { disegna: foto('monti_s'), dist: .8 }] },
  cascata: { ev: 10, focale: 35, fuoco: 8, sfondo: 9, velocita: 3, asse: 'y', treppiede: true, livelli: [{ disegna: foto('cascata_f'), dist: 9 }, { disegna: foto('cascata_s'), dist: 8, mobile: true }] },
  tramonto: { ev: 12, focale: 35, base: 35, focali: [1, 6], centro: [210, 200], fuoco: 3, sfondo: 1e4, distanze: [1, 2, 3, 6, 15, 1e4], livelli: [{ disegna: foto('tramonto_f', 'tramonto_c'), dist: 1e4 }, { disegna: foto('tramonto_s'), dist: 3 }] },
  notte: { ev: 5, focale: 35, fuoco: 15, sfondo: 25, velocita: 12, treppiede: true, livelli: [{ disegna: foto('notte_f'), dist: 25, luci: LUCI_SCENE.notte }, { disegna: foto('notte_s'), dist: 15, mobile: true, scie: LUCI_SCENE.scie }] },
  animali: { ev: 11, focale: 400, base: 135, focali: [4, 7], centro: [300, 215], fuoco: 8, sfondo: 40, velocita: .15, distanze: [2, 4, 8, 15, 40], livelli: [{ disegna: foto('animali_f'), dist: 40 }, { disegna: foto('animali_s', 'animali_t'), dist: 8, mobile: true }] },
  macro: { ev: 12, focale: 100, fuoco: .3, sfondo: .9, distanze: [.2, .25, .3, .4, .9], livelli: [{ disegna: foto('macro_f'), dist: .9 }, { disegna: foto('macro_p'), dist: .315 }, { disegna: foto('macro_s'), dist: .3 }] },
  cibo: { ev: 8, focale: 50, fuoco: .6, sfondo: 1.5, distanze: [.4, .5, .6, .9, 1.5], livelli: [{ disegna: foto('cibo_f'), dist: 1.5 }, { disegna: foto('cibo_p'), dist: .66 }, { disegna: foto('cibo_s'), dist: .6 }] },
  palco: { ev: 5, focale: 50, fuoco: 4, sfondo: 9, velocita: .4, livelli: [{ disegna: foto('palco_f'), dist: 9 }, { disegna: foto('palco_s'), dist: 4, mobile: true }] }
};

// Panorami per l'inquadratura: fotografie intere, larghe 1200 unità, che si ritagliano con posizione, zoom e rotazione.
const PANORAMI = {
  faro: { alto: 837, vista: { x: 700, y: 440, z: 960, r: 0 }, punti: { faro: [782, 430], cima: [782, 200], base: [782, 720], case: [610, 603] } },
  barca: { alto: 772, orizzonte: 424, vista: { x: 520, y: 330, z: 940, r: 0 }, punti: { barca: [560, 540], albero: [550, 32], scafo: [560, 590] } },
  ponte: { alto: 808, orizzonte: 398, vista: { x: 596, y: 420, z: 1000, r: 0 }, punti: { fuga: [596, 398] } }
};
// L'inquadratura non esce mai dalla fotografia: lo zoom e il centro si fermano al bordo.
function dentroPanorama(p, v) {
  const a = Math.abs(v.r) * Math.PI / 180, l = Math.cos(a) + Math.sin(a) / 1.5, h = Math.sin(a) + Math.cos(a) / 1.5, z = Math.min(v.z, 1200 / l, p.alto / h);
  return { ...v, z, x: limita(v.x, z * l / 2, 1200 - z * l / 2), y: limita(v.y, z * h / 2, p.alto - z * h / 2) };
}
// v: {x, y} centro nel panorama, z larghezza inquadrata, r gradi
function inquadra(canvas, nome, v) {
  canvas.width = 900; canvas.height = 600; const x = canvas.getContext('2d'), k = 900 / v.z;
  x.imageSmoothingQuality = 'high';
  x.translate(450, 300); x.rotate(v.r * Math.PI / 180); x.scale(k, k); x.translate(-v.x, -v.y); x.drawImage(IMMAGINI['pan_' + nome], 0, 0, 1200, PANORAMI[nome].alto);
}
// Posizione di un punto nel fotogramma, da 0 a 1.
function nelFotogramma([px, py], v) {
  const a = v.r * Math.PI / 180, k = 1 / v.z, dx = px - v.x, dy = py - v.y;
  return [.5 + (dx * Math.cos(a) - dy * Math.sin(a)) * k, .5 + (dx * Math.sin(a) + dy * Math.cos(a)) * k * 1.5];
}
