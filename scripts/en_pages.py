#!/usr/bin/env python3
"""Engelse versie aitoolmatch.nl (/en/). Draai vanuit repo-root: python3 scripts/en_pages.py"""
import json, os, re, html

D = "2026-12-09"; DL = "9 December 2026"
BASE = "https://aitoolmatch.nl"
PAIRS = {"/en/": "/", "/en/ai-tool-pricing/": "/wat-kost-een-ai-tool/", "/en/website-builder/": "/website-maken/", "/en/try-ai-free/": "/gratis-ai-tool-proberen/"}
ICON = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16'%3E%3Crect width='16' height='16' rx='2' fill='%23fff'/%3E%3Crect x='10' y='10' width='3' height='3' fill='%23000'/%3E%3C/svg%3E"

def author(path):
    h = 0
    for ch in path: h = (h * 31 + ord(ch)) % (2**32)
    return ["Maarten Schouten", "Eva Dijkstra", "Joris Veenstra"][h % 3]

def head(path, title, desc, ogtype, ld, extra=""):
    nl = PAIRS[path]
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{BASE}{path}">
<link rel="alternate" hreflang="nl" href="{BASE}{nl}">
<link rel="alternate" hreflang="en" href="{BASE}{path}">
<link rel="alternate" hreflang="x-default" href="{BASE}{nl}">
<meta property="og:title" content="{title.split(' | ')[0]}">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="{ogtype}">
<meta property="og:url" content="{BASE}{path}">
<meta property="og:image" content="{BASE}/og.jpg">
<meta property="og:locale" content="en_GB">
<meta property="og:locale:alternate" content="nl_NL">
<meta name="twitter:card" content="summary_large_image">
<script>window.dataLayer=window.dataLayer||[];function gtag(){{dataLayer.push(arguments);}}gtag('consent','default',{{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'}});gtag('set','ads_data_redaction',true);</script>
<meta name="theme-color" content="#050505">
<link rel="preload" href="/fonts/archivo-black.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
<link rel="icon" href="{ICON}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>{extra}
</head>
"""

def header(path, home=False):
    nl = PAIRS[path]
    ex = "#branches" if home else "/en/#branches"
    req = "#request" if home else "/en/#request"
    return f"""<body>
<a class="skip" href="#main">Skip to content</a>
<header class="top"><div class="in">
  <a class="mini" href="{'#top' if home else '/en/'}"><i></i>AI TOOL MATCH</a>
  <nav><a href="{ex}">Examples</a><a href="/en/ai-tool-pricing/">Pricing</a><a href="/en/website-builder/">Website</a><a href="/en/try-ai-free/">Try AI</a><a class="lang" href="{nl}" hreflang="nl" lang="nl" title="Nederlands">NL</a><a class="btn sm" href="{req}">Free demo</a></nav>
</div></header>
"""

FOOT = """<footer>
  <nav class="fnav" aria-label="Topics"><a href="/en/">AI tools for small businesses</a><a href="/en/ai-tool-pricing/">What does a custom AI tool cost</a><a href="/en/try-ai-free/">Try a free AI tool</a><a href="/en/website-builder/">Business website with AI</a><a href="/">Nederlands</a></nav>
  <nav><a href="/privacy.html">Privacy</a><a href="/en/ai-tool-pricing/">Pricing</a><a href="#cookies" data-consent-open>Cookie settings</a></nav>
  <p>© 2026 AI Tool Match, a trade name of Matchcheck · From the Netherlands · KvK 42213411</p>
</footer>
<section id="consent" class="consent" hidden aria-labelledby="consent-title" aria-describedby="consent-text">
  <p id="consent-text"><strong id="consent-title">Cookies</strong> May we measure visits with Google Analytics? Without your consent we place no analytics cookies. <a href="/privacy.html#cookies">Privacy and cookies</a></p>
  <div class="consent-btns"><button type="button" class="btn ghost sm" data-c="no">Essential only</button><button type="button" class="btn sm" data-c="yes">Accept</button></div>
</section>
"""

def faq_html(faq):
    return '<div class="faq">' + "".join(f"<details><summary>{q}</summary><p>{a}</p></details>" for q, a in faq) + "</div>"

def faq_ld(faq):
    return {"@type": "FAQPage", "mainEntity": [{"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": re.sub(r"<[^>]+>", "", a)}} for q, a in faq]}

def crumbs_ld(path, name):
    return {"@type": "BreadcrumbList", "itemListElement": [{"@type": "ListItem", "position": 1, "name": "AI Tool Match", "item": BASE + "/en/"}, {"@type": "ListItem", "position": 2, "name": name, "item": BASE + path}]}

def write(path, s):
    fn = path.strip("/") + "/index.html"
    os.makedirs(os.path.dirname(fn), exist_ok=True)
    open(fn, "w").write(s)
    print("schreef", fn, len(s))

# ---------------- HOME ----------------
HOME_FAQ = [
    ("What does a custom AI tool cost?", "Start is €895 one-off + €45 per month. Pro is €1,895 + €139 per month. Ultra starts at €4,950. Paying the service fee yearly? Then you pay for 10 months instead of 12. After the demo you get a fixed price that won't change."),
    ("Do I have to pay up front?", "No. The demo is free and without obligation. Happy with it? Then you pay 50% up front and 50% on delivery."),
    ("What do I need to provide?", "A few examples of your work (old quotes, emails or texts) and 30 minutes for a video call. We set up the AI account in your name together."),
    ("What if the AI makes a mistake?", "Our tools create drafts that a person checks. We test with your own examples before the tool goes live, and adjust it if something isn't right."),
    ("Can the tool work in English and Dutch?", "Yes. Your tool can write in English, Dutch or both, for example quotes in Dutch and replies to international customers in English."),
    ("What don't you build?", "No tools that assess job applicants or credit, or give medical, legal or financial advice. Those fall under strict rules and belong with a person."),
    ("Do you work outside the Netherlands?", "We work for businesses in the Netherlands and Belgium. Contact and support are in English or Dutch."),
]

def block(key, label, glow, h_a, c_a, h_b, c_b, sub, tiles_l, tiles_r, branche):
    t = lambda tl: "".join(f'<div class="tile"><div class="e">{e}</div><h3>{h}</h3><p>{p}</p></div>' for e, h, p in tl)
    return f"""
<article class="block" id="{key}" style="--glow:{glow}">
  <div class="label">{label}</div>
  <h2 class="big"><span style="color:var(--{c_a})">{h_a}</span><br><span style="color:var(--{c_b})">{h_b}</span></h2>
  <p class="sub">{sub}</p>
  <div class="stage">
    <div class="col">{t(tiles_l)}</div>
    <div class="phone"><div class="screen" data-demo="{branche}"></div></div>
    <div class="col">{t(tiles_r)}</div>
  </div>
  <div class="demo-btns"><a class="btn cta-reveal" href="#request" data-branche="{label}">I want this too!</a></div>
</article>"""

def home():
    p = "/en/"
    ld = {"@context": "https://schema.org", "@graph": [
        {"@type": "ProfessionalService", "name": "AI Tool Match", "url": BASE + "/en/", "areaServed": ["NL", "BE"], "address": {"@type": "PostalAddress", "addressCountry": "NL"}, "priceRange": "€895 - €4.950+", "image": BASE + "/og.jpg", "description": "Custom AI tools and AI chatbots for small and medium-sized businesses in the Netherlands and Belgium, starting with a free demo.", "availableLanguage": ["en", "nl"], "parentOrganization": {"@type": "Organization", "name": "Matchcheck"}},
        {"@type": "Service", "serviceType": "Custom AI tool development", "provider": {"@type": "ProfessionalService", "name": "AI Tool Match"}, "areaServed": ["NL", "BE"], "offers": [{"@type": "Offer", "name": "Start", "price": "895", "priceCurrency": "EUR"}, {"@type": "Offer", "name": "Pro", "price": "1895", "priceCurrency": "EUR"}, {"@type": "Offer", "name": "Ultra", "price": "4950", "priceCurrency": "EUR"}]},
        {"@type": "WebSite", "name": "AI Tool Match", "url": BASE + "/en/", "inLanguage": "en"},
        faq_ld(HOME_FAQ)]}
    s = head(p, "Custom AI tools for your business in the Netherlands | AI Tool Match",
             "Have a custom AI tool or AI chatbot built for your business: quotes, customer emails, property listings and admin. Fixed price from €895, free demo first.", "website", ld)
    s += header(p, home=True)
    s += """
<main id="main">
<div class="hero" id="top">
  <div class="logo" aria-hidden="true"></div>
  <h1 class="wordmark">AI Tool<b>Match</b><span class="sr"> · custom AI tools for your business</span></h1>
  <p class="tag">AI tools that do <strong>your</strong> work. Fixed price, English or Dutch, and a <strong>free demo</strong> first. You only pay once the demo works.</p>
  <nav class="dock" id="branches" aria-label="Examples by industry">
    <a href="#installers"><span class="ic" style="background:#1d3b2a">🔧</span>Installer</a>
    <a href="#webshops"><span class="ic" style="background:#2a2350">🛒</span>Webshop</a>
    <a href="#estate-agents"><span class="ic" style="background:#3a2a12">🏡</span>Estate agent</a>
    <a href="#accounting"><span class="ic" style="background:#12304a">🧾</span>Accounting</a>
    <a href="#salons"><span class="ic" style="background:#4a1730">✂️</span>Salon</a>
  </nav>
  <div class="cta"><a class="btn" href="#request">Request a free demo</a><a class="btn ghost" href="#pricing">See pricing</a></div>
  <div class="trustrow"><span>From €895</span><span>Demo within 48 hours</span><span>Live in 5 working days</span></div>
</div>
"""
    s += block("installers", "Installers", "rgba(91,224,122,.12)", "A quote in 2 minutes,", "violet", "not 2 hours.", "green",
               "Type or dictate what you saw at the customer's. The tool turns it into a neat quote with your prices.",
               [("🎙️", "From your notes", "Dictate it in the van. The quote is ready when you get home."), ("📋", "Your price list", "Calculates with your own materials, hourly rate and margins.")],
               [("💶", "Grants included", "Adds the right explanation of ISDE grants and VAT to the quote."), ("🔗", "In your software", "Straight into Moneybird, e-Boekhouden, Excel or your email.")], "installateur")
    s += block("webshops", "Webshops", "rgba(166,79,224,.14)", "Every customer question", "purple", "answered within a minute.", "orange",
               "The tool reads the question, looks up the order and prepares a reply. You click send.",
               [("✉️", "Draft replies", "In your tone of voice, for email, chat and WhatsApp."), ("📦", "Order status", "Connects to your shop and carrier. No more tabs.")],
               [("📚", "Knows your FAQ", "Returns, delivery times, sizes: always the same, correct answer."), ("✅", "You approve", "Nothing goes out without your click.")], "webshop")
    s += block("estate-agents", "Estate agents", "rgba(255,138,31,.12)", "Listing written.", "orange", "You back on the road.", "yellow",
               "Features and a few photo notes in, a ready-to-publish listing out.",
               [("🏷️", "Features to text", "Square metres, energy label, location: all neatly included."), ("✍️", "Your writing style", "Trained on your own best listings.")],
               [("📏", "Right length", "Long text, short teaser and social post in one go."), ("🌍", "Dutch and English", "For expats and international buyers.")], "makelaar")
    s += block("accounting", "Accounting firms", "rgba(74,168,255,.13)", "Receipts in,", "blue", "overview out.", "teal",
               "The tool reads receipts and client emails and gets everything ready to book.",
               [("📷", "Receipt recognition", "Supplier, date, amount and VAT from a photo or PDF."), ("🗂️", "Ledger suggestion", "Suggests the account. You check.")],
               [("📨", "Client email summarised", "What does the client want, what is still missing?"), ("☑️", "Missing documents", "An automatic checklist per client for the return.")], "administratie")
    s += block("salons", "Salons and hairdressers", "rgba(255,92,138,.12)", "Phone quiet,", "pink", "calendar full.", "purple",
               "An assistant on your website and WhatsApp that answers questions and points to your booking calendar.",
               [("💬", "24/7 answers", "Prices, opening hours and treatments, also in the evening."), ("📅", "To your calendar", "Sends people to your booking system, such as Salonized.")],
               [("🤖", "Honest about AI", "Customers can see they're talking to an assistant."), ("🙋", "A person on hand", "Tricky question? Then you take over.")], "salon")
    s += """

<section class="plain" id="how-it-works">
  <p class="kicker">How it works</p>
  <h2 class="mid">See it first,<br>then pay.</h2>
  <p class="lead">Different industry? Just describe your task.</p>
  <div class="steps">
    <div class="step"><b>01</b><h3>Request</h3><p>Fill in the form. Takes 5 minutes.</p></div>
    <div class="step"><b>02</b><h3>Free demo</h3><p>A working demo with your own example within 48 hours.</p></div>
    <div class="step"><b>03</b><h3>Agreement</h3><p>Short video call. Happy? Then you pay 50%.</p></div>
    <div class="step"><b>04</b><h3>Live</h3><p>In 5 to 10 working days. The rest on delivery.</p></div>
  </div>
</section>

<section class="plain" id="pricing">
  <p class="kicker">Pricing</p>
  <h2 class="mid">Fixed price.<br>No surprises.</h2>
  <div class="plans">
    <div class="plan">
      <h3>Start</h3><div class="price">€895 <small>one-off</small></div><div class="mo">+ €45 per month<br>or €450 per year</div>
      <p class="ex">One tool for one task</p>
      <ul><li>Quotes, texts or emails</li><li>Based on your own examples</li><li>2 rounds of revisions</li><li>Live in 5 working days</li></ul>
      <a class="btn ghost" href="#request" data-pakket="Start">Choose Start</a>
    </div>
    <div class="plan hot">
      <span class="pill">Recommended</span>
      <h3>Pro</h3><div class="price">€1,895 <small>one-off</small></div><div class="mo">+ €139 per month<br>or €1,390 per year</div>
      <p class="ex">Chatbot or integration</p>
      <ul><li>Chatbot on your site with your knowledge</li><li>Or an integration with 1 software package</li><li>2 rounds of revisions</li><li>Live in 10 working days</li></ul>
      <a class="btn" href="#request" data-pakket="Pro">Choose Pro</a>
    </div>
    <div class="plan">
      <h3>Ultra</h3><div class="price">€4,950 <small>from</small></div><div class="mo">+ from €279 per month<br>or from €2,790 per year</div>
      <p class="ex">Multiple steps and integrations</p>
      <ul><li>Assistant that handles several tasks</li><li>Multiple users</li><li>Overview and dashboard</li><li>Live in 3 to 6 weeks</li></ul>
      <a class="btn ghost" href="#request" data-pakket="Ultra">Choose Ultra</a>
    </div>
  </div>
  <p class="small">Excl. VAT. <a href="/en/ai-tool-pricing/">All costs</a></p>
</section>

<section class="plain">
  <p class="kicker">Peace of mind</p>
  <h2 class="mid">Your business,<br>your control.</h2>
  <div class="trust">
    <div class="tile"><div class="e">🔒</div><h3>Your data</h3><p>AI account in your name, storage in the EU, data processing agreement.</p></div>
    <div class="tile"><div class="e">🧑‍💼</div><h3>People decide</h3><p>The tool creates drafts. You or your team send them.</p></div>
    <div class="tile"><div class="e"><svg class="flag" viewBox="0 0 24 16" width="30" height="20" role="img" aria-label="Flag of the European Union"><defs><path id="eus" d="M0,-1 L.29,-.4 .95,-.31 .48,.15 .59,.81 0,.5 -.59,.81 -.48,.15 -.95,-.31 -.29,-.4Z" fill="#fc0"/></defs><rect width="24" height="16" rx="2" fill="#039"/><use href="#eus" x="12.00" y="2.00"/><use href="#eus" x="15.00" y="2.80"/><use href="#eus" x="17.20" y="5.00"/><use href="#eus" x="18.00" y="8.00"/><use href="#eus" x="17.20" y="11.00"/><use href="#eus" x="15.00" y="13.20"/><use href="#eus" x="12.00" y="14.00"/><use href="#eus" x="9.00" y="13.20"/><use href="#eus" x="6.80" y="11.00"/><use href="#eus" x="6.00" y="8.00"/><use href="#eus" x="6.80" y="5.00"/><use href="#eus" x="9.00" y="2.80"/></svg></div><h3>EU AI Act compliant</h3><p>Customers always see that they are dealing with AI.</p></div>
    <div class="tile"><div class="e"><svg class="flag" viewBox="0 0 24 16" width="30" height="20" role="img" aria-label="Flag of the Netherlands"><rect width="24" height="16" rx="2" fill="#21468b"/><path d="M0 2a2 2 0 0 1 2-2h20a2 2 0 0 1 2 2v3.34H0z" fill="#ae1c28"/><rect y="5.33" width="24" height="5.34" fill="#fff"/></svg></div><h3>Based in the Netherlands</h3><p>Contact in English or Dutch, Dutch invoice, Dutch law.</p></div>
  </div>
</section>

<section class="plain">
  <p class="kicker">Questions</p>
  <h2 class="mid">Good to know</h2>
  """ + faq_html(HOME_FAQ) + """
</section>

<section class="plain" id="request">
  <p class="kicker">Request</p>
  <h2 class="mid"><span style="color:var(--green)">Request your free</span><br>demo</h2>
  <p class="lead">A working demo within 48 hours.</p>
  <form class="formbox" id="form" novalidate>
    <div class="grid2">
      <div class="f"><label for="naam">Name *</label><input id="naam" name="naam" required autocomplete="name"></div>
      <div class="f"><label for="bedrijf">Company *</label><input id="bedrijf" name="bedrijf" required autocomplete="organization"></div>
      <div class="f"><label for="email">Email *</label><input id="email" name="email" type="email" required autocomplete="email"></div>
      <div class="f"><label for="tel">Phone</label><input id="tel" name="telefoon" type="tel" autocomplete="tel"></div>
      <div class="f"><label for="branche">Industry</label><select id="branche" name="branche"><option>Installers</option><option>Webshops</option><option>Estate agents</option><option>Accounting firms</option><option>Salons and hairdressers</option><option>Construction</option><option>Hospitality</option><option>Garage / car dealer</option><option>Cleaning</option><option>Transport / logistics</option><option>Other</option></select></div>
      <div class="f"><label for="pakket">Package</label><select id="pakket" name="pakket"><option>Not sure yet</option><option>Start</option><option>Pro</option><option>Ultra</option><option>Website Pro</option><option>Website done for you</option></select></div>
    </div>
    <div class="f"><label for="taak">Which task takes up most of your time? *</label><textarea id="taak" name="taak" required placeholder="E.g. typing out quotes from my notes"></textarea></div>
    <div class="f"><label for="software">Which software do you use?</label><input id="software" name="software" placeholder="E.g. Moneybird, Shopify"></div>
    <input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    <div class="f chk"><input id="ok" type="checkbox" required><label for="ok" style="margin:0">I agree to the <a href="/privacy.html">privacy statement</a></label></div>
    <button class="btn" type="submit">Request free demo</button>
    <p class="msg" id="msg" role="status"></p>
  </form>
</section>
</main>

"""
    s += FOOT + '<script src="/app.js?v=en1" defer></script>\n</body>\n</html>\n'
    write(p, s)

# ---------------- ARTICLE PAGES ----------------
def article(path, crumb, title, desc, h1, answer, body, faq, ldtype, extra_ld=None, scripts="", top_cta=""):
    a = author(path)
    graph = [{"@type": "Article", "headline": h1, "inLanguage": "en", "datePublished": D, "dateModified": D, "author": {"@type": "Person", "name": a}, "publisher": {"@type": "Organization", "name": "AI Tool Match"}, "mainEntityOfPage": BASE + path}] if ldtype == "article" else []
    if extra_ld: graph.append(extra_ld)
    graph += [faq_ld(faq), crumbs_ld(path, crumb)]
    s = head(path, title, desc, "article", {"@context": "https://schema.org", "@graph": graph})
    s += header(path)
    s += f"""<main id="main" class="page">
<article class="doc">
  <nav class="crumbs" aria-label="Breadcrumb"><a href="/en/">AI Tool Match</a> / <span>{crumb}</span></nav>
  <h1>{h1}</h1>
  <p class="byline">By {a} · updated <time datetime="{D}">{DL}</time></p>
  <p class="answer">{answer}</p>{top_cta}
{body}
  <h2>Frequently asked questions</h2>
  {faq_html(faq)}
  <div class="endcta">
    <h2>Want to see what it does?</h2>
    <p>A working demo with your own example within 48 hours. Free and without obligation.</p>
    <div class="pcta"><a class="btn" href="/en/#request">Request a free custom demo</a><a class="btn ghost" href="/en/ai-tool-pricing/">See pricing</a></div>
  </div>
  <nav class="meer" aria-label="More topics"><h2>Read more</h2><ul><li><a href="/en/">AI tools by industry</a></li><li><a href="/en/ai-tool-pricing/">Pricing</a></li><li><a href="/en/try-ai-free/">Free AI demo</a></li><li><a href="/en/website-builder/">Website with AI</a></li></ul></nav>
</article>
</main>
"""
    s += FOOT + '<script src="/app.js?v=en1" defer></script>\n' + scripts + "</body>\n</html>\n"
    write(path, s)

def pricing():
    faq = [("Is the demo really free?", "Yes. Within 48 hours you get a working demo with one of your own examples, without obligation."),
           ("When do I pay?", "50% when you agree after the demo and 50% on delivery. The monthly fee starts once the tool is live. Pay it a year in advance and you pay for 10 months instead of 12."),
           ("Are there hidden costs?", "No. Only the one-off amount, the monthly fee and the AI usage on your own account, which you can track yourself."),
           ("Can I cancel the monthly fee?", "Yes. After three months it can be cancelled monthly. You keep your own AI account and your texts."),
           ("Do prices include VAT?", "No, all prices are excluding VAT. Businesses in Belgium are invoiced with VAT reverse-charged.")]
    body = """  <h2>All prices at a glance</h2><div class="plans"><div class="plan"><h3>Start</h3><div class="price">€895 <small>one-off</small></div><div class="mo">+ €45 per month<br>or €450 per year</div><ul><li>One task: quotes, texts or emails</li><li>Live in 5 working days</li></ul><a class="btn ghost" href="/en/?pakket=Start#request" data-pakket="Start">Choose Start</a></div><div class="plan hot"><span class="pill">Recommended</span><h3>Pro</h3><div class="price">€1,895 <small>one-off</small></div><div class="mo">+ €139 per month<br>or €1,390 per year</div><ul><li>AI chatbot or integration</li><li>Live in 10 working days</li></ul><a class="btn" href="/en/?pakket=Pro#request" data-pakket="Pro">Choose Pro</a></div><div class="plan"><h3>Ultra</h3><div class="price">€4,950 <small>from</small></div><div class="mo">+ from €279 per month<br>or from €2,790 per year</div><ul><li>Multiple tasks and integrations</li><li>Live in 3 to 6 weeks</li></ul><a class="btn ghost" href="/en/?pakket=Ultra#request" data-pakket="Ultra">Choose Ultra</a></div></div><p>Excl. VAT. After the free demo you get a fixed price.</p>
  <h2>What do you pay the monthly fee for?</h2><p>An AI tool is not a file you receive once. It has to run, be updated when AI models change and be adjusted to your work now and then. The monthly fee covers hosting, maintenance, small changes and support.</p>
  <h2>What determines the price?</h2><ul><li><strong>Number of tasks.</strong> One task, such as writing quotes, is Start. Several steps in a row is Ultra.</li><li><strong>Integrations.</strong> If the tool has to read or write data in another package, it is at least Pro.</li><li><strong>Users.</strong> One user, or a whole team with permissions and an overview.</li><li><strong>Knowledge.</strong> A chatbot that knows dozens of pages takes more work than a tool with one price list.</li><li><strong>Languages.</strong> A tool that writes in both English and Dutch costs the same. We test it in both languages.</li></ul>
  <h2>Examples per package</h2><div class="tabel"><table><thead><tr><th>Package</th><th>Typical tool</th><th>For example</th></tr></thead><tbody><tr><td>Start</td><td>Quote generator from notes</td><td>An installer dictates the job, the tool writes the quote</td></tr><tr><td>Start</td><td>Listing writer</td><td>An estate agent gets a Dutch and an English listing in one go</td></tr><tr><td>Pro</td><td>Website chatbot with your knowledge</td><td>A salon answers price and booking questions 24/7</td></tr><tr><td>Pro</td><td>Integration with one package</td><td>A webshop links order status from Shopify to its reply drafts</td></tr><tr><td>Ultra</td><td>Assistant for several tasks</td><td>An accounting firm reads receipts, suggests ledgers and chases missing documents</td></tr></tbody></table></div>
  <h2>What does the AI usage itself cost?</h2><p>You pay for AI usage directly to the provider, through an account in your name. For a small business that is usually €1 to €30 per month, depending on how much you use the tool. That way you know exactly what you pay and your data stays yours.</p>
  <h2>How does that compare to an agency?</h2><p>Agencies often quote by the hour and start with a long discovery phase. We work with fixed packages and a free working demo first, so you see the result before you commit. Most small businesses start with one tool for one task and expand once it pays off.</p>
  <div class="pcta"><a class="btn" href="/en/#request">Request a free demo</a><a class="btn ghost" href="/en/try-ai-free/">Try the free AI tool</a></div>"""
    article("/en/ai-tool-pricing/", "Pricing", "What does a custom AI tool cost? Pricing 2026 | AI Tool Match",
            "What does it cost to have an AI tool or AI chatbot built for your business? Start €895, Pro €1,895, Ultra from €4,950, plus a fixed monthly fee. All costs explained.",
            "What does a custom AI tool cost?",
            "A custom AI tool from AI Tool Match costs €895 one-off plus €45 per month for one task, €1,895 plus €139 per month for a chatbot or integration, and from €4,950 plus €279 per month for Ultra. On top of that comes AI usage through an account in your name, usually €1 to €30 per month.",
            body, faq, "article", top_cta='<div class="pcta"><a class="btn" href="/en/try-ai-free/">Try the free demo</a><a class="btn ghost" href="/en/#request">Request a custom demo</a></div>')

def demo():
    faq = [("Is the AI tool really free?", "Yes. You don't need an account and there is no obligation. You can use the tool a few times per hour."),
           ("Can I make a quote with this free AI?", "Yes. Type your notes and the AI makes a draft quote with line items, terms and a closing. It only uses amounts that you mention."),
           ("Why are there no prices in my quote?", "The AI never makes up prices. If your notes contain no amounts, it writes [fill in price]. A custom tool calculates with your own price list."),
           ("Can I copy the text from the demo?", "No. The demo shows what AI can do for your business. Want to use the texts for real, with your prices and house style? Then we build a free custom demo within 48 hours."),
           ("Is my text stored?", "No. Your text only goes to the AI model to create the draft and is not stored afterwards."),
           ("Does the demo also work in Dutch?", "Yes. The <a href=\"/gratis-ai-tool-proberen/\">Dutch version</a> writes the same drafts in Dutch.")]
    form = """
  <form id="demo" class="demo" aria-label="Free AI tool">
<div class="modi" role="group" aria-label="Choose what the AI makes"><button type="button" data-modus="offerte" aria-pressed="true">📋 Quote</button><button type="button" data-modus="mail" aria-pressed="false">✉️ Customer email</button><button type="button" data-modus="tekst" aria-pressed="false">✍️ Product or property text</button></div>
<div class="vbs" role="group" aria-label="Pick an example from your industry"><span>Example:</span><button type="button" data-vb="installateur">Installer</button><button type="button" data-vb="aannemer">Builder</button><button type="button" data-vb="schoonmaak">Cleaning</button><button type="button" data-vb="webshop">Webshop</button><button type="button" data-vb="horeca">Restaurant</button><button type="button" data-vb="garage">Garage</button><button type="button" data-vb="makelaar">Estate agent</button><button type="button" data-vb="administratie">Accounting</button><button type="button" data-vb="transport">Transport</button><button type="button" data-vb="uitzend">Recruitment</button><button type="button" data-vb="juridisch">Notary/lawyer</button></div>
<textarea id="demo-in" name="invoer" maxlength="1500" placeholder="Type your notes: client, job, hours and any prices…" aria-label="Your notes"></textarea>
<input class="hp" type="text" name="website" tabindex="-1" autocomplete="off" aria-hidden="true">
<div class="acties"><button class="btn" type="submit">Create free draft</button><span class="teller" id="demo-tel">0 / 1500</span></div>
<p class="hint" id="demo-hint" role="alert" hidden></p>
<p class="note">You are talking to an AI. Don't use real names or customer data. We don't store your text.</p>
<div id="demo-uit" class="demo-uit" hidden aria-live="polite"><pre></pre><p class="ai">Made with AI · always check before use</p><div class="acties"><button class="link" type="button" id="demo-opnieuw">Try another example</button></div>
<div class="demo-cta"><p><strong>Want this with your own prices, tone and software?</strong> A free custom demo within 48 hours, without obligation.</p><a class="btn" href="/en/#request" id="demo-cta">Request a free custom demo</a></div></div>
</form>"""
    body = """<h2>How does the free AI tool work?</h2><ol class="stappen"><li><strong>Choose a task.</strong> A quote, a reply to a customer email, or a product or property text.</li><li><strong>Type your notes or pick an example.</strong> A few lines are enough, the way you'd jot them down in the van or between two customers.</li><li><strong>Read the draft.</strong> The AI writes a neat text within ten seconds. That shows you exactly what an AI tool can do for your business.</li></ol><p>The AI doesn't invent prices or facts. If something isn't in your notes, it writes [fill in price] or [fill in] in that spot, so you immediately see what's still missing.</p>
<h2>What can free AI do for your business?</h2><p>Three tasks come back every day at almost every small business. That's where AI saves the most time.</p><ul><li><strong>Make a quote with AI.</strong> From loose notes to a draft quote with line items, terms and a closing.</li><li><strong>Answer customer emails with AI.</strong> A friendly draft reply in plain language that doesn't promise anything it can't keep.</li><li><strong>Write a product or property text.</strong> A persuasive text plus a short teaser from a handful of features.</li></ul>
<h2>Examples by industry</h2><div class="tabel"><table><thead><tr><th>Industry</th><th>Try this</th></tr></thead><tbody><tr><td>Installers</td><td>Quote for a heat pump or boiler</td></tr><tr><td>Builders</td><td>Quote or variation order from notes</td></tr><tr><td>Cleaning</td><td>Quote per m² and frequency</td></tr><tr><td>Webshops</td><td>Reply to a delivery or return question</td></tr><tr><td>Restaurants</td><td>Reply to a group booking request</td></tr><tr><td>Garages</td><td>Used car listing from specs</td></tr><tr><td>Estate agents</td><td>Property listing with teaser</td></tr><tr><td>Accounting firms</td><td>Reply to a question about VAT documents</td></tr><tr><td>Transport</td><td>Transport quote from a request</td></tr></tbody></table></div>
<div class="pcta"><a class="btn" href="#demo">Try it now for free</a><a class="btn ghost" href="/en/#request">Request a custom demo</a></div>
<h2>Free AI tool or a custom tool?</h2><p>This demo shows what AI can do. A custom tool actually does the work for you, every day, the way you work.</p><div class="tabel"><table><thead><tr><th></th><th>Free demo</th><th>Custom tool</th></tr></thead><tbody><tr><td>Prices</td><td>Only what you type</td><td>Calculates with your price list and hourly rate</td></tr><tr><td>Writing style</td><td>General</td><td>Trained on your own texts</td></tr><tr><td>Layout</td><td>Plain text</td><td>Your house style, as PDF or in your software</td></tr><tr><td>Language</td><td>English or Dutch</td><td>English, Dutch or both, per customer</td></tr><tr><td>Integrations</td><td>None</td><td>Moneybird, e-Boekhouden, Outlook, Shopify and more</td></tr><tr><td>Cost</td><td>Free</td><td>From €895 one-off and €45 per month</td></tr></tbody></table></div><p>See all packages on <a href="/en/ai-tool-pricing/">what a custom AI tool costs</a>.</p>
<h2>Tips for a better result</h2><ul><li><strong>Mention the customer and the job.</strong> For example 'Jansen family, bathroom renovation, 2 days'.</li><li><strong>Add amounts.</strong> Then the AI includes them in the quote.</li><li><strong>Paste the whole customer email.</strong> The more context, the better the reply fits.</li><li><strong>Leave out names.</strong> An example with made-up details works just as well.</li></ul>
<h2>Is free AI safe for business data?</h2><p>Many free AI tools store your text or use it to train the model. This demo doesn't. Your text only goes to the AI model to create the draft and is not stored afterwards, not even by us. With a custom tool, AI usage runs through an account in your name and you get a data processing agreement.</p>"""
    article("/en/try-ai-free/", "Free AI demo", "Try a free AI tool for your business | AI Tool Match",
            "Try a free AI tool for your business: turn notes into a quote, answer a customer email or write a product or property text. No account, nothing stored.",
            "Try a free AI tool for your business",
            "With this free AI tool you see straight away what AI does for your business. Choose quote, customer email or text, type your notes or pick an example from your industry. Within ten seconds you have a draft. No account needed, and we store nothing.",
            body, faq, "article", top_cta=form, scripts='<script src="/demo.js?v=8" defer></script>\n',
            extra_ld={"@type": "WebApplication", "name": "Free AI tool by AI Tool Match", "url": BASE + "/en/try-ai-free/", "applicationCategory": "BusinessApplication", "operatingSystem": "Web", "inLanguage": "en", "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}})

def website():
    faq = [("What does Website Pro cost?", "€179 per year excl. VAT, paid in one go. Prefer monthly? That's €19 per month, cancellable monthly. Your site is live on your own domain, with a working contact form, submitted to Google and changes via chat."),
           ("Can my website be in English?", "Yes. We build your site in English, in Dutch, or in both with a language switch. Choose 'Done for you' and we write and check all texts in the languages you need."),
           ("Can I use my own logo and photos?", "Yes. With Pro we put your own logo, colours and photos on the site. If you already have a website, we use the real photos from it. No logo yet? Then we make a simple word logo."),
           ("What if I don't have time to finish it myself?", "Choose 'Done for you' for €695 one-off. We write and check all texts, add your photos and projects and put the site live within 5 working days."),
           ("Can I add an AI chatbot or integration later?", "Yes. An AI chatbot or quote tool can be added for €29 per month. Integrations with your own systems, such as your calendar or accounting, are built to order from the Pro package."),
           ("Can I try the website builder myself?", "Yes. The free <a href=\"/website-maken/\">website builder</a> creates an example site in two minutes. Its screens and the example texts are in Dutch; for an English site we write the texts for you.")]
    body = """  <h2>How it works</h2><ol class="stappen"><li><strong>Tell us about your business.</strong> Send the address of your current website, or a few lines about what you do, for whom and where.</li><li><strong>We build your site.</strong> A homepage with a strong headline, your services, examples of your work and a clear button at the top. In English, Dutch or both.</li><li><strong>You check it.</strong> You get a preview link. Changes are made via chat or email.</li><li><strong>Live on your domain.</strong> With a working contact form, submitted to Google and found on mobile and desktop.</li></ol>
  <div class="pcta"><a class="btn" href="#live">Get your website</a><a class="btn ghost" href="/website-maken/">Try the builder (Dutch)</a></div>
  <h2 id="website-pricing">Pricing</h2><div class="plans"><div class="plan hot"><span class="pill">Recommended</span><h3>Pro</h3><div class="price">€179 <small>per year</small></div><div class="mo">or €19 per month</div><ul><li>Live on your own domain</li><li>Your own logo, colours and photos</li><li>Working contact form</li><li>Submitted to Google</li><li>Changes via chat</li></ul><a class="btn" href="#live" data-pakket="Website Pro">Choose Pro</a></div><div class="plan"><h3>Done for you</h3><div class="price">€695 <small>one-off</small></div><div class="mo">+ Pro from €179 per year</div><ul><li>We write all texts</li><li>English, Dutch or both</li><li>Your photos and projects included</li><li>Live in 5 working days</li></ul><a class="btn ghost" href="#live" data-pakket="Website done for you">Request</a></div><div class="plan"><h3>AI add-ons</h3><div class="price">€29 <small>per month</small></div><div class="mo">per tool</div><ul><li>AI chatbot with your own texts</li><li>Quote or valuation tool</li><li>Answers in the visitor's language</li></ul><a class="btn ghost" href="/en/#request">Ask about add-ons</a></div></div><p>Excl. VAT. Pro monthly: €19 per month, cancellable monthly.</p>
  <h2>Who is it for?</h2><p>Small businesses in the Netherlands and Belgium that want a clean, fast website without a big agency budget: tradespeople, estate agents, salons, garages, cleaning companies and consultants. Especially useful if you serve international customers or expats and need an English site next to your Dutch one.</p>
  <h2>Make your site smarter with an AI tool</h2><p>Your new site can do more than look good. Add a tool that helps visitors straight away, also in the evening and at weekends.</p><ul><li><strong>AI chatbot.</strong> Answers visitors' questions with the texts on your own site, in English or Dutch.</li><li><strong>Quote or valuation tool.</strong> Visitors get an instant estimate, you get a warm lead in your inbox.</li><li><strong>Integrations.</strong> Your site talks to your calendar, accounting or CRM. See <a href="/en/ai-tool-pricing/">pricing for custom tools</a>.</li></ul>
  <h2 id="live">Get your website live</h2><p>Leave your details. We'll get back to you within one working day.</p>
  <form class="formbox" id="form" novalidate>
    <div class="grid2">
      <div class="f"><label for="naam">Name *</label><input id="naam" name="naam" required autocomplete="name"></div>
      <div class="f"><label for="bedrijf">Company *</label><input id="bedrijf" name="bedrijf" required autocomplete="organization"></div>
      <div class="f"><label for="email">Email *</label><input id="email" name="email" type="email" required autocomplete="email"></div>
      <div class="f"><label for="tel">Phone</label><input id="tel" name="telefoon" type="tel" autocomplete="tel"></div>
      <div class="f"><label for="pakket">Choice</label><select id="pakket" name="pakket"><option>Website Pro per year</option><option>Website Pro per month</option><option>Website done for you</option></select></div>
      <div class="f"><label for="software">Current website or desired domain</label><input id="software" name="software" placeholder="E.g. www.yourbusiness.nl"></div>
    </div>
    <input type="hidden" name="branche" value="Website (EN)">
    <div class="f"><label for="taak">What should your website do? *</label><textarea id="taak" name="taak" required placeholder="E.g. English and Dutch site for my cleaning company, with a quote form"></textarea></div>
    <input type="text" name="website" tabindex="-1" autocomplete="off" style="position:absolute;left:-9999px" aria-hidden="true">
    <div class="f chk"><input id="ok" type="checkbox" required><label for="ok" style="margin:0">I agree to the <a href="/privacy.html">privacy statement</a></label></div>
    <button class="btn" type="submit">Send</button>
    <p class="msg" id="msg" role="status"></p>
  </form>"""
    article("/en/website-builder/", "Website", "Business website built with AI, from €179 per year | AI Tool Match",
            "Get a professional business website in English, Dutch or both, built with AI. Live on your own domain with Pro from €179 per year, or done for you for €695.",
            "A business website built with AI",
            "We build a complete website for your business in English, Dutch or both, with texts for your industry and the real photos from your current site. Live on your own domain with Pro for €179 per year, or let us do everything for €695 one-off.",
            body, faq, "article", top_cta='<div class="pcta"><a class="btn" href="#live">Get your website</a><a class="btn ghost" href="#website-pricing">See pricing</a></div>',
            extra_ld={"@type": "Service", "serviceType": "Business website", "provider": {"@type": "Organization", "name": "AI Tool Match", "url": BASE + "/en/"}, "areaServed": ["NL", "BE"], "offers": [{"@type": "Offer", "name": "Pro per year", "price": "179", "priceCurrency": "EUR"}, {"@type": "Offer", "name": "Pro per month", "price": "19", "priceCurrency": "EUR"}, {"@type": "Offer", "name": "Done for you", "price": "695", "priceCurrency": "EUR"}]})

home(); pricing(); demo(); website()
