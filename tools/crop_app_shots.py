# The app pictures for the site: py -3.13 tools/crop_app_shots.py <folder of app shots> images
# Item 196: no crops any more. Every app picture is the WHOLE PatternTrack window (sidebar with every item, the Paper
# trading and Dark mode switches, Settings, Help, the ET clock and its market badge), copied as it is (PNG). Each
# file must stay under about 600 KB; one that is bigger is saved as a high-quality JPG instead (and the script says so,
# so index.html can be changed to match).
# The shots come from the app folder (TradeAnalyzer-qt), test data only, on a 2560 x 1600 screen at 125%:
#   QT_QPA_PLATFORM='offscreen:configfile=<json with one 2560 x 1600 screen>' QT_QPA_FONTDIR=C:/Windows/Fonts \
#   SITE_SAMPLE=1 SITE_GRADES=1 EXPERIENCED=1 SCALES=1.25 NO_100=1 \
#   ONLY=site-full-overview,site-full-profile,site-full-scanner,site-full-check,site-full-alert,site-full-ai,\
#   site-full-history,site-full-weeks,site-full-risk,site-full-cloud py -3.13 tools/qt_screenshots.py <folder>
# and the Backtest (Scanner stocks) picture without SITE_GRADES (its made-up grades would be Scanner flags there):
#   ... SITE_SAMPLE=1 BACKTEST_SAMPLE=1 EXPERIENCED=1 SCALES=1.25 NO_100=1 ONLY=site-full-backtest ...
# (the json path is relative: the colon of C: breaks the platform string; never open a visible window). See the app's
# tools/qt_screenshots.py (SITE_WRAP, 'full-...' shots) and tools/site_sample.py for the demo book.
import sys
from pathlib import Path
from PySide6.QtGui import QImage, QGuiApplication

app = QGuiApplication(sys.argv)
src, out = Path(sys.argv[1]), Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)       # (a save into a missing folder fails without a word)
P = 'scale1.25-'
LIMIT = 600_000
# site picture -> the app shot it is
pictures = {
    'overview': 'site-full-overview',            # the top picture, and both pictures in Easy on the eyes
    'trader-profile': 'site-full-profile',       # Performance > Trader profile
    'scanner': 'site-full-scanner',              # the regular Scanner with its full made-up list
    'check-trade': 'site-full-check',            # Check this trade: three results over the dimmed Scanner
    'pattern-ai-chat': 'site-full-ai',           # Pattern AI with two made-up questions and answers
    'alert-card': 'site-full-alert',             # the Scanner with a new hit's card at the bottom right
    'trade-history': 'site-full-history',
    'improving-weakening': 'site-full-weeks',    # Performance > Charts > Improving / weakening
    'backtest': 'site-full-backtest',            # Backtest > Scanner stocks (BACKTEST_SAMPLE=1, no SITE_GRADES)
    'backtest-risk': 'site-full-risk',           # Backtest > My trades with the Risk light drop-down open
    'cloud': 'site-full-cloud',                  # Settings > Account with Cloud sync on
}
for mode in ('light', 'dark'):
    for name, shot in pictures.items():
        im = QImage(str(src / f'{P}{mode}-{shot}.png'))
        if im.isNull():                          # only the pictures whose shots are in the folder are remade
            print('skipped (no shot):', f'{P}{mode}-{shot}.png')
            continue
        target = out / f'{name}-{mode}.png'
        im.save(str(target), 'PNG', 40)
        if target.stat().st_size > LIMIT:        # too big for the site: a high-quality JPG instead
            target.unlink()
            target = out / f'{name}-{mode}.jpg'
            im.save(str(target), 'JPG', 92)
            print('saved as JPG (change index.html):', target.name)
        print(name, mode, im.width(), im.height(), target.stat().st_size)
