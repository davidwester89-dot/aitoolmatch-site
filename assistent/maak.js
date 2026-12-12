/* AI-assistent instellen vanaf een URL (productpagina /assistent/ en /en/assistant/), v1 12-12-2026. */
(function () {
  var API = "https://assistent.aitoolmatch.nl", KT = "https://meten.aitoolmatch.nl/";
  var EN = document.documentElement.lang === "en";
  var $ = function (s) { return document.querySelector(s); };
  var ls = window.localStorage, LK = "atm_assistent";
  var test = function () { try { return ls.getItem("atmtest") === "1" || ls.getItem("kt_eigen") === "1" || /utm_source=intern/.test(location.search); } catch (e) { return false; } };
  var stap = function (s, x) { try { if (window.ktStap) window.ktStap("assistent-" + s, x || ""); } catch (e) {} };
  var post = function (pad, b) { return fetch(API + pad, { method: "POST", credentials: "omit", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }).then(function (r) { return r.json().catch(function () { return { ok: false }; }); }); };
  var T = EN ? {
    bezig: "Reading your website…", pag: function (n) { return n + (n === 1 ? " page" : " pages") + " read"; }, klaar: "Done! Your assistant is ready.",
    url: "Enter your website address, for example yourbusiness.com.", bereik: "We couldn't reach that website. Check the address and try again.", limiet: "You've tried a few times already. Please try again tomorrow, or contact us.", fout: "Something went wrong. Please try again.",
    best: "Sending…", bestOk: "Thank you! Your order has been received. You'll get a confirmation by e-mail shortly with the code for your website.", bestFout: "Please fill in all fields and accept the terms."
  } : {
    bezig: "Je website wordt ingelezen…", pag: function (n) { return n + (n === 1 ? " pagina" : " pagina's") + " gelezen"; }, klaar: "Klaar! Je assistent staat klaar.",
    url: "Vul het adres van je website in, bijvoorbeeld jouwbedrijf.nl.", bereik: "We konden die website niet bereiken. Controleer het adres en probeer het nog eens.", limiet: "Je hebt het vandaag al een paar keer geprobeerd. Probeer het morgen opnieuw, of neem contact met ons op.", fout: "Er ging iets mis. Probeer het nog eens.",
    best: "Versturen…", bestOk: "Dank je! Je bestelling is binnen. Je krijgt zo een bevestiging per mail met de code voor je website.", bestFout: "Vul alle velden in en ga akkoord met de voorwaarden."
  };
  var form = $("#as-form"), inp = $("#as-url"), mail = $("#as-mail"), msg = $("#as-msg"), voort = $("#as-voort"), balk = $("#as-balk"), vtekst = $("#as-vtekst");
  var vb = $("#as-voorbeeld"), frame = $("#as-frame"), adres = $("#as-adres"), geenFrame = $("#as-geenframe");
  if (!form) return;
  var huidig = null; try { huidig = JSON.parse(ls.getItem(LK) || "null"); } catch (e) {}
  var q = new URLSearchParams(location.search);
  if (q.get("url")) inp.value = q.get("url");

  function zet(t, fout) { msg.textContent = t || ""; msg.hidden = !t; msg.className = "as-msg" + (fout ? " fout" : ""); }
  function laadWidget(id) {
    var oud = document.getElementById("atm-assistent"); if (oud) oud.remove();
    var oudS = document.querySelector("script[data-atm-w]"); if (oudS) oudS.remove();
    window.__atmAssistent = 0;
    try { for (var k in sessionStorage) if (k.indexOf("atma_") === 0) sessionStorage.removeItem(k); } catch (e) {}
    var s = document.createElement("script"); s.src = "/assistent/w.js?v=1"; s.async = true; s.setAttribute("data-id", id); s.setAttribute("data-open", "1"); s.setAttribute("data-voorbeeld", "1"); s.setAttribute("data-atm-w", "1");
    document.body.appendChild(s);
  }
  function toon(r) {
    vb.hidden = false;
    adres.textContent = r.host || "";
    if (r.inlijst) { frame.src = r.url; frame.hidden = false; geenFrame.hidden = true; }
    else { frame.hidden = true; geenFrame.hidden = false; }
    laadWidget(r.id);
    document.querySelectorAll("[data-as-naam]").forEach(function (el) { el.textContent = r.naam || r.host; });
    var bf = $("#as-bestel"); if (bf) bf.hidden = false;
    vb.scrollIntoView({ behavior: "smooth", block: "start" });
  }
  // Eerste ronde: daarna staat de preview er al. De rest leest door terwijl de bezoeker vragen stelt.
  function lees(r, ronde, eersteKlaar) {
    return post("/lees", { id: r.id, sleutel: r.sleutel }).then(function (x) {
      if (!x || !x.ok) throw new Error("lees");
      var n = x.paginas || 1, tot = Math.max(n + (x.wacht || 0), n);
      balk.style.width = Math.min(96, Math.round(n / Math.min(tot, 50) * 100)) + "%";
      vtekst.textContent = T.pag(n);
      var vs = $("#as-vstand"); if (vs) vs.textContent = x.klaar ? T.pag(n) : T.pag(n) + " · " + (EN ? "still reading…" : "nog bezig…");
      if (ronde === 0 && eersteKlaar) eersteKlaar();
      if (x.klaar || ronde > 14) { if (vs) vs.textContent = T.pag(n); return x; }
      return lees(r, ronde + 1, null);
    });
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var u = inp.value.trim();
    if (!/\.[a-z]{2,}/i.test(u)) { zet(T.url, true); inp.focus(); return; }
    zet("");
    var knop = form.querySelector("button[type=submit]"); knop.disabled = true;
    voort.hidden = false; balk.style.width = "6%"; vtekst.textContent = T.bezig;
    stap("url", u.replace(/^https?:\/\//, "").split("/")[0].slice(0, 50));
    post("/maak", { url: u, email: mail ? mail.value.trim() : "", taal: EN ? "en" : "nl", bron: (function () { try { return sessionStorage.getItem("kt_fbron") || ""; } catch (e) { return ""; } })(), test: test() ? 1 : 0 }).then(function (r) {
      if (!r || !r.ok) { var f = r && r.fout; zet(f === "limiet" || f === "druk" ? T.limiet : f === "url" ? T.url : f === "bereik" ? T.bereik : T.fout, true); voort.hidden = true; knop.disabled = false; stap("mislukt", f || "fout"); return; }
      huidig = { id: r.id, sleutel: r.sleutel, host: r.host, naam: r.naam, url: r.url, inlijst: r.inlijst };
      try { ls.setItem(LK, JSON.stringify(huidig)); } catch (e) {}
      return lees(r, 0, function () {
        balk.style.width = "100%"; vtekst.textContent = T.klaar; knop.disabled = false;
        stap("klaar", r.host);
        if (window.gtag) try { gtag("event", "assistent_klaar", { taal: EN ? "en" : "nl" }); } catch (e) {}
        toon(huidig);
      }).then(function () { return post("/klaar", { id: r.id, sleutel: r.sleutel }); }).catch(function () {});
    }).catch(function () { zet(T.fout, true); voort.hidden = true; knop.disabled = false; stap("mislukt", "netwerk"); });
  });
  // Eerder gemaakt in deze browser: meteen weer tonen
  if (huidig && huidig.id && !q.get("url")) { inp.value = huidig.host || ""; var w = $("#as-weer"); if (w) { w.hidden = false; w.querySelector("button").onclick = function () { toon(huidig); w.hidden = true; }; } }

  // Bestellen
  var bf = $("#as-bestel-form"), bmsg = $("#as-bmsg");
  if (bf) {
    var prijs = { basis: [49, 490], plus: [89, 890], pro: [129, 1290] };
    var som = function () {
      var p = (bf.querySelector("input[name=pakket]:checked") || {}).value || "plus", per = (bf.querySelector("input[name=periode]:checked") || {}).value || "jaar";
      var x = prijs[p], el = $("#as-som");
      if (el) el.textContent = EN ? (per === "jaar" ? "First month free, then $" + x[1].toLocaleString("en-US") + " per year (excl. sales tax/VAT)." : "$" + x[0] + " per month (excl. sales tax/VAT), cancel monthly.") : (per === "jaar" ? "Eerste maand gratis, daarna € " + x[1] + " per jaar (excl. btw)." : "€ " + x[0] + " per maand (excl. btw), maandelijks opzegbaar.");
    };
    bf.addEventListener("change", som); som();
    document.querySelectorAll("[data-kies]").forEach(function (a) { a.addEventListener("click", function () { var r = bf.querySelector("input[name=pakket][value=" + a.getAttribute("data-kies") + "]"); if (r) { r.checked = true; som(); } stap("pakket", a.getAttribute("data-kies")); }); });
    bf.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!bf.checkValidity()) { bmsg.textContent = T.bestFout; bmsg.className = "as-msg fout"; return; }
      var d = Object.fromEntries(new FormData(bf));
      var pk = { basis: "Basis", plus: "Plus", pro: "Pro" }[d.pakket] || "Plus", jaar = d.periode !== "maand";
      var site = huidig ? huidig.url : (d.site || "");
      var data = { naam: d.naam, bedrijf: d.bedrijf, email: d.email, telefoon: d.telefoon || "", branche: "assistent", pakket: "AI-assistent " + pk + (jaar ? " (jaar, 1e maand gratis)" : " (maand)") + (EN ? " USD" : ""),
        taak: (EN ? "[EN] " : "") + "Bestelling AI-assistent " + pk + ", " + (jaar ? "jaarabonnement met proefmaand" : "maandabonnement") + ". Website: " + site + (huidig ? " | Assistent-id: " + huidig.id : "") + (d.via ? " | Aangebracht door: " + String(d.via).slice(0, 80) : ""),
        software: (EN ? "Valuta: USD $" + prijs[d.pakket || "plus"][jaar ? 1 : 0] + (jaar ? "/jaar" : "/maand") + " | Land: " + String(d.land || "").trim() + " | " : "") + "Factuuradres: " + [d.straat, d.postcode, d.plaats].map(function (x) { return String(x || "").trim(); }).join(" | ") };
      bmsg.textContent = T.best; bmsg.className = "as-msg";
      var knop = bf.querySelector("button[type=submit]"); knop.disabled = true;
      var p1 = fetch(KT + "aanvraag", { method: "POST", credentials: "omit", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(data) });
      var p2 = huidig ? post("/bestel", { id: huidig.id, sleutel: huidig.sleutel, pakket: d.pakket, periode: jaar ? "jaar" : "maand", email: d.email, bedrijf: d.bedrijf }) : Promise.resolve({ ok: true });
      Promise.all([p1, p2]).then(function (rs) {
        if (!rs[0].ok) throw new Error("aanvraag");
        bf.innerHTML = '<p class="as-ok">' + T.bestOk + "</p>";
        stap("besteld", d.pakket + "-" + (jaar ? "jaar" : "maand"));
        if (window.gtag) try { gtag("event", "generate_lead", { pakket: "assistent-" + d.pakket, periode: jaar ? "jaar" : "maand", taal: EN ? "en" : "nl" }); } catch (e) {}
      }).catch(function () { bmsg.textContent = T.fout; bmsg.className = "as-msg fout"; knop.disabled = false; });
    });
  }
})();
