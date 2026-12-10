// atm-betaal: betaallink voor webbestellingen van AI Tool Match via Mollie.
// Geen sleutels in de code: secret MOLLIE_KEY. D1-binding DB (klikteller), tabel bestelling (aangemaakt door de mail-worker bij de bestelbevestiging).
// GET  /betaal/<sleutel>   maakt een Mollie-betaling voor het factuurbedrag en stuurt de klant door naar de betaalpagina
// GET  /status/<sleutel>   status voor aitoolmatch.nl/betaald/
// POST /mollie/webhook     Mollie meldt een statuswijziging; we halen de betaling zelf op bij Mollie en zetten de bestelling op betaald
// Stornering (chargeback): Mollie roept dezelfde webhook aan. De bestelling gaat dan weer op open; de mail-worker meldt het en stuurt de klant een nieuwe betaallink.
const SITE = "https://aitoolmatch.nl", ZELF = "https://atm-betaal.matchteller.workers.dev";
const json = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { "content-type": "application/json", "cache-control": "no-store", "access-control-allow-origin": SITE } });
const naar = (u) => new Response(null, { status: 302, headers: { location: u, "cache-control": "no-store", "referrer-policy": "no-referrer" } });
const bedrag = (c) => (c / 100).toFixed(2);
async function mollie(env, pad, body) {
  const r = await fetch("https://api.mollie.com/v2/" + pad, { method: body ? "POST" : "GET", headers: { authorization: "Bearer " + env.MOLLIE_KEY, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json().catch(() => ({}));
  return { ok: r.ok, status: r.status, j };
}
// Is een betaalde betaling teruggeboekt? Geeft het bedrag (centen) en de reden, of null. Een teruggedraaide stornering telt niet.
async function teruggeboekt(env, p) {
  const r = await mollie(env, "payments/" + p.id + "/chargebacks");
  if (!r.ok) throw new Error("mollie " + r.status);
  const l = ((r.j && r.j._embedded && r.j._embedded.chargebacks) || []).filter((c) => c && !c.reversedAt);
  if (!l.length) return null;
  const reden = l[0].reason && typeof l[0].reason === "object" ? (l[0].reason.description || l[0].reason.code) : l[0].reason;
  return { bedrag: Math.round(l.reduce((t, c) => t + Number((c.amount && c.amount.value) || 0), 0) * 100), reden: String(reden || "").replace(/[\u0000-\u001f]/g, " ").slice(0, 120) };
}
// Verwerkt de stand van één Mollie-betaling. Het bedrag en de sleutel moeten kloppen met de bestelling. Geeft de stand van de bestelling terug (of false).
async function verwerk(env, p) {
  const sleutel = p && p.metadata && String(p.metadata.sleutel || "");
  if (!/^[0-9a-f]{32}$/.test(sleutel) || !/^tr_[A-Za-z0-9]+$/.test(String(p.id || ""))) return false;
  const b = await env.DB.prepare(`SELECT incl, status, mollie_id, storno_id FROM bestelling WHERE sleutel = ?1`).bind(sleutel).first();
  if (!b || !p.amount || p.amount.currency !== "EUR" || p.amount.value !== bedrag(b.incl)) return false;
  if (p.status === "paid") {
    const cb = await teruggeboekt(env, p);
    if (cb) {
      // alleen de betaling waarmee de bestelling betaald is, en elke stornering één keer
      if (b.status === "betaald" && b.mollie_id === p.id && b.storno_id !== p.id) {
        const nu = new Date().toISOString();
        await env.DB.prepare(`UPDATE bestelling SET status = 'open', mollie_status = 'chargeback', storno_op = ?2, storno_bedrag = ?3, storno_reden = ?4, storno_id = ?5, storno_gemeld = NULL, maan = 0, maan_op = NULL, maan_basis = ?2, gemeld = NULL WHERE sleutel = ?1 AND status = 'betaald' AND mollie_id = ?5`).bind(sleutel, nu, cb.bedrag || b.incl, cb.reden, p.id).run();
        return "open";
      }
      return b.status === "betaald" ? "betaald" : "open";
    }
    if (b.status !== "betaald") await env.DB.prepare(`UPDATE bestelling SET status = 'betaald', betaald_op = ?2, mollie_id = ?3, mollie_status = 'paid' WHERE sleutel = ?1 AND status <> 'betaald'`).bind(sleutel, p.paidAt || new Date().toISOString(), p.id).run();
    return "betaald";
  }
  if (b.status !== "betaald") await env.DB.prepare(`UPDATE bestelling SET mollie_status = ?2 WHERE sleutel = ?1 AND status <> 'betaald'`).bind(sleutel, String(p.status || "").slice(0, 20)).run();
  return b.status === "betaald" ? "betaald" : "open";
}
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (!env.MOLLIE_KEY || !env.DB) return json({ ok: false, fout: "nog niet actief" }, 503);
    if (u.pathname === "/mollie/webhook") {
      // Mollie stuurt alleen een id; de stand halen we zelf op, dus een vervalste melding kan niets op betaald zetten
      if (req.method !== "POST") return new Response("", { status: 405 });
      // lukt het ophalen of verwerken niet, dan een fout teruggeven: Mollie probeert het dan later opnieuw
      try {
        const id = String(new URLSearchParams(await req.text()).get("id") || "");
        if (/^tr_[A-Za-z0-9]{6,40}$/.test(id)) { const r = await mollie(env, "payments/" + id); if (r.ok) await verwerk(env, r.j); else if (r.status !== 404) return new Response("", { status: 503 }); }
      } catch (e) { return new Response("", { status: 503 }); }
      return new Response("", { status: 200 });
    }
    const m = u.pathname.match(/^\/(betaal|status)\/([0-9a-f]{32})$/);
    if (!m || req.method !== "GET") return json({ ok: false, fout: "onbekend" }, 404);
    const sleutel = m[2], test = env.MOLLIE_KEY.startsWith("test_");
    let b = null; try { b = await env.DB.prepare(`SELECT ordernr, incl, status, test, mollie_id, pogingen FROM bestelling WHERE sleutel = ?1`).bind(sleutel).first(); } catch (e) {}
    if (m[1] === "status") {
      if (!b) return json({ ok: false, fout: "onbekend" }, 404);
      // nog open: de laatste betaling kort navragen, voor als de klant sneller terug is dan de melding van Mollie
      if (b.status !== "betaald" && b.mollie_id) { try { const r = await mollie(env, "payments/" + b.mollie_id); if (r.ok && (await verwerk(env, r.j)) === "betaald") b.status = "betaald"; } catch (e) {} }
      return json({ ok: true, ordernr: b.ordernr, bedrag: bedrag(b.incl), status: b.status === "betaald" ? "betaald" : "open" });
    }
    const terug = `${SITE}/betaald/?o=${sleutel}`;
    if (!b) return naar(`${SITE}/betaald/?s=onbekend`);
    if (b.status === "betaald") return naar(terug);
    // met een testsleutel van Mollie kunnen alleen onze eigen testbestellingen betalen
    if (test && !b.test) return naar(terug + "&s=later");
    if ((b.pogingen || 0) >= 30) return naar(terug + "&s=later");
    const r = await mollie(env, "payments", { amount: { currency: "EUR", value: bedrag(b.incl) }, description: `AI Tool Match ${b.ordernr}`, redirectUrl: terug, webhookUrl: `${ZELF}/mollie/webhook`, locale: "nl_NL", metadata: { sleutel, ordernr: b.ordernr } });
    const link = r.ok && r.j && r.j._links && r.j._links.checkout && r.j._links.checkout.href;
    if (!link || !/^https:\/\/[a-z0-9.-]*mollie\.com\//.test(link)) return naar(terug + "&s=fout");
    await env.DB.prepare(`UPDATE bestelling SET mollie_id = ?2, mollie_status = ?3, pogingen = COALESCE(pogingen, 0) + 1 WHERE sleutel = ?1 AND status <> 'betaald'`).bind(sleutel, r.j.id, String(r.j.status || "open").slice(0, 20)).run();
    return naar(link);
  }
};
