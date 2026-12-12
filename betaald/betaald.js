// Stand van een betaling na terugkomst van Mollie. Vraagt de status op bij Worker atm-betaal.
(() => {
  const q = new URLSearchParams(location.search), o = q.get("o") || "", s = q.get("s") || "", $ = id => document.getElementById(id);
  const zet = (kop, tekst) => { $("bd-kop").textContent = kop; $("bd-tekst").textContent = tekst; };
  const mail = " Vragen? Mail ons op info@aitoolmatch.nl.";
  if (s === "onbekend" || !/^[0-9a-f]{32}$/.test(o)) { zet("Deze betaallink klopt niet", "Gebruik de knop uit je bestelmail of de link in je factuur." + mail); return; }
  const eur = b => "€ " + String(b).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const opnieuw = () => { $("bd-link").href = "/betalen/?o=" + o; $("bd-opnieuw").hidden = false; };
  let keer = 0;
  const kijk = async () => {
    keer++;
    try {
      const r = await fetch("https://betalen.aitoolmatch.nl/status/" + o, {credentials: "omit", cache: "no-store"}), j = await r.json();
      if (!j.ok) { zet("Deze betaallink klopt niet", "Gebruik de knop uit je bestelmail of de link in je factuur." + mail); return; }
      $("bd-nr").textContent = "Bestelling " + j.ordernr; $("bd-bedrag").textContent = eur(j.bedrag) + " incl. btw"; $("bd-kaart").hidden = false;
      $("bd-pdf").href = "https://post.aitoolmatch.nl/bestelling/factuur/" + o; $("bd-factuur").hidden = false;
      if (j.status === "betaald") {
        zet("Bedankt, je betaling is binnen", "We gaan voor je aan de slag."); $("bd-verder").hidden = false; $("bd-opnieuw").hidden = true;
        // 12-12 klant werft klant: eigen deellink (code = ordernummer), allebei een maand gratis
        try {
          const link = "https://aitoolmatch.nl/?via=" + encodeURIComponent(j.ordernr), tekst = "Ik werk met AI Tool Match. Via deze link krijg je je eerste maand gratis: " + link;
          $("bd-deellink").value = link; $("bd-deel").hidden = false;
          $("bd-wa").href = "https://wa.me/?text=" + encodeURIComponent(tekst);
          $("bd-mail").href = "mailto:?subject=" + encodeURIComponent("Een maand gratis bij AI Tool Match") + "&body=" + encodeURIComponent(tekst);
          $("bd-kopieer").addEventListener("click", () => { (navigator.clipboard ? navigator.clipboard.writeText(link) : Promise.reject()).catch(() => { $("bd-deellink").select(); document.execCommand("copy"); }); $("bd-kopieer").textContent = "Gekopieerd"; if (window.ktKlik) ktKlik("deellink", "aitoolmatch.nl/betaald/", "kopieer"); });
          [["bd-wa", "whatsapp"], ["bd-mail", "mail"]].forEach(([id, l]) => $(id).addEventListener("click", () => { if (window.ktKlik) ktKlik("deellink", "aitoolmatch.nl/betaald/", l); }));
        } catch (e) {}
        fetch("https://post.aitoolmatch.nl/bestelling/betaald", {method: "POST", credentials: "omit", headers: {"Content-Type": "text/plain"}, body: "{}", keepalive: true}).catch(() => {});
        if (window.ktKlik) ktKlik("bestelling-betaald", "aitoolmatch.nl/betaald/", "");
        return;
      }
      if (s === "incasso" || j.incasso) { zet("We schrijven dit bedrag automatisch af", "Je hoeft niets te doen. Zodra de afschrijving rond is, staat je betaling hier als ontvangen." + mail); return; }
      if (s === "later") { zet("Online betalen staat nog niet open", "Voor deze bestelling sturen we je de betaallink per mail, binnen één werkdag." + mail); return; }
      if (s === "fout") { zet("De betaalpagina openen lukte nu niet", "Probeer het zo nog eens met de knop hieronder." + mail); opnieuw(); return; }
      // net terug van Mollie: de melding kan een paar tellen later komen
      if (keer < 5) { zet("Even kijken naar je betaling", "We wachten op de bevestiging van Mollie."); setTimeout(kijk, 3000); return; }
      zet("Je betaling is nog niet afgerond", "Lukte het betalen niet? Probeer het opnieuw met de knop hieronder."); opnieuw();
    } catch (e) { zet("De stand ophalen lukte nu niet", "Vernieuw de pagina over een minuut." + mail); }
  };
  kijk();
})();
