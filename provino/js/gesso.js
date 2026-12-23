// Testa in gesso illuminata davvero: superficie matematica (SDF) con ombre calcolate.
const GN = 400, GL = 600; let gesso;
function testa(x, y, z) {
  const ax = Math.abs(x);
  const ell = (cx, cy, cz, a, b, c) => { const u = (ax - cx) / a, v = (y - cy) / b, w = (z - cz) / c, k = Math.sqrt(u * u + v * v + w * w); return (k - 1) * Math.min(a, b, c); };
  const um = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
  const cap = (ay, az, by, bz, r0, r1, sx = 1) => { const vy = by - ay, vz = bz - az, t = limita(((y - ay) * vy + (z - az) * vz) / (vy * vy + vz * vz), 0, 1); return Math.hypot(ax * sx, y - ay - vy * t, z - az - vz * t) - (r0 + (r1 - r0) * t); };
  let d = ell(0, .28, -.12, .72, .76, .82);
  d = um(d, ell(0, -.28, .1, .52, .66, .56), .3);
  d = um(d, ell(.3, -.12, .4, .2, .17, .19), .2);
  d = -um(-d, ell(.26, .13, .82, .19, .125, .2), .14);
  d = um(d, ell(.25, .28, .6, .23, .06, .1), .12);
  d = um(d, ell(.25, .11, .52, .135, .1, .13), .03);
  d = um(d, cap(.24, .64, -.12, .85, .055, .095), .09);
  d = um(d, ell(.09, -.15, .75, .07, .055, .09), .05);
  d = um(d, ell(0, -.37, .66, .17, .04, .07), .05);
  d = um(d, ell(0, -.45, .65, .14, .048, .07), .04);
  d = um(d, ell(0, -.74, .5, .18, .15, .15), .18);
  d = um(d, ell(.7, .05, -.12, .07, .2, .13), .06);
  d = um(d, cap(-.5, -.2, -1.5, -.25, .36, .42), .15);
  return um(d, ell(0, -1.78, -.25, 1.25, .5, .5), .25);
}
function modella() {
  gesso = new Float32Array(GL * GN * 7);
  for (let j = 0; j < GN; j++) for (let i = 0; i < GL; i++) {
    const x = (i - GL / 2) / GN * 2.85, y = 1.16 - j / GN * 2.85; let z = 1.3, d, n = 0;
    do { d = testa(x, y, z); z -= d * .8; } while (d > .002 && z > -1.2 && ++n < 90);
    if (d > .01) continue;
    const e = .004, o = (j * GL + i) * 7;
    let a = testa(x + e, y, z) - testa(x - e, y, z), b = testa(x, y + e, z) - testa(x, y - e, z), c = testa(x, y, z + e) - testa(x, y, z - e);
    const l = Math.hypot(a, b, c) || 1; gesso.set([1, x, y, z, a / l, b / l, c / l], o);
  }
}
// l: az gradi (0 = dalla fotocamera, 90 = di lato, 180 = dietro), el gradi, dim 0..4
// passo 2 = anteprima veloce mentre si trascina
function illumina(canvas, l, passo = 1) {
  if (!gesso) modella();
  const A = l.az * Math.PI / 180, E = l.el * Math.PI / 180, L = [Math.sin(A) * Math.cos(E), Math.sin(E), Math.cos(A) * Math.cos(E)];
  const k = [40, 18, 9, 5, 3][l.dim], avv = [0, .05, .12, .22, .34][l.dim];
  const LW = GL / passo, LH = GN / passo; canvas.width = LW; canvas.height = LH; const g = canvas.getContext('2d'), img = g.createImageData(LW, LH), D = img.data;
  for (let p = 0; p < LW * LH; p++) {
    const o = ((p / LW | 0) * GL + p % LW) * passo * 7; let v, x, y;
    if (gesso[o]) {
      x = gesso[o + 1]; y = gesso[o + 2]; const z = gesso[o + 3], a = gesso[o + 4], b = gesso[o + 5], c = gesso[o + 6];
      const dif = limita((a * L[0] + b * L[1] + c * L[2] + avv) / (1 + avv), 0, 1); let om = dif > 0 ? 1 : 0;
      for (let t = .05, n = 0; om > .02 && t < 1.7 && n < 32; n++) {
        const h = testa(x + a * .015 + L[0] * t, y + b * .015 + L[1] * t, z + c * .015 + L[2] * t);
        if (h < .001) { om = 0; break; } om = Math.min(om, k * h / t); t += limita(h, .025, .14);
      }
      const bordo = L[2] < 0 ? (1 - c) ** 5 * -L[2] * .9 : 0;
      v = .022 + .012 * l.dim * (b * .5 + .5) + .8 * dif * om + bordo;
    } else { const X = p % LW / LW - .5, Y = (p / LW | 0) / LH - .45; v = (l.az > 120 || l.az < -120 ? .05 : .085) * (1.15 - 2.2 * (X * X + Y * Y)); }
    const s = i => SRGB[limita(v * i, 0, 1) * 4096 | 0], q = p * 4;
    const t = gesso[o] ? [1, .97, .92] : [1, .93, .86];
    D[q] = s(t[0]); D[q + 1] = s(t[1]); D[q + 2] = s(t[2]); D[q + 3] = 255;
  }
  // Il contorno si ammorbidisce mediando i pixel a cavallo tra gesso e fondo.
  const S = D.slice(), dentro = p => gesso[((p / LW | 0) * GL + p % LW) * passo * 7];
  for (let r = 1; r < LH - 1; r++) for (let c = 1; c < LW - 1; c++) {
    const p = r * LW + c, u = dentro(p); if (u === dentro(p - 1) && u === dentro(p + 1) && u === dentro(p - LW) && u === dentro(p + LW)) continue;
    for (let i = 0; i < 3; i++) D[p * 4 + i] = (S[p * 4 + i] * 2 + S[p * 4 - 4 + i] + S[p * 4 + 4 + i] + S[(p - LW) * 4 + i] + S[(p + LW) * 4 + i]) / 6;
  }
  g.putImageData(img, 0, 0);
}
