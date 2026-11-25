import glob, re

def ring(uid):
    return (
        '<svg width="100%" height="100%" viewBox="0 0 120 120" fill="none" '
        'xmlns="http://www.w3.org/2000/svg">'
        f'<defs><path id="{uid}" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0"/></defs>'
        '<text fill="currentColor" font-family="Maison Neue Extended, Arial, sans-serif" '
        'font-size="8" letter-spacing="2.4">'
        f'<textPath href="#{uid}" startOffset="0">SAMIR PURI · WEB DESIGN · DEVELOPMENT · </textPath>'
        '</text></svg>'
    )

n = 0
for f in sorted(glob.glob('app/site/**/index.html', recursive=True)):
    h = open(f, encoding='utf-8').read()
    o = h
    for cls, uid in (('b-desk', 'sp-ring-desk'), ('b-mob', 'sp-ring-mob')):
        pat = re.compile(r'(<div class="header-logo_bg ' + cls + r' w-embed">)<svg.*?</svg>', re.S)
        h = pat.sub(lambda m: m.group(1) + ring(uid), h, count=1)
    if h != o:
        open(f, 'w', encoding='utf-8').write(h)
        n += 1
print('pages updated', n)
