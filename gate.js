/* Daten-Abfrage erst bei AR-Datei oder Angebot; Buttons direkt an der 3D-Ansicht */
(function () {
  const $ = s => document.querySelector(s);
  const el = (t, a = {}, h = '') => { const e = document.createElement(t); Object.assign(e, a); e.innerHTML = h; return e; };
  const lk = document.createElement('link'); lk.rel = 'stylesheet'; lk.href = 'gate.css'; document.head.appendChild(lk);
  const stage = $('#stage'); if (!stage) return;
  const bar = el('div', { id: 'stageBtns' }, '<div class="mid"><button class="ar" id="sbAr">📱 AR-Datei laden</button></div><button class="go" id="sbGo">Interesse geweckt? Weiter zum Angebot ›</button>');
  stage.appendChild(bar);
  let gate, mode;
  const ok = m => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(m);
  function build() {
    gate = el('div', { id: 'kcGate', hidden: true }, `<div class="box"><h2>Fast am Ziel</h2>
      <p>Damit wir Ihnen einen Preisvorschlag und weitere Unterlagen zu Ihrer Küche senden können, brauchen wir ein paar persönliche Angaben.</p>
      <label>Name *</label><input type="text" id="gN" autocomplete="name" placeholder="Vor- und Nachname">
      <label>E-Mail *</label><input type="email" id="gM" autocomplete="email" placeholder="name@beispiel.de">
      <label>Handynummer (optional)</label><input type="tel" id="gT" autocomplete="tel">
      <label>Montage *</label><select id="gMo"><option value="">bitte wählen</option><option>Montage durch Kitchencube</option><option>Selbstmontage (DIY)</option><option>Noch offen, bitte beraten</option></select>
      <label id="gAL">Anschrift (optional)</label><input type="text" id="gA" autocomplete="street-address" placeholder="Straße, PLZ Ort">
      <label class="chk"><input type="checkbox" id="gC"> <span>Ich bin einverstanden, dass meine Konfiguration und meine Angaben an Kitchencube übermittelt werden, damit man mir ein Angebot machen und mich kontaktieren kann.</span></label>
      <div class="err" id="gE"></div>
      <div class="row"><button id="gX">Abbrechen</button><button class="ok" id="gOk">Weiter</button></div></div>`);
    document.body.appendChild(gate);
    gate.querySelector('#gX').onclick = () => gate.hidden = true;
    gate.onclick = e => { if (e.target === gate) gate.hidden = true; };
    gate.querySelector('#gOk').onclick = submit;
    const sync = () => { gate.querySelector('#gAL').textContent = gate.querySelector('#gMo').value === 'Montage durch Kitchencube' ? 'Anschrift der Montage * (für die Anfahrt)' : 'Anschrift (optional)'; };
    gate.querySelector('#gMo').onchange = sync; gate._sync = sync;
  }
  function open(m) {
    mode = m; if (!gate) build();
    gate.querySelector('#gN').value = $('#fName').value; gate.querySelector('#gM').value = $('#fMail').value;
    gate.querySelector('#gT').value = ($('#fTel') || {}).value || ''; gate.querySelector('#gA').value = $('#fOrt').value; gate.querySelector('#gMo').value = ($('#fMont') || {}).value || ''; gate._sync();
    gate.querySelector('#gC').checked = $('#fConsent').checked; gate.querySelector('#gE').textContent = '';
    gate.querySelector('#gOk').textContent = m === 'ar' ? 'AR-Datei erzeugen' : m === 'pruefung' ? 'Prüfung anfordern' : 'Angebot anfordern';
    gate.querySelector('h2').textContent = m === 'pruefung' ? 'Das prüfen wir kurz für Sie' : 'Fast am Ziel';
    gate.querySelector('p').textContent = m === 'pruefung' ? 'Bei Ihrer Küche müssen wir noch etwas klären, damit unser Angebot verbindlich ist. Hinterlassen Sie bitte Ihre Kontaktdaten, wir melden uns schnellstmöglich bei Ihnen.' : 'Damit wir Ihnen einen Preisvorschlag und weitere Unterlagen zu Ihrer Küche senden können, brauchen wir ein paar persönliche Angaben.';
    gate.hidden = false;
  }
  function submit() {
    const n = gate.querySelector('#gN').value.trim(), m = gate.querySelector('#gM').value.trim(), e = gate.querySelector('#gE');
    if (!n) { e.textContent = 'Bitte geben Sie Ihren Namen an.'; return; }
    if (!ok(m)) { e.textContent = 'Bitte geben Sie eine gültige E-Mail-Adresse an.'; return; }
    if (!gate.querySelector('#gMo').value) { e.textContent = 'Bitte wählen Sie, wie die Montage erfolgen soll.'; return; }
    if (gate.querySelector('#gMo').value === 'Montage durch Kitchencube' && gate.querySelector('#gA').value.trim().length < 8) { e.textContent = 'Für die Montage vor Ort brauchen wir Ihre vollständige Anschrift (Straße, PLZ, Ort), um die Anfahrt zu planen.'; return; }
    if (!gate.querySelector('#gC').checked) { e.textContent = 'Bitte stimmen Sie der Übermittlung zu, damit wir Ihnen die Unterlagen senden dürfen.'; return; }
    $('#fName').value = n; $('#fMail').value = m; if ($('#fTel')) $('#fTel').value = gate.querySelector('#gT').value.trim(); $('#fOrt').value = gate.querySelector('#gA').value.trim(); if ($('#fMont')) $('#fMont').value = gate.querySelector('#gMo').value; $('#fConsent').checked = true;
    gate.hidden = true;
    if (mode === 'ar') $('#btnUsdz').click(); else if (mode === 'pruefung') { window.__kc.sendConfig('pruefung', true); const t = $('#toast'); if (t) { t.textContent = 'Danke, wir prüfen das und melden uns schnellstmöglich bei Ihnen.'; t.classList.add('on'); } } else { const s = $('#btnSend'); (s && !s.hidden && !s.disabled ? s : $('#btnPrint')).click(); }
  }
  const has = () => window.__kc && window.__kc.items.length;
  $('#sbAr').onclick = () => { if (!has()) return; $('#btnUsdz').click(); };
  $('#sbGo').onclick = () => { if (!has()) return; const ch = window.__kc.checkComplete ? window.__kc.checkComplete() : []; open(ch.length ? 'pruefung' : 'angebot'); };
  const kw = $('#wiz'); /* Buttons nur im Konfigurator, nicht über der Wizard-Vollseite */
  const upd = () => { bar.style.display = (kw && !kw.hidden && !kw.classList.contains('split')) ? 'none' : 'flex'; };
  upd(); new MutationObserver(upd).observe(document.body, { attributes: true, subtree: true, attributeFilter: ['hidden', 'class'] });
})();
