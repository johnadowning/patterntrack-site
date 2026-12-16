# Crop the app screenshots for the site: py -3.13 tools/crop_app_shots.py <folder of app shots> images
# The shots come from the app folder (test data only, at 150% so the words are big and sharp):
#   SITE_SAMPLE=1 EXPERIENCED=1 SCALES=1.5 NO_100=1 \
#   ONLY=paper-replay-partial-laptop-end,pattern-ai-laptop,settings-cloud-on-laptop,overview-cloud-on-laptop \
#   py -3.13 tools/qt_screenshots.py <folder>
# (item 176: SITE_SAMPLE=1 EXPERIENCED=1 SCALES=1.5 ONLY=overview-full,overview-cloud-on-laptop, without NO_100, for the
# Overview and dark mode pictures)
# Item 178: SITE_SAMPLE=1 also gives the live book from the app's tools/site_sample.py (84 trades, Nov 2 - Dec 10, 2026,
# an uneven climb), no open position, no 'trades have no 1-minute data' line and a fixed clock (Fri Dec 11, 8:05 AM ET).
# Item 177: SITE_SAMPLE=1 leaves Overview's 'Connect to Schwab to see open P/L.' off (no broker notes on the site). Never
# open a window: QT_QPA_PLATFORM='offscreen:configfile=<json with one 2560 x 1440 screen>' (a relative path: the colon
# of C: breaks the platform string) and QT_QPA_FONTDIR=C:/Windows/Fonts; the default offscreen screen is small, so
# the sidebar would show icons only.
# Each crop is (x, y, width, height) in the shot's own pixels; several crops are stacked. Nothing is scaled down
# except the dark mode pair and the top Overview picture, so the words stay as sharp as in the app.
# Item 176: the top Overview picture is made here again, from the 100% shot overview-full (add overview-full to ONLY and
# leave out NO_100=1); its open position is the made-up STUV (it was APUS, a real listed stock).
import sys
from PySide6.QtGui import QImage, QPainter, QGuiApplication
from PySide6.QtCore import Qt, QRect

app = QGuiApplication(sys.argv)
src, out = sys.argv[1], sys.argv[2]
P = 'scale1.5-'
crops = {
    # item 177: no scanner picture any more: the scanner is an HTML table in index.html (item 174), and the app's shot
    # shows the rules line with its numbers, which the site leaves out (John: a plain description, no rule numbers)
    # item 164: the replay still is no longer cropped from the app: it is the demo clip's DEMO trade, made by the app
    # folder's tools/replay_clip.py with STILLS=1 (replay-light.png, replay-dark.png)
    'ai': ('pattern-ai-laptop', [(300, 110, 1580, 812)], None),   # item 164: the ten questions, the answer and the box
    # item 164: the account card, then the Cloud sync card's heading, switch, Synced and Sync now (its long paragraph
    # and the Dropbox lines under it are left out)
    # item 195: from the taller site-cloud shot (the card now has the Weekly recap email line, and Sync now fell
    # below the laptop shot's bottom): the account card down to Sign out, then Cloud sync's heading, switch, Synced
    # and Sync now, and the card's bottom
    'cloud': ('site-cloud', [(300, 215, 940, 262), (300, 712, 940, 44), (300, 870, 940, 142),
                             (300, 1073, 940, 18)], None),
    # item 176: no 'habits' picture any more: the Tight stops table is HTML in index.html (item 174), and the app's
    # tools/tight_sample.py uses real tickers (BIAF, KZIA, SMX), so its shot must not come back to the site
    # the whole window, light and dark, for the dark mode section (side by side, so made smaller)
    'darkmode': ('overview-cloud-on-laptop', [None], 1280),
    # item 167: Backtest (Pro) on the app's made-up sample (BKTA to BKTK): the rules card, then the results with the
    # running P/L line (shot: BACKTEST_SAMPLE=1 SCALES=1.5 NO_100=1 ONLY=backtest-site)
    # item 195: the card now has the Risk light drop-down (item 192), so it starts higher
    'backtest': ('backtest-site', [(137, 448, 1091, 554), (137, 1024, 1091, 606)], None),
    # item 176: the top Overview picture: the 100% full-width shot down to the Today card, made 1600 wide
    # item 178: down to the end of the Running P/L chart (the new uneven demo book, Nov 2 - Dec 10, 2026)
    # item 183: down to the end of the Daily P/L chart (the second row of cards and the chart are new)
    'overview': ('overview-full', [(0, 0, 2560, 1030)], 1600, ''),
    # item 195: new pictures, from the SITE_SAMPLE shots named site-* in the app's tools/qt_screenshots.py (1920 wide at
    # 150%). Scanner (Beta): the title, buttons and clock, then the list with Setup now, Win rate and Run odds (the
    # status card between them is left out: it shows this computer's own prep and Schwab sign-in lines)
    'scanner-beta': ('site-beta', [(300, 0, 1600, 205), (300, 415, 1600, 640)], None),
    # the alert card at the bottom right of the window (exactly its border: the big market clock is behind it)
    'alert-card': ('site-alert', [(1323, 1412, 570, 362)], None),
    # Trade history: the Completed trades line, then the table up to Replay (the Setup column says 'no chart yet')
    'trade-history': ('site-history', [(300, 235, 1360, 72), (300, 410, 1360, 540)], None),
    # Performance > Charts > Improving / weakening: the heading, the chart picker and the weekday chart
    'improving-weakening': ('site-weeks', [(300, 300, 1600, 585)], None),
    # Backtest > My trades with the Risk light drop-down open (Green picked): the rules card, the results, the running
    # P/L and the first trades (shot with SITE_GRADES=1, so the trades have made-up grades and lights)
    'backtest-risk': ('site-backtest-risk', [(300, 380, 1562, 1052)], None),
}
# Item 169: the app now draws its own news icon in the News column; the site puts its news pin (index.html, .news-pin,
# the made-up headline on hover) over each A stock's icon. Blanked: the corner clock (this computer's own time, which
# would not match the ET sweep time). (x0, y0, x1, y1, the x whose colour fills each line) in the shot's own pixels.
blank = {}   # item 177: (the scanner crop, the only one with a blanked box, is gone)
for mode in ('light', 'dark'):
    for name, (shot, parts, width, *prefix) in crops.items():
        prefix = prefix[0] if prefix else P    # item 176: the Overview picture is from the 100% shot (no prefix)
        im = QImage(f'{src}/{prefix}{mode}-{shot}.png')
        if im.isNull():                    # item 164: only the pictures whose shots are in the folder are remade
            print('skipped (no shot):', f'{prefix}{mode}-{shot}.png')
            continue
        for x0, y0, x1, y1, fill_x in blank.get(name, ()):
            for y in range(y0, y1):
                ink = im.pixel(fill_x, y)
                for x in range(x0, x1):
                    im.setPixel(x, y, ink)
        pieces = [im if p is None else im.copy(QRect(*p)) for p in parts]
        w = max(p.width() for p in pieces); h = sum(p.height() for p in pieces)
        canvas = QImage(w, h, QImage.Format.Format_RGB32); canvas.fill(pieces[-1].pixel(5, pieces[-1].height() - 5))
        paint = QPainter(canvas); y = 0
        for p in pieces:
            paint.drawImage(0, y, p); y += p.height()
        paint.end()
        if width and canvas.width() > width:
            canvas = canvas.scaledToWidth(width, Qt.TransformationMode.SmoothTransformation)
        canvas.save(f'{out}/{name}-{mode}.png', 'PNG', 40)
        print(name, mode, canvas.width(), canvas.height())
