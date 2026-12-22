// Scene disegnate in codice. dist/fuoco/sfondo in metri, velocita in m/s, ev a ISO 100.
const grad = (x, y0, y1, ...st) => { const g = x.createLinearGradient(0, y0, 0, y1); st.forEach((c, i) => g.addColorStop(i / (st.length - 1), c)); return g; };
const riemp = (x, c, f) => { x.fillStyle = c; x.beginPath(); f(); x.fill(); };
const cerchio = (x, c, cx, cy, r, ry = r, rot = 0) => riemp(x, c, () => x.ellipse(cx, cy, r, ry, rot, 0, 7));
const linea = (x, c, w, ...p) => { x.strokeStyle = c; x.lineWidth = w; x.lineCap = x.lineJoin = 'round'; x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); };
const poli = (x, c, ...p) => riemp(x, c, () => p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)));

function viale(x) {
  const r = casuale(5);
  x.fillStyle = grad(x, 0, 230, '#7fc4e8', '#d8eef2'); x.fillRect(0, 0, W, H);
  ['#e2a37c', '#e8c48c', '#cf8068', '#ead9b8', '#d99a86'].forEach((c, i) => {
    const X = i * 128 - 20, Y = 60 + (i * 47 % 50);
    x.fillStyle = c; x.fillRect(X, Y, 128, 230); x.fillStyle = '#a5513c'; x.fillRect(X - 3, Y - 9, 134, 11);
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) {
      x.fillStyle = '#3e5a62'; x.fillRect(X + 18 + a * 36, Y + 20 + b * 54, 18, 30);
      x.fillStyle = '#4c8064'; x.fillRect(X + 11 + a * 36, Y + 20 + b * 54, 7, 30); x.fillRect(X + 36 + a * 36, Y + 20 + b * 54, 7, 30);
    }
  });
  for (let i = 0; i < 6; i++) {
    const X = 40 + i * 110; x.fillStyle = '#5b4030'; x.fillRect(X - 5, 170, 10, 110);
    for (let j = 0; j < 40; j++) cerchio(x, ['#2f6b3a', '#3f8545', '#5ea04e', '#78b456'][j % 4], X + (r() - .5) * 74, 145 + (r() - .5) * 74, 9 + r() * 9);
  }
  x.fillStyle = '#c9c0b0'; x.fillRect(0, 272, W, 24);
  x.fillStyle = grad(x, 296, H, '#77787c', '#55565c'); x.fillRect(0, 296, W, 104);
  x.fillStyle = '#eee'; for (let i = 0; i < 6; i++) x.fillRect(i * 120 + 10, 378, 64, 7);
}
function ciclista(x) {
  const ruota = X => {
    x.strokeStyle = '#1b1b20'; x.lineWidth = 6; x.beginPath(); x.arc(X, 315, 40, 0, 7); x.stroke();
    for (let i = 0; i < 12; i++) linea(x, '#d5d8dc', 1, [X, 315], [X + 37 * Math.cos(i * .524), 315 + 37 * Math.sin(i * .524)]);
    cerchio(x, '#333', X, 315, 5);
  };
  cerchio(x, 'rgba(20,20,30,.35)', 300, 357, 110, 6);
  linea(x, '#262d55', 15, [272, 222], [318, 258], [300, 318]);
  ruota(235); ruota(368);
  linea(x, '#e23a2a', 7, [235, 315], [268, 246], [342, 246], [300, 315], [235, 315]); linea(x, '#e23a2a', 7, [268, 246], [300, 315]);
  linea(x, '#e23a2a', 7, [368, 315], [340, 232]); linea(x, '#1b1b20', 6, [330, 226], [356, 224], [362, 236]);
  linea(x, '#1b1b20', 8, [256, 232], [284, 232]);
  linea(x, '#33407a', 17, [272, 222], [326, 250], [306, 312]); linea(x, '#fff', 10, [302, 322], [320, 324]);
  linea(x, '#ffd21f', 32, [276, 212], [306, 158]); linea(x, '#e9a77e', 10, [312, 164], [330, 200], [354, 222]);
  linea(x, '#ffd21f', 14, [308, 160], [322, 184]);
  cerchio(x, '#e9a77e', 326, 128, 17, 19); riemp(x, '#e23a2a', () => { x.ellipse(322, 121, 24, 18, -.1, Math.PI, 0); }); cerchio(x, '#222', 338, 129, 3);
}
function citta(x) {
  const r = casuale(11);
  x.fillStyle = grad(x, 0, 330, '#27366f', '#8a5a94', '#f09a6c'); x.fillRect(0, 0, W, H);
  for (let i = 0; i < 9; i++) {
    const h = 130 + r() * 170; x.fillStyle = ['#2b2c55', '#3a3263', '#242449'][i % 3]; x.fillRect(i * 70 - 10, 350 - h, 66, h + 60);
    for (let a = 0; a < 4; a++) for (let b = 0; b < h / 20; b++) if (r() > .55) { x.fillStyle = '#ffd68a'; x.fillRect(i * 70 + a * 14, 362 - h + b * 20, 7, 10); }
  }
  x.fillStyle = '#2a2744'; x.fillRect(0, 350, W, 50);
}
const luciCitta = (() => { const r = casuale(23), c = [[1, .6, .2], [1, .25, .15], [1, .85, .55], [.3, .75, 1]]; return Array.from({ length: 34 }, (_, i) => [r() * W, 170 + r() * 190, ...c[i % 4], .8 + r() * 1.6]); })();
function ritratto(x) {
  riemp(x, '#33201f', () => { x.ellipse(300, 165, 82, 95, 0, 0, 7); x.rect(220, 170, 160, 110); });
  poli(x, '#c98a68', [272, 230], [328, 230], [338, 310], [262, 310]);
  riemp(x, '#1f8a86', () => { x.moveTo(140, 400); x.bezierCurveTo(150, 300, 215, 292, 262, 282); x.quadraticCurveTo(300, 322, 338, 282); x.bezierCurveTo(385, 292, 450, 300, 460, 400); });
  riemp(x, '#2ea39c', () => { x.moveTo(140, 400); x.bezierCurveTo(150, 300, 215, 292, 262, 282); x.quadraticCurveTo(220, 340, 230, 400); });
  cerchio(x, '#e6a784', 300, 180, 58, 72);
  riemp(x, 'rgba(255,205,160,.55)', () => x.ellipse(275, 180, 30, 60, 0, 0, 7));
  riemp(x, '#33201f', () => { x.moveTo(238, 180); x.bezierCurveTo(236, 90, 364, 90, 362, 180); x.bezierCurveTo(352, 145, 330, 132, 310, 128); x.bezierCurveTo(280, 142, 250, 150, 238, 180); });
  for (const X of [277, 323]) { cerchio(x, '#fff', X, 178, 10, 6); cerchio(x, '#3b2218', X, 178, 5.5); cerchio(x, '#fff', X + 2, 176, 1.8); linea(x, '#33201f', 3.5, [X - 11, 164], [X, 160], [X + 11, 163]); }
  linea(x, '#c07c5e', 3, [301, 180], [296, 203], [304, 205]);
  riemp(x, '#b8433f', () => { x.moveTo(281, 222); x.quadraticCurveTo(300, 215, 319, 222); x.quadraticCurveTo(300, 240, 281, 222); });
  cerchio(x, 'rgba(230,110,90,.28)', 262, 205, 13, 9); cerchio(x, 'rgba(230,110,90,.28)', 338, 205, 13, 9);
  cerchio(x, '#ffd21f', 243, 218, 5); cerchio(x, '#ffd21f', 357, 218, 5);
}
function monti(x) {
  x.fillStyle = grad(x, 0, 230, '#5b9fd4', '#f7d9a8'); x.fillRect(0, 0, W, H);
  cerchio(x, 'rgba(255,240,200,.9)', 470, 130, 22);
  poli(x, '#7f8fb8', [0, 220], [90, 90], [150, 150], [250, 45], [340, 160], [420, 95], [600, 215], [600, 300], [0, 300]);
  poli(x, '#fff', [90, 90], [68, 122], [88, 116], [100, 128], [112, 112]); poli(x, '#fff', [250, 45], [212, 85], [238, 80], [252, 98], [268, 78], [290, 96]); poli(x, '#fff', [420, 95], [392, 115], [418, 112], [434, 122], [452, 109]);
  poli(x, '#4f6d8c', [0, 245], [120, 175], [260, 235], [400, 170], [600, 240], [600, 320], [0, 320]);
  for (let i = 0; i < 50; i++) { const X = i * 12.5, h = 24 + (i * 37 % 22), y = 268 + (i * 13 % 10); poli(x, i % 2 ? '#27564a' : '#1f473f', [X - 9, y], [X, y - h], [X + 9, y]); }
  x.fillStyle = grad(x, 262, H, '#7fae52', '#3f7a35'); x.fillRect(0, 264, W, 140);
  riemp(x, '#9ccbe0', () => x.ellipse(360, 290, 130, 11, 0, 0, 7));
}
function fiori(x) {
  const r = casuale(9);
  for (let i = 0; i < 130; i++) { const X = r() * W; linea(x, ['#2f6b2c', '#4b8c35', '#6aa83f'][i % 3], 3, [X, 402], [X + (r() - .5) * 26, 335 - r() * 25]); }
  [[70, 300, 1.1], [150, 262, 1.4], [235, 318, 1], [330, 325, .9], [420, 305, 1.1], [515, 270, 1.35], [575, 322, .9]].forEach(([X, Y, s], i) => {
    linea(x, '#33702c', 5, [X, Y], [X + 6, 402]);
    for (let k = 0; k < 9; k++) { const a = k * .698; cerchio(x, i % 2 ? '#ff6f9c' : '#fff3f0', X + 17 * s * Math.cos(a), Y + 15 * s * Math.sin(a), 12 * s, 6 * s, a); }
    cerchio(x, '#ffc21a', X, Y, 9 * s); cerchio(x, '#e08e00', X + 2, Y + 2, 4 * s);
  });
}
function rocce(x) {
  const r = casuale(31);
  x.fillStyle = '#2f4a3a'; x.fillRect(0, 0, W, H);
  for (let i = 0; i < 150; i++) cerchio(x, ['#2c5a35', '#3f7a3f', '#63964a', '#214430'][i % 4], r() * W, r() * 170, 10 + r() * 20);
  for (let i = 0; i < 90; i++) { const X = r() * W, Y = 90 + r() * 220, s = 22 + r() * 34, v = 60 + r() * 50 | 0; if (X > 215 && X < 385 && r() > .3) continue; poli(x, `rgb(${v},${v + 4},${v + 10})`, [X - s, Y + s * .5], [X - s * .6, Y - s * .5], [X + s * .4, Y - s * .6], [X + s, Y + s * .3], [X + s * .2, Y + s * .8]); }
  x.fillStyle = '#39424a'; x.fillRect(212, 55, 176, 260);
  x.fillStyle = grad(x, 305, H, '#5e9a9c', '#2c5f6a'); x.fillRect(0, 305, W, 95);
  [[60, 330, 60], [510, 340, 75], [420, 385, 50], [160, 390, 55]].forEach(([X, Y, s]) => { cerchio(x, '#4a5058', X, Y, s, s * .4); cerchio(x, '#6e767c', X - 6, Y - 6, s * .8, s * .25); });
}
function acqua(x) {
  const r = casuale(41);
  x.save(); x.beginPath(); x.moveTo(228, 50); x.lineTo(372, 50); x.lineTo(388, 325); x.lineTo(212, 325); x.clip();
  x.fillStyle = 'rgba(190,220,230,.55)'; x.fillRect(200, 40, 200, 300);
  for (let i = 0; i < 520; i++) { const X = 210 + r() * 180, Y = 40 + r() * 290; cerchio(x, r() > .3 ? '#fff' : '#8fb9c8', X, Y, 1.5 + r() * 3, 3 + r() * 9); }
  x.restore();
  for (let i = 0; i < 170; i++) cerchio(x, '#fff', 195 + r() * 210, 328 - r() * r() * 70, 1 + r() * 3.5);
}
function palco(x) {
  x.fillStyle = grad(x, 0, H, '#1d1030', '#4a1840'); x.fillRect(0, 0, W, H);
  [['rgba(255,70,120,.32)', 90, 250], ['rgba(80,120,255,.32)', 500, 340], ['rgba(255,190,90,.3)', 300, 300]].forEach(([c, a, b]) => poli(x, c, [a - 10, 0], [a + 10, 0], [b + 95, H], [b - 95, H]));
  x.fillStyle = '#120a1c'; x.fillRect(0, 345, W, 55); x.fillStyle = '#17101f'; x.fillRect(20, 235, 90, 112); x.fillRect(490, 235, 90, 112);
  for (const X of [65, 535]) { cerchio(x, '#352a42', X, 315, 26); cerchio(x, '#352a42', X, 264, 15); }
}
function chitarra(x) {
  linea(x, '#26304f', 26, [282, 285], [262, 400]); linea(x, '#26304f', 26, [312, 285], [338, 400]);
  riemp(x, '#e8e2d8', () => { x.moveTo(246, 180); x.quadraticCurveTo(298, 155, 350, 180); x.lineTo(338, 298); x.lineTo(258, 298); });
  linea(x, '#e8e2d8', 24, [256, 190], [228, 238]); linea(x, '#d99b78', 15, [228, 238], [276, 262]);
  cerchio(x, '#c8501e', 262, 266, 44, 36, -.3); cerchio(x, '#c8501e', 312, 246, 31, 27, -.3); cerchio(x, '#2a1208', 296, 252, 12);
  linea(x, '#5a2f1c', 10, [306, 248], [432, 200]); linea(x, '#2a1208', 16, [432, 200], [452, 192]); linea(x, '#f5e6c8', 1.5, [256, 268], [440, 197]);
  linea(x, '#e8e2d8', 24, [342, 190], [384, 238]); linea(x, '#d99b78', 14, [384, 240], [392, 217]);
  linea(x, '#d99b78', 20, [298, 160], [298, 178]); cerchio(x, '#e0a582', 298, 128, 27, 33);
  riemp(x, '#1c1210', () => { x.moveTo(264, 142); x.bezierCurveTo(250, 75, 345, 72, 334, 142); x.quadraticCurveTo(325, 112, 298, 112); x.quadraticCurveTo(272, 114, 264, 142); });
  linea(x, '#1c1210', 3, [283, 128], [292, 129]); linea(x, '#1c1210', 3, [305, 129], [314, 128]); riemp(x, '#7a2a2a', () => x.ellipse(299, 146, 8, 5, 0, 0, 7));
}
const luciPalco = [[60, 40, 1, .3, .5, 5], [170, 30, 1, .8, .4, 5], [300, 24, 1, .85, .5, 5], [430, 30, .4, .5, 1, 5], [540, 40, .4, .5, 1, 5]];

const base = { fuoco: 10, sfondo: 25, focale: 50, ev: 14 };
const SCENE = {
  bici: { ...base, velocita: 8, livelli: [{ disegna: viale, dist: 25 }, { disegna: ciclista, dist: 10, mobile: true }] },
  panning: { ...base, velocita: 8, panning: true, livelli: [{ disegna: viale, dist: 25 }, { disegna: ciclista, dist: 10, mobile: true }] },
  ritratto: { ev: 8, focale: 85, fuoco: 2, sfondo: 20, livelli: [{ disegna: citta, dist: 20, luci: luciCitta }, { disegna: ritratto, dist: 2 }] },
  monti: { ev: 11, focale: 35, fuoco: .8, sfondo: 1000, livelli: [{ disegna: monti, dist: 1000 }, { disegna: fiori, dist: .8 }] },
  cascata: { ev: 10, focale: 35, fuoco: 8, sfondo: 9, velocita: 3, asse: 'y', treppiede: true, livelli: [{ disegna: rocce, dist: 9 }, { disegna: acqua, dist: 8, mobile: true }] },
  palco: { ev: 5, focale: 50, fuoco: 4, sfondo: 9, velocita: .4, livelli: [{ disegna: palco, dist: 9, luci: luciPalco }, { disegna: chitarra, dist: 4, mobile: true }] }
};

// Panorami per l'inquadratura: 1200x800, si ritagliano con posizione, zoom e rotazione.
function costa(x) {
  const r = casuale(3);
  x.fillStyle = grad(x, -300, 470, '#1f7fb8', '#6fbfdc', '#fbe3b6'); x.fillRect(-500, -400, 2200, 900);
  [[180, 120], [560, 70], [980, 170]].forEach(([X, Y]) => { for (let i = 0; i < 9; i++) cerchio(x, 'rgba(255,255,255,.8)', X + i * 20 - 80, Y + Math.sin(i * 2) * 11, 32 - Math.abs(i - 4) * 4, 17); });
  x.fillStyle = grad(x, 470, 1000, '#2b86a5', '#0d4a6b'); x.fillRect(-500, 470, 2200, 800);
  for (let i = 0; i < 170; i++) { const y = 480 + r() * 320; x.fillStyle = 'rgba(255,255,255,.28)'; x.fillRect(r() * 1500 - 150, y, 10 + (y - 470) * .15, 2); }
  poli(x, '#6b5a4c', [700, 482], [745, 440], [850, 418], [1000, 412], [1800, 380], [1800, 600], [960, 580], [780, 520]); poli(x, '#5f9a4a', [745, 440], [850, 418], [1000, 412], [1800, 380], [1800, 430], [900, 442]);
  poli(x, '#fff', [866, 425], [878, 220], [922, 220], [934, 425]); x.fillStyle = '#d8301f';
  for (const y of [255, 325]) poli(x, '#d8301f', [876 - (y - 220) * .06, y], [924 + (y - 220) * .06, y], [926 + (y - 185) * .06, y + 35], [874 - (y - 185) * .06, y + 35]);
  x.fillStyle = '#26323c'; x.fillRect(868, 212, 64, 9); x.fillStyle = '#ffe680'; x.fillRect(884, 182, 32, 30); poli(x, '#d8301f', [876, 182], [900, 158], [924, 182]);
  poli(x, '#fff', [310, 530], [310, 380], [410, 520]); poli(x, '#ffd21f', [300, 520], [300, 400], [240, 520]); linea(x, '#5a3620', 5, [305, 372], [305, 545]);
  poli(x, '#7a2c22', [225, 540], [420, 540], [385, 572], [245, 572]);
}
function molo(x) {
  x.fillStyle = grad(x, -300, 400, '#40306e', '#d86a74', '#ffd08a'); x.fillRect(-500, -400, 2200, 820);
  cerchio(x, '#fff0c0', 600, 385, 46); x.fillStyle = grad(x, 400, 1000, '#e59a80', '#3d3568'); x.fillRect(-500, 400, 2200, 900);
  for (let i = 0; i < 26; i++) { x.fillStyle = 'rgba(255,235,180,.55)'; const w = 40 + i * 5 + (i % 3) * 20; x.fillRect(600 - w / 2, 408 + i * 7, w, 3); }
  poli(x, '#5a3f3c', [580, 420], [620, 420], [900, 900], [300, 900]);
  for (let i = 0; i < 18; i++) { const k = (i / 18) ** 2, y = 420 + k * 480; linea(x, '#38262b', 1 + k * 6, [580 - k * 280, y], [620 + k * 280, y]); }
  for (let i = 0; i < 6; i++) { const k = ((i + 1) / 6) ** 2, y = 420 + k * 400, h = 20 + k * 170; for (const s of [-1, 1]) { const X = 600 + s * (20 + k * 235); x.fillStyle = '#2c1e28'; x.fillRect(X - 2 - k * 8, y - h, 4 + k * 16, h); cerchio(x, '#ffe9a8', X, y - h, 3 + k * 9); } }
  x.fillStyle = '#2c1e28'; x.fillRect(150, 370, 60, 32); poli(x, '#2c1e28', [140, 402], [230, 402], [215, 416], [155, 416]);
}
const PANORAMI = {
  costa: { disegna: costa, orizzonte: 470, punti: { faro: [900, 300], barca: [325, 480], albero: [305, 370], scafo: [325, 574] } },
  molo: { disegna: molo, orizzonte: 400, punti: { sole: [600, 385], barca: [180, 390] } }
};
// v: {x, y} centro nel panorama, z larghezza inquadrata, r gradi
function inquadra(canvas, p, v) {
  canvas.width = W; canvas.height = H; const x = canvas.getContext('2d'), k = W / v.z;
  x.translate(W / 2, H / 2); x.rotate(v.r * Math.PI / 180); x.scale(k, k); x.translate(-v.x, -v.y); p.disegna(x);
}
// Posizione di un punto nel fotogramma, da 0 a 1.
function nelFotogramma([px, py], v) {
  const a = v.r * Math.PI / 180, k = 1 / v.z, dx = px - v.x, dy = py - v.y;
  return [.5 + (dx * Math.cos(a) - dy * Math.sin(a)) * k, .5 + (dx * Math.sin(a) + dy * Math.cos(a)) * k * 1.5];
}
