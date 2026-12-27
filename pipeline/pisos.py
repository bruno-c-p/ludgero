# Troca o piso (asfalto, lajota, terra) das ruas de pisos.json em game/data, sem refazer o relevo nem o resto do mapa: python3 pipeline/pisos.py
# Cada linha de pisos.json tem a rua, o meio do trecho, o piso e de onde veio a informação. build.py lê a mesma lista quando refaz o mapa do zero.
# Depois, em pipeline/blood: pele.mjs, detalhe.mjs, mapa.mjs, mundo.mjs, reparte.py (sempre depois dos dois primeiros), espreme.py e versao.mjs.
# pele.mjs também regrava blood/jogo/pele.blood e tira de lá o que foi escrito à mão para o celular fraco: devolva com git checkout blood/jogo/pele.blood.
import collections, gzip, json, math, pathlib
import mapbox_earcut as earcut, numpy as np, shapely
from rasterio.features import rasterize
from rasterio.transform import Affine
from shapely.geometry import LineString, box
from shapely.ops import unary_union

AQUI = pathlib.Path(__file__).parent; DADOS = AQUI.parent / 'game/data'
PISO = dict(asfalto=1, lajota=2, paralelepipedo=2, paver=2, terra=3); LAJ = dict(paralelepipedo=1, paver=2); NOME = {1: 'asf', 2: 'laj', 3: 'ter'}
A_PE = ('footway', 'path', 'steps', 'pedestrian', 'track')
W = json.loads((DADOS / 'world.json').read_text()); X0, Z0, R = W['X0'], W['Z0'], W['roads']
B = gzip.decompress((DADOS / 'roads.bin').read_bytes())
linha = [LineString(np.reshape(r[6], (-1, 2))) for r in R]

# 1. que trecho é cada linha da lista
muda = {}
for p in json.loads((AQUI / 'pisos.json').read_text()):
    d, i = min((l.interpolate(.5, normalized=True).distance(shapely.Point(p['meio'])), i) for i, (l, r) in enumerate(zip(linha, R)) if r[5] == p['rua'] and r[0] not in A_PE)
    if d > 6: raise SystemExit(f'não achei o trecho {p}')
    s, tl = PISO[p['piso']], LAJ.get(p['piso'], 0)
    if R[i][2] != s: muda[i] = (R[i][2], s)
    R[i][2], R[i][9] = s, tl
if not muda: raise SystemExit('nada a trocar')

# 2. as malhas de hoje, por quadro de 256 m
def malha(k):
    o = {}
    for i, j, a, nv, b, ni, big in W['mesh'][k]:
        v = np.frombuffer(B, '<u2', nv * 2, a).reshape(-1, 2) / 200 - 1 + [X0 + i * 256, Z0 + j * 256]
        o[i, j] = v, np.frombuffer(B, '<u4' if big else '<u2', ni, b).reshape(-1, 3).astype(int)
    return o
M = {k: malha(k) for k in ('asf', 'laj', 'ter', 'side', 'foot', 'water')}
buf = lambda i, folga=.12: linha[i].buffer(R[i][1] / 2 + folga, quad_segs=4)
def area(k, q):
    if q not in M[k]: return shapely.Polygon()
    v, t = M[k][q]; p = shapely.polygons(v[t]); p = shapely.set_precision(p[shapely.area(p) > 1e-4], .005)
    return unary_union(p).buffer(.012, join_style='mitre').buffer(-.012, join_style='mitre')

def corta(poly, i, j, cell=8): # igual a mesh() de build.py
    V, T, n = [], [], 0; g = np.arange(256 // cell) * cell; gx, gz = (a.ravel() for a in np.meshgrid(g + X0 + i * 256, g + Z0 + j * 256)); poly = shapely.simplify(poly, .02); shapely.prepare(poly)
    cs = shapely.box(gx, gz, gx + cell, gz + cell); cs = cs[shapely.intersects(poly, cs)]
    for q in shapely.get_parts(shapely.intersection(poly, cs)):
        if q.geom_type != 'Polygon' or q.area < .02: continue
        an = [np.array(c.coords)[:-1] for c in (q.exterior, *q.interiors)]; v = np.vstack(an)
        t = earcut.triangulate_float64(v, np.cumsum([len(a) for a in an]).astype(np.uint32)).reshape(-1, 3); a = v[t]
        vira = (a[:, 1, 0] - a[:, 0, 0]) * (a[:, 2, 1] - a[:, 0, 1]) - (a[:, 1, 1] - a[:, 0, 1]) * (a[:, 2, 0] - a[:, 0, 0]) > 0
        V.append(v); T.append(np.where(vira[:, None], t[:, [0, 2, 1]], t) + n); n += len(v)
    return (np.vstack(V), np.vstack(T)) if n else None

# 3. refaz só os quadros tocados: o asfalto ganha da lajota, que ganha da terra, como no mapa inteiro
toca = set() # todo quadro que a rua atravessa, também os que ela cruza em linha reta sem ter vértice dentro
for i in muda:
    b = buf(i); x0, z0, x1, z1 = b.bounds
    toca |= {(a, c) for a in range(int((x0 - X0) // 256), int((x1 - X0) // 256) + 1) for c in range(int((z0 - Z0) // 256), int((z1 - Z0) // 256) + 1) if b.intersects(box(X0 + a * 256, Z0 + c * 256, X0 + a * 256 + 256, Z0 + c * 256 + 256))}
sup = np.frombuffer(gzip.decompress((DADOS / 'surf.bin').read_bytes()), np.uint8).reshape(8192, 8192).copy(); arv = shapely.STRtree(linha); antes = depois = 0
for i, j in sorted(toca):
    q = i, j; quadro = box(X0 + i * 256, Z0 + j * 256, X0 + i * 256 + 256, Z0 + j * 256 + 256); perto = [int(a) for a in arv.query(quadro.buffer(12)) if R[a][0] not in A_PE and not R[a][4]]
    velho = {s: area(NOME[s], q) for s in NOME}; pista = unary_union(list(velho.values())); fica = {s: unary_union([buf(a) for a in perto if R[a][2] == s]) for s in NOME}
    novo, livre = {}, pista
    for s in NOME:
        ganha = unary_union([buf(a) for a in perto if a in muda and muda[a][1] == s]); perde = unary_union([buf(a) for a in perto if a in muda and muda[a][0] == s]).difference(fica[s])
        novo[s] = livre.intersection(unary_union([velho[s].difference(perde), ganha])) if s < 3 else livre; livre = livre.difference(novo[s])
    for s, k in NOME.items():
        antes += len(M[k][q][1]) if q in M[k] else 0; m = corta(novo[s], i, j)
        if m: M[k][q] = m; depois += len(m[1])
        else: M[k].pop(q, None)
    a, b = i * 256, j * 256; p = sup[b:b + 256, a:a + 256]; rua = (p > 0) & (p < 4)
    f = [(g, s) for s in (3, 2, 1) for g in shapely.get_parts(novo[s]) if g.geom_type == 'Polygon' and not g.is_empty]
    r = rasterize(f, (256, 256), transform=Affine(1, 0, X0 + a, 0, 1, Z0 + b)) if f else np.zeros_like(p); p[rua & (r > 0)] = r[rua & (r > 0)]

# 4. grava
blob, idx = bytearray(), {}
def poe(b):
    while len(blob) % 4: blob.append(0)
    o = len(blob); blob.extend(b); return o
for k in ('asf', 'laj', 'ter', 'side', 'foot', 'water'):
    idx[k] = L = []
    for (i, j), (v, t) in M[k].items():
        big = len(v) > 65535; o = poe(np.clip(np.round((v - [X0 + i * 256, Z0 + j * 256] + 1) * 200), 0, 65535).astype('<u2').tobytes()); L.append([i, j, o, len(v), poe(t.astype('<u4' if big else '<u2').tobytes()), t.size, int(big)])
idx['curb'] = [[i, j, poe(B[o:o + n * 8]), n] for i, j, o, n in W['mesh']['curb']]
W['mesh'] = {k: idx[k] for k in W['mesh']}
(DADOS / 'roads.bin').write_bytes(gzip.compress(bytes(blob), 9, mtime=0)); (DADOS / 'surf.bin').write_bytes(gzip.compress(sup.tobytes(), 9, mtime=0))
(DADOS / 'world.json').write_text(json.dumps(W, ensure_ascii=False, separators=(',', ':')))
print(len(muda), 'trechos,', len(toca), 'quadros, triângulos', antes, '->', depois, '| roads.bin', len(B), '->', len(blob))
