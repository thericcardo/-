// Chi torna il giorno dopo. Un giorno conta se si finisce almeno un'attività. Resta sul dispositivo: esce solo se chi gioca copia il testo.
function segnaGiorno(d, oggi) {
  if (d.giorni.includes(oggi)) return;
  if (!d.giorni.length && d.ultimo && d.ultimo !== oggi) d.daPrima = true; // giocava già prima che si contasse: il primo giorno vero non si sa
  d.giorni = [...d.giorni, oggi].slice(-400); d.primo ||= oggi;
}
// 'sì', 'no', oppure null se è troppo presto o il primo giorno non è noto.
function tornatoDopo(d, oggi) {
  if (!d.primo || d.daPrima) return null;
  if (d.giorni.some(g => numeroGiorno(g) === numeroGiorno(d.primo) + 1)) return 'sì';
  return numeroGiorno(oggi) > numeroGiorno(d.primo) + 1 ? 'no' : null;
}
function testoGiorni(d, oggi) {
  const it = g => g.split('-').reverse().join('/'), t = tornatoDopo(d, oggi), durata = numeroGiorno(oggi) - numeroGiorno(d.primo) + 1;
  return `Provino, i miei giorni\n${d.daPrima ? 'Contati dal' : 'Primo giorno'}: ${it(d.primo)}\nGiorno dopo: ${t || (d.daPrima ? 'non si sa, giocavo già prima' : 'ancora presto per dirlo')}\nGiorni giocati: ${d.giorni.length} su ${durata}`;
}
