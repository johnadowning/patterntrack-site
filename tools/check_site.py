# Checks to run before every push (item 161, 2026-12-09):   py -3.13 tools/check_site.py
#   1. CNAME is there and says exactly patterntrackpro.com (without it GitHub Pages drops the domain; it was deleted
#      twice on Dec 9 from GitHub's website, which removes the file when the custom domain is cleared in Settings > Pages)
#   2. the Trade replay clip files are there and under 3 MB each
#   3. nothing that looks like a key, token or password is in a file that git would publish
#   4. (item 174) every page's link preview, read the way a link-preview checker reads it: og:title, og:description,
#      og:type, og:url (that page's own https address), og:image (a full https address of a picture that is in the
#      site and exactly 1200 x 630, under 300 KB), og:image:width/height, the twitter: card tags, a favicon and the
#      180 x 180 apple-touch icon
#   5. (item 191) every page has exactly one canonical tag, its own https address (the home page: with the ending slash)
# Prints what it finds and exits 1 when something is wrong. It never prints a secret, only the file and line.
import pathlib, re, subprocess, sys

site = pathlib.Path(__file__).resolve().parent.parent
problems = []

cname = site / 'CNAME'
if not cname.exists():
    problems.append('CNAME is missing: create it with exactly "patterntrackpro.com" in it')
elif cname.read_text(encoding='utf-8').strip() != 'patterntrackpro.com':
    problems.append('CNAME does not say exactly patterntrackpro.com')
tracked = subprocess.run(['git', 'ls-files', 'CNAME'], cwd=site, capture_output=True, text=True).stdout.strip()
if cname.exists() and tracked != 'CNAME':
    problems.append('CNAME is not committed (git add CNAME)')

for name in ('replay-demo.mp4', 'replay-demo.webm', 'replay-demo-poster.jpg',
             'replay-demo-light.mp4', 'replay-demo-light.webm', 'replay-demo-light-poster.jpg'):
    f = site / 'images' / name
    if not f.exists():
        problems.append(f'images/{name} is missing')
    elif f.stat().st_size > 3_000_000:
        problems.append(f'images/{name} is {f.stat().st_size / 1e6:.1f} MB (over 3 MB)')

LOOKS_SECRET = (
    ('a Resend key', re.compile(r'\bre_[A-Za-z0-9]{8,}_[A-Za-z0-9]{8,}')),
    ('a Supabase secret or service key', re.compile(r'\bsb_secret_[A-Za-z0-9_\-]{10,}')),
    ('a signed token (JWT)', re.compile(r'\beyJ[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}\.[A-Za-z0-9_\-]{10,}')),
    ('a private key', re.compile(r'-----BEGIN [A-Z ]*PRIVATE KEY-----')),
    ('a GitHub token', re.compile(r'\bgh[pousr]_[A-Za-z0-9]{30,}')),
    ('an Anthropic or OpenAI key', re.compile(r'\bsk-(?:ant-)?[A-Za-z0-9_\-]{20,}')),
    ('a password or secret value', re.compile(r'(?i)\b(?:password|passwd|secret|api_key|apikey|service_role)\b\s*[:=]\s*["\'][^"\'\s]{8,}["\']')),
    ('a Schwab account number', re.compile(r'\b\d{8}\b(?=.*(?:account|acct))', re.I)),
)
files = subprocess.run(['git', 'ls-files', '--cached', '--others', '--exclude-standard'], cwd=site,
                       capture_output=True, text=True).stdout.split()
for rel in files:
    path = site / rel
    if path.suffix.lower() in ('.png', '.jpg', '.jpeg', '.mp4', '.webm', '.ico', '.gif') or not path.is_file():
        continue
    try:
        lines = path.read_text(encoding='utf-8').splitlines()
    except UnicodeDecodeError:
        continue
    for n, line in enumerate(lines, 1):
        for what, pattern in LOOKS_SECRET:
            if pattern.search(line):
                problems.append(f'{rel} line {n}: looks like {what}')

# ---- 4. link previews (item 174) ----
from html.parser import HTMLParser
import struct

SITE_URL = 'https://patterntrackpro.com/'


class Head(HTMLParser):
    """Collects the <meta> and <link> tags in <head>, as Facebook, iMessage, Slack and X read them."""
    def __init__(self):
        super().__init__()
        self.meta, self.links, self.in_head = {}, [], False

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if tag == 'head':
            self.in_head = True
        elif tag == 'body':
            self.in_head = False
        elif self.in_head and tag == 'meta':
            key = a.get('property') or a.get('name')
            if key:
                self.meta.setdefault(key, (a.get('content') or '').strip())
        elif self.in_head and tag == 'link':
            self.links.append(a)

    def handle_endtag(self, tag):
        if tag == 'head':
            self.in_head = False


def png_size(path):
    with open(path, 'rb') as f:
        head = f.read(24)
    if head[:8] != b'\x89PNG\r\n\x1a\n':
        return None
    return struct.unpack('>II', head[16:24])


def local_file(url):
    """The file in this folder a https://patterntrackpro.com/... address points to, or None for another site."""
    if not url.startswith(SITE_URL):
        return None
    return site / url[len(SITE_URL):].split('?')[0].split('#')[0]


NEEDED = ('og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:image:width', 'og:image:height',
          'twitter:card', 'twitter:title', 'twitter:description', 'twitter:image')
pages = sorted(site.glob('*.html'))
for page in pages:
    head = Head()
    head.feed(page.read_text(encoding='utf-8'))
    m, name = head.meta, page.name
    for key in NEEDED:
        if not m.get(key):
            problems.append(f'{name}: no {key} tag')
    want_url = SITE_URL if name == 'index.html' else SITE_URL + name
    if m.get('og:url') and m['og:url'] != want_url:
        problems.append(f'{name}: og:url is {m["og:url"]}, should be {want_url}')
    canonical = [l.get('href') for l in head.links if 'canonical' in (l.get('rel') or '').split()]
    if canonical != [want_url]:
        problems.append(f'{name}: the canonical tag is {canonical}, should be exactly one: {want_url}')
    if m.get('og:type') and m['og:type'] != 'website':
        problems.append(f'{name}: og:type should be website')
    if m.get('twitter:card') and m['twitter:card'] != 'summary_large_image':
        problems.append(f'{name}: twitter:card should be summary_large_image')
    for key in ('og:image', 'twitter:image'):
        url = m.get(key)
        if not url:
            continue
        if not url.startswith('https://'):
            problems.append(f'{name}: {key} must be a full https:// address (it is {url})')
            continue
        f = local_file(url)
        if f is None or not f.is_file():
            problems.append(f'{name}: {key} {url} is not a file in this site')
            continue
        size = png_size(f)
        if size != (1200, 630):
            problems.append(f'{name}: {key} {f.name} is {size and "%d x %d" % size or "not a PNG"}, should be 1200 x 630')
        if f.stat().st_size > 300_000:
            problems.append(f'{name}: {key} {f.name} is {f.stat().st_size // 1024} KB (over 300 KB)')
    if m.get('og:image:width') not in (None, '', '1200') or m.get('og:image:height') not in (None, '', '630'):
        problems.append(f'{name}: og:image:width/height should be 1200 / 630')
    icons = [l for l in head.links if 'icon' in (l.get('rel') or '').split()]
    touch = [l for l in head.links if (l.get('rel') or '') == 'apple-touch-icon']
    if not icons:
        problems.append(f'{name}: no favicon link')
    if not touch:
        problems.append(f'{name}: no apple-touch-icon link')
    for l in icons + touch:
        f = site / (l.get('href') or '').lstrip('/')
        if not f.is_file():
            problems.append(f'{name}: icon {l.get("href")} is missing')
        elif l in touch and png_size(f) != (180, 180):
            problems.append(f'{name}: apple-touch-icon should be 180 x 180')

if problems:
    print('NOT ready to push:')
    for p in problems:
        print('  -', p)
    sys.exit(1)
print(f'OK: CNAME = patterntrackpro.com, replay clip files under 3 MB, no secrets in {len(files)} files, '
      f'link-preview tags and icons right on {len(pages)} pages (og:image 1200 x 630)')
