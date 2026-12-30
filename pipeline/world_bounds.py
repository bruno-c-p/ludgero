import math
from typing import NamedTuple

LON, LAT = -49.1761, -28.3266
KX = 111320 * math.cos(math.radians(LAT)) * 1.0011
KY = 110860


class Bounds(NamedTuple):
    x0: float
    z0: float
    x1: float
    z1: float


class Region(NamedTuple):
    terrain: Bounds
    far: Bounds


REGIONS = {
    'current': Region(Bounds(-4296, -3196, 3896, 7044), Bounds(-6000, -6000, 6000, 9000)),
    'braco-corridor': Region(Bounds(-4296, -5244, 3896, 7044), Bounds(-6000, -8125, 6000, 9000)),
    'braco-do-norte': Region(Bounds(-4296, -7292, 3896, 7044), Bounds(-6000, -10125, 6000, 9000)),
}
CURRENT = REGIONS['current']


def lonlat(x, z):
    return LON + x / KX, LAT - z / KY


def local(lon, lat):
    return (lon - LON) * KX, (LAT - lat) * KY


def union(bounds):
    x0, z0, x1, z1 = zip(*bounds)
    return Bounds(min(x0), min(z0), max(x1), max(z1))
