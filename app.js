// Demo's met nepgegevens. Geen AI-aanroep: dit laat zien wat de tool doet.
// Per branche meerdere voorbeelden; bij elk bezoek en elke keer dat het blok opnieuw in beeld komt een ander.
const APPS = {
  installateur: {app: "OfferteMaker", color: "#5be07a"},
  webshop: {app: "KlantHulp", color: "#a64fe0"},
  makelaar: {app: "WoningTekst", color: "#ff8a1f"},
  administratie: {app: "BonScan", color: "#4aa8ff"},
  salon: {app: "Salon Assistent", color: "#ff5c8a"}
};
const DEMOS = {
  installateur: [
    {q: "Fam. de Vries, Alkmaar. Hybride warmtepomp 5 kW, cv-ketel blijft. 1 dag, 2 man. Thermostaat vervangen.",
     a: "OFFERTE 2026-118\nHybride warmtepomp 5 kW\n\n• Warmtepomp: €3.480\n• Thermostaat: €210\n• Montage (2 man): €960\n• Materiaal: €145\n\nTotaal incl. btw: €4.795\nISDE: ca. €1.850 terug\n\n✓ Klaar om te versturen"},
    {q: "Badkamer Bakker, Heiloo. Douche verplaatsen, nieuwe afvoer, 2 dagen 1 man, tegels levert klant.",
     a: "OFFERTE 2026-121\nBadkamer aanpassen\n\n• Afvoer + leidingwerk: €640\n• Inbouwthermostaat: €385\n• Arbeid (2 dagen): €1.120\n• Afvoer puin: €95\n\nTotaal incl. btw: €2.240\nTegels: door klant geleverd\n\n✓ Klaar om te versturen"},
    {q: "Mevr. Smit, Schagen. Cv-ketel 15 jaar oud, vervangen door HR-combi CW4. Rookgasafvoer kan blijven.",
     a: "OFFERTE 2026-124\nVervangen cv-ketel\n\n• HR-combiketel CW4: €1.690\n• Montage + inregelen: €545\n• Afvoer oude ketel: €65\n\nTotaal incl. btw: €2.300\nTip: vraag naar een hybride optie (subsidie mogelijk)\n\n✓ Klaar om te versturen"}
  ],
  webshop: [
    {q: "Hoi, ik heb vorige week besteld (#10482) maar nog niks ontvangen?",
     a: "Concept-antwoord:\n\nHoi Sanne,\n\nJe bestelling #10482 is gisteren verzonden met PostNL en wordt morgen tussen 14:00 en 17:00 bezorgd.\n\nTrack & trace: 3SABCD1234567\n\nGroet, Team Lumo\n\n✓ Bestelling gevonden"},
    {q: "Kan ik de sneakers in maat 43 nog ruilen voor 44? Heb ze 1x binnen gedragen.",
     a: "Concept-antwoord:\n\nHoi Mark,\n\nZeker! Binnen 30 dagen kun je gratis ruilen. Maat 44 is op voorraad, ik heb hem voor je gereserveerd.\n\nHet retourlabel staat in je mail.\n\nGroet, Team Lumo\n\n✓ Ruilbeleid toegepast"},
    {q: "Mijn pakket kwam beschadigd aan, de vaas is gebroken 😞",
     a: "Concept-antwoord:\n\nHoi Fatima,\n\nWat vervelend! Stuur je een foto van de schade? Dan sturen we kosteloos een nieuwe vaas, je hoeft niets terug te sturen.\n\nGroet, Team Lumo\n\n⚠ Label: schade · prioriteit hoog"}
  ],
  makelaar: [
    {q: "Tussenwoning 1985, 112 m², label A, 3 slpk, zonnepanelen, tuin zuid, nieuwe keuken 2023, rustige straat Heiloo.",
     a: "Licht, duurzaam en instapklaar!\n\nIn een rustige straat in Heiloo staat deze ruime tussenwoning (112 m²) met energielabel A. Dankzij de zonnepanelen blijft de energierekening laag. De moderne keuken uit 2023 en de zonnige tuin op het zuiden maken het af…\n\n✓ Ook als teaser en social-post"},
    {q: "Bovenwoning centrum Alkmaar, 68 m², 2 slpk, dakterras 20 m², VvE €95, label C, opknapper.",
     a: "Wonen boven de stad, met je eigen dakterras!\n\nMidden in het centrum van Alkmaar vind je dit appartement van 68 m² met maar liefst 20 m² dakterras. Met twee slaapkamers en een gezonde VvE (€95 p/m) is dit dé kans om iets moois te maken…\n\n✓ Ook in het Engels"},
    {q: "Vrijstaand 1932, 165 m², 5 slpk, kavel 640 m², garage, rand van Bergen, deels gerenoveerd.",
     a: "Karakter, ruimte en rust aan de rand van Bergen\n\nDeze vrijstaande jaren-30 woning (165 m²) op een kavel van 640 m² combineert authentieke details met moderne comfort. Vijf slaapkamers, een garage en het bos op loopafstand…\n\n✓ Lange tekst, teaser en social-post klaar"}
  ],
  administratie: [
    {q: "📷 bon_gamma_0312.jpg",
     a: "Herkend:\nLeverancier: Gamma\nDatum: 3-12-2026\nBedrag: €84,70\nBtw 21%: €14,70\n\nVoorstel grootboek:\n4500 Klein materiaal\n\n✓ Klaar om te boeken"},
    {q: "📨 Mail klant Jansen Bouw: 'Hierbij de stukken voor Q4, de huur van de bus volgt nog.'",
     a: "Samenvatting:\nKlant: Jansen Bouw\nOnderwerp: aangifte btw Q4\n\nOntvangen: 23 bonnen, 4 facturen\nNog nodig:\n• Factuur huur bus nov.\n• Bankafschrift december\n\n✓ Herinnering klaargezet"},
    {q: "📷 tankbon_shell_2811.pdf",
     a: "Herkend:\nLeverancier: Shell\nDatum: 28-11-2026\nBedrag: €96,40\nBtw 21%: €16,73\n\nVoorstel grootboek:\n4310 Brandstof auto\nKenteken: XK-123-B\n\n✓ Klaar om te boeken"}
  ],
  salon: [
    {q: "Hoi! Wat kost balayage en kan ik zaterdag nog terecht?",
     a: "Hoi! 👋 Ik ben de digitale assistent van Studio Noor.\n\nBalayage kost vanaf €145 (incl. knippen en föhnen, ca. 3 uur).\n\nZaterdag is er nog plek om 9:30 en 13:00. 👉 Boek via de agenda\n\nLiever iemand spreken? Dan belt Noor je terug."},
    {q: "Doen jullie ook gellak? En hoe lang blijft dat zitten?",
     a: "Hoi! 💅 Ja, gellak kost €35 (ca. 45 min).\n\nHet blijft gemiddeld 2 tot 3 weken mooi. Verwijderen bij een nieuwe set is gratis.\n\nDeze week nog plek op donderdag 16:00. 👉 Boek via de agenda"},
    {q: "Ik moet mijn afspraak van morgen 11:00 verzetten, kan dat?",
     a: "Geen probleem! 😊\n\nJe afspraak van morgen 11:00 (knippen dames) kan naar:\n• Vrijdag 10:00\n• Vrijdag 15:30\n• Zaterdag 12:00\n\nWelke past jou? Dan zet ik hem direct om."}
  ]
};

// Per bezoek een andere startvolgorde (geen opslag van gegevens: alleen een teller in deze browser)
let visit = 0;
try { visit = (parseInt(localStorage.getItem("atm_visit") || "0", 10) + 1) % 1000; localStorage.setItem("atm_visit", String(visit)); } catch (e) { visit = Math.floor(Math.random() * 3); }
const shown = {};
function nextExample(key) {
  const list = DEMOS[key];
  if (!(key in shown)) shown[key] = visit % list.length; else shown[key] = (shown[key] + 1) % list.length;
  return list[shown[key]];
}

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const timers = new WeakMap();
function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

function frame(screen, key) {
  const d = APPS[key];
  screen.innerHTML = `<div class="app"><i style="background:${d.color}"></i>${d.app}</div>
    <div class="bub in"></div><div class="bub out" hidden></div><div class="meta">Gemaakt met AI · controleer voor gebruik</div>`;
}

async function play(screen, key) {
  const run = (timers.get(screen) || 0) + 1;
  timers.set(screen, run);
  const ex = nextExample(key);
  frame(screen, key);
  const qi = screen.querySelector(".bub.in"), out = screen.querySelector(".bub.out");
  if (reduce) { qi.textContent = ex.q; out.hidden = false; out.textContent = ex.a; return; }
  // vraag verschijnt rustig
  for (let i = 1; i <= ex.q.length; i += 2) {
    if (timers.get(screen) !== run) return;
    qi.textContent = ex.q.slice(0, i); await sleep(28);
  }
  qi.textContent = ex.q;
  await sleep(700);
  out.hidden = false; out.innerHTML = '<span class="cur"></span>';
  await sleep(900); // "AI denkt na"
  for (let i = 1; i <= ex.a.length; i++) {
    if (timers.get(screen) !== run) return;
    out.textContent = ex.a.slice(0, i);
    const c = document.createElement("span"); c.className = "cur"; out.append(c);
    out.scrollTop = out.scrollHeight;
    await sleep(ex.a[i - 1] === "\n" ? 140 : 32);
  }
  out.textContent = ex.a;
}

const screens = document.querySelectorAll(".screen[data-demo]");
screens.forEach(s => { const k = s.dataset.demo; frame(s, k); s.querySelector(".bub.in").textContent = " "; });

if ("IntersectionObserver" in window) {
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const s = e.target, block = s.closest(".block"), cta = block && block.querySelector(".cta-reveal");
      if (e.isIntersecting) {
        if (!s.dataset.active) { s.dataset.active = "1"; play(s, s.dataset.demo); }
        if (cta) cta.classList.add("on");
      } else {
        delete s.dataset.active; // opnieuw in beeld = volgend voorbeeld
      }
    });
  }, {threshold: 0.6});
  screens.forEach(s => io.observe(s));
} else {
  screens.forEach(s => play(s, s.dataset.demo));
  document.querySelectorAll(".cta-reveal").forEach(c => c.classList.add("on"));
}

// Knoppen vullen het formulier alvast in
const zet = (id, v) => { const el = document.getElementById(id); if (el && v) el.value = v; };
document.querySelectorAll("[data-branche]").forEach(a => a.addEventListener("click", () => zet("branche", a.dataset.branche)));
document.querySelectorAll("[data-pakket]").forEach(a => a.addEventListener("click", () => zet("pakket", a.dataset.pakket)));
// Vanaf een branchepagina: /#aanvragen?b=Makelaar vult de branche alvast in
try { const q = new URLSearchParams(location.search); zet("branche", q.get("branche")); zet("pakket", q.get("pakket")); } catch (e) {}

// Cookiebanner + Google Analytics 4 (laadt pas na "Accepteren", Consent Mode v2)
const GA_ID = "G-28P11JNPY1", CKEY = "atm-consent";
const ban = document.getElementById("consent");
let keuze = null;
try { const c = JSON.parse(localStorage.getItem(CKEY)); if (c && Date.now() - c.t < 365 * 864e5) keuze = c.k; } catch (e) {}
let gaGeladen = false;
function laadGA() {
  if (gaGeladen) return; gaGeladen = true;
  gtag("consent", "update", {analytics_storage: "granted"});
  const sc = document.createElement("script"); sc.async = true; sc.src = "https://www.googletagmanager.com/gtag/js?id=" + GA_ID;
  document.head.append(sc);
  gtag("js", new Date()); gtag("config", GA_ID, {anonymize_ip: true});
}
function kies(ja) {
  keuze = ja ? "ja" : "nee";
  try { localStorage.setItem(CKEY, JSON.stringify({k: keuze, t: Date.now()})); } catch (e) {}
  if (ja) laadGA(); else if (gaGeladen) gtag("consent", "update", {analytics_storage: "denied"});
  if (ban) ban.hidden = true;
}
if (keuze === "ja") laadGA(); else if (!keuze && ban) ban.hidden = false;
if (ban) ban.addEventListener("click", e => { const b = e.target.closest("button[data-c]"); if (b) kies(b.dataset.c === "yes"); });
document.querySelectorAll("[data-consent-open]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); if (ban) ban.hidden = false; }));
const track = (n, p) => { if (keuze === "ja") gtag("event", n, p || {}); };

// Anonieme klikteller (zelfde Worker als de matchsites; geen cookies, geen IP, geen ID's)
const KT = "https://klikteller.matchteller.workers.dev/";
const ktBron = (() => {
  const K = "kt_bron"; let bron = null, op = null;
  try { op = sessionStorage.getItem(K); } catch (e) {}
  try {
    const utm = new URLSearchParams(location.search).get("utm_source");
    if (utm) bron = "utm-" + utm.toLowerCase().replace(/[^a-z0-9.-]/g, "").slice(0, 30);
    else if (!document.referrer) bron = op ? null : "direct";
    else {
      const h = new URL(document.referrer).hostname.replace(/^www\./, "");
      if (h !== location.hostname.replace(/^www\./, "")) {
        const L = [[/(^|\.)gemini\.google\./, "gemini"], [/(^|\.)(chatgpt\.com|chat\.openai\.com)$/, "chatgpt"], [/(^|\.)perplexity\.ai$/, "perplexity"], [/(^|\.)copilot\.microsoft\.com$/, "copilot"], [/(^|\.)claude\.ai$/, "claude"], [/(^|\.)google\./, "google"], [/(^|\.)bing\.com$/, "bing"], [/(^|\.)duckduckgo\.com$/, "duckduckgo"], [/(^|\.)ecosia\.org$/, "ecosia"], [/(^|\.)toolmatch\.nl$/, "toolmatch"]];
        bron = h.replace(/[^a-z0-9.-]/g, "").slice(0, 40);
        for (const [re, n] of L) if (re.test(h)) { bron = n; break; }
      }
    }
  } catch (e) {}
  if (bron) { try { sessionStorage.setItem(K, bron); } catch (e) {} return bron; }
  return op || "intern";
})();
function ktKlik(label, doel, pos) {
  try {
    const w = innerWidth || 1200, grof = matchMedia("(pointer: coarse)").matches;
    const d = w < 768 ? "mobiel" : (grof && w < 1280 ? "tablet" : "desktop");
    fetch(KT, {method: "POST", keepalive: true, credentials: "omit", mode: "no-cors", headers: {"Content-Type": "text/plain"},
      body: JSON.stringify({s: "atm", p: location.pathname, l: label, t: doel, b: ktBron, d, k: pos || ""})}).catch(() => {});
  } catch (e) {}
}
const slug = v => String(v || "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
document.addEventListener("click", e => {
  const a = e.target.closest("a[href$='#aanvragen']");
  if (!a) return;
  const label = a.dataset.branche ? "cta-" + slug(a.dataset.branche) : a.dataset.pakket ? "pakket-" + slug(a.dataset.pakket) : "cta-algemeen";
  const pos = a.closest(".block") ? "demo-blok" : a.closest(".plan") ? "prijzen" : a.closest("header") ? "menu" : a.closest(".hero") ? "hero" : a.closest(".page") ? "branchepagina" : "overig";
  ktKlik(label, "aitoolmatch.nl/aanvragen", pos);
  track("cta_click", {cta: label, position: pos});
});

// Aanvraag versturen naar de Worker (opslag in Cloudflare D1)
const form = document.getElementById("form"), msg = document.getElementById("msg");
if (form) form.addEventListener("submit", async e => {
  e.preventDefault();
  if (!form.checkValidity()) { msg.textContent = "Vul naam, bedrijf, e-mail en de taak in, en vink de privacyverklaring aan."; msg.style.color = "#ff8a8a"; return; }
  const data = Object.fromEntries(new FormData(form));
  msg.style.color = ""; msg.textContent = "Versturen…";
  try {
    const r = await fetch(KT + "aanvraag", {method: "POST", credentials: "omit", headers: {"Content-Type": "text/plain"}, body: JSON.stringify(data)});
    if (!r.ok) throw new Error(r.status);
    ktKlik("aanvraag-" + slug(data.pakket || "onbekend"), "aitoolmatch.nl/aanvraag-verstuurd", slug(data.branche || "-"));
    track("generate_lead", {branche: data.branche || "", pakket: data.pakket || ""});
    form.reset();
    msg.style.color = "#5be07a";
    msg.textContent = "Dank je! Je hoort binnen 2 werkdagen van ons, met je demo.";
  } catch (err) {
    msg.style.color = "#ff8a8a";
    msg.textContent = "Versturen lukte niet. Probeer het later nog eens.";
  }
});
