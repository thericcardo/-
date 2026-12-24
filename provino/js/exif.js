// Legge i dati di scatto da un JPEG. Il file resta nel dispositivo.
function leggiExif(buf) {
  const v = new DataView(buf); if (v.byteLength < 4 || v.getUint16(0) !== 0xFFD8) return null;
  let p = 2;
  try {
    while (p < v.byteLength - 10) {
      const m = v.getUint16(p), n = v.getUint16(p + 2); if (m === 0xFFDA || m >> 8 !== 0xFF) break;
      if (m === 0xFFE1 && v.getUint32(p + 4) === 0x45786966) {
        const b = p + 10, le = v.getUint16(b) === 0x4949, u16 = o => v.getUint16(b + o, le), u32 = o => v.getUint32(b + o, le), r = {};
        const dir = o => { for (let i = 0, k = u16(o); i < k; i++) {
          const e = o + 2 + i * 12, tag = u16(e), raz = () => u32(u32(e + 8)) / u32(u32(e + 8) + 4);
          if (tag === 0x8769) dir(u32(e + 8));
          if (tag === 0x829A) r.t = raz(); if (tag === 0x829D) r.f = raz(); if (tag === 0x920A) r.focale = raz();
          if (tag === 0x8827) r.iso = u16(e + 2) === 3 ? u16(e + 8) : u32(e + 8);
          if (tag === 0x9003) { let s = ''; for (let j = 0; j < 19; j++) s += String.fromCharCode(v.getUint8(b + u32(e + 8) + j)); const q = s.match(/\d+/g); if (q?.length === 6) r.data = new Date(q[0], q[1] - 1, q[2], q[3], q[4], q[5]); }
        } };
        dir(u32(4)); return r.t || r.f || r.iso || r.data ? r : null;
      }
      p += 2 + n;
    }
  } catch { /* file troncato: come se i dati non ci fossero */ }
  return null;
}
