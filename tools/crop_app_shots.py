# Crop the app screenshots for the site: py -3.13 tools/crop_app_shots.py <folder of app shots> images
import sys
from PySide6.QtGui import QImage, QPainter, QGuiApplication
from PySide6.QtCore import Qt, QRect
app = QGuiApplication(sys.argv)
src, out = sys.argv[1], sys.argv[2]
crops = {
 'overview': ('overview-full', [(0, 0, 2560, 790)]),
 'scanner': ('scanner-full', [(370, 122, 2170, 40), (370, 272, 2170, 140), (370, 915, 2170, 370)]),
 'replay': ('paper-replay-pc-middle', [None]),
 'check': ('scanner-window-pass-laptop', [None]),
 'profile': ('performance-profile-full', [(380, 225, 2150, 1055)]),
 'habits': ('performance-tight-full', [(380, 505, 2150, 320)]),
 'ai': ('pattern-ai-full', [(370, 90, 2150, 450)]),
 'cloud': ('settings-cloud-on-laptop', [(300, 150, 945, 450)]),
}
for mode in ('light', 'dark'):
    for name, (shot, parts) in crops.items():
        im = QImage(f'{src}/{mode}-{shot}.png')
        pieces = [im if p is None else im.copy(QRect(*p)) for p in parts]
        w = max(p.width() for p in pieces); h = sum(p.height() for p in pieces)
        canvas = QImage(w, h, QImage.Format.Format_RGB32); canvas.fill(pieces[0].pixel(5, 5))
        paint = QPainter(canvas); y = 0
        for p in pieces:
            paint.drawImage(0, y, p); y += p.height()
        paint.end()
        if canvas.width() > 1600:
            canvas = canvas.scaledToWidth(1600, Qt.TransformationMode.SmoothTransformation)
        canvas.save(f'{out}/{name}-{mode}.png', 'PNG', 60)
        print(name, mode, canvas.width(), canvas.height())
