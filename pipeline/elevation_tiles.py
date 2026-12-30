import argparse
import gzip
import json
import math
import os
import re
import struct
import subprocess
import zlib
from dataclasses import dataclass
from pathlib import Path

from world_bounds import REGIONS, Bounds, local, lonlat, union

ZOOM, SIZE = 14, 256
URL = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium'
RAW = Path(__file__).resolve().parent / 'raw'
DEM = RAW / 'dem'


@dataclass(frozen=True)
class TileRange:
    x0: int
    y0: int
    x1: int
    y1: int

    def __iter__(self):
        return ((x, y) for x in range(self.x0, self.x1 + 1) for y in range(self.y0, self.y1 + 1))


def pixel(x, z):
    lon, lat = lonlat(x, z)
    side = 2 ** ZOOM * SIZE
    return (lon + 180) / 360 * side - .5, (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * side - .5


def tiles_for(bounds):
    px0, py0 = pixel(bounds.x0, bounds.z0)
    px1, py1 = pixel(bounds.x1, bounds.z1)
    return TileRange(math.floor(px0) // SIZE, math.floor(py0) // SIZE, (math.floor(px1) + 1) // SIZE, (math.floor(py1) + 1) // SIZE)


def river_bounds():
    with gzip.open(RAW / 'water.json.gz', 'rt') as f:
        water = json.load(f)
    lines = [w['wkt'] for w in water if w['class'] == 'river' and 'Braço do Norte' in ((w.get('names') or {}).get('primary') or '')]
    points = [local(float(lon), float(lat)) for wkt in lines for lon, lat in re.findall(r'(-?[\d.]+) (-?[\d.]+)', wkt)]
    if not points:
        raise SystemExit('water.json.gz has no Rio Braço do Norte: build.py needs its line')
    return union(Bounds(x, z, x, z) for x, z in points)


def sampled_bounds(region):
    return union([region.terrain, region.far, river_bounds()])


def tile_path(x, y):
    return DEM / f'{x}-{y}.png'


def is_valid(path):
    try:
        data = path.read_bytes()
    except FileNotFoundError:
        return False
    if data[:8] != b'\x89PNG\r\n\x1a\n' or data[12:16] != b'IHDR' or data[16:24] != struct.pack('>II', SIZE, SIZE):
        return False
    at = 8
    while at + 12 <= len(data):
        size, = struct.unpack_from('>I', data, at)
        end = at + 12 + size
        if end > len(data) or zlib.crc32(data[at + 4:end - 4]) != struct.unpack_from('>I', data, end - 4)[0]:
            return False
        if data[at + 4:at + 8] == b'IEND':
            return True
        at = end
    return False


def missing_tiles(tiles):
    return [t for t in tiles if not is_valid(tile_path(*t))]


def download(tile):
    x, y = tile
    path = tile_path(x, y)
    part = path.with_suffix('.part')
    url = f'{URL}/{ZOOM}/{x}/{y}.png'
    subprocess.run(['curl', '-sf', '--retry', '3', '-o', str(part), url], check=True)
    if not is_valid(part):
        raise SystemExit(f'{url} did not return a complete {SIZE} x {SIZE} PNG')
    os.replace(part, path)


def main():
    args = argparse.ArgumentParser()
    args.add_argument('region', nargs='?', default='current', choices=REGIONS)
    args.add_argument('--dry-run', action='store_true')
    args = args.parse_args()
    region = REGIONS[args.region]
    tiles = tiles_for(sampled_bounds(region))
    missing = missing_tiles(tiles)
    print(json.dumps(dict(region=args.region, terrain=region.terrain, far=region.far, river=[round(v) for v in river_bounds()],
                          zoom=ZOOM, x=[tiles.x0, tiles.x1], y=[tiles.y0, tiles.y1], tiles=len(list(tiles)), missing=len(missing))), flush=True)
    if args.dry_run:
        return
    DEM.mkdir(exist_ok=True)
    for tile in missing:
        download(tile)


if __name__ == '__main__':
    main()
