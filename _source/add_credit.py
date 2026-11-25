import glob, re

LINK = 'https://samirpuri.vercel.app'

CREDIT = (
    '<a class="sp-made" href="' + LINK + '" target="_blank" rel="noopener" '
    'aria-label="Made by Samir Puri">'
    '<span class="l1 reg">Made by</span>'
    '<span class="sp-made_roll"><span class="l1">Samir Puri</span>'
    '<span class="l1" aria-hidden="true">Samir Puri</span></span></a>'
)

WM = (
    '<div class="sp-wm">'
    '<a class="sp-wm_link" href="' + LINK + '" target="_blank" rel="noopener" '
    'aria-label="Developed by Samir Puri — samirpuri.vercel.app">'
    '<span class="sp-wm_dot" aria-hidden="true"></span>'
    '<span class="sp-wm_roll"><span>Developed by Samir Puri</span>'
    '<span aria-hidden="true">Developed by Samir Puri</span></span></a></div>'
)

CSS = '<link href="/css/credit.css" rel="stylesheet" type="text/css"/>'

changes = {'css': 0, 'credit': 0, 'wm': 0}
for f in sorted(glob.glob('app/site/**/index.html', recursive=True)):
    h = open(f, encoding='utf-8').read()
    orig = h

    if '/css/credit.css' not in h:
        h = h.replace('<link href="/css/a11y.css" rel="stylesheet" type="text/css"/>',
                      '<link href="/css/a11y.css" rel="stylesheet" type="text/css"/>' + CSS)
        if '/css/credit.css' in h:
            changes['css'] += 1

    anchor = '<div hover-nav-item-trigger="" class="credits">'
    if anchor in h and 'class="sp-made"' not in h:
        h = h.replace(anchor, anchor + CREDIT, 1)
        changes['credit'] += 1

    if 'class="sp-wm"' not in h:
        h = h.replace('</body></html>', WM + '</body></html>', 1)
        changes['wm'] += 1

    if h != orig:
        open(f, 'w', encoding='utf-8').write(h)

print(changes)
