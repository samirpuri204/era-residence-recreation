import glob

OLD = 'https://samirpuri.vercel.app'
NEW = 'https://samirpuri.com.np'
AUTHOR_META = '<meta name="author" content="Samir Puri"/>'

LEGAL_ANCHOR = ('<div data-text="p" class="l1 reg no-wrap">©<span class="year">2026</span> '
                'All rights reserved</div>')
LEGAL_CREDIT = (LEGAL_ANCHOR +
                '<a class="sp-legal l1 reg" href="' + NEW + '" target="_blank" rel="noopener" '
                'aria-label="Developed by Samir Puri — samirpuri.com.np">'
                'Developed by Samir Puri</a>')

stats = {'link': 0, 'legal': 0, 'meta': 0}
for f in sorted(glob.glob('app/site/**/index.html', recursive=True)):
    h = open(f, encoding='utf-8').read()
    o = h

    if OLD in h:
        h = h.replace(OLD, NEW)
        stats['link'] += 1

    if LEGAL_ANCHOR in h and 'sp-legal' not in h:
        h = h.replace(LEGAL_ANCHOR, LEGAL_CREDIT, 1)
        stats['legal'] += 1

    if AUTHOR_META not in h:
        h = h.replace('<meta charset="utf-8"/>',
                      '<meta charset="utf-8"/>' + AUTHOR_META, 1)
        stats['meta'] += 1

    if h != o:
        open(f, 'w', encoding='utf-8').write(h)

print(stats)
