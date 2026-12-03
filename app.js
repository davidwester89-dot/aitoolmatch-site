// Demo's met nepgegevens. Geen AI-aanroep: dit laat zien wat de tool doet.
const DEMOS = {
  installateur: {app: "OfferteMaker", color: "#5be07a",
    q: "Fam. de Vries, Alkmaar. Hybride warmtepomp 5 kW buiten, cv-ketel blijft. 1 dag werk, 2 man. Thermostaat vervangen.",
    a: "OFFERTE 2026-118\nHybride warmtepomp 5 kW\n\n• Warmtepomp: €3.480\n• Thermostaat: €210\n• Montage (2 man): €960\n• Materiaal: €145\n\nTotaal incl. btw: €4.795\nISDE: ca. €1.850 terug\n\n✓ Klaar om te versturen"},
  webshop: {app: "KlantHulp", color: "#a64fe0",
    q: "Hoi, ik heb vorige week besteld (#10482) maar nog niks ontvangen?",
    a: "Concept-antwoord:\n\nHoi Sanne,\n\nJe bestelling #10482 is gisteren verzonden met PostNL. Hij wordt morgen tussen 14:00 en 17:00 bezorgd.\n\nTrack & trace: 3SABCD1234567\n\nGroet, Team Lumo\n\n✓ Bestelling gevonden · 1 klik om te versturen"},
  makelaar: {app: "WoningTekst", color: "#ff8a1f",
    q: "Tussenwoning 1985, 112 m², label A, 3 slpk, zonnepanelen, tuin zuid, nieuwe keuken 2023, rustige straat Heiloo.",
    a: "Licht, duurzaam en instapklaar!\n\nIn een rustige straat in Heiloo staat deze verrassend ruime tussenwoning (112 m²) met energielabel A. Dankzij de zonnepanelen blijft de energierekening laag. De moderne keuken (2023) en de zonnige achtertuin op het zuiden maken het helemaal af…\n\n✓ Ook als teaser en Instagram-post"},
  administratie: {app: "BonScan", color: "#4aa8ff",
    q: "📷 bon_gamma_0312.jpg",
    a: "Herkend:\nLeverancier: Gamma\nDatum: 3-12-2026\nBedrag: € 84,70\nBtw 21%: € 14,70\n\nVoorstel grootboek:\n4500 Klein materiaal\n\n⚠ Klant: Jansen Bouw\nNog nodig: factuur huur bus nov.\n\n✓ Klaar om te boeken"},
  salon: {app: "Salon Assistent", color: "#ff5c8a",
    q: "Hoi! Wat kost balayage en kan ik zaterdag nog terecht?",
    a: "Hoi! 👋 Ik ben de digitale assistent van Studio Noor.\n\nBalayage kost vanaf € 145 (incl. knippen en föhnen, ca. 3 uur).\n\nZaterdag is er nog plek om 9:30 en 13:00. Wil je direct boeken? 👉 Boek via de agenda\n\nLiever iemand spreken? Dan belt Noor je terug."}
};

const timers = new WeakMap();
function render(screen, key, play) {
  const d = DEMOS[key];
  screen.innerHTML = `<div class="app"><i style="background:${d.color}"></i>${d.app}</div>
    <div class="bub in"></div><div class="bub out"></div><div class="meta">Gemaakt met AI · controleer voor gebruik</div>`;
  const qi = screen.querySelector(".bub.in"), out = screen.querySelector(".bub.out");
  qi.textContent = d.q;
  if (!play) { out.textContent = d.a; return; }
  clearInterval(timers.get(screen));
  out.innerHTML = '<span class="cur"></span>';
  let i = 0;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce) { out.textContent = d.a; return; }
  const t = setInterval(() => {
    i += 3;
    out.innerHTML = "";
    out.append(document.createTextNode(d.a.slice(0, i)));
    if (i < d.a.length) { const c = document.createElement("span"); c.className = "cur"; out.append(c); }
    else clearInterval(t);
    out.scrollTop = out.scrollHeight;
  }, 22);
  timers.set(screen, t);
}

document.querySelectorAll(".screen[data-demo]").forEach(s => render(s, s.dataset.demo, false));
document.querySelectorAll("[data-play]").forEach(b => b.addEventListener("click", () => {
  const s = document.querySelector(`.screen[data-demo="${b.dataset.play}"]`);
  render(s, b.dataset.play, true);
  s.closest(".phone").scrollIntoView({behavior: "smooth", block: "center"});
}));

// Knoppen vullen het formulier alvast in
document.querySelectorAll("[data-branche]").forEach(a => a.addEventListener("click", () => { document.getElementById("branche").value = a.dataset.branche; }));
document.querySelectorAll("[data-pakket]").forEach(a => a.addEventListener("click", () => { document.getElementById("pakket").value = a.dataset.pakket; }));

// Aanvraag versturen naar /api/aanvraag (Cloudflare Worker, volgt bij livegang)
const form = document.getElementById("form"), msg = document.getElementById("msg");
form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!form.checkValidity()) { msg.textContent = "Vul naam, bedrijf, e-mail en de taak in, en vink de privacyverklaring aan."; msg.style.color = "#ff8a8a"; return; }
  const data = Object.fromEntries(new FormData(form));
  msg.style.color = ""; msg.textContent = "Versturen…";
  try {
    const r = await fetch("/api/aanvraag", {method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(data)});
    if (!r.ok) throw new Error(r.status);
    form.reset();
    msg.style.color = "#5be07a";
    msg.textContent = "Dank je! Je hoort binnen 2 werkdagen van ons, met je demo.";
  } catch (err) {
    msg.style.color = "#ff8a8a";
    msg.textContent = "Versturen lukte niet. Probeer het later nog eens.";
  }
});
