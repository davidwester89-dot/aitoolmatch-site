/* AI-assistent in de huisstijl van de prospect (voorbeeldpagina's /voorbeeld/<slug>/).
   Gebruik: <div id="assistent" data-b="makelaar" data-naam="Bedrijf B.V." data-tel="0612345678"></div>
   + <script src="/voorbeeld/assistent.js" defer></script>. Kleuren uit --k/--a van de pagina, logo uit .eigenlogo. */
(function () {
  var API = "https://atm-demo.matchteller.workers.dev/";
  var KLANT = ["mail", "Klantvraag", "Een klantvraag beantwoorden"];
  // per branche: tabs [modus, label, uitleg], voorbeeldinvoer per modus, vooraf gemaakte uitkomst van de eerste tab (echte uitvoer van dezelfde AI)
  var BR = {
    makelaar: { tabs: [["tekst", "Woningtekst", "Een Funda-tekst uit een paar kenmerken"], KLANT],
      vb: { tekst: "Jaren 30 tussenwoning, 118 m2 woonoppervlak, perceel 142 m2, 4 slaapkamers, diepe tuin op het zuiden, nieuwe keuken 2023, energielabel B, rustige straat vlak bij centrum en basisschool",
            mail: "Goedemiddag, wij willen ons huis in het voorjaar verkopen. Wat kost een waardebepaling bij jullie en wanneer kunnen jullie langskomen? Groet, Sanne" },
      uit: "Ontdek deze charmante jaren 30 tussenwoning met een woonoppervlakte van 118 m2 en een perceel van 142 m2. De woning beschikt over vier slaapkamers en een gloednieuwe keuken uit 2023. Dankzij het energielabel B geniet u van een gunstig energieverbruik. De diepe tuin ligt op het zuiden, wat zorgt voor veel zonlicht. Deze woning bevindt zich in een rustige straat, maar ligt toch vlak bij het centrum en de basisschool.\n\nEen karakteristieke jaren 30 tussenwoning met een diepe zuidtuin en een nieuwe keuken, gelegen in een rustige straat nabij het centrum." },
    schilder: { tabs: [["offerte", "Offerte", "Een offerte uit je notities"], KLANT],
      vb: { offerte: "Buitenschilderwerk kozijnen tussenwoning, 8 kozijnen schuren, bijwerken en 2 lagen dekverf, 16 uur, uurtarief 55 euro, materiaal en verf 180 euro, prijzen excl. btw",
            mail: "Hallo, onze kozijnen bladderen aan de voorkant. Kunnen jullie dit voorjaar komen kijken en wat kost dat ongeveer? Groet, Mark" },
      uit: "Beste klant,\n\nHierbij ontvangt u de offerte voor het buitenschilderwerk aan de kozijnen van uw tussenwoning.\n\n- Schuren, bijwerken en 2 lagen dekverf op 8 kozijnen (16 uur x € 55) - € 880\n- Materiaal en verf - € 180\n\nTotaalbedrag: € 1060 excl. btw\n\nDe offerte is geldig tot 30 dagen na dagtekening. De werkzaamheden worden uitgevoerd conform de standaard afspraken.\n\n[naam bedrijf]" }
  };
  var el = document.getElementById("assistent");
  if (!el) return;
  var b = BR[el.dataset.b]; if (!b) return;
  var naam = el.dataset.naam || "", tel = el.dataset.tel || "";
  var lg = document.querySelector(".eigenlogo"), donker = !!document.querySelector(".nav.donker");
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
    ".as-go{margin-top:10px;width:100%;justify-content:center;border:0;cursor:pointer;font-family:Inter,sans-serif}.as-go[disabled]{opacity:.6;cursor:wait}" +
    ".as-u{border:1.5px solid #dfe7dc;border-radius:12px;padding:14px;min-height:190px;white-space:pre-wrap;font-size:14.5px;line-height:1.55;background:#fbfcfa}" +
    ".as-s{display:flex;align-items:center;gap:12px;margin-top:12px;padding-top:12px;border-top:1px solid #e6ebe6;white-space:normal}.as-s img{height:28px;max-width:140px;width:auto;object-fit:contain}.as-s .bg{background:var(--k);border-radius:6px;padding:4px 8px}.as-s span{font-size:13px;color:#56645a}" +
    ".as-f{font-size:13px;color:#a33;margin-top:8px}.as-c{display:flex;justify-content:space-between;align-items:center;gap:16px;flex-wrap:wrap;margin-top:22px}.as-c p{color:#56645a;font-size:14.5px;max-width:34em}" +
    "@media(max-width:760px){.as-b{grid-template-columns:1fr}#assistent h2{font-size:27px}}";
  var st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
  var logoImg = lg ? '<img src="' + e(lg.src) + '" alt="' + e(naam) + '" referrerpolicy="no-referrer">' : "<b>" + e(naam) + "</b>";
  var sig = '<div class="as-s">' + (lg ? '<span class="' + (donker ? "bg" : "") + '"><img src="' + e(lg.src) + '" alt="" referrerpolicy="no-referrer"></span>' : "") +
    "<span><b>" + e(naam) + "</b>" + (tel ? "<br>" + e(tel) : "") + "</span></div>";
  el.innerHTML = '<div class="as"><p class="k">Jullie eigen AI-assistent</p><h2>Probeer hem met een eigen ' + (b.tabs[0][0] === "tekst" ? "woning" : b.tabs[0][0] === "offerte" ? "klus" : "vraag") + '</h2>' +
    '<p class="as-in">Zo kan een assistent voor ' + e(naam) + ' eruitzien: in jullie eigen huisstijl, met een concept dat je alleen nog nakijkt. Typ hieronder je eigen gegevens en klik op de knop.</p>' +
    '<div class="as-p"><div class="as-h' + (donker ? " d" : "") + '">' + logoImg + '<span class="as-l">Voorbeeld</span></div>' +
    '<div class="as-t">' + b.tabs.map(function (t, i) { return '<button type="button" data-m="' + t[0] + '" aria-pressed="' + (i ? "false" : "true") + '">' + e(t[1]) + "</button>"; }).join("") + "</div>" +
    '<div class="as-b"><div><label for="as-ta">Jouw invoer</label><textarea id="as-ta" maxlength="1400"></textarea><button type="button" class="btn as-go">Maak het concept</button><div class="as-f" hidden></div></div>' +
    '<div><label>Concept van de assistent</label><div class="as-u"><div class="as-tx"></div>' + sig + "</div></div></div></div>" +
    '<div class="as-c"><p>Deze assistent echt laten draaien in jullie mail of op jullie site? Antwoord gewoon op mijn mail, dan regel ik het.</p>' +
    '<a class="btn" href="https://aitoolmatch.nl/contact/?utm_source=voorbeeld-assistent">Assistent laten maken</a></div></div>';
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
})();
