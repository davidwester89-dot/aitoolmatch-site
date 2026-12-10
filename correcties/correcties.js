// Correctierondes doorgeven: één gebundelde lijst per ronde. De teller staat bij de mail-worker (per opdracht, sleutel uit de opleveringsmail).
(() => {
  const $ = id => document.getElementById(id);
  const sleutel = (new URLSearchParams(location.search).get("o") || "").trim();
  const API = "https://mailsync.matchteller.workers.dev/correctie/";
  const datum = d => new Date(d + "T12:00:00").toLocaleDateString("nl-NL", {day: "numeric", month: "long"});
  const geen = () => { $("cr-geen").hidden = false; $("cr-blok").hidden = true; };
  if (!/^[0-9a-f]{32}$/.test(sleutel)) return geen();
  let stand = null;
  const teken = () => {
    const n = stand.inbegrepen, g = stand.gebruikt, over = Math.max(0, n - g);
    $("cr-titel").textContent = (stand.bedrijf || "Je opdracht") + (stand.ordernr ? " · bestelling " + stand.ordernr : "");
    $("cr-sub").textContent = over > 0 ? `${Math.min(g, n)} van ${n} correctierondes gebruikt, nog ${over} over.` : `De ${n} correctierondes uit je pakket zijn gebruikt.`;
    $("cr-balk").innerHTML = Array.from({length: n}, (_, i) => `<i${i < g ? ' class="vol"' : ""}></i>`).join("");
    $("cr-eerder").innerHTML = stand.rondes.map(r => `<li>Ronde ${r.ronde} ontvangen op ${datum(r.datum)}${r.status === "meerwerk" ? " (meerwerk)" : ""}</li>`).join("");
    $("cr-knop").textContent = over > 0 ? `Verstuur correctieronde ${g + 1} van ${n}` : "Vraag een meerwerkofferte aan";
    $("cr-noot").textContent = over > 0 ? (over === 1 ? "Dit is je laatste correctieronde binnen je pakket. Zet er dus alles in." : "Na het versturen telt dit als één correctieronde.") : "Je kunt je wijzigingen gewoon insturen. Je krijgt dan eerst een meerwerkofferte met een vast bedrag; we beginnen pas na je akkoord.";
  };
  const meld = (t, soort) => { $("cr-msg").textContent = t; $("cr-msg").className = "cr-msg" + (soort ? " " + soort : ""); };
  fetch(API + sleutel, {credentials: "omit"}).then(r => r.json()).then(j => { if (!j.ok) return geen(); stand = j; $("cr-blok").hidden = false; teken(); }).catch(geen);
  $("cr-form").addEventListener("submit", async e => {
    e.preventDefault();
    const tekst = $("cr-tekst").value.trim(), knop = $("cr-knop");
    if (tekst.length < 10) { meld("Schrijf je wijzigingen in de lijst hierboven.", "fout"); $("cr-tekst").focus(); return; }
    knop.disabled = true; meld("Versturen…");
    try {
      const r = await fetch(API + sleutel, {method: "POST", credentials: "omit", headers: {"Content-Type": "text/plain"}, body: JSON.stringify({tekst, website: $("cr-web").value})});
      const j = await r.json().catch(() => ({}));
      if (!r.ok || !j.ok) throw new Error(j.fout || String(r.status));
      stand = j; teken(); $("cr-tekst").value = "";
      meld(j.status === "meerwerk" ? "Ontvangen. Je krijgt binnen één werkdag een meerwerkofferte. We beginnen pas na je akkoord." : `Ontvangen als correctieronde ${j.ronde} van ${j.inbegrepen}. Je krijgt een bevestiging per mail.`, "ok");
      if (window.ktKlik) ktKlik("correctieronde-" + (j.status === "meerwerk" ? "meerwerk" : j.ronde), "aitoolmatch.nl/correcties", "verstuurd");
    } catch (err) {
      meld(err.message === "net" ? "Je lijst van zojuist is al binnen. Nog iets vergeten? Wacht twee minuten, dan kun je het insturen als volgende ronde." : err.message === "lang" ? "Je lijst is te lang. Kort hem in tot 6000 tekens of mail de rest." : "Versturen lukte niet. Probeer het zo nog eens of mail je lijst naar info@aitoolmatch.nl.", "fout");
    } finally { knop.disabled = false; }
  });
})();
