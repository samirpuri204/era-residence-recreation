import glob, re

LINK = 'https://samirpuri.com.np'

MADE = ('<a class="sp-made" href="' + LINK + '" target="_blank" rel="noopener" '
        'aria-label="Made by Samir Puri">'
        '<span class="l1 reg">Made by</span>'
        '<span class="sp-made_roll"><span class="l1">Samir Puri</span>'
        '<span class="l1" aria-hidden="true">Samir Puri</span></span></a>')

DEV = ('<a class="sp-made sp-made--dev" href="' + LINK + '" target="_blank" rel="noopener" '
       'aria-label="Developed by Samir Puri">'
       '<span class="l1 reg">Developed by</span>'
       '<span class="sp-made_roll"><span class="l1">Samir Puri</span>'
       '<span class="l1" aria-hidden="true">Samir Puri</span></span></a>')

START = '<div hover-nav-item-trigger="" class="credits">'
TAIL = '</div></div></div></div><div class="u-48"></div>'

LEGAL = ('<a class="sp-legal l1 reg" href="' + LINK + '" target="_blank" rel="noopener" '
         'aria-label="Developed by Samir Puri — samirpuri.com.np">'
         'Developed by Samir Puri</a>')

stats = {'credits': 0, 'legal': 0}
for f in sorted(glob.glob('app/site/**/index.html', recursive=True)):
    h = open(f, encoding='utf-8').read()
    o = h

    i = h.find(START)
    j = h.find(TAIL, i)
    if i != -1 and j != -1:
        h = h[:i] + START + MADE + DEV + h[j:]
        stats['credits'] += 1

    if LEGAL in h:
        h = h.replace(LEGAL, '')
        stats['legal'] += 1

    if h != o:
        open(f, 'w', encoding='utf-8').write(h)

print(stats)
