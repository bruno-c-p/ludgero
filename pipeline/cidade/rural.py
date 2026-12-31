import sys, os, math, json, glob
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from district import *
import aerial
from district_pieces import *
from district_houses import um, flat, FAM, WOODS
from district_fronts import post_fence
from houses import plan
KINDS_R = [(.4, 'madeira', {}), (.4, 'alvenaria', {}), (.2, 'sobrado', {})]; KINDS_T = [(.75, 'alvenaria', {}), (.25, 'sobrado', {})]
PLANK = (0x8a7a66, 0x7b6a58, 0x94836c, 0x6f6458, 0x8c6f56, 0x7d7468); CURTAIN = (0x4d6d8c, 0xb9a657, 0xd9d8d0, 0x5f7f63, 0x8c8f90); OLD = ('fibrovelho', 'fibrovelho', 'fibro', 'velha', 'velha', 'metal')
OUTSIDE = ('footway', 'path', 'steps', 'cycleway')

class Chunk:
    fundo = 0
    def __init__(b): b.W = world_()
_house = District._house

def aviario(p, c, r):
    W, D = c['w'], c['d']; h = 2.9; cx_ = um(r, CURTAIN); cor = um(r, (0xe2dfd4, 0xd4d1c6, 0xc6c2b6)); n = max(2, round(W / 5)); w = W / n; ab = float(um(r, (.35, .6, 1.)))
    def opening():
        p.mat('reboco', cor, 3); p.quad((0, -1.5, 0), (5, -1.5, 0), (5, .55, 0), (0, .55, 0)); p.quad((0, .55, 0), (5, .55, 0), (5, .55, -.12), (0, .55, -.12))
        p.mat('borracha', 0x2a2a27); p.quad((0, .55, -.1), (5, .55, -.1), (5, h, -.1), (0, h, -.1)); t = .55 + (h - .55) * ab; p.mat('enrolar', cx_, 0, 5, 2); p.quad((.1, .5, .02), (4.9, .5, .02), (4.9, t, .02), (.1, t, .02))
        p.mat('concreto', 0xb3afa5); p.cx(-.1, .1, -1.5, h, -.12, .06, 0, 'bct')
    for f in 'af':
        with p.lado(f, 0, W, -D, 0): [p.piece(('avi', cor, cx_, ab), i * w, 0, 0, opening, mv() @ np.diag([w / 5, 1, 1, 1.])) for i in range(n)]
    for f in 'de':
        with p.lado(f, 0, W, -D, 0):
            p.mat('reboco', cor, 3); p.quad((0, p.low, 0), (D, p.low, 0), (D, h, 0), (0, h, 0)); p.mat('enrolar', 0x8b8f91 if r.random() < .5 else 0x6b4a36, 0, 3, 3); p.cx(D / 2 - 1.4, D / 2 + 1.4, .02, 2.5, 0, .06, 0, 'tb')
            if f == 'd': p.mat('borracha', 0x25272a); [p.cx(x - .6, x + .6, .9, 2.1, 0, .1, 0, 'tb') for x in (D * .16, D * .84)]
    p.low > -1.4 or [p.mat('reboco', cor, 3), p.cx(.02, W - .02, p.low, -1.3, -D + .02, -.02, 0, 'cb')]
    covers(p, 'l2', 0, W, -D, 0, h, um(r, ('fibro', 'fibrovelho', 'metal', 'velha')), cor, b=.9); solid(p, 0, W, -D, 0, -1.5, h)
def silo(p, x, z):
    def f(): p.mat('zinco', 0xc6cacb); p.tube([(0, 1.1, 0), (0, 2.2, 0), (0, 4.9, 0), (0, 5.6, 0)], [.18, 1.05, 1.05, .15], 10); p.mat('liso', 0x8f9496); [p.cx(a - .05, a + .05, -1., 2.5, b - .05, b + .05, 0, 'bc') for a in (-.75, .75) for b in (-.75, .75)]
    p.piece(('silo',), x, 0, z, f); solid(p, x - 1, x + 1, z - 1, z + 1, -1, 5.4)
def rancho(p, c, r):
    W, D = c['w'], c['d']; cor = um(r, PLANK); h = float(um(r, (2.6, 3., 3.4) if W * D > 60 else (2.2, 2.4, 2.6))); fr = W < D; tel = um(r, OLD); s = 0
    if W > 9 and r.random() < .5: s = min(4., W * .33)
    x1 = W - s; p.mat('concreto', 0x9b958a); p.cx(.05, x1 - .05, p.low, .12, -D + .05, -.05, 0, 'b'); box_(p, (0, x1, -D, 0, h), cor, {}, um(np.random.default_rng(int(r.integers(9999))), ('tabua', 'tabua', 'tabuad')), y0=.05)
    w = min(3., x1 * .45); X = x1 * float(um(r, (.5, .5, .35))); esc_ = um(r, (0x5c4c3c, 0x4b4238, 0x6f4a38, 0x4f5f52)); p.mat('enrolar', esc_, 1); hp = min(2.4, h - .15); [p.cx(X + a, X + b, .1, hp, 0, .07, 0, 'tb') for a, b in ((-w / 2, -.02), (.02, w / 2))]; p.mat('madeira', 0x5b4a3a); [p.cx(X - w / 2, X + w / 2, y - .07, y + .07, .07, .1, 0, 'tb') for y in (.5, hp - .35)]
    if D > 5:
        with p.lado('e', 0, x1, -D, 0): p.mat('borracha', 0x24211d); [p.cx(x - .45, x + .45, h - 1.2, h - .5, 0, .03, 0, 'tb') for x in np.linspace(0, D, max(1, int(D / 4)) + 2)[1:-1]]
    covers(p, 'f2' if fr and not s else 'l2', 0, x1, -D, 0, h, tel, cor, b=.5, plank=cor if fr and not s else None, edging=0x5b4a3a); solid(p, 0, x1, -D, 0, -1.5, h)
    if s: half(p, x1, W, -D, 0, h - .75, .55, .25, *TEL[tel], cor, 2, 0); [pillar(p, W - .1, z, max(p.low, -2.), h - .7, 0x6b5644, 2) for z in np.linspace(-D + .15, -.15, max(2, round(D / 4) + 1))]; firewood(p, x1 + .5, -D + .6, r)
def aberto(p, c, r):
    W, D = c['w'], c['d']; h = float(um(r, (2.8, 3.2, 3.8))) if W * D > 50 else 2.4; tel = um(r, OLD); cor = um(r, PLANK); nx, nz = max(2, round(W / 4.5) + 1), max(2, round(D / 4.5) + 1)
    for i, x in enumerate(np.linspace(.15, W - .15, nx)):
        for j, z in enumerate(np.linspace(-D + .15, -.15, nz)):
            if i in (0, nx - 1) or j in (0, nz - 1): pillar(p, x, z, max(p.low, -2.5), h, 0x6b5644, 2); solid(p, x - .1, x + .1, z - .1, z + .1, -1, h)
    with p.lado('f', 0, W, -D, 0): p.mat('enrolar', cor, 1); p.cx(.1, W - .1, .1, h * .75, -.06, 0, 0, '')
    solid(p, 0, W, -D, -D + .12, -1, h * .75); covers(p, 'f2' if W < D else 'l2', 0, W, -D, 0, h, tel, cor, b=.6, plank=cor if W < D else None, edging=0x5b4a3a)
    if r.random() < .6: firewood(p, W * .3, -D + .7, r)
    if W > 7 and D > 5 and r.random() < .6: bales(p, W * .7, -D + 1.2)
def firewood(p, x, z, r):
    def f(): p.mat('madeira', 0x8a6f52); [p.cx(-1.2 + i * .3, -.94 + i * .3, y, y + .24, -.35 - (i + k) % 3 * .04, .35, 0, 'b') for k, y in enumerate((.1, .36, .62)) for i in range(8)]
    p.piece(('lenha',), x + 1.2, 0, z, f)
def bales(p, x, z):
    def f(): p.mat('casca', 0xb79a55); [p.cx(a, a + .95, y, y + .45, -.5, .5, .03, 'b') for a, y in ((-1.5, .1), (-.5, .1), (.5, .1), (-1., .56), (0., .56), (-.5, 1.02))]
    p.piece(('fardo',), x, 0, z, f); solid(p, x - 1.4, x + 1.4, z - .5, z + .5, -.5, 1.)
def tiny_(p, c, r):
    W, D = c['w'], c['d']; k = um(r, ('paiol', 'tijolo', 'reboco', 'chiqueiro'), (4, 2, 3, 2 if W > 3 and D > 2.5 else 0)); tel = um(r, OLD)
    if k == 'chiqueiro':
        cor = 0xb3aea2; [muro(p, 0, W, 1., cor, z=z) for z in (-.02, -D + .16)]; p.mat('reboco', cor); [p.cx(x, x + .14, p.low, 1., -D, 0, 0, 'b') for x in (0, W - .14)]; [solid(p, x, x + .14, -D, 0, -1, 1.) for x in (0, W - .14)]; [pillar(p, x, z, .9, 2.3 if z > -1 else 1.95, 0x6b5644, 2) for x in (.1, W - .1) for z in (-.1, -D + .1)]; half(p, 0, W, -D, 0, 1.95, .4, .3, *TEL[tel], cor, -1 if 0 else 1, 0); return
    cor = um(r, PLANK) if k == 'paiol' else 0xa87a62 if k == 'tijolo' else um(r, (0xd8d3c4, 0xc9c6bb, 0xb9c4bb, 0xd9c7a4)); h = 2.2
    box_(p, (0, W, -D, 0, h), cor, {}, dict(paiol='tabua', tijolo='tijolo').get(k, 'reboco')); x = W * float(um(r, (.35, .5, .65))); p.mat('enrolar', um(r, (0x5c4c3c, 0x4f5f52, 0x77604a)), 1); p.cx(x - .42, x + .42, .05, 1.95, 0, .05, 0, 'tb')
    if r.random() < .5: covers(p, 'meia', 0, W, -D, 0, h, tel, cor)
    else: covers(p, 'f2' if W <= D else 'l2', 0, W, -D, 0, h, tel, cor, b=.35, edging=0x5b4a3a)
    solid(p, 0, W, -D, 0, -1.5, h)
def dirt_yard(p, l, c, r, free):
    L = p.L; z0 = -p.D; p.ground = lambda x, z: world_().H(*l.q(x, z)); a = c['q0']; b = c['q1']
    def handrail_run(x0, x1, z):
        s = np.arange(x0, x1, 1.3); ok = [free(x, z, .8) for x in s]; m, begin = (0, 0), None
        for i, k in enumerate([*ok, False]):
            if k and begin is None: begin = i
            if not k and begin is not None: m = max(m, (i - begin, begin)); begin = None
        return (s[m[1]], s[m[1] + m[0] - 1]) if m[0] > 3 else None
    if r.random() < .62:
        g = handrail_run(.5, L - .5, -.4)
        if g and g[1] - g[0] > 9: m = (a + b) / 2 + float(r.uniform(-4, 4)); [post_fence(p, float(u), float(v), -.4) for u, v in ((g[0], min(g[1], m - 1.8)), (max(g[0], m + 1.8), g[1])) if v - u > 3]
        elif g: post_fence(p, float(g[0]), float(g[1]), -.4)
    n = 0
    for t in r.permutation(('bana', 'ligustro', 'mata2', 'arb', 'jeriva', 'rua', 'extremosa', 'bana')):
        x, z = float(r.uniform(1.5, L - 1.5)), float(r.uniform(z0 + 1.5, -2.))
        if free(x, z, 2.6) and n < int(r.integers(2, 4)): plan(p, str(t), x, z, round(float(r.uniform(.65, 1.05)), 2), 1); n += 1
    def locate(w, d): return next(((x, z) for x, z in zip(r.uniform(1, L - w - 1, 9), r.uniform(z0 + d + .5, -2.5, 9)) if all(free(x + i, z - j, .5) for i in (0, w / 2, w) for j in (0, d))), None)
    if r.random() < .5 and (q := locate(6, 3.6)):
        for j in range(3): p.mat('concreto', 0x6d5540); y = float(p.ground(q[0] + 3, q[1] - j * 1.3) - p.ground(q[0] + 3, q[1])); p.cx(q[0], q[0] + 6, -.3, .16, q[1] - j * 1.3 - .8, q[1] - j * 1.3, 0, 'b'); [grass(p, float(q[0] + i), float(q[1] - j * 1.3 - .4), .45, k + j) for k, i in enumerate(np.arange(.6, 6, 1.6))]
    if r.random() < .55 and (q := locate(3.6, .6)): clothesline(p, float(q[0]), float(q[1]))
    for x, t in ((a - .7, 'hortensia'), (b + .7, 'azaleia'), (a + 1, 'touceira')):
        if r.random() < .6 and free(x, c['z'] + .8, .2): bush(p, float(x), float(c['z'] + .8), .9, 0xc9607c if t == 'azaleia' else 0x8f9fc4 if t == 'hortensia' else None, 1)

class Farm:
    def __init__(b, nome, C, seed=1, skip_list=(), squeeze=False, yards=True, town=False):
        b.nome, b.W, b.seed, b.outside, b.squeeze = nome, world_(), seed, set(skip_list), squeeze; b.points = C; b.yards, b.town = yards, town
    def hits(b, P, G):
        g = Polygon(P).buffer(0); return g.area < 5 or any(segment_distance(q, v['P']) < v['w'] / 2 + (v['cal'][0] if v['c'] not in ('service', 'track', 'unknown') and b.W.surf(*q) == 4 else 0) + .1 for v in b.V for q in [*P, P.mean(0)]) or any(y1 > 1 and g.intersection(Polygon(q).buffer(0)).area > 1 for _, q, y0, y1 in b.sol) or any(g.intersection(o['g']).area > 1 for o in G)
    def shrink(b, P, G):
        m = np.array(Polygon(P).minimum_rotated_rectangle.exterior.coords)[:4]; e = np.array([m[1] - m[0], m[3] - m[0]]); L = np.linalg.norm(e, axis=1); e = e / L[:, None]; t = (P - m[0]) @ e.T; F = (1, .97, .94, .9, .85, .8, .74, .68, .62)
        for fx, fz in sorted(((x, z) for x in F for z in F if x * z >= .6), key=lambda f: -f[0] * f[1]):
            for ax in ((0, .5, 1) if fx < 1 else (0,)):
                for az in ((0, .5, 1) if fz < 1 else (0,)):
                    q = m[0] + (t * (fx, fz) + L * (1 - fx, 1 - fz) * (ax, az)) @ e
                    if not b.hits(q, G): return q
    def fit(b, l, o, r):
        P, others = o['P'], [t for t in b.placed if t is not o]
        for _ in range(8):
            c = _house(b, l, P, r); q = [[c['a'] + c['u'] * x + c['v'] * z for x, z in ((k[0], k[2]), (k[1], k[2]), (k[1], k[3]), (k[0], k[3]))] for k in c['corpos'] or [(0, c['w'], -c['d'], 0)]]
            if not any(b.hits(np.array(k), others) for k in q): return c
            P = P.mean(0) + (P - P.mean(0)) * .92
    def build(b):
        W = b.W; B = np.array([x[3] for x in W.b], float); ids = [int(np.hypot(*(B - q).T).argmin()) for q in b.points]; ct = B[ids].mean(0); T, R, sol = recorded(b.nome); b.sol = [s for s in sol if abs(s[1][0] - ct).max() < 260]; V = [v for v in W.roads if len(v['P']) > 1 and v['c'] not in OUTSIDE and np.abs(v['P'] - ct).max(1).min() < 900 and segment_distance(ct, v['P']) < 420]; b.V = V; O = []; tira = []; G = []; fant = None
        for i in ids:
            P = W.plan(W.b[i]); g = Polygon(P).buffer(0)
            if b.hits(P, G):
                if sum(g.intersection(Polygon(q).buffer(0)).area for _, q, y0, y1 in b.sol if y1 > 1) > .3 * g.area: tira.append(i); continue
                if not b.squeeze or g.area < 5: continue
                P = b.shrink(P, G)
                if P is None: continue
                g = Polygon(P).buffer(0)
            q = P.mean(0); v = min(V, key=lambda v: segment_distance(q, v['P']), default=None); m = np.array(g.minimum_rotated_rectangle.exterior.coords); e = sorted((float(np.hypot(*(m[1] - m[0]))), float(np.hypot(*(m[2] - m[1])))))
            G.append(dict(i=i, id=original_id(i), P=P, g=g, q=q, r=W.b[i], c=e[0], L=e[1], A=g.area, est=segment_distance(q, v['P']) if v else 99, v=v))
        for o in G:
            neighbors = [t for t in G if np.hypot(*(t['q'] - o['q'])) < 42]; K = lambda t: 48 < t['A'] < 270 and t['L'] < 26 and t['c'] > 5; o['casa'] = K(o) and all(t is o or not K(t) or (abs(t['A'] - 120) + t['est'] * 1.5, t['id']) > (abs(o['A'] - 120) + o['est'] * 1.5, o['id']) for t in neighbors)
        b.placed = G
        for n, o in enumerate(sorted(G, key=lambda o: not o['casa'])):
            r = np.random.default_rng([b.seed, o['id']]); lengthwise_ = o['L'] > 42 and 7 < o['c'] < 20; A = o['A']; ret = A > .8 * o['c'] * o['L']
            if o['casa'] or 45 < A < 190 and o['L'] < 24 and o['c'] > 5 and r.random() < .5: k = 'casa'
            elif lengthwise_: k = 'aviario'
            elif A < 34: k = 'miudo'
            elif A < 170 or A < 330 and r.random() < .45: k = 'rancho' if r.random() < .68 else 'aberto'
            else: k = 'galpao'
            if not ret and k not in ('casa', 'miudo'): k = 'galpao'
            if b.town and k in ('rancho', 'aberto', 'aviario'): k = 'casa' if A < 260 and o['c'] > 5 else 'galpao' if A > 60 else 'miudo'
            f = None
            if o['v'] is not None: P = o['v']['P']; a = P[:-1]; d = P[1:] - a; t = np.clip(((o['q'] - a) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9), 0, 1); q = a + d * t[:, None]; f = q[np.linalg.norm(q - o['q'], axis=1).argmin()] - o['q']
            if f is None or np.linalg.norm(f) < 1: f = np.array([0., 1.])
            f = f / np.linalg.norm(f); m = np.array(o['g'].minimum_rotated_rectangle.exterior.coords); e = max((m[1] - m[0], m[2] - m[1]), key=np.linalg.norm); e = e / np.linalg.norm(e)
            if k == 'aviario' or k == 'galpao' and o['L'] > 1.6 * o['c']: s = np.array([-e[1], e[0]]); f = s if s @ f > 0 else -s
            l = Lot(); l.lado, l.k, l.g, l.n, l.f, l.larger, l.id = 'e', 1, 0, 0, None, 1, str(o['id']); u = np.array([f[1], -f[0]]); l.u, l.v = u, f; l.L = 400.; l.a = o['q'] - u * 200 + f * 200; l.b = l.a + u * 400; l.w = lambda x, z, l=l: l.a + l.u * x + l.v * z; l.lo = lambda q, l=l: (float((np.asarray(q) - l.a) @ l.u), float((np.asarray(q) - l.a) @ l.v)); l.H = lambda x, z, l=l: W.H(*l.w(x, z)); l.b_ = b
            l.fz = dict(muro='nenhum', portao='nenhum'); l.fonte = 'deduzida'; l.r = []; l.backs = []; c = (_house if b.yards else b.fit)(*((b, l, o['P']) if b.yards else (l, o)), dict(fl=min(2, o['r'][1]) if k == 'casa' else 1, tipo=o['r'][0], i=o['i']))
            if c is None: o['k'] = None; continue
            l.casas = [c]; l.D = 400; l.occupies = []
            if k in ('aviario', 'rancho', 'aberto', 'miudo'): c['corpos'] = None
            if k == 'galpao': l.fz.update(tipo='galpao', alt=float(um(r, (4.2, 4.8, 5.4) if A < 500 else (5.2, 6., 6.8))), telhado='l2' if c['w'] > c['d'] else 'f2', tel=um(r, ('metal', 'fibro', 'fibrovelho', 'metal', 'metalbranco')), letreiro=None, volume='reto')
            o['k'] = k; o['l'] = l; o['cs'] = c; T_ = KINDS_T if b.town else KINDS_R
            if k == 'casa': l.fz.update(telhado=um(r, ('f2', 'l2', '4a'), (3, 4, 4)), tel=um(r, ('velha', 'nova', 'escura', 'fibrovelho', 'fibro', 'bege'), (5, 3, 3, 2, 1, 1)), garagem=um(r, ('nao', 'aberta', 'porta'), (3, 2, 1)))
            for t in range(60):
                l.e = choose(r, l, T_, 0., t); l.e['x'] = [x for x in l.e['x'] if x not in ('lixeira', 'medidor')]; l.e['letreiro'] = None
                if k != 'casa' or l.e['fam'] not in ('laranja', 'chumbo', 'tijolo') and not any(q is not o and q.get('k') == 'casa' and np.hypot(*(q['q'] - o['q'])) < 90 and (signature(q['l'].e) == signature(l.e) or q['l'].e['fam'] == l.e['fam']) for q in G if 'l' in q): break
            if k in ('casa', 'galpao'): aerial.adjust(l, o['i'], lambda r: choose(r, l, T_, 0., 0)); l.e['letreiro'] = None; l.e['x'] = [x for x in l.e['x'] if x not in ('lixeira', 'medidor')]
            if k == 'galpao': District._separate(b, l)
            r2 = lambda q: [round(float(v), 3) for v in q]; fn = dict(aviario=aviario, rancho=rancho, aberto=aberto, miudo=tiny_).get(k); sd = int(r.integers(1 << 30)); tira.append(o['i'])
            for j, c_ in enumerate(l.casas): O.append(dict(nome=f"{k} {o['id']}" + (f'x{j}' if j else ''), a=r2(c_['a']), b=r2(c_['b']), L=c_['w'], D=c_['d'], low=c_['low'], alt=c_['alt'], fonte='deduzida', fn=(lambda p, l=l, c=c_, fn=fn, sd=sd, j=j: (fn(p, c, np.random.default_rng(sd)), trim_(p)) if fn else assemble_house(p, l, c, j))))
        G = [o for o in G if o['k']]; b.G = G
        Qs = [np.array([o['cs']['a'], o['cs']['b'], o['cs']['b'] - o['cs']['v'] * o['cs']['d'], o['cs']['a'] - o['cs']['v'] * o['cs']['d']]) for o in G]; all_buildings = [Polygon(W.plan(x)).buffer(0) for x in W.b if abs(x[3][0] - ct[0]) < 220 and abs(x[3][1] - ct[1]) < 220]; all_buildings += [Polygon(q).buffer(0) for q in Qs]; all_buildings += [Polygon(q).buffer(0) for q in R if abs(q[0] - ct).max() < 220]
        from shapely.geometry import Point
        def loose(x, z, g): q = np.array([x, z]); return W.surf(x, z) not in (1, 2, 4, 6) and not any(t.distance(Point(q)) < g for t in all_buildings) and not any(segment_distance(q, v['P']) < v['w'] / 2 + max(v['cal'][0] if v['c'] not in ('service', 'track') else 0, .6) + g * .4 for v in V)
        stations = []
        for o in G:
            c = o['cs']; r = np.random.default_rng([b.seed, o['id'], 7]); u, v = c['u'], c['v']; m = [float(r.uniform(3, 9)), float(r.uniform(3, 9))]; fr = float(np.clip(o['est'] - c['d'] / 2 - (o['v']['w'] / 2 + 3 if o['v'] else 0), 4, 9)); A = c['a'] - u * m[0] + v * fr; L = c['w'] + sum(m); D = c['d'] + fr + float(r.uniform(5, 9))
            if o['k'] == 'casa' and b.yards:
                q = Lot(); q.q = lambda x, z, A=A, u=u, v=v: A + u * x + v * z
                O.append(dict(nome=f"terreiro {o['id']}", a=[round(float(t), 3) for t in A], b=[round(float(t), 3) for t in A + u * L], L=L, D=D, cola=1, fonte='deduzida', fn=lambda p, q=q, c=dict(q0=m[0], q1=m[0] + c['w'], z=-fr), sd=int(r.integers(1 << 30)): (dirt_yard(p, q, c, np.random.default_rng(sd), lambda x, z, g, q=q: loose(*q.q(x, z), g)), trim_(p, p.ground))))
            if o['k'] == 'aviario':
                s = [x for x in (-1.6, c['w'] + 1.6) if loose(*(c['a'] + u * x - v * 2), 1.15)]
                if s: A = c['a'] + u * (s[0] - 1.5) - v * .5; O.append(dict(nome=f"silo {o['id']}", a=[round(float(t), 3) for t in A], b=[round(float(t), 3) for t in A + u * 3], L=3., D=3., cola=1, fonte='deduzida', fn=lambda p: silo(p, 1.5, -1.5)))
        O = [o for o in O if o['nome'] not in b.outside]; b.obras = O; b.tira = tira
        return [[round(v, 1) for v in W.b[i][3]] for i in tira], O

def planeja(lado=330.):
    from scipy.cluster.hierarchy import fcluster, linkage
    W = world_(); T = np.array([t[:2] for q in json.load(open(GAME + 'arv/q/lista.json')) if q and not q['nome'].startswith('b_sitio') for t in q['tira']]); B = np.array([b[3] for b in W.b], float); I = np.array([i for i, p in enumerate(B) if np.hypot(*(T - p).T).min() > 2.5 and np.hypot(p[0] - 60, p[1]) > 260]); c = fcluster(linkage(B[I], 'complete'), lado, 'distance'); C = [I[c == k] for k in np.unique(c)]; C.sort(key=lambda g: float(np.hypot(*B[g].mean(0))))
    for n, g in enumerate(C, 1): open(f'q_b_sitio{n}.py', 'w').write(f'from rural import *\nS = Farm(__name__, {[[round(float(v), 1) for v in B[i]] for i in g]}, seed={n})\nREMOVED, WORKS = S.build()\n')
    print(len(C), 'farms', len(I), 'buildings')
def rest_(lado=300.):
    from scipy.cluster.hierarchy import fcluster, linkage
    W = world_(); T = np.array([t[:2] for q in json.load(open(GAME + 'arv/q/lista.json')) if q and not q['nome'].startswith('b_resto') for t in q['tira']]); B = np.array([b[3] for b in W.b], float); I = np.array([i for i, p in enumerate(B) if np.hypot(*(T - p).T).min() > 2.5 and np.hypot(p[0] - 60, p[1]) > 260]); c = fcluster(linkage(B[I], 'complete'), lado, 'distance'); C = [I[c == k] for k in np.unique(c)]; C.sort(key=lambda g: float(np.hypot(*B[g].mean(0))))
    for n, g in enumerate(C, 1): open(f'q_b_resto{n}.py', 'w').write(f'from rural import *\nS = Farm(__name__, {[[round(float(v), 1) for v in B[i]] for i in g]}, seed={n + 500}, squeeze=True)\nREMOVED, WORKS = S.build()\n')
    print(len(C), 'groups', len(I), 'buildings')
def check_all(nome):
    import importlib; Q = importlib.import_module(nome); S = Q.S; W = S.W; A = []; C = []; tri = vert = 0
    for o in Q.WORKS:
        p = Building(o['nome'], o['L'], o['D'], o.get('low', -1.8), 1); o['fn'](p); a = np.array(o['a']); u = (np.array(o['b']) - a) / o['L']; v = np.array([-u[1], u[0]]); k = lambda m: len(np.concatenate(m.F)) if m.F else 0; tri += k(p.casca) + sum(k(m) * len(p.uses[q]) for q, m in p.pieces.items()); vert += sum(map(len, p.casca.P)) + sum(sum(map(len, m.P)) * len(p.uses[q]) for q, m in p.pieces.items())
        for s in p.solidos:
            q = np.array([a + u * x + v * z for x, z in ((s[0], s[2]), (s[1], s[2]), (s[1], s[3]), (s[0], s[3]))]); g = Polygon(q).buffer(0)
            if s[5] > .3 and any(segment_distance(t, w['P']) < w['w'] / 2 for t in [*q, q.mean(0)] for w in S.V): A.append(('on the road', o['nome']))
            if g.area > 2 and s[5] > 1.5:
                [A.append(('overlapping', o['nome'], n, round(g.intersection(h).area, 1))) for n, h in C if n.split('x')[0] != o['nome'].split('x')[0] and g.intersection(h).area > 1]; C.append((o['nome'], g)); [A.append(('over the block', o['nome'], n)) for n, h, y0, y1 in S.sol if y1 > 1 and g.intersection(Polygon(h).buffer(0)).area > 1]
    print(json.dumps(dict(q=nome, casas=len(Q.REMOVED), pedidas=len(S.points), tri=int(tri), vert=int(vert), avisos=A[:6]), ensure_ascii=False), flush=True); return A
def generate(names):
    import subprocess
    for n in names:
        try: A = check_all(n)
        except Exception as e: print(json.dumps(dict(q=n, erro=repr(e)[:200])), flush=True); continue
        if A: s = open(n + '.py').read(); outside = sorted({a[1] for a in A}); open(n + '.py', 'w').write(s.replace(')\nREMOVED', f', skip_list={outside!r})\nREMOVED', 1) if ', skip_list=' not in s else s)
        q = subprocess.run([sys.executable, 'assemble.py', n], capture_output=True, text=True, env=dict(os.environ, SEMLISTA='1')); print(json.dumps(dict(q=n, monta=(q.stdout.strip().split('\n') or [''])[-1] if not q.returncode else q.stderr[-300:], falhou=q.returncode), ensure_ascii=False), flush=True)
if __name__ == '__main__': planeja(*map(float, sys.argv[2:])) if sys.argv[1] == 'planeja' else rest_() if sys.argv[1] == 'resto' else generate(sys.argv[2:]) if sys.argv[1] == 'gera' else [check_all(n) for n in sys.argv[2:]]
