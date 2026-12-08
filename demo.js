// Gratis AI-tool. Tekst gaat alleen naar de AI en wordt niet bewaard.
(function () {
  const API = "https://atm-demo.matchteller.workers.dev/";
  const VB = {
    installateur: ["offerte", "Fam. Jansen, Arnhem. Hybride warmtepomp 5 kW plaatsen, 1 dag met 2 man. Thermostaat vervangen. Warmtepomp € 3.480, thermostaat € 210, uurtarief € 60."],
    aannemer: ["offerte", "Dhr. de Boer, Breda. Uitbouw achterzijde 3x4 m, fundering, kozijnen met schuifpui, plat dak met bitumen. Doorlooptijd 4 weken. Schuifpui € 4.200."],
    schoonmaak: ["offerte", "Kantoor Bakker Advies, 320 m², 2x per week schoonmaken: werkplekken, 2 toiletten en pantry. Per maand 20 uur à € 34 excl. btw. Ramen 1x per maand € 85."],
    webshop: ["mail", "Hoi, ik heb vorige week een bank besteld (order 10482) maar nog niets gehoord over de levering. Kunnen jullie laten weten wanneer hij komt? Groet, Sanne"],
    horeca: ["mail", "Goedemiddag, wij willen op vrijdag 19 december met 24 collega's komen eten voor onze kerstborrel, rond 18:30. Hebben jullie een menu voor groepen en kan er iemand vegetarisch eten? Groet, Linda"],
    garage: ["tekst", "Volkswagen Golf 1.5 TSI Life, 2021, 48.000 km, benzine, automaat, adaptieve cruise control, Apple CarPlay, parkeersensoren voor en achter, dealeronderhouden, 1e eigenaar."],
    makelaar: ["tekst", "Tussenwoning 1985, 112 m², energielabel A, 3 slaapkamers, zonnepanelen, tuin op het zuiden, nieuwe keuken 2023, rustige straat in Houten."],
    administratie: ["mail", "Hoi, ik heb de bonnen van het derde kwartaal nog niet aangeleverd. Tot wanneer kan dat nog voor de btw-aangifte, en moeten de bankafschriften er ook bij? Groet, Mark"],
    transport: ["offerte", "Bouwmaterialen Peters, Zwolle. Wekelijks 6 pallets van Zwolle naar Utrecht, dinsdag laden om 07:00, levering voor 12:00. Trekker met oplegger, rit ca. 2 uur, laden en lossen 1 uur. Tarief € 95 per uur."],
    uitzend: ["tekst", "Vacature orderpicker, distributiecentrum Tilburg, 3-ploegendienst, 38 uur, € 15,20 per uur plus ploegentoeslag, start direct, uitzicht op vast contract, heftruckcertificaat is een pré."],
    juridisch: ["mail", "Goedemiddag, wij willen ons testament laten aanpassen nu we een tweede kindje hebben. Wat kost dat ongeveer, welke stukken moeten we meenemen en hoe snel kunnen we terecht? Groet, Eva en Mark"]
  };
  const STD = { offerte: "installateur", mail: "webshop", tekst: "makelaar" };
  const PH = {
    offerte: "Typ je notities: klant, werk, uren en eventueel prijzen…",
    mail: "Plak hier een klantmail (zonder echte namen of gegevens)…",
    tekst: "Typ de kenmerken van je product, auto of woning…"
  };
  const f = document.getElementById("demo"); if (!f) return;
  const ta = f.querySelector("textarea"), hint = document.getElementById("demo-hint"), out = document.getElementById("demo-uit"), knop = f.querySelector("button[type=submit]"), tel = document.getElementById("demo-tel");
  let modus = "offerte", laatste = "";
  const zetModus = (m) => {
    modus = m;
    f.querySelectorAll("[data-modus]").forEach(x => x.setAttribute("aria-pressed", x.dataset.modus === m ? "true" : "false"));
    ta.placeholder = PH[m];
  };
  const telBij = () => { tel.textContent = ta.value.length + " / 1500"; };
  f.querySelectorAll("[data-modus]").forEach(b => b.addEventListener("click", () => zetModus(b.dataset.modus)));
  f.querySelectorAll("[data-vb]").forEach(b => b.addEventListener("click", () => {
    const [m, t] = VB[b.dataset.vb]; zetModus(m); ta.value = t; telBij(); laatste = b.dataset.vb; ta.focus();
  }));
  try { const pv = new URLSearchParams(location.search).get("vb"); if (pv && VB[pv]) { const [m, t] = VB[pv]; zetModus(m); ta.value = t; telBij(); laatste = pv; } } catch (e) {}
  ta.addEventListener("input", () => { telBij(); if (ta.value.trim().length >= 15) { hint.hidden = true; ta.classList.remove("fout"); } });
  const meld = (t) => { out.hidden = false; out.querySelector("pre").textContent = t; };
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!ta.value.trim()) { const [m, t] = VB[STD[modus]]; ta.value = t; telBij(); laatste = STD[modus]; void m; }
    const invoer = ta.value.trim();
    if (invoer.length < 15 || invoer.split(/\s+/).length < 3) {
      hint.textContent = "Typ minimaal een korte zin, zoals \"badkamer verbouwen, 2 dagen, 1 man\". Of kies een voorbeeld hierboven.";
      hint.hidden = false; ta.classList.add("fout"); ta.focus(); return;
    }
    hint.hidden = true; ta.classList.remove("fout");
    knop.disabled = true; knop.textContent = "Bezig…";
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ modus, invoer, website: f.website.value }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) meld(d.tekst);
      else if (r.status === 422) meld("Deze demo maakt alleen offertes, antwoorden op klantmails en product- of woningteksten voor bedrijven. Probeer een voorbeeld uit je branche.");
      else if (r.status === 400) meld("Typ een korte zin over het werk, de klantvraag of het product. Of kies een voorbeeld hierboven.");
      else if (r.status === 429) meld("Je hebt de tool een paar keer gebruikt. Wil je meer zien? Vraag dan een gratis demo op maat aan, met je eigen voorbeelden.");
      else meld("De tool is even druk. Probeer het over een paar minuten opnieuw.");
      if (window.gtag) gtag("event", "demo_gebruikt", { modus, voorbeeld: laatste || "eigen" });
      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (err) { meld("Geen verbinding. Probeer het opnieuw."); }
    knop.disabled = false; knop.textContent = "Maak gratis concept";
  });
  // Resultaat is alleen om te bekijken: niet selecteren of kopiëren
  ["copy", "cut", "contextmenu", "selectstart", "dragstart"].forEach(ev => out.addEventListener(ev, e => { if (e.target.closest("pre")) e.preventDefault(); }));
  document.getElementById("demo-opnieuw").addEventListener("click", () => { ta.value = ""; telBij(); out.hidden = true; f.scrollIntoView({ behavior: "smooth" }); });
  document.getElementById("demo-cta").addEventListener("click", () => { if (window.gtag) gtag("event", "demo_cta_klik", { modus }); });
})();
