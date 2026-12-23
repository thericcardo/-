// Schermate delle uscite. Riceve da app.js gli strumenti condivisi.
function schermateUscite({ vista, $, dati, salva, giocato, mostra, testata, SI, NO, suonaEsito }) {
  const esc = v => String(v).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  const sample = window.claude?.use ? window.claude.use('sample').catch(() => null) : null;
  const elenco = (v, ok) => v.map(x => `<li class="prova">${ok ? SI : NO}<span>${esc(x)}</span></li>`).join('');
  const vuote = () => [...vista.querySelectorAll('.criteri input')].map(c => c.checked);
  let u, sez, mia, scatti = [], scelte = [], lavoro = 0;

  const riquadro = (cv, im, w, h, x = 0, y = 0) => { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, z = Math.min(w / iw, h / ih); cv.drawImage(im, x + (w - iw * z) / 2, y + (h - ih * z) / 2, iw * z, ih * z); };
  const tela = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; };
  const inJpeg = c => new Promise(ok => c.toBlob(ok, 'image/jpeg', .88));

  async function leggi(file) {
    const url = URL.createObjectURL(file), im = new Image();
    try {
      im.src = url; await im.decode(); const z = Math.min(1, 1200 / Math.max(im.naturalWidth, im.naturalHeight));
      const c = tela(im.naturalWidth * z, im.naturalHeight * z), x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(im, 0, 0, c.width, c.height);
      const mini = tela(16, 16), q = mini.getContext('2d'); q.imageSmoothingQuality = 'high'; q.drawImage(c, 0, 0, 16, 16);
      const impronta = [...q.getImageData(0, 0, 16, 16).data].filter((_, i) => i % 4 < 3);
      return { tela: c, impronta, exif: leggiExif(await file.arrayBuffer()), misure: analizza(x.getImageData(0, 0, c.width, c.height).data, c.width, c.height, u?.buio) };
    } finally { URL.revokeObjectURL(url); }
  }

  function apri(id, passo) {
    u = USCITE.find(x => x.id === id); scatti = []; scelte = []; lavoro++;
    const d = dati.uscite[id] || {};
    mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo uscita"><h2 tabindex="-1">${u.nome}. ${u.brief}</h2>
    ${d.voto ? `<p class="spiega">Il tuo migliore: <b>${d.voto}, ${d.punti} su 1000</b>.</p>` : ''}
    <ol class="passi"><li><h3>Prepàrati</h3><p>${u.es.length} esercizi su questa situazione. Valgono 100 punti.</p><button class="btn ${d.prep == null ? 'rosso' : 'piano'}" data-prep="${id}">${d.prep == null ? 'Fai gli esercizi' : `Rifai gli esercizi (${d.prep} su 100)`}</button></li>
    <li id="passo2"><h3>Esci e fai 10 foto</h3><ul class="piano-uscita">${u.piano.map(x => `<li>${x}</li>`).join('')}</ul><p>Obiettivo tecnico: <b>${u.dato[0]}</b>. Foto quasi uguali contano come una.</p></li>
    <li id="passo3"><h3>Carica le 10, scegline 3</h3><p>JPEG originali degli ultimi 7 giorni.</p><input type="file" id="rullino" accept="image/jpeg" multiple aria-label="Scegli le foto"><p id="avviso" class="male" aria-live="polite"></p><div id="provini"></div></li></ol></div></div>`, 'h2');
    if (passo) $('#passo' + passo).scrollIntoView({ block: 'start' });
    $('#rullino').onchange = carica;
  }

  async function carica(ev) {
    const mio = ++lavoro, tutti = [...ev.target.files], file = tutti.slice(0, 10), rotti = [], nuovi = []; scatti = []; scelte = []; $('#provini').innerHTML = ''; if (!file.length) return;
    for (const [i, f] of file.entries()) {
      $('#avviso').textContent = `Sviluppo ${i + 1} di ${file.length}`;
      try { nuovi.push(await leggi(f)); } catch { rotti.push(f.name); }
      if (mio !== lavoro || !$('#provini')) return;
    }
    scatti = nuovi;
    $('#avviso').textContent = [tutti.length > 10 && 'Ho tenuto solo le prime 10.', rotti.length && `Non riesco ad aprire ${rotti.join(', ')}: esporta in JPEG.`, scatti.length < 3 && 'Servono almeno 3 foto.', scatti.length >= 3 && scatti.length < 10 && `Ne hai caricate ${scatti.length}: con 10 il rullino vale di più.`].filter(Boolean).join(' ');
    if (scatti.length < 3) return;
    $('#provini').innerHTML = `<div class="pellicola dieci">${scatti.map((_, i) => `<button class="provino" data-scatto="${i}" aria-pressed="false" aria-label="Foto ${i + 1}"><span class="imm"></span><span class="nome">${i + 1}</span><svg class="matita" viewBox="0 0 300 210"><path d="M170 14C60 2 8 50 12 112c4 66 80 90 160 86 78-4 122-42 116-100C282 34 200 4 120 22"/></svg></button>`).join('')}</div><p id="conta" aria-live="polite"></p><div id="giudici"></div>`;
    vista.querySelectorAll('.provino .imm').forEach((n, i) => n.append(scatti[i].tela)); conta();
  }

  function segnaScatto(i) {
    if (scelte.includes(i)) scelte = scelte.filter(x => x !== i); else if (scelte.length < 3) scelte.push(i);
    vista.querySelectorAll('.provino').forEach((b, k) => b.setAttribute('aria-pressed', scelte.includes(k))); conta();
  }
  function conta() {
    const n = 3 - scelte.length; $('#conta').textContent = n ? `Cerchia ${n === 1 ? 'ancora una foto' : `${n} foto`}.` : 'Tre scelte. Per cambiarne una, togli prima il cerchio.';
    if (n) { $('#giudici').innerHTML = ''; return; }
    $('#giudici').innerHTML = `<h3>Chi le giudica?</h3>${sample ? '<p>Claude guarda le tre foto e il foglio dei provini, poi spiega il voto. Le foto vengono inviate a Claude e la richiesta usa il tuo piano.</p>' : '<p>Il giudizio di Claude c’è solo quando il gioco è aperto da claude.ai.</p>'}
    <div class="az">${sample ? '<button class="btn rosso" data-giudice="claude">Chiedi a Claude</button>' : ''}<button class="btn piano" data-giudice="io">Mi giudico da solo</button></div>
    <p class="nota">Da solo arrivi al massimo a B: i tuoi occhi, da soli, non bastano per A o S.</p><p id="attesa" aria-live="polite"></p>`;
  }

  function daSolo(domande, fatto) {
    $('#giudici').innerHTML = `<h3>Sii severo</h3><fieldset class="criteri">${domande.map(([a, b], i) => `<label class="sp"><input type="checkbox" id="cr${i}"><span>${b ? `<b>${a}.</b> ${b}` : a}</span></label>`).join('')}</fieldset><button class="btn rosso" data-giudice="${fatto}">Calcola il voto</button>`;
    $('#cr0').focus();
  }

  const MESSAGGI = { rate_limited: 'Hai raggiunto un limite di utilizzo. Riprova più tardi.', image_rejected: 'Una foto non è stata accettata. Scegline un’altra.', refused: 'Claude non ha voluto giudicare queste foto. Scegline altre.', not_granted: 'Senza il tuo permesso Claude non può guardare le foto.' };
  const spiega = e => MESSAGGI[e?.code] || (['images_unavailable', 'sampling_disabled', 'not_declared', 'capability_disabled'].includes(e?.code) || !e?.code ? 'Qui Claude non può guardare le foto. Puoi giudicarti da solo.' : 'La risposta non è arrivata bene. Riprova.');
  function ritagliata(c, [x, y, w, h]) { const r = tela(c.width * w, c.height * h); r.getContext('2d').drawImage(c, c.width * x, c.height * y, c.width * w, c.height * h, 0, 0, r.width, r.height); return r; }

  // Una foto sola, giudicata su un solo tema.
  function proponi(s) {
    sez = s; u = null; mia = null; lavoro++;
    $('#mia').onchange = async ev => {
      const mio = ++lavoro, f = ev.target.files[0]; $('#giudici').innerHTML = $('#anteprima').innerHTML = $('#avviso').textContent = ''; if (!f) return;
      try { mia = await leggi(f); } catch { if (mio === lavoro && $('#avviso')) $('#avviso').textContent = 'Non riesco ad aprire questo file. Esporta la foto in JPEG.'; return; }
      if (mio !== lavoro || !$('#anteprima')) return;
      $('#anteprima').append(mia.tela);
      $('#giudici').innerHTML = `${sample ? '<p>Se chiedi a Claude, la foto gli viene inviata e la richiesta usa il tuo piano.</p>' : '<p>Il giudizio di Claude c’è solo quando il gioco è aperto da claude.ai.</p>'}<div class="az">${sample ? '<button class="btn rosso" data-giudice="sez">Chiedi a Claude</button>' : ''}<button class="btn piano" data-giudice="sezio">Mi giudico da solo</button></div><p id="attesa" aria-live="polite"></p>`;
    };
  }
  async function chiediSezione() {
    const mio = ++lavoro, bottoni = [...vista.querySelectorAll('#giudici button, #mia')], attesa = $('#attesa');
    bottoni.forEach(b => { b.disabled = true; }); attesa.className = ''; attesa.textContent = 'Claude sta guardando la foto. Può volerci un minuto.';
    try {
      const chiama = await sample, lim = chiama && (await chiama.limits()).images; if (!lim?.maxCount) throw { code: 'images_unavailable' };
      const g = leggiGiudizio(await chiama.json(richiestaSezione(sez), { images: [await inJpeg(mia.tela)] }), 1, 5);
      if (mio !== lavoro || !attesa.isConnected) return;
      if (!g) throw { code: 'invalid_json' };
      pagellaSezione(g);
    } catch (e) { if (mio !== lavoro || !attesa.isConnected) return; bottoni.forEach(b => { b.disabled = false; }); attesa.className = 'male'; attesa.textContent = spiega(e); }
  }
  function pagellaSezione(g, si) {
    const tot = g ? g.criteri.reduce((a, c) => a + c.voto * 40, 0) : si.filter(Boolean).length * 158, v = voto(tot), prima = dati.sez[sez.id], meta = n => Math.round(premio(n) / 2), extra = Math.max(0, meta(tot) - (prima ? meta(prima.punti) : 0)), f = g?.foto[0];
    dati.punti += extra; giocato(); if (!prima || tot > prima.punti) dati.sez[sez.id] = { punti: tot, voto: v }; salva(); suonaEsito(tot >= 400);
    mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo pagella"><div class="testa"><div class="lettera" aria-hidden="true">${v}</div><div><h2 tabindex="-1">${sez.nome}: ${tot} su 1000</h2><p>${extra ? `Guadagni ${extra} punti.` : 'Non superi il tuo migliore, quindi niente punti nuovi.'} ${g ? 'È il parere di Claude, che può sbagliare.' : 'È il tuo parere: il massimo è B.'}</p>${g?.sintesi ? `<p class="sintesi">${esc(g.sintesi)}</p>` : ''}</div></div>
    <div class="coppia"><figure><div class="quadro"></div><figcaption>La tua foto</figcaption></figure>${f?.ritaglio ? '<figure><div class="quadro"></div><figcaption>Il ritaglio proposto</figcaption></figure>' : ''}</div>
    ${f ? `<ul class="consigli">${f.bene ? elenco([f.bene], true) : ''}${f.male ? elenco([f.male], false) : ''}</ul>${f.prossima ? `<p><b>La prossima volta:</b> ${esc(f.prossima)}</p>` : ''}` : ''}
    <ul class="sguardo largo">${sez.domande.map((d, i) => `<li><b>${d}</b><span>${g ? `${g.criteri[i].voto} su 5` : si[i] ? 'Sì' : 'No'}</span>${g ? `<p>${esc(g.criteri[i].perche)}</p>` : ''}</li>`).join('')}</ul>
    <div class="az"><button class="btn" data-sez="${sez.id}">Torna a ${sez.nome.toLowerCase()}</button><button class="btn piano" data-fa="casa">Torna al provino</button></div></div></div>`, 'h2');
    const q = vista.querySelectorAll('.quadro'); q[0].append(mia.tela); if (q[1]) q[1].append(ritagliata(mia.tela, f.ritaglio));
  }

  async function chiedi() {
    const mio = ++lavoro, bottoni = [...vista.querySelectorAll('#giudici button, .provino, #rullino')], attesa = $('#attesa');
    bottoni.forEach(b => { b.disabled = true; }); attesa.className = ''; attesa.textContent = 'Claude sta guardando le foto. Può volerci un minuto.';
    try {
      const chiama = await sample, lim = chiama && (await chiama.limits()).images; if (!lim || lim.maxCount < 3) throw { code: 'images_unavailable' };
      const immagini = await Promise.all(scelte.map(i => inJpeg(scatti[i].tela))), foglio = lim.maxCount > 3;
      if (foglio) {
        const c = tela(1500, Math.ceil(scatti.length / 5) * 230), x = c.getContext('2d'); x.fillStyle = '#38261a'; x.fillRect(0, 0, c.width, c.height); x.font = 'bold 22px sans-serif';
        scatti.forEach((f, i) => { const X = i % 5 * 300, Y = Math.floor(i / 5) * 230; riquadro(x, f.tela, 290, 195, X + 5, Y + 30); x.fillStyle = scelte.includes(i) ? '#ff3b30' : '#fff'; x.fillText(`${i + 1}${scelte.includes(i) ? ' scelta' : ''}`, X + 8, Y + 23); });
        immagini.push(await inJpeg(c));
      }
      const g = leggiGiudizio(await chiama.json(richiesta(u, foglio, scatti.length), { images: immagini }));
      if (mio !== lavoro || !attesa.isConnected) return;
      if (!g) throw { code: 'invalid_json' };
      risultato(g);
    } catch (e) {
      if (mio !== lavoro || !attesa.isConnected) return;
      bottoni.forEach(b => { b.disabled = false; }); attesa.className = 'male';
      attesa.textContent = spiega(e);
    }
  }

  function risultato(giudizio, si) {
    const tec = scelte.map(i => tecnica(u, scatti[i])), d = dati.uscite[u.id] ||= {}, distinte = diverse(scatti.map(f => f.impronta));
    const { parti, totale } = punteggio({ prep: d.prep || 0, distinte, tecniche: tec.map(x => x.punti), giudizio, si }), v = voto(totale);
    const extra = Math.max(0, premio(totale) - (d.punti == null ? 0 : premio(d.punti))); dati.punti += extra; giocato();
    if (d.punti == null || totale > d.punti) { const m = tela(360, 240), f = scatti[scelte[0]].tela, z = Math.max(360 / f.width, 240 / f.height); m.getContext('2d').drawImage(f, (360 - f.width * z) / 2, (240 - f.height * z) / 2, f.width * z, f.height * z); Object.assign(d, { punti: totale, voto: v, foto: m.toDataURL('image/jpeg', .8) }); }
    salva(); suonaEsito(totale >= 400);
    const manca = v === 'S' ? '' : `Ti mancano ${(Math.floor(totale / 200) + 1) * 200 - totale} punti per ${'DCBAS'[Math.floor(totale / 200)]}.`;
    mostra(`<div class="gioco">${testata(0, 0)}<div class="corpo pagella"><div class="testa"><div class="lettera" aria-hidden="true">${v}</div><div><h2 tabindex="-1">Voto ${v}: ${totale} su 1000</h2><p>${v === 'S' ? 'Punteggio pieno, con premio triplo.' : manca} ${extra ? `Guadagni ${extra} punti.` : 'Non superi il tuo migliore, quindi niente punti nuovi.'}</p>${giudizio?.sintesi ? `<p class="sintesi">${esc(giudizio.sintesi)}</p>` : ''}</div></div>
    <div class="parti">${parti.map(([n, a, m]) => `<div><p><b>${n}</b><span>${a} su ${m}</span></p><div class="barra"><i style="width:${a / m * 100}%"></i></div></div>`).join('')}</div>
    <p class="nota">Rullino: ${distinte} foto davvero diverse su ${scatti.length}. Tecnica: esposizione, nitidezza e dati, misurati sul file. ${giudizio ? 'Sguardo: il parere di Claude, che può sbagliare.' : 'Sguardo: il tuo parere.'}</p>
    ${giudizio ? `<h3>Lo sguardo</h3><ul class="sguardo">${giudizio.criteri.map((c, i) => `<li><b>${CRITERI[i][0]}</b><span>${c.voto} su 5</span><p>${esc(c.perche)}</p></li>`).join('')}</ul>` : ''}
    <h3>Le tue tre</h3><div class="tre">${scelte.map((i, k) => { const g = giudizio?.foto[k]; return `<article><div class="quadro"></div><h4>Foto ${i + 1}</h4><ul>${g?.bene ? elenco([g.bene], true) : ''}${elenco(tec[k].bene, true)}${g?.male ? elenco([g.male], false) : ''}${elenco(tec[k].male, false)}</ul>${g?.prossima ? `<p><b>La prossima volta:</b> ${esc(g.prossima)}</p>` : ''}${g?.ritaglio ? '<h4>Il ritaglio proposto</h4><div class="taglio"></div>' : ''}</article>`; }).join('')}</div>
    <div class="az"><button class="btn" data-fa="casa">Torna al provino</button><button class="btn piano" data-uscita="${u.id}">Rifai l’uscita</button></div></div></div>`, 'h2');
    vista.querySelectorAll('.quadro').forEach((n, k) => n.append(scatti[scelte[k]].tela));
    vista.querySelectorAll('.tre article').forEach((n, k) => n.querySelector('.taglio')?.append(ritagliata(scatti[scelte[k]].tela, giudizio.foto[k].ritaglio)));
  }

  return {
    apri, proponi, lascia: () => { lavoro++; },
    clic: b => {
      if (b.dataset.scatto) segnaScatto(+b.dataset.scatto);
      if (b.dataset.giudice === 'claude') chiedi();
      if (b.dataset.giudice === 'io') daSolo(CRITERI, 'fatto');
      if (b.dataset.giudice === 'sez') chiediSezione();
      if (b.dataset.giudice === 'sezio') daSolo(sez.domande.map(d => [d]), 'sezfatto');
      if (b.dataset.giudice === 'sezfatto') pagellaSezione(null, vuote());
      if (b.dataset.giudice === 'fatto') risultato(null, vuote());
    }
  };
}
