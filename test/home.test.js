// Homepage in de stijl van 27-12-2026: tekst en prijzen staan in de HTML, home.js voegt alleen beweging en rekenwerk toe.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { TOOLS, DOELEN } from '../js/lib/tools.js';
import { VECTOR, icoon } from '../js/lib/icoon.js';
import { PLEK } from '../js/lib/kaart.js';

const ROOT = new URL('..', import.meta.url).pathname;
execFileSync('python3', ['scripts/build.py'], { cwd: ROOT });
const home = readFileSync(join(ROOT, 'index.html'), 'utf8');
const T = Object.fromEntries(TOOLS.map((t) => [t.id, t]));

test('home: iconen bestaan en build.py en icoon.js kennen dezelfde vectoriconen', () => {
  assert.deepEqual([...VECTOR].sort(), readdirSync(join(ROOT, 'img/icoon')).map((f) => f.replace('.svg', '')).sort());
  for (const [, src] of home.matchAll(/<img src="([^"]+)"/g)) assert.ok(existsSync(join(ROOT, src)), src);
  for (const [, id, src] of home.matchAll(/<span class="icoon" data-id="([^"]+)"><img src="([^"]+)"/g)) assert.ok(icoon(id).includes(`src="${src}"`), id);
});

test('home: prijzen in de optelling komen van de prijspagina en kloppen met tools.js', () => {
  const knoppen = [...home.matchAll(/<button type="button" data-id="([^"]+)" data-prijs="([^"]+)" data-per="([^"]+)"/g)];
  assert.ok(knoppen.length >= 10);
  for (const [, id, prijs, per] of knoppen) {
    assert.equal(T[id].prijsMaandBron, 'pagina', id);
    assert.equal(+prijs, T[id].prijsMaand, id);
    assert.equal(per, T[id].prijsPer, id);
  }
  const js = readFileSync(join(ROOT, 'js/home.js'), 'utf8');
  assert.match(js, /t\.prijsMaandBron === 'pagina' \? euro\(t\.prijsMaand\)/, 'intern budgetgetal nooit tonen');
  assert.equal(js.match(/prijsMaand\b/g).length, 1);
});

test('home: de kaart zegt per tool hetzelfde als tools.js', () => {
  const dock = [...home.matchAll(/data-id="([^"]+)" data-plek="([^"]*)" data-licht="([^"]+)"/g)];
  assert.ok(dock.length >= 5);
  for (const [, id, plek, licht] of dock) {
    assert.equal(licht, { ja: '1', deels: '0.42' }[T[id].eu] || '0', id);
    assert.ok(plek === '' || PLEK[plek], id);
    assert.ok(home.includes(`data-plek-van="${id}"`), id);
  }
});

test('home: zonder JavaScript is de eerste vraag een rij links naar de keuzehulp', () => {
  for (const d of Object.keys(DOELEN)) assert.ok(home.includes(`href="/keuzehulp/?doel=${d}"`), d);
  assert.match(home, /<script type="module" src="\/js\/home\.js\?v=/);
});
