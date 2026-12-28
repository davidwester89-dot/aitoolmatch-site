# Aankleding van alle pagina's behalve de homepage (28-12-2026, vraag van Dave: subpagina's waren te kaal naast de homepage).
# Kop met beeld, beeld op de kaarten van een overzicht, een groot beeld halverwege een artikel en onderaan een blok met de keuzehulp.
# Draait als laatste stap van build.py. Alles wat erbij komt staat tussen <!--a--> en <!--/a-->: de tekst van de pagina blijft gelijk
# en de L7-check (stripCta in l7.config.mjs) telt het niet als een nieuwe datum.
# NIEUWE PAGINA: zet haar in KOPBEELD. Zonder regel krijgt ze het beeld 'gidsen'. Beelden: img/kop/<naam>.webp (960) en <naam>-k.webp (480).
import struct

KOPBEELD = {
    '/keuzehulp/': 'keuze', '/over/': 'gidsen', '/partnerlinks/': 'rekenen', '/contact/': 'contact', '/disclaimer/': 'beleid', '/privacy/': 'privacy',
    '/ai-assistenten/': 'assistent', '/ai-tekst-schrijven/': 'schrijven', '/ai-mail-en-offertes/': 'mail', '/ai-notuleren/': 'notuleren',
    '/crm-klein-bedrijf/': 'crm', '/online-afspraken-plannen/': 'afspraak', '/ai-afbeeldingen-en-ontwerp/': 'ontwerp', '/social-media-inplannen/': 'social',
    '/automatiseren-zonder-code/': 'automatiseren', '/ai-chatbot-website/': 'chatbot', '/ai-data-analyse/': 'data', '/ai-vertalen/': 'vertalen',
    '/ai-website-maken/': 'website', '/websitebezoekers-herkennen/': 'leads', '/ai-presentatie-maken/': 'presentatie', '/boekingssysteem-salon/': 'afspraak',
    '/vergelijken/': 'vergelijken', '/vergelijken/chatgpt-vs-copilot/': 'assistent', '/vergelijken/chatgpt-vs-gemini/': 'chatbot',
    '/vergelijken/chatgpt-vs-claude/': 'contact', '/vergelijken/zapier-vs-make-vs-n8n/': 'automatiseren',
    '/gids/': 'gidsen', '/gids/ai-gebruiken-in-je-bedrijf/': 'blog', '/gids/ai-veilig-gebruiken/': 'veilig', '/gids/ai-act-ondernemers/': 'wet',
    '/gids/ai-beleid-opstellen/': 'beleid', '/gids/wat-kosten-ai-abonnementen/': 'kosten', '/gids/prompts-voor-ondernemers/': 'schrijven',
    '/gids/canva-voor-ondernemers/': 'ontwerp', '/gids/nordvpn-voor-ondernemers/': 'privacy', '/gids/leadinfo-prijs/': 'leads',
    '/gids/simplybook-prijzen/': 'afspraak', '/gids/make-voor-ondernemers/': 'automatiseren', '/gids/gemini-google-workspace-prijs/': 'rekenen',
    '/gids/cal-com-gratis-of-betaald/': 'jaar2027', '/gids/metricool-prijzen/': 'social', '/gids/trengo-prijzen/': 'mail',
    '/gids/hostinger-vs-wix/': 'website', '/gids/wat-is-een-crm-systeem/': 'crm',
}
# Artikelen zonder kaarten met tools: halverwege een tweede beeld bij het onderwerp.
MIDDENBEELD = {
    '/gids/ai-gebruiken-in-je-bedrijf/': 'automatiseren', '/gids/ai-veilig-gebruiken/': 'beleid', '/gids/ai-act-ondernemers/': 'veilig',
    '/gids/ai-beleid-opstellen/': 'assistent', '/gids/wat-kosten-ai-abonnementen/': 'rekenen', '/gids/prompts-voor-ondernemers/': 'chatbot',
    '/gids/wat-is-een-crm-systeem/': 'mail', '/gids/nordvpn-voor-ondernemers/': 'veilig', '/gids/canva-voor-ondernemers/': 'presentatie',
    '/ai-website-maken/': 'ontwerp', '/websitebezoekers-herkennen/': 'data', '/boekingssysteem-salon/': 'social', '/ai-presentatie-maken/': 'schrijven',
    '/vergelijken/chatgpt-vs-copilot/': 'mail', '/vergelijken/zapier-vs-make-vs-n8n/': 'data',
}
ZONDER_SLOT = {'/keuzehulp/', '/privacy/', '/disclaimer/'}
_A, _Z = '<!--a-->', '<!--/a-->'

def _maat(f):
    d = open('img/kop/' + f, 'rb').read(32)
    if d[12:16] == b'VP8X': return 1 + int.from_bytes(d[24:27], 'little'), 1 + int.from_bytes(d[27:30], 'little')
    if d[12:16] == b'VP8L':
        n = struct.unpack('<I', d[21:25])[0]; return (n & 0x3fff) + 1, ((n >> 14) & 0x3fff) + 1
    return struct.unpack('<HH', d[26:30])

def _beeld(naam, eerst=False, klein=False):
    f = f"{naam}{'-k' if klein else ''}.webp"; b, h = _maat(f)
    return f'<img src="/img/kop/{f}" width="{b}" height="{h}" alt="" {"fetchpriority=" + chr(34) + "high" + chr(34) if eerst else "loading=" + chr(34) + "lazy" + chr(34)} decoding="async">'

def _kleed(h, pad):
    h = re.sub(re.escape(_A) + r'.*?' + re.escape(_Z), '', h, flags=re.S)
    naam = KOPBEELD.get(pad, 'gidsen')
    # kop: het beeld komt achter de tekst in dezelfde kolom te staan (style.css zet het ernaast)
    h, n = re.subn(r'(<section class="page-hero">\s*<div class="wrap">.*?)(\s*</div>\s*</section>)', lambda m: f'{m[1]}{_A}<div class="hero-b">{_beeld(naam, eerst=True)}</div>{_Z}{m[2]}', h, count=1, flags=re.S)
    if not n: raise SystemExit(f'aankleding: geen kop gevonden op {pad}')
    # kaarten: het beeld van de pagina waar de kaart naartoe gaat
    h = re.sub(r'(<article class="res">)(\s*<h3><a href="([^"#?]+)")', lambda m: f'{m[1]}{_A}<span class="kaartb">{_beeld(KOPBEELD[m[3]], klein=True)}</span>{_Z}{m[2]}' if m[3] in KOPBEELD else m[0], h)
    # halverwege: vóór het middelste kopje van de tekst
    if pad in MIDDENBEELD:
        k = [m.start() for m in re.finditer(r'<h2(?! id="(?:faq|bronnen|verder))', h)]
        if len(k) >= 3: h = f'{h[:k[len(k) // 2]]}{_A}<div class="middenb">{_beeld(MIDDENBEELD[pad])}</div>{_Z}{h[k[len(k) // 2]:]}'
    # onderaan: een bestaand blok met de partnerknop krijgt een beeld, anders komt er een blok met de keuzehulp bij
    if 'data-pos="slot"' in h:
        i = h.rindex('<div class="results">', 0, h.index('data-pos="slot"'))
        h = f'{h[:i]}{_A}<div class="slotpartner"><div class="slotb-b">{_beeld(naam)}</div>{_Z}{h[i:]}'
        j = h.index('</div>', h.index('data-pos="slot"')) + 6
        h = f'{h[:j]}{_A}</div>{_Z}{h[j:]}'
    elif pad not in ZONDER_SLOT:
        blok = f'{_A}<div class="slotb"><div class="slotb-b">{_beeld("keuze")}</div><p class="slotb-kop">Welke tool past bij jou?</p><p>Vijf korte vragen over je doel, budget, team, privacy en techniek. Je ziet meteen welke tools passen.</p><a class="btn" href="/keuzehulp/" data-cta="keuzehulp" data-pos="slotblok">Doe de keuzehulp</a></div>{_Z}'
        i = h.rfind('<p class="note">'); e = h.index('</main>')
        if i < 0 or i > e: i = h.rindex('</div>', 0, e)
        h = h[:i] + blok + h[i:]
    return h

for _u in re.findall(r'<loc>' + re.escape(D) + r'([^<]+)</loc>', open('sitemap.xml').read()):
    if _u == '/': continue
    _f = _u.strip('/') + '/index.html'; _h = open(_f, encoding='utf-8').read(); _n = _kleed(_h, _u)
    open(_f, 'w', encoding='utf-8').write(_n)
