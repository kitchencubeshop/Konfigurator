/**
 * Kitchencube Konfigurator – Auftragseingang (Google Apps Script)
 * Legt jede übermittelte Konfiguration als Zeile in einem Google-Sheet ab
 * und schickt eine Mail an euch. Kostenlos, ohne eigenen Server.
 *
 * Einrichtung: siehe EINBAU_Shopify.md, Schritt 3.
 */
const MAIL_AN = 'info@kitchencube.shop';      // <- hier eure Adresse eintragen
const BLATT   = 'Konfigurationen';

function doPost(e) {
  try {
    const d = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(BLATT);
    if (!sh) {
      sh = ss.insertSheet(BLATT);
      sh.appendRow(['Zeit', 'Anlass', 'Name', 'E-Mail', 'PLZ/Ort', 'Firma', 'Projekt', 'Farbe', 'Platte',
                    'Gesamtbreite mm', 'Cubes (Reihenfolge links→rechts)', 'Angebotssumme EUR', 'Auf Anfrage offen', 'Sitzung', 'JSON']);
    }
    const cubes = d.cubes.map(c => c.pos + ': ' + c.name + ' [' + c.code + ']').join(' | ');
    sh.appendRow([d.zeit, d.anlass, d.kontakt.name, d.kontakt.email, d.kontakt.ort, d.kontakt.firma, d.kontakt.projekt,
                  d.kueche.farbe, d.kueche.platte, d.kueche.gesamtbreite_mm, cubes, d.angebotssumme_eur,
                  d.positionen_auf_anfrage ? 'ja' : 'nein', d.session, JSON.stringify(d)]);

    if (d.anlass === 'anfrage' || d.anlass === 'angebot' || d.anlass === 'usdz') {
      const zeilen = d.cubes.map(c => c.pos + '. ' + c.name + ' (' + c.b + ' x ' + c.t + ' x ' + c.h + ' mm)'
        + '\n   Seitenwand: ' + c.seitenwand + ', Rückwand: ' + c.rueckwand + ', Zwischenboden: ' + c.zwischenboden
        + ', Aufstellung: ' + c.aufstellung + ', Elektrik: ' + c.elektrik + (c.hinweis ? '\n   Hinweis: ' + c.hinweis : '')
        + '\n   ' + c.summe_eur.toFixed(2) + ' EUR').join('\n');
      MailApp.sendEmail({
        to: MAIL_AN,
        replyTo: d.kontakt.email || MAIL_AN,
        subject: 'Konfigurator (' + d.anlass + '): ' + (d.kontakt.name || 'anonym') + ' – ' + d.angebotssumme_eur.toFixed(2) + ' EUR',
        body: 'Name: ' + d.kontakt.name + '\nE-Mail: ' + d.kontakt.email + '\nOrt: ' + d.kontakt.ort + '\nFirma: ' + d.kontakt.firma
          + '\nProjekt: ' + d.kontakt.projekt + '\n\nFarbe: ' + d.kueche.farbe + '\nPlatte: ' + d.kueche.platte
          + '\nGesamtbreite: ' + d.kueche.gesamtbreite_mm + ' mm\n\n' + zeilen
          + '\n\nSumme VK: ' + d.angebotssumme_eur.toFixed(2) + ' EUR' + (d.positionen_auf_anfrage ? ' (Positionen auf Anfrage nicht enthalten)' : '')
          + '\n\nVollständige Daten stehen im Sheet "' + BLATT + '".'
      });
    }
    return ContentService.createTextOutput('ok');
  } catch (err) {
    return ContentService.createTextOutput('fehler: ' + err);
  }
}
