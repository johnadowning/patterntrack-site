# Checks to run before every push (item 161, 2026-12-09):   py -3.13 tools/check_site.py
#   1. CNAME is there and says exactly patterntrackpro.com (without it GitHub Pages drops the domain; it was deleted
#      twice on Dec 9 from GitHub's website, which removes the file when the custom domain is cleared in Settings > Pages)
#   2. the Trade replay clip files are there and under 3 MB each
#   3. nothing that looks like a key, token or password is in a file that git would publish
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

for name in ('replay-demo.mp4', 'replay-demo.webm', 'replay-demo-poster.jpg'):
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

if problems:
    print('NOT ready to push:')
    for p in problems:
        print('  -', p)
    sys.exit(1)
print(f'OK: CNAME = patterntrackpro.com, replay clip files under 3 MB, no secrets in {len(files)} files')
