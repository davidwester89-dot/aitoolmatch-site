# Homepage van AI Tool Match (27-12-2026, Apple-stijl; Dave: "Ja, hele site live"). Vormgeving in home.css, beweging en rekenwerk in js/home.js.
# Alle tekst staat in de HTML; zonder JavaScript blijven de vragen gewone links naar /keuzehulp/.
# Gebruikt TL (tools) en DL (doelen) uit pages.py. Prijzen: alleen tools met prijsMaandBron 'pagina'; 'intern' wordt nooit getoond.
HT={t['id']:t for t in TL}
VECTOR={f[:-4] for f in os.listdir('img/icoon') if f.endswith('.svg')}  # gelijk aan VECTOR in js/lib/icoon.js (test/home.test.js)
KORT={'lechat':'Le Chat','claude':'Claude','gemini':'Gemini','copilot':'Copilot',}
def hnaam(i): return html.escape(KORT.get(i) or HT[i]['naam'])
def icoon(i): return f'<span class="icoon" data-id="{i}"><img src="{"/img/icoon/"+i+".svg" if i in VECTOR else "/logos/"+i+".webp"}" alt="" width="64" height="64" loading="lazy" decoding="async"></span>'
def heuro(n): return '€\u00a0'+(f'{n:.2f}'.replace('.',',') if n%1 else f'{n:,.0f}'.replace(',','.'))
HTAG='<span class="ptag">Partner<svg viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path d="M5 10.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'

# Waar staan je gegevens: (tool, kop, plek op de kaart, hoe sterk de EU oplicht, zin). Feiten uit js/lib/tools.js.
PLEKKEN=[
('notuly','Amsterdam','amsterdam',1,'Notuly verwerkt je gesprekken op Nederlandse servers. De audio is binnen een minuut na verwerking gewist.'),
('n8n','Frankfurt','frankfurt',1,'Laat je n8n voor je hosten, dan staan je gegevens in Duitsland. Zelf hosten kan ook.'),
('lechat','In de EU','midden',1,'Le Chat is Frans en bewaart je gegevens standaard in de EU. Bij sommige functies kunnen ze er tijdelijk buiten komen.'),
('amberscript','In de EU','midden',1,'Amberscript bewaart opnames op servers in de EU en biedt een verwerkersovereenkomst.'),
('tidio','Vooral in de EU','midden',.42,'Tidio verwerkt gegevens vooral in Europa. Het contract loopt via een Amerikaans bedrijf.'),
('chatgpt','Niet bevestigd','',0,'Opslag in de EU hebben we bij ChatGPT niet bevestigd. Je kunt wel uitzetten dat het van je gesprekken leert.'),
]
for _i,_k,_p,_s,_z in PLEKKEN: assert (HT[_i]['eu'] or '')=={1:'ja',.42:'deels',0:''}[_s], _i
_EUJA=sum(t['eu']=='ja' for t in TL)
EUZIN=f"Bij {['nul','één','twee','drie','vier','vijf','zes','zeven'][_EUJA]} van de {len(TL)} tools konden we bevestigen dat ze in de EU staan."
DOCK=''.join(f'<button type="button" data-id="{i}" data-plek="{p}" data-licht="{s}" aria-label="{hnaam(i)}" aria-pressed="{"true" if n==0 else "false"}">{icoon(i)}</button>' for n,(i,k,p,s,z) in enumerate(PLEKKEN))
PLEKHTML=''.join(f'<div data-plek-van="{i}"{"" if n==0 else " hidden"}><strong>{k}</strong><p>{z}</p></div>' for n,(i,k,p,s,z) in enumerate(PLEKKEN))

# Wat betaal je al: maandprijzen zoals de aanbieder ze vermeldt.
ABO=['chatgpt','claude','copilot','gemini','deepl','canva','pitch','notta','tldv','calendly','metricool','powerbi']
ABO_AAN={'chatgpt','claude','canva'}
for _i in ABO: assert HT[_i]['prijsMaandBron']=='pagina', _i
ABOHTML=''.join(f'<button type="button" data-id="{i}" data-prijs="{HT[i]["prijsMaand"]}" data-per="{HT[i]["prijsPer"]}" aria-pressed="{"true" if i in ABO_AAN else "false"}">{icoon(i)}{hnaam(i)}<small>{heuro(HT[i]["prijsMaand"])}</small></button>' for i in ABO)
ABOSOM=heuro(round(12*sum(HT[i]['prijsMaand'] for i in ABO_AAN)))

# Partners: knop naar de vergelijking, daar staat de partner vooraan met partnerknop en partnerzin.
HPARTNERS=[
('calcom','Cal.com','Afspraken laten inplannen','Gratis versie voor één persoon','/online-afspraken-plannen/'),
('simplybook','SimplyBook.me','Boekingen voor je salon','Gratis versie, met eigen boekingssite','/boekingssysteem-salon/'),
('metricool','Metricool','Social media inplannen','Gratis versie voor één merk','/social-media-inplannen/'),
('make','Make','Werk automatiseren','Gratis versie, zonder programmeren','/automatiseren-zonder-code/'),
('gemini','Gemini','AI in je Gmail','Vanaf € 8,10 per maand per gebruiker','/ai-assistenten/'),
('trengo','Trengo','Klantcontact in één inbox','€ 299 per maand bij jaarbetaling','/ai-chatbot-website/'),
]
HPARTNERS_HTML=''.join(f'        <li>{icoon(i)}<p class="soort">{s}</p><h3>{n}</h3><p>{p}</p>{HTAG}<a class="btn" href="{u}" data-cta="home_partner">Bekijk {n}</a></li>\n' for i,n,s,p,u in HPARTNERS)

# Titel en regel vormen samen de linktekst; die volgt het linkplan (test/links.json).
SOORTEN=[
('AI-assistenten','Zoals ChatGPT en Copilot','/ai-assistenten/','chatgpt claude gemini copilot'),('Teksten schrijven','AI-schrijf- en tekstassistenten','/ai-tekst-schrijven/','chatgpt claude deepl lechat'),
('Zakelijk mailen','AI voor offertes en mail','/ai-mail-en-offertes/','gemini copilot chatgpt'),('Notuleren','Online meetings laten notuleren','/ai-notuleren/','tldv notta otter notuly'),
('Agenda','Afspraken laten inplannen','/online-afspraken-plannen/','calcom calendly simplybook acuity'),('Klantbeheer','CRM voor een klein bedrijf','/crm-klein-bedrijf/','hubspot pipedrive zoho'),
('Klantcontact','Een chatbot op je website','/ai-chatbot-website/','trengo tidio intercom'),('Automatiseren','Apps koppelen zonder code','/automatiseren-zonder-code/','make zapier n8n powerautomate'),
('Beeld en ontwerp','Visuals en presentaties maken','/ai-afbeeldingen-en-ontwerp/','canva chatgpt pitch'),('Presentaties','Slides laten maken met AI','/ai-presentatie-maken/','canva gemini copilot'),
('Social media','Posts vooruit inplannen','/social-media-inplannen/','metricool buffer hootsuite'),('Vertalen','Teksten en documenten vertalen','/ai-vertalen/','deepl chatgpt googlecloudtranslate'),
('Website maken','Een website maken met AI','/ai-website-maken/','hostinger wix jouwweb wordpress'),('Websitebezoekers','Zien welke bedrijven je site bezoeken','/websitebezoekers-herkennen/','leadinfo leadfeeder albacross'),
('Cijfers en data','Je cijfers in een dashboard','/ai-data-analyse/','powerbi lookerstudio chatgpt'),('Salon','Een boekingssysteem voor je salon','/boekingssysteem-salon/','simplybook calcom acuity'),
]
SOORTEN_HTML=''.join(f'        <a href="{u}"><div><h3>{t}</h3> <p>{r}</p></div><span class="stapel" aria-hidden="true">{"".join(icoon(i) for i in l.split())}</span></a>\n' for t,r,u,l in SOORTEN)

METH=[
('Onafhankelijk','De volgorde volgt uit wat bij jouw situatie past. Een vergoeding van een aanbieder verandert daar niets aan. Partnerlinks worden bij de knoppen vermeld.'),
('Privacy en AVG','We kijken waar een tool je gegevens opslaat, of er een verwerkersovereenkomst is en of je invoer wordt gebruikt om AI te trainen. Dat kan net zo zwaar wegen als de prijs.'),
('Echte kosten per maand','We rekenen met wat je echt betaalt: per maand, met of zonder btw zoals de aanbieder het vermeldt, en met de beperkingen van een gratis versie.'),
]
QS=[
('Wat gebeurt er met je gegevens?','Lees waar de gegevens worden opgeslagen, of de aanbieder je invoer gebruikt om zijn AI-model te trainen en of je dat kunt uitzetten. Werk je met gegevens van klanten, vraag dan naar een verwerkersovereenkomst. Lees <a href="/gids/ai-veilig-gebruiken/">wat er met je gegevens gebeurt</a> en wat je kunt instellen.'),
('Wat kost het echt?','Kijk verder dan de prijs op de homepage. Gaat het om een maand- of jaarprijs, is het met of zonder btw, en wat zit er niet in de gratis versie? Tel ook mee wat je al betaalt: misschien zit de functie al in een tool die je hebt. Zie <a href="/gids/wat-kosten-ai-abonnementen/">wat AI-abonnementen echt kosten</a>.'),
('Hoe kom je er weer vanaf?','Check de opzegtermijn, of een jaarabonnement automatisch wordt verlengd en of je je eigen gegevens kunt exporteren voordat je stopt.'),
('Werkt het goed in het Nederlands?','Niet elke tool schrijft, verstaat of vat Nederlands even goed samen. Probeer het met een echte opdracht uit je eigen werk, liefst in een gratis proefperiode.'),
('Past het bij wat je al gebruikt?','Een tool die niet koppelt met je mail, agenda of boekhouding levert vaak extra werk op. Kijk welke koppelingen er zijn, en of die in jouw abonnement zitten.'),
]
FAQ=[
('Wat is AI Tool Match?','AI Tool Match is een Nederlandse site die ondernemers helpt om de juiste (AI-)tools te kiezen: voor tekst, offertes, facturatie, planning, klantbeheer, notuleren, ontwerp en automatisering. We kijken naar wat je werk vraagt, wat een tool echt per maand kost en hoe er met je gegevens wordt omgegaan.'),
('Voor wie is AI Tool Match bedoeld?','Voor ondernemers die zelf hun tools kiezen: van zzp\'ers en freelancers tot kleine bedrijven met een paar mensen. Je hebt geen technische kennis nodig.'),
('Kost AI Tool Match iets?','Nee. AI Tool Match is gratis te gebruiken en je hebt geen account nodig.'),
('Verdient AI Tool Match aan de tools die jullie noemen?','Soms. Bij een deel van de knoppen staat een partnerlink, bijvoorbeeld de knop naar Hostinger op <a href="/ai-website-maken/">AI website maken</a>. Klik je daarop en neem je een abonnement, dan kan AI Tool Match een vergoeding krijgen; voor jou verandert de prijs daardoor niet. Bij zo\'n knop staat een korte vermelding. In overzichten staan partners bovenaan, met de tag Partner. Partnerlinks tellen niet mee in de uitkomst van de keuzehulp. Meer uitleg staat op <a href="/partnerlinks/">partnerlinks</a>.'),
('Mag ik gegevens van klanten in een AI-tool zetten?','Dat hangt af van de tool en van wat je erin zet. Gaat het om persoonsgegevens, dan geldt de AVG en ben jij verantwoordelijk voor wat ermee gebeurt. Kijk daarom of de aanbieder een verwerkersovereenkomst biedt, waar de gegevens worden opgeslagen en of je invoer wordt gebruikt om het AI-model te trainen. Twijfel je, laat persoonsgegevens dan weg.'),
]
def uitklap(l): return ''.join(f'          <details>\n            <summary>{q}</summary>\n            <p>{a}</p>\n          </details>\n' for q,a in l)
LEES=[('ChatGPT of Claude?','/vergelijken/chatgpt-vs-claude/'),('Zapier, Make of n8n?','/vergelijken/zapier-vs-make-vs-n8n/'),('Wat AI-abonnementen kosten','/gids/wat-kosten-ai-abonnementen/'),('AI veilig gebruiken','/gids/ai-veilig-gebruiken/'),('De AI Act voor ondernemers','/gids/ai-act-ondernemers/'),('Alle vergelijkingen','/vergelijken/'),('Alle gidsen over veilig en slim AI gebruiken','/gids/')]
ld={"@context":"https://schema.org","@graph":[
{"@type":"Organization","@id":D+"/#organization","name":"AI Tool Match","url":D+"/","logo":D+"/favicon.svg","email":"info@aitoolmatch.nl","description":"Onafhankelijke Nederlandse site die ondernemers helpt de juiste (AI-)tools te kiezen.","contactPoint":{"@type":"ContactPoint","email":"info@aitoolmatch.nl","contactType":"customer support","availableLanguage":"nl"}},
{"@type":"WebSite","@id":D+"/#website","url":D+"/","name":"AI Tool Match","description":"De juiste (AI-)tools voor ondernemers.","inLanguage":"nl-NL","publisher":{"@id":D+"/#organization"}},
{"@type":"FAQPage","@id":D+"/#faq","inLanguage":"nl-NL","mainEntity":[{"@type":"Question","name":q,"acceptedAnswer":{"@type":"Answer","text":re.sub(r'<[^>]+>','',a)}} for q,a in FAQ]}]}
LD='<script type="application/ld+json">\n'+json.dumps(ld,ensure_ascii=False,indent=1)+'\n</script>\n'
TITLE="AI-tools voor ondernemers: kies wat past | AI Tool Match"
DESC="Welke (AI-)tools heb je als ondernemer echt nodig? AI Tool Match helpt je kiezen op wat je doet, wat het per maand kost en waar je gegevens staan."
idx=head('/',TITLE,DESC,"AI Tool Match: de juiste (AI-)tools voor ondernemers",f'<link rel="stylesheet" href="/home.css?v={STIJL_V}">\n'+LD)+f'''
<main id="inhoud">
  <section class="hero mid" aria-labelledby="h1">
    <div class="wrap">
      <h1 id="h1">De AI-tool die bij je werk past.</h1>
      <p class="intro">Vijf vragen. Daarna weet je welke tool past, wat hij kost en waar je gegevens staan.</p>
      <div class="acties"><a class="btn" href="#keuzehulp">Start de keuzehulp</a><a class="meer" href="#categorieen">Bekijk alle tools</a></div>
    </div>
    <div class="veld" id="veld" aria-hidden="true"></div>
    <div class="klus" id="klus" aria-hidden="true"></div>
    <button class="pauze" id="pauze" type="button" aria-label="Beweging pauzeren" hidden><svg class="pz" viewBox="0 0 16 16" aria-hidden="true"><rect x="3" y="2" width="3.6" height="12" rx="1"/><rect x="9.4" y="2" width="3.6" height="12" rx="1"/></svg><svg class="af" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.4v11.2a.8.8 0 0 0 1.2.7l9-5.6a.8.8 0 0 0 0-1.4l-9-5.6a.8.8 0 0 0-1.2.7z"/></svg></button>
  </section>

  <section class="vlak mid" id="keuzehulp" aria-label="Keuzehulp">
    <div class="wrap" id="kh">
      <div class="vraag"><p class="stap">Vraag 1 van 5</p><div class="balk"><i style="width:20%"></i></div><h2>Waar wil je hulp bij?</h2>
        <div class="opties">{''.join(f'<a href="/keuzehulp/?doel={v}" rel="nofollow" data-cta="home_q1">{html.escape(l)}</a>' for v,l in DL.items())}</div><div class="onder"></div></div>
    </div>
  </section>

  <section class="nacht mid" id="gegevens" aria-labelledby="h-gegevens">
    <div class="wrap">
      <h2 id="h-gegevens">Waar staan je gegevens?</h2>
      <p class="intro">{EUZIN}</p>
      <div class="dock" id="dock" role="group" aria-label="Kies een tool">{DOCK}</div>
      <div class="plekken" id="plek" role="status">{PLEKHTML}</div>
      <div class="kaart"><canvas id="kaart" role="img" aria-label="Stippenkaart van Europa waarop de EU oplicht als een tool gegevens daar bewaart"></canvas></div>
      <a class="meer" href="/gids/ai-veilig-gebruiken/">Zo houd je klantgegevens veilig</a>
    </div>
  </section>

  <section class="mid" id="kosten" aria-labelledby="h-kosten">
    <div class="wrap">
      <h2 id="h-kosten">Wat betaal je al?</h2>
      <p class="intro">Tik aan wat je gebruikt en zie wat het je per jaar kost.</p>
      <div class="abo" id="abo" role="group" aria-label="Abonnementen die je gebruikt">{ABOHTML}</div>
      <output class="bedrag" id="bedrag" for="mensen">{ABOSOM}</output>
      <p class="intro perjaar">per jaar</p>
      <div class="mensen"><label for="mensen" id="mlabel">Alleen ik</label><input type="range" id="mensen" min="1" max="20" value="1" autocomplete="off"></div>
      <div class="dubbel" id="dubbel" role="status"></div>
      <a class="meer" href="/gids/wat-kosten-ai-abonnementen/">Bekijk alle prijzen op een rij</a>
      <p class="bron">Prijzen van de aanbieders zelf, een deel zonder btw.</p>
    </div>
  </section>

  <section class="vlak" id="situaties" aria-labelledby="h-situaties">
    <div class="wrap">
      <div class="mid"><h2 id="h-situaties">Eén klus. Eén tool.</h2><p class="intro">Weet je al wat je zoekt? Begin hier.</p></div>
      <ul class="partners">
{HPARTNERS_HTML}      </ul>
    </div>
  </section>

  <section id="categorieen" aria-labelledby="h-cat">
    <div class="wrap mid">
      <h2 id="h-cat">Zoek op soort werk.</h2>
      <p class="intro">Per klus alle tools naast elkaar, met prijs en bron. Twijfel je nog? <a href="/keuzehulp/">Doe de keuzehulp in 5 vragen</a>.</p>
      <div class="soorten">
{SOORTEN_HTML}      </div>
      <div class="acties"><a class="meer" href="/vergelijken/">Vergelijk twee tools</a><a class="meer" href="https://boekhoudmatch.nl/boekhoudprogramma-kiezen/" rel="noopener">Boekhoudprogramma kiezen</a></div>
    </div>
  </section>

  <section class="vlak" id="zo-vergelijken-we" aria-labelledby="h-zo">
    <div class="wrap mid">
      <h2 id="h-zo">Zo vergelijken wij</h2>
      <div class="regels">
{''.join(f'        <div><h3>{t}</h3><p>{p}</p></div>{chr(10)}' for t,p in METH)}      </div>
      <p class="belofte">We verzinnen geen cijfers, beoordelingen of reviews. Weten we iets niet zeker, dan schrijven we dat erbij.</p>
    </div>
  </section>

  <section aria-label="Verder lezen">
    <div class="wrap">
      <div class="lees"><h2>Verder lezen.</h2><ul class="lijst">{''.join(f'<li><a href="{u}">{t}</a></li>' for t,u in LEES)}</ul></div>
      <div class="lees" id="vijf-vragen"><div><h2>5 vragen voordat je een AI-tool kiest</h2><p class="intro">Loop ze even langs voordat je ergens je gegevens of je creditcard invult.</p></div>
        <div class="faq">
{uitklap(QS)}        </div>
      </div>
      <div class="lees" id="faq"><h2>Goed om te weten.</h2>
        <div><div class="faq">
{uitklap(FAQ)}        </div>
        <p class="note">Redactie AI Tool Match · bijgewerkt op 2 december 2026</p></div>
      </div>
    </div>
  </section>

  <section class="mid" id="klaar" aria-label="Aan de slag" style="padding-top:0">
    <div class="wrap duo">
      <div><h2>Klaar om te kiezen?</h2><p class="intro">Vijf vragen en je weet welke tool past.</p><a class="btn" href="#keuzehulp" data-cta="home_band">Start de keuzehulp</a></div>
      <div class="donker"><h2>Niets dat past?</h2><p class="intro">ToolMatch bouwt je website of een tool op maat.</p><a class="meer" href="https://toolmatch.nl/" rel="noopener">Bekijk ToolMatch</a></div>
    </div>
  </section>
</main>

'''+foot().replace('</body>',f'<script type="module" src="/js/home.js?v={STIJL_V}"></script>\n</body>')
open('index.html','w').write(idx)
