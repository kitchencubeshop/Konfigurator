# Einbau des Kitchencube-Konfigurators in Shopify

Stand: 19.12.2026, Vorabversion. Getestet auf dem Rechner (Chrome, auch in Handy-Ansicht per Fingertipp), nicht in eurem Shop und nicht in Safari/iPhone.

## Was das Paket kann
- Geführte Beratung beim Start: Platz, Geräte (Gas, Holzkohle mit Big Green Egg Large oder XL, Kamado-Podest, Flying Kamado, Wok, Spüle, Kühlung, Zapfanlage, Hot Table), Stil, Küchenvorschlag in 3D, Produktschulung. Cubes lassen sich tauschen, verschieben und zwischen zwei Cubes einfügen.
- Besucher wählen Farbe, Arbeitsplatte, Seitenwand, Rückwand, Zwischenboden, Aufstellung, Strom und Steckdosen. Die Ecke kann ein Gerät aufnehmen und zeigt es in 3D.
- Zu den Bereichen gibt es Info-Fenster (ⓘ) mit den Merkblättern als PDF (`docs/`).
- Ausgabe: **AR-Datei (USDZ)** und **Angebot als PDF** (VK-Preise). Keine Konstruktionszeichnungen (`"zeichnung": false`).
- Optional ausfüllbar: Name, E-Mail, PLZ/Ort, Firma, Projekt. Wenn der Besucher die Einwilligung ankreuzt, geht seine Konfiguration an euch.
- Händlerrabatt und EK stehen **nirgends** im öffentlichen Code oder in der Ausgabe. Die 20 % rechnet ihr intern.

## Dateien
| Datei | Zweck |
|---|---|
| `index.html`, `app.js`, `style.css` | Konfigurator |
| `wizard.js`, `wizard.css` | Geführte Beratung, Texte der Produktschulung (`KNOW`) und der Info-Fenster (`INFO`, `DOCS`) |
| `img/` | Bilder der Beratung, Vorschaubilder der Cubes (Front aus der Konstruktion), Fotos |
| `docs/` | Merkblätter (Farbe, Arbeitsplatte, Zwischenboden, Rückwand) als PDF |
| `config.json` | Einstellungen (Webhook-Adresse, Datenschutz-Link, Zeichnungen an/aus) |
| `data/katalog.json` | Cubes, Preise, Farben, Steine, Optionspreise |
| `data/*.kcm.gz`, `data/steine/` | 3D-Modelle und Steintexturen (zusammen 47 MB) |
| `einbau/shopify-seite-einbettung.liquid` | Code für die Shopify-Seite |
| `einbau/google-apps-script-auftragseingang.gs` | Eingangsliste im Google-Sheet plus Mail an euch |
| `beispiel-payload.json` | So sehen die übermittelten Daten aus |

## Schritt 1 – Dateien hosten (nicht in Shopify)
Shopify nimmt diese Ordnerstruktur samt 44 MB Daten nicht sinnvoll auf. Lege den **ganzen Ordner** auf einen statischen Webspace, am besten unter einer Subdomain `konfigurator.kitchencube.shop`:
- Eigener Webspace/Server: Ordner per FTP hochladen.
- Oder Cloudflare Pages / GitHub Pages (kostenlos): Ordner hochladen, Subdomain per CNAME-Eintrag zuweisen.
- Der Server muss `.gz` und `.json` ausliefern dürfen. Die Seite erkennt es selbst, falls der Server `.gz` zusätzlich komprimiert.
- Es muss **HTTPS** sein.
- Test: `https://konfigurator.kitchencube.shop/` direkt im Browser öffnen, einen Cube antippen. Es erscheint die 3D-Ansicht.

## Schritt 2 – Shopify-Seite
1. Onlineshop > Seiten > Seite hinzufügen: „Konfigurator“, Vorlage mit leerem Layout.
2. Theme-Editor > diese Seite > Abschnitt „Benutzerdefiniertes Liquid“ > Inhalt aus `shopify-seite-einbettung.liquid` einfügen, URL anpassen.
3. Menüpunkt „Konfigurator“ ergänzen.
Hinweis: AR auf dem iPhone verlangt, dass die USDZ in „Dateien“ gesichert und von dort geöffnet wird. Im iframe kann das Teilen eingeschränkt sein, deshalb steht unter dem Rahmen der Link „in neuem Fenster öffnen“.

## Schritt 3 – Eingangsliste „wer hat was angelegt“ (Google Sheet + Mail)
1. Neues Google-Sheet anlegen, Erweiterungen > Apps Script.
2. Inhalt von `google-apps-script-auftragseingang.gs` einfügen, `MAIL_AN` anpassen, speichern.
3. Bereitstellen > Neue Bereitstellung > Typ „Web-App“ > Ausführen als: Ich > Zugriff: **Jeder** > Bereitstellen, Berechtigungen bestätigen.
4. Die angezeigte Web-App-URL (`https://script.google.com/macros/s/…/exec`) in `config.json` bei `webhookUrl` eintragen und die Datei neu hochladen.
5. Test: Konfigurator öffnen, Cube wählen, Einwilligung ankreuzen, „Anfrage an Kitchencube senden“. Es kommt eine Zeile im Sheet und eine Mail.
Das Skript ist ungetestet gegen Google (ich habe nur die Konfigurator-Seite mit einem Testserver geprüft). Wenn keine Zeile ankommt: Bereitstellung „Zugriff: Jeder“ prüfen, danach neue Version bereitstellen.

Alternativen zum Google-Skript: Make, Zapier oder n8n mit „Webhook“-Trigger. Die Daten sind in beiden Fällen dieselben (siehe `beispiel-payload.json`). Von dort lässt sich auch ein Shopify-Entwurfsauftrag anlegen.

## Wann wird etwas gesendet?
- Nur wenn `webhookUrl` gesetzt ist **und** die Einwilligung angekreuzt ist (`"einwilligungPflicht": true`).
- Beim Klick auf „Anfrage senden“, „USDZ erzeugen“ und „Angebot (PDF)“. Je geänderter Konfiguration pro Anlass einmal.
- Ohne Haken wird nichts übertragen. Wer nichts ausfüllt, erscheint trotzdem mit Cubes und Summe, aber ohne Namen.
- Hinweis zum Datenschutz: Bitte prüft den Einwilligungstext und eure Datenschutzerklärung (Google als Auftragsverarbeiter, falls ihr Schritt 3 nutzt). Das ist keine Rechtsberatung.

## Händlerpreis (20 %) intern
- Im öffentlichen Angebot steht nur der VK. Der Konfigurator rechnet keinen EK.
- In eurer Eingangsliste steht pro Zeile `angebotssumme_eur` (VK). Eine Spalte „EK 80 %“ könnt ihr im Sheet mit `=L2*0,8` ergänzen, oder später per Skript in die Auftragsbestätigung übernehmen.
- Wenn Händler später ihren EK sofort sehen sollen, braucht es einen Login (Shopify-Kundengruppe). Das ist noch nicht gebaut.

## Preise und Optionen pflegen
Alle Preise stehen in `data/katalog.json` (Cubes: `preis`; Optionen: Block `optionen`). Beispiele: Cube `c800_2sk` hat `"preis": 3250`; Seitenwand beidseitig `"seitenwand": {"beidseitig": 240}`; Elektrik steht auf `null` (= „auf Anfrage“).
Bitte vor dem Livegang prüfen:
- Gerätepreise sind UVP aus dem Netz (Flammkraft, Big Green Egg, Caso und weitere). Bofun-Wok 3.290 € (Excel nennt 3.420 €), Preis für 1 Steckdose 179,58 € ist geschätzt, Strompreise aus der Gesamtübersicht.
- Flying Kamado: 1.690 € Aufpreis zum Podest, brutto. Der Konfigurator weist bei anderen Preisen kein „brutto/netto“ aus, die Basis bitte einheitlich festlegen.
- Homepage-„ab“-Preise weichen bei einzelnen Cubes ab (z. B. BGE-Cube, Basic).
- Ecke: Preis auf Anfrage. Zwischenboden bei Basic ist als Standard gesetzt (120 € plus Beschichtung im Angebot).
- Cube ↔ Preisfamilie (`zuordnung_sicher` = 0), „KC-Logo“, Beschichtungsaufpreise je Cube, Plattenpreis nach Fläche.

## Noch nicht enthalten
- Ecke: ein Eckblock mit Schrägfront und Rückwänden. Geräte darin (Egg, Wok, Spüle, Hot Table, Zapfanlage) sind in 3D genähert aus den Gerätecubes dargestellt, schräg und parallel zur 45°-Front. In der Beratung sind alle fünf Geräte für die Ecke wählbar. Basic- und Fronts-Varianten der Ecke fehlen.
- Flying Kamado hat noch kein eigenes 3D-Modell, die Kachel zeigt das Podest.
- Elektrik und Rollen: nur im Angebot, nicht in 3D.
- Zwischenboden: Alu, Granit und Holz in 3D bei Basic und offenem Egg-Cube. Ipé, Akazie, Kirsche sind „auf Anfrage“.
- Zeichnungen, Stückliste, VK/EK-Gegenüberstellung als internes Auftragspaket.

## Browser
Chrome, Edge, Firefox, Safari ab 16.4 (wegen `DecompressionStream`). WebGL muss verfügbar sein.


## Texte und Datenblätter pflegen
- Produktschulung und Info-Fenster: oben in `wizard.js` (`KNOW`, `INFO`). Datenblätter: `DOCS` in `wizard.js` verweist auf `docs/*.pdf`. Ein neues Datenblatt in `docs/` ablegen und dort eintragen.
- Kundentexte erklären nie die Kostenzusammensetzung. Bitte beim Ändern beachten.
- Bilder der Cubes: `img/front_<id>.jpg` (Frontansicht aus der CAD), `img/cube_<id>.jpg` (Ansicht schräg), `img/cube_ecke_*.jpg` (Ecke mit Gerät).
- Handy: Die Beratung zeigt 3D oben und die Liste darunter.


## Stand 20.12.2026 (Abend): Preise unsichtbar, Angebot per E-Mail, Einfügepunkte, Ecke, Ampel

**Für Kunden (öffentliche Seite):**
- Keine Preise in Katalog, Liste und Summe (`config.json`: `"preiseAnzeigen": false`). Auf `true` stellen, wenn Preise wieder sichtbar sein sollen.
- Das Angebot (PDF mit Preisen) gibt es erst, wenn eine gültige E-Mail-Adresse und die Einwilligung angegeben sind. Die Konfiguration geht dann an `webhookUrl` (Google-Apps-Script, siehe unten). Heruntergeladene Konfigurationsdateien enthalten keine Preise.
- Die Katalogdatei `data/katalog.json` enthält die Preise weiterhin (die Seite berechnet das Angebot im Browser). Sie sind nur nicht angezeigt, aber für technisch versierte Besucher auslesbar.
- Einfügepunkte „＋" vor, zwischen und hinter den Cubes in der Küchenliste. „⌐ Ecke" setzt die Ecke an den gewählten Punkt. Die Ecke steht im Katalog jetzt ganz oben unter „Winkelküche".
- Die Optionen der Cubes sind eingeklappt, nur der zuletzt gewählte Cube ist aufgeklappt (Klick auf den Cube klappt um).
- C900 (Kamado-Podest 90) steht als Sondercube.

**Intern (nur für Sie):**
- Datei `ampel.json` (aus dem Internpaket) in den Ordner `data/` einer **nicht öffentlichen** Kopie legen, dann `index.html?intern=1` öffnen. Ohne diese Datei bleibt die Ansicht für alle gesperrt.
- Die interne Ansicht zeigt Preise, die vollständige Kalkulation und je Cube die Beschaffungs-Ampel: ROT = Weg noch nicht durchlaufen, ORANGE = Preis/Daten prüfen, GRÜN = alles geregelt, automatisch bestellbar.
- Jede Anfrage enthält zusätzlich `kalkulation` (alle Zeilen mit Beträgen) und `ampel` je Position. Im Google-Sheet landet das als Rohdaten, `auftrag.py` macht daraus das Blatt „Kalkulation + Ampel".

**Online stellen mit Cloudflare Pages (ca. 10 Minuten):**
1. Konto auf cloudflare.com anlegen (kostenlos).
2. Workers & Pages > Create > Pages > **Direct Upload**.
3. Ordner `Konfigurator` hineinziehen (ohne `ampel.json`), Projektname z. B. `kitchencube`. Die Seite läuft unter `kitchencube.pages.dev`.
4. Zuerst testen: Cube wählen, 3D-Ansicht, Angebot mit Test-E-Mail.
5. Webhook: `einbau/google-apps-script-auftragseingang.gs` im Google-Sheet einfügen, als Web-App bereitstellen (Zugriff: jeder), Adresse in `config.json` bei `webhookUrl` eintragen, Datei neu hochladen.
