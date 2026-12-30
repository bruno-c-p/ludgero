import collections, gzip, json, math, pathlib
import mapbox_earcut as earcut, numpy as np, shapely
from rasterio.features import rasterize
from rasterio.transform import Affine
from shapely.geometry import LineString, box
from shapely.ops import unary_union

HERE = pathlib.Path(__file__).parent; DATA = HERE.parent / 'game/data'
SURFACE = dict(asfalto=1, lajota=2, paralelepipedo=2, paver=2, terra=3); SLAB = dict(paralelepipedo=1, paver=2); MESH_NAME = {1: 'asf', 2: 'laj', 3: 'ter'}
ON_FOOT = ('footway', 'path', 'steps', 'pedestrian', 'track')
W = json.loads((DATA / 'world.json').read_text()); X0, Z0, R = W['X0'], W['Z0'], W['roads']
B = gzip.decompress((DATA / 'roads.bin').read_bytes())
lines = [LineString(np.reshape(r[6], (-1, 2))) for r in R]

changes = {}
for p in json.loads((HERE / 'floors.json').read_text()):
    d, i = min((l.interpolate(.5, normalized=True).distance(shapely.Point(p['meio'])), i) for i, (l, r) in enumerate(zip(lines, R)) if r[5] == p['rua'] and r[0] not in ON_FOOT)
    if d > 6: raise SystemExit(f'could not find the segment {p}')
    s, tl = SURFACE[p['piso']], SLAB.get(p['piso'], 0)
    if R[i][2] != s: changes[i] = (R[i][2], s)
    R[i][2], R[i][9] = s, tl
if not changes: raise SystemExit('nothing to change')

def read_mesh(k):
    o = {}
    for i, j, a, nv, b, ni, big in W['mesh'][k]:
        v = np.frombuffer(B, '<u2', nv * 2, a).reshape(-1, 2) / 200 - 1 + [X0 + i * 256, Z0 + j * 256]
        o[i, j] = v, np.frombuffer(B, '<u4' if big else '<u2', ni, b).reshape(-1, 3).astype(int)
    return o
M = {k: read_mesh(k) for k in ('asf', 'laj', 'ter', 'side', 'foot', 'water')}
buf = lambda i, margin=.12: lines[i].buffer(R[i][1] / 2 + margin, quad_segs=4)
def area(k, q):
    if q not in M[k]: return shapely.Polygon()
    v, t = M[k][q]; p = shapely.polygons(v[t]); p = shapely.set_precision(p[shapely.area(p) > 1e-4], .005)
    return unary_union(p).buffer(.012, join_style='mitre').buffer(-.012, join_style='mitre')

def triangulate(poly, i, j, cell=8):
    V, T, n = [], [], 0; g = np.arange(256 // cell) * cell; gx, gz = (a.ravel() for a in np.meshgrid(g + X0 + i * 256, g + Z0 + j * 256)); poly = shapely.simplify(poly, .02); shapely.prepare(poly)
    cs = shapely.box(gx, gz, gx + cell, gz + cell); cs = cs[shapely.intersects(poly, cs)]
    for q in shapely.get_parts(shapely.intersection(poly, cs)):
        if q.geom_type != 'Polygon' or q.area < .02: continue
        rings = [np.array(c.coords)[:-1] for c in (q.exterior, *q.interiors)]; v = np.vstack(rings)
        t = earcut.triangulate_float64(v, np.cumsum([len(a) for a in rings]).astype(np.uint32)).reshape(-1, 3); a = v[t]
        flip = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]) > 0
        V.append(v); T.append(np.where(flip[:, None], t[:, [0, 2, 1]], t) + n); n += len(v)
    return (np.vstack(V), np.vstack(T)) if n else None

touched = set()
for i in changes:
    b = buf(i); x0, z0, x1, z1 = b.bounds
    touched |= {(a, c) for a in range(int((x0 - X0) // 256), int((x1 - X0) // 256) + 1) for c in range(int((z0 - Z0) // 256), int((z1 - Z0) // 256) + 1) if b.intersects(box(X0 + a * 256, Z0 + c * 256, X0 + a * 256 + 256, Z0 + c * 256 + 256))}
surface = np.frombuffer(gzip.decompress((DATA / 'surf.bin').read_bytes()), np.uint8).reshape(8192, 8192).copy(); tree = shapely.STRtree(lines); before = after = 0
for i, j in sorted(touched):
    q = i, j; tile = box(X0 + i * 256, Z0 + j * 256, X0 + i * 256 + 256, Z0 + j * 256 + 256); near = [int(a) for a in tree.query(tile.buffer(12)) if R[a][0] not in ON_FOOT and not R[a][4]]
    old = {s: area(MESH_NAME[s], q) for s in MESH_NAME}; paved = unary_union(list(old.values())); stay = {s: unary_union([buf(a) for a in near if R[a][2] == s]) for s in MESH_NAME}
    new, free = {}, paved
    for s in MESH_NAME:
        gained = unary_union([buf(a) for a in near if a in changes and changes[a][1] == s]); lost = unary_union([buf(a) for a in near if a in changes and changes[a][0] == s]).difference(stay[s])
        new[s] = free.intersection(unary_union([old[s].difference(lost), gained])) if s < 3 else free; free = free.difference(new[s])
    for s, k in MESH_NAME.items():
        before += len(M[k][q][1]) if q in M[k] else 0; m = triangulate(new[s], i, j)
        if m: M[k][q] = m; after += len(m[1])
        else: M[k].pop(q, None)
    a, b = i * 256, j * 256; p = surface[b:b + 256, a:a + 256]; road = (p > 0) & (p < 4)
    f = [(g, s) for s in (3, 2, 1) for g in shapely.get_parts(new[s]) if g.geom_type == 'Polygon' and not g.is_empty]
    r = rasterize(f, (256, 256), transform=Affine(1, 0, X0 + a, 0, 1, Z0 + b)) if f else np.zeros_like(p); p[road & (r > 0)] = r[road & (r > 0)]

blob, idx = bytearray(), {}
def append_bytes(b):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(b); return o
for k in ('asf', 'laj', 'ter', 'side', 'foot', 'water'):
    idx[k] = L = []
    for (i, j), (v, t) in M[k].items():
        big = len(v) > 65535; o = append_bytes(np.clip(np.round((v - [X0 + i * 256, Z0 + j * 256] + 1) * 200), 0, 65535).astype('<u2').tobytes()); L.append([i, j, o, len(v), append_bytes(t.astype('<u4' if big else '<u2').tobytes()), t.size, int(big)])
idx['curb'] = [[i, j, append_bytes(B[o:o + n * 8]), n] for i, j, o, n in W['mesh']['curb']]
W['mesh'] = {k: idx[k] for k in W['mesh']}
(DATA / 'roads.bin').write_bytes(gzip.compress(bytes(blob), 9, mtime=0)); (DATA / 'surf.bin').write_bytes(gzip.compress(surface.tobytes(), 9, mtime=0))
(DATA / 'world.json').write_text(json.dumps(W, ensure_ascii=False, separators=(',', ':')))
print(len(changes), 'segments,', len(touched), 'tiles, triangles', before, '->', after, '| roads.bin', len(B), '->', len(blob))
