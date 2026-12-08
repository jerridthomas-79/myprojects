# Writes fake Terrarium elevation tiles (rolling hills around Springfield, IL) into <dir>/dem/{z}/{x}/{y}.png,
# so the terrain test can run with no network. Usage: python3 make-dem-tiles.py <dir>
import math, os, sys
import numpy as np
from PIL import Image
OUT = sys.argv[1] if len(sys.argv) > 1 else '.'
LAT, LON = 39.8, -89.6
def elev(lat, lon): return 200 + 120*np.sin((lon-LON)*2*math.pi/0.012)*np.cos((lat-LAT)*2*math.pi/0.01)
for z in range(8, 16):
    W = 256*2**z
    tx = lambda lon: int((lon+180)/360*W)//256
    ty = lambda lat: int((1-math.log(math.tan(math.pi/4+lat*math.pi/360))/math.pi)/2*W)//256
    for x in range(tx(LON-.05), tx(LON+.05)+1):
        for y in range(ty(LAT+.05), ty(LAT-.05)+1):
            px = (x*256+np.arange(256)+.5)/W*360-180
            py = (y*256+np.arange(256)+.5)/W
            lat = np.degrees(np.arctan(np.sinh(math.pi*(1-2*py))))
            L, O = np.meshgrid(lat, px, indexing='ij')
            v = elev(L, O)+32768
            img = np.zeros((256, 256, 3), np.uint8)
            img[..., 0] = v//256; img[..., 1] = np.floor(v) % 256; img[..., 2] = (v % 1)*256
            os.makedirs(f'{OUT}/dem/{z}/{x}', exist_ok=True)
            Image.fromarray(img).save(f'{OUT}/dem/{z}/{x}/{y}.png')
