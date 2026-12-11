# Whole-page screenshots of the site with headless Edge, at 375 / 768 / 1440 / 2560 px, light and dark.
#   py -3.13 tools/site_shots.py screenshots/<job>-after   [PAGES=index,privacy]  [WIDTHS=375,1440]
#   [QUERIES=result=connected,result=denied]  (item 179: one set of shots per query, named <page>-<value>-<width>-<theme>)
# Edge draws a tall window; the empty space under the footer is trimmed off with Qt (no extra installs).
import os, subprocess, sys, tempfile, pathlib
from PySide6.QtGui import QImage, QGuiApplication
from PySide6.QtCore import QRect

EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
site = pathlib.Path(__file__).resolve().parent.parent
out = pathlib.Path(sys.argv[1]).resolve(); out.mkdir(parents=True, exist_ok=True)
pages = os.environ.get('PAGES', 'index').split(',')
widths = [int(w) for w in os.environ.get('WIDTHS', '375,768,1440,2560').split(',')]
app = QGuiApplication(sys.argv)
profile = tempfile.mkdtemp(prefix='edge-shots-')


MIN_WINDOW = 520          # headless Edge will not make a window narrower than about 500 px


def trim(path, width):
    """Cut the shot to the page's width (phone widths are drawn in a frame) and drop the empty space under it."""
    im = QImage(str(path)).copy(QRect(0, 0, width, height - 30))   # never the frame's own edge
    bg = im.pixel(2, im.height() - 2)
    y = im.height() - 1
    while y > 0:
        row = [im.pixel(x, y) for x in range(0, im.width(), 7)]
        if any(p != bg for p in row):
            break
        y -= 1
    im.copy(QRect(0, 0, im.width(), min(im.height(), y + 24))).save(str(path))


def wait_for(path, seconds=90):
    """Item 161: Edge can return before it has written the picture (when another Edge is running); wait until the
    file is there and has stopped growing."""
    import time
    last, end = -1, time.time() + seconds
    while time.time() < end:
        size = path.stat().st_size if path.exists() else -1
        if size > 0 and size == last:
            return
        last = size
        time.sleep(1)


height = int(os.environ.get('HEIGHT', 14000))
queries = [q for q in os.environ.get('QUERIES', '').split(',') if q] or ['']
for page, query in [(p, q) for p in pages for q in queries]:
    for theme in ('light', 'dark'):
        for w in widths:
            tag = f"-{query.split('=')[-1]}" if query else ''
            target = out / f'{page}{tag}-{w}-{theme}.png'
            target.unlink(missing_ok=True)
            url = (site / f'{page}.html').as_uri() + f'?theme={theme}&shot=1' + (f'&{query}' if query else '')
            if w < MIN_WINDOW:       # a phone: the page in a frame exactly w wide, so it lays out as on the phone
                frame = pathlib.Path(profile) / f'frame-{w}.html'
                frame.write_text(f'<!DOCTYPE html><html><body style="margin:0;background:#fff">'
                                 f'<iframe src="{url}" style="border:0;display:block;width:{w}px;height:{height}px">'
                                 f'</iframe></body></html>', encoding='utf-8')
                url = frame.as_uri()
            subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={profile}',
                            '--force-device-scale-factor=1', f'--window-size={max(w, MIN_WINDOW)},{height}',
                            '--allow-file-access-from-files', '--virtual-time-budget=4000', f'--screenshot={target}', url],
                           check=True, capture_output=True, timeout=120)
            wait_for(target)
            trim(target, w)
            print(target.name, QImage(str(target)).height())
