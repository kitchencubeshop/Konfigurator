'use strict';
/* Kitchencube Händlerkonfigurator – ohne Fremdbibliotheken (WebGL + eigener USDZ-Export) */
const $ = s => document.querySelector(s);
const el = (t, a = {}, h = '') => { const e = document.createElement(t); Object.assign(e, a); if (h) e.innerHTML = h; return e; };
const eur = v => v == null ? 'auf Anfrage' : v.toLocaleString('de-DE', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' €';
const lin2s = c => Math.round(255 * Math.pow(Math.max(0, Math.min(1, c)), 1 / 2.2));

let DB, CAT = {}, items = [], uidc = 1;
let INTERN = /[?&]intern=1/.test(location.search); let AMPEL = {};
let CFG = { preiseAnzeigen: false, webhookUrl: '', datenschutzUrl: '', zeichnung: false, rabattFeld: false, einwilligungPflicht: true, firma: 'Kitchencube', anfrageMail: '' };
const showP = () => INTERN || CFG.preiseAnzeigen === true;
const AMP_T = { rot: 'ROT: Beschaffungsweg noch nicht durchlaufen', orange: 'ORANGE: Preis oder Daten zu prüfen', gruen: 'GRÜN: vollständig geregelt, automatisch bestellbar' };
const dot = id0 => { const id = bid(id0); return INTERN && AMPEL[id] ? `<i class="amp ${AMPEL[id].status}" title="${AMP_T[AMPEL[id].status]}${AMPEL[id].gruende.length ? ' · ' + AMPEL[id].gruende.join(' · ').replace(/"/g, '') : ''}"></i>` : ''; };
const SESSION = Math.random().toString(36).slice(2, 10);
const MODELS = {}; const bid = m => (CAT[m] && CAT[m].base) || m;
const S = { farbe: 'taupe', custom: '#555555', stein: 'steel_grey', dicke: 20, ober: 'gebuerstet' };
const OPT_LABEL = {
  seite: { ohne: 'ohne', links: 'links', rechts: 'rechts', beidseitig: 'beidseitig' },
  rueck: { ohne: 'ohne', basic: 'Basic (ohne Logo)', logo: 'mit KC-Logo', hexagon: 'Hexagon', spritz: 'Spritzschutz' },
  bodenplatte: { ohne: 'ohne', natur: 'Bodenplatte' }, deckblech: { ohne: 'ohne', natur: 'Deckblech (z. B. für Steckdosen)' },
  zwischen: { ohne: 'ohne', alu: 'Alu wie Korpus', eiche: 'Holz Eiche', wie_platte: 'wie Arbeitsplatte (Granit)', ipe: 'Holz Ipé Lamellen 20 mm (auf Anfrage)', akazie: 'Holz Akazie (auf Anfrage)', kirsche: 'Holz Kirsche (auf Anfrage)', sonder: 'Holz Sonder (auf Anfrage)' },
  aufst: { fuesse: 'Verstellfüße (Standard)', light: 'Rollen light', heavy: 'Rollen Heavy', max: 'Rollen Max' },
  elektrik: { ohne: 'ohne Strom', strom: 'Strom wird durchgeleitet', s1: 'Strom + 1 Steckdose', s2: 'Strom + 2 Steckdosen' }
};

/* ---------- Toast / Busy ---------- */
let toastT;
function toast(m, ms = 4500) { const t = $('#toast'); t.textContent = m; t.style.display = 'block'; clearTimeout(toastT); toastT = setTimeout(() => t.style.display = 'none', ms); }
function busy(on, txt, p) { $('#busy').style.display = on ? 'flex' : 'none'; if (txt) { $('#busy').innerHTML = '<div><b id="busyT"></b><div class="bar"><i id="busyB"></i></div></div>'; $('#busyT').textContent = txt; } if (p != null && $('#busyB')) $('#busyB').style.width = (p * 100) + '%'; }
const tick = () => new Promise(r => setTimeout(r, 0));

/* ---------- Matrizen ---------- */
const M = {
  mul(a, b) { const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { let s = 0; for (let k = 0; k < 4; k++) s += a[k * 4 + j] * b[i * 4 + k]; o[i * 4 + j] = s; } return o; },
  persp(f, a, n, fa) { const t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / a; o[5] = t; o[10] = (fa + n) / (n - fa); o[11] = -1; o[14] = 2 * fa * n / (n - fa); return o; },
  ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
  look(e, c, u) { const n = (v) => { const l = Math.hypot(...v); return v.map(x => x / l); }, cr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const z = n([e[0] - c[0], e[1] - c[1], e[2] - c[2]]), x = n(cr(u, z)), y = cr(z, x), o = new Float32Array(16);
    o[0] = x[0]; o[4] = x[1]; o[8] = x[2]; o[1] = y[0]; o[5] = y[1]; o[9] = y[2]; o[2] = z[0]; o[6] = z[1]; o[10] = z[2];
    o[12] = -(x[0] * e[0] + x[1] * e[1] + x[2] * e[2]); o[13] = -(y[0] * e[0] + y[1] * e[1] + y[2] * e[2]); o[14] = -(z[0] * e[0] + z[1] * e[1] + z[2] * e[2]); o[15] = 1; return o; }
};

/* ---------- Materialien / Steine ---------- */
function farbeObj() { const f = DB.optionen.farben.find(x => x.id === S.farbe); if (f.id === 'individuell') { const h = S.custom; const c = [1, 3, 5].map(i => Math.pow(parseInt(h.substr(i, 2), 16) / 255, 2.2)); return { ...f, rgb: c }; } return f; }
function steinObj() {
  const o = DB.optionen;
  const g = o.granit.find(x => x.id === S.stein);
  if (g) { const p = g.preis; return { ...g, art: 'granit', preis: { 20: { gebuerstet: p ? p[0] : null, poliert: p ? p[1] : null }, 30: { gebuerstet: p ? p[2] : null, poliert: p ? p[3] : null } }, rgb: g.rgb, spec: g.spec }; }
  const k = o.keramik.find(x => x.id === S.stein);
  return { ...k, art: 'keramik', preis: { 20: { gebuerstet: k.preis, poliert: k.preis }, 30: { gebuerstet: null, poliert: null } }, spec: k.rgb.map(v => v * 0.6) };
}
function texFile(st) { return (st.tex_gebuerstet && S.ober === 'gebuerstet') ? st.tex_gebuerstet : st.tex; }
function rng(seed) { let s = seed >>> 0; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; }
const stoneCanvas = {};
function makeStoneCanvas(st) {
  if (stoneCanvas[st.id]) return stoneCanvas[st.id];
  const N = 512, c = el('canvas'); c.width = c.height = N; const x = c.getContext('2d'), R = rng(st.id.length * 7919 + st.id.charCodeAt(0));
  const rgb = a => 'rgb(' + a.map(lin2s).join(',') + ')';
  x.fillStyle = rgb(st.rgb); x.fillRect(0, 0, N, N);
  const k = st.art === 'keramik';
  if (!k) { // Granit: feine Körnung
    const n = st.id === 'star_galaxy' ? 2600 : 9000;
    for (let i = 0; i < n; i++) { const px = R() * N, py = R() * N, r = .5 + R() * (st.id === 'star_galaxy' ? 1.1 : 1.6); x.globalAlpha = .25 + R() * .5; x.fillStyle = rgb(R() < .5 ? st.spec : st.rgb.map(v => v * (.6 + R() * .8))); x.beginPath(); x.arc(px, py, r, 0, 7); x.fill(); }
  } else if (/calacatta/.test(st.id)) { // Marmoroptik: Adern
    x.globalAlpha = .5; x.strokeStyle = /gold/.test(st.id) ? 'rgb(170,140,90)' : 'rgb(120,120,122)';
    for (let i = 0; i < 14; i++) { x.lineWidth = .6 + R() * 2.5; x.beginPath(); let px = R() * N, py = 0; x.moveTo(px, py); for (let y = 0; y < N; y += 32) { px += (R() - .5) * 90; x.lineTo(px, y); } x.stroke(); }
  } else { for (let i = 0; i < 6000; i++) { x.globalAlpha = .12; x.fillStyle = rgb(st.rgb.map(v => v * (.8 + R() * .4))); x.fillRect(R() * N, R() * N, 2, 2); } }
  x.globalAlpha = 1; return stoneCanvas[st.id] = c;
}
const IMGS = {};
async function stoneSource(st) {
  const f = texFile(st); if (!f) return null;
  if (!IMGS[f]) { const r = await fetch('data/' + f); if (!r.ok) throw new Error('Steinbild fehlt: ' + f); const b = await r.blob(); IMGS[f] = { blob: b, bmp: await createImageBitmap(b), file: f }; }
  return IMGS[f];
}
async function ensureStone() { try { await stoneSource(steinObj()); } catch (e) { toast(e.message); } want(); }

function matOf(group) {
  const f = farbeObj(); group = group.split('__')[0];
  switch (group) {
    case 'zb_alu': return { key: 'Korpus', rgb: f.rgb, m: f.m, r: f.r };
    case 'zb_platte': return { key: 'Arbeitsplatte', tex: true, rgb: [.5, .5, .5], m: 0, r: S.ober === 'poliert' ? .15 : .35 };
    case 'zb_holz': return { key: 'Holz_Eiche', rgb: [.36, .22, .1], m: 0, r: .6 };
    case 'korpus': case 'bodenblech': case 'seite_l': case 'seite_r': case 'rueck': return { key: 'Korpus', rgb: f.rgb, m: f.m, r: f.r };
    case 'alu': return { key: 'Aluminium_blank', rgb: [.8, .8, .82], m: .9, r: .35 };
    case 'edelstahl': return { key: 'Edelstahl', rgb: [.75, .76, .77], m: 1, r: .28 };
    case 'beschlag': return { key: 'Stahl_Beschlag', rgb: [.58, .59, .61], m: 1, r: .38 };
    case 'gummi': return { key: 'Schwarz_Gummi', rgb: [.02, .02, .02], m: 0, r: .85 };
    case 'hell': return { key: 'Kunststoff_hell', rgb: [.85, .85, .84], m: 0, r: .5 };
    case 'logo': return { key: 'Logo_bronze', rgb: [.17, .105, .06], m: .5, r: .5 };
    case 'platte': return { key: 'Arbeitsplatte', tex: true, rgb: [.5, .5, .5], m: 0, r: S.ober === 'poliert' ? .15 : .35 };
  }
  const h = group.slice(2), c = [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255);
  { const mx = Math.max(...c), mn = Math.min(...c), sat = mx ? (mx - mn) / mx : 0; if (sat > .45 && c[1] >= c[0] && c[1] >= c[2] * .8) { /* grelles Grün (Egg) zu tiefem, ruhigem Grün abdunkeln */ const l = (c[0] + c[1] + c[2]) / 3 * .7; return { key: 'Teil_' + h, rgb: [l * .62, l * 1.12, l * .9].map(v => Math.min(v, 1)), m: 0, r: .45 }; } }
  return { key: 'Teil_' + h, rgb: c, m: 0, r: .5 };
}
function visible(it, g) {
  const dg = MODELS[it.model] && MODELS[it.model].G[g]; if (dg && dg.dev) return !!(it.ger && it.ger[dg.dev] && it.ger[dg.dev] !== 'ohne');
  if (g === 'zb_alu') return it.zwischen === 'alu';
  if (g === 'zb_platte') return it.zwischen === 'wie_platte';
  if (g === 'zb_holz') return ['eiche', 'ipe', 'akazie', 'kirsche', 'sonder'].includes(it.zwischen);
  if (g === 'seite_l') return it.seite === 'links' || it.seite === 'beidseitig';
  if (g === 'seite_r') return it.seite === 'rechts' || it.seite === 'beidseitig';
  if (g === 'rueck') return it.rueck !== 'ohne' || !!(CAT[it.model] && CAT[it.model].ecke);
  if (g === 'logo') return it.rueck === 'logo';
  if (g === 'platte') return !!it.platte;
  return true;
}


/* Geräte-Cubes: das Gerät gehört fest zum Cube (kein „ohne", keine Auswahl). Anderes Gerät = anderen Cube wählen. */
const DEV_FIX = { wok: 'sq', kuehl: 'caso', zh: 'zh' };
function devKeys(c) { return c.ecke ? [] : (c.geraete || []).filter(g => ['wok', 'fk', 'kuehl', 'tp', 'egg', 'nest'].includes(g.key) || (c.id === 'beer_cube' && g.key === 'zh')); }
function devDefault(c) {
  const r = {}; devKeys(c).forEach(g => { r[g.key] = g.key === 'fk' ? (c.id === 'c880fk_1sk' ? 'Ds' : 'D') : g.key === 'egg' || g.key === 'nest' ? 'L' : g.key === 'tp' ? 'rund' : DEV_FIX[g.key]; });
  return r;
}
function devFixNest(it) { if (it.ger && 'nest' in it.ger && it.ger.egg && it.ger.egg !== 'ohne') it.ger.nest = it.ger.egg; }

/* ---------- Modelle laden ---------- */
async function inflate(buf) {
  const u = new Uint8Array(buf);
  if (u[0] === 0x1f && u[1] === 0x8b) { if (!('DecompressionStream' in window)) throw new Error('Browser zu alt (DecompressionStream fehlt)'); return await new Response(new Blob([buf]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  return buf;
}
async function loadModel(id) {
  if (MODELS[id]) return MODELS[id];
  if (CAT[id] && CAT[id].base) { const b = await loadModel(CAT[id].base), G = {}; for (const k of Object.keys(b.G)) if (!b.G[k].dev) G[k] = b.G[k]; return MODELS[id] = { G }; } /* zweite Ecke: eigene Geräte-Geometrie */
  const c = CAT[id]; const r = await fetch('data/' + c.file); if (!r.ok) throw new Error('Modell ' + id + ' nicht ladbar');
  const buf = await inflate(await r.arrayBuffer()), dv = new DataView(buf), hl = dv.getUint32(0, true);
  const meta = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))); const base = 4 + hl, G = {};
  for (const m of meta) {
    const o = base + m.off, nv = m.nv; const q = new Int16Array(buf, o, nv * 3), nrm = new Int8Array(buf, o + nv * 6, nv * 3);
    const io = o + ((nv * 9 + 3) & ~3), idx = m.it === '<u4' ? new Uint32Array(buf, io, m.nt * 3) : new Uint16Array(buf, io, m.nt * 3);
    const pos = new Float32Array(nv * 3); for (let i = 0; i < nv * 3; i++) pos[i] = q[i] * 0.05;
    G[m.g] = { pos, nrm, idx, nv, nt: m.nt };
  }
  if (['basic', 'c800_bge_l'].includes(id)) { /* Zwischenboden (sichtbar, je nach Material) */
    const zy = id === 'basic' ? 430 : 300;
    for (const [nm, th] of [['zb_alu', 4], ['zb_platte', 30], ['zb_holz', 20]]) G[nm] = boxG(-349, 349, zy - th / 2, zy + th / 2, -349, 349);
  }
  if (['basic', 'c800_bge_l'].includes(id)) { /* sichtbares Bodenblech immer ohne Ausschnitte */
    const hx = 353.6, y0 = 51.8, y1 = id === 'basic' ? 80.9 : 63.6, P = [], N = [], I = [];
    const face = (n, v) => { const b = P.length / 3; v.forEach(p => P.push(...p)); for (let k = 0; k < 4; k++) N.push(...n); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
    const X0 = -hx, X1 = hx, Z0 = -hx, Z1 = hx;
    face([0, 127, 0], [[X0, y1, Z1], [X1, y1, Z1], [X1, y1, Z0], [X0, y1, Z0]]);
    face([0, -127, 0], [[X0, y0, Z0], [X1, y0, Z0], [X1, y0, Z1], [X0, y0, Z1]]);
    face([0, 0, 127], [[X0, y0, Z1], [X1, y0, Z1], [X1, y1, Z1], [X0, y1, Z1]]);
    face([0, 0, -127], [[X1, y0, Z0], [X0, y0, Z0], [X0, y1, Z0], [X1, y1, Z0]]);
    face([127, 0, 0], [[X1, y0, Z1], [X1, y0, Z0], [X1, y1, Z0], [X1, y1, Z1]]);
    face([-127, 0, 0], [[X0, y0, Z0], [X0, y0, Z1], [X0, y1, Z1], [X0, y1, Z0]]);
    G.bodenblech = { pos: new Float32Array(P), nrm: new Int8Array(N), idx: new Uint16Array(I), nv: 24, nt: 12 };
  }
  if (id === 'ecke45') { /* Seitenbleche an den beiden offenen Seiten der Ecke */
    const box = (x0, x1, y0, y1, z0, z1) => { const P = [], N = [], I = [];
      const face = (n, v) => { const b = P.length / 3; v.forEach(p => P.push(...p)); for (let q = 0; q < 4; q++) N.push(...n); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
      face([0, 127, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]); face([0, -127, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
      face([0, 0, 127], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]); face([0, 0, -127], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
      face([127, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]); face([-127, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
      return { pos: new Float32Array(P), nrm: new Int8Array(N), idx: new Uint16Array(I), nv: 24, nt: 12 }; };
    G.seite_l = box(-560, -512, 81, 779, -509, 220);
    G.seite_r = box(-219, 509, 81, 779, 512, 560);
  }
  return MODELS[id] = { G };
}

/* ---------- WebGL ---------- */
const cv = $('#gl'); const gl = cv.getContext('webgl', { antialias: true, preserveDrawingBuffer: false });
let prog, loc = {}, floorBuf, texCache = {}, needs = false;
const cam = { yaw: -0.5, pitch: 0.42, dist: 3500, tx: 0, ty: 400, tz: 0 };
function initGL() {
  if (!gl) { $('#loading').textContent = 'WebGL wird von diesem Browser nicht unterstützt.'; return; }
  gl.getExtension('OES_element_index_uint');
  const vs = `attribute vec3 aPos;attribute vec3 aNor;uniform mat4 uVP;uniform vec3 uOff;uniform vec2 uRot;varying vec3 vN;varying vec3 vW;
void main(){vec3 p=vec3(aPos.x*uRot.x+aPos.z*uRot.y,aPos.y,-aPos.x*uRot.y+aPos.z*uRot.x);vec3 w=p+uOff;vW=w;vN=vec3(aNor.x*uRot.x+aNor.z*uRot.y,aNor.y,-aNor.x*uRot.y+aNor.z*uRot.x);gl_Position=uVP*vec4(w,1.0);}`;
  const fs = `precision highp float;varying vec3 vN;varying vec3 vW;uniform vec3 uCam,uCol;uniform float uMet,uRou,uTexOn,uFlat,uTile;uniform sampler2D uTex;uniform vec4 uSh;uniform float uExp;
vec3 env(vec3 r){float t=clamp(r.y*0.5+0.5,0.,1.);return mix(vec3(0.30,0.31,0.33),vec3(0.95,0.97,1.0),smoothstep(0.3,0.8,t));}
void main(){vec3 N=normalize(vN);vec3 V=normalize(uCam-vW);
if(uFlat>1.5){vec2 q=(vW.xz-uSh.xy)/uSh.zw+0.5;float al=texture2D(uTex,q).a;gl_FragColor=vec4(0.0,0.0,0.0,al*0.55);return;}
 if(uFlat>0.5){float k=0.55+0.45*max(dot(N,V),0.0);gl_FragColor=vec4(vec3(0.86*k),1.0);return;}
 vec3 base=uCol;
 if(uTexOn>0.5){vec3 an=abs(N);vec2 uv=(an.y>an.x&&an.y>an.z)?vW.xz:((an.x>an.z)?vW.zy:vW.xy);base=pow(texture2D(uTex,uv/uTile).rgb,vec3(2.2));}
 vec3 L1=normalize(vec3(-0.4,0.85,0.5)),L2=normalize(vec3(0.6,0.3,0.4));
 vec3 L3=normalize(vec3(-0.15,0.25,1.0));float d=max(dot(N,L1),0.0)*0.75+max(dot(N,L2),0.0)*0.35+max(dot(N,L3),0.0)*0.55+0.45+0.25*N.y;
 vec3 F0=mix(vec3(0.04),base,uMet);vec3 H=normalize(L1+V);
 vec3 spec=F0*pow(max(dot(N,H),0.0),mix(220.0,8.0,uRou))*(1.0-uRou)*2.0;
 vec3 refl=F0*env(reflect(-V,N))*(1.0-uRou*0.6)*0.8;
 vec3 c=(base*d*(1.0-uMet)+spec+refl)*uExp;c=pow(c,vec3(1.0/2.2));gl_FragColor=vec4(c,1.0);}`;
  const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o)); return o; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog);
  gl.useProgram(prog);
  for (const n of ['uVP', 'uOff', 'uCam', 'uCol', 'uMet', 'uRou', 'uTexOn', 'uFlat', 'uTex', 'uTile', 'uRot', 'uSh', 'uExp']) loc[n] = gl.getUniformLocation(prog, n);
  loc.aPos = gl.getAttribLocation(prog, 'aPos'); loc.aNor = gl.getAttribLocation(prog, 'aNor');
  const F = 6500, fp = new Float32Array([-F, -1, -F, F, -1, -F, F, -1, F, -F, -1, F]), fn = new Int8Array([0, 127, 0, 0, 127, 0, 0, 127, 0, 0, 127, 0]);
  floorBuf = { pos: mk(gl.ARRAY_BUFFER, fp), nrm: mk(gl.ARRAY_BUFFER, fn), idx: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 2, 1, 0, 3, 2])), n: 6 };
  gl.enable(gl.DEPTH_TEST); gl.enable(gl.CULL_FACE); gl.cullFace(gl.BACK);
}
function mk(t, d) { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; }
function boxG(x0, x1, y0, y1, z0, z1) { const P = [], N = [], I = [];
  const face = (n, v) => { const b = P.length / 3; v.forEach(p => P.push(...p)); for (let q = 0; q < 4; q++) N.push(...n); I.push(b, b + 1, b + 2, b, b + 2, b + 3); };
  face([0, 127, 0], [[x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0]]); face([0, -127, 0], [[x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1]]);
  face([0, 0, 127], [[x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]]); face([0, 0, -127], [[x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0]]);
  face([127, 0, 0], [[x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1]]); face([-127, 0, 0], [[x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0]]);
  return { pos: new Float32Array(P), nrm: new Int8Array(N), idx: new Uint16Array(I), nv: 24, nt: 12 }; }
/* Geräte in der Ecke: Teile aus den Gerätecubes ausschneiden und auf die Eckplatte setzen */
const ECKE_DEV = {
  egg: { src: 'c800_bge_l', parts: [['f_004029', 800]], dy: 0 },
  wok: { src: 'c800_2ft_bfw', parts: [['f_f2cc7d', -1e9], ['f_a1a1a1', -1e9], ['f_877357', -1e9]], dy: 40 },
  arm: { src: 'c800_1ftr_sp', parts: [['edelstahl', 885]], dy: 0, basin: [30, 0, 440, 380] },
  tp: { src: 'hot_table', parts: [], dy: 0, basin: [0, -40, 552, 392, 8] },
  zh: { src: 'beer_cube', parts: [['edelstahl', 858]], dy: 0 }
};
const ECKE_POS = [-50, 50]; /* weiter vorne, mehr Arbeitsfläche dahinter */
const ECKE_ROT = -Math.PI / 4; /* Gerätefront zeigt auf die 45°-Schräge (Normale -x/+z) */
function carve(srcG, y0, dy, sc) {
  const p = srcG.pos, ix = srcG.idx, nr = srcG.nrm, P = [], N = [], I = []; let n = 0;
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t], b = ix[t + 1], c = ix[t + 2]; if (Math.min(p[a * 3 + 1], p[b * 3 + 1], p[c * 3 + 1]) < y0) continue;
    for (const v of [a, b, c]) { P.push(p[v * 3] * sc, dy + 860 + (p[v * 3 + 1] - 860) * sc, p[v * 3 + 2] * sc); N.push(nr[v * 3], nr[v * 3 + 1], nr[v * 3 + 2]); I.push(n++); }
  }
  return n ? place({ pos: new Float32Array(P), nrm: new Int8Array(N), idx: new Uint32Array(I), nv: n, nt: n / 3 }) : null;
}
function discG(r, y) { const P = [0, y, 0], N = [0, 127, 0], I = [], K = 48; for (let i = 0; i < K; i++) { const t = -i * 2 * Math.PI / K; P.push(r * Math.cos(t), y, r * Math.sin(t)); N.push(0, 127, 0); }
  for (let i = 0; i < K; i++) I.push(0, 1 + i, 1 + (i + 1) % K);
  return { pos: new Float32Array(P), nrm: new Int8Array(N), idx: new Uint16Array(I), nv: K + 1, nt: K }; }
function place(g) { const c = Math.cos(ECKE_ROT), s = Math.sin(ECKE_ROT), p = g.pos, n = g.nrm;
  for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2]; p[i] = ECKE_POS[0] + x * c + z * s; p[i + 2] = ECKE_POS[1] - x * s + z * c; const a = n[i], b = n[i + 2]; n[i] = Math.round(a * c + b * s); n[i + 2] = Math.round(-a * s + b * c); }
  return g; }
async function eckeDevices(it) {
  const m = MODELS[it.model]; if (!m || !CAT[it.model].ecke) return; let ch = false;
  for (const [k, d] of Object.entries(ECKE_DEV)) {
    const val = it.ger && it.ger[k], sig = val && val !== 'ohne' ? (k === 'egg' ? val : '1') : '';
    if (m['_s_' + k] === sig) continue; m['_s_' + k] = sig;
    for (const g of Object.keys(m.G)) if (m.G[g].dev === k) delete m.G[g];
    ch = true; if (!sig) continue;
    await loadModel(d.src); const S2 = MODELS[d.src].G, sc = (k === 'egg' && val === 'XL') ? 1.15 : 1;
    for (const [gn, y0] of d.parts) { if (!S2[gn]) continue; const g = carve(S2[gn], y0, d.dy, sc); if (g) { g.dev = k; m.G[gn + '__' + k] = g; } }
    if (k === 'egg') { const g = place(discG(312 * sc, 861)); g.dev = k; m.G['gummi__eggs'] = g; } /* Spalt um das Egg in der Arbeitsplatte */
    if (d.basin) { const [bx, bz, bw, bd, bh] = d.basin, g = place(boxG(bx - bw / 2, bx + bw / 2, 860, 860 + (bh || 2), bz - bd / 2, bz + bd / 2)); g.dev = k; m.G['edelstahl__' + k + 'b'] = g; }
  }
  if (ch) want();
}
function ensureGL(model) { for (const g of Object.values(model.G)) if (!g.vb) { g.vb = mk(gl.ARRAY_BUFFER, g.pos); g.nb = mk(gl.ARRAY_BUFFER, g.nrm); g.ib = mk(gl.ELEMENT_ARRAY_BUFFER, g.idx); } }
function stoneTex(st) {
  const f = texFile(st), key = f || st.id;
  if (texCache[key]) return texCache[key];
  const img = f && IMGS[f] ? IMGS[f].bmp : null; if (f && !img) return null;
  const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, 0);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img || makeStoneCanvas(st)); gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.REPEAT);
  const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return texCache[key] = t;
}
function drawBuf(vb, nb, ib, n, it32, off, rot) {
  gl.uniform2f(loc.uRot, Math.cos(rot || 0), Math.sin(rot || 0));
  gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.enableVertexAttribArray(loc.aPos); gl.vertexAttribPointer(loc.aPos, 3, gl.FLOAT, false, 0, 0);
  gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.enableVertexAttribArray(loc.aNor); gl.vertexAttribPointer(loc.aNor, 3, gl.BYTE, true, 0, 0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.uniform3fv(loc.uOff, off); gl.drawElements(gl.TRIANGLES, n, it32 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT, 0);
}
let shadowTex = null, deckTex = null, shadowBuf = null; const SCENE = { floor: 'deck', walls: false, garden: true, sky: [.9, .9, .92] }; let wallBuf = null;
function mkTex(c, rep) { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); const w = rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, w); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, w); const ext = gl.getExtension('EXT_texture_filter_anisotropic'); if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; }
function makeShadowCanvas() { const c = el('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); const g = x.createRadialGradient(64, 64, 20, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(.55, 'rgba(0,0,0,.75)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return c; }
function makeDeckCanvas() { const N = 512, c = el('canvas'); c.width = c.height = N; const x = c.getContext('2d'), R = rng(77); const bw = N / 4;
  for (let i = 0; i < 4; i++) { const b = 128 + R() * 40; x.fillStyle = `rgb(${b + 20},${b - 5},${b - 40})`; x.fillRect(0, i * bw, N, bw);
    for (let k = 0; k < 90; k++) { x.globalAlpha = .10 + R() * .1; x.strokeStyle = R() < .5 ? '#3b2a1a' : '#c9a77c'; x.lineWidth = .6 + R(); const y = i * bw + R() * bw; x.beginPath(); x.moveTo(R() * N, y); x.lineTo(R() * N, y + (R() - .5) * 3); x.stroke(); }
    x.globalAlpha = .9; x.fillStyle = '#1d140c'; x.fillRect(0, i * bw, N, 3); }
  x.globalAlpha = 1; return c; }
function drawScene(VP, eye, flat) {
  const L = layout(), st = steinObj();
  gl.useProgram(prog); gl.uniformMatrix4fv(loc.uVP, false, VP); gl.uniform3fv(loc.uCam, eye); gl.uniform1f(loc.uFlat, flat ? 1 : 0); gl.uniform1f(loc.uExp, SCENE.exposure || 1);
  if (!flat) {
    gl.uniform3f(loc.uCol, .62, .62, .64); gl.uniform1f(loc.uMet, 0); gl.uniform1f(loc.uRou, 1);
    if (SCENE.floor === 'deck') { deckTex = deckTex || mkTex(makeDeckCanvas(), true); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, deckTex); gl.uniform1i(loc.uTex, 0); gl.uniform1f(loc.uTexOn, 1); gl.uniform1f(loc.uTile, 1300); } else gl.uniform1f(loc.uTexOn, 0);
    drawBuf(floorBuf.pos, floorBuf.nrm, floorBuf.idx, 6, false, [0, 0, 0]);
    if (SCENE.walls) {
      wallBuf = wallBuf || { pos: gl.createBuffer(), nrm: gl.createBuffer(), idx: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 1, 2, 0, 2, 3])) };
      gl.uniform3f(loc.uCol, .60, .56, .50); gl.uniform1f(loc.uTexOn, 0); gl.uniform1f(loc.uMet, 0); gl.uniform1f(loc.uRou, 1);
      const quad = (v, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, wallBuf.pos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(v), gl.DYNAMIC_DRAW); gl.bindBuffer(gl.ARRAY_BUFFER, wallBuf.nrm); gl.bufferData(gl.ARRAY_BUFFER, new Int8Array([...n, ...n, ...n, ...n]), gl.DYNAMIC_DRAW); drawBuf(wallBuf.pos, wallBuf.nrm, wallBuf.idx, 6, false, [0, 0, 0]); };
      const bz = L.minz - 12, H = 2800, x0 = L.minx - 2500, x1 = L.ecke ? L.maxx + 12 : L.maxx + 2500, zE = L.ecke2 ? L.maxz + 12 : L.maxz + 2500;
      quad([x0, 0, bz, x1, 0, bz, x1, H, bz, x0, H, bz], [0, 0, 127]);
      if (L.ecke) { const wx = L.maxx + 12; quad([wx, 0, bz, wx, 0, zE, wx, H, zE, wx, H, bz], [-127, 0, 0]); if (L.ecke2) { const wz = L.maxz + 12; quad([x1, 0, wz, x0, 0, wz, x0, H, wz, x1, H, wz], [0, 0, -127]); } }
    }
    // weicher Bodenschatten je Cube
    shadowTex = shadowTex || mkTex(makeShadowCanvas(), false); shadowBuf = shadowBuf || { pos: gl.createBuffer(), nrm: mk(gl.ARRAY_BUFFER, new Int8Array([0, 127, 0, 0, 127, 0, 0, 127, 0, 0, 127, 0])), idx: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array([0, 2, 1, 0, 3, 2])) };
    gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false); gl.uniform1f(loc.uFlat, 2); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shadowTex); gl.uniform1i(loc.uTex, 0);
    for (const p of L.pl) { const hw = (p.rot ? p.c.d : p.c.w) / 2 + 260, hd = (p.rot ? p.c.w : p.c.d) / 2 + 260; gl.uniform4f(loc.uSh, p.xc, p.zc, hw * 2, hd * 2);
      gl.bindBuffer(gl.ARRAY_BUFFER, shadowBuf.pos); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([p.xc - hw, 1, p.zc - hd, p.xc + hw, 1, p.zc - hd, p.xc + hw, 1, p.zc + hd, p.xc - hw, 1, p.zc + hd]), gl.DYNAMIC_DRAW);
      drawBuf(shadowBuf.pos, shadowBuf.nrm, shadowBuf.idx, 6, false, [0, 0, 0]); }
    gl.depthMask(true); gl.disable(gl.BLEND); gl.uniform1f(loc.uFlat, 0);
  }
  for (const p of L.pl) {
    const m = MODELS[p.it.model]; if (!m) continue; ensureGL(m);
    for (const [g, d] of Object.entries(m.G)) {
      if (!visible(p.it, g)) continue; const mt = matOf(g);
      gl.uniform3fv(loc.uCol, mt.rgb); gl.uniform1f(loc.uMet, mt.m); gl.uniform1f(loc.uRou, mt.r);
      const tx = (mt.tex && !flat) ? stoneTex(st) : null; if (tx) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tx); gl.uniform1i(loc.uTex, 0); gl.uniform1f(loc.uTexOn, 1); gl.uniform1f(loc.uTile, st.tile || 500); } else { gl.uniform1f(loc.uTexOn, 0); if (mt.tex) gl.uniform3fv(loc.uCol, st.rgb); }
      drawBuf(d.vb, d.nb, d.ib, d.nt * 3, d.idx instanceof Uint32Array, [p.xc, 0, p.zc], p.rot);
    }
  }
}
function resize() { const d = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== (w * d | 0) || cv.height !== (h * d | 0)) { cv.width = w * d | 0; cv.height = h * d | 0; } }
function render() { needs = false; if (!gl || !prog) return; resize(); drawFrame(); }
function drawFrame() {
  const eye = [cam.tx + cam.dist * Math.cos(cam.pitch) * Math.sin(cam.yaw), cam.ty + cam.dist * Math.sin(cam.pitch), cam.tz + cam.dist * Math.cos(cam.pitch) * Math.cos(cam.yaw)];
  const P = M.persp(0.62, cv.width / cv.height, 100, 60000), V = M.look(eye, [cam.tx, cam.ty, cam.tz], [0, 1, 0]);
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(SCENE.sky[0], SCENE.sky[1], SCENE.sky[2], SCENE.garden ? 0 : 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  drawScene(M.mul(P, V), eye, false);
}
const want = () => { if (!needs) { needs = true; requestAnimationFrame(render); } };
function fitCam(view, quiet) {
  const L = layout(), W = Math.max(L.W, 900), H = Math.max(1000, ...L.pl.map(p => p.c.h));
  cam.tx = L.cx; cam.ty = H * .45; cam.tz = L.cz; cam.dist = (Math.max(W * 1.05, H * 1.7) / Math.tan(0.31) * .62 + L.maxD * .5) * (L.ecke ? 1.3 : 1);
  if (view === 'front') { cam.yaw = 0; cam.pitch = 0.08; } else if (view === 'top') { cam.yaw = 0; cam.pitch = 1.5; cam.dist *= 1.05; } else { cam.yaw = -0.55; cam.pitch = 0.45; }
  if (!quiet) want();
}
(function pointer() {
  const pts = new Map(); let pd = 0;
  cv.addEventListener('pointerdown', e => { cv.setPointerCapture(e.pointerId); pts.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; });
  cv.addEventListener('pointerup', e => pts.delete(e.pointerId)); cv.addEventListener('pointercancel', e => pts.delete(e.pointerId));
  cv.addEventListener('pointermove', e => {
    if (!pts.has(e.pointerId)) return; const o = pts.get(e.pointerId);
    if (pts.size === 1) { cam.yaw -= (e.clientX - o[0]) * .006; cam.pitch = Math.max(.02, Math.min(1.54, cam.pitch + (e.clientY - o[1]) * .006)); pts.set(e.pointerId, [e.clientX, e.clientY]); }
    else { const ids = [...pts.keys()], a = pts.get(ids[0]), b = pts.get(ids[1]); const d0 = Math.hypot(a[0] - b[0], a[1] - b[1]); pts.set(e.pointerId, [e.clientX, e.clientY]); const a2 = pts.get(ids[0]), b2 = pts.get(ids[1]); const d1 = Math.hypot(a2[0] - b2[0], a2[1] - b2[1]); if (d0 > 0) cam.dist = Math.max(600, Math.min(20000, cam.dist * d0 / d1)); }
    want();
  });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.dist = Math.max(600, Math.min(20000, cam.dist * Math.exp(e.deltaY * .001))); want(); }, { passive: false });
  window.addEventListener('resize', want);
})();

/* ---------- Layout (links → rechts) ---------- */
function layout() {
  const ci = items.findIndex(it => CAT[it.model].ecke), pl = [];
  if (ci < 0) {
    let x = 0, maxD = 0; items.forEach(it => { maxD = Math.max(maxD, CAT[it.model].d); });
    items.forEach(it => { const c = CAT[it.model]; pl.push({ it, c, x0: x, xc: x + c.w / 2, zc: -maxD / 2 + c.d / 2, rot: 0 }); x += c.w; });
    pl.forEach(p => { p.xc -= x / 2; p.x0 -= x / 2; });
    return { pl, W: x, maxD, cx: 0, cz: 0, minx: -x / 2, maxx: x / 2, minz: -maxD / 2, maxz: maxD / 2, ecke: false };
  }
  const C = CAT[items[ci].model], Wc = C.w, Dc = C.d, back = -Dc / 2, res = [];
  const c2 = items.findIndex((it, i) => i > ci && CAT[it.model].ecke);
  res[ci] = { it: items[ci], c: C, xc: 0, zc: 0, rot: 0 };
  let cx = -Wc / 2; for (let i = ci - 1; i >= 0; i--) { const c = CAT[items[i].model]; cx -= c.w; res[i] = { it: items[i], c, xc: cx + c.w / 2, zc: back + c.d / 2, rot: 0 }; }
  let cz = Dc / 2; const end1 = c2 < 0 ? items.length : c2;
  for (let i = ci + 1; i < end1; i++) { const c = CAT[items[i].model]; res[i] = { it: items[i], c, xc: Wc / 2 - c.d / 2, zc: cz + c.w / 2, rot: -Math.PI / 2 }; cz += c.w; }
  if (c2 >= 0) { /* zweite Ecke: U-Form, dritter Schenkel läuft nach links zurück */
    const C2 = CAT[items[c2].model], zc2 = cz + C2.d / 2; res[c2] = { it: items[c2], c: C2, xc: 0, zc: zc2, rot: -Math.PI / 2 };
    let x2 = -C2.w / 2; for (let i = c2 + 1; i < items.length; i++) { const c = CAT[items[i].model]; res[i] = { it: items[i], c, xc: x2 - c.w / 2, zc: zc2 + C2.d / 2 - c.d / 2, rot: -Math.PI }; x2 -= c.w; }
  }
  let minx = 1e9, maxx = -1e9, minz = 1e9, maxz = -1e9;
  res.forEach(p => { const q = Math.abs(Math.sin(p.rot || 0)) > .5, hw = q ? p.c.d / 2 : p.c.w / 2, hd = q ? p.c.w / 2 : p.c.d / 2; p.x0 = p.xc - hw; minx = Math.min(minx, p.xc - hw); maxx = Math.max(maxx, p.xc + hw); minz = Math.min(minz, p.zc - hd); maxz = Math.max(maxz, p.zc + hd); pl.push(p); });
  return { pl, W: Math.max(maxx - minx, maxz - minz), maxD: Dc, cx: (minx + maxx) / 2, cz: (minz + maxz) / 2, minx, maxx, minz, maxz, ecke: true, ecke2: c2 >= 0, legA: Wc / 2 - minx, legB: maxz + 0 - (-Dc / 2) };
}

/* Ecke: Preis des Standard-Cubes mit dem gewählten Gerät plus 900 € (brutto) */
const ECKE_REF = { egg: 'c800_bge_l', wok: 'c800_1ftl_bfw', arm: 'c800_1ftr_sp', tp: 'hot_table', zh: 'beer_cube' }, ECKE_AUF = 900;
function eckePreis(it) { const g = it.ger || {}; const k = Object.keys(ECKE_REF).find(x => g[x] && g[x] !== 'ohne'); return (CAT[k ? ECKE_REF[k] : 'c800_1ftr'].preis || 0) + ECKE_AUF; }
function priceItem(it) {
  const c = CAT[it.model], o = DB.optionen, f = farbeObj(), st = steinObj(), L = [];
  const add = (t, e) => L.push({ t, e: (typeof e === 'number' && e > 0 && /^Elektrik/.test(t)) ? Math.ceil(e / 10 - 1e-9) * 10 : e });
  add(c.familie + ' · ' + c.name + (c.code ? ' (' + c.code + ')' : ''), c.ecke ? eckePreis(it) : c.preis);
  add('Beschichtung Korpus ' + f.name + (f.kat ? ' (Kat. ' + f.kat + ')' : ''), f.kat ? o.beschichtung_korpus[f.kat] : null);
  const blech = f.kat ? o.beschichtung_blech[f.kat] : null;
  if (it.seite !== 'ohne') { const n = it.seite === 'beidseitig' ? 2 : 1; add('Seitenwand ' + OPT_LABEL.seite[it.seite], o.seitenwand[it.seite]); add('Beschichtung Seitenwand ×' + n, blech == null ? null : n * blech); }
  if (it.rueck !== 'ohne') { const k = (it.rueck === 'basic' && /Flammkraft/.test(c.familie)) ? 'basic_fk' : it.rueck; add('Rückwand ' + OPT_LABEL.rueck[it.rueck], o.rueckwand[k]); add('Beschichtung Rückwand', blech); }
  if (it.platte) { const ar = c.w * c.d / 640000, pr = st.preis[S.dicke][S.ober]; add('Arbeitsplatte ' + st.name + ' ' + (st.art === 'granit' ? 'Granit ' + S.dicke + ' mm ' + (S.ober === 'poliert' ? 'poliert' : 'gebürstet') : 'Keramik 20 mm') + ' · ' + c.w + '×' + c.d + ' mm', pr == null ? null : Math.round(pr * ar * 100) / 100); }
  if (it.zwischen !== 'ohne') { add('Zwischenboden ' + OPT_LABEL.zwischen[it.zwischen], o.zwischenboden[it.zwischen]); if (it.zwischen === 'alu' && f.kat) add('Beschichtung Zwischenboden', blech); }
  if (it.bodenp === 'natur') { add('Bodenplatte', o.bodenplatte.natur); if (f.kat) add('Beschichtung Bodenplatte', blech); }
  if (it.deckb === 'natur') { add('Deckblech', o.deckblech.natur); if (f.kat) add('Beschichtung Deckblech', blech); }
  add('Aufstellung ' + OPT_LABEL.aufst[it.aufst] + (it.aufst === 'fuesse' ? ' (inklusive)' : ''), o.aufstellung[it.aufst]);
  if (it.elektrik !== 'ohne') {
    const pw = items.filter(x => x.elektrik !== 'ohne'), first = pw[0] === it;
    if (first) add('Elektrik: Grundanschluss (Zuleitung mit Stecker)', o.elektrik_grund); else add('Elektrik: Verbindung zum vorherigen Strom-Cube', o.elektrik_verb);
    add('Elektrik im Cube: ' + OPT_LABEL.elektrik[it.elektrik], o.elektrik[it.elektrik]);
  }
  (c.geraete || []).forEach(g => { const s = (it.ger || {})[g.key] || 'ohne', op = g.opts.find(x => x.id === s); if (op && op.id !== 'ohne') { add(g.label + ': ' + op.name, op.preis); L[L.length - 1].g = 1; } });
  if (it.text) add('Sonderwunsch / Gerät: ' + it.text, null);
  return L;
}
function totals() {
  let sum = 0, open = false; const per = items.map(it => { const L = priceItem(it); let s = 0; L.forEach(l => { if (l.e == null) open = true; else s += l.e; }); sum += s; return { L, s }; });
  const rab = Math.max(0, parseFloat($('#fRabatt').value) || 0), disc = Math.round(sum * rab) / 100;
  return { per, sum, rab, disc, total: sum - disc, open };
}

/* ---------- UI ---------- */
const zwbOk = c => ['Basic Cube', 'Fronts'].includes(c.familie) || ['c800_bge_l', 'c900_bge_l', 'c800t_bge_l'].includes(c.id);
function buildCatalog() {
  const box = $('#catList'); box.innerHTML = ''; const fam = {};
  DB.cubes.filter(c => !c.hidden).forEach(c => { (fam[c.kat] = fam[c.kat] || []).push(c); });
  const order = ['Ecke', 'Basic', 'Flügeltüren', 'Spülbecken', 'Schubkasten', 'Grill', 'Einbaugerät', 'Sondercubes'];
  Object.keys(fam).sort((a, b) => order.indexOf(a) - order.indexOf(b)).forEach(k => {
    box.appendChild(el('div', { className: 'fam' }, k === 'Ecke' ? 'Winkelküche · Ecke (bis zu 2 für U-Form)' : k));
    if (k === 'Sondercubes') box.appendChild(el('p', { className: 'hint' }, 'Sondercubes sind keine Standardprodukte. Preis und Lieferzeit werden vor der Auftragsbestätigung neu geprüft.'));
    fam[k].forEach(c => { const b = el('button', { className: 'cat' }, `<img class="th" src="img/cube_${c.id}.jpg" alt=""><span class="t">${c.name}<small>${c.w} × ${c.d} × ${c.h} mm${c.code ? ' · ' + c.code : ''}</small></span><span class="p">${dot(c.id)}${c.sonder ? 'Sonder' : ''}${showP() ? (c.sonder ? ' · ' : '') + (c.preis ? 'ab ' + c.preis.toLocaleString('de-DE') + ' €' : 'Anfrage') : ''}</span>`); b.onclick = () => addItem(c.id); box.appendChild(b); });
  });
}
function fillSelects() {
  const o = DB.optionen;
  $('#selFarbe').innerHTML = o.farben.map(f => `<option value="${f.id}">${f.name}${f.kat ? ' · Kat. ' + f.kat : ''}</option>`).join('');
  $('#selFarbe').value = S.farbe;
  const grp = (t, a) => `<optgroup label="${t}">${a.map(g => `<option value="${g.id}">${g.name}${g.kat ? ' · Kat. ' + g.kat : ''}</option>`).join('')}</optgroup>`;
  $('#selStein').innerHTML = grp('Granit (Preisliste)', o.granit.filter(g => g.preis)) + grp('Weitere Granite (Preis auf Anfrage)', o.granit.filter(g => !g.preis)) + grp('Keramik (20 mm)', o.keramik); $('#selStein').value = S.stein;
}
function opts(map, cur) { return Object.entries(map).map(([k, v]) => `<option value="${k}"${k === cur ? ' selected' : ''}>${v}</option>`).join(''); }
function slot(k) { /* Einfügepunkt k = vor Position k+1 (0 = ganz vorne) */
  const uidPrev = k === 0 ? 'START' : items[k - 1].uid, last = k === items.length, act = insAfter === uidPrev || (insAfter === null && last);
  const d = el('div', { className: 'slot' + (act ? ' act' : '') });
  const where = k === 0 ? 'ganz vorne' : last ? 'hinten' : 'hinter Position ' + k;
  const b = el('button', { type: 'button', title: 'Nächster Cube wird ' + where + ' eingefügt' }, '＋ <span>' + (act ? 'Cube hier einfügen (' + where + ')' : where) + '</span>');
  b.onclick = () => { insAfter = last ? null : uidPrev; toast('Der nächste Cube aus dem Katalog wird ' + where + ' eingefügt.'); renderItems(); const c = $('#catList'); if (c) c.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  d.appendChild(b);
  if (items.filter(i => CAT[i.model].ecke).length < 2 && items.length) { const e = el('button', { type: 'button', className: 'ecke', title: 'Ecke (1120 × 1120 mm) ' + where + ' einsetzen. Die Küche läuft danach rechtwinklig weiter (mit zwei Ecken als U).' }, '⌐ Ecke'); e.onclick = () => { insAfter = last ? null : uidPrev; addItem('ecke45'); }; d.appendChild(e); }
  return d;
}
function renderItems() {
  const box = $('#items'); box.innerHTML = '';
  if (items.length) box.appendChild(slot(0));
  items.forEach((it, i) => {
    const c = CAT[it.model], d = el('div', { className: 'item' + (it.open ? ' open' : '') });
    d.innerHTML = `<div class="ih"><span class="n">${i + 1}</span><span class="nm">${dot(c.id)}${c.name}<small>${c.w} × ${c.d} × ${c.h} mm</small></span><span class="ib"><button title="nach links">◀</button><button title="nach rechts">▶</button><button title="duplizieren">⧉</button><button title="entfernen">✕</button><button title="Nächsten Cube hinter diesen einfügen" class="insb">＋</button></span></div>
    <div class="opts">
     <label>Seitenwand<select data-k="seite">${opts(OPT_LABEL.seite, it.seite)}</select></label>
     <label>Rückwand${c.ecke ? ' (hinten und rechts, immer geschlossen)' : ''}<select data-k="rueck">${opts(c.ecke ? Object.fromEntries(Object.entries(OPT_LABEL.rueck).filter(e => e[0] !== 'ohne')) : OPT_LABEL.rueck, it.rueck)}</select></label>
     ${zwbOk(c) ? `<label>Zwischenboden<select data-k="zwischen">${opts(OPT_LABEL.zwischen, it.zwischen)}</select></label>` : ''}
     ${(c.geraete || []).filter(g => !devKeys(c).some(d => d.key === g.key) || (g.key !== 'nest' && g.opts.filter(o => o.id !== 'ohne').length > 1)).map(g => `<label>${g.label}<select data-g="${g.key}">${g.opts.filter(o => c.ecke || !devKeys(c).some(d => d.key === g.key) || o.id !== 'ohne').map(o => `<option value="${o.id}"${((it.ger || {})[g.key] || 'ohne') === o.id ? ' selected' : ''}>${o.name}${o.preis && showP() ? ' · ' + o.preis.toLocaleString('de-DE') + ' €' : ''}</option>`).join('')}</select></label>`).join('')}
     <label>Bodenplatte<select data-k="bodenp">${opts({ ohne: 'ohne', natur: 'mit Bodenplatte' }, it.bodenp)}</select></label>
     <label>Deckblech<select data-k="deckb">${opts({ ohne: 'ohne', natur: 'mit Deckblech (auf Anfrage)' }, it.deckb)}</select></label>
     <label>Aufstellung<select data-k="aufst">${opts(OPT_LABEL.aufst, it.aufst)}</select></label>
     <label>Strom / Steckdosen<select data-k="elektrik">${opts(OPT_LABEL.elektrik, it.elektrik)}</select></label>
     <label>Arbeitsplatte<select data-k="platte"><option value="1"${it.platte ? ' selected' : ''}>ja</option><option value="0"${it.platte ? '' : ' selected'}>nein</option></select></label>
     <label class="full">Sonderwunsch / Gerät / Hinweis<input data-k="text" value="${(it.text || '').replace(/"/g, '&quot;')}" placeholder="z. B. Spüle Grohe K700, Armatur …"></label></div>`;
    d.querySelector('.ih').onclick = e => { if (e.target.closest('.ib') || e.target.closest('.ii')) return; it.open = !it.open; d.classList.toggle('open', it.open); };
    const bs = d.querySelectorAll('.ib button');
    bs[0].onclick = () => move(i, -1); bs[1].onclick = () => move(i, 1); bs[2].onclick = () => { items.splice(i + 1, 0, { ...it, ger: { ...(it.ger || {}) }, uid: uidc++ }); refresh(); }; bs[3].onclick = () => { items.splice(i, 1); refresh(); };
    if (insAfter === it.uid) { d.classList.add('insafter'); bs[4].classList.add('on'); }
    bs[4].onclick = () => { insAfter = insAfter === it.uid ? null : it.uid; toast(insAfter === null ? 'Neue Cubes werden rechts angehängt.' : 'Der nächste Cube wird hinter Position ' + (i + 1) + ' eingefügt.'); renderItems(); };
    d.querySelectorAll('[data-g]').forEach(s => s.onchange = () => { it.ger = it.ger || {}; it.ger[s.dataset.g] = s.value; devFixNest(it); renderSum(); if (CAT[it.model].ecke) eckeDevices(it); });
    d.querySelectorAll('[data-k]').forEach(s => s.onchange = s.oninput = () => { const k = s.dataset.k; it[k] = k === 'platte' ? s.value === '1' : s.value; if (k === 'seite') autoSides = false; if (k !== 'text') { renderSum(); want(); } else renderSum(); });
    const nmEl = d.querySelector('.nm'); if (nmEl && window.kcInfoCube) { const nb = el('button', { className: 'ii ni', type: 'button', title: 'Details zu diesem Cube' }, 'i'); nb.onclick = e => { e.preventDefault(); window.kcInfoCube(c, it); }; nmEl.firstChild.after(nb); }
    d.querySelectorAll('select[data-k]').forEach(sel => { const k = sel.dataset.k, kk = { seite: 'seite', rueck: 'rueck', zwischen: 'zwischen', aufst: 'aufst', elektrik: 'elektrik', platte: 'platte', bodenp: 'bodenp', deckb: 'deckb' }[k]; if (!kk || !window.kcInfoOpt) return; const lb = sel.parentNode, ib = el('button', { className: 'ii', type: 'button', title: 'Mehr dazu' }, 'i'); ib.onclick = e => { e.preventDefault(); e.stopPropagation(); window.kcInfoOpt(kk); }; lb.insertBefore(ib, sel); });
    box.appendChild(d);
    box.appendChild(slot(i + 1));
  });
}
function renderSum() {
  const t = totals(), L = layout();
  $('#dims').textContent = !items.length ? '' : (L.ecke2 ? `U-Küche: ${Math.round(L.maxx - L.minx)} × ${Math.round(L.maxz - L.minz)} mm · ${items.length} Cubes` : L.ecke ? `Winkelküche: Schenkel hinten ${Math.round(L.maxx - L.minx)} mm, Schenkel rechts ${Math.round(L.maxz - L.minz)} mm · ${items.length} Cubes` : `Gesamt ${Math.round(L.W)} mm breit · ${items.length} Cube${items.length > 1 ? 's' : ''}`);
  let h = ''; t.per.forEach((p, i) => { const id = items[i].model; h += `<div class="l"><span>${dot(id)}${i + 1} · ${CAT[id].name}</span>${showP() ? `<span>${eur(p.s)}</span>` : ''}</div>`; });
  if (showP()) {
    if (t.disc) h += `<div class="l"><span>Rabatt ${t.rab} %</span><span>− ${eur(t.disc)}</span></div>`;
    h += `<div class="l t"><span>Summe inkl. MwSt.</span><span>${eur(t.total)}</span></div>`;
    if (t.open) h += '<div class="warn" style="margin:6px 0 0">Positionen „auf Anfrage“ sind nicht enthalten.</div>';
  } else h += '<p class="hint" style="margin:8px 0 0">Ihr persönliches Angebot mit allen Preisen erhalten Sie, sobald Sie unten Ihre E-Mail-Adresse angeben.</p>';
  if (INTERN) { const c = { rot: 0, orange: 0, gruen: 0 }; items.forEach(i => { const a = AMPEL[bid(i.model)]; if (a) c[a.status]++; }); h += `<div class="amplg"><i class="amp rot"></i>${c.rot} rot <i class="amp orange"></i>${c.orange} orange <i class="amp gruen"></i>${c.gruen} grün <small>(Beschaffungsstatus je Cube, Details beim Punkt)</small></div>`; }
  if (items.some(i => CAT[i.model].sonder)) h += '<div class="warn" style="margin:6px 0 0">Enthält Sondercubes: Preis und Lieferzeit werden vor Auftragsbestätigung neu geprüft.</div>';
  $('#sum').innerHTML = items.length ? h : '<p class="hint">Noch keine Cubes gewählt.</p>';
  $('#btnUsdz').disabled = $('#btnPrint').disabled = $('#btnSend').disabled = $('#btnMail').disabled = $('#btnSave').disabled = $('#btnText').disabled = !items.length;
}
function move(i, d) { const j = i + d; if (j < 0 || j >= items.length) return; [items[i], items[j]] = [items[j], items[i]]; refresh(); }
let autoSides = true, lastSig = '';
function applySides() {
  items.forEach(i => i.seite = 'ohne'); if (!items.length) return;
  const e = items.findIndex(i => CAT[i.model].ecke);
  if (items.length === 1 && e < 0) { items[0].seite = 'beidseitig'; return; }
  if (e !== 0 && !CAT[items[0].model].ecke) items[0].seite = 'links';
  const last = items[items.length - 1]; if (!CAT[last.model].ecke) last.seite = last === items[0] ? 'beidseitig' : 'rechts';
  /* Neben einem Basic (ohne eigene Seitenwand zum Nachbarn) bekommt der Nachbar-Cube auf dieser Seite eine Seitenwand, sonst sieht man Einbauten (z. B. Spülbecken mit Ablauf) */
  const add = (it, side) => { if (CAT[it.model].ecke || it.model === 'basic') return; it.seite = it.seite === 'ohne' ? side : it.seite === side ? side : 'beidseitig'; };
  for (let k = 0; k < items.length - 1; k++) { const a = items[k], b = items[k + 1]; if (a.model === 'basic' && b.model !== 'basic') add(b, 'links'); if (b.model === 'basic' && a.model !== 'basic') add(a, 'rechts'); }
}
function refresh() { items.forEach(it => { if (CAT[it.model].ecke) eckeDevices(it); }); const sig = items.map(i => i.uid).join(','); if (autoSides && sig !== lastSig) applySides(); lastSig = sig; renderItems(); renderSum(); want(); }
let insAfter = null;
async function addItem(id) {
  if (CAT[id].ecke) { const n = items.filter(i => CAT[i.model].ecke).length; if (n >= 2) { toast('Mehr als zwei Ecken (U-Form) sind nicht möglich.'); return; } id = items.some(i => i.model === 'ecke45') ? 'ecke45b' : 'ecke45'; }
  try { $('#loading').style.display = 'flex'; $('#loading').textContent = 'Lade Modell …'; await loadModel(id); }
  catch (e) { toast('Fehler: ' + e.message); $('#loading').style.display = 'none'; return; }
  $('#loading').style.display = 'none';
  const c = CAT[id];
  items.forEach(x => x.open = false);
  items.push({ open: true, uid: uidc++, model: id, seite: 'ohne', rueck: c.ecke ? 'basic' : c.groups.includes('rueck') ? 'logo' : 'ohne', zwischen: (id === 'basic' || ['Basic Cube', 'Fronts'].includes(c.familie)) ? 'alu' : 'ohne', aufst: 'fuesse', bodenp: 'ohne', deckb: 'ohne', elektrik: 'ohne', platte: !!c.platte, text: '', ger: devDefault(c) });
  if (insAfter !== null) { const nw = items.pop(), j = insAfter === 'START' ? -2 : items.findIndex(x => x.uid === insAfter); if (j === -2) { items.unshift(nw); insAfter = nw.uid; } else if (j >= 0) { items.splice(j + 1, 0, nw); insAfter = nw.uid; } else { items.push(nw); insAfter = null; } }
  if (items.length === 1 || items.length === 2) fitCam('iso'); else fitCam();
  refresh();
  if (['hot_table', 'cool_cube', 'beer_cube'].includes(id)) toast('Empfehlung: Elektrik im Cube wählen. Ohne Elektrik wäre nur eine Kabeltrommel möglich, das sieht weniger schön aus.', 7000);
}

/* ---------- ZIP / CRC ---------- */
const CRCT = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
function crc32(u) { let c = 0xFFFFFFFF; for (let i = 0; i < u.length; i++) c = CRCT[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
function zip64(entries) {
  const enc = new TextEncoder(), parts = [], cds = []; let off = 0;
  for (const [name, data] of entries) {
    const nb = enc.encode(name), base = 30 + nb.length; let pad = (64 - ((off + base) % 64)) % 64; if (pad > 0 && pad < 4) pad += 64;
    const crc = crc32(data), h = new DataView(new ArrayBuffer(30 + nb.length + pad));
    h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(10, 0, true); h.setUint16(12, 0x21, true); h.setUint32(14, crc, true); h.setUint32(18, data.length, true); h.setUint32(22, data.length, true); h.setUint16(26, nb.length, true); h.setUint16(28, pad, true);
    new Uint8Array(h.buffer).set(nb, 30); if (pad) { h.setUint16(30 + nb.length, 0x1986, true); h.setUint16(32 + nb.length, pad - 4, true); }
    parts.push(new Uint8Array(h.buffer), data); cds.push([nb, crc, data.length, off]); off += h.byteLength + data.length;
  }
  const cs = off; for (const [nb, crc, ln, o] of cds) {
    const d = new DataView(new ArrayBuffer(46 + nb.length)); d.setUint32(0, 0x02014b50, true); d.setUint16(4, 20, true); d.setUint16(6, 20, true); d.setUint16(14, 0x21, true); d.setUint32(16, crc, true); d.setUint32(20, ln, true); d.setUint32(24, ln, true); d.setUint16(28, nb.length, true); d.setUint32(42, o, true);
    new Uint8Array(d.buffer).set(nb, 46); parts.push(new Uint8Array(d.buffer)); off += d.byteLength;
  }
  const e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, cds.length, true); e.setUint16(10, cds.length, true); e.setUint32(12, off - cs, true); e.setUint32(16, cs, true); parts.push(new Uint8Array(e.buffer));
  return new Blob(parts, { type: 'model/vnd.usdz+zip' });
}

/* ---------- USDZ ---------- */
const USD_HEAD = `#usda 1.0
(
    defaultPrim = "KitchenCube"
    metersPerUnit = 1
    upAxis = "Y"
    startTimeCode = 0
    endTimeCode = 1
    timeCodesPerSecond = 100
    framesPerSecond = 100
    preferredIblVersion = 1
)

def Xform "KitchenCube"
{
    def Scope "Scenes" (
            kind = "sceneLibrary"
        )
    {
        def Xform "Scene" (
            customData = {
                bool preliminary_collidesWithEnvironment = 0
                string sceneName = "Scene"
            }
        )
        {
            token preliminary:anchoring:type = "plane"
            token preliminary:planeAnchoring:alignment = "horizontal"

`;
function vec3list(a, dec) { const o = new Array(a.length / 3); for (let i = 0, j = 0; i < a.length; i += 3, j++) o[j] = '(' + a[i].toFixed(dec) + ',' + a[i + 1].toFixed(dec) + ',' + a[i + 2].toFixed(dec) + ')'; return '[' + o.join(',') + ']'; }
async function buildUsdz() {
  for (const it of items) await eckeDevices(it);
  busy(true, 'USDZ wird erzeugt …', 0.02); await tick();
  const L = layout(), st = steinObj(), buckets = {};
  for (const p of L.pl) {
    const m = MODELS[p.it.model], cr = Math.cos(p.rot || 0), sr = Math.sin(p.rot || 0);
    for (const [g, d] of Object.entries(m.G)) {
      if (!visible(p.it, g)) continue; const mt = matOf(g); const b = buckets[mt.key] = buckets[mt.key] || { mt, P: [], N: [], T: [], nv: 0, nt: 0 };
      const P = new Float32Array(d.nv * 3); for (let i = 0; i < d.nv; i++) { const x = d.pos[i * 3], z = d.pos[i * 3 + 2]; P[i * 3] = (x * cr + z * sr + p.xc) * .001; P[i * 3 + 1] = d.pos[i * 3 + 1] * .001; P[i * 3 + 2] = (-x * sr + z * cr + p.zc) * .001; }
      const N = new Float32Array(d.nv * 3); for (let i = 0; i < d.nv; i++) { const nx = d.nrm[i * 3] / 127, nz = d.nrm[i * 3 + 2] / 127; N[i * 3] = nx * cr + nz * sr; N[i * 3 + 1] = d.nrm[i * 3 + 1] / 127; N[i * 3 + 2] = -nx * sr + nz * cr; }
      b.P.push(P); b.N.push(N); b.T.push([d.idx, b.nv]); b.nv += d.nv; b.nt += d.nt;
    }
  }
  const out = [USD_HEAD], keys = Object.keys(buckets); let k = 0; const srcImg = await stoneSource(st); const TEXNAME = srcImg ? 'Arbeitsplatte.jpg' : 'Arbeitsplatte.png';
  for (const key of keys) {
    const b = buckets[key]; busy(true, null, 0.05 + 0.6 * (k++ / keys.length)); await tick();
    const P = new Float32Array(b.nv * 3), N = new Float32Array(b.nv * 3); let o = 0; b.P.forEach(a => { P.set(a, o); o += a.length; }); o = 0; b.N.forEach(a => { N.set(a, o); o += a.length; });
    const idx = new Array(b.nt * 3); let q = 0; for (const [ix, base] of b.T) for (let i = 0; i < ix.length; i++) idx[q++] = ix[i] + base;
    let stLine = '';
    if (b.mt.tex) { const uv = new Float32Array(b.nv * 2); for (let i = 0; i < b.nv; i++) { const nx = Math.abs(N[i * 3]), ny = Math.abs(N[i * 3 + 1]), nz = Math.abs(N[i * 3 + 2]); let u, v; if (ny > nx && ny > nz) { u = P[i * 3]; v = P[i * 3 + 2]; } else if (nx > nz) { u = P[i * 3 + 2]; v = P[i * 3 + 1]; } else { u = P[i * 3]; v = P[i * 3 + 1]; } uv[i * 2] = u * 1000 / (st.tile || 500); uv[i * 2 + 1] = v * 1000 / (st.tile || 500); }
      const s = new Array(b.nv); for (let i = 0; i < b.nv; i++) s[i] = '(' + uv[i * 2].toFixed(4) + ',' + uv[i * 2 + 1].toFixed(4) + ')'; stLine = `                texCoord2f[] primvars:st = [${s.join(',')}] (\n                    interpolation = "vertex"\n                )\n`; }
    out.push(`            def Mesh "${key}" (
                prepend apiSchemas = ["MaterialBindingAPI"]
            )
            {
                int[] faceVertexCounts = [${new Array(b.nt).fill(3).join(',')}]
                int[] faceVertexIndices = [${idx.join(',')}]
                rel material:binding = </Mat/${key}>
                normal3f[] normals = ${vec3list(N, 3)} (
                    interpolation = "vertex"
                )
                point3f[] points = ${vec3list(P, 5)}
${stLine}                uniform token subdivisionScheme = "none"
            }
`);
  }
  out.push('        }\n    }\n}\ndef Scope "Mat"\n{\n');
  const f = n => (+n).toString();
  for (const key of keys) {
    const mt = buckets[key].mt, tex = !!mt.tex, rr = tex ? mt.r : mt.r;
    out.push(`    def Material "${key}" {
        def Shader "PreviewSurface" (
            sdrMetadata = {token role = "surface"}
        ){
            uniform token info:id = "UsdPreviewSurface"
            token outputs:surface
            int inputs:useSpecularWorkflow = 0
            ${tex ? 'color3f inputs:diffuseColor.connect = </Mat/' + key + '/T_diffuse.outputs:rgb>' : 'color3f inputs:diffuseColor = (' + mt.rgb.map(v => v.toFixed(4)).join(',') + ')'}
            float inputs:opacity = 1
            float inputs:metallic = ${f(tex ? 0 : mt.m)}
            float inputs:roughness = ${f(rr)}
            color3f inputs:emissiveColor = (0,0,0)
            float inputs:clearcoat = ${tex ? (S.ober === 'poliert' ? 0.25 : 0.05) : 0}
            float inputs:clearcoatRoughness = 0.15
            float inputs:ior = 1.333
        }
        token outputs:surface.connect = </Mat/${key}/PreviewSurface.outputs:surface>
${tex ? `        string inputs:frame:stPrimvarName = "st"

        def Shader "T_diffuse"(
                sdrMetadata = {token role = "texture"}
        ){
            uniform token info:id = "UsdUVTexture"
            float4 inputs:fallback = (0.5,0.5,0.5,1.0)
            asset inputs:file = @textures/${TEXNAME}@
            float2 inputs:st.connect = </Mat/${key}/uvReader_st.outputs:result>
            token inputs:sourceColorSpace = "sRGB"
            float4 inputs:scale = (1,1,1,1)
            float4 inputs:bias = (0,0,0,0)
            token inputs:wrapS = "repeat"
            token inputs:wrapT = "repeat"
            float3 outputs:rgb
            float outputs:a
        }

        def Shader "uvReader_st"{
            uniform token info:id = "UsdPrimvarReader_float2"
            string inputs:varname.connect = </Mat/${key}.inputs:frame:stPrimvarName>
            float2 inputs:fallback = (0.0, 0.0)
            float2 outputs:result
        }
` : ''}    }
`);
  }
  out.push('}\n');
  busy(true, 'Archiv wird gepackt …', 0.75); await tick();
  const usda = new TextEncoder().encode(out.join('')); const entries = [['model.usda', usda]];
  if (buckets.Arbeitsplatte) {
    let png;
    if (srcImg) png = new Uint8Array(await srcImg.blob.arrayBuffer()); else png = new Uint8Array(await new Promise(r => makeStoneCanvas(st).toBlob(b => b.arrayBuffer().then(r), 'image/png')));
    entries.push(['textures/' + TEXNAME, png]);
  }
  const blob = zip64(entries); busy(false); return blob;
}
const fname = ext => { const base = ($('#fKunde').value || 'Kueche').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^A-Za-z0-9._-]+/g, '_').slice(0, 40); return 'Kitchencube_' + base + '_' + new Date().toISOString().slice(0, 10) + ext; };
async function doUsdz() {
  if (CFG.vorschau) { toast('Vorschau-Modus: AR-Datei und Angebots-PDF gibt es in der Version auf Ihrer Domain.', 7000); return; }
  sendConfig('usdz');
  try {
    const blob = await buildUsdz(), url = URL.createObjectURL(blob), name = fname('.usdz'), mb = (blob.size / 1e6).toFixed(1);
    const file = new File([blob], name, { type: 'model/vnd.usdz+zip' });
    const can = navigator.canShare && navigator.canShare({ files: [file] });
    $('#busy').style.display = 'flex';
    $('#busy').innerHTML = `<div style="max-width:420px"><b>AR-Datei fertig (${mb} MB)</b><p style="font-size:13px">${items.length} Cube(s), von links nach rechts aufgestellt. <br><b>iPhone/iPad:</b> Datei in <i>Dateien</i> sichern und dort antippen – dann „AR“ → Küche in den Raum stellen.</p>
    <div class="row"><a id="dl" href="${url}" download="${name}"><button class="primary">Herunterladen</button></a>${can ? '<button id="sh">In Dateien sichern / teilen</button>' : ''}<button id="cl">Schließen</button></div></div>`;
    $('#cl').onclick = () => busy(false); if (can) $('#sh').onclick = () => navigator.share({ files: [file], title: name }).catch(() => { });
  } catch (e) { busy(false); toast('USDZ-Fehler: ' + e.message, 8000); console.error(e); }
}

/* ---------- Angebot + Zeichnung (Druck / PDF) ---------- */
function renderView(view, L, px) { // flache Ansicht aus dem 3D-Modell
  const H = Math.max(...L.pl.map(p => p.c.h)), m = 120; let w, h, VP, eye, tgt, up;
  if (view === 'front') { w = L.W + 2 * m; h = H + 2 * m * .6; tgt = [0, H / 2, 0]; eye = [0, H / 2, 1e5]; up = [0, 1, 0]; }
  else { w = L.W + 2 * m; h = L.maxD + 2 * m; tgt = [0, 0, 0]; eye = [0, 1e5, 0]; up = [0, 0, -1]; }
  const W = Math.round(w * px), Hh = Math.round(h * px); cv.width = W; cv.height = Hh; gl.viewport(0, 0, W, Hh);
  gl.clearColor(1, 1, 1, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  VP = M.mul(M.ortho(-w / 2, w / 2, -h / 2, h / 2, 1, 3e5), M.look(eye, tgt, up)); drawScene(VP, eye, true);
  return { url: cv.toDataURL('image/png'), w, h, m, px, tgt };
}
function dimSvg(view, L, r) {
  const sx = x => (x + r.w / 2) , H = Math.max(...L.pl.map(p => p.c.h)); let s = '';
  const sy = view === 'front' ? (y => r.h / 2 - (y - H / 2)) : (z => r.h / 2 + z);
  const f = Math.max(26, L.W / 60);
  const line = (x1, y1, x2, y2, c = '#222', w = 2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="${w}"/>`;
  const txt = (x, y, t, a = 'middle', sz = f, fill = '#222') => `<text x="${x}" y="${y}" font-size="${sz}" text-anchor="${a}" fill="${fill}" font-family="Arial">${t}</text>`;
  L.pl.forEach((p, i) => {
    const x0 = sx(p.x0), x1 = sx(p.x0 + p.c.w);
    if (view === 'front') { s += `<rect x="${x0}" y="${sy(p.c.h)}" width="${p.c.w}" height="${p.c.h}" fill="none" stroke="#222" stroke-width="2.5"/>`; s += `<circle cx="${(x0 + x1) / 2}" cy="${sy(p.c.h) + f * 1.2}" r="${f * .8}" fill="#F9C623" stroke="#222"/>` + txt((x0 + x1) / 2, sy(p.c.h) + f * 1.2 + f * .35, i + 1, 'middle', f); }
    else { const z0 = p.zc - p.c.d / 2, z1 = p.zc + p.c.d / 2; s += `<rect x="${x0}" y="${sy(z0)}" width="${p.c.w}" height="${p.c.d}" fill="none" stroke="#222" stroke-width="2.5"/>`; s += `<circle cx="${(x0 + x1) / 2}" cy="${(sy(z0) + sy(z1)) / 2}" r="${f * .8}" fill="#F9C623" stroke="#222"/>` + txt((x0 + x1) / 2, (sy(z0) + sy(z1)) / 2 + f * .35, i + 1, 'middle', f); }
  });
  const yb = view === 'front' ? sy(0) + f * 2.2 : sy(L.maxD / 2) + f * 2.2;
  L.pl.forEach(p => { const x0 = sx(p.x0), x1 = sx(p.x0 + p.c.w); s += line(x0, yb - f * .5, x0, yb + f * .5) + line(x0, yb, x1, yb) + line(x1, yb - f * .5, x1, yb + f * .5) + txt((x0 + x1) / 2, yb - f * .3, p.c.w); });
  const yt = yb + f * 2.4; s += line(sx(-L.W / 2), yt, sx(L.W / 2), yt) + line(sx(-L.W / 2), yt - f * .5, sx(-L.W / 2), yt + f * .5) + line(sx(L.W / 2), yt - f * .5, sx(L.W / 2), yt + f * .5) + txt(sx(0), yt - f * .3, 'Gesamt ' + Math.round(L.W) + ' mm', 'middle', f * 1.1);
  // Höhenmaß / Tiefenmaß rechts
  const xr = sx(L.W / 2) + f * 2.2; if (view === 'front') s += line(xr, sy(0), xr, sy(H)) + txt(xr + f * .4, sy(H / 2), 'H ' + Math.round(H), 'start'); else s += line(xr, sy(-L.maxD / 2), xr, sy(L.maxD / 2)) + txt(xr + f * .4, sy(0), 'T ' + Math.round(L.maxD), 'start');
  return `<svg viewBox="0 0 ${r.w} ${r.h + f * 6}" style="width:100%;height:auto;border:1px solid #ccc;background:#fff"><image href="${r.url}" x="0" y="0" width="${r.w}" height="${r.h}"/>${s}</svg>`;
}
function checkComplete() { /* Luecken, die ein verbindliches Angebot verhindern */
  const t = totals(), out = [];
  items.forEach((it, i) => { const c = CAT[it.model];
    if (!c.preis && !c.ecke) out.push('Pos ' + (i + 1) + ': Cube ohne Preis (' + c.name + ')');
    if (c.sonder) out.push('Pos ' + (i + 1) + ': Sondercube, Preis und Lieferzeit werden geprüft (' + c.name + ')');
    if (it.text) out.push('Pos ' + (i + 1) + ': Sonderwunsch "' + it.text + '"');
  });
  t.per.forEach((p, i) => p.L.forEach(l => { if (l.e == null) out.push('Pos ' + (i + 1) + ': ohne Preis: ' + l.t); }));
  return out;
}
async function doPrint() {
  if (CFG.vorschau) { toast('Vorschau-Modus: AR-Datei und Angebots-PDF gibt es in der Version auf Ihrer Domain.', 7000); return; }
  if (!INTERN) { const m = $('#fMail').value.trim(); if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { toast('Bitte geben Sie unten Ihre E-Mail-Adresse an, dann erhalten Sie Ihr Angebot.', 6000); const dt = $('#fMail').closest('details'); if (dt) dt.open = true; $('#fMail').focus(); $('#fMail').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
    if (CFG.webhookUrl && CFG.einwilligungPflicht && !$('#fConsent').checked) { toast('Bitte zuerst die Einwilligung ankreuzen, damit wir Ihnen das Angebot zusenden dürfen.', 6000); $('#fConsent').focus(); return; } }
  if (!INTERN) { const ch = checkComplete(); if (ch.length) { toast('Wir müssen Ihre Konfiguration noch kurz prüfen, bevor wir Ihnen ein verbindliches Angebot machen. Wir melden uns schnellstmöglich.', 9000); try { await sendConfig('pruefung', false); } catch (e) { } return; } }
  busy(true, 'Ihr Angebot wird erstellt …', .3); await tick();
  try {
    const p0 = payload('angebot'), u8 = await makeAngebotPdf(p0), blob = new Blob([u8], { type: 'application/pdf' }), u = URL.createObjectURL(blob), a = el('a', { href: u, download: fname('.pdf') });
    document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 8000);
    sendConfig('angebot', false, pdfToB64(u8)); busy(false); toast('Ihr Angebot wurde als PDF erstellt.', 5000); return;
  } catch (e) { console.warn('PDF-Erstellung fehlgeschlagen, Druckansicht', e); }
  sendConfig('angebot');
  const L = layout(), t = totals(), f = farbeObj(), st = steinObj();
  let rf, rt; if (CFG.zeichnung) { const px = Math.min(1.0, 2200 / (L.W + 240)); cv.style.visibility = 'hidden'; rf = renderView('front', L, px); rt = renderView('top', L, px); cv.style.visibility = ''; resize(); want(); }
  const date = new Date().toLocaleDateString('de-DE'), F = id => ($(id).value || '–').replace(/[<>&]/g, c => ({ '<': '&lt;', '>': '&gt;', '&': '&amp;' }[c])); 
  let rows = ''; t.per.forEach((p, i) => { const c = CAT[items[i].model]; const nd = p.L.filter(l => !l.g), dv = p.L.filter(l => l.g); [...nd, ...dv].forEach((l, j) => { rows += `<tr><td>${l.g ? (i + 1) + 'G' : (j ? '' : i + 1)}</td><td>${l.t}</td><td class="r">${eur(l.e)}</td></tr>`; }); });
  const bom = items.map((it, i) => { const c = CAT[it.model]; return `<tr><td>${i + 1}</td><td>${c.name}<br><span class="sub">${c.code || ''}</span></td><td>${c.w} × ${c.d} × ${c.h}</td><td>Seitenwand ${OPT_LABEL.seite[it.seite]}, Rückwand ${OPT_LABEL.rueck[it.rueck]}, Zwischenboden ${OPT_LABEL.zwischen[it.zwischen]}, ${OPT_LABEL.aufst[it.aufst]}, Elektrik ${it.elektrik}${it.platte ? '' : ', ohne Platte'}${it.text ? '<br>' + it.text : ''}</td></tr>`; }).join('');
  $('#print').innerHTML = `
<div class="pg"><h1><b>KITCHEN</b>CUBE · Angebot</h1>
 <div class="sub">Name: ${F('#fName')} · Firma: ${F('#fHaendler')} · Projekt: ${F('#fKunde')} · Datum: ${date}</div>
 <p class="sub">Korpus/Seiten/Rückwand: <b>${f.name}</b> · Arbeitsplatte: <b>${st.name}</b> (${st.art === 'granit' ? 'Granit ' + S.dicke + ' mm, ' + (S.ober === 'poliert' ? 'poliert' : 'gebürstet') : 'Keramik 20 mm'}) · Aufstellung von links nach rechts, Gesamtbreite ${Math.round(L.W)} mm</p>
 <table><tr><th>Pos.</th><th>Beschreibung</th><th class="r">Preis</th></tr>${rows}
 <tr><td></td><td>Zwischensumme</td><td class="r">${eur(t.sum)}</td></tr>${t.disc ? `<tr><td></td><td>Rabatt ${t.rab} %</td><td class="r">− ${eur(t.disc)}</td></tr>` : ''}
 <tr class="tot"><td></td><td>Angebotssumme inkl. MwSt.</td><td class="r">${eur(t.total)}</td></tr></table>
 ${t.open ? '<p class="note">Positionen „auf Anfrage“ sind in der Summe nicht enthalten.</p>' : ''}
 ${items.some(i => CAT[i.model].sonder) ? '<p class="note"><b>Sondercubes:</b> Für die gekennzeichneten Cubes werden Preis und Lieferzeit vor Auftragsbestätigung neu geprüft. Die genannten Preise sind unverbindlich.</p>' : ''}
 <p class="note">Alle Preise sind Endkundenpreise in Euro inklusive gesetzlicher Mehrwertsteuer. Preise gemäß hinterlegter Preisliste (Stand der Konfiguratorversion). Arbeitsplatten nach Fläche kalkuliert; Zuschnitt, Ausschnitte, Elektrik und Sonderwünsche auf Anfrage. Farb- und Steindarstellungen am Bildschirm/in AR sind Näherungen – verbindlich sind Farb- und Steinmuster. Änderungen vorbehalten.</p></div>
<div class="pg"><h1><b>KITCHEN</b>CUBE · Aufstellung</h1><div class="sub">Reihenfolge von links nach rechts · Maße in mm</div>
 ${CFG.zeichnung ? `<h3>Vorderansicht</h3>${dimSvg('front', L, rf)}<h3>Draufsicht</h3>${dimSvg('top', L, rt)}` : ''}
 <table><tr><th>Pos.</th><th>Cube</th><th>B × T × H</th><th>Ausführung</th></tr>${bom}</table>
 </div>`;
  busy(false);
  setTimeout(() => window.print(), 300);
}

function showThumb() { const st = steinObj(), im = $('#stoneThumb'); if (!im) return; const f = st.thumb; im.hidden = !f; if (f) im.src = 'data/' + f; $('#stoneNote').textContent = st.art === 'keramik' ? 'Keramik: Darstellung als Näherung, Musterbild fehlt noch.' : (st.probe ? 'Darstellung als Näherung, Musterfoto fehlt noch.' : (st.preis ? '' : 'Preis auf Anfrage.')); }

/* ---------- Konfigurationsdatei speichern / laden ---------- */
function showConfigText() {
  if (!items.length) return; const txt = JSON.stringify(payload('datei'));
  const ov = el('div', { style: 'position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:99;display:flex;align-items:center;justify-content:center;padding:16px' });
  ov.innerHTML = '<div style="background:#fff;border-radius:10px;max-width:640px;width:100%;padding:16px;display:grid;gap:10px"><b>Konfiguration als Text</b><span style="font-size:13px;color:#555">Alles markieren (Strg+A oder Cmd+A), kopieren (Strg+C) und im Chat einfügen.</span><textarea readonly style="height:240px;font:11px monospace;width:100%"></textarea><button class="primary" style="justify-self:end">Schließen</button></div>';
  document.body.appendChild(ov); const ta = ov.querySelector('textarea'); ta.value = txt; ta.focus(); ta.select(); ov.querySelector('button').onclick = () => ov.remove();
}
function saveConfig() {
  if (!items.length) return; const p = payload('datei'); p.anlass = 'datei';
  const blob = new Blob([JSON.stringify(p, null, 1)], { type: 'application/json' }), u = URL.createObjectURL(blob), a = el('a', { href: u, download: fname('.json') });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000); toast('Konfiguration gespeichert. Diese Datei können Sie uns senden.', 5000);
}

function mailAnfrage() {
  if (!items.length) return;
  const m = $('#fMail').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m)) { toast('Bitte geben Sie unten Ihre E-Mail-Adresse an, damit wir Ihnen antworten können.', 6000); const dt = $('#fMail').closest('details'); if (dt) dt.open = true; $('#fMail').focus(); $('#fMail').scrollIntoView({ block: 'center', behavior: 'smooth' }); return; }
  saveConfig();
  const p = payload('datei'), k = p.kontakt || {}, ku = p.kueche || {};
  const z = p.cubes.map(c => c.pos + '. ' + c.name + ' (' + c.b + ' mm) · Seitenwand ' + c.seitenwand + ', Rückwand ' + c.rueckwand).join('\n');
  const body = 'Guten Tag,\n\nich interessiere mich für diese Küche aus dem Kitchencube-Konfigurator:\n\n' + z + '\n\nFarbe: ' + ku.farbe + '\nArbeitsplatte: ' + ku.platte + '\nGesamtbreite: ' + ku.gesamtbreite_mm + ' mm\n\nName: ' + (k.name || '') + '\nE-Mail: ' + m + '\nOrt: ' + (k.ort || '') + '\n\nBitte senden Sie mir ein Angebot.\n\n(Die Konfigurationsdatei wurde soeben heruntergeladen. Bitte hier als Anhang einfügen.)';
  setTimeout(() => { location.href = 'mailto:' + (CFG.anfrageMail || 'info@kitchencube.shop') + '?subject=' + encodeURIComponent('Anfrage Konfigurator' + (k.name ? ': ' + k.name : '')) + '&body=' + encodeURIComponent(body); }, 700);
}
async function loadConfigFile(file) {
  let p; try { p = JSON.parse(await file.text()); } catch (e) { toast('Datei nicht lesbar.'); return; }
  if (!p || !Array.isArray(p.cubes) || !p.cubes.length) { toast('Keine Konfiguration in der Datei.'); return; }
  items.length = 0; insAfter = null; const k = p.kueche || {};
  if (k.farbe_id && DB.optionen.farben.some(f => f.id === k.farbe_id)) S.farbe = k.farbe_id; if (k.stein_id) S.stein = k.stein_id; if (k.platte_dicke_mm) S.dicke = k.platte_dicke_mm; if (k.oberflaeche) S.ober = k.oberflaeche;
  $('#selFarbe').value = S.farbe; $('#selStein').value = S.stein; $('#selDicke').value = String(S.dicke); $('#selOber').value = S.ober; $('#colCustom').hidden = S.farbe !== 'individuell';
  for (const c of p.cubes) { if (!CAT[c.id]) continue; await addItem(c.id); const it = items[items.length - 1];
    Object.assign(it, { seite: c.seitenwand, rueck: c.rueckwand, zwischen: c.zwischenboden, aufst: c.aufstellung, elektrik: c.elektrik, bodenp: c.bodenplatte || 'ohne', deckb: c.deckblech || 'ohne', platte: !!c.arbeitsplatte, text: c.hinweis || '', ger: { ...(c.geraete || {}) } }); }
  autoSides = false; await ensureStone(); showThumb(); refresh(); fitCam('iso'); toast('Konfiguration geladen.');
}
/* Fotos der Küche (3D-Ansicht und Draufsicht) für Angebot-PDF */
function snap(view, w, h) {
  try {
    const keep = { ...cam }, kw = cv.width, kh = cv.height, kg = SCENE.garden; SCENE.garden = false; fitCam(view, true); cam.dist *= view === 'top' ? 0.8 : 0.68; cv.width = w; cv.height = h; drawFrame();
    const url = cv.toDataURL('image/jpeg', 0.82); SCENE.garden = kg; Object.assign(cam, keep); cv.width = kw; cv.height = kh; want(); return url;
  } catch (e) { console.warn('snap', e); return null; }
}
/* ---------- Übermittlung an Kitchencube ---------- */
function payload(reason) {
  const p = payloadFull(reason);
  if (reason === 'datei' && !showP()) { const strip = o => { if (Array.isArray(o)) o.forEach(strip); else if (o && typeof o === 'object') for (const k of Object.keys(o)) { if (/preis|summe|_eur|^eur|rabatt|angebotssumme|auf_anfrage/i.test(k)) delete o[k]; else strip(o[k]); } }; strip(p); }
  return p;
}
function payloadFull(reason) {
  const t = totals(), L = layout(), f = farbeObj(), st = steinObj();
  return {
    version: 1, session: SESSION, zeit: new Date().toISOString(), anlass: reason, seite: location.href,
    kontakt: { name: $('#fName').value.trim(), email: $('#fMail').value.trim(), ort: $('#fOrt').value.trim(), firma: $('#fHaendler').value.trim(), projekt: $('#fKunde').value.trim(), telefon: ($('#fTel') || {}).value ? $('#fTel').value.trim() : '', montage: ($('#fMont') || {}).value || '' },
    kueche: { farbe_id: S.farbe, stein_id: st.id, farbe: f.name, farbe_kat: f.kat, farbe_rgb_individuell: f.id === 'individuell' ? S.custom : null, platte: st.name, platte_art: st.art, platte_dicke_mm: S.dicke, oberflaeche: S.ober, gesamtbreite_mm: Math.round(L.W) },
    beratung: window.WIZ_ANSWERS || null,
    cubes: items.map((it, i) => { const c = CAT[it.model]; return { pos: i + 1, id: bid(c.id), code: c.code, name: c.name, familie: c.familie, sonder: !!c.sonder, b: c.w, t: c.d, h: c.h, seitenwand: it.seite, rueckwand: it.rueck, zwischenboden: it.zwischen, geraete: it.ger || {}, aufstellung: it.aufst, elektrik: it.elektrik, bodenplatte: it.bodenp, deckblech: it.deckb, arbeitsplatte: it.platte, hinweis: it.text || '', positionen: t.per[i].L.map(l => ({ text: l.t, eur: l.e })), summe_eur: t.per[i].s }; }),
    kalkulation: reason === 'datei' ? undefined : t.per.map((p, i) => ({ pos: i + 1, id: bid(items[i].model), summe_eur: p.s, zeilen: p.L.map(l => ({ text: l.t, eur: l.e, geraet: !!l.g })) })),
    ampel: reason === 'datei' ? undefined : items.map((it, i) => ({ pos: i + 1, id: bid(it.model), status: (AMPEL[bid(it.model)] || {}).status || 'rot', gruende: (AMPEL[bid(it.model)] || {}).gruende || [] })),
    foto_iso: reason === 'datei' || !items.length ? undefined : snap('iso', 1200, 800), foto_top: reason === 'datei' || !items.length ? undefined : snap('top', 1000, 700),
    summe_eur: t.sum, rabatt_pct: t.rab, angebotssumme_eur: t.total, positionen_auf_anfrage: t.open, enthaelt_sondercubes: items.some(i => CAT[i.model].sonder)
  };
}
function pdfRows() {
  return items.map((it, i) => {
    const c = CAT[it.model], r = [['Farbe', farbeObj().name], ['Arbeitsplatte', it.platte ? steinObj().name + (steinObj().art === 'granit' ? ' Granit ' : ' Keramik ') + S.dicke + ' mm' : 'ohne'], ['Maße', c.w + ' x ' + c.d + ' x ' + c.h + ' mm'], ['Seitenwand', OPT_LABEL.seite[it.seite] || it.seite], ['Rückwand', OPT_LABEL.rueck[it.rueck] || it.rueck], ['Zwischenboden', OPT_LABEL.zwischen[it.zwischen] || it.zwischen], ['Aufstellung', OPT_LABEL.aufst[it.aufst] || it.aufst], ['Elektrik', OPT_LABEL.elektrik[it.elektrik] || it.elektrik]];
    if (it.bodenp && it.bodenp !== 'ohne') r.push(['Bodenplatte', OPT_LABEL.bodenplatte[it.bodenp] || it.bodenp]);
    (c.geraete || []).forEach(g => { const v = (it.ger || {})[g.key]; if (v && v !== 'ohne') { const o = g.opts.find(x => x.id === v); r.push([g.label, o ? o.name : v]); } });
    if (it.text) r.push(['Hinweis', it.text]); else if (c.hinweis) r.push(['Hinweis', c.hinweis]);
    return r;
  });
}
async function makeAngebotPdf(p) { const u8 = await buildAngebotPdf(p, pdfRows()); return u8; }
const sentKeys = new Set();
async function sendConfig(reason, manual, pdfB64) {
  if (!CFG.webhookUrl || !items.length) { if (manual) toast('Versand ist nicht eingerichtet.'); return false; }
  if (CFG.einwilligungPflicht && !$('#fConsent').checked) { if (manual) { toast('Bitte zuerst die Einwilligung zur Übermittlung ankreuzen.'); $('#fConsent').focus(); } return false; }
  const p = payload(reason), key = reason + '|' + JSON.stringify(p.cubes).length + '|' + items.map(i => i.uid + i.seite + i.rueck + i.platte).join(',') + S.farbe + S.stein;
  if (sentKeys.has(key) && !manual) return false; sentKeys.add(key);
  if (reason !== 'datei') { try { p.angebot_pdf = pdfB64 || pdfToB64(await makeAngebotPdf(p)); } catch (e) { console.warn('PDF', e); } }
  const body = JSON.stringify(p);
  try { fetch(CFG.webhookUrl, { method: 'POST', mode: 'no-cors', headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body, keepalive: body.length < 60000 }).catch(() => { navigator.sendBeacon && navigator.sendBeacon(CFG.webhookUrl, new Blob([body], { type: 'text/plain;charset=UTF-8' })); }); } catch (e) { console.warn(e); return false; }
  if (manual) toast('Danke! Ihre Konfiguration wurde an ' + CFG.firma + ' übermittelt.', 6000); return true;
}

/* ---------- Start ---------- */
async function init() {
  try { const r = await fetch('config.json'); if (r.ok) CFG = { ...CFG, ...(await r.json()) }; } catch (e) { console.warn('config.json fehlt – Standardwerte'); }
  try { initGL(); } catch (e) { $('#loading').textContent = 'WebGL-Fehler: ' + e.message; return; }
  DB = await (await fetch('data/katalog.json')).json(); DB.cubes.forEach(c => CAT[c.id] = c); if (CAT.ecke45) CAT.ecke45b = { ...CAT.ecke45, id: 'ecke45b', base: 'ecke45', hidden: true };
  try { const ar = await fetch('data/ampel.json'); if (ar.ok) AMPEL = await ar.json(); } catch (e) { console.warn('ampel.json fehlt'); }
  if (INTERN && !Object.keys(AMPEL).length) INTERN = false; /* interne Ansicht nur, wenn die interne Datei data/ampel.json vorhanden ist */
  fillSelects(); buildCatalog(); renderSum();
  if (INTERN) document.body.classList.add('intern');
  $('#priceHint').textContent = showP() ? 'Alle Preise inkl. MwSt.' : ''; $('#loading').style.display = 'none';
  await ensureStone(); showThumb();
  $('#selFarbe').onchange = e => { S.farbe = e.target.value; $('#colCustom').hidden = S.farbe !== 'individuell'; refresh(); };
  $('#colCustom').oninput = e => { S.custom = e.target.value; want(); };
  $('#selStein').onchange = e => { S.stein = e.target.value; ensureStone(); showThumb(); const k = steinObj().art === 'keramik'; if (k) { S.dicke = 20; $('#selDicke').value = '20'; } $('#selDicke').disabled = k; $('#selOber').disabled = k; refresh(); };
  $('#selDicke').onchange = e => { S.dicke = +e.target.value; renderSum(); }; $('#selOber').onchange = e => { S.ober = e.target.value; ensureStone(); renderSum(); want(); };
  $('#fRabatt').oninput = renderSum;
  document.querySelectorAll('#viewbar button').forEach(b => b.onclick = () => fitCam(b.dataset.v));
  $('#btnSide').onclick = () => { autoSides = true; applySides(); refresh(); };
  $('#rabattBox').hidden = !CFG.rabattFeld;
  if (CFG.webhookUrl) { $('#consentBox').hidden = false; $('#btnSend').hidden = false; $('#btnSend').onclick = () => sendConfig('anfrage', true); if (CFG.datenschutzUrl) $('#dsLink').innerHTML = '<a href="' + CFG.datenschutzUrl + '" target="_blank" rel="noopener">Datenschutz</a>'; }
  $('#btnUsdz').onclick = doUsdz; $('#btnPrint').onclick = doPrint; $('#btnSave').onclick = saveConfig; $('#btnMail').onclick = mailAnfrage; $('#btnMail').hidden = !!CFG.webhookUrl; $('#btnText').onclick = showConfigText; $('#btnLoad').onclick = () => $('#fileLoad').click(); $('#fileLoad').onchange = e => { if (e.target.files[0]) loadConfigFile(e.target.files[0]); e.target.value = ''; };
  if (/[?&]foto=1/.test(location.search)) document.body.classList.add('foto');
  window.__kc = { visible, checkComplete, sendConfig, refresh, SCENE, ensureStone, items, addItem, layout, buildUsdz, loadModel, MODELS, CAT, S, render, fitCam, cam, doPrint, get DB() { return DB; } };
  want();
}
init().catch(e => { $('#loading').textContent = 'Fehler: ' + e.message; console.error(e); });
