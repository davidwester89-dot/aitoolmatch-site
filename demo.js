// Gratis AI-tool. Tekst gaat alleen naar de AI en wordt niet bewaard.
(function () {
  const API = "https://atm-demo.matchteller.workers.dev/";
  const EN = document.documentElement.lang === "en";
  const VB_EN = {
    installateur: ["offerte", "Jansen family, Arnhem. Install hybrid heat pump 5 kW, 1 day with 2 fitters. Replace thermostat. Heat pump € 3,480, thermostat € 210, hourly rate € 60."],
    aannemer: ["offerte", "Mr de Boer, Breda. Rear extension 3x4 m, foundation, frames with sliding door, flat roof with bitumen. Lead time 4 weeks. Sliding door € 4,200."],
    schoonmaak: ["offerte", "Office Bakker Advies, 320 m², cleaning twice a week: desks, 2 toilets and pantry. 20 hours a month at € 34 excl. VAT. Windows once a month € 85."],
    webshop: ["mail", "Hi, I ordered a sofa last week (order 10482) but haven't heard anything about delivery. Could you let me know when it arrives? Thanks, Sanne"],
    horeca: ["mail", "Good afternoon, we'd like to come for dinner with 24 colleagues on Friday 19 December for our Christmas drinks, around 18:30. Do you have a group menu, and is there a vegetarian option? Kind regards, Linda"],
    garage: ["tekst", "Volkswagen Golf 1.5 TSI Life, 2021, 48,000 km, petrol, automatic, adaptive cruise control, Apple CarPlay, parking sensors front and rear, dealer maintained, first owner."],
    makelaar: ["tekst", "Terraced house 1985, 112 m², energy label A, 3 bedrooms, solar panels, south-facing garden, new kitchen 2023, quiet street in Houten."],
    administratie: ["mail", "Hi, I haven't sent in my receipts for the third quarter yet. Until when can I still do that for the VAT return, and do you need the bank statements too? Regards, Mark"],
    transport: ["offerte", "Peters Building Materials, Zwolle. 6 pallets weekly from Zwolle to Utrecht, loading Tuesday at 07:00, delivery before 12:00. Truck with trailer, trip approx. 2 hours, loading and unloading 1 hour. Rate € 95 per hour."],
    uitzend: ["tekst", "Vacancy order picker, distribution centre Tilburg, 3 shifts, 38 hours, € 15.20 per hour plus shift allowance, start immediately, prospect of a permanent contract, forklift certificate is a plus."],
    juridisch: ["mail", "Good afternoon, we would like to update our will now that we have a second child. Roughly what does that cost, which documents should we bring and how soon can we come in? Kind regards, Eva and Mark"]
  };
  const VB_NL = {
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
  const VB = EN ? VB_EN : VB_NL;
  const STD = { offerte: "installateur", mail: "webshop", tekst: "makelaar" };
  const PH = EN ? {
    offerte: "Type your notes: client, job, hours and any prices…",
    mail: "Paste a customer email here (without real names or details)…",
    tekst: "Type the features of your product, car or property…"
  } : {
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
      hint.textContent = EN ? "Type at least a short sentence, like \"bathroom renovation, 2 days, 1 person\". Or pick an example above." : "Typ minimaal een korte zin, zoals \"badkamer verbouwen, 2 dagen, 1 man\". Of kies een voorbeeld hierboven.";
      hint.hidden = false; ta.classList.add("fout"); ta.focus(); return;
    }
    hint.hidden = true; ta.classList.remove("fout");
    knop.disabled = true; knop.textContent = EN ? "Working…" : "Bezig…";
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(EN ? { modus, invoer, taal: "en", website: f.website.value } : { modus, invoer, website: f.website.value }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) meld(d.tekst);
      else if (r.status === 422) meld((EN ? "This demo only makes quotes, replies to customer emails and product or property texts for businesses. Try an example from your industry." : "Deze demo maakt alleen offertes, antwoorden op klantmails en product- of woningteksten voor bedrijven. Probeer een voorbeeld uit je branche."));
      else if (r.status === 400) meld((EN ? "Type a short sentence about the job, the customer question or the product. Or pick an example above." : "Typ een korte zin over het werk, de klantvraag of het product. Of kies een voorbeeld hierboven."));
      else if (r.status === 429) meld((EN ? "You've used the tool a few times. Want to see more? Request a free custom demo with your own examples." : "Je hebt de tool een paar keer gebruikt. Wil je meer zien? Vraag dan een gratis demo op maat aan, met je eigen voorbeelden."));
      else meld((EN ? "The tool is busy right now. Please try again in a few minutes." : "De tool is even druk. Probeer het over een paar minuten opnieuw."));
      if (window.gtag) gtag("event", "demo_gebruikt", { modus, voorbeeld: laatste || "eigen" });
      out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (err) { meld((EN ? "No connection. Please try again." : "Geen verbinding. Probeer het opnieuw.")); }
    knop.disabled = false; knop.textContent = EN ? "Create free draft" : "Maak gratis concept";
  });
  // Resultaat is alleen om te bekijken: niet selecteren of kopiëren
  ["copy", "cut", "contextmenu", "selectstart", "dragstart"].forEach(ev => out.addEventListener(ev, e => { if (e.target.closest("pre")) e.preventDefault(); }));
  document.getElementById("demo-opnieuw").addEventListener("click", () => { ta.value = ""; telBij(); out.hidden = true; f.scrollIntoView({ behavior: "smooth" }); });
  document.getElementById("demo-cta").addEventListener("click", () => { if (window.gtag) gtag("event", "demo_cta_klik", { modus }); });
})();
