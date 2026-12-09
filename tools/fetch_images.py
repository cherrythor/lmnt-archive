"""Copy every record picture listed in data/record-images.json into the repo.

Runs on GitHub (see .github/workflows/fetch-images.yml), because the workspace that
edits this site cannot reach outside websites. For each record whose picture is still
an outside address, it downloads the file to assets/img/records/<code>.<ext>, keeps the
original address as "origin", and points "src" at the local copy. Pictures that fail
to download keep their outside address and are listed in the run log.
"""
import io, json, os, urllib.request
try:
    from PIL import Image
except ImportError:
    Image = None
MAX = 2400  # longest side kept; larger award originals (4000px+) are scaled down

PATH = 'data/record-images.json'
OUT = 'assets/img/records'
os.makedirs(OUT, exist_ok=True)
data = json.load(open(PATH, encoding='utf-8'))
failed = []
for code, item in data['images'].items():
    src = item.get('src', '')
    if not src.startswith('http'):
        continue
    req = urllib.request.Request(src, headers={'User-Agent': 'Mozilla/5.0 (Macintosh) LMNT-Archive'})
    try:
        with urllib.request.urlopen(req, timeout=30) as res:
            body = res.read()
            kind = res.headers.get('Content-Type', '')
    except Exception as e:
        failed.append((code, src, str(e)))
        continue
    if len(body) < 2000 or 'image' not in kind:
        failed.append((code, src, 'not an image (%s, %d bytes)' % (kind, len(body))))
        continue
    ext = '.png' if 'png' in kind else '.webp' if 'webp' in kind else '.gif' if 'gif' in kind else '.jpg'
    if Image is not None and ext != '.gif':
        try:
            im = Image.open(io.BytesIO(body))
            if max(im.size) > MAX or ext == '.webp':
                im.thumbnail((MAX, MAX))
                buf = io.BytesIO()
                im.convert('RGB').save(buf, 'JPEG', quality=88, optimize=True)
                body, ext = buf.getvalue(), '.jpg'
        except Exception as e:
            print('kept as is', code, e)
    name = '%s/%s%s' % (OUT, code, ext)
    with open(name, 'wb') as f:
        f.write(body)
    item['origin'] = src
    item['src'] = name
    print('saved', code, len(body))
with open(PATH, 'w', encoding='utf-8') as f:
    json.dump(data, f, ensure_ascii=False, indent=1)
for row in failed:
    print('FAILED', *row)
print('done: %d failed' % len(failed))
