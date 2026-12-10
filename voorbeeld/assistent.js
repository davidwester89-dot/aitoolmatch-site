/* AI-assistent in de huisstijl van de prospect (voorbeeldpagina's /voorbeeld/<slug>/).
   Gebruik: <div id="assistent" data-b="makelaar" data-naam="Bedrijf B.V." data-tel="0612345678"></div>
   + <script src="/voorbeeld/assistent.js" defer></script>. Kleuren uit --k/--a van de pagina, logo uit .eigenlogo. */
(function () {
  var API = "https://atm-demo.matchteller.workers.dev/";
  // per branche: tabs [modus, label, uitleg], voorbeeldinvoer per modus, vooraf gemaakte uitkomst van de eerste tab (echte uitvoer van dezelfde AI)
  var BR = {
    makelaar: { tabs: [["tekst", "Woningtekst"], ["mail", "Klantvraag"]], vb: {"tekst": "Jaren 30 tussenwoning, 118 m2 woonoppervlak, perceel 142 m2, 4 slaapkamers, diepe tuin op het zuiden, nieuwe keuken 2023, energielabel B, rustige straat vlak bij centrum en basisschool", "mail": "Goedemiddag, wij willen ons huis in het voorjaar verkopen. Wat kost een waardebepaling bij jullie en wanneer kunnen jullie langskomen? Groet, Sanne"}, uit: "Ontdek deze charmante jaren 30 tussenwoning met een woonoppervlakte van 118 m2 en een perceel van 142 m2. De woning beschikt over vier slaapkamers en een gloednieuwe keuken uit 2023. Dankzij het energielabel B geniet u van een gunstig energieverbruik. De diepe tuin ligt op het zuiden, wat zorgt voor veel zonlicht. Deze woning bevindt zich in een rustige straat, maar ligt toch vlak bij het centrum en de basisschool.\n\nEen karakteristieke jaren 30 tussenwoning met een diepe zuidtuin en een nieuwe keuken, gelegen in een rustige straat nabij het centrum." },
    schilder: { tabs: [["offerte", "Offerte"], ["mail", "Klantvraag"]], vb: {"offerte": "Buitenschilderwerk kozijnen tussenwoning, 8 kozijnen schuren, bijwerken en 2 lagen dekverf, 16 uur, uurtarief 55 euro, materiaal en verf 180 euro, prijzen excl. btw", "mail": "Hallo, onze kozijnen bladderen aan de voorkant. Kunnen jullie dit voorjaar komen kijken en wat kost dat ongeveer? Groet, Mark"}, uit: "Beste klant,\n\nHierbij ontvangt u de offerte voor het buitenschilderwerk aan de kozijnen van uw tussenwoning.\n\n- Schuren, bijwerken en 2 lagen dekverf op 8 kozijnen (16 uur x € 55) - € 880\n- Materiaal en verf - € 180\n\nTotaalbedrag: € 1060 excl. btw\n\nDe offerte is geldig tot 30 dagen na dagtekening. De werkzaamheden worden uitgevoerd conform de standaard afspraken.\n\n[naam bedrijf]" },
    dakdekker: { tabs: [["offerte", "Offerte"], ["mail", "Klantvraag"]], vb: {"offerte": "Plat dak aanbouw 24 m2: oude bitumen verwijderen, nieuwe isolatie 12 cm en 2 lagen bitumen, 2 man 1,5 dag = 24 uur, uurtarief 52 euro, materiaal 1450 euro, prijzen excl. btw", "mail": "Hallo, na de storm van vorige week lekt ons dak boven de slaapkamer. Kunnen jullie snel komen kijken? Groet, Jeroen"}, uit: "" },
    aannemer: { tabs: [["offerte", "Offerte"], ["mail", "Klantvraag"]], vb: {"offerte": "Uitbouw 3 bij 4 meter achterzijde woning: fundering, metselwerk, plat dak met lichtstraat, 3 man 10 dagen = 240 uur, uurtarief 48 euro, materiaal 14500 euro, prijzen excl. btw", "mail": "Goedendag, wij denken aan een uitbouw van ongeveer 3 bij 4 meter. Hoe lang van tevoren moeten we dat plannen en wat is de eerste stap? Groet, Marloes"}, uit: "" },
    hovenier: { tabs: [["offerte", "Offerte"], ["mail", "Klantvraag"]], vb: {"offerte": "Tuinaanleg achtertuin: oude tegels verwijderen, 35 m2 keramische tegels leggen en 25 m2 graszoden leggen, 48 uur, uurtarief 45 euro, tegels 2100 euro, graszoden 190 euro, afvoer puin 150 euro, prijzen excl. btw", "mail": "Hoi, wij willen onze achtertuin dit voorjaar laten opknappen, met minder tegels en meer groen. Komen jullie ook eerst kijken? Groet, Sophie"}, uit: "Beste klant,\n\nHierbij ontvangt u de offerte voor de tuinaanleg van uw achtertuin.\n\n- Verwijderen oude tegels, leggen 35 m2 keramische tegels en leggen 25 m2 graszoden (48 uur x € 45 = € 2160)\n- Keramische tegels € 2100\n- Graszoden € 190\n- Afvoer puin € 150\n\nTotaalbedrag: € 4600 excl. btw\n\nOnze werkzaamheden worden uitgevoerd volgens de standaard voorwaarden.\nDe offerte is geldig tot een nader te bepalen datum.\n\n[naam bedrijf]" },
    garage: { tabs: [["tekst", "Occasiontekst"], ["mail", "Klantvraag"]], vb: {"tekst": "Volkswagen Golf 1.5 TSI Life, 2021, 48.000 km, automaat, benzine, Apple CarPlay, adaptieve cruise control, parkeersensoren voor en achter, 1e eigenaar, dealeronderhouden, nieuwe APK", "mail": "Goedemiddag, mijn auto moet binnenkort APK en er brandt een oranje lampje op het dashboard. Kan ik volgende week langskomen? Groet, Henk"}, uit: "" },
    kapper: { tabs: [["mail", "Klantvraag"], ["social", "Social posts"]], vb: {"mail": "Hoi! Ik wil mijn haar laten kleuren van donkerblond naar koper en ook knippen. Hoeveel tijd moet ik ervoor rekenen en kan dat op een zaterdag? Groetjes, Lisa", "social": "Onderwerp: de nieuwe koperkleuren van deze winter in de salon. Toon: vrolijk en persoonlijk"}, uit: "Beste Lisa,\n\nBedankt voor je bericht en je interesse in onze diensten.\n\nWat een leuke kleurverandering! Het kleuren van donkerblond naar koper en het knippen van je haar is een proces waar we graag naar kijken. Wat betreft de benodigde tijd en de beschikbaarheid op een zaterdag, ik ga dit direct voor je nagaan.\n\nZodra ik meer informatie heb over de exacte duur en de mogelijkheden in de agenda, laat ik het je weten.\n\nMet vriendelijke groet,\n\n[naam]\n[bedrijf]" },
    salon: { tabs: [["mail", "Klantvraag"], ["social", "Social posts"]], vb: {"mail": "Goedemiddag, ik heb last van een onrustige huid met wat puistjes rond mijn kin. Welke behandeling raden jullie aan en wat kost een eerste afspraak? Met vriendelijke groet, Fatima", "social": "Onderwerp: tijd voor jezelf na de drukke feestdagen, een gezichtsbehandeling in de salon. Toon: rustig en warm"}, uit: "" },
    zorg: { tabs: [["mail", "Klantvraag"], ["social", "Social posts"]], vb: {"mail": "Beste, ik heb sinds twee weken last van mijn onderrug na het tillen. Heb ik een verwijzing van de huisarts nodig en hoe snel kan ik terecht? Groet, Peter", "social": "Onderwerp: goede voornemens en sporten zonder blessures, kom langs voor advies. Toon: deskundig en vriendelijk"}, uit: "" },
    horeca: { tabs: [["mail", "Reservering"], ["social", "Social posts"]], vb: {"mail": "Hallo, wij willen op zaterdag 24 januari met 14 personen komen eten voor een verjaardag. Kan dat, en hebben jullie een groepsmenu? Een van de gasten is vegetarisch. Groet, Ilse", "social": "Onderwerp: ons nieuwe wintermenu met stoofgerechten. Toon: gezellig en uitnodigend"}, uit: "" },
    bakker: { tabs: [["mail", "Bestelling"], ["social", "Social posts"]], vb: {"mail": "Goedemorgen, ik wil graag een verjaardagstaart bestellen voor 12 personen, met slagroom en aardbeien en de tekst Gefeliciteerd Noor. Hoe lang van tevoren moet ik bestellen? Groet, Anouk", "social": "Onderwerp: vers desembrood, elke ochtend uit onze eigen oven. Toon: ambachtelijk en hartelijk"}, uit: "Beste Anouk,\n\nBedankt voor je bericht en wat een leuk idee voor een verjaardagstaart.\n\nWat betreft je vraag over de besteltijd: ik ga direct voor je na hoe ver van tevoren je een taart met slagroom, aardbeien en een persoonlijke tekst zoals Gefeliciteerd Noor bij ons moet bestellen. Ik kom hier zo snel mogelijk bij je op terug met de juiste informatie.\n\n[naam]\n[bedrijf]" },
    bloemist: { tabs: [["mail", "Klantvraag"], ["social", "Social posts"]], vb: {"mail": "Hallo, mijn schoonvader is overleden en de uitvaart is vrijdag. Wij willen graag een rouwstuk in witte en blauwe tinten met een lint. Kunnen jullie dat op tijd maken? Groet, Erik", "social": "Onderwerp: Valentijnsboeketten, nu al te bestellen. Toon: romantisch en speels"}, uit: "" },
    slager: { tabs: [["mail", "Bestelling"], ["social", "Social posts"]], vb: {"mail": "Goedendag, wij willen voor de verjaardag van mijn vader een gourmetschotel voor 10 personen bestellen. Wat zit erin en kan ik hem zaterdagochtend ophalen? Groet, Ruud", "social": "Onderwerp: onze huisgemaakte rookworst, vers uit eigen werkplaats. Toon: eerlijk en ambachtelijk"}, uit: "" },
    recruitment: { tabs: [["mail", "Kandidaatvraag"], ["social", "Social posts"]], vb: {"mail": "Hallo, ik zag jullie vacature voor orderpicker in de avonddienst. Kan ik ook alleen doordeweeks werken en hoe snel kan ik beginnen? Ik heb geen heftruckcertificaat. Groet, Daan", "social": "Onderwerp: we zoeken nieuwe collega's voor de logistiek, start in januari. Toon: enthousiast en direct"}, uit: "Beste Daan,\n\nBedankt voor je bericht en je interesse in de vacature voor orderpicker in de avonddienst.\n\nWat betreft je vraag over het werken in de avonduren en de mogelijkheid om alleen doordeweeks te werken, zal ik dit voor je nagaan bij de verantwoordelijke manager. Ook over de termijn waarop je eventueel zou kunnen starten, kom ik bij je terug zodra ik meer informatie heb.\n\nWat betreft het heftruckcertificaat: ik ga uitzoeken of dit een harde eis is voor deze functie of dat er mogelijkheden zijn voor training.\n\nZodra ik meer weet, neem ik contact met je op.\n\nMet vriendelijke groet,\n\n[naam]\n[bedrijf]" },
    notaris: { tabs: [["mail", "Cliëntvraag"], ["social", "Social posts"]], vb: {"mail": "Goedemiddag, mijn vader is vorige maand overleden en de bank vraagt om een verklaring van erfrecht. Wat moeten we daarvoor aanleveren en wat kost dat ongeveer? Groet, Sanne", "social": "Onderwerp: waarom een testament ook voor jonge gezinnen slim is. Toon: rustig en duidelijk"}, uit: "" },
    advocaat: { tabs: [["mail", "Cliëntvraag"], ["social", "Social posts"]], vb: {"mail": "Goedendag, mijn werkgever wil mijn contract niet verlengen nadat ik mij ziek heb gemeld. Kunnen jullie mij hierbij helpen en hoe werkt een eerste gesprek? Groet, Yvonne", "social": "Onderwerp: ontslag of een vaststellingsovereenkomst, waar moet je op letten. Toon: helder en betrokken"}, uit: "" }
  };
  var EIGEN = { makelaar: "woning", garage: "auto", notaris: "cliëntvraag", advocaat: "cliëntvraag", recruitment: "kandidaatvraag" };
  function maak(el) {
  var b = BR[el.dataset.b]; if (!b) return;
  if (el.dataset.k) el.style.setProperty("--k", el.dataset.k);
  if (el.dataset.a) el.style.setProperty("--a", el.dataset.a);
  var naam = el.dataset.naam || "", tel = el.dataset.tel || "";
  var lg0 = document.querySelector(".eigenlogo"), lg = el.dataset.logo ? { src: el.dataset.logo } : lg0;
  var donker = el.dataset.donker ? el.dataset.donker === "1" : !!document.querySelector(".nav.donker");
  var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  var css = "#assistent{padding:80px 0;background:#f5f8f3}#assistent .as{max-width:880px;margin:0 auto;padding:0 24px}" +
    "#assistent h2{font-size:34px;margin:10px 0 10px}#assistent .as-in{color:#56645a;max-width:40em;margin-bottom:26px}" +
    ".as-p{background:#fff;border-radius:18px;box-shadow:0 20px 50px rgba(20,40,25,.12);overflow:hidden;border:1px solid #e3e9e1}" +
    ".as-h{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 20px;border-bottom:3px solid var(--a)}.as-h.d{background:var(--k)}" +
    ".as-h img{height:36px;max-width:190px;width:auto;object-fit:contain;object-position:left center}.as-h b{font-family:Archivo,Inter,sans-serif;font-weight:400;font-size:18px;color:var(--k)}.as-h.d b{color:#fff}" +
    ".as-l{font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:#6d7a70}.as-h.d .as-l{color:rgba(255,255,255,.8)}" +
    ".as-t{display:flex;gap:8px;padding:16px 20px 0;flex-wrap:wrap}.as-t button{font:600 14px Inter,sans-serif;border:1.5px solid #dfe7dc;background:#fff;border-radius:99px;padding:8px 14px;cursor:pointer;color:#33423a}" +
    ".as-t button[aria-pressed=true]{background:var(--k);border-color:var(--k);color:#fff}" +
    ".as-b{display:grid;grid-template-columns:1fr 1fr;gap:18px;padding:16px 20px 22px}.as-b label{display:block;font-size:13px;font-weight:700;color:#33423a;margin-bottom:6px}" +
    ".as-b textarea{width:100%;min-height:190px;border:1.5px solid #dfe7dc;border-radius:12px;padding:12px;font:15px/1.5 Inter,sans-serif;resize:vertical}" +
    ".as-go,.as-c a{display:inline-flex;align-items:center;border-radius:10px;padding:13px 20px;font:700 15px Inter,sans-serif;background:var(--a);color:#fff;text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.12)}.as-go{margin-top:10px;width:100%;justify-content:center;border:0;cursor:pointer}" +
    "#assistent,#assistent .as{color:#1d2a22;font-family:Inter,system-ui,sans-serif}#assistent .as-k{color:var(--a);font-weight:800;font-size:13px;letter-spacing:.14em;text-transform:uppercase;margin:0}#assistent h2{font-family:Archivo,Inter,sans-serif;font-weight:400;color:#14231a;line-height:1.12}" +
    ".as-go[disabled]{opacity:.6;cursor:wait}" +
    ".as-u{border:1.5px solid #dfe7dc;border-radius:12px;padding:14px;min-height:190px;white-space:pre-wrap;font-size:14.5px;line-height:1.55;background:#fbfcfa}" +
    ".as-s{display:flex;align-items:center;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid #e6ebe6;white-space:normal}.as-s img{height:28px;max-width:140px;width:auto;object-fit:contain}.as-s .bg{background:var(--k);border-radius:6px;padding:4px 8px}.as-s span{font-size:13px;color:#56645a}" +
    ".as-f{font-size:13px;color:#a33;margin-top:8px}.as-c{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-top:22px}.as-c p{color:#56645a;font-size:14.5px;max-width:34em}" +
    "@media(max-width:760px){.as-b{grid-template-columns:1fr}#assistent h2{font-size:27px}}";
  if (!document.getElementById("as-css")) { var st = document.createElement("style"); st.id = "as-css"; st.textContent = css; document.head.appendChild(st); }
  var logoImg = lg ? '<img src="' + e(lg.src) + '" alt="' + e(naam) + '" referrerpolicy="no-referrer">' : "<b>" + e(naam) + "</b>";
  var sig = '<div class="as-s">' + (lg ? '<span class="' + (donker ? "bg" : "") + '"><img src="' + e(lg.src) + '" alt="" referrerpolicy="no-referrer"></span>' : "") +
    "<span><b>" + e(naam) + "</b>" + (tel ? "<br>" + e(tel) : "") + "</span></div>";
  el.innerHTML = '<div class="as"><p class="as-k">Jullie eigen AI-assistent</p><h2>Probeer hem met een eigen ' + (EIGEN[el.dataset.b] || (b.tabs[0][0] === "offerte" ? "klus" : "klantvraag")) + '</h2>' +
    '<p class="as-in">Zo kan een assistent voor ' + e(naam) + ' eruitzien: in jullie eigen huisstijl, met een concept dat je alleen nog nakijkt. Typ hieronder je eigen gegevens en klik op de knop.</p>' +
    '<div class="as-p"><div class="as-h' + (donker ? " d" : "") + '">' + logoImg + '<span class="as-l">Voorbeeld</span></div>' +
    '<div class="as-t">' + b.tabs.map(function (t, i) { return '<button type="button" data-m="' + t[0] + '" aria-pressed="' + (i ? "false" : "true") + '">' + e(t[1]) + "</button>"; }).join("") + "</div>" +
    '<div class="as-b"><div><label>Jouw invoer</label><textarea maxlength="1400" aria-label="Jouw invoer"></textarea><button type="button" class="as-go">Maak het concept</button><div class="as-f" hidden></div></div>' +
    '<div><label>Concept van de assistent</label><div class="as-u"><div class="as-tx"></div>' + sig + "</div></div></div></div>" +
    '<div class="as-c"><p>Deze assistent echt laten draaien in jullie mail of op jullie site? Antwoord gewoon op mijn mail, dan regel ik het.</p>' +
    '<a href="https://aitoolmatch.nl/contact/?utm_source=voorbeeld-assistent">Assistent laten maken</a></div></div>';
  var ta = el.querySelector("textarea"), tx = el.querySelector(".as-tx"), go = el.querySelector(".as-go"), fout = el.querySelector(".as-f"), modus = b.tabs[0][0];
  var vul = function (t) {
    t = String(t).replace(/\n*\[naam bedrijf\]\s*$/i, "").replace(/\[naam\]\s*\n?\s*\[bedrijf\]\s*$/i, "").replace(/\[naam bedrijf\]|\[bedrijf\]/gi, naam).replace(/\s+$/, "");
    tx.textContent = t;
  };
  var zet = function (m) {
    modus = m; ta.value = b.vb[m] || ""; fout.hidden = true;
    el.querySelectorAll("[data-m]").forEach(function (x) { x.setAttribute("aria-pressed", x.dataset.m === m ? "true" : "false"); });
    if (m === b.tabs[0][0] && b.uit) vul(b.uit); else tx.textContent = "Klik op de knop, dan verschijnt hier het concept.";
  };
  el.querySelectorAll("[data-m]").forEach(function (x) { x.addEventListener("click", function () { zet(x.dataset.m); }); });
  var tel1 = function (l) { try { fetch("https://klikteller.matchteller.workers.dev/", { method: "POST", keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ s: "atm", p: location.pathname, l: l, t: "aitoolmatch.nl" + location.pathname, b: "assistent", d: innerWidth < 768 ? "mobiel" : "desktop", k: modus }) }).catch(function () {}); } catch (x) {} };
  go.addEventListener("click", function () {
    var v = ta.value.trim(); fout.hidden = true;
    if (v.length < 15 || v.split(/\s+/).length < 3) { fout.textContent = "Typ iets meer, een paar zinnen of kenmerken is genoeg."; fout.hidden = false; return; }
    go.disabled = true; go.textContent = "Bezig..."; tx.textContent = "";
    fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ modus: modus, invoer: v }) })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        if (r.ok) { vul(r.tekst); tel1("assistent-geprobeerd"); return; }
        fout.textContent = r.fout === "limiet" ? "Je hebt het al vaak geprobeerd. Probeer het over een uur nog eens." : r.fout === "onderwerp" ? "Dat past niet bij deze assistent. Probeer een echte klantvraag of klus." : "Even te druk, probeer het zo nog eens.";
        fout.hidden = false;
      })
      .catch(function () { fout.textContent = "Even te druk, probeer het zo nog eens."; fout.hidden = false; })
      .then(function () { go.disabled = false; go.textContent = "Maak het concept"; });
  });
  zet(modus);
  }
  window.ATMassistent = maak;
  var el0 = document.getElementById("assistent"); if (el0) maak(el0);
})();
