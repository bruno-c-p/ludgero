"""Cuts one 8192 m square out of the published map, the size the old game can load.
Usage: python3 window.py north|south OUT_FOLDER. The south window starts 2048 m further south, like the one south.py writes."""
import gzip, json, os, sys
import numpy as np
from PIL import Image

SIDE, OUT = sys.argv[1:3]
DATA = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/data/')
NORTH = os.path.join(DATA, '../blood/north/')
PHOTOS = {'ground.jpg': (NORTH + 'ground.webp',), 'mask.webp': (NORTH + 'mask.webp', DATA + 'mask.webp')}
w = json.load(open(DATA + 'world.json'))
N, NZ, C = w['N'], w.pop('NZ'), w['C']
S = (N - 1) * C
SHIFT = (NZ - N) * C if SIDE == 'south' else 0
Z0 = w['Z0'] = w['Z0'] + SHIFT


def unpack(f):
    return np.frombuffer(gzip.decompress(open(DATA + f, 'rb').read()), np.uint8)


def pack(f, a):
    open(f'{OUT}/{f}', 'wb').write(gzip.compress(a.tobytes(), 1, mtime=0))


b = unpack('height.bin').reshape(2, NZ, N).astype(np.int32)
e = b[0] | b[1] << 8
H = (((e >> 1) ^ -(e & 1)).cumsum(0).cumsum(1) & 65535)[SHIFT // C:SHIFT // C + N]
e = np.diff(np.diff(H, axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32)
e = np.where(e < 0, -2 * e - 1, 2 * e)
pack('height.bin', np.stack([e & 255, e >> 8]).astype(np.uint8))
pack('surf.bin', unpack('surf.bin').reshape(-1, S)[SHIFT:SHIFT + S])
for f in ('ground.jpg', 'mask.webp'):
    im = Image.fromarray(np.vstack([np.asarray(Image.open(p).convert('RGB')) for p in PHOTOS[f]]))
    m = S // im.width
    # PNG under the old name keeps every pixel, and the browser goes by the content
    im.crop((0, SHIFT // m, im.width, (SHIFT + S) // m)).save(f'{OUT}/{f}', 'png')


def inside(points, margin):
    return min(points) > Z0 + margin and max(points) < Z0 + S - margin


w['roads'] = [r for r in w['roads'] if inside(r[6][1::2], 8)]
w['bld'] = [q for q in w['bld'] if inside([q[3][1]], 40)]
w['lakes'] = [l for l in w['lakes'] if inside(l[1::2], 8)]
w['parks'] = [l for l in w['parks'] if inside(l[2][1::2], 8)]
w['mesh'] = {k: [[q[0], q[1] - SHIFT // 256, *q[2:]] for q in l if 0 <= q[1] - SHIFT // 256 < S // 256] for k, l in w['mesh'].items()}
json.dump(w, open(OUT + '/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
