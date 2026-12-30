import math
import os
import shutil
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

PIPELINE = Path(__file__).resolve().parents[2] / 'pipeline'
with tempfile.TemporaryDirectory() as folder:
    copy = Path(folder)
    (copy / 'raw/dem').mkdir(parents=True)
    for name in ('dem.py', 'elevation_tiles.py', 'world_bounds.py', 'raw/relevo.npz', 'raw/water.json.gz'):
        shutil.copy(PIPELINE / name, copy / name)
    sys.path.insert(0, folder)
    os.chdir(copy / 'raw')
    import elevation_tiles
    from world_bounds import CURRENT, lonlat
    bounds = elevation_tiles.sampled_bounds(CURRENT)
    tiles = elevation_tiles.tiles_for(bounds)
    ramp = np.arange(256)[:, None] * np.ones(256)
    for x, y in tiles:
        level = np.round((ramp + (y - tiles.y0) * 256) * 64 + (np.arange(256) + (x - tiles.x0) * 256) * 16).astype(int) + (32768 << 8)
        Image.fromarray(np.stack([level >> 16, level >> 8 & 255, level & 255], -1).astype(np.uint8)).save(elevation_tiles.tile_path(x, y))
    lost = elevation_tiles.tile_path(tiles.x1, tiles.y1)
    kept = lost.read_bytes()
    lost.unlink()
    try:
        import dem
        raise AssertionError('dem.py accepted a missing tile')
    except SystemExit as error:
        assert f'({tiles.x1}, {tiles.y1})' in str(error)
    lost.write_bytes(kept)
    import dem
    x, z = (v.ravel() for v in np.meshgrid(np.linspace(bounds.x0, bounds.x1, 200), np.linspace(bounds.z0, bounds.z1, 200)))
    lon, lat = lonlat(x, z)
    column = ((lon + 180) / 360 * 16384 - tiles.x0) * 256 - .5
    row = ((1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / math.pi) / 2 * 16384 - tiles.y0) * 256 - .5
    assert np.abs(dem.samp_srtm(x, z) - (row / 4 + column / 16)).max() < 1e-6
    print('TESTED   ELEVATION-COVER every sampled place reads its own elevation tile, up to the corners')
    for x, z in ((bounds.x0 - 3000, 0.), (bounds.x1 + 3000, 0.), (0., bounds.z0 - 3000), (0., bounds.z1 + 3000)):
        try:
            dem.samp_srtm(np.array([x]), np.array([z]))
        except ValueError:
            continue
        raise AssertionError(f'{x}, {z} is outside the tiles and was accepted')
    print('TESTED   ELEVATION-OUTSIDE a place outside the tiles stops the build')
