import re, glob, os, json, hashlib, urllib.parse, urllib.request, concurrent.futures, sys

files = sorted(glob.glob('_source/pages/*.html'))
urls = set()
for f in files:
    h = open(f, encoding='utf-8', errors='replace').read()
    for m in re.finditer(r'(?:src|href|poster|data-src|data-poster)="([^"]+)"', h):
        u = m.group(1)
        if u.startswith('http'):
            urls.add(u)
    for m in re.finditer(r'(?:srcset|data-srcset)="([^"]+)"', h):
        for part in m.group(1).split(','):
            u = part.strip().split(' ')[0]
            if u.startswith('http'):
                urls.add(u)
    for m in re.finditer(r'url\((https?://[^)\s]+)\)', h):
        urls.add(m.group(1))

SKIP_HOSTS = ('maps.app.goo.gl','www.facebook.com','wa.me','www.googletagmanager.com','www.linkedin.com','www.instagram.com','thefirstthelast.agency')
SKIP_EXT = ('.js',)
targets = []
for u in sorted(urls):
    host = u.split('/')[2]
    if host in SKIP_HOSTS: continue
    path = urllib.parse.urlparse(u).path
    ext = os.path.splitext(path)[1].lower()
    if ext in SKIP_EXT: continue
    if ext not in ('.webp','.png','.jpg','.jpeg','.svg','.avif','.gif','.mp4','.webm','.woff2','.woff','.css','.json',''):
        continue
    targets.append(u)

print('assets to fetch:', len(targets))

out_root = 'app/public/media'
os.makedirs(out_root, exist_ok=True)
mapping = {}
if os.path.exists('_source/asset-map.json'):
    mapping = json.load(open('_source/asset-map.json'))

def local_for(u):
    p = urllib.parse.urlparse(u)
    base = os.path.basename(p.path) or 'index'
    base = urllib.parse.unquote(base)
    base = re.sub(r'[^A-Za-z0-9._-]', '-', base)
    h = hashlib.sha1(u.encode()).hexdigest()[:10]
    return f'/media/{h}/{base}'

def fetch(u):
    rel = mapping.get(u) or local_for(u)
    dest = os.path.join('app/public', rel.lstrip('/'))
    if os.path.exists(dest) and os.path.getsize(dest) > 0:
        return (u, rel, 'cached')
    os.makedirs(os.path.dirname(dest), exist_ok=True)
    req = urllib.request.Request(u, headers={'User-Agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36', 'Referer': 'https://www.era-residence.com/'})
    tmp = dest + '.part'
    try:
        with urllib.request.urlopen(req, timeout=90) as r, open(tmp, 'wb') as f:
            while True:
                chunk = r.read(1 << 16)
                if not chunk: break
                f.write(chunk)
        os.replace(tmp, dest)
        return (u, rel, 'ok')
    except Exception as e:
        if os.path.exists(tmp): os.remove(tmp)
        return (u, rel, f'ERR {type(e).__name__} {e}')

results = []
with concurrent.futures.ThreadPoolExecutor(max_workers=12) as ex:
    for r in ex.map(fetch, targets):
        results.append(r)

for u, rel, st in results:
    if st in ('ok', 'cached'):
        mapping[u] = rel
json.dump(mapping, open('_source/asset-map.json','w'), indent=1)

errs = [r for r in results if r[2].startswith('ERR')]
print('done. ok:', len([r for r in results if r[2] in ('ok','cached')]), 'errors:', len(errs))
for e in errs[:20]: print(' ', e[2], e[0][:120])
