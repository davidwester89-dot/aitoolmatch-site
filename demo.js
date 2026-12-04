// Gratis AI-demo. Tekst gaat alleen naar de AI en wordt niet bewaard.
(function () {
  const API = "https://atm-demo.matchteller.workers.dev/";
  const VB = {
    offerte: "Fam. Jansen, Heiloo. Hybride warmtepomp 5 kW plaatsen, 1 dag met 2 man. Thermostaat vervangen. Warmtepomp € 3.480, thermostaat € 210, uurtarief € 60.",
    mail: "Hoi, ik heb vorige week een bank besteld (order 10482) maar nog niets gehoord over de levering. Kunnen jullie laten weten wanneer hij komt? Groet, Sanne",
    tekst: "Tussenwoning 1985, 112 m², energielabel A, 3 slaapkamers, zonnepanelen, tuin op het zuiden, nieuwe keuken 2023, rustige straat in Heiloo."
  };
  const PH = {
    offerte: "Typ je notities: klant, werk, uren en eventueel prijzen…",
    mail: "Plak hier een klantmail (zonder echte namen of gegevens)…",
    tekst: "Typ de kenmerken van je product of woning…"
  };
  const f = document.getElementById("demo"); if (!f) return;
  const ta = f.querySelector("textarea"), out = document.getElementById("demo-uit"), knop = f.querySelector("button[type=submit]");
  let modus = "offerte";
  f.querySelectorAll("[data-modus]").forEach(b => b.addEventListener("click", () => {
    modus = b.dataset.modus;
    f.querySelectorAll("[data-modus]").forEach(x => x.setAttribute("aria-pressed", x === b ? "true" : "false"));
    ta.placeholder = PH[modus];
  }));
  document.getElementById("demo-vb").addEventListener("click", () => { ta.value = VB[modus]; ta.focus(); });
  const meld = (t) => { out.hidden = false; out.querySelector("pre").textContent = t; };
  f.addEventListener("submit", async (e) => {
    e.preventDefault();
    const invoer = ta.value.trim();
    if (invoer.length < 15) { meld("Typ iets meer tekst, dan heeft de AI genoeg om mee te werken."); return; }
    knop.disabled = true; knop.textContent = "Bezig…";
    try {
      const r = await fetch(API, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ modus, invoer, website: f.website.value }) });
      const d = await r.json().catch(() => ({}));
      if (r.ok && d.ok) meld(d.tekst);
      else if (r.status === 429) meld("Je hebt de demo een paar keer gebruikt. Probeer het over een uur opnieuw, of vraag een demo met je eigen voorbeelden aan.");
      else meld("De demo is even druk. Probeer het over een paar minuten opnieuw.");
      if (window.gtag) gtag("event", "demo_gebruikt", { modus });
    } catch (err) { meld("Geen verbinding. Probeer het opnieuw."); }
    knop.disabled = false; knop.textContent = "Maak concept";
  });
  document.getElementById("demo-kopie").addEventListener("click", () => {
    navigator.clipboard && navigator.clipboard.writeText(out.querySelector("pre").textContent);
  });
})();
