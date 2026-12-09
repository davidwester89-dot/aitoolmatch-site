// Websitemaker: bouwt in de browser een voorbeeldsite uit sjablonen. Niets wordt opgeslagen tot iemand Pro aanvraagt.
(() => {
const $ = id => document.getElementById(id);
const esc = s => String(s || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const B = {
  makelaar: {w: "Makelaar", kop: p => `Uw woning verkopen in ${p}? <em>Wij kennen de buurt</em>`, intro: "Eerlijk advies, een scherpe vraagprijs en korte lijnen, van eerste bezichtiging tot de sleutel.", cta: "Gratis waardebepaling", d: ["Verkopen", "Aankopen", "Verhuur", "Taxaties"], t: {Verkopen: "Een vraagprijs en verkoopplan die passen bij uw woning.", Aankopen: "Wij bieden met u mee en zien wat een ander mist.", Verhuur: "Huurders gezocht, gescreend en goed begeleid.", Taxaties: "Gevalideerde taxatie voor hypotheek of erfenis."}, blok: "Nieuw in de verkoop", items: ["Eengezinswoning", "Appartement", "Vrijstaande woning"]},
  hovenier: {w: "Hovenier", kop: p => `Een tuin om in te leven, <em>aangelegd in ${p}</em>`, intro: "Ontwerp, aanleg en onderhoud uit één hand, met een vaste prijs vooraf.", cta: "Plan een tuingesprek", d: ["Tuinontwerp", "Tuinaanleg", "Tuinonderhoud", "Bestrating"], t: {}, blok: "Tuinen die we maakten", items: ["Familietuin met terras", "Strakke stadstuin", "Onderhoud het hele jaar"]},
  aannemer: {w: "Aannemer", kop: p => `Verbouwen in ${p}? <em>Eén aannemer, één aanspreekpunt</em>`, intro: "Aanbouw, renovatie of nieuwbouw: vakkundig gebouwd, netjes opgeleverd en binnen de afgesproken prijs.", cta: "Vraag een offerte aan", d: ["Aanbouw en uitbouw", "Renovatie", "Nieuwbouw", "Onderhoud"], t: {}, blok: "Recente projecten", items: ["Uitbouw met lichtstraat", "Complete renovatie", "Vrijstaande nieuwbouw"]},
  schilder: {w: "Schilder", kop: p => `Strak schilderwerk in ${p}, <em>binnen en buiten</em>`, intro: "Duurzame verf, nette afwerking en een planning waar u op kunt rekenen.", cta: "Vraag een offerte aan", d: ["Buitenschilderwerk", "Binnenschilderwerk", "Houtrotherstel", "Behangen"], t: {}, blok: "Recent werk", items: ["Kozijnen en deuren", "Woonkamer en hal", "Houtrot hersteld"]},
  salon: {w: "Salon", kop: p => `Even tijd voor jezelf, <em>in hartje ${p}</em>`, intro: "Persoonlijk advies, een fijne behandeling en online een afspraak maken wanneer het jou uitkomt.", cta: "Maak een afspraak", d: ["Knippen", "Kleuren", "Behandelingen", "Producten"], t: {}, blok: "Onze salon", items: ["Kleuradvies", "Behandelruimte", "Onze producten"]},
  garage: {w: "Autobedrijf", kop: p => `Onderhoud en APK in ${p}, <em>eerlijk geprijsd</em>`, intro: "Alle merken, vaste prijzen vooraf en je auto dezelfde dag terug.", cta: "Plan je onderhoud", d: ["APK", "Onderhoud", "Banden", "Occasions"], t: {}, blok: "Occasions", items: ["Compacte hatchback", "Ruime stationwagen", "Zuinige hybride"]},
  installateur: {w: "Installateur", kop: p => `Installatiewerk in ${p}, <em>goed geregeld</em>`, intro: "Advies, installatie en onderhoud door eigen monteurs, met een duidelijke afspraak vooraf.", cta: "Vraag een offerte aan", d: ["Advies", "Installatie", "Onderhoud", "Storingen"], t: {}, blok: "Waar we u mee helpen", items: []},
  groothandel: {w: "Groothandel", kop: () => `Alles voor de vakman, <em>snel geleverd</em>`, intro: "Een breed assortiment, scherpe prijzen en levering waar u op kunt rekenen.", cta: "Bekijk assortiment", d: ["Assortiment", "Levering", "Advies", "Service"], t: {}, blok: "Waar we u mee helpen", items: []},
  zakelijk: {w: "Dienstverlening", kop: () => `Zakelijke dienstverlening, <em>persoonlijk geregeld</em>`, intro: "Eén vast aanspreekpunt dat uw bedrijf kent en snel schakelt.", cta: "Plan een kennismaking", d: ["Advies", "Uitvoering", "Ondersteuning"], t: {}, blok: "Waar we u mee helpen", items: []},
  horeca: {w: "Horeca", kop: p => `Gastvrij in ${p}, <em>schuif aan</em>`, intro: "Goed eten, een fijne plek en online reserveren wanneer het u uitkomt.", cta: "Reserveer een tafel", d: ["Lunch", "Diner", "Groepen", "Catering"], t: {}, blok: "Bij ons", items: []},
  webshop: {w: "Webshop", kop: () => `Snel in huis, <em>zorgvuldig gekozen</em>`, intro: "Een assortiment waar we achter staan, snelle verzending en service als er iets is.", cta: "Bekijk de collectie", d: ["Collectie", "Verzending", "Retour", "Service"], t: {}, blok: "Populair", items: []},
  anders: {w: "Bedrijf", kop: (p, c, d) => `${esc(c.naam || "Uw bedrijf")}: <em>${esc((d[0] || "service") + (d.length > 1 ? " en meer" : ""))}</em>${p && p !== "jouw regio" ? " in " + p : ""}`, intro: "Persoonlijk contact, korte lijnen en een duidelijke afspraak vooraf.", cta: "Neem contact op", d: ["Advies", "Uitvoering", "Service"], t: {}, blok: "Waar we u mee helpen", items: []}
};
const S = {
  klassiek: {k: "#13294b", a: "#c8102e", z: "#f4f1ec", h: "linear-gradient(110deg,rgba(19,41,75,.97),rgba(19,41,75,.8) 55%,rgba(19,41,75,.35))", ht: "#fff", em: "#cfe0ff"},
  licht: {k: "#2d6a4f", a: "#d98e2b", z: "#f5f8f3", h: "linear-gradient(180deg,#f3f7f1,#fff)", ht: "#14231a", em: "#2d6a4f"},
  modern: {k: "#111", a: "#16a34a", z: "#f4f4f5", h: "linear-gradient(120deg,#0b0b0b,#1c1c1c)", ht: "#fff", em: "#5be07a"}
};
function site(c) {
  const b = B[c.branche] || B.anders, s0 = S[c.stijl] || S.klassiek, s = c.kleur && c.stijl !== "modern" ? {...s0, k: c.kleur, ...(c.stijl === "klassiek" ? {h: `linear-gradient(110deg,${c.kleur},${c.kleur}ee 55%,${c.kleur}aa)`, em: `color-mix(in srgb,${c.kleur} 25%,#fff)`} : {em: c.kleur})} : s0;
  const d = c.diensten.split(",").map(x => x.trim()).filter(Boolean).slice(0, 4);
  const naam = esc(c.naam || "Jouw bedrijf"), plaats = esc(c.plaats || ""), pk = plaats || "jouw regio";
  const dt = c.dt || [];
  const dien = d.map((x, i) => { const t = dt[i] || b.t[x] || ""; return `<div class="d"><h3>${esc(x)}</h3>${t ? `<p>${esc(t)}</p>` : ""}</div>`; }).join("");
  const iq = b.items.length ? b.items : d.slice(0, 3);
  const fo = (c.fotos || []).filter(u => /^https:\/\//.test(u));
  const iu = u => `url('${String(u).replace(/['"()\\\s<>]/g, encodeURIComponent)}')`;
  const items = iq.map((x, i) => `<div class="h"><div class="i"${fo[i + 1] ? ` style="background:${iu(fo[i + 1])} center/cover"` : ""}></div><b>${esc(x)}</b>${plaats ? `<span>${plaats}</span>` : ""}</div>`).join("");
  const k6 = /^#[0-9a-f]{3}$/i.test(s.k) ? "#" + [...s.k.slice(1)].map(x => x + x).join("") : s.k;
  const heroBg = fo[0] ? (c.stijl === "licht" ? `linear-gradient(90deg,#f3f7f1 42%,rgba(243,247,241,.55) 65%,rgba(243,247,241,0)),${iu(fo[0])} center/cover` : `linear-gradient(105deg,${k6} 38%,${k6}cc 58%,${k6}22),${iu(fo[0])} center/cover`) : "";
  const kop = c.kop ? esc(c.kop).replace(/^(.*?)([,:] )(.+)$/, "$1$2<em>$3</em>") : b.kop(pk, c, d);
  const intro = c.intro || ((c.trots ? c.trots.replace(/[.!]?$/, ". ") : "") + b.intro);
  const cta = c.cta || b.cta;
  const km = (c.kenm && c.kenm.length ? c.kenm.map(x => [x.titel, x.sub]) : [["Vaste prijs", "vooraf, geen verrassingen"], ["1 werkdag", "en u hebt antwoord"]].concat(plaats ? [[plaats, "en omgeving"]] : [])).slice(0, 3);
  const logoHtml = c.logo && c.logoSoort !== "icoon" ? `<img src="${esc(c.logo)}" alt="${naam}" style="height:44px;width:auto;max-width:220px;object-fit:contain;display:block" referrerpolicy="no-referrer">` : `<div style="display:flex;align-items:center;gap:10px">${c.logo ? `<img src="${esc(c.logo)}" alt="" style="height:38px;width:38px;border-radius:8px" referrerpolicy="no-referrer">` : ""}<div><b>${naam}</b><span>${esc(b.w)}</span></div></div>`;
  const contact = c.tel || c.mail ? `<p style="margin-top:10px;opacity:.85">${esc([c.tel, c.mail].filter(Boolean).join(" · "))}</p>` : "";
  return `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><style>
@font-face{font-family:Arch;src:url(/fonts/archivo-black.woff2)}@font-face{font-family:Inter;src:url(/fonts/inter-400.woff2);font-weight:400}@font-face{font-family:Inter;src:url(/fonts/inter-600.woff2);font-weight:600 800}
*{box-sizing:border-box;margin:0;padding:0}body{font-family:Inter,sans-serif;color:#1a2230;background:#fff;line-height:1.55}.w{max-width:1040px;margin:0 auto;padding:0 28px}h1,h2,h3{font-family:Arch;font-weight:400;line-height:1.1}
.n .w{display:flex;justify-content:space-between;align-items:center;height:74px;border-bottom:1px solid #eee}.l b{font-family:Arch;font-size:21px;color:${s.k};font-weight:400;display:block;line-height:1}.l span{font-size:10.5px;letter-spacing:.2em;text-transform:uppercase;color:${s.a};font-weight:800}
nav{display:flex;gap:24px;font-weight:600;font-size:14.5px;color:${s.k}}.btn{display:inline-block;background:${s.a};color:#fff;border-radius:8px;padding:12px 18px;font-weight:700;font-size:14.5px}
.hero{background:${s.h};color:${s.ht}}.hero .w{padding:70px 28px 76px}.k{display:inline-block;border:1px solid rgba(127,127,127,.35);border-radius:99px;padding:5px 12px;font-size:13px;font-weight:600}
.hero h1{font-size:46px;max-width:13em;margin:16px 0}.hero h1 em{font-style:normal;color:${s.em}}.hero p{font-size:17.5px;max-width:32em;opacity:.88}.hero .btn{margin-top:26px}
.z{background:${s.z}}.st .w{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;padding:26px 28px}.st b{display:block;font-family:Arch;font-weight:400;font-size:22px;color:${s.k}}.st span{font-size:13.5px;color:#5a6472}
.sec{padding:60px 0}.sec h2{font-size:30px;color:${s.k};margin-bottom:24px}.ds{display:grid;grid-template-columns:repeat(4,1fr);gap:14px}.d{border:1px solid #e8e8e8;border-radius:14px;padding:20px;background:#fff}.d h3{font-size:17px;color:${s.k};margin-bottom:6px}.d p{font-size:14px;color:#5a6472}
.hs{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}.h{background:#fff;border-radius:14px;overflow:hidden}.h .i{height:130px;background:linear-gradient(150deg,${s.z},${s.k}55)}.h b{display:block;padding:12px 14px 0;color:${s.k}}.h span{display:block;padding:0 14px 14px;font-size:13.5px;color:#5a6472}
.cta .w{background:${s.k};color:#fff;border-radius:18px;padding:32px 36px;display:flex;justify-content:space-between;align-items:center;margin:0 auto 56px}.cta h2{font-size:26px}
@media(max-width:640px){.w{padding:0 18px}nav{display:none}.n .w{height:64px}.n .btn{padding:8px 11px;font-size:12px;line-height:1.25;max-width:48%;text-align:center}.l b{font-size:17px}.hero .w{padding:44px 18px 50px}.hero h1{font-size:31px}.hero p{font-size:16px}.st .w{grid-template-columns:1fr;gap:12px;padding:22px 18px}.ds,.hs{grid-template-columns:1fr}.sec{padding:40px 0}.sec h2{font-size:24px}.w.cta,.cta .w{flex-direction:column;align-items:flex-start;gap:16px;padding:24px 22px}}
</style></head><body><header class="n"${c.logo && /(^|[^a-z])(wit|white|negatief|inverse|light)([^a-z]|$)/i.test(String(c.logo).split("/").pop()) ? ` style="background:${s.k}"` : ""}><div class="w"><div class="l">${logoHtml}</div><nav>${d.slice(0,3).map(x=>`<a>${esc(x)}</a>`).join("")}<a>Contact</a></nav><a class="btn">${esc(cta)}</a></div></header>
<section class="hero"${heroBg ? ` style="background:${heroBg}"` : ""}><div class="w"><span class="k">${esc(b.w)}${plaats ? " in " + plaats : ""}</span><h1>${kop}</h1><p>${esc(intro)}</p><a class="btn">${esc(cta)}</a></div></section>
<section class="st z"><div class="w">${km.map(x => `<div><b>${esc(x[0])}</b><span>${esc(x[1])}</span></div>`).join("")}</div></section>
<section class="sec"><div class="w"><h2>Wat we voor u doen</h2><div class="ds">${dien}</div></div></section>
<section class="sec z"><div class="w"><h2>${esc(b.blok)}</h2><div class="hs">${items}</div></div></section>
<section class="sec"><div class="w cta"><div><h2>Klaar voor de volgende stap?</h2><p>Binnen één werkdag reactie.</p>${contact}</div><a class="btn" style="background:#fff;color:${s.k}">${esc(cta)}</a></div></section></body></html>`;
}
// Laadscherm tijdens het maken: stappen + wat je met je site kunt
const LS = document.createElement("style");
LS.textContent = `.vp{position:relative}.wm-laad{position:absolute;inset:0;z-index:5;background:#0a0a0a;color:#fff;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:24px;gap:14px;transition:opacity .3s}.wm-laad[hidden]{display:none}.wm-laad .sp{width:38px;height:38px;border:3px solid #2a2a2a;border-top-color:#5be07a;border-radius:50%;animation:wmr 0.9s linear infinite}@keyframes wmr{to{transform:rotate(360deg)}}.wm-laad ol{list-style:none;margin:0;padding:0;font-size:15px;line-height:1.9;text-align:left}.wm-laad li{opacity:.35}.wm-laad li.on{opacity:1}.wm-laad li.ok{opacity:.8}.wm-laad li.ok:before{content:"✓ ";color:#5be07a}.wm-laad li.on:before{content:"• ";color:#5be07a}.wm-laad .tip{max-width:30em;border:1px solid #2a2a2a;border-radius:12px;padding:12px 16px;font-size:14px;color:#cfcfcf;min-height:4.2em}.wm-laad .tip b{color:#5be07a;display:block;font-size:12px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:4px}`;
document.head.appendChild(LS);
const TIPS = [
  ["Pro", "Met Pro (€179 per jaar, of €19 per maand) staat deze site live op je eigen domein, met werkend contactformulier en aangemeld bij Google."],
  ["Chatbot", "Voeg een AI-chatbot toe die vragen van bezoekers dag en nacht beantwoordt in jouw stijl (+€29 per maand)."],
  ["Offertetool", "Laat bezoekers zelf een offerte aanvragen die direct in je mail klaarstaat (+€29 per maand)."],
  ["Koppelingen", "Koppel je site aan je agenda, CRM of boekhouding, zodat aanvragen vanzelf op de goede plek komen."],
  ["Stijl", "Niet helemaal je smaak? Kies hieronder een andere stijl, je voorbeeld past zich meteen aan."],
  ["Afmaken", "Liever alles uit handen? Voor €695 schrijven wij alle teksten en zetten we jouw foto's erin."]
];
const laad = document.createElement("div"); laad.className = "wm-laad"; laad.hidden = true; laad.setAttribute("role", "status");
laad.innerHTML = '<div class="sp"></div><ol></ol><div class="tip"></div>';
document.querySelector(".vp").appendChild(laad);
let laadT = [], tipI = Math.floor(Math.random() * TIPS.length);
function toonLaad(stappen, ms) {
  laadT.forEach(clearTimeout); laadT = []; laad.hidden = false;
  const ol = laad.querySelector("ol"); ol.innerHTML = stappen.map(x => `<li>${esc(x)}</li>`).join("");
  const li = [...ol.children], tip = laad.querySelector(".tip");
  const zetTip = () => { const t = TIPS[tipI++ % TIPS.length]; tip.innerHTML = `<b>${esc(t[0])}</b>${esc(t[1])}`; };
  zetTip(); const ti = setInterval(zetTip, 3500); laadT.push(ti);
  li.forEach((x, i) => laadT.push(setTimeout(() => { li.forEach((y, j) => { y.className = j < i ? "ok" : j === i ? "on" : ""; }); }, i * ms)));
  return () => new Promise(r => { li.forEach(y => y.className = "ok"); laadT.forEach(t => { clearTimeout(t); clearInterval(t); }); setTimeout(() => { laad.hidden = true; r(); }, 450); });
}
let scan = {};
const DEMO = "https://atm-demo.matchteller.workers.dev/";
async function leesSite() {
  const u = $("wm-site").value.trim(), st = $("wm-scan-msg"), knop = $("wm-scan");
  if (!/\.[a-z]{2,}/i.test(u)) { st.textContent = "Vul het adres van je website in, bijv. mijnbedrijf.nl"; return; }
  knop.disabled = true; st.textContent = "We lezen je website…";
  document.querySelector(".frame").scrollIntoView({behavior: "smooth", block: "center"});
  const klaar = toonLaad(["Je huidige website lezen", "Logo, kleuren en contactgegevens zoeken", "Teksten voor je nieuwe homepage schrijven", "Je voorbeeld opbouwen"], 2200);
  if (window.ktKlik) ktKlik("websitemaker-scan", "aitoolmatch.nl/website-maken/scan", "");
  try {
    const r = await fetch(DEMO, {method: "POST", credentials: "omit", headers: {"Content-Type": "application/json"}, body: JSON.stringify({modus: "scan", url: u})});
    const j = await r.json(); if (!j.ok) throw new Error(j.fout || r.status);
    scan = {fotos: j.fotos || [], logo: j.logo || "", logoSoort: j.logoSoort || "", kleur: j.kleur || "", kop: j.kop || "", intro: j.intro || "", cta: j.cta || "", dt: j.dienstteksten || [], kenm: j.kenmerken || [], tel: j.telefoon || "", mail: j.email || ""};
    $("wm-naam").value = j.naam || "";
    $("wm-branche").value = B[j.branche] ? j.branche : "anders";
    $("wm-plaats").value = j.plaats || "";
    $("wm-diensten").value = (j.diensten && j.diensten.length ? j.diensten : (B[j.branche] || B.anders).d).join(", ");
    $("wm-trots").value = "";
    const mis = [];
    if (!j.logo || j.logoSoort === "icoon") mis.push("geen logo gevonden, upload het hieronder");
    if (!j.plaats) mis.push("plaats niet gevonden");
    st.className = "smsg"; st.textContent = "Ingelezen. " + (mis.length ? mis.join("; ").replace(/^./, x => x.toUpperCase()) + ". " : "") + "Pas hieronder aan wat niet klopt. Bevalt het? Klik op Zet live met Pro.";
    $("pane-nieuw").hidden = false;
    await klaar(); toon();
  } catch (e) {
    const h = u.replace(/^https?:\/\//, "").replace(/^www\./, "").split(/[/.]/)[0];
    if (h) $("wm-naam").value = h.charAt(0).toUpperCase() + h.slice(1);
    st.className = "smsg fout"; st.innerHTML = 'Je site lezen lukte nu niet. <a href="#" id="wm-zelf" style="color:#fff;text-decoration:underline">Vul het zelf in</a>, je huidige site nemen we mee als je Pro aanvraagt.';
    $("wm-zelf").addEventListener("click", ev => { ev.preventDefault(); $("pane-nieuw").hidden = false; $("wm-naam").focus(); });
    toon();
  } finally { knop.disabled = false; if (!laad.hidden) await klaar(); }
}
const T0n = $("wm-naam").value;
document.querySelectorAll(".keuze .tab").forEach(b => b.addEventListener("click", () => {
  const best = b.dataset.tab === "bestaand";
  document.querySelectorAll(".keuze .tab").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-selected", on); });
  $("pane-bestaand").hidden = !best; $("pane-nieuw").hidden = best; $("wm-scan-msg").textContent = "";
  if (!best && (scan.kop || scan.logo)) { scan = {}; toon(); }
  if (best) $("wm-site").focus();
  if (window.ktKlik) ktKlik("websitemaker-tab-" + b.dataset.tab, "aitoolmatch.nl/website-maken/" + b.dataset.tab, "");
}));
$("wm-scan").addEventListener("click", leesSite);
$("wm-site").addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); leesSite(); } });
const lees = () => ({fotos: scan.fotos || [], naam: $("wm-naam").value.trim(), branche: $("wm-branche").value, plaats: $("wm-plaats").value.trim(), diensten: $("wm-diensten").value, trots: $("wm-trots").value.trim(), stijl: (document.querySelector("input[name=wm-stijl]:checked") || {}).value || "klassiek", logo: scan.logo || "", logoSoort: scan.logoSoort || "", kleur: scan.kleur || "", kop: scan.kop || "", intro: scan.intro || "", cta: scan.cta || "", dt: scan.dt || [], kenm: scan.kenm || [], tel: scan.tel || "", mail: scan.mail || "", url: $("wm-site").value.trim()});
// Eigen logo uploaden: blijft in de browser
if ($("wm-logo")) $("wm-logo").addEventListener("change", e => { const fl = e.target.files && e.target.files[0]; if (!fl || fl.size > 2e6 || !/^image\//.test(fl.type)) return; const rd = new FileReader(); rd.onload = () => { scan.logo = rd.result; scan.logoSoort = "logo"; toon(); }; rd.readAsDataURL(fl); });
$("wm-diensten").addEventListener("change", () => { scan.dt = []; toon(); });
const toon = () => { const c = lees(); $("wm-frame").srcdoc = site(c); $("wm-url").textContent = (c.naam || "jouwbedrijf").toLowerCase().replace(/[^a-z0-9]+/g, "").slice(0, 24) || "jouwbedrijf"; };
$("wm-branche").addEventListener("change", () => { $("wm-diensten").value = (B[$("wm-branche").value] || B.anders).d.join(", "); scan.kop = scan.intro = scan.cta = ""; scan.dt = []; toon(); });
document.querySelectorAll("input[name=wm-stijl]").forEach(r => r.addEventListener("change", toon));
$("wm-maak").addEventListener("click", async () => { const k = toonLaad(["Sjabloon voor je branche kiezen", "Teksten invullen", "Stijl en kleuren toepassen", "Je voorbeeld opbouwen"], 600); setTimeout(async () => { await k(); toon(); }, 2600); if (window.ktKlik) ktKlik("websitemaker-maak-" + $("wm-branche").value, "aitoolmatch.nl/website-maken/voorbeeld", lees().stijl); document.querySelector(".frame").scrollIntoView({behavior: "smooth", block: "center"}); });
// Pro of afmaken aanvragen: stuurt de gekozen instellingen mee naar het bestaande aanvraagformulier (Worker /aanvraag)
const f = $("wm-form"), m = $("wm-msg");
document.querySelectorAll("[data-wm-pakket]").forEach(a => a.addEventListener("click", e => { e.preventDefault(); $("wm-pakket").value = a.dataset.wmPakket; if (window.ktKlik) ktKlik("websitemaker-" + a.dataset.wmPakket.toLowerCase().replace(/[^a-z0-9]+/g, "-"), "aitoolmatch.nl/website-maken/aanvragen", a.closest(".plan") ? "prijzen" : "voorbeeld"); f.scrollIntoView({behavior: "smooth", block: "center"}); const d = $("wm-fdom"), u = $("wm-site").value.trim().replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/.*$/, ""); if (d && !d.value && /\.[a-z]{2,}$/i.test(u)) d.value = u; setTimeout(() => $("wm-fnaam").focus({preventScroll: true}), 600); }));
f.addEventListener("submit", async e => {
  e.preventDefault();
  if (!f.checkValidity()) { m.textContent = "Vul je naam en e-mail in en vink de privacyverklaring aan."; m.style.color = "#ff8a8a"; return; }
  const c = lees(), x = Object.fromEntries(new FormData(f));
  const data = {naam: x.naam, bedrijf: c.naam || x.naam, email: x.email, telefoon: x.telefoon || "", branche: (B[c.branche] || B.anders).w, pakket: x.pakket, taak: `Websitemaker: ${x.pakket}. Plaats: ${c.plaats}. Diensten: ${c.diensten}. Trots op: ${c.trots}. Stijl: ${c.stijl}. Huidige site: ${c.url || "-"}. Domein: ${x.domein || "-"}`, software: "", website: x.website || ""};
  m.style.color = ""; m.textContent = "Versturen…";
  try {
    const r = await fetch("https://klikteller.matchteller.workers.dev/aanvraag", {method: "POST", credentials: "omit", headers: {"Content-Type": "text/plain"}, body: JSON.stringify(data)});
    if (!r.ok) throw new Error(r.status);
    if (window.ktKlik) ktKlik("aanvraag-" + x.pakket.toLowerCase().replace(/[^a-z0-9]+/g, "-"), "aitoolmatch.nl/aanvraag-verstuurd", c.branche);
    f.reset(); m.style.color = "#5be07a"; m.textContent = "Dank je! Binnen één werkdag hoor je van ons hoe we je site live zetten.";
  } catch (err) { m.style.color = "#ff8a8a"; m.textContent = "Versturen lukte niet. Probeer het later nog eens."; }
});
const vp = document.querySelector(".vp"), fr = $("wm-frame");
let modus = matchMedia("(max-width: 700px), (pointer: coarse) and (max-width: 900px)").matches ? "mobiel" : "desktop"; // standaard de weergave van het apparaat van de bezoeker
const schaal = () => {
  if (modus === "mobiel") { const h = Math.min(600, Math.max(460, vp.clientWidth * 0.9)), k = (h - 40) / 780; vp.style.height = h + "px"; fr.style.width = "390px"; fr.style.height = "780px"; fr.style.transform = `scale(${k})`; fr.style.left = Math.round((vp.clientWidth - 390 * k) / 2) + "px"; fr.style.top = "20px"; vp.classList.add("mob"); return; }
  const k = vp.clientWidth / 1040; vp.classList.remove("mob"); fr.style.width = "1040px"; fr.style.height = "1200px"; fr.style.left = "0"; fr.style.top = "0"; fr.style.transform = `scale(${k})`; vp.style.height = Math.round(Math.min(600, 1200 * k)) + "px";
};
const zetModus = m => { modus = m; document.querySelectorAll("[data-wm-modus]").forEach(x => { const on = x.dataset.wmModus === m; x.classList.toggle("on", on); x.setAttribute("aria-pressed", on); }); schaal(); const o = $("wm-vol"); if (o) o.classList.toggle("mob", m === "mobiel"); };
document.querySelectorAll("[data-wm-modus]").forEach(x => x.addEventListener("click", e => { e.preventDefault(); e.stopPropagation(); zetModus(x.dataset.wmModus); if (window.ktKlik) ktKlik("websitemaker-" + x.dataset.wmModus, "aitoolmatch.nl/website-maken/weergave", ""); }));
// volledig scherm: klik op het voorbeeld (geen download, geen rechtsklik)
const vol = () => {
  let o = $("wm-vol");
  if (!o) {
    o = document.createElement("div"); o.id = "wm-vol"; o.setAttribute("role", "dialog"); o.setAttribute("aria-label", "Voorbeeld op volledig scherm");
    o.innerHTML = '<div class="vbar"><span>Je voorbeeld</span><div class="seg"><button type="button" data-wm-modus="desktop">Desktop</button><button type="button" data-wm-modus="mobiel">Mobiel</button></div><button type="button" class="vdicht" aria-label="Sluiten">Sluiten ✕</button></div><div class="vwrap"><iframe title="Je voorbeeldwebsite op volledig scherm" sandbox="allow-same-origin"></iframe></div>';
    o.addEventListener("contextmenu", e => e.preventDefault());
    o.querySelector(".vdicht").addEventListener("click", () => { o.hidden = true; document.body.style.overflow = ""; });
    o.querySelectorAll("[data-wm-modus]").forEach(x => x.addEventListener("click", () => zetModus(x.dataset.wmModus)));
    document.body.appendChild(o);
    addEventListener("keydown", e => { if (e.key === "Escape" && !o.hidden) { o.hidden = true; document.body.style.overflow = ""; } });
  }
  o.querySelector("iframe").srcdoc = fr.srcdoc; o.hidden = false; document.body.style.overflow = "hidden"; zetModus(modus);
  if (window.ktKlik) ktKlik("websitemaker-volledig", "aitoolmatch.nl/website-maken/volledig", modus);
};
vp.addEventListener("click", e => { if (!e.target.closest("a,button")) vol(); });
if ($("wm-volknop")) $("wm-volknop").addEventListener("click", e => { e.preventDefault(); vol(); });
addEventListener("resize", schaal); zetModus(modus);
const T0 = $("wm-trots").value;
$("wm-branche").addEventListener("change", () => { if ($("wm-trots").value === T0) { $("wm-trots").value = ""; toon(); } });
// Pro: kies per jaar (standaard, voordeligst) of per maand
const PER = {jaar: ["€179 <small>per jaar</small>", "Komt neer op €14,92 per maand", "Websitemaker Pro per jaar", "Kies Pro per jaar"], maand: ["€19 <small>per maand</small>", "Maandelijks opzegbaar", "Websitemaker Pro per maand", "Kies Pro per maand"]};
document.querySelectorAll(".ptog button").forEach(b => b.addEventListener("click", () => {
  const v = PER[b.dataset.per]; document.querySelectorAll(".ptog button").forEach(x => { const on = x === b; x.classList.toggle("on", on); x.setAttribute("aria-checked", on); });
  $("pro-prijs").innerHTML = v[0]; $("pro-mo").textContent = v[1]; const k = $("pro-knop"); k.dataset.wmPakket = v[2]; k.textContent = v[3];
  if (window.ktKlik) ktKlik("websitemaker-pro-" + b.dataset.per, "aitoolmatch.nl/website-maken/prijs", "");
}));
const gm = $("wm-gmsg");
const zet = c => {
  const ok = u => typeof u === "string" && /^https:\/\/[^\s"'()<>\\]+$/.test(u);
  scan = {fotos: (c.fotos || []).filter(ok).slice(0, 6), logo: ok(c.logo) ? c.logo : "", logoSoort: c.logoSoort === "icoon" ? "icoon" : "logo", kleur: /^#[0-9a-f]{3,8}$/i.test(c.kleur || "") ? c.kleur : "", kop: c.kop || "", intro: c.intro || "", cta: c.cta || "", dt: c.dt || [], kenm: c.kenm || [], tel: c.tel || "", mail: c.mail || ""};
  $("wm-naam").value = c.naam || ""; $("wm-branche").value = B[c.branche] ? c.branche : "anders"; $("wm-plaats").value = c.plaats || ""; $("wm-diensten").value = c.diensten || ""; $("wm-trots").value = c.trots || "";
  if (c.url) $("wm-site").value = c.url;
  const st = document.querySelector(`input[name=wm-stijl][value="${c.stijl}"]`); if (st) st.checked = true;
  $("pane-nieuw").hidden = false; toon(); setTimeout(() => document.querySelector(".frame").scrollIntoView({block: "center"}), 300);
};
const melding = (t, fout) => { const b = document.createElement("div"); b.className = "wm-bekijk"; if (fout) b.style.borderColor = "#ff8a8a"; b.textContent = t; document.querySelector(".frame").prepend(b); };
const GV = "https://mailsync.matchteller.workers.dev/gratis";
const bk = new URLSearchParams(location.search).get("bekijk");
if (bk && /^[a-f0-9]{32}$/.test(bk)) fetch(GV + "/" + bk, {credentials: "omit"}).then(r => r.json()).then(j => {
  if (!j.ok) { melding("Dit voorbeeld is verlopen en automatisch gewist. Maak hieronder in een minuut een nieuw voorbeeld.", true); return; }
  zet(j.voorbeeld); melding("Dit is je voorbeeldwebsite. Hij blijft bewaard tot en met " + new Date(j.verloopt).toLocaleDateString("nl-NL", {day: "numeric", month: "long"}) + ". Wil je hem live? Kies onderaan Pro.");
  if (window.ktKlik) ktKlik("websitemaker-bekijk", "aitoolmatch.nl/website-maken/bekijk", "");
}).catch(() => melding("Je voorbeeld laden lukte nu niet. Probeer het straks nog eens.", true));
// Gratis: voorbeeld per mail (link 14 dagen geldig)
const gf = $("wm-gform");
if ($("wm-gopen")) $("wm-gopen").addEventListener("click", e => { e.preventDefault(); gf.hidden = false; $("wm-gopen").hidden = true; if (!$("wm-gbedrijf").value) $("wm-gbedrijf").value = $("wm-naam").value.trim(); $("wm-gnaam").focus(); if (window.ktKlik) ktKlik("websitemaker-gratis-open", "aitoolmatch.nl/website-maken/gratis", ""); });
if (gf) gf.addEventListener("submit", async e => {
  e.preventDefault();
  if (!gf.checkValidity()) { gm.style.color = "#ff8a8a"; gm.textContent = "Vul je naam en e-mail in en vink de privacyverklaring aan."; return; }
  const c = lees(); if (/^data:/.test(c.logo)) c.logo = "";
  const knop = gf.querySelector("button"); knop.disabled = true; gm.style.color = ""; gm.textContent = "Versturen…";
  try {
    const r = await fetch(GV, {method: "POST", credentials: "omit", headers: {"Content-Type": "text/plain"}, body: JSON.stringify({naam: $("wm-gnaam").value.trim(), bedrijf: $("wm-gbedrijf").value.trim(), email: $("wm-gmail").value.trim(), akkoord: $("wm-gok").checked, toestemming: $("wm-gtips").checked, website: $("wm-gweb").value, voorbeeld: c})});
    const j = await r.json().catch(() => ({}));
    if (r.status === 429) throw new Error("Je hebt er net al een paar verstuurd. Probeer het over een uur nog eens.");
    if (!r.ok || !j.ok) throw new Error("Versturen lukte niet. Probeer het later nog eens, of download je voorbeeld als bestand.");
    gf.hidden = true; gm.style.color = "#5be07a"; gm.textContent = "Verstuurd! Check je mail (ook de spammap). De link werkt 14 dagen.";
    if (window.ktKlik) ktKlik("aanvraag-gratis-voorbeeld", "aitoolmatch.nl/website-maken/gratis-verstuurd", c.branche);
  } catch (err) { gm.style.color = "#ff8a8a"; gm.textContent = err.message; knop.disabled = false; }
});
toon();
})();
