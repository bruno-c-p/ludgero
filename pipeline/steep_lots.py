import os
import numpy as np
from PIL import Image
from scipy.ndimage import find_objects, gaussian_filter, label, map_coordinates
from pads import CELL, GAME, Ground

Image.MAX_IMAGE_PIXELS = None
YARD = f'{GAME}/blood/quintal.webp'
LOT_X, LOT_Z, LOT_SIDE = -2600., -1700., 4600.
STEEP, STEEP_RURAL, WHOLE_LOT = .15, .08, 2500.
TOWN, TOWN_RADIUS = (40., -20.), 1100.


def main():
    g = Ground()
    im = np.asarray(Image.open(YARD).convert('RGB')).copy()
    n = im.shape[1]
    lots = im[:n, :, 1]
    metres = LOT_SIDE / n
    dz, dx = np.gradient(gaussian_filter(g.h, 1), CELL)
    c = (np.arange(n) + .5) * metres
    v, u = np.meshgrid((c + LOT_Z - g.z0) / CELL, (c + LOT_X - g.x0) / CELL, indexing='ij')
    slope = map_coordinates(np.hypot(dx, dz).astype(np.float32), [v.astype(np.float32), u.astype(np.float32)], order=1)
    x, z = np.meshgrid(c + LOT_X, c + LOT_Z)
    limit = np.where(np.hypot(x - TOWN[0], z - TOWN[1]) < TOWN_RADIUS, STEEP, STEEP_RURAL)
    names, count = label(lots > 0)
    drop = np.zeros(lots.shape, bool)
    whole = 0
    for k, box in enumerate(find_objects(names), 1):
        here = names[box] == k
        s = slope[box]
        if here.sum() * metres ** 2 < WHOLE_LOT:
            if np.percentile((s / limit[box])[here], 60) > 1:
                drop[box] |= here
                whole += 1
        else:
            drop[box] |= here & (s > limit[box])
    before = int((lots > 127).sum() * metres ** 2)
    lots[drop] = 0
    print('paved lots', count, 'given back to grass', whole, '; paved area', before, '->', int((lots > 127).sum() * metres ** 2), 'm2')
    Image.fromarray(im).save(YARD, lossless=True, quality=100, method=6)


if __name__ == '__main__':
    main()
