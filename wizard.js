/* Kitchencube Beratung: geführte Eröffnung, Küchenvorschlag, Produktschulung */
(function () {
  const $ = s => document.querySelector(s);
  const el = (t, a = {}, h = '') => { const e = document.createElement(t); Object.assign(e, a); e.innerHTML = h; return e; };
  const K = () => window.__kc;
  const srgb = c => { const f = v => Math.round(255 * (v <= .0031308 ? 12.92 * v : 1.055 * Math.pow(v, 1 / 2.4) - .055)); return '#' + c.map(v => ('0' + Math.max(0, Math.min(255, f(v))).toString(16)).slice(-2)).join(''); };

  /* ---------- Produktschulung: Inhalte ---------- */
  const KNOW = [
    { id: 'konzept', t: 'Das Cube-Prinzip', sub: 'Ein Rahmen, viele Küchen', img: ['opt_vergleich'], fam: [],
      html: `<p>Alle Kitchencubes bauen auf demselben <b>Basisrahmen aus Aluminium</b> auf: 800 × 800 mm Grundfläche, Arbeitshöhe 860 mm. Aus diesem Rahmen entsteht durch Fronten, Schubkästen und Einbaugeräte eine große Vielfalt an Cubes.</p>
      <ul><li>Viele Bauteile sind in mehreren Cubes identisch. Das macht das System flexibel, und Sie können später jederzeit umbauen oder ergänzen.</li><li>Cubes werden <b>von links nach rechts</b> aneinander gereiht. Eine Ecklösung dreht die Reihe um 90°.</li><li>Alles, was Sie hier planen, lässt sich als Angebot und als AR-Datei für Ihr Zuhause ausgeben.</li></ul>` },
    { id: 'basic', t: 'Basic Cube', sub: 'Offener Cube · Arbeitsfläche & Stauraum', img: ['cube_basic', 'pr_eiche'], fam: ['Basic Cube'],
      html: `<p>Der Basic Cube ist der <b>offene Grundbaustein</b>: Rahmen, Boden und Arbeitsplatte. Er schafft Arbeitsfläche zwischen Spüle und Grill oder dient als offenes Regal.</p>
      <ul><li>Optional mit Rückwand, Seitenwänden und Zwischenboden.</li><li>Maße 800 × 800 × 860 mm.</li></ul>` },
    { id: 'fronts', t: 'Fronts Cube', sub: 'Mit Flügeltür(en)', img: ['cube_c800_1ftr', 'cube_c800_2ft'], fam: ['Fronts'],
      html: `<p>Der Fronts Cube schließt den Rahmen mit Türen. Es gibt zwei Teilungen:</p>
      <ul><li><b>Horizontale Teilung = einflügelig</b>, links oder rechts angeschlagen.</li><li><b>Vertikale Teilung = zwei Flügel</b>, die sich in der Mitte öffnen.</li></ul>
      <p>Dahinter lässt sich optional ein <b>Zwischenboden</b> einbauen.</p><div data-fugen></div>` },
    { id: 'clean', t: 'Clean Cube', sub: 'Der Cube mit Spüle', img: ['cube_c800_1ftr_sp', 'cube_c800_2ft_sp', 'pr_clean'], fam: ['Spülbecken'],
      html: `<p>Der Clean Cube ist ein eigenständiger Cube für die Spüle:</p>
      <ul><li>Ausschnitt in der Arbeitsplatte mit <b>Unterbaubecken</b> und <b>polierter Innenkante</b></li><li>Armatur</li></ul>
      <p>Ein Zwischenboden ist beim Clean Cube nicht vorgesehen, weil dort der <b>Siphon</b> sitzt.</p>` },
    { id: 'schub', t: 'Schubkasten Cubes', sub: '2/2 Touch Open · 3/3 Touch Open', img: ['cube_c800_2sk', 'cube_c800_3sk'], fam: [],
      html: `<p>Schubkästen sind <b>Push Open</b>: leichter Druck auf die Front und die Lade öffnet sich, ohne Griff.</p>
      <ul><li><b>2/2 PO</b>: zwei große Schubkästen.</li><li><b>3/3 PO</b>: drei Schubkästen für ordentliche Aufteilung von Besteck, Zangen und Zubehör.</li></ul>
      <p>Auch die Cubes mit Grill oder Egg gibt es mit Schubkasten.</p>` },
    { id: 'gas', t: 'Gas: Flammkraft & Bofun', sub: 'Grillen und Wok mit Gasanschluss', img: ['cube_c1030fk_1sk', 'cube_c800_1ftl_bfw', 'pr_fl_gas', 'pr_wok'], fam: ['Flammkraft Block D', 'Flammkraft Block Ds', 'Bofun'],
      html: `<p>Für Gasgeräte gibt es besondere Cubes: den <b>Flammkraft Block Ds</b> (aktuelle Generation, eigener Korpus) und <b>Block D</b> sowie den <b>Bofun-Wok</b>.</p>
      <ul><li>Alle Gerätecubes gibt es mit <b>Flügeltüren</b> oder mit <b>Schubkasten</b>.</li><li>Wegen der Gasführung sitzen oben <b>Lüftungsbleche</b>: bei Flügeltüren als Lochung in der Front, bei der Schublade als Lüftungsleiste.</li><li>Der Block C wurde durch den Ds abgelöst und wird nicht mehr gebaut.</li></ul>` },
    { id: 'kohle', t: 'Holzkohle: Big Green Egg', sub: 'Kamado im eigenen Cube', img: ['cube_c800_bge_l_1sk', 'cube_c900_bge_l', 'pr_bge'], fam: ['Big Green Egg', 'Kamado Podest'],
      html: `<p>Der Egg-Cube trägt den <b>Big Green Egg Large</b> auf einer Arbeitsplatte mit Ausschnitt, so steht das Gerät sicher und auf Arbeitshöhe.</p>
      <ul><li>Mit offenem Fach oder Schubkasten darunter.</li><li>Ein <b>Zwischenboden</b> bietet Platz für Zubehör und Holzkohle.</li><li>Die Egg-Cubes eignen sich auch als Podest für Kamado-Geräte.</li></ul>` },
    { id: 'feuer', t: 'Holz & Feuer: Feuerschale', sub: 'Flare Fire Bowl', img: ['cube_c800_2ft_fs'], fam: ['Flare Fire Bowl'],
      html: `<p>Die Feuerschale sitzt im Cube mit zwei Flügeltüren und ist der Treffpunkt für Abende am Feuer. Sie arbeitet mit Holz und gehört damit in die Küche für Gäste, die nach dem Essen sitzen bleiben.</p>` },
    { id: 'geraete2', t: 'Hot Table, Cool Cube, Beer Cube', sub: 'Elektro, Kühlen und Zapfen', img: ['cube_hot_table', 'cube_cool_cube', 'cube_beer_cube', 'pr_plancha', 'pr_kuehl'], fam: ['Hot Table', 'Cool Cube', 'Beer Cube'],
      html: `<ul><li><b>Hot Table:</b> optisch wie der Clean Cube, nur liegt statt der Spüle eine <b>Edelstahlplatte</b> bündig in der Arbeitsplatte. Ein zusätzlicher Halter trägt den Regler, das Kabel läuft durch den Boden oder in der Rahmenkonstruktion (Elektro-Variante).</li><li><b>Cool Cube:</b> ein Basic Cube mit eingebautem <b>Caso-Kühlschrank</b>.</li><li><b>Beer Cube:</b> wie der Fronts Cube, dazu ein Loch in der Arbeitsplatte, aus dem die <b>Zapfsäule</b> wächst. Durchlaufkühler und CO2-Flasche stehen im Cube.</li></ul>` },
    { id: 'elektro', t: 'Elektrik', sub: 'Steckdosen und Anschlüsse', img: [], fam: [],
      html: `<p>Für elektrische Geräte, Licht oder Steckdosen gibt es die Ausführungen <b>V1, V1.1, V2 und V3</b>. Welche für Ihre Küche passt, klären wir gemeinsam, Preis auf Anfrage.</p>` },
    { id: 'ecke', t: 'Ecklösung 45°', sub: 'Die Küche um die Ecke', img: ['opt_ecke', 'pr_ecke'], fam: ['Ecklösung'],
      html: `<p>Die Ecke verbindet zwei Wände. Sie misst 1120 × 1120 mm und ist an Rück- und Seitenwand geschlossen. Die Küche wächst von links nach rechts an der Rückwand, dreht an der Ecke und läuft an der rechten Wand weiter.</p><ul><li>Pro Küche ist eine Ecke möglich.</li><li>Preis auf Anfrage.</li></ul>` },
    { id: 'seite', t: 'Seitenwände', sub: 'Abschluss am Anfang und Ende', img: ['opt_seite'], fam: [],
      html: `<p>Seitenwände schließen die Reihe nach außen: <b>links</b>, <b>rechts</b> oder <b>beidseitig</b>. Zwischen zwei Cubes sind sie nicht nötig. Der Knopf „Außen-Seitenwände automatisch" im Konfigurator setzt sie für die ganze Reihe.</p>` },
    { id: 'rueck', t: 'Rückwände', sub: 'Basic · Logo · Hexagon · Spritzschutz', img: ['opt_rueck_logo', 'opt_rueck_basic', 'pr_rueck'], fam: [],
      html: `<p>Die Rückwand macht aus dem Gerüst einen geschlossenen Cube, sinnvoll bei freistehender Küche.</p>
      <ul><li><b>Basic</b>: glatte Rückwand.</li><li><b>Mit KC-Logo</b>: Rückwand mit Kitchencube-Logo.</li><li><b>Hexagon</b>: Wabenmuster.</li><li><b>Spritzschutz</b>: für Cubes mit Spüle oder Gerät.</li></ul><p><small>Die Muster Hexagon und Spritzschutz zeigt die 3D-Ansicht noch nicht, sie sind im Angebot enthalten.</small></p>` },
    { id: 'zwb', t: 'Zwischenboden', sub: 'Zusätzliche Ebene im Cube', img: [], fam: [],
      html: `<p>Ein Zwischenboden teilt den Innenraum und schafft zusätzlichen Stauraum.</p>
      <ul><li>Möglich bei <b>Basic, Fronts und Egg-Cubes</b>. Beim Clean Cube entfällt er wegen des Siphons.</li><li>Material: <b>wie der Korpus</b> (Alu), <b>wie die Arbeitsplatte</b> (Granit) oder <b>Holz</b> (Eiche, andere Hölzer als Sonder).</li></ul>` },
    { id: 'aufst', t: 'Aufstellung', sub: 'Füße oder Rollen', img: ['opt_fuesse'], fam: [],
      html: `<p>Standardmäßig steht jeder Cube auf <b>höhenverstellbaren Füßen</b> für Ausgleich auf unebenen Böden. Wenn die Küche beweglich sein soll, gibt es <b>Rollen</b> in den Stufen <b>Light, Heavy und Max</b>.</p>` },
    { id: 'platte', t: 'Arbeitsplatte', sub: 'Granit · Keramik', img: [], stones: true, fam: [],
      html: `<p>Die Arbeitsplatte liegt auf dem Rahmen auf und bestimmt den Charakter der Küche.</p>
      <ul><li><b>Granit</b> in 20 oder 30 mm, gebürstet (matt, unempfindlich) oder poliert (glänzend, tiefe Farbe).</li><li><b>Keramik</b> in 20 mm, sehr hart und kratzfest.</li><li>Der Preis richtet sich nach der Fläche der Platte.</li></ul><p><small>Natursteine sind Unikate: Farbe und Maserung weichen vom Muster ab.</small></p>` },
    { id: 'farbe', t: 'Farben', sub: 'Korpus, Seitenwand, Rückwand', img: [], colors: true, fam: [],
      html: `<p>Die Aluminiumteile sind <b>pulverbeschichtet</b>, sehr widerstandsfähig und wetterfest. Die Farbe wählen Sie einmal für Korpus, Seitenwand und Rückwand.</p>
      <ul><li>Die Farben sind in drei Preiskategorien eingeteilt.</li><li>Andere Töne sind auf Anfrage möglich.</li></ul><p><small>Bildschirmfarben weichen von der Beschichtung ab, verbindlich ist das Farbmuster.</small></p><p><a href="docs/KC-Farbe-Beschichtung.pdf" target="_blank" rel="noopener">Merkblatt Farbe und Beschichtung (PDF)</a></p>` },
    { id: 'sonder', t: 'Sonderbreiten', sub: 'z. B. 60 cm', img: [], fam: [],
      html: `<p>Nicht jeder Platz ist ein Vielfaches von 80 cm. Fronts und 2/2-Schubkästen können wir auch in <b>60 cm Breite</b> bauen. Diese Sonderbreiten fertigen wir auf Anfrage.</p><p>Der Konfigurator zeigt nur Standardbreiten, Sonderbreiten fragen Sie bitte an.</p>` }
  ];

  /* ---------- Antworten ---------- */
  const A = window.WIZ_ANSWERS = { laenge: 4000, laenge2: 2400, form: 'gerade', gaeste: '4-6', dev: { gasgrill: 0, wok: 0, elektrogrill: 0, kohle: 0, holz: 0, spuele: 1, kuehl: 0, zapf: 0 }, stauraum: 'mix', var: { gasgrill: 'c1030fk_1sk', kohle: 'c800_bge_l_1sk' }, egg: 'L', ecke: '', fly: 0, strom: 0, farbe: 'db703', stein: 'nero_assoluto', name: '', mail: '', wunsch: '' };
  let step = 0, host, body, foot, topDots, built = null;

  /* ---------- Küchenvorschlag ---------- */
  const DEV = {
    spuele: { id: 'c800_1ftr_sp', t: 'Spüle', ic: '🚰', s: 'Clean Cube mit Becken und Armatur', why: 'Spüle (Clean Cube) zum Vorbereiten und Reinigen', ord: 1 },
    gasgrill: { id: 'c1030fk_1sk', t: 'Gasgrill', ic: '🔥', s: 'Flammkraft: schnell heiß, genau regelbar', why: 'Gasgrill Flammkraft', ord: 2 },
    wok: { id: 'c800_1ftl_bfw', t: 'Wok', ic: '🥘', s: 'Bofun-Wok, ebenfalls ein Gasgerät', why: 'Bofun-Wok (Gas)', ord: 3 },
    elektrogrill: { id: 'hot_table', t: 'Elektrogrill', ic: '🔌', s: 'Hot Table: Edelstahlplatte, elektrisch beheizt', why: 'Hot Table (Elektro-Heißtisch)', ord: 4 },
    kuehl: { id: 'cool_cube', t: 'Kühlschrank', ic: '🧊', s: 'Cool Cube mit Caso-Kühlschrank', why: 'Cool Cube mit Kühlschrank', ord: 5 },
    zapf: { id: 'beer_cube', t: 'Zapfanlage', ic: '🍺', s: 'Beer Cube mit Zapfsäule', why: 'Beer Cube mit Zapfanlage', ord: 6 },
    holz: { id: 'c800_2ft_fs', t: 'Feuerschale', ic: '🪵', s: 'Holz und Feuer für Abende draußen', why: 'Feuerschale für Abende am Feuer', ord: 7 },
    kohle: { id: 'c800_bge_l_1sk', t: 'Holzkohlegrill', ic: '🥩', s: 'Big Green Egg, Large oder XL wählbar', why: 'Big Green Egg Large für Holzkohle', ord: 8 }
  };
  const devId = k => (A.var && A.var[k]) || DEV[k].id;
  const ban = (img, t) => `<div class="wz-ban" style="background-image:url(img/${img}.jpg)"><span>${t}</span></div>`;
  const nDev = () => Object.values(A.dev).reduce((a, b) => a + b, 0);
  function devWidth() { const C = K().CAT; let t = 0; for (const k in A.dev) t += A.dev[k] * C[devId(k)].w; return t; }
  function suggest() {
    const CAT = K().CAT, w = id => CAT[id].w;
    const store = { schub: ['c800_2sk', 'c800_3sk', 'c800_2sk'], tuer: ['c800_2ft', 'c800_1ftr', 'c800_2ft'], basic: ['basic'], mix: ['basic', 'c800_2sk', 'c800_2ft', 'c800_2sk'] }[A.stauraum];
    let si = 0; const nextStore = () => store[si++ % store.length];
    const cnt = { ...A.dev }, eckeDev = (A.form === 'L' && A.ecke && cnt[A.ecke] > 0) ? A.ecke : null; if (eckeDev) cnt[eckeDev]--;
    const devs = []; Object.keys(DEV).sort((a, b) => DEV[a].ord - DEV[b].ord).forEach(k => { for (let i = 0; i < cnt[k]; i++) devs.push({ id: devId(k), must: 1, why: DEV[k].why, note: DEV[k].note, label: DEV[k].label }); });
    const wish = [];
    if (!devs.length) wish.push({ id: nextStore(), why: 'Arbeitsfläche und Stauraum' });
    devs.forEach(d => { wish.push({ id: nextStore(), why: 'Arbeits- und Ablagefläche zwischen den Geräten' }); wish.push(d); });
    if (devs.length) wish.push({ id: nextStore(), why: 'Arbeits- und Ablagefläche' });
    const L2 = A.form === 'L', corner = 1120;
    const budget = [A.laenge - (L2 ? corner : 0), L2 ? A.laenge2 - corner : 0];
    const seq = [[], []]; let leg = 0; const used = [0, 0]; const skipped = [];
    const place = c => { if (used[leg] + w(c.id) <= budget[leg]) { seq[leg].push(c); used[leg] += w(c.id); return true; } if (L2 && leg === 0 && budget[1] >= w(c.id)) { leg = 1; return place(c); } return false; };
    wish.forEach(c => {
      if (place(c)) return; if (!c.must) return;
      for (let t = 0; t < 4; t++) { let L_ = -1, j = -1; for (const lg of [1, 0]) { for (let q = seq[lg].length - 1; q >= 0; q--) if (!seq[lg][q].must) { L_ = lg; j = q; break; } if (j >= 0) break; } if (j < 0) break; const rm = seq[L_].splice(j, 1)[0]; used[L_] -= w(rm.id); leg = 0; if (place(c)) return; }
      skipped.push(c.label || CAT[c.id].name); });
    let guard = 0; while (guard++ < 12) { leg = seq[1].length ? 1 : 0; const c = { id: nextStore(), why: 'Zusätzliche Arbeits- und Stauraum-Fläche' }; if (!place(c)) { const b = { id: 'basic', why: 'Zusätzliche Arbeitsfläche' }; if (!place(b)) break; } }
    const list = [...seq[0], ...(L2 && seq[1].length ? [{ id: 'ecke45', why: eckeDev ? 'Ecke mit ' + DEV[eckeDev].t + ', verbindet beide Wände' : 'Ecke verbindet beide Wände', eckeDev }] : []), ...seq[1]];
    return { list, skipped, used, budget };
  }
  async function build() {
    const k = K(), sg = suggest(); built = sg;
    k.items.length = 0;
    for (const c of sg.list) { await k.addItem(c.id); if (c.note && k.items.length) k.items[k.items.length - 1].text = c.note; }
    const sf = $('#selFarbe'), ss = $('#selStein');
    sg.list.forEach((c, i) => { const x = k.items[i]; if (!x) return; x._why = c.why; x.ger = x.ger || {};
      if (/bge/.test(c.id)) { x.ger.egg = A.egg; x.ger.nest = A.egg; } if (/^c900_|^c800t_/.test(c.id)) x.ger.fly = A.fly ? 'fly' : 'ohne'; if (c.id === 'c1030fk_1sk') x.ger.fk = 'D'; if (c.id === 'c880fk_1sk') x.ger.fk = 'Ds';
      if (/_sp$/.test(c.id)) x.ger.arm = 'k700'; if (/bfw$/.test(c.id)) x.ger.wok = 'sq'; if (c.id === 'cool_cube') x.ger.kuehl = 'caso'; if (c.id === 'hot_table') x.ger.tp = 'rund'; if (c.id === 'beer_cube') { x.ger.zh = 'zh'; x.ger.dk = 'dk'; }
      if (c.eckeDev) { const e = c.eckeDev; if (e === 'kohle') { x.ger.egg = A.egg; x.ger.nest = A.egg; } if (e === 'wok') x.ger.wok = 'sq'; if (e === 'spuele') x.ger.arm = 'k700'; if (e === 'elektrogrill') x.ger.tp = 'rund'; if (e === 'zapf') { x.ger.zh = 'zh'; x.ger.dk = 'dk'; } }
    });
    if (A.strom) { const need = ['hot_table', 'cool_cube', 'beer_cube'], idx = k.items.map((x, i) => need.includes(x.model) ? i : -1).filter(i => i >= 0);
      if (!idx.length) idx.push(0);
      for (let i = idx[0]; i <= idx[idx.length - 1]; i++) k.items[i].elektrik = idx.includes(i) ? 's2' : 'strom'; }
    sf.value = A.farbe; sf.dispatchEvent(new Event('change')); ss.value = A.stein; ss.dispatchEvent(new Event('change'));
    if (A.dev.elektrogrill + A.dev.kuehl + A.dev.zapf && k.items[0]) { }
    k.items.forEach(x => { if (K().CAT[x.model].ecke) x.rueck = 'basic'; });
    k.refresh(); k.fitCam('iso');
  }

  /* ---------- Hilfsbausteine ---------- */
  const card = (key, ic, t, s, on) => `<button class="wz-card${on ? ' sel' : ''}" data-k="${key}"><span class="tick">✓</span><span class="ic">${ic}</span><b>${t}</b><small>${s}</small></button>`;
  const meters = v => (v / 1000).toFixed(1).replace('.', ',') + ' m';
  const fabs = () => K().DB.optionen.farben.filter(f => f.id !== 'individuell');

  const vbtn = (key, v, t, cur) => `<button data-var="${key}" data-v="${v}" class="${cur === v ? 'sel' : ''}">${t}</button>`;
  const vtile = (key, v, img, t, sub, cur, badge) => `<button class="wz-vt${cur === v ? ' sel' : ''}" data-var="${key}" data-v="${v}"><span class="tick">✓</span><span class="im"><img src="img/${img}.jpg" alt="">${badge ? '<em>' + badge + '</em>' : ''}</span><b>${t}</b><small>${sub}</small></button>`;
  const ECKE_OK = ['kohle', 'wok', 'spuele', 'elektrogrill', 'zapf'];
  const ECKE_T = { '': ['cube_ecke45', 'Stauraum', 'Ecke mit Tür und Seitenblechen'], kohle: ['cube_ecke_egg', 'Big Green Egg', 'Large oder XL sitzt in der Ecke'], wok: ['cube_ecke_wok', 'Wok', 'Bofun-Wok in der Ecke'], spuele: ['cube_ecke_arm', 'Spüle', 'Becken mit Armatur in der Ecke'], elektrogrill: ['cube_ecke_tp', 'Hot Table', 'Elektrische Heißplatte in der Ecke'], zapf: ['cube_ecke_zh', 'Zapfanlage', 'Zapfsäule in der Ecke'] };
  const ECKE_G = { egg: 'Big Green Egg', wok: 'Wok', arm: 'Spüle', tp: 'Hot Table', zh: 'Zapfanlage' };
  const eckeSel = () => { if (A.form !== 'L') return ''; const ok = ECKE_OK; if (A.ecke && !(A.dev[A.ecke] > 0)) A.ecke = '';
    const t = k => { const d = ECKE_T[k]; return `<button class="wz-vt${A.ecke === k ? ' sel' : ''}" data-ecke="${k}"><span class="tick">✓</span><span class="im"><img src="img/${d[0]}.jpg" alt=""></span><b>${d[1]}</b><small>${d[2]}</small></button>`; };
    return `<h2>Was soll in die Ecke?</h2><p style="color:#666;margin:0 0 8px">Die Ecke verbindet beide Schenkel und bietet Platz. Stellen Sie dort eines der Geräte hinein, dann braucht es keinen eigenen Cube. Es steht schräg zur Front und Sie sehen es in der Ecke. Ein hier gewähltes Gerät wird Ihrer Auswahl hinzugefügt. Sonst bleibt die Ecke Stauraum.</p><div class="wz-vts">${t('')}${ok.map(t).join('')}</div>`; };
  const variants = () => {
    let h = '';
    if (A.dev.gasgrill) h += `<h2>Gasgrill: Flammkraft</h2><div class="wz-vts">${vtile('gasgrill', 'c1030fk_1sk', 'cube_c1030fk_1sk', 'Block D', '103 cm breit, volle Größe', A.var.gasgrill)}${vtile('gasgrill', 'c880fk_1sk', 'cube_c880fk_1sk', 'Block Ds', '88 cm, kompakt', A.var.gasgrill)}</div>`;
    if (A.dev.kohle) h += `<h2>Holzkohle: Big Green Egg</h2><div class="wz-var"><span>Größe</span>${vbtn('egg', 'L', 'Large', A.egg)}${vbtn('egg', 'XL', 'XL', A.egg)}</div><div class="wz-vts">${vtile('kohle', 'c800_bge_l_1sk', 'cube_c800_bge_l_1sk', 'Basic mit Schubkasten', 'Egg im Cube, Schublade darunter', A.var.kohle)}${vtile('kohle', 'c800_bge_l', 'cube_c800_bge_l', 'Egg-Cube offen', 'Offenes Fach unter dem Egg', A.var.kohle)}${vtile('kohle', 'c900_bge_l', 'cube_c900_bge_l', 'Kamado-Podest 90 cm', 'Podest mit Schublade, schließt die Küche ab', A.fly ? '' : A.var.kohle)}${vtile('kohle', 'c800t_bge_l', 'cube_c800t_bge_l', 'Kamado-Podest 80 cm', 'Podest mit Schublade im Rastermaß', A.fly ? '' : A.var.kohle)}${vtile('kohle', 'fly', 'cube_' + (/c800t/.test(A.var.kohle) ? 'c800t_bge_l' : 'c900_bge_l'), 'Flying Kamado', 'Drehbar um 360°. Aufpreis zum Podest: 1.690 € brutto', A.fly ? 'fly' : '', '360°')}</div>${A.fly ? `<div class="wz-var"><span>Podest-Breite</span>${vbtn('kohle', 'c900_bge_l', '900 mm (für XL)', /c800t/.test(A.var.kohle) ? '' : 'c900_bge_l')}${vbtn('kohle', 'c800t_bge_l', '800 mm (auch XL möglich)', /c800t/.test(A.var.kohle) ? 'c800t_bge_l' : '')}</div>` : ''}`;
    return h;
  };
  /* ---------- Front-Symbole (visuell statt Benennung) ---------- */
  const frontSvg = (id, h) => `<img class="fsv" src="img/front_${id}.jpg" alt="" loading="lazy"${h ? ' style="max-width:' + h * 1.6 + 'px"' : ''}>`;
  window.kcFront = frontSvg;
  const fugenSvg = () => `<div class="fugen">${[['c800_1ftr', 'Einflügelig, horizontal geteilt'], ['c800_2sk', '2er-Schubkästen'], ['basic', 'Basic mit Zwischenboden']].map(a => `<figure>${frontSvg(a[0])}<figcaption>${a[1]}</figcaption></figure>`).join('')}</div><p class="fugenote">Die Fuge liegt in allen drei Varianten auf gleicher Höhe. Das horizontal geteilte Türblatt übernimmt das Fugenbild der Schubkästen und des Zwischenbodens, so bleibt die Front einer Küche ruhig, auch wenn Sie die Cubes mischen.</p>`;
  /* ---------- Detailinfos (ⓘ im Konfigurator) ---------- */
  const DOCS = {
    fk: [{ t: 'Flammkraft Einbauhinweise Block D (PDF)', u: 'https://flammkraft.com/media/df/f3/58/1725288130/InstallationInstructions_BlockDGen5_DE_EN_2024-07.pdf' }, { t: 'Flammkraft Broschüre (PDF)', u: 'https://flammkraft.com/media/58/4b/eb/1778579051/FLAMMKRAFT_Broschuere_DE_EN_110526_A5_Web_Einzelseiten.pdf' }],
    rueck: [{ t: 'Merkblatt Rückwand (PDF)', u: 'docs/KC-Rueckwand.pdf' }],
    zwischen: [{ t: 'Merkblatt Zwischenboden (PDF)', u: 'docs/KC-Zwischenboden.pdf' }],
    platte: [{ t: 'Merkblatt Arbeitsplatte (PDF)', u: 'docs/KC-Arbeitsplatte.pdf' }],
    farbe: [{ t: 'Merkblatt Farbe und Beschichtung (PDF)', u: 'docs/KC-Farbe-Beschichtung.pdf' }],
    elektrik: [] /* eigene Elektrik-PDF hier eintragen: { t: 'Elektrik bei Kitchencube (PDF)', u: 'docs/elektrik.pdf' } */
  };
  const elSvg = () => {
    const cube = (x, lbl, st) => `<g><rect x="${x}" y="40" width="70" height="52" fill="#4b4b4b"/><rect x="${x - 3}" y="33" width="76" height="8" fill="#9a9da0"/>${st === 'sock' ? '<rect x="' + (x + 12) + '" y="52" width="14" height="14" rx="2" fill="#fff"/><rect x="' + (x + 44) + '" y="52" width="14" height="14" rx="2" fill="#fff"/><circle cx="' + (x + 19) + '" cy="59" r="2" fill="#444"/><circle cx="' + (x + 51) + '" cy="59" r="2" fill="#444"/>' : ''}${st === 'thru' ? '<line x1="' + (x + 5) + '" y1="76" x2="' + (x + 65) + '" y2="76" stroke="#FECC00" stroke-width="3"/>' : ''}<text x="${x + 35}" y="108" font-size="10" text-anchor="middle" fill="#555">${lbl}</text></g>`;
    return `<svg viewBox="0 0 470 120" style="width:100%;max-width:560px" xmlns="http://www.w3.org/2000/svg"><g stroke="#FECC00" stroke-width="3" fill="none"><path d="M40 76 H85"/><path d="M158 76 H175"/><path d="M248 76 H265"/><path d="M338 76 H355"/></g><rect x="6" y="62" width="34" height="28" rx="4" fill="#fff" stroke="#999"/><text x="23" y="106" font-size="10" text-anchor="middle" fill="#555">Hausnetz</text>${cube(85, 'Grundanschluss', 'thru')}${cube(175, 'Strom durch', 'thru')}${cube(265, 'Steckdosen', 'sock')}${cube(355, 'ohne Strom', '')}</svg>`;
  };
  const INFO = {
    elektrik: { t: 'Strom und Steckdosen', html: () => `${elSvg()}<p>Ihre Küche bekommt <b>einen Grundanschluss</b>. Von dort wird der Strom von Cube zu Cube über Steckverbinder weitergeleitet.</p><ul><li><b>Strom wird durchgeleitet</b>: der Cube führt den Strom weiter, ohne eigene Steckdose.</li><li><b>Strom + Steckdose(n)</b>: der Cube bietet 1 oder 2 Steckdosen, zum Beispiel für Hot Table, Durchlaufkühler oder Licht.</li><li><b>Ohne Strom</b>: der Cube bleibt unversorgt. Eine Küche mit 5 Cubes kann auch nur 3 davon versorgen.</li></ul><p><small>Der Anschluss an das Hausnetz erfolgt bitte durch eine Elektrofachkraft.</small></p>`, docs: 'elektrik' },
    seite: { t: 'Seitenwand', html: () => '<p>Die Seitenwand schließt den Cube seitlich ab, damit kein offenes Blech sichtbar ist. Bei einer Reihe sitzen Seitenwände an den beiden Enden der Küche, zwischen den Cubes sind sie nicht nötig.</p><p>Beschichtet wird in der Farbe Ihres Rahmens.</p>' },
    rueck: { t: 'Rückwand', html: () => '<p>Die Rückwand schließt den Cube nach hinten, wichtig bei freistehenden Küchen.</p><ul><li><b>Basic</b>: glatte Rückwand.</li><li><b>Logo</b>: mit dezentem Kitchencube-Logo.</li><li><b>Hexagon</b>: Wabenmuster.</li></ul>' },
    zwischen: { t: 'Zwischenboden', html: () => '<p>Der Zwischenboden teilt den Cube in zwei Fächer. Er gibt es als Alu wie der Korpus, in Eiche oder wie die Arbeitsplatte (Granit).</p><p>Bei horizontal geteilten Fronten sitzt seine Fuge auf der Höhe der Front-Fuge.</p>' },
    aufst: { t: 'Aufstellung', html: () => '<p>Verstellbare Füße gleichen Unebenheiten aus. Mit Rollen lassen sich Cubes bewegen und umstellen.</p>' },
    bodenp: { t: 'Bodenplatte', html: () => '<p>Die Bodenplatte schließt den Cube nach unten ab.</p>' },
    deckb: { t: 'Deckblech', html: () => '<p>Das Deckblech sitzt seitlich am Rahmen unter der Arbeitsplatte. Es ist jederzeit demontierbar, zum Beispiel für Installationen oder Steckdosen.</p>' },
    platte: { t: 'Arbeitsplatte', html: () => '<p>Granit oder Keramik, jeweils pro Cube gefertigt, damit Sie später umbauen können. Farbe und Oberfläche wählen Sie oben bei „Farbe und Platte“.</p>' }
  };
  ['rueck','zwischen','platte'].forEach(k => { if (INFO[k]) INFO[k].docs = k; });
  const docLinks = key => { const d = (DOCS[key] || []); return d.length ? '<h4>Datenblätter</h4><ul>' + d.map(x => `<li><a href="${x.u}" target="_blank" rel="noopener">${x.t}</a></li>`).join('') + '</ul>' : ''; };
  let imod;
  function showInfo(title, html) {
    imod = imod || el('div', { id: 'wzKnow', hidden: true }, '<div class="box" style="max-width:720px"><button class="x">✕ Schließen</button><h2 class="it" style="margin:0 0 8px"></h2><div class="ib2"></div></div>');
    if (!imod.parentNode) document.body.appendChild(imod);
    imod.querySelector('.it').textContent = title; imod.querySelector('.ib2').innerHTML = html; imod.hidden = false;
    imod.querySelector('.x').onclick = () => imod.hidden = true; imod.onclick = e => { if (e.target === imod) imod.hidden = true; };
  }
  window.kcInfoOpt = key => { const i = INFO[key]; if (i) showInfo(i.t, i.html() + docLinks(i.docs)); };
  window.kcInfoCube = (c, it) => {
    let h = `<div style="text-align:center">${frontSvg(c.id, 130)}</div>`;
    if (c.foto) h += `<img src="img/${c.foto}.jpg" alt="" style="width:100%;border-radius:10px;margin:8px 0">`;
    h += `<p>${c.w} × ${c.d} × ${c.h} mm${c.code ? ' · ' + c.code : ''}</p>`;
    if (c.hinweis) h += `<p>${c.hinweis}</p>`;
    if (c.ecke) h += '<p>Ecke: Cubes davor stehen links an der Rückwand, Cubes danach laufen an der rechten Wand nach vorn. Anschlussdetails stimmen wir mit Ihnen ab.</p>';
    else if (!c.hatPlatte) h += '<p>Die Platte mit Ausschnitt für das Gerät ist im 3D-Modell nicht dargestellt.</p>';
    if (/_fk|fk_/.test(c.id) || /fk/.test(c.id)) h += docLinks('fk');
    showInfo(c.name, h);
  };
  /* ---------- Seiten ---------- */
  const PAGES = [
    { n: 'Willkommen', r() {
      return `<div class="wz-pg"><div class="wz-hero"><img src="img/foto_01.jpg" alt=""><div><h1>Wir bringen Ihren Lieblingsraum in den Garten!</h1><p>Ihre Outdoorküche in wenigen Schritten: mit 3D-Ansicht, Angebot und AR-Datei für Ihre Terrasse.</p></div></div>
      <p class="lead">Wir stellen Ihnen ein paar kurze Fragen und schlagen Ihnen daraus eine passende Küche vor. Sie können jede Auswahl danach frei ändern. Unterwegs erklären wir Ihnen die Cubes und Optionen.</p>
      <div class="wz-cards" style="max-width:760px">${card('go', '🧭', '› Beratung starten', 'Fünf Fragen, dann der Vorschlag')}${card('skip', '⚙️', '› Direkt konfigurieren', 'Ich kenne die Cubes bereits')}${card('know', '📘', '› Produktschulung', 'Cubes, Geräte und Optionen erklärt')}</div></div>`; },
      b(h) { h.querySelectorAll('.wz-card').forEach(b => b.onclick = () => { if (b.dataset.k === 'go') go(1); else if (b.dataset.k === 'skip') finish(true); else openKnow('konzept'); }); }, hideNext: true },
    { n: 'Platz', r() {
      return `<div class="wz-pg">${ban('foto_09', 'Platz für Ihre Lieblingsküche')}<h1>Wie viel Platz haben Sie?</h1><p class="lead">Die Länge bestimmt, wie viele Cubes in die Küche passen. Ein Cube ist 80 cm breit.</p>
      <h2>Form</h2><div class="wz-cards" style="max-width:640px">${card('form:gerade', '▬', 'Gerade', 'Eine Reihe an einer Wand', A.form === 'gerade')}${card('form:L', '⌐', 'L-Form', 'Zwei Wände mit Ecke (45°)', A.form === 'L')}</div>
      <h2>${A.form === 'L' ? 'Länge Wand 1 (hinten)' : 'Verfügbare Länge'}</h2><div class="wz-range"><input type="range" id="len1" min="1600" max="7200" step="100" value="${A.laenge}"><output id="o1">${meters(A.laenge)}</output></div>
      ${A.form === 'L' ? `<h2>Länge Wand 2 (rechts)</h2><div class="wz-range"><input type="range" id="len2" min="1600" max="6000" step="100" value="${A.laenge2}"><output id="o2">${meters(A.laenge2)}</output></div>` : ''}
      <h2>Wie viele Personen kochen und essen meist?</h2><div class="wz-cards" style="max-width:640px">${['2-4:2 bis 4:Paar oder kleine Familie', '4-6:4 bis 6:Familie und Freunde', '8+:8 und mehr:Große Runden'].map(s => { const [v, t, d] = s.split(':'); return card('gaeste:' + v, '👥', t, d, A.gaeste === v); }).join('')}</div></div>`; },
      b(h, rr) { h.querySelectorAll('.wz-card').forEach(b => b.onclick = () => { const [k, v] = b.dataset.k.split(':'); A[k] = v; rr(); });
        const l1 = h.querySelector('#len1'), l2 = h.querySelector('#len2'); l1.oninput = () => { A.laenge = +l1.value; h.querySelector('#o1').textContent = meters(A.laenge); }; if (l2) l2.oninput = () => { A.laenge2 = +l2.value; h.querySelector('#o2').textContent = meters(A.laenge2); }; } },
    { n: 'Geräte', r() {
      const grp = (title, keys) => `<h2>${title}</h2><div class="wz-cards">${keys.map(k => { const d = DEV[k], v = A.dev[k]; return `<div class="wz-card${v ? ' sel' : ''}" data-dev="${k}"><span class="ic">${d.ic}</span><b>${d.t}</b><small>${d.s}</small><div class="wz-step"><button data-d="-">−</button><output>${v}</output><button data-d="+">+</button></div></div>`; }).join('')}</div>`;
      const n = nDev(), need = n + 1, minW = devWidth() + need * 800, have = A.form === 'L' ? A.laenge + A.laenge2 - 1120 : A.laenge;
      const hint = n ? `<div class="wz-note${minW > have ? '' : ' ok'}">${n} ${n === 1 ? 'Gerät' : 'Geräte'}: Faustformel „ein Cube mehr als Geräte“, also mindestens ${need} Cubes dazwischen und daneben für Arbeits- und Ablagefläche. Das ergibt etwa <b>${meters(minW)}</b>. ${minW > have ? 'Ihr Platz von ' + meters(have) + ' ist dafür knapp, wir kürzen dann die Arbeitsfläche.' : 'Ihr Platz von ' + meters(have) + ' reicht dafür.'}</div>` : '<div class="wz-note">Noch kein Gerät gewählt. Wir schlagen dann eine reine Arbeits- und Stauraumzeile vor.</div>';
      return `<div class="wz-pg"><h1>Welche Geräte möchten Sie?</h1><p class="lead">Geräte, Spüle und Kühlung sind die Cubes, die eingebaut werden. Alles dazwischen ist Arbeits-, Abstell- und Stauraum, den wir im nächsten Schritt festlegen.</p>
      ${ban('foto_03', 'Ihre Geräte, passgenau eingebaut')}${grp('Grillen und Feuer', ['gasgrill', 'elektrogrill', 'kohle', 'holz'])}${variants()}${grp('Kochen', ['wok'])}${grp('Spülen und Kühlen', ['spuele', 'kuehl', 'zapf'])}<h2>Strom</h2><div class="wz-cards">${card('strom', '⚡', 'Strom und Steckdosen', 'Ein Grundanschluss, dann Strom von Cube zu Cube. Steckdosen dort, wo Sie sie brauchen. Feinabstimmung im Konfigurator.', A.strom)}</div>${hint}${eckeSel()}
      <p style="font-size:12.5px;color:#777">Der Wok arbeitet mit Gas, wie der Gasgrill. Preise für die Geräte selbst nennen wir im Angebot.</p>
      <h2>Besondere Wünsche</h2><input id="wunsch" placeholder="z. B. Pizzaofen, Barplatz …" value="${(A.wunsch || '').replace(/"/g, '&quot;')}" style="max-width:640px"></div>`; },
      b(h, rr) { h.querySelectorAll('[data-dev]').forEach(c => c.querySelectorAll('[data-d]').forEach(b => b.onclick = e => { e.stopPropagation(); const k = c.dataset.dev; A.dev[k] = Math.max(0, Math.min(3, A.dev[k] + (b.dataset.d === '+' ? 1 : -1))); rr(); })); h.querySelector('#wunsch').oninput = e => A.wunsch = e.target.value;
        h.querySelectorAll('[data-var]').forEach(b => b.onclick = () => { if (b.dataset.var === 'egg') A.egg = b.dataset.v; else if (b.dataset.var === 'fly') A.fly = +b.dataset.v; else if (b.dataset.var === 'kohle' && b.dataset.v === 'fly') { A.fly = 1; if (!/c900|c800t/.test(A.var.kohle)) A.var.kohle = 'c900_bge_l'; } else { A.var[b.dataset.var] = b.dataset.v; if (b.dataset.var === 'kohle' && !b.closest('.wz-var')) A.fly = 0; } rr(); });
        h.querySelectorAll('[data-ecke]').forEach(b => b.onclick = () => { const n = b.dataset.ecke, o = A.ecke; if (o && A.eckeAdd === o && A.dev[o] === 1) A.dev[o] = 0; A.eckeAdd = ''; A.ecke = n; if (n && !(A.dev[n] > 0)) { A.dev[n] = 1; A.eckeAdd = n; } rr(); });
        const sb = h.querySelector('.wz-card[data-k="strom"]'); if (sb) sb.onclick = () => { A.strom = A.strom ? 0 : 1; rr(); }; } },
    { n: 'Stil', r() {
      const F = fabs(), G = K().DB.optionen.granit, KE = K().DB.optionen.keramik;
      const sw = F.map(f => `<button data-f="${f.id}" class="${A.farbe === f.id ? 'sel' : ''}"><i style="background:${f.hex || srgb(f.rgb)}"></i><small><b>${f.name}</b></small></button>`).join('');
      const st = G.filter(g => g.thumb).map(g => `<button data-s="${g.id}" class="${A.stein === g.id ? 'sel' : ''}"><img src="${g.thumb.startsWith('data/') ? g.thumb : 'data/' + g.thumb}" alt=""><small>${g.name}</small></button>`).join('');
      const ke = KE.map(g => `<button data-s="${g.id}" class="${A.stein === g.id ? 'sel' : ''}"><i style="background:${srgb(g.rgb)}"></i><small>${g.name}<br>Keramik</small></button>`).join('');
      return `<div class="wz-pg">${ban('foto_10', 'Farben und Granit nach Ihrem Geschmack')}<h1>Wie soll Ihre Küche aussehen?</h1><p class="lead">Wählen Sie Farbe und Arbeitsplatte. Beides ändern Sie später jederzeit.</p>
      <h2>Farbe des Korpus</h2><div class="wz-sw">${sw}</div><h2>Arbeitsplatte: Granit</h2><div class="wz-stones">${st}</div><h2>Arbeitsplatte: Keramik</h2><div class="wz-stones">${ke}</div></div>`; },
      b(h, rr) { h.querySelectorAll('[data-f]').forEach(b => b.onclick = () => { A.farbe = b.dataset.f; rr(); }); h.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { A.stein = b.dataset.s; rr(); }); } },
    { n: 'Vorschlag', split: true, async r() {
      return `<div class="wz-pg"><h1>Ihr Vorschlag</h1><p class="lead" style="font-size:14px">Das ist unser Vorschlag für ${A.form === 'L' ? `L-Form, ${meters(A.laenge)} × ${meters(A.laenge2)}` : meters(A.laenge)}. Drehen Sie die Küche mit der Maus oder dem Finger.</p><div id="sugg"><p class="lead">Küche wird zusammengestellt …</p></div></div>`; },
      async b(h) {
        await build(); const sg = built; const k = K(), C = k.CAT;
        const FILL = ['Basic', 'Flügeltüren', 'Schubkasten'];
        let pmod; const addable = c => !(!c.ecke && (c.geraete || /_sp$|bfw$|bge|^c900|^c800t|fk|hot_table|cool_cube|beer_cube|_fs$/.test(c.id))) && (!c.ecke || A.form === 'L');
        const pick = i => {
          const cur = C[k.items[i].model], grp = FILL.includes(cur.kat) ? FILL : [cur.kat];
          const alts = Object.values(C).filter(c => !c.hidden && !c.sonder && grp.includes(c.kat));
          pmod = pmod || el('div', { id: 'wzKnow', hidden: true }, '<div class="box"><button class="x">✕ Schließen</button><h2 style="margin:0 0 4px">Variante wählen</h2><p style="color:#666;margin:0 0 12px">Original-Ansicht aus unserer Konstruktion. Tippen Sie die gewünschte Variante an.</p><div class="wz-add"></div></div>');
          if (!pmod.parentNode) document.body.appendChild(pmod);
          pmod.querySelector('h2').textContent = 'Variante wählen'; pmod.querySelector('p').textContent = 'Original-Ansicht aus unserer Konstruktion. Tippen Sie die gewünschte Variante an.'; const g = pmod.querySelector('.wz-add'); g.innerHTML = '';
          const isPod = id => /^c900_|^c800t_/.test(id), curFly = k.items[i].ger && k.items[i].ger.fly === 'fly';
          const altL = []; alts.forEach(c => { altL.push([c, 0]); if (isPod(c.id)) altL.push([c, 1]); });
          altL.forEach(([c, fl]) => { const on = c.id === cur.id && (!isPod(c.id) || !!fl === !!curFly); const b = el('button', { className: 'cube-t' + (on ? ' cur' : '') }, `${frontSvg(c.id)}<small>${fl ? 'Flying Kamado (drehbar), ' + c.w + ' mm Podest' : c.name}</small><span class="mm">${c.w} mm</span>`); b.onclick = async () => {
            const old = k.items[i]; await k.addItem(c.id); const n = k.items.pop(); n._why = old._why; ['seite', 'rueck', 'aufst', 'elektrik', 'bodenp', 'deckb'].forEach(p => { if (old[p] !== undefined) n[p] = old[p]; }); if (/bge/.test(c.id) && old.ger) { n.ger = n.ger || {}; if (old.ger.egg) n.ger.egg = old.ger.egg; if (old.ger.nest) n.ger.nest = old.ger.nest; } if (isPod(c.id)) { n.ger = n.ger || {}; n.ger.fly = fl ? 'fly' : 'ohne'; } if (c.ecke) n.rueck = 'basic'; k.items.splice(i, 1, n); k.refresh(); pmod.hidden = true; draw(); }; g.appendChild(b); });
          pmod.hidden = false; pmod.querySelector('.x').onclick = () => pmod.hidden = true; pmod.onclick = e => { if (e.target === pmod) pmod.hidden = true; };
        };
        const insertAt = i => {
          pmod = pmod || el('div', { id: 'wzKnow', hidden: true }, '<div class="box"><button class="x">✕ Schließen</button><h2 style="margin:0 0 4px">Variante wählen</h2><p style="color:#666;margin:0 0 12px"></p><div class="wz-add"></div></div>');
          if (!pmod.parentNode) document.body.appendChild(pmod);
          pmod.querySelector('h2').textContent = 'Cube einfügen'; pmod.querySelector('p').textContent = 'Der Cube wird an dieser Stelle eingefügt, die Küche wächst.';
          const g = pmod.querySelector('.wz-add'); g.innerHTML = '';
          Object.values(C).filter(c => !c.hidden && !c.sonder && addable(c)).forEach(c => { const b = el('button', { className: 'cube-t' }, `${frontSvg(c.id)}<small>${c.name}</small><span class="mm">${c.w} mm</span>`); b.onclick = async () => {
            await k.addItem(c.id); const n = k.items.pop(); n._why = 'von Ihnen eingefügt';
            if (k.items[i - 1] && k.items[i] && k.items[i - 1].elektrik !== 'ohne' && k.items[i].elektrik !== 'ohne' && n.elektrik === 'ohne') n.elektrik = 'strom';
            k.items.splice(i, 0, n); k.refresh(); k.fitCam('iso'); pmod.hidden = true; draw(); }; g.appendChild(b); });
          pmod.hidden = false; pmod.querySelector('.x').onclick = () => pmod.hidden = true; pmod.onclick = e => { if (e.target === pmod) pmod.hidden = true; };
        };
        const draw = () => {
          let t = '';
          if (sg.skipped.length) t += `<div class="wz-note">Bei dieser Länge passt nicht alles: <b>${sg.skipped.join(', ')}</b> fehlt im Vorschlag. Ergänzen Sie unten einzelne Cubes oder planen Sie mehr Platz ein.</div>`;
          t += '<ul class="wz-list">' + k.items.map((it, i) => { const c = C[it.model]; return `${i ? `<li class="ins"><button data-ins="${i}" title="Cube hier einfügen">＋ hier einfügen</button></li>` : ''}<li><img src="img/${c.ecke ? ((Object.keys(it.ger || {}).find(g => ['egg', 'wok', 'arm', 'tp', 'zh'].includes(g) && it.ger[g] && it.ger[g] !== 'ohne')) ? 'cube_ecke_' + Object.keys(it.ger).find(g => ['egg', 'wok', 'arm', 'tp', 'zh'].includes(g) && it.ger[g] && it.ger[g] !== 'ohne') : 'cube_ecke45') : 'front_' + it.model}.jpg" alt=""><div><b>${c.ecke ? 'Ecke 90°' + (Object.keys(ECKE_G).filter(g => it.ger && it.ger[g] && it.ger[g] !== 'ohne').map(g => ' mit ' + ECKE_G[g]).join('') || ' mit Schrägfront') : c.name}</b><small>${it._why || 'von Ihnen ergänzt'} · ${c.w} mm</small></div><span class="wz-li"><button data-sw="${i}" class="sw" title="Variante wählen">Variante wählen</button><button data-mv="${i}:-1" title="nach links">◀</button><button data-mv="${i}:1" title="nach rechts">▶</button><button data-rm="${i}" title="entfernen">✕</button></span></li>`; }).join('') + '</ul>';
          t += `<p><button class="sw" data-grow="1">▶ Küche Cube für Cube aufbauen</button></p>`;
          t += `<p style="font-size:12.5px;color:#777">Gesamtbreite ${meters(k.layout().W)} · ${k.items.length} Cubes. Preise und Angebot sehen Sie im nächsten Schritt.</p>`;
          t += '<h2>Cube ergänzen</h2><p style="color:#666;margin:0 0 8px;font-size:13px">Hier finden Sie Cubes für Arbeits- und Stauraum. Geräte wählen Sie im Schritt „Geräte“ (‹ Zurück).</p><div class="wz-add">' + Object.values(C).filter(c => !c.hidden && !c.sonder && addable(c)).map(c => `<button data-add="${c.id}">${frontSvg(c.id)}<small>${c.name}</small><i>＋</i></button>`).join('') + '</div>';
          const hh = h.querySelector('#sugg'); hh.innerHTML = t;
          hh.querySelectorAll('[data-sw]').forEach(b => b.onclick = () => pick(+b.dataset.sw));
          hh.querySelectorAll('[data-ins]').forEach(b => b.onclick = () => insertAt(+b.dataset.ins));
          hh.querySelectorAll('[data-grow]').forEach(b => b.onclick = async () => { const full = k.items.slice(); b.disabled = true; for (let n = 1; n <= full.length; n++) { k.items.length = 0; k.items.push(...full.slice(0, n)); k.refresh(); k.fitCam('iso'); await new Promise(r => setTimeout(r, 700)); } b.disabled = false; });
          hh.querySelectorAll('[data-rm]').forEach(b => b.onclick = () => { k.items.splice(+b.dataset.rm, 1); k.refresh(); draw(); });
          hh.querySelectorAll('[data-mv]').forEach(b => b.onclick = () => { const [i, d] = b.dataset.mv.split(':').map(Number), j = i + d; if (j < 0 || j >= k.items.length) return; [k.items[i], k.items[j]] = [k.items[j], k.items[i]]; k.refresh(); draw(); });
          hh.querySelectorAll('[data-add]').forEach(b => b.onclick = async () => { await k.addItem(b.dataset.add); k.refresh(); k.fitCam('iso'); draw(); setTimeout(() => { const ul = h.querySelector('.wz-list'); if (ul) ul.lastElementChild.scrollIntoView({ block: 'nearest' }); }, 30); });
        };
        draw(); } },
    { n: 'Wissen', r() { return `<div class="wz-pg"><h1>Das steckt in Ihrer Küche</h1><p class="lead">Kurz erklärt: die Cubes und Optionen, die für Ihre Küche wichtig sind. Mit den Pfeilen blättern Sie durch alle Themen.</p><div id="kv"></div></div>`; },
      b(h) { const ids = new Set((built ? built.list : []).map(c => K().CAT[c.id].familie)); const rel = KNOW.filter(k => k.fam.some(f => ids.has(f))).map(k => k.id); const first = ['konzept', ...rel, 'seite', 'rueck', 'zwb', 'aufst', 'platte', 'farbe']; knowView(h.querySelector('#kv'), first); } },
    { n: 'Fertig', r() {
      return `<div class="wz-pg"><h1>Fast geschafft</h1><p class="lead">Im Konfigurator sehen Sie Ihre Küche mit Preisen. Dort ändern Sie Cubes, Farben und Optionen, erzeugen das Angebot und die AR-Datei für Ihre Terrasse.</p>
      <div class="wz-two"><div class="wz-f"><h2>Möchten Sie persönlich beraten werden?</h2><label>Name (optional)</label><input id="wn" value="${A.name}" placeholder="Vor- und Nachname"><label>E-Mail (optional)</label><input id="wm" type="email" value="${A.mail}" placeholder="name@beispiel.de"><p style="font-size:12.5px;color:#777">Wenn Sie uns Ihre Konfiguration schicken, melden wir uns mit einem Angebot. Die Einwilligung dazu geben Sie im Konfigurator.</p></div>
      <div><img src="img/hero_gerade_hell.jpg" alt="" style="width:100%;border-radius:12px"></div></div></div>`; },
      b(h) { h.querySelector('#wn').oninput = e => A.name = e.target.value; h.querySelector('#wm').oninput = e => A.mail = e.target.value; }, next: 'Zum Konfigurator' }
  ];

  /* ---------- Wissens-Viewer ---------- */
  function knowView(box, ids, startId) {
    const list = ids.map(i => KNOW.find(k => k.id === i)).filter(Boolean); let i = Math.max(0, list.findIndex(k => k.id === startId));
    function draw() {
      const k = list[i], K0 = K();
      let extra = '';
      if (k.colors) extra = '<div class="wz-sw" style="margin-top:10px">' + fabs().map(f => `<button style="width:96px;cursor:default"><i style="background:${f.hex || srgb(f.rgb)}"></i><small>${f.name}<br>Kat. ${f.kat}</small></button>`).join('') + '</div>';
      if (k.stones) extra = '<div class="wz-stones" style="margin-top:10px;grid-template-columns:repeat(auto-fill,minmax(84px,1fr))">' + K0.DB.optionen.granit.filter(g => g.thumb).slice(0, 18).map(g => `<button style="cursor:default"><img src="${g.thumb.startsWith('data/') ? g.thumb : 'data/' + g.thumb}" alt=""><small>${g.name}</small></button>`).join('') + '</div>';
      const imgs = k.img.length ? `<div class="gal${k.img.length > 1 ? ' g2' : ''}">${k.img.map(m => `<img src="img/${m}.jpg" alt="">`).join('')}</div>` : '<div class="gal"><img src="img/hero_gerade_hell.jpg" alt=""></div>';
      box.innerHTML = `<div class="wz-chips">${list.map((x, j) => `<button data-j="${j}" class="${j === i ? 'on' : ''}">${x.t}</button>`).join('')}</div>
      <div class="wz-know"><div>${imgs}</div><div><span class="sub">${k.sub}</span><h3>${k.t}</h3>${k.html}${extra}</div></div>
      <div style="display:flex;justify-content:space-between;margin-top:14px"><button class="kp">‹ Zurück</button><span style="color:#999;align-self:center">${i + 1} / ${list.length}</span><button class="kn">Weiter ▶</button></div>`;
      const fg = box.querySelector('[data-fugen]'); if (fg) fg.innerHTML = fugenSvg();
      box.querySelectorAll('[data-j]').forEach(b => b.onclick = () => { i = +b.dataset.j; draw(); });
      box.querySelector('.kp').onclick = () => { i = (i + list.length - 1) % list.length; draw(); }; box.querySelector('.kn').onclick = () => { i = (i + 1) % list.length; draw(); };
    }
    draw();
  }
const FOTOS = ["Abends: Winkelküche mit Flammkraft-Grill, Spüle und Ecke unter dem Terrassendach, mit LED-Licht.", "Winkelküche in Anthrazit: Flammkraft-Grill mit Schubkästen, Ecke und offener Cube mit Eichen-Zwischenboden.", "Zwei Big Green Eggs: Plancha, Schubkasten-Cubes und ein Podest-Cube mit Schubkasten.", "Wok-Ecke und Big Green Egg, dazwischen ein offener Cube mit Zwischenboden.", "Insel mit Flammkraft-Grill (Lüftungsblech in der Front), Spüle und Schubkästen.", "Rostbraun: L-Küche mit Spüle, Plancha, Eck-Cube, Grill und Big Green Egg auf offenem Cube.", "Big Green Egg auf dem Podest-Cube, Flammkraft-Grill und Spüle mit Schubkästen.", "Nische mit Abzugshaube: Rückwand in Rahmenfarbe, Flammkraft-Grill und Spüle.", "Zwischen Natursteinmauern: Big Green Egg auf Podest, Flammkraft-Grill, Fronts und Schubkästen.", "Ausstellung in Rostbraun mit Cortenwand: Spüle, Grill, Schubkästen und Big Green Egg auf Podest.", "Rostbraun mit Kühlschrank-Cube, Eck-Cube, Flammkraft-Grill und Spüle.", "Die Küche als Teil Ihres Lieblingsraums: abends im Lounge-Bereich.", "Schwarz: Winkelküche mit Insel, Big Green Egg auf offenem Cube mit Granitboden.", "Anthrazit mit hellem Granit: Flammkraft-Grill, offener Cube mit Eichenböden und Wok.", "Salbeigrün: Insel mit Wok-Platte, Eichen-Regalen und Granit.", "Im Lamellen-Pavillon: Flammkraft-Grill, Kühlschrank, Fronts und Schubkästen.","Unter dem Lamellendach: Küche mit Granit, offenen Fächern mit Holzböden und Schubkästen, Blick ins Tal.","Burger vom Big Green Egg: Granitplatten pro Cube, Schubkästen, Flügeltüren und offene Ablage."];
  /* Foto-Vollbild mit Blättern (Pfeile, Wischen, Tastatur) */
  function lightbox(start) {
    let i = start, lb = document.getElementById('wzLb');
    if (lb) lb.remove();
    lb = el('div', { id: 'wzLb' }, '<button class="lx" aria-label="Schließen">✕</button><button class="lp" aria-label="Zurück">‹</button><figure><img alt=""><figcaption></figcaption></figure><button class="ln" aria-label="Weiter">›</button>');
    document.body.appendChild(lb);
    const im = lb.querySelector('img'), cp = lb.querySelector('figcaption');
    const show = n => { i = (n + FOTOS.length) % FOTOS.length; im.src = `img/foto_${String(i + 1).padStart(2, '0')}.jpg`; cp.textContent = `${i + 1} / ${FOTOS.length} · ${FOTOS[i]}`; };
    const close = () => { lb.remove(); document.removeEventListener('keydown', key); };
    const key = e => { if (e.key === 'Escape') close(); else if (e.key === 'ArrowLeft') show(i - 1); else if (e.key === 'ArrowRight') show(i + 1); };
    lb.querySelector('.lx').onclick = close; lb.querySelector('.lp').onclick = () => show(i - 1); lb.querySelector('.ln').onclick = () => show(i + 1);
    lb.onclick = e => { if (e.target === lb) close(); };
    let x0 = null; lb.addEventListener('touchstart', e => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', e => { if (x0 == null) return; const dx = e.changedTouches[0].clientX - x0; if (Math.abs(dx) > 40) show(i + (dx < 0 ? 1 : -1)); x0 = null; });
    document.addEventListener('keydown', key); show(i);
  }
  let fmod;
  function openFotos() {
    fmod = fmod || el('div', { id: 'wzKnow', hidden: true }, '<div class="box"><button class="x">✕ Schließen</button><h1 style="margin:0 0 4px;font-size:24px">Anregungen aus echten Küchen</h1><p style="color:#666;margin:0 0 14px">Alle Küchen sind aus Kitchencubes gebaut. Tippen Sie ein Foto an, um es zu vergrößern.</p><div class="fgrid"></div></div>');
    if (!fmod.parentNode) document.body.appendChild(fmod);
    const g = fmod.querySelector('.fgrid'); if (!g.children.length) FOTOS.forEach((t, i) => { const f = el('figure', {}, `<img loading="lazy" src="img/foto_${String(i + 1).padStart(2, '0')}.jpg" alt=""><figcaption>${t}</figcaption>`); f.onclick = () => lightbox(i); g.appendChild(f); });
    fmod.hidden = false; fmod.querySelector('.x').onclick = () => fmod.hidden = true; fmod.onclick = e => { if (e.target === fmod) fmod.hidden = true; };
  }
  let cmod;
  async function openCubes() {
    const k = K();
    cmod = cmod || el('div', { id: 'wzKnow', hidden: true }, '<div class="box"><button class="x">✕ Schließen</button><h1 style="margin:0 0 4px;font-size:24px">Alle Cubes</h1><p style="color:#666;margin:0 0 6px">Tippen Sie einen Cube an, um ihn Ihrer Küche hinzuzufügen. Das Symbol zeigt das Fugenbild der Front.</p><p class="cnt" style="font-weight:700;margin:0 0 14px"></p><div class="cgrid"></div></div>');
    if (!cmod.parentNode) document.body.appendChild(cmod);
    const g = cmod.querySelector('.cgrid'), cnt = cmod.querySelector('.cnt'), upd = () => cnt.textContent = k.items.length + ' Cubes in Ihrer Küche';
    g.innerHTML = ''; const fam = {};
    Object.values(k.CAT).filter(c => !c.hidden).forEach(c => (fam[c.kat || c.familie] = fam[c.kat || c.familie] || []).push(c));
    const order = ['Basic', 'Flügeltüren', 'Spülbecken', 'Schubkasten', 'Grill', 'Einbaugerät', 'Ecke'];
    Object.keys(fam).sort((a, b) => (order.indexOf(a) + 99) % 99 - (order.indexOf(b) + 99) % 99).forEach(n => {
      g.appendChild(el('h2', {}, n === 'Ecke' ? 'Ecklösung' : n));
      const row = el('div', { className: 'wz-add' }); g.appendChild(row);
      fam[n].forEach(c => { const b = el('button', { className: 'cube-t' }, `${frontSvg(c.id)}<small>${c.name}</small><span class="mm">${c.w} mm</span><i>＋</i>`); b.onclick = async () => { await k.addItem(c.id); k.refresh(); b.classList.add('added'); setTimeout(() => b.classList.remove('added'), 600); upd(); }; row.appendChild(b); });
    });
    upd(); cmod.hidden = false; cmod.querySelector('.x').onclick = () => cmod.hidden = true; cmod.onclick = e => { if (e.target === cmod) cmod.hidden = true; };
  }
  let kmod;
  function openKnow(id) {
    kmod = kmod || el('div', { id: 'wzKnow', hidden: true }, '<div class="box"><button class="x">✕ Schließen</button><div id="kbody"></div></div>');
    if (!kmod.parentNode) document.body.appendChild(kmod);
    kmod.hidden = false; kmod.querySelector('.x').onclick = () => kmod.hidden = true; kmod.onclick = e => { if (e.target === kmod) kmod.hidden = true; };
    knowView(kmod.querySelector('#kbody'), KNOW.map(k => k.id), id);
  }

  /* ---------- Steuerung ---------- */
  async function render(keep) {
    const P = PAGES[step]; host.classList.toggle('split', !!P.split); document.body.classList.toggle('wizsplit', !!P.split); setTimeout(() => window.dispatchEvent(new Event('resize')), 30);
    topDots.innerHTML = PAGES.map((p, i) => `<i class="${i === step ? 'on' : i < step ? 'done' : ''}" title="${p.n}"></i>`).join('');
    const st0 = body.scrollTop; body.innerHTML = await P.r(); body.scrollTop = keep ? st0 : 0;
    const rr = () => render(true); await P.b && P.b(body, rr);
    foot.innerHTML = `<button id="wzBack"${step === 0 ? ' style="visibility:hidden"' : ''}>‹ Zurück</button><span class="wz-mig">ALURATOR GmbH · Sinsheim · Made in Germany</span>${P.hideNext ? '<span></span>' : `<button id="wzNext" class="primary">${P.next || 'Weiter ›'}</button>`}`;
    $('#wzBack').onclick = () => go(step - 1); const nx = $('#wzNext'); if (nx) nx.onclick = () => step === PAGES.length - 1 ? finish() : go(step + 1);
  }
  function go(i) { step = Math.max(0, Math.min(PAGES.length - 1, i)); render(); }
  function finish(skip) {
    host.hidden = true; document.body.classList.remove('wizsplit'); setTimeout(() => window.dispatchEvent(new Event('resize')), 30);
    if (!skip) { const m = (A.name || A.mail); if ($('#fName') && A.name) $('#fName').value = A.name; if ($('#fMail') && A.mail) $('#fMail').value = A.mail; }
    if (skip && !K().items.length) K().addItem('c800_1ftr_sp');
  }
  function open(i) { host.hidden = false; go(i || 0); }

  /* ---------- Einbau in die Seite ---------- */
  function init() {
    if (/[?&](foto|nowiz)=1/.test(location.search)) return;
    host = el('div', { id: 'wiz', hidden: true }, '<div class="wz-top"><b>KITCHENCUBE</b><div class="wz-dots"></div><button id="wzSkip">Direkt zum Konfigurator ▸</button></div><div class="wz-body"></div><div class="wz-foot"></div>');
    document.body.appendChild(host); body = host.querySelector('.wz-body'); foot = host.querySelector('.wz-foot'); topDots = host.querySelector('.wz-dots');
    $('#wzSkip').onclick = () => finish(false);
    const hd = document.querySelector('.hdr-actions');
    hd.prepend(el('button', { id: 'btnWiz', title: 'Geführte Beratung' }, 'Beratung'), el('button', { id: 'btnCubes', title: 'Alle Cubes ansehen und hinzufügen' }, 'Alle Cubes'), el('button', { id: 'btnKnow', title: 'Produktschulung' }, 'Wissen'), el('button', { id: 'btnFoto', title: 'Fotos echter Küchen' }, 'Anregungen'));
    $('#btnWiz').onclick = () => open(1); $('#btnKnow').onclick = () => openKnow('konzept'); $('#btnFoto').onclick = openFotos; $('#btnCubes').onclick = openCubes;
    /* ⓘ-Knöpfe neben den Optionen im Konfigurator */
    const map = { seite: 'seite', rueck: 'rueck', zwischen: 'zwb', aufst: 'aufst', elektrik: 'elektro', platte: 'platte' };
    const items = $('#items');
    const deco = () => items.querySelectorAll('select[data-k]').forEach(s => { const lab = s.closest('label'); if (!lab || lab.querySelector('.info') || !map[s.dataset.k]) return; const b = el('button', { className: 'info', title: 'Erklärung' }, 'i'); b.onclick = e => { e.preventDefault(); openKnow(map[s.dataset.k]); }; lab.firstChild.after(b); });
    new MutationObserver(deco).observe(items, { childList: true });
    /* Logo: img/logo.png, falls vorhanden, ersetzt die Wortmarke */
    const lg = new Image(); lg.onload = () => document.querySelectorAll('.brand b,.wz-top b').forEach(b => { b.innerHTML = ''; b.appendChild(Object.assign(lg.cloneNode(), { style: 'height:46px;vertical-align:middle' })); }); lg.src = 'img/logo.png';
    open(0);
  }
  window.KCW = { open, openKnow };
  const wait = setInterval(() => { if (window.__kc && window.__kc.DB && document.querySelector('#items') && document.querySelector('#selFarbe').options.length) { clearInterval(wait); init(); } }, 150);
})();
