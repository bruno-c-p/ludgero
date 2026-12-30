import json, subprocess, os, numpy as np
from shapely import STRtree
from shapely.geometry import Point, Polygon
from scipy.ndimage import distance_transform_edt, grey_opening
from street_profiles import read_world, save_heights, river_mask, D
from embankments import distances, EDGE
BURIED, MARGIN, SLOPE, REACH, TOLERANCE, NEAR_DISTANCE = 1., 3., .6, 44., .12, 12.
HERE = os.path.dirname(os.path.abspath(__file__))

def height_at(A, w, x, z):
    u, v = (np.asarray(x) - w['X0']) / 4, (np.asarray(z) - w['Z0']) / 4; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j; p, q, r, t = A[j, i], A[j, i + 1], A[j + 1, i], A[j + 1, i + 1]
    return np.where(a + b < 1, p + (q - p) * a + (r - p) * b, t + (r - t) * (1 - a) + (q - t) * (1 - b))
def floor_range(hs):
    lo, hi = min(hs), max(hs); y = max(hs[4] + .19, lo + (hi - lo) * .7 + .12); return y, max(hs[4] + .19, lo + (hi - lo) * .5 + .1)
def is_rural(name): return name.replace('q_', '', 1).startswith(('b_sitio', 'b_resto'))
def movable_sites():
    for q in json.load(open(D + '../arv/q/lista.json')):
        if q and is_rural(q['nome']):
            for n, o in enumerate(q['obras']):
                if not o.get('cola') and o.get('solidos'):
                    a, b = np.array(o['a']), np.array(o['b']); L = np.hypot(*(b - a)); u = (b - a) / L; yield dict(q=q['nome'].replace('q_', '', 1), n=n, a=a, u=u, v=np.array([-u[1], u[0]]), L=L, D=o['D'], alt=o.get('alt') or 0)
def fixed_sites(w):
    done = []
    for q in json.load(open(D + '../arv/q/lista.json')):
        if not q: continue
        done += [t[:2] for t in q['tira']]
        if is_rural(q['nome']): continue
        for o in q['obras']: a, b = np.array(o['a']), np.array(o['b']); L = np.hypot(*(b - a)); u = (b - a) / L; yield dict(a=a, u=u, v=np.array([-u[1], u[0]]), L=L, D=o['D'])
    T = STRtree([Point(t) for t in done])
    for b in w['bld']:
        if len(T.query(Point(b[3]).buffer(.5))): continue
        c, u = np.array(b[3]), np.array([np.cos(b[4]), np.sin(b[4])]); v = np.array([-u[1], u[0]]); yield dict(a=c - u * b[5] + v * b[6], u=u, v=v, L=2 * b[5], D=2 * b[6])
def corners(A, w, o): P = np.array([o['a'] + o['u'] * x + o['v'] * z for x, z in ((0, 0), (o['L'], 0), (0, -o['D']), (o['L'], -o['D']), (o['L'] / 2, 0))]); return height_at(A, w, P[:, 0], P[:, 1])

def smooth(B, A, fixed):
    loose = ~fixed & (distance_transform_edt(abs(B - A) < .1) > 0); loose = ~fixed & (distance_transform_edt(~loose) <= 3); loose[:4] = loose[-4:] = loose[:, :4] = loose[:, -4:] = False; O = grey_opening(B, 5); B = np.where(loose & (B - O > .8), O, B); neighbors = [(1, 0), (-1, 0), (0, 1), (0, -1)]; allowed = np.maximum(3.4, np.max([abs(np.roll(A, k, (0, 1)) - A) for k in neighbors], 0) + .4)
    for _ in range(400):
        V = [np.roll(B, k, (0, 1)) for k in neighbors]; steep = loose & (np.max([abs(v - B) for v in V], 0) > allowed)
        if not steep.any(): break
        B = np.where(steep, B * .4 + sum(V) * .15, B)
    for _ in range(2): B = np.where(loose & (abs(B - A) > .1), B * .5 + sum(np.roll(B, k, (0, 1)) for k in neighbors) * .125, B)
    return B
def flatten(A, w):
    N = w['N']; gx, gz = np.meshgrid(w['X0'] + np.arange(N) * 4., w['Z0'] + np.arange(N) * 4.); edge, _, _ = distances(w, river_mask(w)); O = list(movable_sites())
    water = distance_transform_edt(~river_mask(w)) * 4 < 8
    def distance_to(o, q):
        x, z = gx[q] - o['a'][0], gz[q] - o['a'][1]; s, t = x * o['u'][0] + z * o['u'][1], x * o['v'][0] + z * o['v'][1]; return np.hypot(np.maximum(np.maximum(-s, s - o['L']), 0), np.maximum(np.maximum(t, -o['D'] - t), 0))
    def window(o, r): c = o['a'] + o['u'] * o['L'] / 2 - o['v'] * o['D'] / 2; R = np.hypot(o['L'], o['D']) / 2 + r; i, j = (c[0] - w['X0']) / 4, (c[1] - w['Z0']) / 4; k = R / 4; return np.s_[max(0, int(j - k)):int(j + k) + 2, max(0, int(i - k)):int(i + k) + 2]
    M = []; fixed = (edge <= EDGE) | water
    for o in O:
        hs = corners(A, w, o); o['hs'] = hs; (M if max(hs) - floor_range(hs)[0] - o['alt'] > BURIED else []).append(o)
    footprints = {id(o): Polygon([o['a'] + o['u'] * x + o['v'] * z for x, z in ((0, 0), (o['L'], 0), (o['L'], -o['D']), (0, -o['D']))]) for o in O}; T = STRtree([footprints[id(o)] for o in O]); n0 = len(M); K = {id(o) for o in M}
    for o in list(M):
        for i in T.query(footprints[id(o)].buffer(NEAR_DISTANCE)):
            if id(O[i]) not in K: K.add(id(O[i])); M.append(O[i])
    for o in O:
        if id(o) not in K: q = window(o, 6); fixed[q] |= distance_to(o, q) < 4.5
    for o in fixed_sites(w): q = window(o, 6); fixed[q] |= distance_to(o, q) < 4.5
    owner = np.full((N, N), 1e9); level = np.zeros((N, N)); ceiling, ground = np.full((N, N), 1e9), np.full((N, N), -1e9); far = np.full((N, N), 1e9)
    for o in M:
        q = window(o, REACH); d = distance_to(o, q); inside = d < .1; s = A[q]; L = float(s[inside].mean()) if inside.any() else float(o['hs'][:4].mean()); p = fixed[q] & (d < 30); o['lo'], o['hi'] = (s[p] - .7 * d[p]).max(initial=-1e9), (s[p] + .7 * d[p]).min(initial=1e9); o['nivel'] = L
    pairs = [(M[i], M[j], footprints[id(M[i])].distance(footprints[id(M[j])])) for T2 in [STRtree([footprints[id(o)] for o in M])] for i in range(len(M)) for j in T2.query(footprints[id(M[i])].buffer(20)) if j > i]
    for _ in range(60):
        for a, b, d in pairs:
            e = b['nivel'] - a['nivel']; x = abs(e) - SLOPE * max(0, d - 2) - .3
            if x > 0: p, q = a['L'] * a['D'], b['L'] * b['D']; x = np.sign(e) * x * .7; a['nivel'] += x * q / (p + q); b['nivel'] -= x * p / (p + q)
        for o in M: o['nivel'] = float(np.clip(o['nivel'], o['lo'], o['hi'])) if o['lo'] < o['hi'] else (o['lo'] + o['hi']) / 2
    for o in M:
        q = window(o, REACH); d = distance_to(o, q); m = d < owner[q]; m &= d < MARGIN + 1.5; level[q] = np.where(m, o['nivel'], level[q]); owner[q] = np.where(m, d, owner[q]); e = np.maximum(0, d - MARGIN) * SLOPE; m = d < REACH; ceiling[q] = np.where(m, np.minimum(ceiling[q], o['nivel'] + e), ceiling[q]); ground[q] = np.where(m, np.maximum(ground[q], o['nivel'] - e), ground[q])
    B = np.where(ceiling >= ground, np.clip(A, ground, ceiling), (ceiling + ground) / 2); B = np.where(owner < 1e8, level, B); B = np.where(fixed, A, B); firm = fixed.copy()
    for o in O: q = window(o, 8); firm[q] |= distance_to(o, q) < 5.7
    return smooth(B, A, firm), O, n0

if __name__ == '__main__':
    w, A = read_world(); B, O, M = flatten(A, w); d = B - A; changes = {}; before, after = [], []
    for o in O:
        h = corners(B, w, o); y, wanted = floor_range(h)
        if abs(h - o['hs']).max() > TOLERANCE: changes.setdefault(o['q'], {})[o['n']] = round(wanted - y, 3)
        before.append(max(o['hs']) - floor_range(o['hs'])[0] - o['alt']); after.append(max(h) - y - changes.get(o['q'], {}).get(o['n'], o['alt']))
    before, after = np.array(before), np.array(after)
    print('flattened:', M, ' corner buried by more than 1.5 / 2.5 / 4 m:', [int((before > k).sum()) for k in (1.5, 2.5, 4)], '->', [int((after > k).sum()) for k in (1.5, 2.5, 4)])
    print('ground changed by more than 10 cm:', int((abs(d) > .1).sum()), 'points; max rise/drop', round(d.max(), 1), round(d.min(), 1), '; floor adjusted in', sum(map(len, changes.values())), 'buildings of', len(changes), 'city blocks')
    if not os.environ.get('SO_VER'): save_heights(B); subprocess.run(['node', os.path.join(HERE, 'block_floor.mjs')], input=json.dumps(changes), text=True, check=True)
