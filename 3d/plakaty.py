# plakaty.py <snímky> <kam>: první snímek filmu a rozdělané okno pro omezený pohyb
import sys
from PIL import Image

odkud, kam = sys.argv[1:3]
for cislo, jmeno in ((0, 'film'), (124, 'film-pul')):
    Image.open(f'{odkud}/{cislo:04d}.png').convert('RGB').save(f'{kam}/{jmeno}.webp', quality=80, method=6)
