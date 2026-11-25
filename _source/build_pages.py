import re, os, json, glob

amap = json.load(open('_source/asset-map.json'))
OUT = 'app/site'

pages = [('_source/pages/home.html', 'index.html'),
         ('_source/pages/apartments.html', 'apartments/index.html'),
         ('_source/pages/contact.html', 'contact/index.html')]
for p in sorted(glob.glob('_source/pages/apart-*.html')):
    uid = re.search(r'apart-(\w+)\.html', p).group(1)
    pages.append((p, f'apartments/{uid}/index.html'))

FONT_FACES = """<style type="text/css">@font-face{font-family:ambroise-francois-std;src:url(/fonts/ambroise-francois-std.woff2) format("woff2");font-weight:400;font-style:normal;font-stretch:normal;font-display:auto;}@font-face{font-family:sloop-script-three;src:url(/fonts/sloop-script-three.woff2) format("woff2");font-weight:400;font-style:normal;font-stretch:normal;font-display:auto;}.tk-ambroise-francois-std{font-family:"ambroise-francois-std",serif;}.tk-sloop-script-three{font-family:"sloop-script-three",sans-serif;}</style>"""

TAIL = """<script src="/vendor/jquery.min.js"></script>
<script src="/vendor/webflow.js"></script>
<script src="/vendor/barba.umd.js"></script>
<script src="/vendor/gsap.min.js"></script>
<script src="/vendor/ScrollTrigger.min.js"></script>
<script src="/vendor/SplitText.min.js"></script>
<script src="/vendor/CustomEase.min.js"></script>
<link rel="stylesheet" href="/vendor/lenis.css">
<script src="/vendor/lenis.min.js"></script>
<script src="/vendor/lottie.min.js"></script>
<script src="/js/era-motion.js" type="module"></script>
</body></html>"""

for src, dest in pages:
    h = open(src, encoding='utf-8', errors='replace').read()

    # strip analytics / tracking
    h = re.sub(r'<script[^>]*connect\.facebook\.net[^>]*>.*?</script>', '', h, flags=re.S)
    h = re.sub(r'<script[^>]*googletagmanager[^>]*>.*?</script>', '', h, flags=re.S)
    h = re.sub(r'<script[^>]*googletagmanager[^>]*/>', '', h)
    h = re.sub(r'<noscript><iframe src="https://www\.googletagmanager[^>]*>.*?</noscript>', '', h, flags=re.S)
    h = re.sub(r'<noscript><img height="1"[^>]*/?></noscript>', '', h)
    h = re.sub(r'<!-- Google Tag Manager.*?<!-- End Google Tag Manager -->', '', h, flags=re.S)
    h = re.sub(r'<script[^>]*fbq\([^>]*></script>', '', h)

    # typekit -> local font faces
    h = re.sub(r'<script[^>]*use\.typekit\.net[^>]*></script>', '', h)
    h = re.sub(r'<script type="text/javascript">try\{Typekit\.load\(\);\}catch\(e\)\{\}</script>', '', h)
    h = h.replace('<link href="https://cdn.prod.website-files.com" rel="preconnect" crossorigin="anonymous"/>', '')
    h = h.replace('<link href="https://cdn.prod.website-files.com" rel="preconnect" crossorigin="anonymous">', '')
    # insert font faces before the webflow css link
    h = h.replace('<link href="https://cdn.prod.website-files.com/6a068da7ad91b057365bf967/css/',
                  FONT_FACES + '<link href="https://cdn.prod.website-files.com/6a068da7ad91b057365bf967/css/', 1)

    # local webflow css
    h = re.sub(r'<link href="https://cdn\.prod\.website-files\.com/6a068da7ad91b057365bf967/css/era-residence\.webflow\.shared\.c9555a234\.min\.css"[^>]*/>',
               '<link href="/css/era.css" rel="stylesheet" type="text/css"/>', h)
    h = re.sub(r'<link href="https://cdn\.prod\.website-files\.com/6a068da7ad91b057365bf967/css/era-residence\.webflow\.shared\.c9555a234\.min\.css"[^>]*>',
               '<link href="/css/era.css" rel="stylesheet" type="text/css">', h)

    # replace runtime tail
    idx = h.find('<script src="https://d3e54v103j8qbb')
    if idx == -1:
        raise SystemExit('tail marker missing in ' + src)
    h = h[:idx] + TAIL

    # localise media
    for url, local in amap.items():
        if url in h:
            h = h.replace(url, local)
    # srcset variants keep query strings
    for url, local in amap.items():
        if url.split('?')[0] in h:
            h = h.replace(url.split('?')[0], local)

    out = os.path.join(OUT, dest)
    os.makedirs(os.path.dirname(out), exist_ok=True)
    open(out, 'w', encoding='utf-8').write(h)
    print(dest, len(h))

# rewrite css urls
css_src = 'app/public/media/' + amap['https://cdn.prod.website-files.com/6a068da7ad91b057365bf967/css/era-residence.webflow.shared.c9555a234.min.css'].split('/media/')[1]
css = open(css_src, encoding='utf-8').read()
os.makedirs('app/public/css', exist_ok=True)
for url, local in amap.items():
    if url in css:
        css = css.replace(url, local)
open('app/public/css/era.css','w',encoding='utf-8').write(css)
print('css written', len(css))
