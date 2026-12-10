# Item 174 (2026-12-10): the link-preview picture and the small icons.   py -3.13 tools/make_preview.py
#   images/og-image.png          1200 x 630, drawn by headless Edge from tools/og_image.html (the name and tagline only)
#   favicon.ico                  16, 32 and 48 px, from images/logo.png
#   images/favicon-32.png        32 x 32
#   images/apple-touch-icon.png  180 x 180 (iPhone home screen)
import pathlib, subprocess, sys, tempfile, time
from PySide6.QtCore import QRect, Qt
from PySide6.QtGui import QGuiApplication, QImage

EDGE = r'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
site = pathlib.Path(__file__).resolve().parent.parent
app = QGuiApplication(sys.argv)

out = site / 'images' / 'og-image.png'
shot = pathlib.Path(tempfile.mkdtemp(prefix='og-')) / 'og.png'
subprocess.run([EDGE, '--headless=new', '--disable-gpu', '--hide-scrollbars', f'--user-data-dir={shot.parent / "profile"}',
                '--force-device-scale-factor=1', '--window-size=1200,630', '--allow-file-access-from-files',
                '--virtual-time-budget=2000', f'--screenshot={shot}', (site / 'tools' / 'og_image.html').as_uri()],
               check=True, capture_output=True, timeout=120)
for _ in range(60):                      # Edge can return before the file is written
    if shot.exists() and shot.stat().st_size > 0:
        break
    time.sleep(1)
im = QImage(str(shot))
if im.width() < 1200 or im.height() < 630:
    sys.exit(f'Edge drew {im.width()} x {im.height()}, smaller than 1200 x 630')
im.copy(QRect(0, 0, 1200, 630)).convertToFormat(QImage.Format_RGB888).save(str(out), 'PNG')
print(out.name, out.stat().st_size // 1024, 'KB')

logo = QImage(str(site / 'images' / 'logo.png'))
def scaled(n):
    return logo.scaled(n, n, Qt.KeepAspectRatio, Qt.SmoothTransformation)
scaled(32).save(str(site / 'images' / 'favicon-32.png'), 'PNG')
scaled(32).save(str(site / 'favicon.ico'), 'ICO')
# iPhone rounds the corners itself, so the apple-touch icon is the logo on a full square of its own background
icon = scaled(180).convertToFormat(QImage.Format_ARGB32)
square = QImage(180, 180, QImage.Format_RGB32); square.fill(logo.pixelColor(logo.width() // 2, 6))
from PySide6.QtGui import QPainter
p = QPainter(square); p.drawImage(0, 0, icon); p.end()
square.save(str(site / 'images' / 'apple-touch-icon.png'), 'PNG')
print('favicon.ico, images/favicon-32.png, images/apple-touch-icon.png')
