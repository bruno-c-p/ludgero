import glob, math, os
import numpy as np
from scipy.cluster.hierarchy import fcluster, linkage
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
from district import GAME, HERE, world_
from district_pieces import solid

COMUM, REACH, MARGIN, CLEAR, SMALLEST = 1, 700, 1.5, 2, 12
WHITE, CONCRETE = 0xf4f4f4, 0xa9a59b


def outline(p):
    return Polygon(list(zip(p[::2], p[1::2]))).buffer(0)


def rectangle(c, u, hx, hz):
    v = np.array([-u[1], u[0]])
    return Polygon([c + u * x * hx + v * z * hz for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1))])


def obstacles():
    from gaps import block_works, corners
    W, bodies, claimed = world_(), [], set()
    for f in glob.glob(f'{GAME}arv/q/*.bin'):
        name = os.path.basename(f)[:-4]
        if name.startswith('z_pitch'):
            continue
        block = block_works(name)
        claimed |= {tuple(t) for t in block['tira']}
        for o in block['obras']:
            bodies += [Polygon(corners(o, *s[:4])).buffer(.3) for s in o['solidos'] if s[5] > .5]
    bodies += [Polygon(W.plan(b)).buffer(.3) for b in W.b if b[0] != 6 and tuple(round(v, 1) for v in b[3]) not in claimed]
    for r in W.roads:
        if len(r['P']) > 1 and r['c'] not in ('footway', 'path', 'steps', 'cycleway'):
            from shapely.geometry import LineString
            bodies.append(LineString(r['P']).buffer(r['w'] / 2 + max(r['cal'])))
    return bodies


def fit(area, bodies, tree):
    near = [bodies[k] for k in tree.query(area)]
    free = area.buffer(.5).difference(unary_union(near)) if near else area.buffer(.5)
    m = np.array(area.minimum_rotated_rectangle.exterior.coords)
    sides = sorted((m[1] - m[0], m[2] - m[1]), key=np.linalg.norm)
    u, hx, hz = sides[1] / np.linalg.norm(sides[1]), np.linalg.norm(sides[1]) / 2, np.linalg.norm(sides[0]) / 2
    v, middle, best = np.array([-u[1], u[0]]), m[:4].mean(0), None
    if hx < SMALLEST:
        return None
    for sx in np.arange(1, .39, -.05):
        for sz in np.arange(1, .39, -.05):
            w, d = hx * sx, hz * sz
            if w < 9 or d < 5 or d > w or w > d * 2.4 or best and w * d <= best[0]:
                continue
            for a in np.linspace(-1, 1, 5):
                for b in np.linspace(-1, 1, 5):
                    c = middle + u * a * (hx - w) + v * b * (hz - d)
                    if free.contains(rectangle(c, u, w, d)):
                        best = (w * d, c, u, w, d)
                        break
                else:
                    continue
                break
    return best and best[1:]


def fields():
    town = world_().w['north']['z']
    parks = [(kind, outline(p)) for _, kind, p in world_().w['parks'] if kind in ('pitch', 'stadium') and min(p[1::2]) > town]
    pitches, stadiums, bodies = [p for k, p in parks if k == 'pitch'], [p for k, p in parks if k == 'stadium'], obstacles()
    tree, found = STRtree(bodies), []
    for p in pitches:
        r = fit(p, bodies, tree)
        if r:
            found.append((*r, stand(r, stadiums, bodies, tree)))
    return found


def stand(field, stadiums, bodies, tree):
    c, u, hx, hz = field
    v, length = np.array([-u[1], u[0]]), min(32, hx * 1.2)
    for s in stadiums:
        if not s.buffer(6).contains(rectangle(c, u, hx * .5, hz * .5)):
            continue
        for side in (1, -1):
            for gap in (3, 5, 7, 10, 14):
                r = rectangle(c + v * side * (hz + gap + 1.6), u, length / 2, 1.6)
                if not any(bodies[k].intersects(r) for k in tree.query(r)):
                    return [side, gap, float(length)]
    return None


def line(p, x0, x1, z0, z1):
    n = max(1, math.ceil(max(x1 - x0, z1 - z0) / 4))
    for i in range(n):
        a, b = i / n, (i + 1) / n
        x, X, z, Z = (x0 + (x1 - x0) * a, x0 + (x1 - x0) * b, z0, z1) if x1 - x0 > z1 - z0 else (x0, x1, z0 + (z1 - z0) * a, z0 + (z1 - z0) * b)
        p.quad((x, .07, Z), (X, .07, Z), (X, .07, z), (x, .07, z))


def draw_field(p, hx, hz):
    w, x, z, cx, cz = .06, hx - MARGIN, hz - MARGIN, hx, -hz
    p.mat('caiado', WHITE)
    for s in (-1, 1):
        line(p, cx - x, cx + x, cz + s * z - w, cz + s * z + w)
        line(p, cx + s * x - w, cx + s * x + w, cz - z, cz + z)
    line(p, cx - w, cx + w, cz - z, cz + z)
    r, t = min(9, z * .3), np.linspace(0, 2 * math.pi, 25)
    for a, b in zip(t, t[1:]):
        q = [(cx + math.cos(k) * e, .07, cz + math.sin(k) * e) for k, e in ((a, r - w), (b, r - w), (b, r + w), (a, r + w))]
        p.quad(q[3], q[2], q[1], q[0])
    half, height = (3.66, 2.44) if hx > 35 else (1.6, 2)
    for s in (-1, 1):
        g, inner = cx + s * x, cx + s * (x - half * 2)
        p.mat('caiado', WHITE)
        for k in (-1, 1):
            line(p, min(g, inner), max(g, inner), cz + k * half * 2.4 - w, cz + k * half * 2.4 + w)
        line(p, inner - w, inner + w, cz - half * 2.4, cz + half * 2.4)
        p.mat('liso', 0xffffff)
        for k in (-1, 1):
            p.cx(g - w, g + w, -.2, height, cz + k * half - w, cz + k * half + w, 0, 'b')
            solid(p, g - w, g + w, cz + k * half - w, cz + k * half + w, -.5, height)
        p.cx(g - w, g + w, height, height + w * 2, cz - half - w, cz + half + w, 0, '')


def draw_stand(p):
    p.mat('concreto', CONCRETE)
    for i in range(4):
        z = -p.D + i * .8
        p.cx(0, p.L, -.6, .4 * (4 - i), z, z + .8, 0, 'b')
        solid(p, 0, p.L, z, z + .8, -.6, .4 * (4 - i))


def field_works(L):
    works = []
    for n, (c, u, hx, hz, seats) in enumerate(L):
        c, u = np.array(c, float), np.array(u, float)
        u /= np.linalg.norm(u)
        v = np.array([-u[1], u[0]])
        r3 = lambda q: [round(float(k), 3) for k in q]
        a = c - u * hx + v * hz
        works.append(dict(nome=f'campo {n}', a=r3(a), b=r3(a + u * 2 * hx), L=2 * hx, D=2 * hz, cola=1, fonte='mapa', fn=lambda p, hx=hx, hz=hz: draw_field(p, hx, hz)))
        if seats:
            side, gap, length = seats
            e, o = (-u, -v) if side > 0 else (u, v)
            a = c - o * (hz + gap) - e * length / 2
            works.append(dict(nome=f'arquibancada {n}', a=r3(a), b=r3(a + e * length), L=length, D=3.2, cola=1, fonte='mapa', fn=draw_stand))
    return [], works


def write():
    F = fields()
    for f in glob.glob(f'{HERE}/q_z_pitch*.py'):
        os.remove(f)
    groups = fcluster(linkage(np.array([f[0] for f in F]), 'complete'), REACH, 'distance')
    r2 = lambda q: [round(float(k), 4) for k in q]
    for n, g in enumerate(sorted(np.unique(groups)), 1):
        L = [(r2(c), r2(u), round(float(hx), 2), round(float(hz), 2), s) for (c, u, hx, hz, s), k in zip(F, groups) if k == g]
        open(f'{HERE}/q_z_pitch{n}.py', 'w').write(f'from pitches import *\nfrom district import *\nREMOVED, WORKS = field_works({L})\n')
    rows = ''.join('    [' + ', '.join(f'{float(k):.3f}' for k in (*c, *u, hx + CLEAR, hz + CLEAR)) + '],\n' for c, u, hx, hz, _ in F)
    open(f'{HERE}/../../blood/jogo/pitches.blood', 'w').write(f'''namespace jogo

pub const PITCHES: [[f32; 6]; {len(F)}] = [
{rows}]

pub fn on_pitch(x: f32, z: f32) -> bool {{
    for p in PITCHES {{
        let dx = x - p[0]
        let dz = z - p[1]
        if modulo(dx * p[2] + dz * p[3]) < p[4] && modulo(dz * p[2] - dx * p[3]) < p[5] {{ return true }}
    }}
    false
}}
''')
    print(len(F), 'fields in', len(np.unique(groups)), 'blocks,', sum(bool(f[4]) for f in F), 'with a stand')
    for c, u, hx, hz, s in F:
        print('  ', np.round(c), 'half', round(hx, 1), round(hz, 1), 'stand' if s else '')


if __name__ == '__main__':
    write()
