// Homepage: iconenveld, keuzehulp op de pagina, kaart en optelsom. De teksten en prijzen staan in de HTML (scripts/home.py).
import { TOOLS, DOELEN } from './lib/tools.js';
import { match } from './lib/match.js';
import { uitgaand, NOOT_HTML } from './lib/partnerlinks.js';
import { RIJEN, PLEK } from './lib/kaart.js';
import { icoon } from './lib/icoon.js';
import { track } from './consent.js';

const $ = (id) => document.getElementById(id);
const T = Object.fromEntries(TOOLS.map((t) => [t.id, t]));
const stil = matchMedia('(prefers-reduced-motion: reduce)').matches;
const KORT = { lechat: 'Le Chat', claude: 'Claude', gemini: 'Gemini', copilot: 'Copilot' };
const naam = (t) => KORT[t.id] || t.naam;
const opsomming = (l) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} en ${l.at(-1)}`);
const euro = (n) => '€\u00a0' + n.toLocaleString('nl-NL', { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 });
const TAG = '<p class="ptag">Partner<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></p>';

// Op de homepage staat de keuzehulp op de pagina zelf.
document.querySelectorAll('.kop-cta, .nav-cta').forEach((a) => { a.setAttribute('href', '#keuzehulp'); });

// Veld met iconen: per klus schuiven de passende tools naar het midden.
{
  const veld = $('veld'), klus = $('klus'), knop = $('pauze');
  const ids = 'chatgpt claude gemini canva copilot zapier lechat n8n deepl make trengo calcom notuly hubspot tidio intercom metricool tldv amberscript simplybook pitch buffer calendly notta fireflies otter wix wordpress hootsuite pipedrive lookerstudio hostinger zoho googlecloudtranslate leadinfo jouwweb acuity albacross leadfeeder powerbi powerautomate'.split(' ');
  veld.innerHTML = ids.map(icoon).join('');
  const el = Object.fromEntries([...veld.children].map((e) => [e.dataset.id, e]));
  const volg = [...ids];
  let plek = [], rand = 0, actief = [], muis = [0, 0];
  const rooster = () => {
    const z = el.chatgpt.offsetWidth, W = veld.clientWidth, H = veld.clientHeight, s = z * 1.2, rx = Math.min(W * .56, 720), ry = H * .56;
    plek = []; rand = H / 2 - z * .2;
    for (let j = -4; j <= 4; j++) for (let i = -9; i <= 9; i++) {
      const x = (i + (j % 2 ? .5 : 0)) * s, y = j * s * .87;
      plek.push({ x, y, d: Math.hypot(x / rx, y / ry), r: Math.hypot(x, y * 1.02) });
    }
    plek.sort((a, b) => a.r - b.r || Math.abs(a.y) - Math.abs(b.y));
    const kern = plek.slice(0, 7).sort((a, b) => Math.abs(a.y) - Math.abs(b.y) || Math.abs(a.x) - Math.abs(b.x) || a.x - b.x);
    [kern[4], kern[6]] = [kern[6], kern[4]];
    plek = [...kern, ...plek.slice(7).sort((a, b) => a.d - b.d)].slice(0, ids.length);
  };
  const leg = () => volg.forEach((id, i) => {
    const p = plek[i], aan = actief.includes(id), k = Math.max(0, 1 - p.d * .56), diep = 1 - .16 * p.d;
    const s = actief.length ? (aan ? 1.08 : k * .74) : k * 1.06;
    const uit = actief.length ? (aan ? 1.17 : 1.12) : 1;
    const y = p.y * diep * uit;
    el[id].style.transform = `translate3d(${(p.x * diep * uit + muis[0] * 26 * s).toFixed(1)}px,${(y + muis[1] * 18 * s).toFixed(1)}px,0) scale(${s.toFixed(3)})`;
    // Wat buiten het veld valt, blijft weg: anders staat het achter de tekst.
    el[id].style.opacity = Math.abs(y) > rand ? 0 : actief.length ? (aan ? 1 : Math.max(.12, .42 - p.d * .22)) : Math.max(.25, 1.12 - p.d * .55);
    el[id].style.zIndex = aan ? 2 : 1;
  });
  const doelen = Object.keys(DOELEN);
  const kies = (n) => {
    const d = doelen[n];
    actief = d ? match({ doel: d, budget: 'ruim' }).map((r) => r.tool.id).slice(0, 7) : [];
    // Passende tools ruilen van plek met wat er in het midden lag, zo beweegt er niet meer dan nodig.
    actief.forEach((id, i) => { const j = volg.indexOf(id); [volg[i], volg[j]] = [volg[j], volg[i]]; });
    klus.innerHTML = `<div class="in"><strong>${d ? DOELEN[d] : `${ids.length} tools`}</strong><span>${d ? opsomming(actief.map((id) => naam(T[id]))) : 'Je hebt er maar een paar nodig.'}</span></div>`;
    leg();
  };
  let n = -1, klok;
  const loop = (ms) => { clearTimeout(klok); klok = setTimeout(() => { n = n + 1 >= doelen.length ? -1 : n + 1; kies(n); loop(3200); }, ms); };
  const zet = (aan) => { knop.classList.toggle('uit', !aan); knop.setAttribute('aria-label', aan ? 'Beweging pauzeren' : 'Beweging starten'); if (aan) loop(500); else clearTimeout(klok); };
  knop.addEventListener('click', () => zet(knop.classList.contains('uit')));
  rooster(); kies(-1);
  addEventListener('resize', () => { rooster(); leg(); });
  if (!stil) {
    knop.hidden = false;
    new IntersectionObserver(([e]) => { if (knop.classList.contains('uit')) return; if (e.isIntersecting) loop(1700); else clearTimeout(klok); }).observe(veld);
    if (matchMedia('(hover:hover)').matches) veld.parentElement.addEventListener('pointermove', (e) => { muis = [e.clientX / innerWidth - .5, e.clientY / innerHeight - .5]; leg(); });
  }
}

// Keuzehulp: dezelfde vragen en dezelfde puntentelling als op /keuzehulp/.
{
  const VR = [
    ['doel', 'Waar wil je hulp bij?', '', Object.entries(DOELEN)],
    ['budget', 'Wat mag het kosten?', '', [['gratis', 'Alleen gratis'], ['klein', 'Tot ongeveer € 30 per maand'], ['ruim', 'Maakt niet zoveel uit']]],
    ['team', 'Voor hoeveel mensen?', '', [['alleen', 'Alleen ik'], ['klein', '2 tot 10 mensen'], ['groot', 'Meer dan 10 mensen']]],
    ['privacy', 'Moeten je gegevens in de EU staan?', 'Werk je met klantgegevens, dan helpt dat bij de AVG.', [['eu', 'Ja, liefst in de EU'], ['normaal', 'Geen harde eis']]],
    ['techniek', 'Hoe technisch ben je?', '', [['beginner', 'Ik wil het simpel'], ['handig', 'Ik ben redelijk handig'], ['technisch', 'Ik ben technisch']]],
  ];
  const CATEGORIE = { schrijven: '/ai-tekst-schrijven/', notuleren: '/ai-notuleren/', klantcontact: '/ai-chatbot-website/', automatiseren: '/automatiseren-zonder-code/', beeld: '/ai-afbeeldingen-en-ontwerp/', data: '/ai-data-analyse/' };
  const NEUTRAAL = { budget: 'ruim', team: 'alleen', privacy: 'normaal', techniek: 'handig' };
  const EU = { ja: 'In de EU', deels: 'Vooral in de EU' };
  const kh = $('kh');
  let a = {}, stap = 0;
  const vraag = (beweeg) => {
    const [id, v, hint, opt] = VR[stap];
    const oud = Object.fromEntries([...kh.querySelectorAll('.rij .icoon')].map((e) => [e.dataset.id, e.getBoundingClientRect().left]));
    const stand = a.doel ? match({ ...NEUTRAAL, ...a }) : [], top = stand[0]?.score;
    kh.innerHTML = `<div class="vraag"><p class="stap">Vraag ${stap + 1} van ${VR.length}</p><div class="balk"><i style="width:${(stap + 1) / VR.length * 100}%"></i></div><div class="${beweeg ? 'in' : ''}"><h2 tabindex="-1">${v}</h2>${hint ? `<p class="hint">${hint}</p>` : ''}<div class="opties">${opt.map(([w, t]) => `<button type="button" data-v="${w}" aria-pressed="${a[id] === w}">${t}</button>`).join('')}</div></div>
${stand.length ? `<div class="rij" role="img" aria-label="Nu bovenaan: ${naam(stand[0].tool)}">${stand.map((r) => icoon(r.tool.id)).join('')}</div>` : ''}<div class="onder">${stap ? '<button type="button" class="link" data-terug>Vorige vraag</button>' : ''}</div></div>`;
    kh.querySelectorAll('.rij .icoon').forEach((e, i) => {
      const doel = Math.max(.22, 1 - (top - stand[i].score) * .2), was = oud[e.dataset.id];
      e.style.opacity = doel;
      if (stil || !beweeg) return;
      e.style.transition = 'none';
      e.style.transform = was == null ? 'translateY(26px) scale(.6)' : `translateX(${was - e.getBoundingClientRect().left}px)`;
      if (was == null) e.style.opacity = 0;
      e.getBoundingClientRect();
      e.style.transition = ''; e.style.transitionDelay = `${i * 35}ms`; e.style.transform = ''; e.style.opacity = doel;
    });
  };
  // Alleen een maandbedrag dat ook op de prijspagina staat; een intern budgetgetal tonen we nooit.
  const prijs = (t) => (t.prijsMaandBron === 'pagina' ? euro(t.prijsMaand) : t.prijsMaandBron === 'gratis' ? 'Gratis' : 'Zie aanbieder');
  const uitslag = () => {
    const r = match(a), b = r[0], t = b.tool, o = uitgaand(t);
    const knop = o.partner
      ? `<a class="btn" href="${o.href}" rel="${o.rel}"${o.target ? ` target="${o.target}"` : ''} data-vendor="${t.id}" data-cta="partner" data-pos="home_keuzehulp"${o.target ? ` aria-label="Bekijk ${naam(t)} (opent in een nieuw tabblad)"` : ''}>Bekijk ${naam(t)}</a>`
      : `<a class="btn" href="${CATEGORIE[a.doel]}">Vergelijk ${naam(t)}</a>`;
    kh.innerHTML = `<div class="in best"><p class="stap">Dit past het best bij jou</p>${icoon(t.id)}<h2 tabindex="-1">${naam(t)}</h2>${o.partner ? TAG : ''}<p class="intro">${t.wat}</p>
<div class="acties">${knop}<a class="meer" href="/keuzehulp/?${new URLSearchParams(a)}#resultaat">Bekijk het volledige advies</a></div>${o.partner ? NOOT_HTML : ''}
<dl class="cijfers"><div><dt>Gratis versie</dt><dd>${t.gratis === null ? 'Onbekend' : t.gratis ? 'Ja' : 'Nee'}</dd></div><div><dt>Betaald vanaf, per maand</dt><dd>${prijs(t)}</dd></div><div><dt>Gegevens</dt><dd>${EU[t.eu] || 'Niet bevestigd'}</dd></div></dl>
<div class="waarom">${[...b.plus.slice(1), ...b.let_op].slice(0, 3).map((x) => `<p>${x}.</p>`).join('')}</div>
${r.length > 1 ? `<p class="kopje">Ook goed om te bekijken</p><ul class="ook">${r.slice(1, 4).map((x) => `<li>${icoon(x.tool.id)}${naam(x.tool)}</li>`).join('')}</ul>` : ''}
<div class="onder"><button type="button" class="link" data-terug>Vorige vraag</button><button type="button" class="link" data-opnieuw>Opnieuw beginnen</button></div></div>`;
  };
  const toon = () => {
    if (stap < VR.length) vraag(true); else uitslag();
    kh.querySelector('h2').focus({ preventScroll: true });
    if (kh.getBoundingClientRect().top < 0 || stap === VR.length) $('keuzehulp').scrollIntoView();
  };
  kh.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.v) {
      a[VR[stap][0]] = b.dataset.v; stap++;
      if (stap === VR.length) track('quiz_complete', { tool_name: 'home_keuzehulp', doel: a.doel });
    } else if ('terug' in b.dataset) { stap--; delete a[VR[stap][0]]; } else { a = {}; stap = 0; }
    toon();
  });
  vraag(false);
}

// Waar staan je gegevens: de kaart licht op vanaf de plek die de aanbieder noemt.
{
  const cv = $('kaart'), c = cv.getContext('2d'), dock = [...document.querySelectorAll('#dock button')];
  const W = Object.fromEntries(dock.map((b) => [b.dataset.id, [b.dataset.plek, +b.dataset.licht]]));
  const K = 98, R0 = 12, R1 = 92, punten = [];
  RIJEN.slice(R0, R1).forEach((r, j) => { for (let i = 0; i < Math.min(r.length, K); i++) if (r[i] !== ' ') punten.push([i + ((j + R0) % 2 ? .5 : 0), j, r[i] === '#']); });
  const rust = document.createElement('canvas'), rc = rust.getContext('2d');
  const licht = new Float32Array(punten.length), begin = new Float32Array(punten.length);
  let vast = false, nu = dock[0].dataset.id, t0 = 0, raf = 0, gezien = stil, inBeeld = true;
  function teken(t) {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr)) { cv.width = w * dpr; cv.height = h * dpr; vast = false; }
    c.setTransform(dpr, 0, 0, dpr, 0, 0); c.clearRect(0, 0, w, h);
    const s = w / K, y1 = s * .866, [p, sterk] = W[nu], o = PLEK[p || 'midden'], dt = stil ? 9 : (t - t0) / 1000;
    let bezig = false;
    if (vast) c.drawImage(rust, 0, 0, w, h);
    else for (let k = 0; k < punten.length; k++) {
      const [x, y, eu] = punten[k], af = Math.hypot(x - o[0], (y + R0 - o[1]) * .866), f = Math.min(1, Math.max(0, (dt - af * .019) / .5)), wil = eu ? sterk : 0;
      if (f < 1) bezig = true;
      licht[k] = begin[k] + (wil - begin[k]) * f;
      const golf = wil && f > 0 && f < 1 ? Math.sin(f * Math.PI) * .8 : 0, l = licht[k];
      const rand = Math.min(1, (K - x) / 14, (R1 - R0 - y) / 9, (y + 1) / 9, (x + 6) / 10);
      const g = (van, tot) => Math.round(van + (tot - van) * l);
      c.fillStyle = `rgba(${g(eu ? 74 : 48, 95)},${g(eu ? 76 : 49, 218)},${g(eu ? 80 : 52, 209)},${rand})`;
      c.beginPath(); c.arc((x + .5) * s, (y + .5) * y1, s * (.27 + .06 * l + .16 * golf), 0, 7); c.fill();
    }
    // Is het licht uitgewaaierd, dan bewaren we het beeld: daarna beweegt alleen de stip nog.
    if (!vast && !bezig) { rust.width = cv.width; rust.height = cv.height; rc.drawImage(cv, 0, 0); vast = true; }
    if (p && p !== 'midden') {
      const X = (o[0] + .5) * s, Y = (o[1] - R0 + .5) * y1, q = stil ? .5 : (t / 2200) % 1;
      c.strokeStyle = `rgba(255,255,255,${(1 - q) * .8})`; c.lineWidth = 1.6; c.beginPath(); c.arc(X, Y, s * (1 + q * 4.5), 0, 7); c.stroke();
      const gl = c.createRadialGradient(X, Y, 0, X, Y, s * 4);
      gl.addColorStop(0, 'rgba(255,255,255,.75)'); gl.addColorStop(1, 'rgba(255,255,255,0)');
      c.fillStyle = gl; c.beginPath(); c.arc(X, Y, s * 4, 0, 7); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(X, Y, s * .85, 0, 7); c.fill();
      bezig = true;
    }
    raf = bezig && !stil && inBeeld ? requestAnimationFrame(teken) : 0;
  }
  const opnieuw = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(teken); };
  const kies = (id) => {
    nu = id; vast = false; begin.set(licht); t0 = performance.now();
    dock.forEach((b) => b.setAttribute('aria-pressed', b.dataset.id === id));
    document.querySelectorAll('[data-plek-van]').forEach((d) => { d.hidden = d.dataset.plekVan !== id; d.classList.toggle('in', !d.hidden); });
    opnieuw();
  };
  $('dock').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) kies(b.dataset.id); });
  new IntersectionObserver(([e]) => {
    inBeeld = e.isIntersecting;
    if (!inBeeld) return;
    if (gezien) opnieuw(); else { gezien = true; licht.fill(0); kies(nu); }
  }, { threshold: .15 }).observe(cv);
  addEventListener('resize', opnieuw);
}

// Abonnementen optellen. De bedragen komen uit data-prijs op de knoppen.
{
  const GROEP = [
    [['chatgpt', 'claude', 'copilot', 'gemini'], (h) => `zijn ${h} AI-assistenten`],
    [['notta', 'tldv'], (h) => `schrijven ${h} je overleg uit`],
    [['canva', 'pitch'], (h) => `maken ${h} presentaties`],
  ];
  const knoppen = [...document.querySelectorAll('#abo button')], P = Object.fromEntries(knoppen.map((b) => [b.dataset.id, b.dataset]));
  const heb = new Set(knoppen.filter((b) => b.getAttribute('aria-pressed') === 'true').map((b) => b.dataset.id));
  const mensen = $('mensen'), bedrag = $('bedrag');
  const rond = (n) => '€\u00a0' + Math.round(n).toLocaleString('nl-NL');
  let stand = 0, klok;
  const tel = () => {
    const m = +mensen.value, jaar = (id) => P[id].prijs * 12 * (P[id].per === 'gebruiker' ? m : 1);
    knoppen.forEach((b) => b.setAttribute('aria-pressed', heb.has(b.dataset.id)));
    mensen.style.setProperty('--p', `${(m - 1) / 19 * 100}%`);
    $('mlabel').textContent = m === 1 ? 'Alleen ik' : `${m} mensen`;
    const som = [...heb].reduce((s, id) => s + jaar(id), 0);
    const dub = GROEP.map(([g, z]) => [g.filter((id) => heb.has(id)), z]).filter(([g]) => g.length > 1);
    const winst = dub.reduce((s, [g]) => s + g.reduce((x, id) => x + jaar(id), 0) - Math.max(...g.map(jaar)), 0);
    $('dubbel').innerHTML = !heb.size ? '<strong>Nog niets gekozen</strong>Tik een of meer tools aan.'
      : dub.length ? `<strong>Hier kun je minstens ${rond(winst)} besparen</strong>${dub.map(([g, z]) => `${opsomming(g.map((id) => naam(T[id])))} ${z(g.length > 2 ? 'allemaal' : 'allebei')}.`).join(' ')} Vaak heb je aan één genoeg.`
        : '<strong>Geen dubbele tools</strong>Wat je gebruikt, overlapt niet.';
    const van = stand, t0 = performance.now();
    clearInterval(klok);
    if (stil || !van || van === som) { stand = som; bedrag.textContent = rond(som); return; }
    klok = setInterval(() => {
      const f = Math.min(1, (performance.now() - t0) / 450);
      stand = van + (som - van) * (1 - (1 - f) ** 3);
      if (f === 1) { stand = som; clearInterval(klok); }
      bedrag.textContent = rond(stand);
    }, 16);
  };
  $('abo').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; if (!heb.delete(b.dataset.id)) heb.add(b.dataset.id); tel(); });
  mensen.addEventListener('input', tel);
  tel();
}
