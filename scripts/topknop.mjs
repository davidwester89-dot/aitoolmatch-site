#!/usr/bin/env node
// Partnerknop direct onder de inleiding (Dave 25-12-2026: "Waardoor klikken gebruikers niet?"). Op deze pagina's, de best
// vertoonde met een partner, stond de eerste partnerknop pas halverwege (34 tot 55% van de tekst).
// Draait na assemble.py op _site, vóór merklogos.mjs (die zet het logo in de knop). De link komt van de bestaande partnerknop
// lager op dezelfde pagina, dus er is één bron voor de trackinglink. Idempotent. Teksten: alleen feiten die op de pagina of
// in onze gids over de partner staan.
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const PTAG = '<span class="ptag">Partner<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
const NOOT = '<p class="pnoot">Sommige links zijn partnerlinks.</p>';
export const TOPKNOPPEN = {
  '/websitebezoekers-herkennen/': { tekst: 'Leadinfo probeer je 14 dagen, zonder creditcard. Daarna betaal je vanaf € 69 per maand bij jaarbetaling.', partners: [['leadinfo', 'Leadinfo']] },
  '/online-afspraken-plannen/': { tekst: 'Cal.com en SimplyBook.me hebben allebei een gratis versie, dus je kunt zonder kosten beginnen.', partners: [['calcom', 'Cal.com'], ['simplybook', 'SimplyBook.me']] },
  '/ai-chatbot-website/': { tekst: 'Wil je dat de bot vragen overdraagt aan je team? Trengo Boost kost € 299 per maand bij jaarbetaling, met 10 gebruikers.', partners: [['trengo', 'Trengo']] },
  '/social-media-inplannen/': { tekst: 'Metricool heeft een gratis versie. Starter kost vanaf € 16 per maand bij jaarbetaling.', partners: [['metricool', 'Metricool']] },
  '/ai-website-maken/': { tekst: 'Wil je meteen beginnen? Bij Hostinger en Wix laat je de AI een eerste website maken.', partners: [['hostinger', 'Hostinger'], ['wix', 'Wix']] },
};
const ANKER = '  </section>\n  <div class="wrap">\n';

export function plaatsTopknop(html, pad) {
  if (html.includes('class="topknop"')) return html;
  const { tekst, partners } = TOPKNOPPEN[pad];
  if (html.split(ANKER).length !== 2) throw new Error(`topknop: geen eenduidige plek op ${pad}`);
  const knoppen = partners.map(([id, naam]) => {
    const m = html.match(new RegExp(`<a class="btn ghost" href="([^"]+)" rel="sponsored nofollow noopener" target="_blank" data-vendor="${id}"`));
    if (!m) throw new Error(`topknop: geen partnerknop ${id} op ${pad}`);
    return `<a class="btn" href="${m[1]}" rel="sponsored nofollow noopener" target="_blank" data-vendor="${id}" data-pos="top" data-cta="partner" aria-label="Bekijk ${naam} (opent in een nieuw tabblad)">Bekijk ${naam}</a>${PTAG}`;
  });
  return html.replace(ANKER, () => `${ANKER}      <div class="topknop"><p>${tekst.replace(/€ /g, '€\u00a0')}</p><p class="topknop-k">${knoppen.join(' ')}</p></div>\n      ${NOOT}\n`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const map = process.argv[2] || '_site';
  for (const pad of Object.keys(TOPKNOPPEN)) {
    const f = join(map, pad, 'index.html');
    writeFileSync(f, plaatsTopknop(readFileSync(f, 'utf8'), pad));
  }
  console.log(`topknop: partnerknop bovenaan op ${Object.keys(TOPKNOPPEN).length} pagina's`);
}
