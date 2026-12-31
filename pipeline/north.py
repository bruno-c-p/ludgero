import collections, gzip, json, sys
import numpy as np
from PIL import Image
from shapely.geometry import LineString, box

Image.MAX_IMAGE_PIXELS = None
TOWN, WINDOW, OUTPUT, PHOTOS = sys.argv[1:5]
SIDE, C, MARGIN, FLAT, BLEND, SEAM = 8192, 4, 20, 10, 32, 256
N = SIDE // C + 1


def unpack(p, f):
    return np.frombuffer(gzip.decompress(open(f'{p}/{f}', 'rb').read()), np.uint8)


def pack(f, b):
    open(f'{OUTPUT}/{f}', 'wb').write(gzip.compress(b, 9, mtime=0))


def read_height(p):
    b = unpack(p, 'height.bin').astype(np.int64)
    n = b.size // 2
    e = b[:n] | b[n:] << 8
    return ((e >> 1) ^ -(e & 1)).reshape(-1, N).cumsum(0).cumsum(1) & 65535


def save_height(h):
    e = np.diff(np.diff(h.astype(np.int32), axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32)
    b = np.where(e < 0, -2 * e - 1, 2 * e).astype('<u2').reshape(-1).view(np.uint8).reshape(-1, 2)
    pack('height.bin', b[:, 0].tobytes() + b[:, 1].tobytes())


def join_height(town, window):
    fade = np.clip((np.arange(FLAT + BLEND + 1) - FLAT) / BLEND, 0, 1)[:, None]
    fade = fade * fade * (3 - 2 * fade)
    seam = window[ROWS:ROWS + len(fade)] * (1 - fade) + town[:len(fade)] * fade
    return np.vstack([window[:ROWS], np.round(seam).astype(np.int64), town[len(fade):]])


def read_photo(p, f):
    return np.asarray(Image.open(f'{p}/{f}').convert('RGB'))


def photo_strip(f):
    town, window = read_photo(TOWN, f).astype(np.float32), read_photo(WINDOW, f).astype(np.float32)
    rows = SHIFT * town.shape[1] // SIDE
    k = rows // 16
    fade = (np.arange(k) + 1)[:, None, None] / k
    strip = window[:rows].copy()
    strip[-k:] += (town[0] - window[rows]) * fade
    return np.round(strip.clip(0, 255)).astype(np.uint8)


def clip_roads(roads):
    outside = box(-1e5, -1e5, 1e5, EDGE)
    for r in roads:
        line = LineString(np.array(r[6]).reshape(-1, 2)).intersection(outside)
        for part in getattr(line, 'geoms', [line]):
            if part.geom_type == 'LineString' and part.length > 1:
                yield [*r[:6], [round(float(v), 1) for v in np.array(part.coords).ravel()], *r[7:]]


def snap_roads(strip, town):
    ends = [tuple(r[6][k:k + 2]) for r in town for k in (0, len(r[6]) - 2) if abs(r[6][k + 1] - EDGE) < .5]
    met = set()
    for r in strip:
        for k in (0, len(r[6]) - 2):
            if abs(r[6][k + 1] - EDGE) > .5:
                continue
            near = min(ends, key=lambda e: abs(e[0] - r[6][k]), default=None)
            if near and abs(near[0] - r[6][k]) < 3:
                r[6][k:k + 2] = near
                met.add(near)
    missing = set(ends) - met
    assert not missing, f'roads of the town that end at the border and do not go on: {sorted(missing)}'
    return len(met)


def corners(b):
    if not b[7]:
        return np.array(b[8]).reshape(-1, 2)
    (x, z), a, u, v = b[3], b[4], b[5], b[6]
    c, s = np.cos(a), np.sin(a)
    return np.array([(x + p * c - q * s, z + p * s + q * c) for p, q in ((-u, -v), (u, -v), (u, v), (-u, v))])


def join_mesh(town, window, town_data, window_data):
    blob, index = bytearray(), {}

    def append(d):
        while len(blob) % 4:
            blob.append(0)
        blob.extend(d)
        return len(blob) - len(d)

    for name in town:
        index[name] = []
        parts = [(q, q[1], window_data) for q in window[name] if q[1] <= SHIFT // SEAM] + [(q, q[1] + SHIFT // SEAM, town_data) for q in town[name] if q[1] > 0]
        for q, j, d in parts:
            if name == 'curb':
                index[name].append([q[0], j, append(d[q[2]:q[2] + q[3] * 8]), q[3]])
            else:
                points = append(d[q[2]:q[2] + q[3] * 4])
                index[name].append([q[0], j, points, q[3], append(d[q[4]:q[4] + q[5] * (4 if q[6] else 2)]), *q[5:]])
    return index, bytes(blob)


v, w = (json.load(open(p + '/world.json')) for p in (TOWN, WINDOW))
SHIFT = v['Z0'] - w['Z0']
ROWS, EDGE = SHIFT // C, v['Z0'] + MARGIN
assert SHIFT > 0 and SHIFT % 512 == 0 and v['X0'] == w['X0']
first = lambda l: min(l[1::2])

height = join_height(read_height(TOWN), read_height(WINDOW))
save_height(height)
surf = [unpack(p, 'surf.bin').reshape(-1, SIDE) for p in (TOWN, WINDOW)]
pack('surf.bin', np.vstack([surf[1][:SHIFT + SEAM], surf[0][SEAM:]]).tobytes())

roads = list(clip_roads(w['roads']))
met = snap_roads(roads, v['roads'])
known = {tuple(b[3]) for b in v['bld']}
houses = [b for b in w['bld'] if corners(b)[:, 1].min() < EDGE and tuple(b[3]) not in known]
source = v['river'][int(np.argmin([p[1] for p in v['river']]))]
upstream = [p for p in w['river'] if p[1] < source[1]]
nearest = min(w['river'], key=lambda p: np.hypot(p[0] - source[0], p[1] - source[1]))
step = source[2] - nearest[2]
upstream = [[x, z, round(y + step * max(0, 1 - np.hypot(x - source[0], z - source[1]) / 800), 2)] for x, z, y in upstream]
mesh, blob = join_mesh(v['mesh'], w['mesh'], *(unpack(p, 'roads.bin').tobytes() for p in (TOWN, WINDOW)))
pack('roads.bin', blob)
banks = [[c for k in range(0, len(m), 2) if m[k + 1] < v['Z0'] for c in m[k:k + 2]] for m in w['margem']]
world = {**v, 'Z0': w['Z0'], 'NZ': len(height), 'longe': w['longe'], 'far': w['far'], 'mesh': mesh,
         'north': dict(z=v['Z0'], roads=len(v['roads']), bld=len(v['bld']), river=len(v['river'])),
         'roads': v['roads'] + roads, 'bld': v['bld'] + houses, 'river': v['river'] + upstream, 'margem': v['margem'] + [m for m in banks if len(m) > 4],
         'lakes': v['lakes'] + [l for l in w['lakes'] if first(l) < v['Z0']], 'parks': v['parks'] + [p for p in w['parks'] if first(p[2]) < v['Z0']]}
json.dump(world, open(OUTPUT + '/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
Image.fromarray(photo_strip('mask.webp')).save(PHOTOS + '/mask.webp', lossless=True, quality=100, method=6)
Image.fromarray(np.vstack([photo_strip('ground.jpg'), read_photo(TOWN, 'ground.jpg')])).save(PHOTOS + '/ground.webp', quality=84, method=6)
print('roads', len(v['roads']), '+', len(roads), 'joined at the border', met, '| buildings', len(v['bld']), '+', len(houses), '| river', len(v['river']), '+', len(upstream), 'level step', round(step, 2), 'm',
      '| kinds', dict(collections.Counter(r[0] for r in roads)))
