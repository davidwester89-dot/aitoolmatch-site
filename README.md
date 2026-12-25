# AI Tool Match (aitoolmatch.nl)

De juiste (AI-)tools voor ondernemers. Statische site, gehost via GitHub Pages vanaf `main` (CNAME aitoolmatch.nl). De gebouwde HTML staat in de repo.

**Naamruil 25-12-2026:** de inhoud van deze repo is omgewisseld met `toolmatch-site`; tot die datum heette de vergelijker ToolMatch op toolmatch.nl. De geschiedenis van beide kanten zit in deze repo. Oude paden van de websitekant sturen via Cloudflare door naar toolmatch.nl (lijst `naamruil_2512`); gebruik die paden hier dus niet opnieuw.

- Bouwen: `npm run build` (= `python3 scripts/build.py`; schrijft alle pagina's, `sitemap.xml` en `robots.txt`). Bron: `scripts/build.py` (home, over, privacy, layout) en `scripts/pages.py` (keuzehulp, contact, disclaimer, partnerlinks, 404, sitemap).
- Testen: `npm test` (bouwt eerst). Altijd groen voor een push.
- Tools: `js/lib/tools.js` (alleen feiten van de site van de aanbieder, met bron en `GECONTROLEERD`-datum; onbekend = `null`).
- Keuzehulp: `js/lib/match.js` (puur, getest; leest nooit partnerlinks) + `js/keuzehulp.js` (UI, `quiz_complete`-event na toestemming).
- Partnerlinks: alleen in `js/lib/partnerlinks.js` (leeg tot goedkeuring; `rel="sponsored nofollow noopener"` + label "partnerlink"; nooit invloed op de volgorde).
- Cookiemelding + GA4 (`G-Y7V72FDMBZ`): `js/consent.js` + `js/lib/consent.js`; gtag laadt pas na Accepteren.
- Niet weghalen: `CNAME`, `google78d915054efb904d.html` (Search Console), `1a0656c79c9a24d7b207ef23fc275cf4.txt` (IndexNow).

Contact: info@aitoolmatch.nl
