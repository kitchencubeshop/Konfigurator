/* Angebots-PDF im Stil der Projektmappe (pdf-lib, läuft im Browser) */
(function () {
  const GREY = [0.788, 0.788, 0.78], BG = [0.89, 0.89, 0.882], DARK = [0.227, 0.227, 0.227], YEL = [0.996, 0.8, 0], MID = [0.39, 0.388, 0.388];
  let libP = null;
  function loadLib() {
    if (window.PDFLib) return Promise.resolve(window.PDFLib);
    if (!libP) libP = new Promise((ok, no) => { const s = document.createElement('script'); s.src = 'lib/pdf-lib.min.js'; s.onload = () => ok(window.PDFLib); s.onerror = () => no(new Error('pdf-lib fehlt')); document.head.appendChild(s); });
    return libP;
  }
  const clean = t => String(t === undefined || t === null ? '' : t).replace(/\u2212/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[^\x20-\x7e\xa0-\xff\u20ac\u201e\u201c\u201d\u2013\u2014\u2022\u2026]/g, '?');
  const eur = n => (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' \u20ac';
  const b64u8 = d => { const b = atob(d.split(',')[1]); const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; };

  window.buildAngebotPdf = async function (d, rowsPerCube) {
    const { PDFDocument, StandardFonts, rgb } = await loadLib();
    const doc = await PDFDocument.create();
    doc.setTitle('Angebot Kitchencube'); doc.setAuthor('ALURATOR GmbH / Kitchencube.shop');
    const F = await doc.embedFont(StandardFonts.Helvetica), B = await doc.embedFont(StandardFonts.HelveticaBold);
    const W = 841.89, H = 595.28, col = c => rgb(c[0], c[1], c[2]);
    let logo = null, logoDim = null;
    try { const r = await fetch('img/logo.png'); if (r.ok) { logo = await doc.embedPng(new Uint8Array(await r.arrayBuffer())); logoDim = logo.scale(1); } } catch (e) { }
    const iso = d.foto_iso ? await doc.embedJpg(b64u8(d.foto_iso)) : null, top = d.foto_top ? await doc.embedJpg(b64u8(d.foto_top)) : null;
    const nr = 'KC-' + new Date().toISOString().slice(2, 10).replace(/-/g, '') + '-' + String(d.session || '').slice(0, 4).toUpperCase();
    const dat = new Date().toLocaleDateString('de-DE');
    const projekt = (d.kontakt.projekt || d.kontakt.name || 'Ihre Küche');

    let page, pn = 0;
    const rect = (x, y, w, h, c) => page.drawRectangle({ x, y, width: w, height: h, color: col(c) });
    const text = (t, x, y, o = {}) => {
      t = clean(t); const font = o.bold ? B : F, size = o.size || 11, cs = o.cs || 0;
      let xx = x; if (o.align === 'right' || o.align === 'center') { const w = font.widthOfTextAtSize(t, size) + cs * Math.max(0, t.length - 1); xx = o.align === 'right' ? x - w : x - w / 2; }
      if (!cs) { page.drawText(t, { x: xx, y, size, font, color: col(o.color || DARK) }); return; }
      for (const ch of t) { page.drawText(ch, { x: xx, y, size, font, color: col(o.color || DARK) }); xx += font.widthOfTextAtSize(ch, size) + cs; }
    };
    const wrap = (t, w, size, font = F) => { const out = []; let line = ''; clean(t).split(/\s+/).forEach(wd => { const tt = line ? line + ' ' + wd : wd; if (font.widthOfTextAtSize(tt, size) > w && line) { out.push(line); line = wd; } else line = tt; }); if (line) out.push(line); return out; };
    const fitImg = (img, x, y, w, h) => { if (!img) return; const s = Math.min(w / img.width, h / img.height), iw = img.width * s, ih = img.height * s; page.drawImage(img, { x: x + (w - iw) / 2, y: y + (h - ih) / 2, width: iw, height: ih }); };
    const drawLogo = (x, yTop, h) => { if (!logo) { text('KITCHENCUBE', x, yTop - h / 2, { bold: true, size: 16 }); return; } const s = h / logoDim.height; page.drawImage(logo, { x, y: yTop - h, width: logoDim.width * s, height: h }); };
    const newPage = (bg) => { page = doc.addPage([W, H]); pn++; if (bg) rect(0, 0, W, H, bg); return page; };
    const band = (t, sub) => {
      rect(0, H - 78, W, 78, BG); rect(W * 0.22, H - 78, W * 0.78, 78, GREY);
      drawLogo(24, H - 8, 62);
      text(t.toUpperCase(), W * 0.22 + 24, H - 40, { bold: true, size: 13, cs: 4 }); if (sub) text(sub, W * 0.22 + 24, H - 58, { size: 10 });
    };
    const h1 = (t, x, y) => { text(t, x, y, { bold: true, size: 22 }); const w = B.widthOfTextAtSize(clean(t), 22); rect(x, y - 9, w, 5, YEL); };
    const foot = () => {
      rect(0, 0, W, 40, DARK);
      text('KitCHENCUBE.SHOP by Alurator', 28, 24, { bold: true, size: 9, color: YEL }); text('Heilbronner Str. 89 \u00b7 74889 Sinsheim', 175, 24, { size: 9, color: [1, 1, 1] });
      text('TELEFON 07261 7219250 | TELEFAX 07261 7219249 | www.kitchencube.shop | info@kitchencube.shop', 28, 10, { size: 8.5, color: [1, 1, 1] });
      text('Seite ' + pn, W - 28, 10, { size: 8.5, color: [1, 1, 1], align: 'right' });
    };

    /* 1 Titel */
    newPage(BG);
    rect(W * 0.38, H - 96, W * 0.62, 56, GREY); text(projekt.toUpperCase(), W * 0.38 + 24, H - 74, { bold: true, size: 14, cs: 5 });
    drawLogo(30, H - 20, 130);
    if (iso) { rect(34, 70, W * 0.5, H - 250, [0.918, 0.918, 0.925]); fitImg(iso, 34, 70, W * 0.5, H - 250); }
    text('KITCHENCUBE', W * 0.56, H - 250, { bold: true, size: 40 }); rect(W * 0.56, H - 262, 210, 6, YEL);
    text('ANGEBOT', W * 0.56, H - 310, { bold: true, size: 13, cs: 5 }); text(nr + ' \u00b7 ' + dat, W * 0.56, H - 330, { size: 12 });
    if (d.kontakt.name) text('f\u00fcr ' + d.kontakt.name + (d.kontakt.firma ? ', ' + d.kontakt.firma : ''), W * 0.56, H - 352, { size: 12, color: MID });
    foot();

    /* 2 Grundlagen */
    newPage(); band('Individuell & modular', 'Ihre Outdoork\u00fcche');
    h1('DIE GRUNDLAGEN', 40, H - 125);
    if (top) { rect(40, 70, 440, 330, [0.95, 0.95, 0.95]); fitImg(top, 40, 70, 440, 330); }
    const gx = 520; let gy = H - 175;
    const fact = (k, v) => { text(k, gx, gy, { bold: true, size: 11 }); wrap(v, W - gx - 40, 11).forEach((l, i) => text(l, gx + 120, gy - i * 14, { size: 11 })); gy -= 24 + Math.max(0, wrap(v, W - gx - 40, 11).length - 1) * 14; };
    fact('Gesamtma\u00df', Math.round(d.kueche.gesamtbreite_mm) + ' mm');
    fact('Farbe', d.kueche.farbe); fact('Arbeitsplatte', d.kueche.platte + (d.kueche.platte_art === 'granit' ? ', Granit ' : ', Keramik ') + d.kueche.platte_dicke_mm + ' mm');
    fact('Anzahl Cubes', String(d.cubes.length));
    gy -= 10; text('ANSCHRIFT', gx, gy, { bold: true, size: 11, cs: 3 }); gy -= 22;
    [d.kontakt.name, d.kontakt.firma, d.kontakt.ort, d.kontakt.email, d.kontakt.projekt && ('Projekt: ' + d.kontakt.projekt)].filter(Boolean).forEach(l => { text(l, gx, gy, { size: 11 }); gy -= 16; });
    foot();

    /* 3 Auswahl */
    const colX = 40 + 300 + 30, colW = W - colX - 40;
    const startAuswahl = () => { newPage(); band('Individuell & modular', 'Ihre Auswahl'); h1('DIE AUSWAHL', 40, H - 125); foot(); };
    startAuswahl(); if (iso) { rect(40, 150, 300, 260, [0.918, 0.918, 0.925]); fitImg(iso, 40, 150, 300, 260); }
    let y = H - 118, x0 = colX, cw = colW;
    d.cubes.forEach((c, i) => {
      const rows = (rowsPerCube && rowsPerCube[i]) || [];
      const need = 34 + Math.ceil(rows.length / 2) * 15 + 14;
      if (y - need < 48) { startAuswahl(); y = H - 150; x0 = 40; cw = W - 80; }
      rect(x0, y, cw, 3, YEL);
      text(c.pos + ' \u00b7 ' + String(c.name).toUpperCase(), x0, y - 18, { bold: true, size: 12 });
      text(c.sonder ? 'auf Anfrage' : eur(c.summe_eur), x0 + cw, y - 18, { bold: true, size: 12, align: 'right' });
      let ry = y - 36; const half = cw / 2;
      rows.forEach((r, j) => { const cx = x0 + (j % 2) * half; text(r[0] + ':', cx, ry, { size: 9.5, color: MID }); wrap(r[1], half - 84, 9.5).slice(0, 1).forEach(l => text(l, cx + 78, ry, { size: 9.5 })); if (j % 2) ry -= 15; });
      if (rows.length % 2) ry -= 15;
      y = ry - 12;
    });

    /* Angebot */
    newPage(); band('Individuell & modular', 'Ihr Angebot'); h1('IHR ANGEBOT', 40, H - 125);
    let ty = H - 165; const tx = 40, tw = W - 80;
    rect(tx, ty - 6, tw, 24, GREY); text('Pos.', tx + 10, ty, { bold: true, size: 11 }); text('Cube', tx + 70, ty, { bold: true, size: 11 }); text('Preis brutto', tx + tw - 10, ty, { bold: true, size: 11, align: 'right' }); ty -= 28;
    d.cubes.forEach(c => {
      if (ty < 140) { foot(); newPage(); band('Individuell & modular', 'Ihr Angebot'); ty = H - 125; }
      text(String(c.pos), tx + 10, ty, { size: 11 }); text(c.name, tx + 70, ty, { size: 11 }); text(c.sonder ? 'auf Anfrage' : eur(c.summe_eur), tx + tw - 10, ty, { size: 11, align: 'right' });
      rect(tx, ty - 8, tw, 0.6, GREY); ty -= 24;
    });
    ty -= 6; text('Gesamtsumme brutto', tx + 70, ty, { bold: true, size: 14 }); text(eur(d.angebotssumme_eur), tx + tw - 10, ty, { bold: true, size: 14, align: 'right' });
    rect(tx, ty - 10, tw, 3, YEL); ty -= 34;
    const notes = []; if (d.positionen_auf_anfrage) notes.push('In der Summe nicht enthalten: Positionen \u201eauf Anfrage\u201c.');
    if (d.enthaelt_sondercubes) notes.push('Sondercubes: Preis und Lieferzeit werden vor der Auftragsbest\u00e4tigung neu gepr\u00fcft.');
    notes.push('Alle Preise in Euro inklusive gesetzlicher Mehrwertsteuer. Farb- und Steindarstellungen am Bildschirm und in AR sind N\u00e4herungen, verbindlich sind Farb- und Steinmuster. Ihr verbindliches Angebot erhalten Sie nach R\u00fccksprache mit uns.');
    notes.forEach(n => wrap(n, tw, 10).forEach(l => { text(l, tx, ty, { size: 10, color: MID }); ty -= 14; }));
    ty -= 18; text('NOTIZEN', tx, ty, { bold: true, size: 12, cs: 3 }); rect(tx, ty - 70, tw, 0.6, GREY);
    foot();
    return await doc.save();
  };
  window.pdfToB64 = u8 => { let s = ''; const ch = 0x8000; for (let i = 0; i < u8.length; i += ch) s += String.fromCharCode.apply(null, u8.subarray(i, i + ch)); return btoa(s); };
})();
