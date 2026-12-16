// In Chrome op https://aitoolmatch.nl/voorbeeld/<iets>/ uitvoeren: bouwt een vel met assistent-panelen voor de gegeven slugs.
// window.SHEET(slugs, branches, js) -> rects (CSS px) per slug
window.SHEET = async function (items, jsUrl) {
  jsUrl = jsUrl || window.JSURL;
  if (window.__jsurl !== jsUrl) { const js = await fetch(jsUrl).then(r => r.text()); (0, eval)(js); window.__jsurl = jsUrl; }
  document.querySelectorAll('header,section,footer,.demo,script').forEach(x => x.remove());
  let st = document.getElementById('sheet-css');
  if (!st) { st = document.createElement('style'); st.id = 'sheet-css'; document.head.appendChild(st); }
  st.textContent = 'body{background:#fff;margin:0}#vel{display:flex;flex-wrap:wrap;gap:12px;padding:6px;width:1700px;align-items:flex-start}#vel .cel{width:832px}#vel .as{padding:0;max-width:none}#vel .as>p,#vel .as>h2,#vel .as-c{display:none}#vel .as-p{box-shadow:none}';
  let vel = document.getElementById('vel'); if (vel) vel.remove();
  vel = document.createElement('div'); vel.id = 'vel'; document.body.appendChild(vel);
  for (const it of items) {
    const h = await fetch('/voorbeeld/' + it.slug + '/').then(r => r.text());
    const g = (re) => { const m = h.match(re); return m ? m[1] : ''; };
    const tmp = document.createElement('textarea');
    const un = s => { tmp.innerHTML = s; return tmp.value; };
    const c = document.createElement('div'); c.className = 'cel'; c.dataset.slug = it.slug;
    const sec = g(/(<section id="assistent"[^>]*>)/); const at = n => { const m = sec.match(new RegExp('data-' + n + '="([^"]*)"')); return m ? m[1] : ''; };
    const kk = at('k') || g(/--k:([^;}]+)/), aa = at('a') || g(/--a:([^;}]+)/); if (kk) c.dataset.k = kk.trim(); if (aa) c.dataset.a = aa.trim();
    c.dataset.b = it.b; c.dataset.naam = un(g(/<title>(.*?): voorbeeld/)); c.dataset.tel = g(/href="tel:([^"]+)"/);
    const lg = at('logo') || un(g(/class="eigenlogo" src="([^"]+)"/)); if (lg) c.dataset.logo = lg;
    c.dataset.donker = at('donker') || (/class="nav donker"/.test(h) ? '1' : '0');
    if (at('naam')) c.dataset.naam = un(at('naam')); if (sec) c.dataset.tel = at('tel'); c.dataset.tel = (c.dataset.tel || '').replace(/^\+310/, '+31').replace(/^0111213141$/, '');
    vel.appendChild(c); window.ATMassistent(c);
  }
  await Promise.all([...vel.querySelectorAll('img')].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; setTimeout(r, 6000); })));
  scrollTo(0, 0);
  return [...vel.querySelectorAll('.cel')].map(c => { const r = c.querySelector('.as-p').getBoundingClientRect(); return [c.dataset.slug, Math.round(r.x), Math.round(r.y + scrollY), Math.round(r.width), Math.round(r.height)]; });
};
