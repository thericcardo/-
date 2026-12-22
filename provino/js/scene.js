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

function tramonto(x) {
  x.fillStyle = grad(x, 0, 235, '#3a3a78', '#a4517c', '#ef7b52', '#ffc46b'); x.fillRect(0, 0, W, 240);
  for (let i = 0; i < 9; i++) cerchio(x, i % 2 ? 'rgba(255,150,110,.5)' : 'rgba(120,60,110,.45)', 60 + i * 66, 70 + (i * 53 % 90), 70 + (i * 31 % 50), 5 + i % 4);
  cerchio(x, 'rgba(255,225,150,.25)', 400, 222, 16); cerchio(x, 'rgba(255,235,180,.4)', 400, 222, 7); cerchio(x, '#fffbe0', 400, 222, 2.7);
  x.fillStyle = grad(x, 235, H, '#e98a5c', '#6d4470', '#2b2850'); x.fillRect(0, 235, W, 165);
  const r = casuale(17);
  for (let i = 0; i < 260; i++) { const y = 236 + r() * r() * 160, w = 2 + (y - 235) * .22; x.fillStyle = `rgba(255,215,140,${.75 - (y - 235) / 260})`; x.fillRect(400 + (r() - .5) * (10 + (y - 235) * .7) - w / 2, y, w, .6 + (y - 235) * .012); }
  poli(x, '#5b3a63', [0, 236], [60, 224], [120, 229], [190, 236]);
  poli(x, '#2a1a35', [406, 234], [419, 234], [417, 237], [408, 237]); poli(x, '#2a1a35', [412, 233], [412, 222], [418, 233]); poli(x, '#2a1a35', [411, 233], [411, 224], [407, 233]);
}
function ragazza(x) {
  x.fillStyle = grad(x, 352, H, '#5a3c4a', '#33222f'); x.beginPath(); x.moveTo(0, 362); x.quadraticCurveTo(260, 340, 600, 372); x.lineTo(600, 400); x.lineTo(0, 400); x.fill();
  const c = '#6b4350';
  poli(x, '#7c4a55', [168, 232], [206, 232], [226, 318], [150, 322]); linea(x, c, 13, [180, 316], [177, 360]); linea(x, c, 13, [198, 316], [204, 360]);
  poli(x, '#8b5560', [170, 176], [205, 176], [207, 240], [167, 240]); linea(x, c, 10, [203, 184], [232, 206], [254, 182]); linea(x, c, 10, [173, 184], [160, 214], [166, 240]);
  linea(x, c, 11, [188, 165], [188, 180]); cerchio(x, c, 188, 150, 16, 19); riemp(x, '#4a2d3b', () => { x.moveTo(170, 152); x.bezierCurveTo(166, 120, 208, 122, 206, 146); x.bezierCurveTo(192, 140, 186, 160, 172, 196); x.bezierCurveTo(150, 190, 158, 170, 170, 152); });
}
function viaNotte(x) {
  x.fillStyle = grad(x, 0, 260, '#0e1430', '#2b2f5e', '#6b4a6a'); x.fillRect(0, 0, W, H); const r = casuale(29);
  [[-10, 40, 150, '#1b2145'], [135, 90, 95, '#262a55'], [365, 80, 105, '#232750'], [465, 25, 150, '#1b2145']].forEach(([X, Y, w, c]) => {
    x.fillStyle = c; x.fillRect(X, Y, w, 260 - Y);
    for (let a = 12; a < w - 14; a += 24) for (let b = Y + 14; b < 205; b += 26) { x.fillStyle = r() > .45 ? '#ffcf7a' : '#38406e'; x.fillRect(X + a, b, 13, 16); }
    x.fillStyle = ['#ff5470', '#4fd0d8', '#ffb03a', '#b77bff'][w % 4]; x.fillRect(X + 8, 214, w - 16, 12); x.fillStyle = '#ffe2a6'; x.fillRect(X + 12, 230, w - 24, 26);
  });
  x.fillStyle = '#3c3d5c'; x.fillRect(0, 256, W, 14); x.fillStyle = grad(x, 270, H, '#2f3150', '#191a30'); x.fillRect(0, 270, W, 130);
  for (let i = 0; i < 90; i++) { x.fillStyle = ['rgba(255,190,100,.16)', 'rgba(255,90,120,.14)', 'rgba(90,210,220,.13)'][i % 3]; x.fillRect(r() * W, 274 + r() * 115, 4 + r() * 12, 1.5 + r() * 20); }
  for (const X of [120, 355, 580]) { x.fillStyle = '#12142a'; x.fillRect(X, 120, 5, 142); x.fillRect(X - 20, 118, 25, 5); }
}
const luciVia = [[102, 126, 1, .8, .45, 6], [337, 126, 1, .8, .45, 6], [562, 126, 1, .8, .45, 6], [240, 236, 1, .4, .3, 2], [290, 240, 1, .9, .6, 2]];
function auto(x) {
  riemp(x, '#e8b82e', () => { x.moveTo(170, 336); x.quadraticCurveTo(170, 306, 205, 304); x.lineTo(238, 276); x.quadraticCurveTo(300, 266, 340, 278); x.lineTo(372, 304); x.quadraticCurveTo(418, 308, 420, 338); });
  poli(x, '#2b3b58', [222, 303], [245, 282], [288, 279], [288, 303]); poli(x, '#2b3b58', [296, 303], [296, 279], [334, 284], [354, 303]);
  for (const X of [222, 368]) { cerchio(x, '#0c0c14', X, 338, 23); cerchio(x, '#a9adb8', X, 338, 11); }
  cerchio(x, '#fffbe6', 412, 318, 10, 8); x.fillStyle = '#ff2b2b'; x.fillRect(168, 312, 12, 14); x.fillStyle = '#17130a'; x.fillRect(280, 262, 34, 10);
}
function bosco(x) {
  x.fillStyle = grad(x, 0, H, '#9fc77a', '#4c8a4c', '#23523a'); x.fillRect(0, 0, W, H); const r = casuale(37);
  for (let i = 0; i < 16; i++) { x.fillStyle = i % 2 ? '#3a5a3a' : '#5a6b43'; x.fillRect(r() * W, 0, 8 + r() * 22, H); }
  for (let i = 0; i < 170; i++) cerchio(x, ['#2f6b3a', '#6da94f', '#b9d873', '#3f8545', '#e2e58a'][i % 5], r() * W, r() * H, 8 + r() * 20);
}
function pettirosso(x) {
  linea(x, '#5a4030', 11, [120, 262], [300, 246], [480, 256]); linea(x, '#5a4030', 6, [390, 250], [440, 214]); cerchio(x, '#74a84a', 446, 208, 15, 7, -.6);
  linea(x, '#6b4a30', 9, [262, 232], [218, 252]); linea(x, '#3b2a20', 2.5, [296, 232], [294, 248]); linea(x, '#3b2a20', 2.5, [308, 232], [308, 247]);
  cerchio(x, '#8a6a4a', 292, 212, 36, 25, -.45); cerchio(x, '#f3e9da', 304, 222, 26, 16, -.3); cerchio(x, '#e8642a', 314, 203, 20, 20);
  cerchio(x, '#8a6a4a', 312, 182, 19, 17); cerchio(x, '#e8642a', 321, 187, 13, 12); cerchio(x, '#14100c', 319, 179, 3.4); cerchio(x, '#fff', 320.2, 177.8, 1.1); poli(x, '#3a3028', [330, 181], [343, 185], [330, 188]);
  linea(x, '#6e5238', 10, [272, 206], [252, 230]); for (let i = 0; i < 4; i++) linea(x, '#5a4129', 1.5, [276 - i * 6, 202 + i * 8], [262 - i * 5, 208 + i * 8]);
}
function prato(x) {
  x.fillStyle = grad(x, 0, H, '#d7e88f', '#79b356', '#3a7a45'); x.fillRect(0, 0, W, H); const r = casuale(43);
  for (let i = 0; i < 60; i++) linea(x, ['#4f9048', '#97c763', '#2f6b3a'][i % 3], 5 + r() * 8, [r() * W, H], [r() * W, r() * 260]);
  for (let i = 0; i < 14; i++) cerchio(x, ['#ff86a8', '#fff', '#ffd84a'][i % 3], r() * W, 60 + r() * 250, 14 + r() * 14);
}
function petali(x) {
  linea(x, '#3f7d3c', 15, [306, 260], [290, 402]);
  for (let k = 0; k < 16; k++) { const a = k * .3927; cerchio(x, k % 2 ? '#fdf6ff' : '#e9dcf6', 300 + 122 * Math.cos(a), 215 + 98 * Math.sin(a), 68, 23, a); linea(x, '#cdb8e2', 2, [300 + 62 * Math.cos(a), 215 + 50 * Math.sin(a)], [300 + 165 * Math.cos(a), 215 + 133 * Math.sin(a)]); }
}
function coccinella(x) {
  const r = casuale(47); cerchio(x, '#e8a412', 300, 215, 64, 53); for (let i = 0; i < 260; i++) { const a = i * 2.4, q = Math.sqrt(i / 260); cerchio(x, ['#ffd23c', '#c97f06', '#ffe87e'][i % 3], 300 + 61 * q * Math.cos(a), 215 + 50 * q * Math.sin(a), 2 + r() * 1.6); }
  linea(x, '#111', 3, [276, 208], [262, 200]); linea(x, '#111', 3, [288, 224], [280, 238]); linea(x, '#111', 3, [322, 222], [330, 236]);
  cerchio(x, '#111', 340, 193, 13, 12); cerchio(x, '#fff', 344, 187, 3); linea(x, '#111', 2, [348, 186], [359, 177]); linea(x, '#111', 2, [351, 192], [364, 190]);
  cerchio(x, '#d81e16', 306, 200, 36, 27, -.15); linea(x, '#111', 3, [272, 206], [338, 194]); for (const [a, b] of [[290, 188], [312, 183], [328, 201], [308, 214], [286, 214]]) cerchio(x, '#111', a, b, 5.5); cerchio(x, 'rgba(255,255,255,.6)', 302, 184, 8, 3, -.2);
}
function tavola(x) {
  x.fillStyle = '#b9cdd0'; x.fillRect(0, 0, W, 180); x.fillStyle = '#fdfbf0'; x.fillRect(40, 10, 150, 150); x.fillStyle = '#8aa5a8'; x.fillRect(112, 10, 6, 150); x.fillRect(40, 82, 150, 6);
  x.fillStyle = grad(x, 170, H, '#a8683c', '#c98a55'); x.fillRect(0, 170, W, 230); for (let i = 0; i < 9; i++) linea(x, 'rgba(90,45,20,.3)', 2, [i * 80 - 60, 170], [i * 130 - 220, 400]);
  x.fillStyle = '#3f7a6a'; x.fillRect(420, 70, 60, 120); x.fillRect(436, 36, 28, 40); cerchio(x, '#c8402c', 530, 172, 30); cerchio(x, '#d9583f', 566, 180, 24); cerchio(x, '#f0c64a', 330, 165, 24, 20);
}
function piatto(x, dietro) {
  if (dietro) { cerchio(x, 'rgba(50,20,10,.35)', 306, 322, 210, 62); cerchio(x, '#f7f7f2', 300, 305, 208, 66); cerchio(x, '#dfe3df', 300, 304, 160, 46); for (let i = 0; i < 7; i++) cerchio(x, i % 2 ? '#e8c36a' : '#f2d588', 210 + i * 30, 272 - (i % 3) * 5, 28, 19, i); return; }
  const r = casuale(53);
  for (let i = 0; i < 46; i++) { x.strokeStyle = ['#f3d98a', '#e4bd5e', '#f9e6a8'][i % 3]; x.lineWidth = 5; x.beginPath(); x.ellipse(300 + (r() - .5) * 80, 288 + (r() - .5) * 26, 38 + r() * 50, 13 + r() * 17, r() * 3, 0, 4.5); x.stroke(); }
  for (let i = 0; i < 26; i++) cerchio(x, ['#c9311d', '#e14a2b', '#a82415'][i % 3], 300 + (r() - .5) * 105, 263 + (r() - .5) * 27, 9 + r() * 9, 6 + r() * 5); cerchio(x, '#d8321f', 258, 280, 14, 13); cerchio(x, '#fff', 254, 275, 3);
  for (const [a, b, q] of [[296, 236, -.7], [318, 240, .5], [306, 226, -1.5]]) { cerchio(x, '#3d8a3a', a, b, 19, 9, q); linea(x, '#79b85c', 1.5, [a - 12 * Math.cos(q), b - 12 * Math.sin(q)], [a + 12 * Math.cos(q), b + 12 * Math.sin(q)]); }
}
const piattoDietro = x => piatto(x, true), pasta = x => piatto(x, false);

const base = { fuoco: 10, sfondo: 25, focale: 50, ev: 14 };
const SCENE = {
  bici: { ...base, velocita: 8, livelli: [{ disegna: viale, dist: 25 }, { disegna: ciclista, dist: 10, mobile: true }] },
  panning: { ...base, velocita: 8, panning: true, livelli: [{ disegna: viale, dist: 25 }, { disegna: ciclista, dist: 10, mobile: true }] },
  ritratto: { ev: 8, focale: 85, fuoco: 2, sfondo: 20, livelli: [{ disegna: citta, dist: 20, luci: luciCitta }, { disegna: ritratto, dist: 2 }] },
  monti: { ev: 11, focale: 35, fuoco: .8, sfondo: 1000, livelli: [{ disegna: monti, dist: 1000 }, { disegna: fiori, dist: .8 }] },
  cascata: { ev: 10, focale: 35, fuoco: 8, sfondo: 9, velocita: 3, asse: 'y', treppiede: true, livelli: [{ disegna: rocce, dist: 9 }, { disegna: acqua, dist: 8, mobile: true }] },
  tramonto: { ev: 12, focale: 35, base: 35, focali: [1, 6], centro: [406, 226], fuoco: 3, sfondo: 1e4, distanze: [1, 2, 3, 6, 15, 1e4], livelli: [{ disegna: tramonto, dist: 1e4 }, { disegna: ragazza, dist: 3 }] },
  notte: { ev: 5, focale: 35, fuoco: 15, sfondo: 25, velocita: 12, treppiede: true, livelli: [{ disegna: viaNotte, dist: 25, luci: luciVia }, { disegna: auto, dist: 15, mobile: true }] },
  animali: { ev: 11, focale: 400, base: 135, focali: [4, 7], centro: [300, 215], fuoco: 8, sfondo: 40, velocita: .15, distanze: [2, 4, 8, 15, 40], livelli: [{ disegna: bosco, dist: 40 }, { disegna: pettirosso, dist: 8, mobile: true }] },
  macro: { ev: 12, focale: 100, fuoco: .3, sfondo: .9, distanze: [.2, .25, .3, .4, .9], livelli: [{ disegna: prato, dist: .9 }, { disegna: petali, dist: .315 }, { disegna: coccinella, dist: .3 }] },
  cibo: { ev: 8, focale: 50, fuoco: .6, sfondo: 1.5, distanze: [.4, .5, .6, .9, 1.5], livelli: [{ disegna: tavola, dist: 1.5 }, { disegna: piattoDietro, dist: .66 }, { disegna: pasta, dist: .6 }] },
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
