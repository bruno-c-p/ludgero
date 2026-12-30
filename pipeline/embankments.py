import json, math, os, numpy as np
from pyproj import Transformer
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from street_profiles import read_world, save_heights, river_mask, D
MIN_SLOPE, MAX_SLOPE, SLACK, EDGE, REACH, SITE_MARGIN, RIVER_DISTANCE = .5, .7, .15, 5., 48., 5., 40.
EXCLUDED = ('footway', 'path', 'steps', 'pedestrian')

def slope_limit(w):
    N = w['N']; R = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'raw/relevo.npz')); A = np.cumsum(R['longe'].astype(np.int32), axis=1) / 20.; o = R['lo']
    x, z = np.meshgrid(w['X0'] + np.arange(N) * 4., w['Z0'] + np.arange(N) * 4.); LAT = -28.3266
    e, n = Transformer.from_crs(4326, 31982, always_xy=True).transform(-49.1761 + x / (111320 * math.cos(math.radians(LAT)) * 1.0011), LAT - z / 110860)
    h = gaussian_filter(map_coordinates(A, [(o[1] - n) / o[2] - .5, (e - o[0]) / o[2] - .5], order=1, mode='nearest'), 3); return np.clip(np.hypot(*np.gradient(h, 4)) + SLACK, MIN_SLOPE, MAX_SLOPE)
def distances(w, water):
    N = w['N']; eu, ev = w['X0'], w['Z0']; gx, gz = np.meshgrid(eu + np.arange(N) * 4., ev + np.arange(N) * 4.); G = np.c_[gx.ravel(), gz.ravel()]; edge = np.full(N * N, 99.)
    by_width = {}
    for r in w['roads']:
        if r[0] in EXCLUDED: continue
        p = np.array(r[6], float).reshape(-1, 2)
        by_width.setdefault(r[1] / 2, []).extend(a + (b - a) * t for a, b in zip(p, p[1:]) for t in np.linspace(0, 1, max(2, int(np.hypot(*(b - a))) + 1)))
    for hw, p in by_width.items(): edge = np.minimum(edge, cKDTree(np.array(p)).query(G, distance_upper_bound=REACH + 12, workers=-1)[0] - hw)
    site = np.zeros((N, N), bool)
    def mark_rect(x, z, c, s, hx, hz):
        R = np.hypot(hx, hz) + SITE_MARGIN; i0, i1 = int((x - R - eu) // 4), int((x + R - eu) // 4) + 2; j0, j1 = int((z - R - ev) // 4), int((z + R - ev) // 4) + 2; q = np.s_[max(j0, 0):max(j1, 0), max(i0, 0):max(i1, 0)]
        u, v = gx[q] - x, gz[q] - z; site[q] |= (abs(u * c + v * s) < hx + SITE_MARGIN) & (abs(-u * s + v * c) < hz + SITE_MARGIN)
    for b in w['bld']:
        (x, z), a, hx, hz = b[3], b[4], b[5], b[6]; mark_rect(x, z, np.cos(a), np.sin(a), hx, hz)
    for q in json.load(open(D + '../arv/q/lista.json')):
        for o in (q or {}).get('obras', []):
            a, b = np.array(o['a']), np.array(o['b']); L = np.hypot(*(b - a)); u = (b - a) / L; c = (a + b) / 2 + np.array([u[1], -u[0]]) * o['D'] / 2; mark_rect(*c, *u, L / 2, o['D'] / 2)
    wet = cKDTree(G[water.ravel()]).query(G, distance_upper_bound=RIVER_DISTANCE, workers=-1)[0] < RIVER_DISTANCE
    return edge.reshape(N, N), site, wet.reshape(N, N)

def soften(A, slope, edge, site, wet):
    border = np.ones(A.shape, bool); border[2:-2, 2:-2] = False; fixed = ((edge <= EDGE) | site | wet) & ~border; free = ~fixed & ~border & (edge < REACH); high = np.where(fixed & (edge < REACH), A, 1e9); low = np.where(high < 1e8, A, -1e9); neighbors = [(a, b, 4 * np.hypot(a, b)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b] + [(a, b, 4 * np.hypot(a, b)) for a, b in ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1))]
    for _ in range(int(REACH / 4) + 2):
        a0, b0 = high, low
        for j, i, d in neighbors: high = np.minimum(high, np.roll(a0, (j, i), (0, 1)) + d * slope); low = np.maximum(low, np.roll(b0, (j, i), (0, 1)) - d * slope)
        high[border] = 1e9; low[border] = -1e9 # np.roll wraps around the map
    target = np.where(high >= low, np.clip(A, low, high), (high + low) / 2); fade = np.clip((REACH - edge) / 12, 0, 1)
    B = np.where(free, A + (target - A) * fade, A); m = free & (abs(B - A) > .05); near = m.copy()
    for j, i, _ in neighbors[:8]: near |= np.roll(m, (j, i), (0, 1))
    near &= free
    for _ in range(3): B = np.where(near, B * .5 + (np.roll(B, 1, 0) + np.roll(B, -1, 0) + np.roll(B, 1, 1) + np.roll(B, -1, 1)) * .125, B)
    return B

if __name__ == '__main__':
    w, A = read_world(); B = soften(A, slope_limit(w), *distances(w, river_mask(w))); d = B - A
    print('points changed by more than 10 cm:', int((abs(d) > .1).sum()), ' more than 1 m:', int((abs(d) > 1).sum()), ' max rise/drop:', round(d.max(), 2), round(d.min(), 2)); save_heights(B)
