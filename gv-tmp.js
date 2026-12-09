
// --- Websitemaker: gratis voorbeeld per mail (POST /gratis, GET /gratis/<id>, GET /gratis/stop?id=) ---
// AVG-opzet (Dave 9-12): minimale gegevens (naam, bedrijf, e-mail, voorbeeldinstellingen; foto's alleen als link),
// link-mail = gevraagd door de klant; opvolgmails (max. 2) alleen met los vinkje EN nadat de link is geopend (adres geverifieerd).
// Voorbeeld wordt na 14 dagen gewist, leadgegevens na 6 maanden (tenzij klant), direct bij afmelden. IP alleen als dag-hash.
const GV_VAN = "info@aitoolmatch.nl", GV_SITE = "https://aitoolmatch.nl", GV_DAGEN = 14, GV_BEWAAR = 183;
const GV_TOESTEMMING = "Stuur mij maximaal twee tips over mijn nieuwe website. Afmelden kan in elke mail.";
async function gvSchema(env) {
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS gratis_voorbeeld (id TEXT PRIMARY KEY, tijd TEXT, naam TEXT, bedrijf TEXT, email TEXT, data TEXT, verloopt TEXT,
    toestemming INTEGER DEFAULT 0, toestemming_tekst TEXT, bekeken TEXT, opvolg1 TEXT, opvolg2 TEXT, afgemeld TEXT, klant INTEGER DEFAULT 0, iphash TEXT, status TEXT, fout TEXT)`).run();
}
function gvSchoon(c) { // zelfde regels als de browser: alleen tekst, https-links en hex-kleur
  const s = (x, n) => String(x == null ? "" : x).replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
  const ok = (u) => typeof u === "string" && u.length < 600 && /^https:\/\/[^\s"'()<>\\]+$/.test(u);
  const lijst = (a, n, f) => (Array.isArray(a) ? a.slice(0, n).map(f) : []);
  return {
    naam: s(c.naam, 80), branche: s(c.branche, 20).replace(/[^a-z]/g, ""), plaats: s(c.plaats, 60), diensten: s(c.diensten, 300), trots: s(c.trots, 200),
    stijl: ["klassiek", "licht", "modern"].includes(c.stijl) ? c.stijl : "klassiek", logo: ok(c.logo) ? c.logo : "", logoSoort: c.logoSoort === "icoon" ? "icoon" : "logo",
    kleur: /^#[0-9a-f]{3,8}$/i.test(c.kleur || "") ? c.kleur : "", kop: s(c.kop, 160), intro: s(c.intro, 400), cta: s(c.cta, 60),
    dt: lijst(c.dt, 6, (x) => s(x, 300)), kenm: lijst(c.kenm, 6, (k) => ({ titel: s(k && k.titel, 60), sub: s(k && k.sub, 120) })),
    tel: s(c.tel, 30), mail: /^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(c.mail || "") ? s(c.mail, 120) : "", url: s(c.url, 200), fotos: (Array.isArray(c.fotos) ? c.fotos : []).filter(ok).slice(0, 6),
  };
}
const gvHash = async (s) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)))].slice(0, 8).map((b) => b.toString(16).padStart(2, "0")).join("");
function gvMail(soort, r) {
  const voornaam = /^[\p{L}'-]{1,30}$/u.test(String(r.naam || "").trim().split(/\s+/)[0] || "") ? String(r.naam).trim().split(/\s+/)[0] : "";
  const link = `${GV_SITE}/website-maken/?bekijk=${r.id}&utm_source=mail-gratis-${soort}`;
  const pro = `${GV_SITE}/website-maken/?bekijk=${r.id}&utm_source=mail-gratis-${soort}#prijzen-website`;
  const stop = `https://mailsync.matchteller.workers.dev/gratis/stop?id=${r.id}`;
  const tot = new Date(r.verloopt).toLocaleDateString("nl-NL", { day: "numeric", month: "long", timeZone: "Europe/Amsterdam" });
  let onderwerp, alineas, knop, url;
  if (soort === "link") {
    onderwerp = "Je voorbeeldwebsite staat klaar";
    alineas = ["Bedankt voor het maken van je voorbeeldwebsite. Met de knop hieronder open je hem weer, ook op je telefoon of om aan een collega te laten zien.",
      `De link werkt tot en met ${tot}. Daarna wissen we het voorbeeld automatisch.`, "Wil je hem echt live hebben op je eigen domein, met werkend contactformulier en aangemeld bij Google? Dat regel je onderaan de pagina met Pro."];
    knop = "Bekijk mijn voorbeeld"; url = link;
  } else if (soort === "tip1") {
    onderwerp = "Drie dingen die je voorbeeldsite nog sterker maken";
    alineas = ["Je voorbeeldwebsite staat nog voor je klaar. Drie dingen die het verschil maken als hij live gaat:",
      "1. Echte foto's van je eigen werk. Bezoekers kiezen sneller voor een bedrijf dat ze herkennen.",
      "2. Eén duidelijke knop bovenaan, zoals Offerte aanvragen of Bel direct. Dat levert de meeste aanvragen op.",
      "3. Je eigen domein en een aanmelding bij Google, zodat klanten je vinden als ze in jouw regio zoeken.",
      "Met Pro regelen wij die drie voor je. Liever helemaal niets zelf doen? Dan maken we hem voor je af."];
    knop = "Bekijk mijn voorbeeld"; url = link;
  } else {
    onderwerp = `Je voorbeeldwebsite blijft nog tot ${tot} staan`;
    alineas = [`Een korte herinnering: op ${tot} wissen we je voorbeeldwebsite automatisch.`,
      "Wil je hem houden? Kies Pro, dan zetten we hem live op je eigen domein. Per jaar betaal je het minst.", "Dit is de laatste mail die je hierover van ons krijgt."];
    knop = "Bekijk de mogelijkheden"; url = pro;
  }
  const aanhef = voornaam ? `Hoi ${voornaam},` : "Hallo,";
  const afmeld = soort === "link" ? "" : "Geen tips meer ontvangen? Afmelden: " + stop;
  const tekst = [aanhef, "", ...alineas.flatMap((a) => [a, ""]), `${knop}: ${url}`, "", "Met vriendelijke groet,", "", "Dave", "AI Tool Match", "aitoolmatch.nl", ...(afmeld ? ["", afmeld] : [])].join("\r\n");
  const P = "margin:0 0 14px 0";
  const html = `<!doctype html><html lang="nl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"></head><body style="margin:0;padding:0;background:#ffffff">`
    + `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:22px;color:#1a1a1a;max-width:560px">`
    + `<p style="${P}">${esc(aanhef)}</p>` + alineas.map((a) => `<p style="${P}">${esc(a)}</p>`).join("")
    + `<table cellpadding="0" cellspacing="0" border="0" style="margin:4px 0 18px 0"><tr><td bgcolor="#1d7a3a" style="background:#1d7a3a;border-radius:8px;padding:11px 20px"><a href="${esc(url)}" style="font-family:Arial,Helvetica,sans-serif;font-size:14px;font-weight:bold;color:#ffffff;text-decoration:none">${esc(knop)}</a></td></tr></table>`
    + `<p style="margin:0 0 16px 0">Met vriendelijke groet,</p></div>` + (HANDTEKENING[GV_VAN] || "<p><strong>Dave</strong><br>AI Tool Match</p>")
    + (afmeld ? `<p style="font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#8a8a8a;margin:18px 0 0 0">Geen tips meer ontvangen? <a href="${esc(stop)}" style="color:#8a8a8a">Afmelden</a></p>` : "")
    + `</body></html>`;
  const grens = "=_gv_" + crypto.randomUUID().replace(/-/g, "");
  const kop = [`From: =?UTF-8?B?${b64("Dave | AI Tool Match")}?= <${GV_VAN}>`, `To: <${r.email}>`, `Subject: =?UTF-8?B?${b64(onderwerp)}?=`,
    `Date: ${new Date().toUTCString().replace("GMT", "+0000")}`, `Message-ID: <gv-${soort}-${crypto.randomUUID()}@aitoolmatch.nl>`,
    ...(afmeld ? [`List-Unsubscribe: <${stop}>`, "List-Unsubscribe-Post: List-Unsubscribe=One-Click"] : []),
    "MIME-Version: 1.0", `Content-Type: multipart/alternative; boundary="${grens}"`];
  const deel = (type, s) => `--${grens}\r\nContent-Type: ${type}; charset=utf-8\r\nContent-Transfer-Encoding: base64\r\n\r\n${b64(s).replace(/.{76}/g, "$&\r\n")}`;
  const body = deel("text/plain", tekst) + "\r\n" + deel("text/html", html) + `\r\n--${grens}--\r\n`;
  return { onderwerp, bytes: new TextEncoder().encode(kop.join("\r\n") + "\r\n\r\n" + body) };
}
async function gvVerstuur(env, soort, r) {
  const pw = env.PW_AITOOLMATCH || env.MAIL_PW; if (!pw) throw new Error("geen wachtwoord");
  const m = gvMail(soort, r);
  await smtpVerstuur(GV_VAN, pw, GV_VAN, [r.email], m.bytes);
  return m.onderwerp;
}
async function gratisVoorbeeld(req, env, u) {
  const origin = req.headers.get("origin") || "";
  const okOrigin = origin === GV_SITE || origin === "https://www.aitoolmatch.nl";
  const cors = { "access-control-allow-origin": okOrigin ? origin : GV_SITE, "access-control-allow-methods": "GET, POST, OPTIONS", "access-control-allow-headers": "content-type", "vary": "origin" };
  const antw = (o, s = 200) => new Response(JSON.stringify(o), { status: s, headers: { ...cors, "content-type": "application/json; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "access-control-max-age": "86400" } });
  await gvSchema(env);
  const deel = u.pathname.split("/")[2] || "";
  if (deel === "stop") { // afmelden: geen opvolgmails meer, gegevens direct gewist
    const id = String(u.searchParams.get("id") || "").replace(/[^a-f0-9]/g, "").slice(0, 32);
    if (id.length === 32) await db(env, `UPDATE gratis_voorbeeld SET afgemeld=?, toestemming=0, naam='', bedrijf='', email='', data=NULL, status='afgemeld' WHERE id=?`, new Date().toISOString(), id);
    const html = `<!doctype html><meta charset="utf-8"><meta name="robots" content="noindex"><meta name="viewport" content="width=device-width"><title>Afgemeld</title><body style="font-family:Arial,sans-serif;max-width:520px;margin:60px auto;padding:0 20px;color:#1a1a1a"><h1 style="font-size:22px">Je bent afgemeld</h1><p>Je krijgt van ons geen mails meer over je voorbeeldwebsite, en we hebben je gegevens gewist.</p><p><a href="${GV_SITE}/website-maken/" style="color:#1d7a3a">Terug naar de websitemaker</a></p></body>`;
    return new Response(html, { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } });
  }
  if (req.method === "GET" && /^[a-f0-9]{32}$/.test(deel)) {
    const r = (await db(env, `SELECT id, data, verloopt, bekeken FROM gratis_voorbeeld WHERE id=?`, deel))[0];
    if (!r || !r.data || r.verloopt < new Date().toISOString()) return antw({ verlopen: true }, 404);
    if (!r.bekeken) await db(env, `UPDATE gratis_voorbeeld SET bekeken=? WHERE id=?`, new Date().toISOString(), deel);
    return antw({ ok: true, verloopt: r.verloopt, voorbeeld: JSON.parse(r.data) });
  }
  if (req.method !== "POST" || deel) return antw({ fout: "onbekend" }, 404);
  if (!okOrigin) return antw({ fout: "herkomst" }, 403);
  const tekst = await req.text(); if (tekst.length > 30000) return antw({ fout: "te groot" }, 413);
  let d; try { d = JSON.parse(tekst); } catch (e) { return antw({ fout: "ongeldig" }, 400); }
  const s = (x, n) => String(x || "").replace(/[\u0000-\u001f<>]/g, " ").trim().slice(0, n);
  if (s(d.website, 200)) return antw({ ok: true }); // honeypot
  const v = { naam: s(d.naam, 80), bedrijf: s(d.bedrijf, 100), email: s(d.email, 160).toLowerCase() };
  if (!v.naam || !/^[^\s@<>"]+@[^\s@<>"]+\.[a-z]{2,}$/i.test(v.email) || !d.akkoord || !d.voorbeeld) return antw({ fout: "velden" }, 422);
  const ip = req.headers.get("cf-connecting-ip") || "", nu = new Date(), dag = nu.toISOString().slice(0, 10);
  await env.DB.prepare(`CREATE TABLE IF NOT EXISTS gv_zout (dag TEXT PRIMARY KEY, zout TEXT)`).run(); // dagzout: na een dag weg, dan zegt de hash niets meer
  await env.DB.prepare(`INSERT OR IGNORE INTO gv_zout (dag, zout) VALUES (?, ?)`).bind(dag, crypto.randomUUID()).run();
  await env.DB.prepare(`DELETE FROM gv_zout WHERE dag < ?`).bind(dag).run();
  const zout = (await db(env, `SELECT zout FROM gv_zout WHERE dag=?`, dag))[0].zout;
  const iph = await gvHash("gv|" + zout + "|" + ip);
  const uur = new Date(Date.now() - 3600e3).toISOString(), etmaal = new Date(Date.now() - 864e5).toISOString();
  const [{ n: perIp }] = await db(env, `SELECT COUNT(*) n FROM gratis_voorbeeld WHERE iphash=? AND tijd>?`, iph, uur);
  const [{ n: perMail }] = await db(env, `SELECT COUNT(*) n FROM gratis_voorbeeld WHERE email=? AND tijd>?`, v.email, etmaal);
  const [{ n: totaal }] = await db(env, `SELECT COUNT(*) n FROM gratis_voorbeeld WHERE tijd>?`, etmaal);
  if (perIp >= 3 || perMail >= 2 || totaal >= 150) return antw({ fout: "te vaak" }, 429);
  const id = [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const verloopt = new Date(Date.now() + GV_DAGEN * 864e5).toISOString();
  const toest = d.toestemming === true ? 1 : 0;
  const data = JSON.stringify(gvSchoon(d.voorbeeld));
  await db(env, `INSERT INTO gratis_voorbeeld (id, tijd, naam, bedrijf, email, data, verloopt, toestemming, toestemming_tekst, iphash, status) VALUES (?,?,?,?,?,?,?,?,?,?, 'nieuw')`,
    id, nu.toISOString(), v.naam, v.bedrijf, v.email, data, verloopt, toest, toest ? GV_TOESTEMMING : null, iph);
  try {
    const ond = await gvVerstuur(env, "link", { id, naam: v.naam, email: v.email, verloopt });
    await db(env, `UPDATE gratis_voorbeeld SET status='verstuurd' WHERE id=?`, id);
    await db(env, `INSERT INTO aanvraag (tijd, site, naam, bedrijf, email, pakket, taak, status) VALUES (?, 'aitoolmatch.nl', ?, ?, ?, 'Gratis voorbeeld', ?, 'gratis')`,
      nu.toISOString(), v.naam, v.bedrijf, v.email, `Gratis voorbeeld per mail (id ${id.slice(0, 8)}), tips: ${toest ? "ja" : "nee"}. Mail: ${ond}`);
    return antw({ ok: true, verloopt });
  } catch (e) {
    await db(env, `UPDATE gratis_voorbeeld SET status='fout', fout=? WHERE id=?`, String(e.message).slice(0, 300), id);
    return antw({ fout: "mail" }, 502);
  }
}
// cron: opvolgmails (alleen met toestemming + link geopend, werkdagen 9-17 NL) en automatisch wissen
async function gratisOnderhoud(env) {
  await gvSchema(env);
  const nu = new Date(), iso = nu.toISOString(), rap = { tip1: 0, tip2: 0, gewist: 0 };
  // wissen: voorbeeld na verloopdatum, leadgegevens na 6 maanden (tenzij klant), aanvragen zonder klantstatus na 6 maanden (privacyverklaring)
  rap.gewist += (await env.DB.prepare(`UPDATE gratis_voorbeeld SET data=NULL WHERE data IS NOT NULL AND verloopt < ?`).bind(iso).run()).meta.changes || 0;
  const grens = new Date(Date.now() - GV_BEWAAR * 864e5).toISOString();
  rap.gewist += (await env.DB.prepare(`DELETE FROM gratis_voorbeeld WHERE tijd < ? AND klant=0`).bind(grens).run()).meta.changes || 0;
  await env.DB.prepare(`DELETE FROM aanvraag WHERE status='gratis' AND tijd < ?`).bind(grens).run();
  await env.DB.prepare(`DELETE FROM aanvraag WHERE status NOT IN ('klant') AND tijd < ?`).bind(new Date(Date.now() - GV_BEWAAR * 864e5).toISOString()).run();
  const lok = new Date(nu.getTime() + amsOffsetMin(nu) * 60000), wd = lok.getUTCDay(), uur = lok.getUTCHours();
  const md = (lok.getUTCMonth() + 1) * 100 + lok.getUTCDate();
  if (wd === 0 || wd === 6 || uur < 9 || uur >= 17 || md >= 1224 || md <= 101) return rap;
  const plan = [["tip1", "opvolg1", `opvolg1 IS NULL AND tijd < ?`, new Date(Date.now() - 3 * 864e5).toISOString()],
    ["tip2", "opvolg2", `opvolg1 IS NOT NULL AND opvolg2 IS NULL AND opvolg1 < ? AND verloopt < ?`, new Date(Date.now() - 4 * 864e5).toISOString()]];
  for (const [soort, kol, waar, t] of plan) {
    const extra = soort === "tip2" ? [t, new Date(Date.now() + 3 * 864e5).toISOString()] : [t];
    const rijen = await db(env, `SELECT * FROM gratis_voorbeeld WHERE toestemming=1 AND bekeken IS NOT NULL AND afgemeld IS NULL AND klant=0 AND data IS NOT NULL AND ${waar} LIMIT 10`, ...extra);
    for (const r of rijen) {
      await db(env, `UPDATE gratis_voorbeeld SET ${kol}=? WHERE id=?`, iso, r.id); // eerst markeren: nooit dubbel
      try { await gvVerstuur(env, soort, r); rap[soort]++; } catch (e) { await db(env, `UPDATE gratis_voorbeeld SET fout=? WHERE id=?`, (soort + ": " + e.message).slice(0, 300), r.id); }
    }
  }
  return rap;
}
