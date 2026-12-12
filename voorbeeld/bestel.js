/* Bestelbalk op voorbeeldpagina's: wie het voorbeeld mooi vindt, kan het direct bestellen.
   Leest naam en branche uit #assistent (of uit de demo-regel bovenaan) en stuurt door naar het bestelformulier van de websitemaker. */
(function () {
  if (window.__atmBestel) return; window.__atmBestel = 1;
  var as = document.getElementById("assistent"), d = document.querySelector(".demo");
  var naam = (as && as.getAttribute("data-naam")) || ((d && d.textContent.match(/homepage voor (.+?), gemaakt door/)) || [])[1] || "";
  var br = (as && as.getAttribute("data-b")) || "";
  var slug = (location.pathname.match(/^\/voorbeeld\/([a-z0-9-]+)\/?/) || [])[1] || "";
  if (!slug) return;
  // chat-popup "Dave" (AI-assistent) op elke voorbeeldpagina; ?u= wisselt elk uur, zodat een nieuwe chat.js binnen een uur live is (site cachet 4 uur)
  if (!document.querySelector("script[src^='/voorbeeld/chat.js']")) { var sc0 = document.createElement("script"); sc0.src = "/voorbeeld/chat.js?u=" + Math.floor(Date.now() / 36e5); sc0.defer = true; document.body.appendChild(sc0); }
  // huidige website van het bedrijf: host van de eerste foto die niet van ons komt
  var site = "";
  var imgs = document.querySelectorAll("img[src^='https://']");
  for (var i = 0; i < imgs.length; i++) { try { var h = new URL(imgs[i].src).hostname.replace(/^www\./, ""); if (!/aitoolmatch\.nl$|googleusercontent|gstatic|cloudfront|wp\.com$|unsplash|imgix|cdn\./.test(h)) { site = h; break; } } catch (e) {} }
  var q = "voorbeeld=" + encodeURIComponent(slug) + (naam ? "&naam=" + encodeURIComponent(naam) : "") + (br ? "&b=" + encodeURIComponent(br) : "") + (site ? "&site=" + encodeURIComponent(site) : "");
  var u = new URLSearchParams(location.search).get("utm_source") || "";
  var link = "/website-maken/?" + q + "&bestel=1&utm_source=" + encodeURIComponent(u ? "voorbeeld-" + u.slice(0, 30) : "voorbeeld");
  var link2 = "/assistent/?url=" + encodeURIComponent(site) + "&utm_source=" + encodeURIComponent(u ? "voorbeeld-" + u.slice(0, 30) : "voorbeeld") + "&utm_medium=deur2#probeer";
  var kl = function (l) { try { var t = /[?&]utm_source=intern\b/.test(location.search) || localStorage.getItem("atmtest") === "1"; fetch("https://meten.aitoolmatch.nl/", { method: "POST", keepalive: true, credentials: "omit", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ s: t ? "atm-t" : "atm", p: location.pathname, l: l, t: "aitoolmatch.nl/website-maken/voorbeeld-bestel", b: "bestelbalk", d: innerWidth < 768 ? "mobiel" : "desktop" }) }).catch(function () {}); } catch (e) {} };
  var css = document.createElement("style");
  css.textContent = ".atm-bb{position:fixed;left:0;right:0;bottom:0;z-index:60;background:#0f1411;color:#eef3ef;font:14.5px/1.4 system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;box-shadow:0 -6px 24px rgba(0,0,0,.22);transform:translateY(110%);transition:transform .35s}" +
    ".atm-bb.op{transform:none}.atm-bb .w{max-width:1100px;margin:0 auto;padding:12px 20px;display:flex;align-items:center;gap:16px}.atm-bb p{margin:0;flex:1;min-width:0}.atm-bb b{color:#fff}" +
    ".atm-bb a.k{flex:none;text-transform:none;letter-spacing:0;font-size:15px;background:#5be07a;color:#0b1a10;font-weight:800;border-radius:10px;padding:11px 18px;text-decoration:none;white-space:nowrap}.atm-bb a.k:hover{background:#7aeb93}" +
    ".atm-bb a.k2{flex:none;color:#cfe9d6;font-size:13.5px;text-decoration:underline;white-space:nowrap}.atm-bb a.k2:hover{color:#fff}" +
    ".atm-bb button{flex:none;background:none;border:0;color:#9fb0a5;font-size:20px;line-height:1;cursor:pointer;padding:4px 6px}" +
    "body.atm-bb-pad{padding-bottom:76px}" +
    "@media(max-width:480px){header .btn,.nav .btn,header a.btn{white-space:normal;text-align:center;line-height:1.2;max-width:46vw;padding:9px 12px;font-size:13px}header .wrap,.nav .wrap{gap:10px}header .logo,.nav .logo{min-width:0}.feit{min-width:0}.feit b{overflow-wrap:anywhere}}" +
    "@media(max-width:820px){.atm-bb a.k2{display:none}}" +
    "@media(max-width:640px){.atm-bb .w{padding:10px 12px;gap:10px}.atm-bb p{font-size:13px}.atm-bb p span{display:none}.atm-bb a.k{padding:10px 13px;font-size:14px}body.atm-bb-pad{padding-bottom:64px}}";
  document.head.appendChild(css);
  var bar = document.createElement("div"); bar.className = "atm-bb"; bar.setAttribute("role", "region"); bar.setAttribute("aria-label", "Deze website bestellen");
  var e = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  bar.innerHTML = '<div class="w"><p><b>Deze website voor ' + e(naam || "jullie bedrijf") + '?</b> <span>Live op jullie eigen domein, met contactformulier en aangemeld bij Google. </span>Vanaf €179 per jaar.</p>' +
    '<a class="k" href="' + link + '">Bestel deze website</a>' + (site ? '<a class="k2" href="' + link2 + '">Alleen de assistent op de huidige site</a>' : '') + '<button type="button" aria-label="Balk sluiten">×</button></div>';
  document.body.appendChild(bar); document.body.classList.add("atm-bb-pad");
  bar.querySelector("a.k").addEventListener("click", function () { kl("voorbeeld-bestel"); });
  var k2 = bar.querySelector("a.k2"); if (k2) k2.addEventListener("click", function () { kl("voorbeeld-assistent"); });
  bar.querySelector("button").addEventListener("click", function () { bar.classList.remove("op"); document.body.classList.remove("atm-bb-pad"); try { sessionStorage.setItem("atm-bb-dicht", "1"); } catch (x) {} });
  var dicht = false; try { dicht = sessionStorage.getItem("atm-bb-dicht") === "1"; } catch (x) {}
  if (dicht) { document.body.classList.remove("atm-bb-pad"); return; }
  // pas tonen als iemand een flink stuk heeft gekeken, zodat het voorbeeld eerst rustig in beeld is
  var toon = function () { if (!bar.classList.contains("op")) { bar.classList.add("op"); } window.removeEventListener("scroll", sc); };
  var sc = function () { if (scrollY > Math.max(600, (document.body.scrollHeight - innerHeight) * 0.35)) toon(); };
  window.addEventListener("scroll", sc, { passive: true });
})();
