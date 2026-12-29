import json, gzip, math, sys, numpy as np, shapely, shapely.wkt as SW
from shapely.ops import unary_union, linemerge
from shapely.geometry import box
from scipy.ndimage import map_coordinates, gaussian_filter, gaussian_filter1d, distance_transform_edt
from scipy.spatial import cKDTree
from rasterio.features import rasterize
from rasterio.transform import Affine
from pyproj import Transformer
J = '../../game/data/'; w = json.load(open(J + 'world.json'))
if 'margem' in w: sys.exit('margem.py already ran on this data: run build.py first')
X0, Z0, N, C = w['X0'], w['Z0'], w['N'], w['C']; S = (N - 1) * C; LON, LAT = -49.1761, -28.3266; KX = 111320 * math.cos(math.radians(LAT)) * 1.0011; KY = 110860
R = np.load('relevo.npz'); PE, LG = (np.cumsum(R[k].astype(np.int32), axis=1) / 20. for k in ('perto', 'longe')); TR = Transformer.from_crs(4326, 31982, always_xy=True)
def ground_height(x, z):
    e, n = TR.transform(LON + np.asarray(x, float) / KX, LAT - np.asarray(z, float) / KY); f = lambda A, o: map_coordinates(A, [(o[1] - n) / o[2] - .5, (e - o[0]) / o[2] - .5], order=1, mode='constant', cval=np.nan); a = f(PE, R['po']); return np.where(np.isnan(a), f(LG, R['lo']), a)
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def accumulate(A): return np.cumsum(np.cumsum(A, 1), 0)
b = np.frombuffer(gzip.decompress(open(J + 'height.bin', 'rb').read()), np.uint8).astype(np.int64); e = b[:N * N] | b[N * N:] << 8; q0 = accumulate(((e >> 1) ^ -(e & 1)).reshape(N, N)); H = q0 / 50.
loc = lambda g: shapely.transform(g, lambda p: np.c_[(p[:, 0] - LON) * KX, -(p[:, 1] - LAT) * KY]); W = box(X0, Z0, X0 + S, Z0 + S)
river = unary_union([loc(SW.loads(x['wkt'])).buffer(0) for x in json.load(gzip.open('water.json.gz')) if x['class'] == 'river' and x['wkt'][:4] == 'POLY']).intersection(W.buffer(200))
smooth_river = river.buffer(-5).buffer(10).buffer(-5).simplify(.15); smooth_river = unary_union([p for p in shapely.get_parts(smooth_river) if p.area > 400])
r = np.array(w['river']); y = ground_height(r[:, 0], r[:, 1]); i = np.arange(len(y)); ok = ~np.isnan(y); y = np.interp(i, i[ok], y[ok]); P = []
for v in y:
    P.append([v, 1])
    while len(P) > 1 and P[-1][0] > P[-2][0]: a, n = P.pop(); P[-1] = [(P[-1][0] * P[-1][1] + a * n) / (P[-1][1] + n), P[-1][1] + n]
level = gaussian_filter1d(np.concatenate([[v] * n for v, n in P]), 5, mode='nearest')
print('level', level.max().round(1), level.min().round(1), 'average rise', (level - r[:, 2]).mean().round(2))
gx, gz = np.meshgrid(X0 + np.arange(N) * C, Z0 + np.arange(N) * C); t = np.linspace(0, 1, 9)[:-1]; A = np.vstack([r[:-1, None, :2] * (1 - t[:, None]) + r[1:, None, :2] * t[:, None]][0]).reshape(-1, 2)
I = cKDTree(A).query(np.c_[gx.ravel(), gz.ravel()], workers=-1)[1].reshape(N, N) / 8; WV, WN = (np.interp(I, i, v) for v in (r[:, 2], level))
tr = Affine(C, 0, X0 - C / 2, 0, C, Z0 - C / 2); rm = rasterize([river], out_shape=(N, N), transform=tr).astype(bool); do = distance_transform_edt(~rm) * C; k = sm(0, 14, do)
near = np.argwhere(distance_transform_edt(~rm) < 9); a, c = near[:, 0], near[:, 1]; X, Z = gx[a, c].astype(float), gz[a, c].astype(float); shapely.prepare(smooth_river); pt = shapely.points(X, Z)
d = shapely.distance(smooth_river.boundary, pt); s = np.where(shapely.contains(smooth_river, pt), -d, d)
V, U, K, B = WV[a, c], WN[a, c], k[a, c], H[a, c]; previous = (B - (V + .2) * (1 - K)) / np.maximum(K, .3); survey = ground_height(X, Z); survey = np.where(np.isnan(survey), B, survey); land = survey + (previous - survey) * sm(.35, .65, K)
E = [np.array(q[6]).reshape(-1, 2) for q in w['roads'] if not q[4] and q[0] not in ('footway', 'path', 'steps', 'pedestrian', 'track')]; E = np.vstack([a + (b - a) * t for l in E for a, b in zip(l, l[1:]) for t in np.linspace(0, 1, max(2, int(np.hypot(*(b - a)) / 3)))[:, None, None]]).reshape(-1, 2)
g = lambda A: map_coordinates(A, [(E[:, 1] - Z0) / C, (E[:, 0] - X0) / C], order=1, mode='nearest'); E, hE = E[g(do) > 9], g(H)[g(do) > 9]; dr, ir = cKDTree(E).query(np.c_[X, Z], workers=-1); ceiling = hE[ir] + .05
cap = lambda h: h - np.maximum(h - ceiling, 0) * (1 - sm(1, 2, h - ceiling)) * (1 - sm(8, 12, dr))
land = cap(land); B = np.where(s < 32, cap(B), B)
SLOPE = .42; ramp = U + SLOPE * s; target = np.where(s > 0, ramp + (np.maximum(land, U + .5 + SLOPE * np.minimum(s, 3.5)) - ramp) * sm(2, 9, s), U - 2.8 * np.tanh(-SLOPE * s / 2.8))
far = sm(20, 32, s); target = target * (1 - far) + B * far; H[a, c] = target
q = np.clip(np.round(H * 50), 0, 65535).astype(np.int64); q[distance_transform_edt(~rm) >= 9] = q0[distance_transform_edt(~rm) >= 9]
e = np.diff(np.diff(q, axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32); by = np.where(e < 0, -2 * e - 1, 2 * e).astype('<u2').view(np.uint8).reshape(-1, 2)
open(J + 'height.bin', 'wb').write(gzip.compress(by[:, 0].tobytes() + by[:, 1].tobytes(), 9, mtime=0))
f = np.frombuffer(gzip.decompress(open(J + 'surf.bin', 'rb').read()), np.uint8).reshape(S, S).copy(); T1 = Affine(1, 0, X0, 0, 1, Z0); new_river, old_river = (rasterize([g.intersection(W)], out_shape=(S, S), transform=T1).astype(bool) for g in (smooth_river, river))
f[old_river & ~new_river & (f == 6)] = 0; f[new_river & (f == 0)] = 6; open(J + 'surf.bin', 'wb').write(gzip.compress(f.tobytes(), 9, mtime=0))
L = []
for g in shapely.get_parts(smooth_river):
    g = shapely.geometry.polygon.orient(g, 1)
    for ring in [g.exterior, *g.interiors]:
        for l in shapely.get_parts(linemerge(ring.intersection(W.buffer(-6))) if not W.buffer(-6).contains(ring) else ring):
            if l.length > 30: L.append([round(float(v), 1) for v in shapely.get_coordinates(shapely.line_interpolate_point(shapely.LineString(l.coords), np.arange(0, l.length, 5))).ravel()])
w['river'] = [[a, b, round(float(v), 2)] for (a, b, _), v in zip(w['river'], level)]; w['margem'] = L
json.dump(w, open(J + 'world.json', 'w'), ensure_ascii=False, separators=(',', ':')); m = q != q0; print('points changed', m.sum(), 'lines', len(L), sum(len(l) for l in L) // 2, 'largest change', abs(q - q0).max() / 50)
