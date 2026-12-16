# The app pictures for the site: py -3.13 tools/crop_app_shots.py <folder of app shots> images
# Item 196: no crops any more. Every app picture is the WHOLE PatternTrack window (sidebar with every item, the Paper
# trading and Dark mode switches, Settings, Help, the ET clock and its market badge), copied as it is (PNG). Each
# file must stay under about 600 KB; one that is bigger is saved as a high-quality JPG instead (and the script says so,
# so index.html can be changed to match).
# The shots come from the app folder (TradeAnalyzer-qt), test data only, on a 2560 x 1600 screen at 125%:
#   QT_QPA_PLATFORM='offscreen:configfile=<json with one 2560 x 1600 screen>' QT_QPA_FONTDIR=C:/Windows/Fonts \
#   SITE_SAMPLE=1 SITE_GRADES=1 EXPERIENCED=1 SCALES=1.25 NO_100=1 \
#   ONLY=site-full-overview,site-full-paper,site-full-profile,site-full-check,site-full-alert,site-full-ai,\
#   site-full-history,site-full-weeks py -3.13 tools/qt_screenshots.py <folder>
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
# site picture -> (the app shot it is, the one mode the site shows). Item 201: each picture is shown in one mode only,
# about 60% light and 40% dark down the page (a small "Dark mode" tag over each dark one); the Light and dark section
# and the Cloud sync picture are gone. The replay still (replay-dark.png) comes from tools/replay_clip.py, not here.
pictures = {
    'overview': ('site-full-overview', 'light'),             # the top picture
    'scanner': ('site-full-alert', 'light'),                 # item 197: the Scanner with a new hit's card bottom right
    'check-trade': ('site-full-check', 'light'),             # Check this trade: three results over the dimmed Scanner
    'trade-history': ('site-full-history', 'dark'),
    'trader-profile': ('site-full-profile', 'light'),        # Performance > Trader profile (hover dots in script.js)
    'improving-weakening': ('site-full-weeks', 'dark'),      # Performance > Charts > Improving / weakening
    'pattern-ai-chat': ('site-full-ai', 'light'),            # Pattern AI, two questions answered from the live book
    'backtest': ('site-full-backtest', 'dark'),              # Backtest > Scanner stocks (BACKTEST_SAMPLE=1, no SITE_GRADES)
    'paper-overview': ('site-full-paper', 'light'),          # item 197: the Overview in Paper trading, its own paper book
}
for name, (shot, only) in pictures.items():
    for mode in (only,):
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
