#!/usr/bin/env node
// TIJDELIJK (2-1-2027). Daisycon keurt medium 440699 opnieuw, omdat het nu AI Tool Match op aitoolmatch.nl heet.
// Tot de goedkeuring stuurt Daisycon elke klik op een link met wi=440699 naar een vreemde winkelpagina (manymorestores.com).
// Daarom gaan de knoppen van Leadinfo, Hostinger en NordVPN zolang rechtstreeks naar de aanbieder.
// Draait als laatste op _site; de pagina's in de repo en js/lib/partnerlinks.js houden de partnerlink.
// Medium goedgekeurd en links getest? Dan dit bestand en de stap in .github/workflows/pages.yml verwijderen.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const DIRECT = {
  20609: 'https://www.leadinfo.com/nl/tarieven/',
  16780: 'https://www.hostinger.com/nl/website-maken-met-ai',
  13179: 'https://nordvpn.com/nl/',
};
const LINK = /https:\/\/[a-z0-9]+\.net\/c\/\?si=(\d+)&amp;[^"]*\bwi=440699\b[^"]*/g;

const map = process.argv[2] || '_site';
let n = 0;
for (const pad of readdirSync(map, { recursive: true }).filter((p) => p.endsWith('.html'))) {
  const f = join(map, pad);
  const oud = readFileSync(f, 'utf8');
  const nieuw = oud.replace(LINK, (_, si) => {
    if (!DIRECT[si]) throw new Error(`daisycon-keuring: geen rechtstreeks adres voor campagne ${si} op ${pad}`);
    n++;
    return DIRECT[si];
  });
  if (nieuw.includes('wi=440699')) throw new Error(`daisycon-keuring: er blijft een link over op ${pad}`);
  if (nieuw !== oud) writeFileSync(f, nieuw);
}
if (!n) throw new Error('daisycon-keuring: geen enkele link gevonden; is deze stap nog nodig?');
console.log(`daisycon-keuring: ${n} links tijdelijk rechtstreeks`);
