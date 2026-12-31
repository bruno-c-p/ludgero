import gzip, json, os, subprocess, sys, tempfile
import numpy as np
from scipy.ndimage import binary_dilation

HERE = os.path.dirname(os.path.abspath(__file__))
GAME = os.path.join(HERE, '../game')
CELL, WATER = 4., 6
PAD, STEP = 4.6, .15
CUT_SLOPE, FILL_SLOPE, REACH = .75, .55, 40.
MAX_BANK = 1.1
LONG, MAX_FILL = 30., 3.
CLIMBS, HANGS = .45, 1.2
BURIED, SILL, LIFT_ANYWAY, STAIR_SLACK = 1., .35, .3, .4
TERRACE, PAVED = 2.8, (1, 2, 3, 4, 6)
MOVED, SETTLE = .03, 8
FARMS = ('b_sitio', 'b_resto')


def unpack(path):
    return np.frombuffer(gzip.decompress(open(path, 'rb').read()), np.uint8)


class Ground:
    def __init__(self):
        w = json.load(open(f'{GAME}/data/world.json'))
        self.edge = w['north']['z'] if w.get('north') else w['Z0']
        self.strip = w['bld'][w['north']['bld']:] if w.get('north') else []
        self.x0, self.z0, self.nx, self.nz = w['X0'], w['Z0'], w['N'], w.get('NZ') or w['N']
        b = unpack(f'{GAME}/data/height.bin').astype(np.int64)
        e = b[:b.size // 2] | b[b.size // 2:] << 8
        self.h = (np.cumsum(np.cumsum(((e >> 1) ^ -(e & 1)).reshape(self.nz, self.nx), 1), 0) & 65535) / 50

    def at(self, x, z, h=None):
        h = self.h if h is None else h
        u = np.clip((np.asarray(x, float) - self.x0) / CELL, 0, self.nx - 1.001)
        v = np.clip((np.asarray(z, float) - self.z0) / CELL, 0, self.nz - 1.001)
        i, j = u.astype(int), v.astype(int)
        a, b = u - i, v - j
        p, q, r, s = h[j, i], h[j, i + 1], h[j + 1, i], h[j + 1, i + 1]
        return np.where(a + b < 1, p + (q - p) * a + (r - p) * b, s + (r - s) * (1 - a) + (q - s) * (1 - b))

    def save(self, h):
        q = np.clip(np.round(h * 50), 0, 65535).astype(np.int32)
        e = np.diff(np.diff(q, axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32)
        b = np.where(e < 0, -2 * e - 1, 2 * e).astype('<u2').reshape(-1).view(np.uint8).reshape(-1, 2)
        with open(f'{GAME}/data/height.bin', 'wb') as f:
            f.write(gzip.compress(b[:, 0].tobytes() + b[:, 1].tobytes(), 9, mtime=0))


def buildings():
    placed = json.load(open(f'{GAME}/blood/quadras.json'))
    for block in placed:
        for n, o in enumerate(block['obras']):
            if o.get('cola'):
                continue
            walls = [s[:4] for s in o.get('solidos', []) if s and s[5] > 1.5 and s[4] < .5]
            if not walls:
                continue
            a, b = np.array(o['a'], float), np.array(o['b'], float)
            u = (b - a) / np.hypot(*(b - a))
            w = np.array(walls)
            whole = np.array([w[:, 0].min(), w[:, 1].max(), w[:, 2].min(), w[:, 3].max()])
            rects = w if len(w) < 6 and (w[:, 1] - w[:, 0]).min() > 1 and (w[:, 3] - w[:, 2]).min() > 1 else whole[None]
            yield dict(block=block['nome'], n=n, a=a, u=u, v=np.array([-u[1], u[0]]), floor=o['y'], rects=rects, whole=whole)


def distance(o, x, z):
    s = (x - o['a'][0]) * o['u'][0] + (z - o['a'][1]) * o['u'][1]
    t = (x - o['a'][0]) * o['v'][0] + (z - o['a'][1]) * o['v'][1]
    return np.min([np.hypot(np.maximum(np.maximum(x0 - s, s - x1), 0), np.maximum(np.maximum(z0 - t, t - z1), 0)) for x0, x1, z0, z1 in o['rects']], 0)


def outline(o, step=1.5):
    out = []
    for x0, x1, z0, z1 in o['rects']:
        xs = np.linspace(x0, x1, max(2, int((x1 - x0) / step) + 1))
        zs = np.linspace(z0, z1, max(2, int((z1 - z0) / step) + 1))
        for p in ([np.c_[xs, np.full(xs.size, z)] for z in (z0, z1)] + [np.c_[np.full(zs.size, x), zs] for x in (x0, x1)]):
            out.append(o['a'] + p[:, :1] * o['u'] + p[:, 1:] * o['v'])
    return np.concatenate(out)


def window(g, o, reach):
    x0, x1, z0, z1 = o['whole']
    p = np.array([o['a'] + o['u'] * x + o['v'] * z for x in (x0, x1) for z in (z0, z1)])
    i0, j0 = np.floor((p.min(0) - reach - (g.x0, g.z0)) / CELL).astype(int)
    i1, j1 = np.ceil((p.max(0) + reach - (g.x0, g.z0)) / CELL).astype(int) + 1
    s = np.s_[max(0, j0):min(g.nz, j1), max(0, i0):min(g.nx, i1)]
    x, z = np.meshgrid(g.x0 + np.arange(s[1].start, s[1].stop) * CELL, g.z0 + np.arange(s[0].start, s[0].stop) * CELL)
    return s, distance(o, x, z)


def untouchable(g):
    with tempfile.TemporaryDirectory() as d:
        path = os.path.join(d, 'cells')
        subprocess.run(['node', os.path.join(HERE, 'baked_ground.mjs'), path], check=True)
        cells = np.fromfile(path, np.uint8).reshape(g.nz - 1, g.nx - 1) > 0
    fixed = np.zeros(g.h.shape, bool)
    for j in (0, 1):
        for i in (0, 1):
            fixed[j:g.nz - 1 + j, i:g.nx - 1 + i] |= cells
    surface = unpack(f'{GAME}/data/surf.bin').reshape(-1, 8192)
    water = np.zeros(g.h.shape, bool)
    water[:-1, :-1] = (surface == WATER).reshape(g.nz - 1, 4, g.nx - 1, 4).any((1, 3))
    fixed |= binary_dilation(water, iterations=2)
    fixed[:int((g.edge - g.z0) / CELL) + 4] = True
    for b in g.strip:
        c, s, x, z = np.cos(b[4]), np.sin(b[4]), b[5], b[6]
        p = np.array(b[8], float).reshape(-1, 2) if not b[7] and b[8] else np.array([[b[3][0] + c * x * i - s * z * j, b[3][1] + s * x * i + c * z * j] for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))])
        i, j = np.clip((p[:, 0] - g.x0) // CELL, 0, g.nx - 2).astype(int), np.clip((p[:, 1] - g.z0) // CELL, 0, g.nz - 2).astype(int)
        for a in (0, 1):
            for e in (0, 1):
                fixed[j + a, i + e] = True
    fixed[-4:] = fixed[:, :4] = fixed[:, -4:] = True
    return fixed


def driveways(g):
    path = os.path.join(HERE, 'raised_yards.mjs')
    found = json.loads(subprocess.run(['node', path], check=True, capture_output=True, text=True).stdout)
    fixed = np.zeros(g.h.shape, bool)
    p = np.array(found['ramps'], float).reshape(-1, 2)
    i, j = ((p[:, 0] - g.x0) // CELL).astype(int), ((p[:, 1] - g.z0) // CELL).astype(int)
    for a in (0, 1):
        for b in (0, 1):
            fixed[np.clip(j + a, 0, g.nz - 1), np.clip(i + b, 0, g.nx - 1)] = True
    garages = {}
    for block, n, x, z in found['garages']:
        garages.setdefault((block, n), []).append((x, z))
    return fixed, garages, {(block, n) for block, n in found['lifted']}


def spread(level, step, lower):
    pick = np.minimum if lower else np.maximum
    sign = 1 if lower else -1
    for _ in range(12):
        before = level
        for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
            level = pick(level, np.roll(before, (dj, di), (0, 1)) + sign * step * CELL * np.hypot(dj, di))
        if np.array_equal(before, level):
            break
    return level


def make_pads(g, sites, fixed, start=None, fill=True):
    start = g.h if start is None else start
    ceiling, bottom = np.full(g.h.shape, 1e9), np.full(g.h.shape, -1e9)
    crest = np.full(g.h.shape, 1e9)
    nearest, keep = np.full(g.h.shape, 1e9), np.full(g.h.shape, -1e9)
    seen = []
    for o in sites:
        p = outline(o)
        ground = g.at(p[:, 0], p[:, 1], start)
        s, d = window(g, o, REACH)
        if ground.max() > o['floor'] + CLIMBS:
            seen.append((o, s, d))
        crest[s] = np.minimum(crest[s], np.where(d < REACH, o['floor'] - STEP + CUT_SLOPE * np.maximum(0, d - PAD), 1e9))
        m = (d < PAD) & (d < nearest[s])
        nearest[s] = np.where(m, d, nearest[s])
        keep[s] = np.where(m, o['floor'] - STEP, keep[s])
        x0, x1, z0, z1 = o['whole']
        drop = o['floor'] - ground.min()
        if fill and not o['settled'] and max(x1 - x0, z1 - z0) > LONG and drop > HANGS:
            o['filled'] = 1
            level = o['floor'] - max(STEP, drop - MAX_FILL)
            bottom[s] = np.maximum(bottom[s], np.where(d < REACH, level - FILL_SLOPE * np.maximum(0, d - PAD), -1e9))
    for o, s, d in seen:
        ceiling[s] = np.minimum(ceiling[s], np.where(d < REACH, np.maximum(o['floor'] - STEP + CUT_SLOPE * np.maximum(0, d - PAD), np.where(nearest[s] < d, keep[s], -1e9)), 1e9))
    h = np.minimum(np.maximum(start, np.minimum(bottom, np.maximum(start, crest))), ceiling)
    pinned = np.where(fixed, g.h, np.nan)
    low = spread(np.where(fixed, pinned, -1e9), MAX_BANK, False)
    high = spread(np.where(fixed, pinned, 1e9), MAX_BANK, True)
    h = np.where(h < start, np.minimum(start, np.maximum(h, low)), np.maximum(start, np.minimum(h, high)))
    return np.where(fixed | (abs(h - start) < MOVED), start, h)


def report(g, sites, h):
    up, down = [], []
    for o in sites:
        p = outline(o)
        y = g.at(p[:, 0], p[:, 1], h) - o['floor']
        up.append(y.max())
        down.append(-y.min())
    up, down = np.array(up), np.array(down)
    return [int((up > k).sum()) for k in (1, 1.5, 2.5)], [int((down > k).sum()) for k in (1, 2, 3)], up


def street_side(g, o, h):
    x0, x1, z0, z1 = o['whole']
    p = o['a'] + o['u'] * (x0 + x1) / 2 + o['v'] * (z1 + 1)
    return float(g.at(p[0], p[1], h)) - o['floor']


def terrace_fits(g, o, sites, surface):
    x0, x1, z0, z1 = o['whole']
    p = np.array([o['a'] + o['u'] * x + o['v'] * z for x in np.linspace(x0, x1, 9) for z in z1 + np.array([.4, 1.2, TERRACE])])
    kind = surface[(p[:, 1] - g.z0).astype(int), (p[:, 0] - g.x0).astype(int)]
    near = [q for q in sites if q is not o and abs(q['a'] - o['a']).max() < 90]
    blocked = np.isin(kind, PAVED).reshape(-1, 3)
    return not blocked[:, :2].any() and blocked.mean() < .2 and all(distance(q, p[:, 0], p[:, 1]).min() > .2 for q in near)


def lift_floors(g, sites, h, surface):
    lifted = 0
    for o, up in zip(sites, report(g, sites, h)[2]):
        if up <= BURIED or o['settled']:
            continue
        y, easy = up - SILL, max(LIFT_ANYWAY, street_side(g, o, h) + LIFT_ANYWAY)
        x0, x1, z0, z1 = o['whole']
        if o['garages']:
            p = np.array(o['garages'])
            y = min(y, float(g.at(p[:, 0], p[:, 1], h).min()) - o['floor'])
            if y < .05:
                continue
        elif y > easy + STAIR_SLACK and max(x1 - x0, z1 - z0) <= LONG:
            if terrace_fits(g, o, sites, surface):
                o['terrace'] = 1
            else:
                y = easy
        elif max(x1 - x0, z1 - z0) <= LONG:
            y = min(y, easy)
        o['floor'] += y
        o['lift'] = o.get('lift', 0) + y
        lifted += 1
    return lifted


def offsets(g, sites, h):
    floors = {(o['block'], o['n']): [o['floor'], o.get('terrace', 0), int(o.get('lift', 0) > 0 or o.get('filled', 0) or o['settled'])] for o in sites}
    out = {}
    for block in json.load(open(f'{GAME}/blood/quadras.json')):
        listed = {}
        for n, o in enumerate(block['obras']):
            if not o.get('cola'):
                listed[n] = floors.get((block['nome'], n), [o['y'], 0, 0])
        out[block['nome']] = listed
    return out


def main():
    g = Ground()
    sites = list(buildings())
    print('buildings', len(sites))
    print('ground above the floor by more than 1 / 1.5 / 2.5 m, wall below the floor by more than 1 / 2 / 3 m')
    print('before', *report(g, sites, g.h)[:2])
    fixed, garages, lifted = driveways(g)
    fixed |= untouchable(g)
    for o in sites:
        o['settled'] = (o['block'], o['n']) in lifted
        o['garages'] = None if o['block'].startswith(FARMS) else garages.get((o['block'], o['n']))
    surface = unpack(f'{GAME}/data/surf.bin').reshape(-1, 8192)
    h = make_pads(g, sites, fixed)
    for _ in range(3):
        if not lift_floors(g, sites, h, surface):
            break
        h = make_pads(g, sites, fixed)
    for _ in range(SETTLE):
        before, h = np.round(h * 50) / 50, make_pads(g, sites, fixed, np.round(h * 50) / 50, False)
        if np.array_equal(before, h):
            break
    h = np.round(h * 50) / 50
    d = h - g.h
    a, b, up = report(g, sites, h)
    print('after ', a, b)
    lifts = np.array([o.get('lift', 0) for o in sites])
    print('ground points moved', int((d != 0).sum()), 'deepest cut', round(-d.min(), 2), 'highest fill', round(d.max(), 2), '; floors raised', int((lifts > 0).sum()), 'by up to', round(lifts.max(), 2), '; front terraces', sum('terrace' in o for o in sites))
    print('still buried', sorted(((round(float(y), 2), o['block'], o['n']) for o, y in zip(sites, up) if y > BURIED), reverse=True)[:14])
    if '--dry' not in sys.argv:
        floors = offsets(g, sites, h)
        g.save(h)
        subprocess.run(['node', os.path.join(HERE, 'block_floor.mjs'), '--floors'], input=json.dumps(floors), text=True, check=True)


if __name__ == '__main__':
    main()
