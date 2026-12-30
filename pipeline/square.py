import json, base64, gzip, sys, numpy as np, shapely
from pathlib import Path
from shapely.geometry import Polygon, LineString, Point, MultiPolygon, box
from shapely.ops import unary_union
D = Path(__file__).resolve().parent.parent / 'game'
W = json.load(open(D / 'data/world.json')); rd = (D / 'data/roads.bin').read_bytes(); rd = gzip.decompress(rd) if rd[:2] == b'\x1f\x8b' else rd
def read_mesh(k, merge=1):
    T = []
    for i, j, o, nv, o2, ni, big in W['mesh'][k]:
        x0, z0 = W['X0'] + i * 256, W['Z0'] + j * 256
        if x0 > 200 or x0 + 256 < -200 or z0 > 200 or z0 + 256 < -200: continue
        q = (np.frombuffer(rd, np.uint16, nv * 2, o).reshape(-1, 2).astype(float) - 200) / 200 + (x0, z0); I = np.frombuffer(rd, np.uint32 if big else np.uint16, ni, o2).reshape(-1, 3); T += [Polygon(q[t]).buffer(0) for t in I if np.abs(q[t]).max() < 170]
    return unary_union(T).buffer(.02) if merge else T
sidewalk, road = read_mesh('side'), unary_union([read_mesh(k) for k in ('asf', 'laj', 'ter')])
plaza = Polygon(np.array(W['praca']).reshape(-1, 2)).buffer(0)
C, S = np.cos(np.arctan2(38.8, -40)), np.sin(np.arctan2(38.8, -40)); uv = lambda u, v: (13.6 + C * u + S * v, -3.1 - S * u + C * v)
A, T, N = np.array((65.8, -38.5)), np.array((-.7531, -.6579)), np.array((-.6579, .7531)); avenue = lambda s, d: tuple(A + T * s + N * d)
make_polygon = lambda f, l: Polygon([f(*p) for p in l])
PARKING = 8.9; TILE = 12.2
parking = make_polygon(avenue, [(11, 4.4), (14.5, PARKING), (80, PARKING), (83.5, 4.4)])
curbside = make_polygon(avenue, [(-24, 4), (-24, TILE), (96, TILE), (96, 4)])
buildings = {'igreja': None}; built = []
for b in W['bld']:
    x, z = b[3]; a, hx, hz, r = b[4:8]
    if np.hypot(x, z) > 140: continue
    p = Polygon(np.array(b[8]).reshape(-1, 2)) if not r else shapely.affinity.translate(shapely.affinity.rotate(box(-hx, -hz, hx, hz), a, (0, 0), use_radians=True), x, z)
    if b[9] == 'Igreja Matriz': church = p
    elif 'Coberto' in b[9]: covered = p
    elif np.hypot(x + 9.7, z + 78.6) < 3: continue
    else: built.append(p.buffer(.3))
kiosk = Point(-9.7, -78.6).buffer(5)
base = plaza.union(curbside).union(plaza.buffer(3.2).intersection(sidewalk.buffer(1.5))).difference(covered.buffer(.6)).difference(road).buffer(-.8).buffer(.8)
parking = parking.intersection(plaza.buffer(16))
sidewalk = unary_union([t for t in read_mesh('side', 0) if not any(parking.buffer(.15).contains(Point(*(np.array(t.centroid.coords[0]) * (1 - k) + np.array(v) * k))) for v in t.exterior.coords for k in (0, .5, .85))]).buffer(.02)
walkway = lambda w, *p: LineString(p).buffer(w / 2, cap_style=1, join_style=1)
esplanade = make_polygon(uv, [(-17, 1), (15.2, 1), (15.2, 54), (-17, 54)])
paving = [esplanade, walkway(5.6, uv(12, 44), (35, -45), (24, -41.6), (13.5, -41.8), (.8, -41.2)), walkway(4.2, (.8, -41.4), (-2, -34), (-4.5, -26), (-2, -20), (8, -9)), walkway(3.4, (-4, -26.9), (12, -28), (25.1, -29)),
  Point(12.4, -57.5).buffer(5.2), Point(-9.7, -78.6).buffer(3.5), walkway(5, (-9.7, -78.6), (-4, -74.6)), walkway(3, (12.4, -57), (13.5, -41.8)), walkway(3, (12.4, -57), (4, -62), (2, -68), (4.2, -80)), walkway(3, (12.4, -57), (26, -58)),
  walkway(3.2, (-2.4, -20.1), (-35.9, -19.1), (-55.8, -38.9)), walkway(3, (-35.9, -19.1), (-25, -12.3), (-21.1, -8.9), (-18.3, -3.6), (-18, .8), (-19, 2.9), (-21.1, 4.9), (-26.6, 6.3), (-29.7, 5.8), (-64.3, -30.1)),
  walkway(3.2, (-4, -26.9), (-20, -36), (-40.2, -57)), walkway(3.4, (34, -8), (41.3, -11.7), (57.4, -10.1), (74, -2.4)), walkway(3, (57.4, -10.1), (71.6, -21.8), (75, -26)), walkway(3, (47.9, 1.8), (49.9, -5.4), (57.4, -10.1)), walkway(3, (22, 4), (32.4, 8.1), (51.6, 13.5)), walkway(3, (32.4, 8.1), (22.6, 16.7), (19.3, 32.9)), walkway(4, (6, -12.2), (24, 5.5)), walkway(9, (-9, -72), (-3, -71))]
playground = Polygon([(-15, -72), (-2.5, -50.5), (-6.5, -31), (-32.5, -58)]).buffer(-1).buffer(1)
gym = make_polygon(lambda s, d: (-39 + np.cos(-2.319) * s + np.sin(-2.319) * d, -47.5 - np.sin(-2.319) * s + np.cos(-2.319) * d), [(-5.5, -2.4), (5.5, -2.4), (5.5, 2.4), (-5.5, 2.4)])
deck = make_polygon(avenue, [(71.5, 12.35), (80.8, 12.35), (80.8, 16.2), (71.5, 16.2)])
loop = LineString([(-76.3, -17.6), (-23.7, -72.3), (-6.7, -89.4)]).union(LineString([(84.1, -11.1), (28.4, 30.8), (-18.4, 41.6), (-33.9, 24.2), (-76.3, -17.6)]))
tile = curbside.union(loop.buffer(1.25)).union(plaza.buffer(3.2).difference(plaza.buffer(-1.9)).difference(parking)).intersection(base).difference(parking).difference(sidewalk.difference(parking)).difference(church.buffer(.1)).difference(road)
paving = unary_union(paving).intersection(base).difference(tile).difference(parking).difference(sidewalk.difference(parking)).difference(church.buffer(.05)).difference(playground.buffer(.3))
sign = make_polygon(uv, [(-3.2, 42.2), (8.4, 42.2), (9.2, 43.4), (9.2, 47.2), (7.6, 47.9), (-2.6, 47.9), (-3.6, 46.9), (-3.6, 43)]).buffer(-.5).buffer(.5)
paving = paving.difference(sign)
green = base.difference(paving).difference(tile).difference(parking).difference(sidewalk).difference(church.buffer(.4)).difference(playground.buffer(.12)).difference(gym).difference(deck.buffer(.15)).difference(unary_union(built)).difference(Point(12.4, -57.5).buffer(2.95))
green = green.buffer(-1.1).buffer(1.1).buffer(.5).buffer(-.5)
green = [p for p in (green.geoms if hasattr(green, 'geoms') else [green]) if p.area > 7]
rest = base.difference(unary_union(green)).difference(tile).difference(parking).difference(sidewalk).difference(church.buffer(.05)).difference(playground).difference(gym).difference(unary_union(built).buffer(-.25)); paving = rest.buffer(-.02).buffer(.02)
polygons = lambda g: [p for p in (g.geoms if hasattr(g, 'geoms') else [g]) if p.geom_type == 'Polygon' and p.area > .3]
ring = lambda r: [round(float(v), 2) for p in shapely.simplify(shapely.geometry.LineString(r.coords), .035).coords[:-1] for v in p]
export_polygons = lambda g: [[ring(p.exterior), *[ring(q) for q in p.interiors if Polygon(q).area > .2]] for p in polygons(g)]
out = {'piso': export_polygons(paving), 'ladrilho': export_polygons(tile), 'vaga': export_polygons(parking), 'parque': export_polygons(playground), 'ginastica': export_polygons(gym), 'deck': export_polygons(deck), 'verde': export_polygons(MultiPolygon(green)), 'guiaVaga': [round(float(v), 2) for p in [avenue(11, 4.45), *[avenue(s, PARKING) for s in np.linspace(14.5, 80, 34)], avenue(83.5, 4.45)] for v in p]}
ts = lambda k: ',\n'.join(f"  {a}: {json.dumps(v, separators=(',', ':'))}" for a, v in k.items())
(D.parent / 'pipeline/gerador/js/praca_planta.js').write_text('// Gerado por pipeline/square.py. Polígonos em metros [x,z,...], o primeiro anel é o contorno e os outros são furos.\nexport const PLANTA = {\n' + ts(out) + '\n};\n')
print({k: len(v) for k, v in out.items()}, (D.parent / 'pipeline/gerador/js/praca_planta.js').stat().st_size, 'bytes', round(paving.area), 'm2 of paving', round(sum(p.area for p in green)), 'm2 of grass')
if len(sys.argv) > 1:
    from PIL import Image, ImageDraw
    k = 8; I = Image.new('RGB', (190 * k, 170 * k), (60, 60, 60)); d = ImageDraw.Draw(I); f = lambda r: [((x + 90) * k, (z + 110) * k) for x, z in r]
    for g, c in ((road, (70, 70, 74)), (sidewalk, (190, 190, 180)), (parking, (150, 140, 120)), (paving, (165, 155, 140)), (tile, (210, 205, 205)), (MultiPolygon(green), (80, 140, 60)), (playground, (60, 190, 110)), (gym, (200, 100, 90)), (church, (240, 240, 235)), (unary_union(built), (220, 200, 160)), (covered, (120, 120, 160))):
        for p in polygons(g):
            d.polygon(f(p.exterior.coords), fill=c)
            for q in p.interiors: d.polygon(f(q.coords), fill=(255, 0, 255))
    for g in range(-80, 100, 20): d.text(((g + 90) * k, 2), str(g)); d.text((2, (g + 110) * k), str(g))
    I.save(sys.argv[1])
