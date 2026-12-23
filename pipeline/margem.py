# Leito, barranco e linha d'água do Braço do Norte, por cima do que build.py gravou. Uso: cd pipeline/raw; python3 ../margem.py
# O nível vem do levantamento do Estado (a superfície do rio aparece no relevo), a margem vem do contorno do mapa com as quinas arredondadas,
# e a altura perto da água segue a distância exata até a margem: é isso que deixa a linha d'água lisa numa malha de 4 m.
import json, gzip, math, sys, numpy as np, shapely, shapely.wkt as SW
from shapely.ops import unary_union, linemerge
from shapely.geometry import box
from scipy.ndimage import map_coordinates, gaussian_filter, gaussian_filter1d, distance_transform_edt
from scipy.spatial import cKDTree
from rasterio.features import rasterize
from rasterio.transform import Affine
from pyproj import Transformer
J = '../../game/data/'; w = json.load(open(J + 'world.json'))
if 'margem' in w: sys.exit('margem.py já passou por estes dados: rode build.py antes')
X0, Z0, N, C = w['X0'], w['Z0'], w['N'], w['C']; S = (N - 1) * C; LON, LAT = -49.1761, -28.3266; KX = 111320 * math.cos(math.radians(LAT)) * 1.0011; KY = 110860
R = np.load('relevo.npz'); PE, LG = (np.cumsum(R[k].astype(np.int32), axis=1) / 20. for k in ('perto', 'longe')); TR = Transformer.from_crs(4326, 31982, always_xy=True)
def relevo(x, z): # 2 m no miolo, 10 m em volta
    e, n = TR.transform(LON + np.asarray(x, float) / KX, LAT - np.asarray(z, float) / KY); f = lambda A, o: map_coordinates(A, [(o[1] - n) / o[2] - .5, (e - o[0]) / o[2] - .5], order=1, mode='constant', cval=np.nan); a = f(PE, R['po']); return np.where(np.isnan(a), f(LG, R['lo']), a)
sm = lambda a, b, v: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
def cresce(A): return np.cumsum(np.cumsum(A, 1), 0)
b = np.frombuffer(gzip.decompress(open(J + 'height.bin', 'rb').read()), np.uint8).astype(np.int64); e = b[:N * N] | b[N * N:] << 8; q0 = cresce(((e >> 1) ^ -(e & 1)).reshape(N, N)); H = q0 / 50.
loc = lambda g: shapely.transform(g, lambda p: np.c_[(p[:, 0] - LON) * KX, -(p[:, 1] - LAT) * KY]); W = box(X0, Z0, X0 + S, Z0 + S)
rio = unary_union([loc(SW.loads(x['wkt'])).buffer(0) for x in json.load(gzip.open('water.json.gz')) if x['class'] == 'river' and x['wkt'][:4] == 'POLY']).intersection(W.buffer(200))
liso = rio.buffer(-5).buffer(10).buffer(-5).simplify(.15); liso = unary_union([p for p in shapely.get_parts(liso) if p.area > 400])
# nível: a água só desce, então o levantamento passa por uma média que não deixa subir
r = np.array(w['river']); y = relevo(r[:, 0], r[:, 1]); i = np.arange(len(y)); ok = ~np.isnan(y); y = np.interp(i, i[ok], y[ok]); P = []
for v in y:
    P.append([v, 1])
    while len(P) > 1 and P[-1][0] > P[-2][0]: a, n = P.pop(); P[-1] = [(P[-1][0] * P[-1][1] + a * n) / (P[-1][1] + n), P[-1][1] + n]
nv = gaussian_filter1d(np.concatenate([[v] * n for v, n in P]), 5, mode='nearest')
print('nível', nv.max().round(1), nv.min().round(1), 'subiu em média', (nv - r[:, 2]).mean().round(2))
gx, gz = np.meshgrid(X0 + np.arange(N) * C, Z0 + np.arange(N) * C); t = np.linspace(0, 1, 9)[:-1]; A = np.vstack([r[:-1, None, :2] * (1 - t[:, None]) + r[1:, None, :2] * t[:, None]][0]).reshape(-1, 2)
I = cKDTree(A).query(np.c_[gx.ravel(), gz.ravel()], workers=-1)[1].reshape(N, N) / 8; WV, WN = (np.interp(I, i, v) for v in (r[:, 2], nv))
# desfaz a rampa de 14 m que build.py pôs na margem e chega no terreno de antes dela
tr = Affine(C, 0, X0 - C / 2, 0, C, Z0 - C / 2); rm = rasterize([rio], out_shape=(N, N), transform=tr).astype(bool); do = distance_transform_edt(~rm) * C; k = sm(0, 14, do)
perto = np.argwhere(distance_transform_edt(~rm) < 9); a, c = perto[:, 0], perto[:, 1]; X, Z = gx[a, c].astype(float), gz[a, c].astype(float); shapely.prepare(liso); pt = shapely.points(X, Z)
d = shapely.distance(liso.boundary, pt); s = np.where(shapely.contains(liso, pt), -d, d)
V, U, K, B = WV[a, c], WN[a, c], k[a, c], H[a, c]; ant = (B - (V + .2) * (1 - K)) / np.maximum(K, .3); lev = relevo(X, Z); lev = np.where(np.isnan(lev), B, lev); terra = lev + (ant - lev) * sm(.35, .65, K)
# junto de rua o barranco não passa da altura da pista: sem isto sobram montinhos atrás da guia
E = [np.array(q[6]).reshape(-1, 2) for q in w['roads'] if not q[4] and q[0] not in ('footway', 'path', 'steps', 'pedestrian', 'track')]; E = np.vstack([a + (b - a) * t for l in E for a, b in zip(l, l[1:]) for t in np.linspace(0, 1, max(2, int(np.hypot(*(b - a)) / 3)))[:, None, None]]).reshape(-1, 2)
g = lambda A: map_coordinates(A, [(E[:, 1] - Z0) / C, (E[:, 0] - X0) / C], order=1, mode='nearest'); E, hE = E[g(do) > 9], g(H)[g(do) > 9]; dr, ir = cKDTree(E).query(np.c_[X, Z], workers=-1); teto = hE[ir] + .05
corta = lambda h: h - np.maximum(h - teto, 0) * (1 - sm(1, 2, h - teto)) * (1 - sm(8, 12, dr)) # só montinho: barranco alto de verdade, acima da rua, fica
terra = corta(terra); B = np.where(s < 32, corta(B), B)
INC = .42; reta = U + INC * s; novo = np.where(s > 0, reta + (np.maximum(terra, U + .5 + INC * np.minimum(s, 3.5)) - reta) * sm(2, 9, s), U - 2.8 * np.tanh(-INC * s / 2.8))
longe = sm(20, 32, s); novo = novo * (1 - longe) + B * longe; H[a, c] = novo
q = np.clip(np.round(H * 50), 0, 65535).astype(np.int64); q[distance_transform_edt(~rm) >= 9] = q0[distance_transform_edt(~rm) >= 9]
e = np.diff(np.diff(q, axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32); by = np.where(e < 0, -2 * e - 1, 2 * e).astype('<u2').view(np.uint8).reshape(-1, 2)
open(J + 'height.bin', 'wb').write(gzip.compress(by[:, 0].tobytes() + by[:, 1].tobytes(), 9, mtime=0))
# água no mapa de tipos de chão: só troca água por mato e mato por água
f = np.frombuffer(gzip.decompress(open(J + 'surf.bin', 'rb').read()), np.uint8).reshape(S, S).copy(); T1 = Affine(1, 0, X0, 0, 1, Z0); novoR, velho = (rasterize([g.intersection(W)], out_shape=(S, S), transform=T1).astype(bool) for g in (liso, rio))
f[velho & ~novoR & (f == 6)] = 0; f[novoR & (f == 0)] = 6; open(J + 'surf.bin', 'wb').write(gzip.compress(f.tobytes(), 9, mtime=0))
# a linha da margem, ponto a cada 5 m, com a água à esquerda de quem anda
L = []
for g in shapely.get_parts(liso):
    g = shapely.geometry.polygon.orient(g, 1)
    for an in [g.exterior, *g.interiors]:
        for l in shapely.get_parts(linemerge(an.intersection(W.buffer(-6))) if not W.buffer(-6).contains(an) else an):
            if l.length > 30: L.append([round(float(v), 1) for v in shapely.get_coordinates(shapely.line_interpolate_point(shapely.LineString(l.coords), np.arange(0, l.length, 5))).ravel()])
w['river'] = [[a, b, round(float(v), 2)] for (a, b, _), v in zip(w['river'], nv)]; w['margem'] = L
json.dump(w, open(J + 'world.json', 'w'), ensure_ascii=False, separators=(',', ':')); m = q != q0; print('pontos mudados', m.sum(), 'linhas', len(L), sum(len(l) for l in L) // 2, 'maior mudança', abs(q - q0).max() / 50)
