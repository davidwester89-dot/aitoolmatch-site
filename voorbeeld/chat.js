/* Chat-popup op voorbeeldpagina's (/voorbeeld/<slug>/): na 5 s een rustige uitnodiging van "Dave"
   (AI-assistent namens Dave, duidelijk zo benoemd). Vragen, twijfel wegnemen, bestellen of Dave zelf laten terugbellen.
   Mock-up: ?chatmock=1 (open) of ?chatmock=teaser. */
(function () {
  if (window.__atmChat) return; window.__atmChat = 1;
  var slug = (location.pathname.match(/^\/voorbeeld\/([a-z0-9-]+)\/?$/) || [])[1];
  if (!slug) return;
  var as = document.getElementById("assistent");
  var naam = (as && as.getAttribute("data-naam")) || "jullie bedrijf";
  var q = new URLSearchParams(location.search), mock = q.get("chatmock");
  var ss = window.sessionStorage, KEY = "atmchat-" + slug;
  var FOTO = "/brand/mail-portret.png";

  var css = document.createElement("style");
  css.textContent = [
    ".atc{position:fixed;right:24px;bottom:24px;z-index:70;font:15px/1.45 Inter,system-ui,-apple-system,'Segoe UI',Roboto,sans-serif;color:#141614;-webkit-font-smoothing:antialiased}",
    ".atc *{box-sizing:border-box}",
    ".atc-av{width:44px;height:44px;border-radius:50%;flex:none;display:block;background:#1b2e4f}",
    ".atc-who{display:flex;align-items:center;gap:12px}",
    ".atc-who b{display:block;font-weight:600;font-size:15px;letter-spacing:-.01em}",
    ".atc-tag{display:inline-flex;align-items:center;gap:5px;font-size:12.5px;color:#55605a}",
    ".atc-tag i{width:14px;height:14px;border-radius:4px;background:#e6f7ea;color:#1d7a3a;font:600 10px/14px Inter,sans-serif;text-align:center;font-style:normal}",
    /* uitnodiging */
    ".atc-t{width:340px;background:rgba(255,255,255,.96);backdrop-filter:blur(18px);-webkit-backdrop-filter:blur(18px);border:1px solid rgba(0,0,0,.06);border-radius:22px;padding:16px 16px 14px;box-shadow:0 18px 50px rgba(10,20,14,.16),0 2px 8px rgba(10,20,14,.06);opacity:0;transform:translateY(14px) scale(.98);transition:opacity .45s ease,transform .45s cubic-bezier(.2,.8,.2,1)}",
    ".atc-t.op{opacity:1;transform:none}",
    ".atc-t p{margin:12px 0 12px;font-size:15px}",
    ".atc-x{position:absolute;top:10px;right:10px;width:28px;height:28px;border:0;border-radius:50%;background:transparent;color:#7a837e;font-size:18px;line-height:28px;cursor:pointer}",
    ".atc-x:hover{background:#f0f2f0}",
    ".atc-chips{display:flex;flex-wrap:wrap;gap:8px}",
    ".atc-chips button{border:1px solid #dfe5e0;background:#fff;color:#141614;border-radius:999px;padding:7px 13px;font:500 14px/1.2 Inter,sans-serif;cursor:pointer;transition:border-color .2s,background .2s}",
    ".atc-chips button:hover{border-color:#1d7a3a;background:#f3fbf5}",
    /* venster */
    ".atc-p{width:380px;height:600px;max-height:calc(100vh - 48px);display:flex;flex-direction:column;background:#fff;border-radius:24px;overflow:hidden;box-shadow:0 24px 70px rgba(10,20,14,.2),0 2px 10px rgba(10,20,14,.06);border:1px solid rgba(0,0,0,.06)}",
    ".atc-h{padding:16px 18px;border-bottom:1px solid #eef1ee;display:flex;align-items:center;gap:12px;position:relative}",
    ".atc-h .atc-x{top:50%;margin-top:-14px;right:12px}",
    ".atc-m{flex:1;overflow:auto;padding:18px 16px 8px;background:#f7f8f6;display:flex;flex-direction:column;gap:10px}",
    ".atc-b{max-width:84%;padding:10px 14px;border-radius:18px;font-size:14.5px;white-space:pre-line}",
    ".atc-b.bot{background:#fff;border:1px solid #e9ece9;border-top-left-radius:6px;align-self:flex-start}",
    ".atc-b.ik{background:#141614;color:#fff;border-top-right-radius:6px;align-self:flex-end}",
    ".atc-sys{align-self:center;font-size:12.5px;color:#6b746f;background:#eef1ee;border-radius:999px;padding:4px 12px}",
    ".atc-kaart{align-self:flex-start;width:84%;background:#fff;border:1px solid #e9ece9;border-radius:18px;padding:14px;display:flex;flex-direction:column;gap:8px}",
    ".atc-pak{display:flex;justify-content:space-between;align-items:baseline;border:1px solid #e3e8e4;border-radius:12px;padding:10px 12px;cursor:pointer}",
    ".atc-pak.on{border-color:#1d7a3a;background:#f3fbf5}",
    ".atc-pak>span{white-space:nowrap;margin-left:10px}.atc-pak b{font-weight:600}.atc-pak span{font-size:13px;color:#55605a}.atc-pak em{font-style:normal;font-size:11.5px;color:#1d7a3a;font-weight:600;margin-left:6px}",
    ".atc-go{display:block;text-align:center;background:#141614;color:#fff;text-decoration:none;border-radius:12px;padding:11px;font-weight:600;margin-top:4px}",
    ".atc-f{padding:10px 12px 12px;border-top:1px solid #eef1ee;background:#fff}",
    ".atc-f .atc-chips{margin-bottom:10px}",
    ".atc-in{display:flex;align-items:center;gap:8px;background:#f3f5f3;border-radius:999px;padding:5px 5px 5px 16px}",
    ".atc-in input{flex:1;border:0;background:transparent;font:15px Inter,sans-serif;outline:0;min-width:0;color:#141614}",
    ".atc-in button{width:36px;height:36px;border-radius:50%;border:0;background:#141614;color:#fff;font-size:17px;cursor:pointer}",
    ".atc-dot{display:inline-flex;gap:4px;padding:14px 16px}.atc-dot i{width:6px;height:6px;border-radius:50%;background:#aab3ad;animation:atcd 1.2s infinite}.atc-dot i:nth-child(2){animation-delay:.15s}.atc-dot i:nth-child(3){animation-delay:.3s}",
    "@keyframes atcd{0%,60%,100%{opacity:.3}30%{opacity:1}}",
    "@media (max-width:640px){",
    ".atc{right:12px;left:12px;bottom:12px}",
    ".atc-t{width:auto;padding:14px 14px 12px}.atc-t p{margin:10px 0;font-size:14.5px}.atc-t .atc-chips{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.atc-t .atc-chips button{white-space:nowrap;flex:none}",
    ".atc.vol{left:0;right:0;bottom:0;top:0}",
    ".atc.vol .atc-p{width:100%;height:100%;max-height:none;border-radius:0;border:0}",
    "}"
  ].join("");
  document.head.appendChild(css);

  var root = document.createElement("div");
  root.className = "atc"; root.setAttribute("role", "dialog"); root.setAttribute("aria-label", "Chat met de assistent van Dave");
  var wie = '<div class="atc-who"><img class="atc-av" src="' + FOTO + '" alt="Dave van AI Tool Match" width="44" height="44">' +
    '<div><b>Dave · AI Tool Match</b><span class="atc-tag"><i>AI</i>Assistent namens Dave</span></div></div>';

  function teaser() {
    root.className = "atc";
    root.innerHTML = '<div class="atc-t">' + '<button class="atc-x" aria-label="Sluiten">×</button>' + wie +
      '<p>Wat vindt u van het voorbeeld voor ' + naam + '? Stel gerust een vraag, ik help u verder.</p>' +
      '<div class="atc-chips"><button>Wat kost dit?</button><button>Hoe gaat het verder?</button><button>Ik wil bestellen</button></div></div>';
    document.body.appendChild(root);
    requestAnimationFrame(function () { requestAnimationFrame(function () { root.firstChild.classList.add("op"); }); });
  }

  function paneel(berichten) {
    root.className = "atc vol";
    root.innerHTML = '<div class="atc-p"><div class="atc-h">' + wie + '<button class="atc-x" aria-label="Sluiten">×</button></div>' +
      '<div class="atc-m"></div>' +
      '<div class="atc-f"><div class="atc-chips"><button>Wat kost dit?</button><button>Bel mij terug</button></div>' +
      '<div class="atc-in"><input type="text" placeholder="Typ uw vraag" aria-label="Uw vraag"><button aria-label="Versturen">↑</button></div></div></div>';
    if (!root.parentNode) document.body.appendChild(root);
    var m = root.querySelector(".atc-m");
    (berichten || []).forEach(function (b) {
      var el;
      if (b[0] === "kaart") { el = document.createElement("div"); el.className = "atc-kaart"; el.innerHTML = b[1]; }
      else if (b[0] === "dots") { el = document.createElement("div"); el.className = "atc-b bot atc-dot"; el.innerHTML = "<i></i><i></i><i></i>"; }
      else { el = document.createElement("div"); el.className = b[0] === "sys" ? "atc-sys" : "atc-b " + b[0]; el.textContent = b[1]; }
      m.appendChild(el);
    });
  }

  var MOCK = [
    ["sys", "U chat met een AI-assistent. Dave leest mee."],
    ["bot", "Wat vindt u van het voorbeeld voor " + naam + "? Stel gerust een vraag, ik help u verder."],
    ["ik", "Ziet er goed uit. Maar klopt zo'n samenvatting wel altijd? We werken met vertrouwelijke dossiers."],
    ["bot", "Terechte vraag. De tool maakt alleen een concept: een advocaat leest altijd mee voordat er iets de deur uit gaat. Uw gegevens blijven in de EU, het account staat op uw naam en u krijgt een verwerkersovereenkomst.\n\nEerst ziet u een gratis demo met uw eigen voorbeelden. Past hij niet, dan stopt het daar."],
    ["ik", "Wat kost het en hoe bestel ik?"],
    ["kaart", '<div style="font-size:14.5px">Eerst een gratis demo, daarna een vaste prijs. Prijzen excl. btw.</div>' +
      '<div class="atc-pak"><div><b>Start</b><br><span>één tool voor één taak</span></div><span>€895 + €45 p/m</span></div>' +
      '<div class="atc-pak on"><div><b>Pro</b><em>Aanbevolen</em><br><span>chatbot of koppeling</span></div><span>€1.895 + €139 p/m</span></div>' +
      '<div class="atc-pak"><div><b>Ultra</b><br><span>meerdere taken en koppelingen</span></div><span>vanaf €4.950</span></div>' +
      '<a class="atc-go" href="#">Bestellen</a><div style="font-size:12.5px;color:#6b746f;text-align:center">Liever eerst even bellen met Dave? Tik op "Bel mij terug".</div>']
  ];

  function sluit() { try { ss.setItem(KEY, "dicht"); } catch (e) {} root.remove(); }
  root.addEventListener("click", function (e) {
    if (e.target.closest(".atc-x")) return sluit();
    if (e.target.closest(".atc-t")) paneel([["sys", "U chat met een AI-assistent. Dave leest mee."], ["bot", "Wat vindt u van het voorbeeld voor " + naam + "? Stel gerust een vraag, ik help u verder."]]);
  });

  if (mock === "1") return paneel(MOCK);
  if (mock === "teaser") return teaser();
  try { if (ss.getItem(KEY) === "dicht") return; } catch (e) {}
  setTimeout(teaser, 5000);
})();
