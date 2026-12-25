/* Kitchencube Konfigurator: Bauteile direkt im Bild antippen (Testversion, nur mit ?bauteile=1) */
(function () {
  if (!/[?&]bauteile=1/.test(location.search)) return;
  const $ = s => document.querySelector(s), K = () => window.__kc;
  document.body.classList.add('bt');
  const css = document.createElement('style');
  css.textContent = `
  body.bt .item .opts{display:none!important}body.bt .item .ih:after{content:none}
  #btHint{position:absolute;left:50%;top:10px;transform:translateX(-50%);background:rgba(40,40,40,.82);color:#fff;font-size:13px;padding:6px 14px;border-radius:16px;pointer-events:none;z-index:4;white-space:nowrap}
  #btBox{position:absolute;border:3px solid #FECC00;border-radius:6px;box-shadow:0 0 0 2px rgba(0,0,0,.25);pointer-events:none;z-index:4;display:none}
  #btCard{position:fixed;z-index:99999;left:0;right:0;bottom:0;background:#fff;border-top:3px solid #FECC00;box-shadow:0 -6px 24px rgba(0,0,0,.18);max-height:40vh;overflow:auto;padding:10px 12px 14px;display:none;font-size:14px}
  #btCard .bt-h{display:flex;align-items:center;gap:8px;margin-bottom:8px}#btCard .bt-h b{flex:1;font-size:14.5px}
  #btCard .bt-x{border:0;background:#eee;border-radius:14px;width:28px;height:28px;font-size:15px;cursor:pointer}
  #btCard .bt-chips{display:flex;gap:6px;overflow-x:auto;padding-bottom:6px;margin-bottom:6px}
  #btCard .bt-chips button{flex:none;border:1px solid #ccc;background:#f5f5f5;border-radius:16px;padding:6px 12px;font-size:13px;cursor:pointer}
  #btCard .bt-chips button.on{background:#FECC00;border-color:#d4a900;font-weight:700}
  #btCard .bt-opts{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:8px}
  #btCard .bt-opt{border:2px solid #ddd;background:#fff;border-radius:10px;padding:8px;text-align:left;cursor:pointer;font-size:13px;line-height:1.25}
  #btCard .bt-opt.on{border-color:#FECC00;background:#fffbe6;font-weight:700}
  #btCard .bt-opt img{width:100%;height:64px;object-fit:cover;border-radius:6px;display:block;margin-bottom:5px}
  #btCard .bt-more{margin-top:8px}#btCard .bt-more summary{cursor:pointer;color:#555;font-size:13px;padding:4px 0}
  #btCard .bt-note{font-size:12.5px;color:#666;margin:8px 0 0}
  @media(max-width:900px){#btCard{max-height:46vh}}
  #btCard .bt-lnk{border:0;background:none;color:#0a5fb4;text-decoration:underline;font-size:12.5px;cursor:pointer;padding:0;margin-left:6px}`;
  document.head.appendChild(css);
  const stage = $('#stage'), cv = $('#gl');
  const hint = document.createElement('div'); hint.id = 'btHint'; hint.textContent = 'Bauteil antippen: Seitenwand, Rückwand, Platte …'; stage.appendChild(hint);
  const box = document.createElement('div'); box.id = 'btBox'; stage.appendChild(box);
  const card = document.createElement('div'); card.id = 'btCard'; stage.appendChild(card);

  /* Bauteile: Name, Auswahlfeld, Info-Schlüssel, seltene Optionen, Bild */
  const PARTS = [
    { id: 'seite', t: 'Seitenwand', sel: 'select[data-k="seite"]', info: 'seite', img: { '*': 'opt_seite' }, note: 'Schließt den Cube seitlich ab. Bei einer Reihe meist nur außen.' },
    { id: 'rueck', t: 'Rückwand', sel: 'select[data-k="rueck"]', info: 'rueck', img: { basic: 'opt_rueck_basic', logo: 'opt_rueck_logo' }, rare: ['spritz'], note: 'Wichtig bei freistehender Küche.' },
    { id: 'platte', t: 'Arbeitsplatte', sel: 'select[data-k="platte"]', info: 'platte', note: 'Material und Farbe der Platte wählen Sie oben bei „Küche“ (Granit oder Keramik).' },
    { id: 'zwischen', t: 'Zwischenboden', sel: 'select[data-k="zwischen"]', info: 'zwischen', rare: ['ipe', 'akazie', 'kirsche', 'sonder'], note: 'Nur bei Cubes, die ihn zulassen.' },
    { id: 'elektrik', t: 'Strom', sel: 'select[data-k="elektrik"]', info: 'elektrik', note: 'Ein Grundanschluss, dann Strom von Cube zu Cube.' },
    { id: 'aufst', t: 'Aufstellung', sel: 'select[data-k="aufst"]', info: 'aufst', img: { fuesse: 'opt_fuesse' }, rare: ['light', 'heavy', 'max'], note: 'Standard sind Verstellfüße. Rollen nur, wenn die Küche bewegt werden soll.' },
    { id: 'ger', t: 'Gerät', sel: 'select[data-g]', multi: true },
    { id: 'mehr', t: 'Mehr', sels: ['select[data-k="bodenp"]', 'select[data-k="deckb"]'] }
  ];
  const GROUP = g => /^seite_/.test(g) ? 'seite' : /^(rueck|logo)$/.test(g) ? 'rueck' : g === 'platte' ? 'platte' : /^zb_/.test(g) ? 'zwischen' : /__/.test(g) || /^f_|^gummi|^edelstahl/.test(g) ? 'ger' : null;
  let cur = { i: -1, part: null, g: null };

  const itemDom = i => document.querySelectorAll('#items .item')[i];
  const apply = (i, selEl, v) => { selEl.value = v; selEl.dispatchEvent(new Event('change')); };

  /* ---------- Strahl gegen Bauteil-Quader ---------- */
  const bb = g => { if (g._bb && g._bbn === g.pos.length) return g._bb; const p = g.pos; let a = [1e9, 1e9, 1e9], b = [-1e9, -1e9, -1e9]; for (let i = 0; i < p.length; i += 3) for (let k = 0; k < 3; k++) { a[k] = Math.min(a[k], p[i + k]); b[k] = Math.max(b[k], p[i + k]); } g._bbn = p.length; return g._bb = [a, b]; };
  const camBasis = () => { const c = K().cam, eye = [c.tx + c.dist * Math.cos(c.pitch) * Math.sin(c.yaw), c.ty + c.dist * Math.sin(c.pitch), c.tz + c.dist * Math.cos(c.pitch) * Math.cos(c.yaw)];
    let f = [c.tx - eye[0], c.ty - eye[1], c.tz - eye[2]]; const n = Math.hypot(...f); f = f.map(v => v / n);
    let r = [-f[2], 0, f[0]]; const rn = Math.hypot(...r); r = r.map(v => v / rn); const u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]; return { eye, f, r, u }; };
  const TAN = Math.tan(0.31);
  function pick(ex, ey) {
    const k = K(), rc = cv.getBoundingClientRect(), asp = rc.width / rc.height, B = camBasis();
    const nx = ((ex - rc.left) / rc.width) * 2 - 1, ny = 1 - ((ey - rc.top) / rc.height) * 2;
    const d = [0, 1, 2].map(j => B.f[j] + nx * TAN * asp * B.r[j] + ny * TAN * B.u[j]);
    let best = null, korpus = null; const L = k.layout();
    L.pl.forEach((p, i) => { const m = k.MODELS[p.it.model]; if (!m) return; const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0);
      const o = [B.eye[0] - p.xc, B.eye[1], B.eye[2] - p.zc], lo = [o[0] * c - o[2] * s, o[1], o[0] * s + o[2] * c], ld = [d[0] * c - d[2] * s, d[1], d[0] * s + d[2] * c];
      for (const [g, G] of Object.entries(m.G)) { if (!k.visible(p.it, g)) continue; const [a, b] = bb(G); let t0 = 0, t1 = 1e9, ok = true;
        for (let j = 0; j < 3; j++) { if (Math.abs(ld[j]) < 1e-9) { if (lo[j] < a[j] - 4 || lo[j] > b[j] + 4) { ok = false; break; } } else { let u0 = (a[j] - 4 - lo[j]) / ld[j], u1 = (b[j] + 4 - lo[j]) / ld[j]; if (u0 > u1) [u0, u1] = [u1, u0]; t0 = Math.max(t0, u0); t1 = Math.min(t1, u1); if (t0 > t1) { ok = false; break; } } }
        if (!ok) continue; const h = { i, g, t: t0, p, G }; if (g === 'korpus') { if (!korpus || t0 < korpus.t) korpus = h; } else if (!best || t0 < best.t) best = h; } });
    return best || korpus;
  }

  /* ---------- Rahmen um das gewählte Bauteil ---------- */
  function project(P, B, rc) { const rel = [P[0] - B.eye[0], P[1] - B.eye[1], P[2] - B.eye[2]], z = rel[0] * B.f[0] + rel[1] * B.f[1] + rel[2] * B.f[2]; if (z < 50) return null; const asp = rc.width / rc.height;
    const x = (rel[0] * B.r[0] + rel[1] * B.r[1] + rel[2] * B.r[2]) / (z * TAN * asp), y = (rel[0] * B.u[0] + rel[1] * B.u[1] + rel[2] * B.u[2]) / (z * TAN); return [(x + 1) / 2 * rc.width, (1 - y) / 2 * rc.height]; }
  function boxFor(i, g) { const k = K(), p = k.layout().pl[i]; if (!p) return null; const m = k.MODELS[p.it.model]; const G = g && m.G[g]; const c = Math.cos(p.rot || 0), s = Math.sin(p.rot || 0);
    let a, b; if (G) [a, b] = bb(G); else a = [-p.c.w / 2, 0, -p.c.d / 2], b = [p.c.w / 2, p.c.h, p.c.d / 2]; return { a, b, p, c, s }; }
  function drawBox() { if (cur.i < 0) { box.style.display = 'none'; return; } const bx = boxFor(cur.i, cur.g); if (!bx) { box.style.display = 'none'; return; }
    const rc = cv.getBoundingClientRect(), sr = stage.getBoundingClientRect(), B = camBasis(); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9, any = false;
    for (let q = 0; q < 8; q++) { const x = q & 1 ? bx.b[0] : bx.a[0], y = q & 2 ? bx.b[1] : bx.a[1], z = q & 4 ? bx.b[2] : bx.a[2]; const P = [x * bx.c + z * bx.s + bx.p.xc, y, -x * bx.s + z * bx.c + bx.p.zc]; const s2 = project(P, B, rc); if (!s2) continue; any = true; x0 = Math.min(x0, s2[0]); x1 = Math.max(x1, s2[0]); y0 = Math.min(y0, s2[1]); y1 = Math.max(y1, s2[1]); }
    if (!any) { box.style.display = 'none'; return; } const ox = rc.left - sr.left, oy = rc.top - sr.top; Object.assign(box.style, { display: 'block', left: (ox + x0 - 3) + 'px', top: (oy + y0 - 3) + 'px', width: (x1 - x0 + 6) + 'px', height: (y1 - y0 + 6) + 'px' }); }
  let lastSig = ''; (function loop() { const c = K() && K().cam; if (c && cur.i >= 0) { const sg = [c.tx, c.ty, c.tz, c.dist, c.yaw, c.pitch, K().items.length].join(','); if (sg !== lastSig) { lastSig = sg; drawBox(); } } requestAnimationFrame(loop); })();

  /* ---------- Karte ---------- */
  const partSels = (dom, pt) => pt.sels ? pt.sels.map(s => dom.querySelector(s)).filter(Boolean) : pt.multi ? [...dom.querySelectorAll(pt.sel)] : [dom.querySelector(pt.sel)].filter(Boolean);
  const label = (pt, se) => pt.multi ? (se.parentNode.firstChild.textContent || 'Gerät').trim() : pt.id === 'mehr' ? (se.dataset.k === 'bodenp' ? 'Bodenplatte' : 'Deckblech') : pt.t;
  function show(i, partId, g) {
    const k = K(), it = k.items[i], dom = itemDom(i); if (!it || !dom) return; const c = k.CAT[it.model];
    const avail = PARTS.filter(pt => partSels(dom, pt).length); if (!partId || !avail.some(p => p.id === partId)) partId = avail[0] && avail[0].id; cur = { i, part: partId, g };
    k.items.forEach((x, j) => x.open = false); const pt = PARTS.find(p => p.id === partId); const sels = partSels(dom, pt);
    let h = `<div class="bt-h"><b>Cube ${i + 1}: ${c.name}</b><button class="bt-x" title="Schließen">✕</button></div><div class="bt-chips">${avail.map(p => `<button data-p="${p.id}" class="${p.id === partId ? 'on' : ''}">${p.t}</button>`).join('')}</div>`;
    sels.forEach((se, n) => { const opts = [...se.options], rare = opts.filter(o => (pt.rare || []).includes(o.value)), main = opts.filter(o => !(pt.rare || []).includes(o.value));
      const tile = (o, ri) => { const im = pt.img && (pt.img[o.value] || pt.img['*']); return `<button class="bt-opt${se.value === o.value ? ' on' : ''}" data-s="${n}" data-v="${o.value}">${im ? `<img src="img/${im}.jpg" alt="" loading="lazy">` : ''}${o.textContent.replace(/ · .*$/, '')}</button>`; };
      if (pt.multi || pt.sels) h += `<div class="bt-note" style="margin:6px 0 4px"><b>${label(pt, se)}</b></div>`;
      h += `<div class="bt-opts">${main.map(o => tile(o)).join('')}</div>`;
      if (rare.length) h += `<details class="bt-more"><summary>Weitere Möglichkeiten</summary><div class="bt-opts">${rare.map(o => tile(o)).join('')}</div></details>`; });
    if (pt.note) h += `<p class="bt-note">${pt.note}${pt.info && window.kcInfoOpt ? ` <button class="bt-lnk" data-info="${pt.info}">Mehr dazu</button>` : ''}</p>`;
    card.innerHTML = h; card.style.display = 'block'; place(); hint.style.display = 'none';
    card.querySelector('.bt-x').onclick = close;
    card.querySelectorAll('[data-p]').forEach(b => b.onclick = () => show(i, b.dataset.p, null));
    card.querySelectorAll('.bt-opt').forEach(b => b.onclick = () => { apply(i, sels[+b.dataset.s], b.dataset.v); setTimeout(() => show(i, partId, g), 60); });
    const inf = card.querySelector('[data-info]'); if (inf) inf.onclick = () => window.kcInfoOpt(inf.dataset.info);
    lastSig = ''; drawBox();
  }
  function place() { if (innerWidth > 900) { const r = stage.getBoundingClientRect(); card.style.left = r.left + 'px'; card.style.right = (innerWidth - r.right) + 'px'; } else { card.style.left = '0'; card.style.right = '0'; } }
  function close() { card.style.display = 'none'; hint.style.display = ''; cur = { i: -1 }; box.style.display = 'none'; }

  /* ---------- Antippen ---------- */
  let d0 = null; cv.addEventListener('pointerdown', e => { d0 = { x: e.clientX, y: e.clientY, t: Date.now() }; });
  cv.addEventListener('pointerup', e => { if (!d0) return; const mv = Math.hypot(e.clientX - d0.x, e.clientY - d0.y), dt = Date.now() - d0.t; d0 = null; if (mv > 7 || dt > 600 || !K()) return;
    const h = pick(e.clientX, e.clientY); if (!h) { close(); return; } show(h.i, GROUP(h.g) || null, h.g === 'korpus' ? null : h.g); });
  /* Liste: Klick auf Cube-Zeile öffnet ebenfalls die Karte */
  document.addEventListener('click', e => { const ih = e.target.closest && e.target.closest('#items .ih'); if (!ih || e.target.closest('.ib') || e.target.closest('.ii')) return; const all = [...document.querySelectorAll('#items .item')]; const i = all.indexOf(ih.parentNode); if (i >= 0) setTimeout(() => show(i, cur.part, null), 30); });
  window.addEventListener('resize', () => { lastSig = ''; place(); });
})();
