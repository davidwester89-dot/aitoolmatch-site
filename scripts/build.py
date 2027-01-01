import json, html, os, re, subprocess, hashlib, base64
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAANDEN_NL=['januari','februari','maart','april','mei','juni','juli','augustus','september','oktober','november','december']
def BUILD_ISO():
    # L7: PUSH_DATE/BUILD_DATE bij de check; zonder env de geplande dag (19-11, na livecheck abbdcf6).
    return os.environ.get('BUILD_DATE') or os.environ.get('PUSH_DATE') or '2026-11-19'
def BUILD_NL():
    y,m,d=BUILD_ISO().split('-')
    return f"{int(d)} {MAANDEN_NL[int(m)-1]} {y}"
# Cookiemuur: alleen /privacy/ heeft een bodywijziging (L7). Vast de mergedag, niet BUILD_DATE,
# anders herschrijft de L7-check de datum en glipt een verkeerde fallback erdoor.
PRIVACY_UPDATED='2026-12-25'
def PRIVACY_NL():
    y,m,d=PRIVACY_UPDATED.split('-')
    return f"{int(d)} {MAANDEN_NL[int(m)-1]} {y}"
# Trengo-partnerlink: alleen pagina's met een echte wijziging in deze hash.
# /ai-chatbot-website/: body (knop + partnerzin). /keuzehulp/: client-side via partnerlinks.js.
# Hubs niet tillen. lastmod gaat niet achteruit (beide stonden op 18-11).
# 25-12: aitoolmatch.nl en toolmatch.nl zijn omgeruild (Dave). Wie hier nog de website- en AI-toolbouwer zoekt, moet meteen door kunnen.
GSC='<meta name="google-site-verification" content="oKaIuVFGYCDGy6tOWLq2SslWQOawxiagnHZHnkjXnl4">\n'  # Search Console aitoolmatch.nl
VERHUISD='<div class="verhuisd"><p>Website of tool laten maken? <a class="meer" href="https://toolmatch.nl/" rel="noopener">Dat doet ToolMatch</a></p></div>\n'
TRENGO_PAD=('/ai-chatbot-website/','/keuzehulp/')
os.chdir(ROOT)
STIJL_V='2812a'  # versie in de links naar style.css, home.css en js/home.js: ophogen bij elke wijziging daarin (cache)
D='https://aitoolmatch.nl'
# Inline in <head>: Consent Mode v2 staat standaard op denied, en een bekende keuze verbergt de muur vóór de eerste paint.
# Versie 2 moet gelijk blijven aan CONSENT_VERSION in js/lib/consent.js. gtag.js zit hier niet in.
CONSENT_SRC="""(function(){
window.dataLayer=window.dataLayer||[];
if(!window.gtag)window.gtag=function(){window.dataLayer.push(arguments);};
window.gtag('consent','default',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
window.gtag('set','ads_data_redaction',true);
window.gtag('set','url_passthrough',false);
var KEY='tm-consent',VER=2,MAX=365*864e5;
function ok(c){if(!c||c.v!==VER||(c.choice!=='granted'&&c.choice!=='denied'))return false;var t=Date.parse(c.date);if(!isFinite(t))return false;var n=Date.now();return n-t<=MAX&&t-n<=864e5;}
function read(){try{if(ok(JSON.parse(localStorage.getItem(KEY))))return true;}catch(e){}try{var parts=('; '+document.cookie).split('; '+KEY+'=');if(parts.length<2)return false;return ok(JSON.parse(decodeURIComponent(parts.pop().split(';').shift())));}catch(e){return false;}}
if(read())document.documentElement.classList.add('consent-known');
})();"""
CONSENT_HASH=base64.b64encode(hashlib.sha256(CONSENT_SRC.encode()).digest()).decode()
CONSENT_TAG='<script>'+CONSENT_SRC+'</script>'
CSP=f'''<meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self' 'sha256-{CONSENT_HASH}' https://www.googletagmanager.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://*.google-analytics.com https://www.googletagmanager.com; font-src 'self'; connect-src 'self' https://*.google-analytics.com https://*.analytics.google.com https://www.googletagmanager.com https://klikteller.matchteller.workers.dev; base-uri 'self'; form-action 'self'; object-src 'none'">'''
CONSENT_WALL='''<section id="consent" class="consent" aria-labelledby="consent-title" aria-describedby="consent-text">
  <div class="consent-in">
    <p id="consent-text"><strong id="consent-title">Cookies</strong> Mogen we bezoeken meten met Google Analytics? Zonder toestemming plaatsen we geen statistiekcookies. <a href="/privacy/#cookies">Privacy en cookies</a></p>
    <div class="consent-btns">
      <button type="button" class="consent-btn" data-c="no">Alleen essentieel</button>
      <button type="button" class="consent-btn" data-c="yes">Accepteren</button>
    </div>
  </div>
</section>
'''
# BreadcrumbList voor de losse pagina's (Home › pagina), gelijk aan het zichtbare kruimelpad.
BC_LOSSE={'/over/':'Over AI Tool Match','/partnerlinks/':'Partnerlinks','/contact/':'Contact','/disclaimer/':'Disclaimer','/privacy/':'Privacy en cookies'}
def bc_losse(path):
    if path not in BC_LOSSE: return ''
    crumb={"@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":1,"name":"Home","item":D+"/"},{"@type":"ListItem","position":2,"name":BC_LOSSE[path],"item":D+path}]}
    # Privacy kreeg op 9-11 een zichtbare tekstwijziging (directe partnerlink). Andere losse pagina's blijven een kale BreadcrumbList.
    if path=='/privacy/':
        ld={"@context":"https://schema.org","@graph":[{"@type":"WebPage","url":D+path,"name":BC_LOSSE[path],"inLanguage":"nl-NL","dateModified":PRIVACY_UPDATED},crumb]}
    else:
        ld={"@context":"https://schema.org",**crumb}
    return '<script type="application/ld+json">\n'+json.dumps(ld,ensure_ascii=False,indent=1)+'\n</script>\n'
def head(path,title,desc,ogt,extra=''):
    extra=bc_losse(path)+extra
    return f'''<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{CSP}
<meta name="referrer" content="strict-origin-when-cross-origin">
{GSC if path=='/' else ''}<meta name="impact-site-verification" value="4cedf3a1-b7d3-4bae-8898-6a31939e1d08">
<meta name="e08923fead07e26" content="c805cc3c2262098e1a99fce841da04b0" />
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{D}{path}">
<meta name="robots" content="index, follow">
<meta name="theme-color" content="#ffffff">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<meta property="og:site_name" content="AI Tool Match">
<meta property="og:locale" content="nl_NL">
<meta property="og:type" content="website">
<meta property="og:title" content="{ogt}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{D}{path}">
<meta property="og:image" content="{D}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="AI Tool Match: de juiste (AI-)tools voor ondernemers">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="/fonts/inter-600.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css?v={STIJL_V}">
<script src="/js/nav.js" defer></script>
{CONSENT_TAG}
{extra}</head>
<body>
<a class="skip" href="#inhoud">Naar de inhoud</a>
<header class="site">
  <div class="wrap">
    <a class="logo" href="/" aria-label="AI Tool Match, naar de homepage"><span>AI Tool <b>Match</b></span></a>
    <a class="kop-cta" href="/keuzehulp/">Keuzehulp</a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="main-menu" hidden>Menu</button>
    <nav class="main" id="main-menu" aria-label="Hoofdmenu">
      <a href="/#categorieen">Tools</a>
      <a href="/#kosten">Kosten</a>
      <a href="/#gegevens">Privacy</a>
      <a href="/vergelijken/">Vergelijken</a>
      <a href="/gids/">Gidsen</a>
      <a href="/over/">Over</a>
      <a class="nav-cta" href="/keuzehulp/">Keuzehulp</a>
    </nav>
  </div>
</header>
{VERHUISD if path in ('/','/contact/') else ''}'''
FOOT_T=f'''<footer class="site">
  <div class="wrap">
    <div class="cols">
      <nav aria-label="Kiezen">
        <p class="fh">Kiezen</p>
        <ul>
          <li><a href="/keuzehulp/">Keuzehulp</a></li>
          <li><a href="/#categorieen">Alle tools</a></li>
          <li><a href="/vergelijken/">Vergelijken</a></li>
          <li><a href="/gids/">Gidsen</a></li>
        </ul>
      </nav>
      <nav aria-label="Over AI Tool Match">
        <p class="fh">AI Tool Match</p>
        <ul>
          <li><a href="/over/">Over ons</a></li>
          <li><a href="/#zo-vergelijken-we">Zo vergelijken wij</a></li>
          <li><a href="/partnerlinks/">Partnerlinks</a></li>
          <li><a href="/#faq">Veelgestelde vragen</a></li>
          <li><a href="/contact/">Contact</a></li>
        </ul>
      </nav>
      <nav aria-label="Privacy en voorwaarden">
        <p class="fh">Privacy</p>
        <ul>
          <li><a href="/privacy/">Privacy en cookies</a></li>
          <li><a href="/privacy/#cookies" data-consent-open>Cookie-instellingen</a></li>
          <li><a href="/disclaimer/">Disclaimer</a></li>
        </ul>
      </nav>
      <nav aria-label="Ook van ons">
        <p class="fh">Ook van ons</p>
        <ul>
          <li><a href="https://toolmatch.nl/" rel="noopener">ToolMatch: website of tool laten maken</a></li>
          <li><a href="https://boekhoudmatch.nl/" rel="noopener">BoekhoudMatch</a></li>
          <li><a href="https://shopmatch.nl/" rel="noopener">ShopMatch</a></li>
          <li><a href="https://kassamatch.nl/" rel="noopener">KassaMatch</a></li>
          <li><a href="https://matchcheck.nl/" rel="noopener">Matchcheck</a></li>
        </ul>
      </nav>
    </div>
    <p class="fine">© 2027 AI Tool Match, alle rechten voorbehouden. Onderdeel van Matchcheck. Uit Nederland. KvK 42213411. <a href="mailto:info@aitoolmatch.nl">info@aitoolmatch.nl</a></p>
  </div>
</footer>
{CONSENT_WALL}@@SCRIPTS@@
</body>
</html>
'''
def foot(js='/js/consent.js'): return FOOT_T.replace('@@SCRIPTS@@',f'<script type="module" src="{js}"></script>')
FOOT=foot()
def sub(path,title,desc,crumb,h1,lead,body):
    return head(path,title,desc,title)+f'''
<main id="inhoud">
  <section class="page-hero">
    <div class="wrap">
      <p class="crumbs"><a href="/">Home</a> › {crumb}</p>
      <h1>{h1}</h1>
      <p class="lead">{lead}</p>
    </div>
  </section>
  <div class="wrap">
    <div class="prose">
{body}
    </div>
  </div>
</main>

'''+FOOT
PRIV=f'''      <h2 id="cookies">Cookies en statistieken</h2>
      <p>Als je de site voor het eerst bezoekt, vragen we in een venster of je cookies voor statistieken goedvindt. Je kiest zelf: <strong>Accepteren</strong> of <strong>Alleen essentieel</strong>. De knoppen zijn gelijk. Tot je kiest, is de pagina erachter niet te gebruiken.</p>
      <ul>
        <li><strong>Alleen essentieel.</strong> Dan laden we geen statistieken. Er gaat geen verzoek naar Google en we plaatsen geen Analytics-cookies.</li>
        <li><strong>Accepteren.</strong> Dan meten we met Google Analytics 4 hoe de site wordt gebruikt, bijvoorbeeld welke pagina's worden bekeken. Google Analytics zet daarvoor cookies (_ga en _ga_…), die maximaal 12 maanden bewaard blijven.</li>
      </ul>
      <p>We hebben Google Analytics zo ingesteld dat er geen advertentiegegevens worden gedeeld: Google-signalen en advertentiepersonalisatie staan uit, en meten start pas na Accepteren. We sturen alleen het adres van de pagina mee, zonder de extra tekst achter het vraagteken.</p>
      <div class="tbl">
        <table class="cookies">
          <caption class="sr">Cookies op AI Tool Match</caption>
          <thead>
            <tr><th>Cookie</th><th>Doel</th><th>Bewaartermijn</th></tr>
          </thead>
          <tbody>
            <tr><td>tm-consent</td><td>Onthoudt je keuze (essentieel). Dezelfde keuze staat ook in de browseropslag onder de sleutel tm-consent.</td><td>12 maanden</td></tr>
            <tr><td>_ga en _ga_…</td><td>Statistieken via Google Analytics 4. Alleen na Accepteren.</td><td>maximaal 12 maanden</td></tr>
          </tbody>
        </table>
      </div>
      <p>Na 12 maanden, of als deze uitleg verandert, vragen we je keuze opnieuw.</p>
      <p><strong>Van gedachten veranderd?</strong> Via <a href="/privacy/#cookies" data-consent-open>Cookie-instellingen</a> (ook onderaan elke pagina) pas je je keuze aan. Kies je Alleen essentieel, dan stoppen de statistieken en wissen we de Analytics-cookies.</p>

      <h2>Geen account, geen nieuwsbrief</h2>
      <p>Je hoeft geen account aan te maken en er is geen nieuwsbrief. Je antwoorden in de keuzehulp blijven in je browser en staan alleen in de adresbalk; die tekst sturen we nooit naar Google.</p>

      <h2>Links naar aanbieders</h2>
      <p>Klik je door naar een aanbieder of neem je daar een abonnement, dan geldt de privacyverklaring van die aanbieder.</p>
      <p>Partnerlinks worden bij de knoppen vermeld. Sommige lopen via een affiliatenetwerk (Daisycon of Impact). Dat netwerk plaatst op zijn eigen domein een cookie of klik-ID, om vast te leggen dat je via AI Tool Match kwam. Andere partnerlinks gaan rechtstreeks naar de aanbieder (nu Make, Cal.com, Metricool en SimplyBook.me, via een trackingcode in de link); dan kan de aanbieder zelf op het eigen domein een cookie of klik-ID zetten. Sluit je iets af, dan kunnen wij daardoor een vergoeding krijgen. Het netwerk of de aanbieder is zelf verantwoordelijk voor die gegevens; zie het privacybeleid van <a href="https://daisycon.com/en/legal-information/privacy-policy/" rel="noopener">Daisycon</a>, <a href="https://impact.com/privacy-policy/" rel="noopener">Impact</a>, <a href="https://www.make.com/en/privacy-notice" rel="noopener">Make</a>, <a href="https://cal.com/privacy" rel="noopener">Cal.com</a>, <a href="https://metricool.com/privacy-policy/" rel="noopener">Metricool</a> en <a href="https://simplybook.me/en/policy" rel="noopener">SimplyBook.me</a>.</p>
      <p><strong>Klik- en bezoekteller.</strong> We tellen anoniem hoe vaak een pagina bekeken wordt en hoe vaak er op een link naar een aanbieder geklikt wordt: alleen het moment, de pagina, de aanbieder en de aangeklikte link, de soort bron (bijvoorbeeld Google), het soort apparaat en het land. Zonder cookies en zonder IP-adres of ander kenmerk van jou, dus ook zonder toestemming. Grond: gerechtvaardigd belang (artikel 6 lid 1 sub f AVG), namelijk weten welke vergelijkingen bezoekers echt verder helpen. De telling loopt via Cloudflare (Cloudflare, Inc. doet mee aan het EU-US Data Privacy Framework). Cloudflare ziet technisch je IP-adres om het verzoek af te handelen, maar wij ontvangen en bewaren het niet.</p>

      <h2>Als je ons mailt</h2>
      <p>Mail je naar <a href="mailto:info@aitoolmatch.nl">info@aitoolmatch.nl</a>, dan gebruiken we je mailadres en je bericht alleen om je te antwoorden. We delen ze met niemand.</p>

      <h2>Hosting</h2>
      <p>De site draait op GitHub Pages. Zoals bij elke website verwerkt de hostingpartij technische gegevens, zoals je IP-adres, om de pagina's te kunnen tonen en de site te beveiligen.</p>

      <h2>Je rechten</h2>
      <p>Je mag vragen welke gegevens we van je hebben en vragen om ze te laten verwijderen. Mail daarvoor naar <a href="mailto:info@aitoolmatch.nl">info@aitoolmatch.nl</a>. Ben je het niet eens met hoe we met je gegevens omgaan, dan kun je een klacht indienen bij de <a href="https://www.autoriteitpersoonsgegevens.nl/" rel="noopener">Autoriteit Persoonsgegevens</a>.</p>

      <p class="note">Redactie AI Tool Match · bijgewerkt op {PRIVACY_NL()}</p>'''
OVER='''      <h2>Wie we zijn</h2>
      <p>Bij AI Tool Match zoeken we uit wat tools echt doen, wat ze per maand kosten en hoe ze met je gegevens omgaan. Dat zetten we in gewone taal op een rij, voor ondernemers die zelf hun tools kiezen: van zzp'ers tot kleine teams.</p>

      <h2>Zo werken we</h2>
      <ul>
        <li><strong>Eerlijke keuzehulp.</strong> De uitkomst van de keuzehulp volgt uit wat bij jouw situatie past, nooit uit een vergoeding. In overzichten staan partners bovenaan, met de tag Partner.</li>
        <li><strong>Partnerlinks herkenbaar.</strong> Partnerlinks worden bij de knoppen vermeld. Hoe dat werkt, lees je op <a href="/partnerlinks/">partnerlinks</a>.</li>
        <li><strong>Alleen echte gegevens.</strong> Prijzen en functies halen we bij de aanbieder zelf, met de bron en de datum erbij. We verzinnen geen cijfers, beoordelingen of reviews.</li>
        <li><strong>Privacy telt mee.</strong> Waar je gegevens staan en wat een tool ermee doet, weegt mee in onze vergelijkingen.</li>
      </ul>

      <h2>Nieuwe naam sinds december 2026</h2>
      <p>Deze site heette eerst ToolMatch. Die naam gebruiken we nu voor onze websites en AI-tools op maat: <a href="https://toolmatch.nl/" rel="noopener">toolmatch.nl</a>.</p>

      <h2>Contact</h2>
      <p>Een vraag, een tip of een fout gezien? Mail naar <a href="mailto:info@aitoolmatch.nl">info@aitoolmatch.nl</a>.</p>

      <p class="note">Redactie AI Tool Match · bijgewerkt op 2 december 2026</p>'''
open('privacy/index.html','w').write(sub('/privacy/','Privacy en cookies | AI Tool Match','Hoe AI Tool Match met je gegevens omgaat: statistieken alleen na Accepteren, en je keuze 12 maanden in browser en cookie.','Privacy en cookies','Privacy en cookies','AI Tool Match verzamelt zo min mogelijk. Tot je een keuze maakt plaatsen we geen cookies en meten we niets.',PRIV))
open('over/index.html','w').write(sub('/over/','Over AI Tool Match: wie we zijn en hoe we werken','AI Tool Match helpt ondernemers de juiste (AI-)tools kiezen. Lees hoe AI Tool Match werkt: onafhankelijk, met echte prijzen en privacy als criterium.','Over AI Tool Match','Over AI Tool Match','AI Tool Match helpt ondernemers de juiste (AI-)tools te kiezen, zonder geld en tijd te verspillen aan abonnementen die niet bij hun werk passen.',OVER))
exec(open('scripts/pages.py').read())
exec(open('scripts/home.py').read())  # homepage; gebruikt TL en DL uit pages.py
exec(open('scripts/spokes.py').read())
exec(open('scripts/website_leads.py').read())
exec(open('scripts/ai_presentatie.py').read())
exec(open('scripts/canva_ondernemers.py').read())
exec(open('scripts/boekingssysteem_salon.py').read())
exec(open('scripts/nordvpn_ondernemers.py').read())
exec(open('scripts/leadinfo_prijs.py').read())
exec(open('scripts/simplybook_prijzen.py').read())
exec(open('scripts/partnerblogs_1512.py').read())
exec(open('scripts/partnerblogs_1612.py').read())
exec(open('scripts/partnerblogs_1712.py').read())
exec(open('scripts/crm_blog_2112.py').read())
exec(open('scripts/aitoolmatch_links.py').read())
exec(open('scripts/aeo_0612.py').read())
exec(open('scripts/audit_0612.py').read())
exec(open('scripts/auteurs_0612.py').read())
URLS+=SPOKES
# Pagina's met schema-update 26-10: Article image (vergelijken/gids) en BreadcrumbList (losse pagina's).
LASTMOD={u:'2026-10-26' for u in URLS if u in BC_LOSSE or (u.startswith(('/vergelijken/','/gids/')) and u not in ('/vergelijken/','/gids/'))}
LASTMOD.update(WL_LASTMOD)
LASTMOD.update(VALUTA_UPD); LASTMOD['/keuzehulp/']='2026-10-27'
LASTMOD['/partnerlinks/']='2026-10-28'; LASTMOD['/privacy/']='2026-10-28'  # partnerlink Hostinger: stand van zaken + privacysectie
LASTMOD.update({u:'2026-10-29' for u in ('/ai-afbeeldingen-en-ontwerp/','/ai-assistenten/','/ai-chatbot-website/','/ai-data-analyse/','/ai-mail-en-offertes/','/ai-notuleren/','/ai-tekst-schrijven/','/automatiseren-zonder-code/','/crm-klein-bedrijf/','/online-afspraken-plannen/','/social-media-inplannen/','/gids/ai-veilig-gebruiken/','/gids/ai-beleid-opstellen/')})  # Verder lezen + gidslinks 29-10 (L7)
LASTMOD.update(NOTULY_UPD)  # Notuly op /ai-notuleren/ 30-10 (L7)
LASTMOD.update(LOGO_UPD); LASTMOD['/keuzehulp/']='2026-10-30'  # logo's van aanbieders 30-10 (L7)
LASTMOD['/keuzehulp/']='2026-11-10'  # register-URL in partnerlinks.js telt als client-side wijziging (L7, 10-11)
LASTMOD.update(PRIJS_UPD)  # NL-IP-prijscheck 30-10 (L7)
LASTMOD.update(HUB_UPD)  # hubs /gids/ en /vergelijken/ = nieuwste kind 2026-10-30 (L7-hubregel)
LASTMOD.update({'/':'2026-11-03','/over/':'2026-11-03'})  # partner-FAQ en /over/ actueel: partnerlinks staan live (externe feedback nov, L7)
LASTMOD.update(BS_PAD)  # nieuwe pagina /boekingssysteem-salon/ 19-11 (L7)
LASTMOD.update(PRES_PAD)  # nieuwe pagina /ai-presentatie-maken/ + link terug op /ai-afbeeldingen-en-ontwerp/ 3-11 (L7)
LASTMOD.update(INBOUND_UPD)  # /ai-tekst-schrijven/ Verder lezen + /ai-presentatie-maken/ 5-11 (L7)
LASTMOD.update(MAKE_UPD)  # Make-partnerlink 9-11, na LOGO_UPD (die de twee pagina's nog op 30-10 zet)
LASTMOD['/privacy/']='2026-11-09'  # directe partnerlink naast Daisycon (L7, 9-11)
LASTMOD.update(CANVA_PAD)  # /gids/canva-voor-ondernemers/ + hub + inbound ontwerp 10-11 (L7)
LASTMOD.update(CANVA_NEUTRAAL_PAD)  # Canva + Power Automate-CTA neutraal: ontwerp, presentatie, keuzehulp, automatiseren 12-11; /gids/ niet tillen
LASTMOD.update(AFFILIATES_PAD)  # vier affiliate-CTA's 17-11 (Cal.com, Metricool, SimplyBook.me, Gemini); hubs niet tillen
LASTMOD.update(SALON_INLINK_PAD)  # inlink naar /boekingssysteem-salon/ vanaf afspraken + keuzehulp 19-11 (L7)
LASTMOD.update(CTA_NEUTRAAL_PAD); LASTMOD.update({u:WL_UPD[u] for u in WL_UPD})  # onbetaalde CTA's neutraal 17-11 (L7); hubs niet tillen
LASTMOD.update({u:BUILD_ISO() for u in TRENGO_PAD})  # Trengo-partnerlink: alleen body/client-wijziging; datum = BUILD_DATE (nuchter_datums bewaart later via max)
LASTMOD[CANVA]=BUILD_ISO()  # Canva-gids: privacy-URL-fix live op 19-11; alleen deze pagina, hub /gids/ niet tillen
LASTMOD['/privacy/']=PRIVACY_UPDATED  # cookiemuur: body van /privacy/ (L7); hubs niet tillen
LASTMOD.update(G2_PAD)  # AEO + CRO Golf 2 (2-12): twee pagina's met eigen bodywijziging; hubs niet tillen
LASTMOD.update(DR_PAD); LASTMOD.update({u:DR_UPD for u in ('/','/over/','/partnerlinks/')})  # partners eerst 2-12 (L7)
NOOT_UPD='2026-12-03'  # live na middernacht
NOOT_PAD={u:NOOT_UPD for u in ('/ai-presentatie-maken/','/ai-website-maken/','/automatiseren-zonder-code/','/vergelijken/zapier-vs-make-vs-n8n/')}
# Stijlregel 3-12 (Dave): euroteken met spatie (€ 25); bodywijziging op deze pagina's (L7), zelfde datummechaniek als NOOT_PAD.
NOOT_PAD.update({u:NOOT_UPD for u in ('/','/ai-afbeeldingen-en-ontwerp/','/ai-assistenten/','/ai-chatbot-website/','/ai-data-analyse/','/ai-mail-en-offertes/','/ai-notuleren/','/ai-tekst-schrijven/','/ai-vertalen/','/gids/wat-kosten-ai-abonnementen/','/online-afspraken-plannen/','/social-media-inplannen/','/vergelijken/chatgpt-vs-claude/','/vergelijken/chatgpt-vs-copilot/','/vergelijken/chatgpt-vs-gemini/','/websitebezoekers-herkennen/')})
NOOT_PAD['/gids/ai-veilig-gebruiken/']=NOOT_UPD  # 3-12 inlink naar /gids/nordvpn-voor-ondernemers/ (bodywijziging, L7)
LASTMOD.update(CRMB_PAD)  # nieuwe gids Wat is een CRM-systeem 21-12 (hub en inlink volgen in crm_blog_2112_inlinks)
LASTMOD.update(PB1712_PAD)  # nieuwe gidsen Trengo + Hostinger vs Wix 17-12 (hub en inlinks volgen in partnerblogs_1712_inlinks)
LASTMOD.update(PB1612_PAD)  # nieuwe gidsen Cal.com + Metricool 16-12 (hub en inlinks volgen in partnerblogs_1612_inlinks)
LASTMOD.update(PB1512_PAD)  # nieuwe gidsen Make + Gemini Workspace 15-12 (hub en inlinks volgen in partnerblogs_1512_inlinks)
LASTMOD.update(SBP_PAD)  # nieuwe gids SimplyBook.me prijzen 14-12 (hub en inlinks volgen in simplybook_inlinks)
LASTMOD.update(LIP_PAD)  # nieuwe gids Leadinfo prijs 4-12 (hub en inlinks volgen in leadinfo_inlinks)
LASTMOD.update(NVPN_PAD)  # nieuwe gids NordVPN + hub /gids/ (nieuwe kaart) 3-12 (L7)
LASTMOD.update(NOOT_PAD)  # sitecheck 2-12: partnerzin kort ('Sommige links zijn partnerlinks.'); bodywijziging (L7)
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+''.join(f'  <url><loc>{D}{u}</loc><lastmod>{LASTMOD.get(u,GC)}</lastmod></url>\n' for u in URLS)+'</urlset>\n')

# GitHub Pages: vaste alias, geen artikel en niet in de sitemap.
write('blog/index.html', f'''<!DOCTYPE html>
<html lang="nl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
{CSP}
<title>Gidsen | AI Tool Match</title>
<meta name="robots" content="noindex, follow">
<link rel="canonical" href="{D}/gids/">
<meta http-equiv="refresh" content="0; url=/gids/">
</head>
<body>
<p>De blogs van AI Tool Match staan bij <a href="/gids/">Gidsen</a>.</p>
</body>
</html>
''')

# L7: stijlronde na de goedgekeurde affiliateketen; uitsluitend gewijzigde pagina's.
exec(open('scripts/nuchter_datums.py').read())
# Reviewed source anchors on the actual claims; source lists and schema stay intact.
from claim_sources import apply_plan
apply_plan()
# 3-12: Leadinfo (Official Partner) eerst op /websitebezoekers-herkennen/: kolom in de tabel en toolblok. Na apply_plan, want de bronankers werken op positie.
def _leadinfo_eerst():
    f='websitebezoekers-herkennen/index.html'; h=open(f,encoding='utf-8').read()
    a=h.index('      <h3 id="albacross">'); l=h.index('      <h3 id="leadinfo">'); e=h.index('      <h2 id="opvolgen">')
    h=h[:a]+h[l:e]+h[a:l]+h[e:]
    k=h.index('data-vendor="leadinfo"'); k=h.index('</p>\n',k)+5
    if not h[k:].startswith(PNOOT): h=h[:k]+PNOOT+h[k:]
    i=h.index('<table class="vs">'); j=h.index('</table>',i); t=h[i:j]
    def rij(m):
        cel=re.findall(r'<t[hd][ >].*?</t[hd]>',m.group(2),flags=re.S)
        assert len(cel)==4, cel
        return m.group(1)+cel[0]+cel[3]+cel[1]+cel[2]+m.group(3)
    t,n=re.subn(r'(<tr>)(.*?)(</tr>)',rij,t,flags=re.S)
    assert n>=8, n
    open(f,'w',encoding='utf-8').write(h[:i]+t+h[j:])
_leadinfo_eerst()
# Partners eerst (Dave 2-12): na de bronankers (die op positie werken) partnerrijen en partnerkaarten bovenaan zetten,
# daarna de rest in de bestaande alfabetische volgorde. Alleen categoriepagina's in DR_PAD.
def _partners_eerst(html):
    def sorteer(m, item_re):
        items=re.findall(item_re, m.group(2), flags=re.S)
        assert ''.join(items)==m.group(2), 'onverwachte opbouw'
        p=[x for x in items if 'class="ptag"' in x]
        return m.group(1)+''.join(p+[x for x in items if 'class="ptag"' not in x])+m.group(3)
    html,n1=re.subn(r'(<tbody>\n)((?:          <tr>.*?</tr>\n)+)(          </tbody>)', lambda m: sorteer(m, r'          <tr>.*?</tr>\n'), html, count=1, flags=re.S)
    html,n2=re.subn(r'(<div class="results">\n)((?:      <article class="res tool".*?</article>\n)+)(      </div>)', lambda m: sorteer(m, r'      <article class="res tool".*?</article>\n'), html, count=1, flags=re.S)
    assert n1==1 and n2==1, 'partners eerst: tabel of kaarten niet gevonden'
    return html
for _u in DR_PAD:
    _f=_u.strip('/')+'/index.html'
    _s=open(_f).read(); open(_f,'w').write(_partners_eerst(_s))
# Sitecheck 2-12: datum mee met de korte partnerzin (na de bronankers, die op positie werken).
for _u in NOOT_PAD:  # sitecheck 2-12: datum mee met de korte partnerzin
    _f=(_u.strip('/')+'/' if _u!='/' else '')+'index.html'; _s=nuchter_html(open(_f).read(), vloer=NOOT_UPD); open(_f,'w').write(_s)
_sm=open('sitemap.xml').read()
for _u in NOOT_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+NOOT_UPD, _sm)
open('sitemap.xml','w').write(_sm)
leadinfo_inlinks()  # 4-12 partnerblog Leadinfo: hubkaart, inlinks en datum (na NOOT-datums)
aitoolmatch_inlinks()  # 4-12 kruisbestuiving naar toolmatch.nl (na leadinfo_inlinks)
aeo_0612()  # 6-12 SEO/AEO-ronde: titels + direct antwoord (na aitoolmatch_inlinks)
audit_0612()  # 6-12 audit: exacte zoektermen + ToolMatch-blok op AI-teksten (na aeo_0612)
auteurs_0612()  # 6-12 auteursnamen i.p.v. Redactie AI Tool Match (laatste stap)
# 12-12 AITM-prijs in de kruislink (vanaf €895): bodywijziging, dus datum en lastmod 12-12 op deze twee pagina's.
PRIJS1212_UPD='2026-12-12'
for _u in ('/ai-mail-en-offertes/','/ai-tekst-schrijven/'):
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=PRIJS1212_UPD))
_sm=open('sitemap.xml').read()
for _u in ('/ai-mail-en-offertes/','/ai-tekst-schrijven/'): _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+PRIJS1212_UPD, _sm)
open('sitemap.xml','w').write(_sm)
simplybook_inlinks()  # 14-12 partnerblog SimplyBook.me: hubkaart, inlinks, feitcorrectie en datum (laatste stap)
# 14-12 taalronde: "€ 895" (AITM-kruislink) en "voor maximaal" (Leadinfo, NordVPN): bodywijziging, dus datum en lastmod 14-12 (laatste stap).
TAAL1412_UPD='2026-12-14'
TAAL1412_PAD=('/ai-mail-en-offertes/','/ai-tekst-schrijven/','/gids/leadinfo-prijs/','/gids/nordvpn-voor-ondernemers/')
for _u in TAAL1412_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL1412_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL1412_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL1412_UPD, _sm)
open('sitemap.xml','w').write(_sm)
partnerblogs_1512_inlinks()  # 15-12 partnerblogs Make + Gemini Workspace: hubkaarten, inlinks en datum (laatste stap)
partnerblogs_1612_inlinks()  # 16-12 partnerblogs Cal.com + Metricool: hubkaarten, inlinks en datum (laatste stap)
partnerblogs_1712_inlinks()  # 17-12 partnerblogs Trengo + Hostinger vs Wix: hubkaarten, inlinks en datum (laatste stap)
crm_blog_2112_inlinks()  # 21-12 gids Wat is een CRM-systeem: hubkaart, inlink en datum (na 17-12, want de kaart volgt op Hostinger vs Wix)
# 18-12 taalronde: Trengo-gids "Hoe je offertes en mails sneller beantwoordt, lees je in": bodywijziging, dus datum en lastmod 18-12 (na partnerblogs).
TAAL1812_UPD='2026-12-18'
TAAL1812_PAD=('/gids/trengo-prijzen/',)
for _u in TAAL1812_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL1812_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL1812_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL1812_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 19-12: 'Lees daarover meer in' (gemini-google-workspace-prijs)
TAAL1912_UPD='2026-12-19'
TAAL1912_PAD=('/gids/gemini-google-workspace-prijs/',)
for _u in TAAL1912_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL1912_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL1912_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL1912_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 20-12: komma na bijzin vooraan op /gids/leadinfo-prijs/ ('Wat dat kost, hangt af van'). L7.
TAAL2012_UPD='2026-12-20'
TAAL2012_PAD=('/gids/leadinfo-prijs/',)
for _u in TAAL2012_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2012_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2012_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2012_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Zoekvolume 21-12 (regel Dave): /websitebezoekers-herkennen/ title/H1 op 'websitebezoekers identificeren' en 'welke bedrijven bezoeken
# je website' (GSC 90 d), FAQ 'Hoe kan ik websitebezoekers identificeren?' en 'Wat kost Leadinfo?'. L7.
ZOEK2112_UPD='2026-12-21'
ZOEK2112_PAD=('/websitebezoekers-herkennen/',)
for _u in ZOEK2112_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=ZOEK2112_UPD))
_sm=open('sitemap.xml').read()
for _u in ZOEK2112_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+ZOEK2112_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 22-12: volledige zin op /gids/wat-is-een-crm-systeem/ ('Je merkt het ook als je in oude mails moet zoeken'). L7.
TAAL2212_UPD='2026-12-22'
TAAL2212_PAD=('/websitebezoekers-herkennen/','/ai-data-analyse/',  # AEO 22-12: antwoorden op vragen uit GSC
 '/gids/wat-is-een-crm-systeem/','/ai-mail-en-offertes/','/ai-tekst-schrijven/')  # laatste twee: AITM-prijs in de kruislink vanaf € 99 per maand (Dave 22-12)
for _u in TAAL2212_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2212_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2212_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2212_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 23-12: 'offertetool' aaneen, 'in eigen hand' (/ai-mail-en-offertes/), 'kan informatie ... ook iets zeggen' (/websitebezoekers-herkennen/). L7.
TAAL2312_UPD='2026-12-23'
TAAL2312_PAD=('/ai-mail-en-offertes/','/websitebezoekers-herkennen/')
for _u in TAAL2312_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2312_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2312_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2312_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 24-12: 'losstaat van', 'honderden euro's' (/ai-assistenten/), 'jullie krijgen allebei' (/online-afspraken-plannen/). L7.
TAAL2412_UPD='2026-12-24'
TAAL2412_PAD=('/ai-assistenten/','/online-afspraken-plannen/')
for _u in TAAL2412_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2412_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2412_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2412_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 25-12: 'Lees daarover meer in' (/gids/ai-act-ondernemers/). L7.
TAAL2512_UPD='2026-12-25'
TAAL2512_PAD=('/gids/ai-act-ondernemers/',)
for _u in TAAL2512_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2512_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2512_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2512_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 27-12: aaneenschrijven (klantenserviceplatform, codestappen, langsgaan). L7.
TAAL2712_UPD='2026-12-27'
TAAL2712_PAD=('/ai-chatbot-website/','/automatiseren-zonder-code/','/keuzehulp/','/vergelijken/zapier-vs-make-vs-n8n/')
for _u in TAAL2712_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2712_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2712_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2712_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 28-12: 'wordt automatisch verlengd' (/ai-website-maken/). L7.
TAAL2812_UPD='2026-12-28'
TAAL2812_PAD=('/ai-website-maken/',)
for _u in TAAL2812_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2812_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2812_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2812_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 29-12: 'langsgaan' (/vergelijken/zapier-vs-make-vs-n8n/). L7.
TAAL2912_UPD='2026-12-29'
TAAL2912_PAD=('/vergelijken/zapier-vs-make-vs-n8n/',)
for _u in TAAL2912_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL2912_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL2912_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL2912_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 30-12: 'met meerdere mensen' (drie gidsen). L7.
TAAL3012_UPD='2026-12-30'
TAAL3012_PAD=('/gids/wat-is-een-crm-systeem/','/gids/cal-com-gratis-of-betaald/','/gids/ai-gebruiken-in-je-bedrijf/')
for _u in TAAL3012_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL3012_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL3012_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL3012_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Taalronde 31-12: zinsbouw (keuzehulp, tekst schrijven, vertalen). L7.
TAAL3112_UPD='2026-12-31'
TAAL3112_PAD=('/keuzehulp/','/ai-tekst-schrijven/','/ai-vertalen/')
for _u in TAAL3112_PAD:
    _f=_u.strip('/')+'/index.html'; _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=TAAL3112_UPD))
_sm=open('sitemap.xml').read()
for _u in TAAL3112_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+TAAL3112_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Naamruil 25-12 (Dave): ToolMatch heet nu AI Tool Match (aitoolmatch.nl). Uitleg op /over/, woordmerk op home. L7.
RUIL_UPD='2026-12-25'
RUIL_PAD=('/over/','/privacy/')  # /privacy/: bezoekteller 25-12
for _u in RUIL_PAD:
    _f=(_u.strip('/')+'/index.html').lstrip('/'); _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=RUIL_UPD))
_sm=open('sitemap.xml').read()
for _u in RUIL_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+RUIL_UPD, _sm)
open('sitemap.xml','w').write(_sm)
# Nieuwe homepage 27-12 (Dave: hele site in Apple-stijl); de andere pagina's hebben alleen een andere vormgeving, dus geen nieuwe datum. L7.
HOME_UPD='2026-12-29'  # taalronde 29-12: 'automatisch wordt verlengd'; nieuwe opbouw 27-12
_h=open('index.html',encoding='utf-8').read(); open('index.html','w',encoding='utf-8').write(nuchter_html(_h, vloer=HOME_UPD))
_sm=open('sitemap.xml').read()
open('sitemap.xml','w').write(re.sub(r'(<loc>'+re.escape(D+'/')+r'</loc><lastmod>)[^<]+', lambda m: m[1]+HOME_UPD, _sm))
# Jaarwissel 1-1-2027: Copilot-actieprijs voorbij, titel abonnementengids 2027. L7. Home leest tools.js mee (client-side data).
JAAR27_UPD='2027-01-01'
JAAR27_PAD=('/','/ai-assistenten/','/ai-data-analyse/','/ai-presentatie-maken/','/ai-mail-en-offertes/','/keuzehulp/','/gids/wat-kosten-ai-abonnementen/','/vergelijken/chatgpt-vs-copilot/')
for _u in JAAR27_PAD:
    _f=(_u.strip('/')+'/index.html').lstrip('/'); _h=open(_f,encoding='utf-8').read()
    open(_f,'w',encoding='utf-8').write(nuchter_html(_h, vloer=JAAR27_UPD))
_sm=open('sitemap.xml').read()
for _u in JAAR27_PAD: _sm=re.sub(r'(<loc>'+re.escape(D+_u)+r'</loc><lastmod>)[^<]+', lambda m: m[1]+JAAR27_UPD, _sm)
open('sitemap.xml','w').write(_sm)
exec(open('scripts/aankleding.py').read())  # beeld in de kop, op kaarten en in het slotblok; de tekst blijft gelijk
subprocess.run(['node', 'scripts/llms.mjs', '.'], check=True)  # llms.txt voor AI-antwoordmachines uit sitemap + titles (XXL AEO-ronde 17-12-2026)
