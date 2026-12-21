# -*- coding: utf-8 -*-
"""Blogartikelen AI Tool Match (NL + EN), onderwerp gekozen op zoekvolume (regel Dave 21-12-2026).
21-12: 'google bedrijfsprofiel' >1000/mnd NL (aanmaken, optimaliseren >100);
'google business profile setup' >100/mnd VS (Ahrefs keyword generator).
Hergebruikt de opmaak van scripts/koopwoord_paginas.py. Draai vanuit de repo-root:
python3 scripts/blog_paginas.py"""
import os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import koopwoord_paginas as kp  # noqa: E402
from koopwoord_inhoud import MEER_NL, MEER_EN, meer  # noqa: E402

DATUM = ('2026-12-21', '21 december 2026', '21 December 2026')
BLOGS = []

BLOGS.append(dict(
 lang='nl', pad='/google-bedrijfsprofiel/', alt='/en/google-business-profile-setup/', auteur='Eva Dijkstra',
 title='Google Bedrijfsprofiel aanmaken en optimaliseren (gratis)',
 desc='Google Bedrijfsprofiel aanmaken en optimaliseren in 7 stappen: verifiëren, categorie, foto\u2019s, reviews en een website die klanten overtuigt. Gratis.',
 crumb='Google Bedrijfsprofiel',
 h1='Google Bedrijfsprofiel aanmaken en optimaliseren in 7 stappen',
 answer='Een Google Bedrijfsprofiel is gratis en zorgt dat je bedrijf in Google Maps en in de zoekresultaten verschijnt als iemand zoekt op jouw vak in de buurt. Je maakt het aan op business.google.com, verifieert dat het bedrijf van jou is en vult daarna categorie, werkgebied, openingstijden, foto\u2019s en je website in. Hoe completer je profiel, hoe vaker klanten je vinden en bellen.',
 voordelen=[('check', 'Gratis', 'Een Google Bedrijfsprofiel kost niets.'), ('phone', 'Klanten bellen direct', 'Met de belknop in Google Maps.'), ('euro', 'Website erbij', 'Vanaf €49 per maand, eerste 3 maanden gratis.')],
 toplink='<a href="/website-laten-maken/">Nog geen goede website om aan je profiel te koppelen? Bekijk Website laten maken →</a>',
 formkop='Vraag je website aan', formvraag='Wat voor bedrijf heb je en waar zit je?',
 formplaceholder='Bijv. loodgieter in Zaandam, nog geen website', pakket='Website', formknop='Vraag mijn website aan',
 inhoud='''<h2>Wat is een Google Bedrijfsprofiel?</h2>
<p>Een Google Bedrijfsprofiel (vroeger Google Mijn Bedrijf) is de kaart met je bedrijfsnaam, adres, telefoonnummer, openingstijden, foto\u2019s en reviews die rechts in Google of bovenaan in Google Maps verschijnt. Het is gratis en je beheert het zelf.</p>
<p>Zoekt iemand op \u201cloodgieter in de buurt\u201d of \u201caannemer Hoorn\u201d, dan toont Google eerst een kaart met drie bedrijven. Daar wil je tussen staan.</p>
<h2>Google Bedrijfsprofiel aanmaken: 7 stappen</h2>
<ol class="stappen">
<li><strong>Ga naar business.google.com.</strong> Log in met een Google-account dat je zakelijk gebruikt, niet je privéaccount.</li>
<li><strong>Vul je bedrijfsnaam in.</strong> Precies zoals op je gevel en bij de KvK. Geen extra zoekwoorden in de naam: dat is tegen de regels van Google.</li>
<li><strong>Kies je hoofdcategorie.</strong> Zo specifiek mogelijk, bijvoorbeeld \u201cLoodgieter\u201d in plaats van \u201cBouwbedrijf\u201d. Voeg daarna een paar extra categorieën toe.</li>
<li><strong>Adres of werkgebied.</strong> Ontvang je geen klanten op je adres, zoals veel installateurs en aannemers? Verberg dan je adres en geef een werkgebied op met plaatsen of regio\u2019s.</li>
<li><strong>Telefoon en website.</strong> Vul het nummer in waarop je echt opneemt, en de link naar je website.</li>
<li><strong>Verifieer je bedrijf.</strong> Google laat je kiezen uit een of meer methoden: een code per telefoon of sms, per e-mail, een videogesprek, een video-opname of een briefkaart met code. Welke je krijgt, bepaalt Google.</li>
<li><strong>Maak je profiel compleet.</strong> Openingstijden, diensten, een korte beschrijving en minstens tien eigen foto\u2019s van je werk.</li>
</ol>
<h2>Hoe lang duurt de verificatie?</h2>
<p>Volgens <a href="https://support.google.com/business/answer/7107242?hl=nl" rel="noopener" target="_blank">Google Bedrijfsprofiel Help</a> duurt de controle na je verificatie meestal tot 5 werkdagen. Een briefkaart komt meestal binnen 14 dagen aan en de code is 30 dagen geldig. Pas in die tijd je naam, adres en categorie niet aan, want dan duurt het langer.</p>
<h2>Google Bedrijfsprofiel optimaliseren: wat helpt het meest?</h2>
<div class="tabel"><table><thead><tr><th>Onderdeel</th><th>Wat je doet</th><th>Waarom</th></tr></thead><tbody>
<tr><td>Categorie</td><td>Specifieke hoofdcategorie, plus extra categorieën</td><td>Bepaalt bij welke zoekopdrachten je verschijnt</td></tr>
<tr><td>Werkgebied</td><td>De plaatsen waar je echt werkt</td><td>Klanten in de buurt zien je eerder</td></tr>
<tr><td>Foto\u2019s</td><td>Eigen foto\u2019s van projecten, team en bus</td><td>Echte foto\u2019s wekken meer vertrouwen dan stockfoto\u2019s</td></tr>
<tr><td>Reviews</td><td>Vraag na elke klus om een review en reageer op elke review</td><td>Klanten vergelijken op sterren en reacties</td></tr>
<tr><td>Website</td><td>Een snelle site met je diensten en plaatsen</td><td>Google en klanten checken je site voordat ze bellen</td></tr>
<tr><td>Bereikbaarheid</td><td>Neem op als iemand via de belknop belt</td><td>Een gemiste oproep is vaak een gemiste klus</td></tr>
</tbody></table></div>
<h2>Hoe krijg je meer Google-reviews?</h2>
<p>Vraag het direct na een geslaagde klus, als de klant nog tevreden is. Stuur de reviewlink uit je profiel mee in je factuurmail of WhatsApp. Reageer op elke review, ook op een kritische: nieuwe klanten lezen je reactie mee. Reviews kopen of beloningen geven mag niet volgens de regels van Google.</p>
<h2>Waarom je profiel een goede website nodig heeft</h2>
<p>Je profiel brengt mensen naar je website of laat ze direct bellen. Is je site traag, verouderd of niet goed op mobiel, dan haken ze daar alsnog af. Met <a href="/website-laten-maken/">Website laten maken</a> regelen wij een complete site voor €49 per maand, met teksten, hosting en onderhoud, en met het <a href="/start-2027/">startaanbod 2027</a> betaal je de eerste drie maanden niets.</p>
<p>Mis je vaak telefoontjes omdat je op de bouw staat? Een <a href="/telefoonassistent/">AI-telefoonassistent</a> neemt op met je bedrijfsnaam en zet naam, nummer en vraag voor je klaar.</p>''',
 faq=[('Is een Google Bedrijfsprofiel gratis?', 'Ja. Een Google Bedrijfsprofiel aanmaken en beheren is gratis. Je betaalt alleen als je zelf kiest voor advertenties.'),
      ('Kan ik een Google Bedrijfsprofiel maken zonder adres?', 'Ja. Ontvang je geen klanten op je adres, dan verberg je het adres en geef je een werkgebied op. Dat is gebruikelijk voor installateurs, aannemers en schoonmaakbedrijven.'),
      ('Hoe lang duurt het voordat mijn profiel zichtbaar is?', 'Na de verificatie duurt de controle volgens Google meestal tot 5 werkdagen. Een briefkaart met code komt meestal binnen 14 dagen.'),
      ('Heb ik een website nodig voor een Google Bedrijfsprofiel?', 'Het kan zonder, maar met een goede website ziet een klant meer van je werk en belt hij eerder. Bij ons kost een complete website €49 per maand.'),
      ('Kan ik mijn Google Bedrijfsprofiel verwijderen?', 'Ja. In je profiel kies je bij de instellingen voor verwijderen. Ben je alleen tijdelijk dicht, markeer het bedrijf dan liever als tijdelijk gesloten.')],
 endkop='Gevonden worden en ook gekozen worden', endtekst='Vraag je website aan. Binnen 1 werkdag hoor je hoe we het aanpakken, en de eerste drie maanden betaal je niets.',
 endknoppen='<a class="btn" href="#aanvragen">Vraag je website aan</a><a class="btn ghost" href="/prijzen/">Bekijk alle prijzen</a>',
 meer=meer(MEER_NL, '')))

BLOGS.append(dict(
 lang='en', pad='/en/google-business-profile-setup/', alt='/google-bedrijfsprofiel/', auteur='Eva Dijkstra',
 title='Google Business Profile setup: step-by-step guide',
 desc='Google Business Profile setup in 7 steps: create, verify and optimize your profile, get more reviews and link a website that turns searches into calls.',
 crumb='Google Business Profile setup',
 h1='Google Business Profile setup: a step-by-step guide',
 answer='A Google Business Profile is free and puts your business on Google Maps and in local search results when people look for your trade nearby. You create it at business.google.com, verify that you own the business, then add your category, service area, hours, photos and website. The more complete your profile, the more often customers find you and call.',
 voordelen=[('check', 'Free', 'A Google Business Profile costs nothing.'), ('phone', 'Customers call directly', 'With the call button in Google Maps.'), ('euro', 'Add a website', 'From $49 a month, first 3 months free.')],
 topknoppen='<a class="btn" href="/en/website-for-small-business/">Get a website for your profile</a><a class="btn ghost" href="/en/start-2027/">Start 2027: 3 months free</a>',
 inhoud='''<h2>What is a Google Business Profile?</h2>
<p>A Google Business Profile (formerly Google My Business) is the panel with your business name, address, phone number, hours, photos and reviews that shows up in Google Search and Google Maps. It is free and you manage it yourself.</p>
<p>When someone searches \u201cplumber near me\u201d, Google first shows a map with three businesses. That is where you want to be.</p>
<h2>Google Business Profile setup in 7 steps</h2>
<ol class="stappen">
<li><strong>Go to business.google.com.</strong> Sign in with a Google account you use for work, not your personal one.</li>
<li><strong>Enter your business name.</strong> Exactly as it appears on your signage and registration. No extra keywords in the name: that breaks Google\u2019s rules.</li>
<li><strong>Pick your primary category.</strong> As specific as possible, such as \u201cPlumber\u201d rather than \u201cContractor\u201d. Then add a few secondary categories.</li>
<li><strong>Address or service area.</strong> Don\u2019t serve customers at your address, like most contractors? Hide the address and set a service area with cities or regions.</li>
<li><strong>Phone and website.</strong> Use the number you actually answer and a link to your website.</li>
<li><strong>Verify your business.</strong> Google offers one or more methods: a code by phone or text, email, a live video call, a video recording or a postcard. Google decides which ones you get.</li>
<li><strong>Complete your profile.</strong> Hours, services, a short description and at least ten real photos of your work.</li>
</ol>
<h2>How long does verification take?</h2>
<p>According to <a href="https://support.google.com/business/answer/7107242?hl=en" rel="noopener" target="_blank">Google Business Profile Help</a>, the review after verification usually takes up to 5 business days. Most postcards arrive within 14 days and the code expires after 30 days. Don\u2019t change your name, address or category in that time, or it takes longer.</p>
<h2>How to optimize your Google Business Profile</h2>
<div class="tabel"><table><thead><tr><th>Part</th><th>What to do</th><th>Why</th></tr></thead><tbody>
<tr><td>Category</td><td>Specific primary category plus secondary ones</td><td>Decides which searches you show up for</td></tr>
<tr><td>Service area</td><td>The places you really work</td><td>Nearby customers see you sooner</td></tr>
<tr><td>Photos</td><td>Your own photos of jobs, team and van</td><td>Real photos build more trust than stock images</td></tr>
<tr><td>Reviews</td><td>Ask after every job and reply to every review</td><td>Customers compare stars and replies</td></tr>
<tr><td>Website</td><td>A fast site with your services and areas</td><td>Google and customers check your site before calling</td></tr>
<tr><td>Answering calls</td><td>Pick up when people use the call button</td><td>A missed call is often a missed job</td></tr>
</tbody></table></div>
<h2>How do you get more Google reviews?</h2>
<p>Ask right after a job well done, while the customer is still happy. Send the review link from your profile with your invoice email or text. Reply to every review, critical ones too: new customers read your replies. Buying reviews or offering rewards for them is against Google\u2019s rules.</p>
<h2>Why your profile needs a good website</h2>
<p>Your profile sends people to your website or lets them call straight away. If your site is slow, outdated or hard to use on a phone, they still drop off. With our <a href="/en/website-for-small-business/">small business website</a> we handle a complete site for $49 a month, including copy, hosting and maintenance, and with <a href="/en/start-2027/">Start 2027</a> the first three months are free.</p>
<p>Missing calls because you are on a job? An <a href="/en/phone-assistant/">AI phone assistant</a> answers with your business name and passes on name, number and question.</p>''',
 faq=[('Is a Google Business Profile free?', 'Yes. Creating and managing a Google Business Profile is free. You only pay if you choose to run ads.'),
      ('Can I set up a Google Business Profile without an address?', 'Yes. If you don\u2019t serve customers at your address, hide it and set a service area instead. That is common for contractors, plumbers and cleaning companies.'),
      ('How long until my profile shows up?', 'According to Google, the review after verification usually takes up to 5 business days. A postcard with a code usually arrives within 14 days.'),
      ('Do I need a website for a Google Business Profile?', 'You can do without, but with a good website customers see more of your work and call sooner. Our complete website costs $49 a month.'),
      ('Is there a Google Business Profile setup service?', 'Many agencies offer it, but the setup itself is free and takes about an hour with the steps above. We build the website your profile links to.')],
 endkop='Get found and get chosen', endtekst='Get a website that turns profile visits into calls. The first three months are free with Start 2027.',
 endknoppen='<a class="btn" href="/en/start-2027/">Start 2027: 3 months free</a><a class="btn ghost" href="/en/pricing/">See all prices</a>',
 meer=meer(MEER_EN, '')))


if __name__ == '__main__':
    for p in BLOGS:
        pad = kp.pagina(p, p['lang'])
        f = os.path.join(kp.ROOT, pad.strip('/'), 'index.html')
        t = open(f, encoding='utf-8').read()
        t = t.replace('2026-12-20', DATUM[0]).replace('20 december 2026', DATUM[1]).replace('20 December 2026', DATUM[2])
        open(f, 'w', encoding='utf-8').write(t)
        print(pad, len(p['title']), len(p['desc']))
