import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { TOPKNOPPEN, plaatsTopknop } from '../scripts/topknop.mjs';

test('topknop: partnerknop vóór de eerste h2, met de trackinglink van de pagina zelf, tag en partnerzin; idempotent', () => {
  for (const [pad, { partners }] of Object.entries(TOPKNOPPEN)) {
    const bron = readFileSync(`.${pad}index.html`, 'utf8');
    const h = plaatsTopknop(bron, pad);
    const blok = h.match(/<div class="topknop">.*?<\/div>\n\s*<p class="pnoot">Sommige links zijn partnerlinks\.<\/p>/s);
    assert.ok(blok, pad);
    assert.ok(blok.index < h.indexOf('<h2', h.indexOf('</h1>')), `${pad}: boven de eerste h2`);
    const links = [...blok[0].matchAll(/<a class="btn" href="([^"]+)" rel="sponsored nofollow noopener"[^>]*data-vendor="([^"]+)"/g)];
    assert.deepEqual(links.map((m) => m[2]), partners.map(([id]) => id), pad);
    for (const [, href] of links) assert.ok(bron.includes(`href="${href}"`), `${pad}: ${href}`);
    assert.equal(blok[0].split('class="ptag"').length - 1, partners.length);
    assert.equal(plaatsTopknop(h, pad), h);
  }
});
test('topknop: draait in de deploy vóór de merklogo\'s', () => {
  const y = readFileSync('.github/workflows/pages.yml', 'utf8');
  assert.ok(y.indexOf('scripts/topknop.mjs _site') > 0 && y.indexOf('scripts/topknop.mjs _site') < y.indexOf('scripts/merklogos.mjs _site'));
});
