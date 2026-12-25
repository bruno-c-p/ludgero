# Igreja Matriz por fora, nas medidas e na origem local de pipeline/gerador/js/matriz.js: x = direita de quem olha da praça, y = 0 no piso, z = para a avenida.
# Uso: python igreja.py PASTA_TEXTURAS SAIDA. Sai igreja.glb com nós igreja_{perto,medio}_{pedra,massa,vitral}. O vão da porta fica livre.
import bpy, bmesh, sys, json, math, numpy as np
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
sys.path.insert(0, __file__.rsplit('/', 1)[0]); from saida import material
tex, out = sys.argv[1:3]; J = json.load(open(f'{tex}/igreja.json')); EI = np.eye(4); TAU = 2 * math.pi; LP = 2.6; BAIXO = -4.5
norm = lambda v: v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9); lerp = lambda a, b, t: a + (b - a) * t
def mv(x=0, y=0, z=0, rx=0, ry=0, rz=0): return np.array(Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry, 4, 'Y') @ Matrix.Rotation(rx, 4, 'X') @ Matrix.Rotation(rz, 4, 'Z'))
def corta(P, n, c):  # corta polígono convexo pelo semiplano n.p <= c
    o = []
    for i in range(len(P)):
        a, b = P[i], P[(i + 1) % len(P)]; da, db = n @ a - c, n @ b - c
        if da <= 1e-9: o.append(a)
        if (da < -1e-9 and db > 1e-9) or (da > 1e-9 and db < -1e-9): o.append(a + (b - a) * da / (da - db))
    return o
def semi(P):  # lados de polígono convexo anti-horário
    r = []
    for a, b in zip(P, np.roll(P, -1, 0)):
        d = b - a; l = np.hypot(*d)
        if l > 1e-6: n = np.array([d[1], -d[0]]) / l; r.append((n, n @ a))
    return r
class Igreja:
    def __init__(s, q): s.q = q; s.rb = .010; s.m = [EI]; s.R = np.random.default_rng(6); s.P = {k: [[], [], [], 0] for k in ('pedra', 'massa', 'vitral')}
    def com(s, m, f): s.m.append(s.m[-1] @ m); f(); s.m.pop()
    def poe(s, mat, v, f, uv):  # uv por canto de face
        g = s.P[mat]; M = s.m[-1]; v = np.asarray(v, float); g[0].append(v @ M[:3, :3].T + M[:3, 3]); g[1] += [tuple(i + g[3] for i in q) for q in f]; g[2] += [c for q in uv for c in q]; g[3] += len(v)
    def uvf(s, fx, u, t):  # u em metros, t de 0 (embaixo) a 1 (em cima) na faixa
        F = J[fx]; return (u / F['P'], F['v0'] + F['dv'] * (.012 + .976 * min(1, max(0, t))))
    def face(s, pts, fora, fx, u=None, t=None, tam=None):  # face virada para 'fora'; sem u/t, projeta no lado comprido
        p = np.asarray(pts, float); n = np.zeros(3)
        for i in range(1, len(p) - 1): n += np.cross(p[i] - p[0], p[i + 1] - p[0])
        if u is None:
            a = np.eye(3)[[(0, 2, 1), (1, 2, 0), (0, 1, 2)][int(np.argmax(np.abs(n)))][:2], :] if 0 else None; k = int(np.argmax(np.abs(n))); e = [i for i in (0, 1, 2) if i != k]; L = np.ptp(p, 0)[e]
            if L[1] > L[0]: e = e[::-1]; L = L[::-1]
            o = s.R.random() * J[fx]['P'] if tam is None else tam; H = max(L[1], J[fx]['H'], 1e-6); f0 = s.R.random() * (1 - L[1] / H); lo = p.min(0); u = p[:, e[0]] - lo[e[0]] + o; t = (p[:, e[1]] - lo[e[1]]) / H + f0
        uv = [s.uvf(fx, a, b) for a, b in zip(u, t)]; i = list(range(len(p)))
        if n @ np.asarray(fora, float) < 0: i = i[::-1]
        s.poe('massa', p, [i], [[uv[k] for k in i]])
    def malha(s, V, F, fx, UV): s.poe('massa', V, F, [[s.uvf(fx, *UV[i]) for i in q] for q in F])
    def cx(s, x0, x1, y0, y1, z0, z1, fx, r=.012, gota=0):  # caixa de quina arredondada
        x0, x1 = sorted((x0, x1)); z0, z1 = sorted((z0, z1)); w, h, d = x1 - x0, y1 - y0, z1 - z0
        if not s.q and sorted((w, h, d))[1] < .10: return  # de longe não aparece
        b = bmesh.new(); bmesh.ops.create_cube(b, size=1); bmesh.ops.scale(b, vec=(w, h, d), verts=b.verts); r = min(r, min(w, h, d) * .4)
        if s.q and r >= s.rb: bmesh.ops.bevel(b, geom=b.edges[:], offset=r, segments=1 if r < .025 else 2, profile=.5, affect='EDGES', clamp_overlap=True)
        c = np.array([(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2]); b.verts.index_update(); V = np.array([v.co[:] for v in b.verts]) + c; lo = V.min(0); L = np.ptp(V, 0); F, U = [], []; o = s.R.random(3) * J[fx]['P']; f0 = s.R.random(3)
        for q in b.faces:
            n = np.abs(np.array(q.normal[:])); k = int(np.argmax(n)); e = [i for i in (0, 1, 2) if i != k]
            if gota and k != 1: e = [e[0] if e[0] != 1 else e[1], 1]
            elif L[e[1]] > L[e[0]]: e = e[::-1]
            H = max(L[e[1]], J[fx]['H'], 1e-6); f = 1 - L[e[1]] / H if gota and k != 1 else f0[k] * (1 - L[e[1]] / H); i = [v.index for v in q.verts]; F.append(i); U.append([s.uvf(fx, V[j][e[0]] - lo[e[0]] + o[k], (V[j][e[1]] - lo[e[1]]) / H + f) for j in i])
        b.free(); s.poe('massa', V, F, U)
    def tubo(s, p, r, n, fx, tampa=1):
        p = np.asarray(p, float); n = n if s.q else max(4, n // 2); r = np.broadcast_to(np.asarray(r, float), len(p)); t = norm(np.gradient(p, axis=0)); u = norm(np.cross(t[0], [.13, .31, .94] if abs(t[0][2]) < .9 else [1, .1, 0])); V, U = [], []; a = np.arange(n + 1) / n * TAU; L = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(p, axis=0), axis=1))])
        for i in range(len(p)): u = norm(u - t[i] * (u @ t[i])); w = np.cross(t[i], u); V.append(p[i] + r[i] * (np.outer(np.cos(a), u) + np.outer(np.sin(a), w))); U += [(L[i], x / TAU) for x in a]
        F = [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(len(p) - 1) for j in range(n)]
        if tampa: F += [tuple(range(n))[::-1], tuple(range((len(p) - 1) * (n + 1), len(p) * (n + 1) - 1))]
        s.malha(np.concatenate(V), F, fx, U)
    def torno(s, an, n, fx, x=0, z=0, prega=None):  # anéis [y, rx, rz, dx, dz]
        n = n if s.q else max(6, n // 3); a = np.arange(n + 1) / n * TAU; V, U = [], []; m = len(an)
        for j, q in enumerate(an): y, rx, rz, dx, dz = [*q, 0, 0][:5]; k = 1 + (prega(a, j / (m - 1)) if prega else 0 * a); V.append(np.stack([x + dx + np.sin(a) * rx * k, np.full(n + 1, y), z + dz + np.cos(a) * rz * k], 1)); U += [(b / TAU * 2 * max(rx, .05) * 3, .2 + .6 * j / (m - 1)) for b in a]
        s.malha(np.concatenate(V), [(i * (n + 1) + j, i * (n + 1) + j + 1, (i + 1) * (n + 1) + j + 1, (i + 1) * (n + 1) + j) for i in range(m - 1) for j in range(n)], fx, U)
    def bola(s, x, y, z, a, b, c, n, fx): m = max(3, (n if s.q else n // 2) // 2); s.torno([[y - b * math.cos(math.pi * i / m), a * math.sin(math.pi * i / m), c * math.sin(math.pi * i / m)] for i in range(m + 1)], n, fx, x, z)
    # ---- pedra ----
    def cantaria(s, P2, O, A, B, N, rel=1, du=0.):  # polígono convexo no plano (A, B) a partir de O; rel só decide a finura da grade da oclusão
        P = np.array(P2, float); ar = sum(a[0] * b[1] - a[1] * b[0] for a, b in zip(P, np.roll(P, -1, 0))); P = P[::-1] if ar < 0 else P; A, B, N, O = [np.array(k, float) for k in (A, B, N, O)]; vira = np.cross(A, B) @ N < 0; lv = lambda p, h: O + np.outer(p[:, 0], A) + np.outer(p[:, 1], B) + N * h; ch = lambda i: i[::-1] if vira else i; mi, ma = P.min(0), P.max(0); hs = semi(P); passo = 2. if rel else 4.
        for i in range(math.floor(mi[0] / passo), math.ceil(ma[0] / passo)):
            for j in range(math.floor(mi[1] / passo), math.ceil(ma[1] / passo)):
                Q = list(P)
                for n, c in ((np.array([-1., 0]), -i * passo), (np.array([1., 0]), (i + 1) * passo), (np.array([0, -1.]), -j * passo), (np.array([0, 1.]), (j + 1) * passo)): Q = corta(Q, n, c) if len(Q) > 2 else Q
                if len(Q) > 2: Q = np.array(Q); k = ch(list(range(len(Q)))); s.poe('pedra', lv(Q, 0), [k], [[((Q[h][0] + du) / LP, Q[h][1] / LP) for h in k]])
    def muroP(s, pts, z0, z1, frente=1, tras=1, lados=1):  # prisma de pedra com perfil no plano xy
        P = np.array(pts, float); c = P.mean(0); X, Y, Z = np.eye(3)
        s.cantaria(P, Z * z1, X, Y, Z, frente); s.cantaria(P, Z * z0, X, Y, -Z, tras, 1.3)
        for a, b in zip(P, np.roll(P, -1, 0)):
            d = b - a; n = np.array([d[1], -d[0]]); n = n if n @ ((a + b) / 2 - c) > 0 else -n
            if abs(d[1]) > abs(d[0]) * 1.2: n = norm(n); lo, hi = (a, b) if a[1] < b[1] else (b, a); T = hi - lo; l = np.hypot(*T); s.cantaria([(z0, 0), (z1, 0), (z1, l), (z0, l)], [lo[0], lo[1], 0], Z, [T[0] / l, T[1] / l, 0], [n[0], n[1], 0], lados, .7)
    def capa(s, a, b, z0, z1, h=.10, bei=.06):  # capa de concreto com pingadeira
        a, b = np.array(a, float), np.array(b, float); d = b - a; l = np.hypot(*d); an = math.atan2(d[1], d[0]); s.com(mv(a[0], a[1], 0) @ np.array(Matrix.Rotation(an, 4, 'Z')), lambda: [s.cx(l * i / k + .003, l * (i + 1) / k - .003, 0, h, z0 - bei, z1 + bei, 'liso', .016) for k in [max(1, round(l / 3)) if s.q else 1] for i in range(k)])
    # ---- reboco ----
    def muro(s, x0, x1, y0, y1, z, furos=(), fx='parede', alt=None, u0=0., passo=2.2):  # parede com furos (x, y, w, h); a grade fina segura a oclusão
        X = {x0, x1} | {v for f in furos for v in (f[0], f[0] + f[2])}; Y = {y0, y1} | {v for f in furos for v in (f[1], f[1] + f[3])}
        def enche(K):
            K = sorted(K); o = [K[0]]
            for a, b in zip(K, K[1:]): k = max(1, math.ceil((b - a) / (passo if s.q else 9))); o += [a + (b - a) * (i + 1) / k for i in range(k)]
            return o
        X, Y = enche(X), enche(Y); id = {}; V, U, F = [], [], []; H = alt or max(y1 - y0, J[fx]['H'])
        def v(i, j):
            if (i, j) not in id: id[i, j] = len(V); V.append((X[i], Y[j], z)); U.append((X[i] + u0, 1 - (y1 - Y[j]) / H))
            return id[i, j]
        for i in range(len(X) - 1):
            for j in range(len(Y) - 1):
                a, b = (X[i] + X[i + 1]) / 2, (Y[j] + Y[j + 1]) / 2
                if not any(f[0] < a < f[0] + f[2] and f[1] < b < f[1] + f[3] for f in furos): F.append((v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1)))
        s.malha(V, F, fx, U)
    def vidro(s, x, y, w, h, z, reg):  # reg: 0 losangos, 1 rosácea, 2 azul
        if reg == 0: a = int(s.R.integers(0, 5)) / 8; b = int(s.R.integers(0, 5)) / 16; uv = [((a + .5 * 0) / 2 + .0, b), (a / 2 + w / 3.296, b), (a / 2 + w / 3.296, b + h / 4.64), (a / 2, b + h / 4.64)]
        elif reg == 1: uv = [(.5, .5), (1, .5), (1, 1), (.5, 1)]
        else: uv = [(.55, .05), (.95, .05), (.95, .45), (.55, .45)]
        s.poe('vitral', [(x, y, z), (x + w, y, z), (x + w, y + h, z), (x, y + h, z)], [(0, 1, 2, 3)], [uv])
    def vitral(s, x, y, w, h, z, d=.26, req=1):  # vão fundo de quina quebrada, requadro, peitoril com pingadeira, caixilho
        X, Y, Z = x + w, y + h, z - d; L = 'liso'
        for a, b, c, e, o in (((x, y), (x, Y), 0, 0, (1, 0, 0)), ((X, y), (X, Y), 0, 0, (-1, 0, 0)), ((x, Y), (X, Y), 0, 0, (0, -1, 0)), ((x, y), (X, y), 0, 0, (0, 1, 0))): s.face([(*a, z), (*b, z), (*b, Z), (*a, Z)], o, L)
        s.vidro(x, y, w, h, Z + .012, 0); e = .042
        if s.q and s.rb > .02:  # janela alta ou dos fundos: caixilho só de frente
          for a, b, c, f in ((x, x + e, y, Y), (X - e, X, y, Y), (x + e, X - e, y, y + e), (x + e, X - e, Y - e, Y)): s.face([(a, c, Z + .03), (b, c, Z + .03), (b, f, Z + .03), (a, f, Z + .03)], (0, 0, 1), 'esquadria')
        elif s.q:
          for q in (x, X - e): s.cx(q, q + e, y, Y, Z, Z + .06, 'esquadria', .005)
          for q in (y, Y - e): s.cx(x + e, X - e, q, q + e, Z, Z + .06, 'esquadria', .005)
        if s.q:
          n = round(h / .82)
          for k in range(1, n): q = y + h * k / n; s.face([(x + e, q - .014, Z + .03), (X - e, q - .014, Z + .03), (X - e, q + .014, Z + .03), (x + e, q + .014, Z + .03)], (0, 0, 1), 'esquadria')
        if req: s.cx(x - .08, X + .08, y - .085, y, z - .03, z + .10, 'liso', .012)
    def oculo(s, x, y, R, z, reg):  # moldura redonda, vão cilíndrico e vidro no fundo
        n = 32 if s.q else 16; d = .24; A = np.arange(n + 1) / n * TAU; m = (R + .1) / np.maximum(np.abs(np.cos(A)), np.abs(np.sin(A))); c = np.stack([np.cos(A), np.sin(A)], 1); a3 = lambda r, k: np.concatenate([[x, y] + c * np.reshape(r, (-1, 1)), np.full((n + 1, 1), k)], 1); F = [(i, i + 1, n + 2 + i, n + 1 + i) for i in range(n)]
        s.malha(np.concatenate([a3(np.full(n + 1, R), z), a3(m, z)]), [f[::-1] for f in F], 'liso', [(k * R, t) for t in (.3, .5) for k in A]); s.malha(np.concatenate([a3(np.full(n + 1, R), z), a3(np.full(n + 1, R), z - d)]), F, 'liso', [(k * R, t) for t in (.3, .5) for k in A])
        for r0, k, t, fx in ((R + .05, .05, z + .008, 'liso'), (R - .02, .026, z - d + .02, 'esquadria')):
            B = np.arange(7 if s.q else 4) / (6 if s.q else 3) * TAU; h = len(B); V = [(x + math.cos(a) * (r0 + k * math.cos(b)), y + math.sin(a) * (r0 + k * math.cos(b)), t + k * math.sin(b)) for a in A for b in B]; s.malha(V, [(i * h + j, (i + 1) * h + j, (i + 1) * h + j + 1, i * h + j + 1) for i in range(n) for j in range(h - 1)], fx, [(a * r0, b / TAU) for a in A for b in B])
        q = .8 / .8; cu, cv, ru = (.75, .75, .235) if reg == 1 else (.75, .25, .2); s.poe('vitral', np.concatenate([[[x, y, z - d + .012]], a3(np.full(n + 1, R), z - d + .012)]), [(0, i + 1, i + 2) for i in range(n)], [[(cu, cv), *[(cu + ru * math.cos(A[k]), cv + ru * math.sin(A[k])) for k in (i, i + 1)]] for i in range(n)])
    # ---- granito ----
    def lajotas(s, x0, x1, z0, z1, y, lx, lz, fx, r=.006, amarra=.5, junta=.003):  # placas soltas com junta escura
        s.face([(x0, y - .012, z0), (x1, y - .012, z0), (x1, y - .012, z1), (x0, y - .012, z1)], (0, 1, 0), 'gescuro')
        nz = max(1, round((z1 - z0) / lz)); dz = (z1 - z0) / nz; P, H = J[fx]['P'], J[fx]['H']
        for j in range(nz):
            nx = max(1, round((x1 - x0) / lx)); dx = (x1 - x0) / nx; X = [x0 + dx * i for i in range(nx + 1)]
            if j % 2 and amarra: X = [x0] + [x0 + dx * (i + amarra) for i in range(nx)] + [x1]
            for a, b in zip(X, X[1:]):
                a, b, c, d = a + junta, b - junta, z0 + dz * j + junta, z0 + dz * (j + 1) - junta; h = y + s.R.uniform(-.0015, .0015); o = int(s.R.integers(0, 8)) * P / 8 + s.R.uniform(0, .02); f0 = s.R.random() * max(0, 1 - (d - c) / H); g = lambda x, z: (o + (x - a) * min(1, (P / 8 - .04) / (b - a)), f0 + (z - c) / max(H, d - c))
                if s.q: V = [(a, h - r * 2, c), (b, h - r * 2, c), (b, h - r * 2, d), (a, h - r * 2, d), (a + r, h, c + r), (b - r, h, c + r), (b - r, h, d - r), (a + r, h, d - r)]; F = [(4, 7, 6, 5)] + [((i + 1) % 4, i, 4 + i, 4 + (i + 1) % 4) for i in range(4)]
                else: V = [(a, h, c), (b, h, c), (b, h, d), (a, h, d)]; F = [(0, 3, 2, 1)]
                s.malha(V, F, fx, [g(v[0], v[2]) for v in V])
    # ---- fecha ----
    def grava(s, nome, mats, alcance=1.6):
        tris = []; Vs = []; Fs = []; k = 0
        for g in s.P.values(): V = np.concatenate(g[0]); Vs.append(V); Fs += [tuple(i + k for i in q) for q in g[1]]; k += len(V)
        Z = lambda V: V[:, [0, 2, 1]] * [1, -1, 1]; bv = BVHTree.FromPolygons(Z(np.concatenate(Vs)).tolist(), Fs); nr = 20; i = np.arange(nr); y = 1 - (i + .5) / nr; a = i * 2.39996; q = np.sqrt(1 - y * y); D = np.stack([np.cos(a) * q, np.sin(a) * q, y], 1); tot = 0
        for mat, g in s.P.items():
            V = Z(np.concatenate(g[0])); me = bpy.data.meshes.new(nome + mat); me.from_pydata(V.tolist(), [], g[1]); me.uv_layers.new(name='UVMap').data.foreach_set('uv', np.array(g[2], np.float32).ravel()); me.materials.append(mats[mat]); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(40)); ob = bpy.data.objects.new(f'{nome}_{mat}', me); bpy.context.scene.collection.objects.link(ob)
            if s.q: m = ob.modifiers.new('n', 'WEIGHTED_NORMAL'); m.keep_sharp = True; m.weight = 70
            me.update(); N = np.zeros(len(V) * 3); me.vertices.foreach_get('normal', N); N = N.reshape(-1, 3); T = norm(np.cross(N, [.3, .8, .5])); U = np.cross(N, T); W = (D[None, :, :1] * T[:, None] + D[None, :, 1:2] * U[:, None] + D[None, :, 2:] * N[:, None]); O = V + N * .012; ao = np.ones(len(V))
            if mat != 'vitral':
                for j in range(len(V)): h = 0; o = Vector(O[j]); ao[j] = sum((lambda r: 1 if r is None else min(1, r / alcance))(bv.ray_cast(o, Vector(w), alcance)[3]) for w in W[j]) / nr
            c = .18 + .82 * np.clip(ao * 1.08, 0, 1); at = me.color_attributes.new('COLOR_0', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.stack([c, 0 * c, 0 * c + .5, 0 * c + 1], 1).astype(np.float32).ravel()); me.color_attributes.active_color = at; me.calc_loop_triangles(); tris.append(len(me.loop_triangles))
        print(nome, tris, sum(tris), flush=True)
NB = 13; ZA, ZB, XW = -6., -47., 10.9; PB = (ZA - ZB) / NB; K, AP, ZW, EB = .785, 13.48, -2.4, 12.6; topo = lambda u: AP - abs(u) * K; tt = lambda u: topo(u) - .46  # inclinação, cumeeira, parede da porta e meia largura do telhado, medidas por foto
TX, TZ, PT, EC, YL, ZL, XE, PE_, EE = 7.0, 2.4, .40, .13, -.65, 8.68, 8.0, .68, .142  # escadaria medida em fotos: patamar da porta, piso e espelho claros, patamar de baixo, degraus escuros
def escadaria(g):
    XP = 13.7; G1, G2 = 'gclaro', 'gescuro'; g.lajotas(-TX + .03, TX - .03, ZW, TZ - .36, 0, 1.4, .8, G1); n = 5 if g.q else 1
    for i in range(5):  # degraus claros que contornam o patamar pelos três lados
        x, z, y = TX + PT * i, TZ + PT * i, -EC * i; m = 7 if g.q else 1
        for k in range(m): a, b = lerp(-x, x, k / m), lerp(-x, x, (k + 1) / m); g.cx(a + .002, b - .002, y - .035, y, z - PT - .03, z + .025, G1, .011)
        for s in (-1, 1):
            for k in range(2 if g.q else 1): N = 2 if g.q else 1; c, d = lerp(ZW, z - PT - .03, k / N), lerp(ZW, z - PT - .03, (k + 1) / N); g.cx(s * (x - PT - .03), s * (x + .025), y - .035, y, c + .002, d - .002, G1, .011)
            g.face([(s * x, y - EC, ZW), (s * x, y - EC, z), (s * x, y - .03, z), (s * x, y - .03, ZW)], (s, 0, 0), G1)
        g.face([(-x, y - EC, z), (x, y - EC, z), (x, y - .03, z), (-x, y - .03, z)], (0, 0, 1), G1)
    x4, z4 = TX + 4 * PT, TZ + 4 * PT; g.lajotas(-XE, XE, z4, ZL - .3, YL, 1.0, .72, G2); g.lajotas(-9.98, -x4, ZW, z4, YL, .8, .9, G2, amarra=0); g.lajotas(x4, 9.98, ZW, z4, YL, .8, .9, G2, amarra=0)
    y, z = YL, ZL
    for i in range(5):  # degraus escuros
        w = .33 if i == 0 else PE_; m = 6 if g.q else 1
        for k in range(m): a, b = lerp(-XE, XE, k / m), lerp(-XE, XE, (k + 1) / m); g.cx(a + .002, b - .002, y - .045, y, z - w, z + .03, G2, .013)
        g.face([(-XE, y - EE, z), (XE, y - EE, z), (XE, y - .04, z), (-XE, y - .04, z)], (0, 0, 1), G2); y -= EE; z += PE_
    zE = z - PE_; g.lajotas(-XE, XE, zE, 12.7, y, 1.0, .65, G2)
    for s in (-1, 1):  # canteiro de cada lado, com guia clara que desce junto com os degraus
        P = [(.40, YL - .02), (ZL - .2, YL - .02), (zE + .1, y - .02), (12.7, y - .06)]; X = [XE + .14, 11.2, 13.5, 14.6]; dy = [0, .06, .0, -1.1]
        for (c, h0), (d, h1) in zip(P, P[1:]):
            for i, j in ((i, j) for i in range(3) for j in range(3 if g.q else 1)): J_ = 3 if g.q else 1; A, B = (lerp(X[i], X[i + 1], (j + k) / J_) for k in (0, 1)); e0, e1 = (lerp(dy[i], dy[i + 1], (j + k) / J_) for k in (0, 1)); q = [(s * A, h0 + e0, c), (s * A, h1 + e0, d), (s * B, h1 + e1, d), (s * B, h0 + e1, c)]; o = (i * 3 + j) * 1.7; g.face(q, (0, 1, 0), 'terra', [c + o, d + o, d + o, c + o], [0, 0, 1, 1] if j % 2 else [1, 1, 0, 0])
        for (c, h0), (d, h1) in (((z4, YL), (ZL - .1, YL)), ((ZL - .1, YL), (zE + .1, y)), ((zE + .1, y), (12.7, y))):
            l = math.hypot(d - c, h1 - h0); g.com(mv(s * (XE + .07), h0, c, rx=-math.atan2(h1 - h0, d - c)), lambda: g.cx(-.07, .07, -.25, .10, 0, l, 'liso', .012))
        a, b = sorted((s * 10.9, s * XP)); g.lajotas(a, b, -56, -.1, 0, 2.8, 2.6, G1, amarra=0); g.cantaria([(-56, BAIXO), (-5.5, BAIXO), (-5.5, -.045), (-56, -.045)], (s * XP, 0, 0), (0, 0, 1), (0, 1, 0), (s, 0, 0), 0); g.cx(s * XP - .02, s * XP + .05, -.055, -.006, -56, -5.5, G2, .008)
    g.lajotas(-10.9, 10.9, -56, -50.4, 0, 2.8, 1.9, G1, amarra=0); g.cantaria([(-XP, BAIXO), (XP, BAIXO), (XP, -.045), (-XP, -.045)], (0, 0, -56), (1, 0, 0), (0, 1, 0), (0, 0, -1), 0)
    I = 'inox'; x = 8.0; p = [(TX + .1, 0, -1.9), (TX + 4 * PT + .5, YL, -1.9)]  # corrimão do vão da direita
    for a in p: g.tubo([(a[0], a[1] - .05, a[2]), (a[0], a[1] + .9, a[2])], .02, 8, I, 0)
    g.tubo([(p[0][0] - .2, .9, -1.9), (p[0][0], .9, -1.9), (p[1][0], YL + .9, -1.9), (p[1][0] + .15, YL + .9, -1.9)], .021, 8, I)
def beiral(g, z1, z0):  # telhado dobrado: laje de 42 cm com testeira em dois ressaltos, pingadeira e rufo
    e, h = EB, .42; sl = math.hypot(e, e * K); an = math.atan(K)
    for s in (-1, 1):
        A = lambda u, d, z: (s * u, topo(u) - d, z); n = 12 if g.q else 2; o = (s * K, 1, 0); m = 4 if g.q else 1
        for i in range(m):
            a, b = lerp(z0, z1, i / m), lerp(z0, z1, (i + 1) / m)
            for k in range(n // 2 if g.q else 1): N = n // 2 if g.q else 1; u, v = e * k / N, e * (k + 1) / N; q = [A(v, 0, a), A(v, 0, b), A(u, 0, b), A(u, 0, a)]; g.face(q, o, 'telhado', [sl * v / e, sl * v / e, sl * u / e, sl * u / e], [0, 1, 1, 0]); q = [A(v, h, a), A(v, h, b), A(u, h, b), A(u, h, a)]; g.face(q, (-s * K, -1, 0), 'liso', [sl * v / e + i, sl * v / e + i, sl * u / e + i, sl * u / e + i], [.1, .9, .9, .1])
            if g.q and i: g.com(mv(0, AP, a) @ np.array(Matrix.Rotation(-s * an, 4, 'Z')), lambda: g.cx(0, s * sl, -.005, .04, -.025, .025, 'telhado', .010))
        for z, d in ((z1, 1), (z0, -1)):  # testeira
            f = lambda d0, d1, off, fx, t0, t1: [g.face([A(lerp(0, e, k / n), d1, z + d * off), A(lerp(0, e, (k + 1) / n), d1, z + d * off), A(lerp(0, e, (k + 1) / n), d0, z + d * off), A(lerp(0, e, k / n), d0, z + d * off)], (0, 0, d), fx, [sl * k / n, sl * (k + 1) / n, sl * (k + 1) / n, sl * k / n], [t0, t0, t1, t1]) for k in range(n)]
            v = lambda d0, o0, o1, sn, fx='liso': g.face([A(0, d0, z + d * o0), A(e, d0, z + d * o0), A(e, d0, z + d * o1), A(0, d0, z + d * o1)], (0, sn, 0), fx)
            f(-.03, h + .03, .06, 'viga', 0, 1); v(h + .03, -.09, .06, -1); f(h, h + .03, -.09, 'liso', .3, .35) if 0 else None; g.face([A(0, h, z - d * .09), A(e, h, z - d * .09), A(e, h + .03, z - d * .09), A(0, h + .03, z - d * .09)], (0, 0, -d), 'liso')
            f(-.05, .01, .08, 'aluminio', 0, 1); v(-.05, .08, -.16, 1, 'aluminio'); v(.01, .08, .05, -1, 'aluminio'); g.face([A(0, -.05, z - d * .16), A(e, -.05, z - d * .16), A(e, 0, z - d * .16), A(0, 0, z - d * .16)], (0, 0, -d), 'aluminio')
        a, b = sorted((s * (e - .14), s * (e + .03))); g.cx(a, b, topo(e) - h - .14, topo(e) + .03, min(z0, z1) + .01, max(z0, z1) - .01, 'viga', .014, 1); a, b = sorted((s * (e - .10), s * (e + .05))); g.cx(a, b, topo(e) + .03, topo(e) + .055, min(z0, z1) - .02, max(z0, z1) + .02, 'aluminio', .006)
    g.tubo([(0, AP - .02, z0 - .05), (0, AP - .02, z1 + .1)], .10, 10, 'aluminio')
def cruz(g, z): g.cx(-.06, .06, AP - .1, AP + 1.65, z - .06, z + .06, 'liso', .014); g.cx(-.53, .53, AP + 1.10, AP + 1.22, z - .055, z + .055, 'liso', .014); g.cx(-.17, .17, AP - .1, AP + .13, z - .17, z + .17, 'aluminio', .012)
def vaso(g, x, z, h):
    if not g.q and h < .85: return
    gr = h > .85
    g.torno([[0, .15, .15], [.02, .172, .172], [h * .48, .235, .235], [h * .53, .262, .262], [h * .595, .265, .265], [h * .60, .255, .255], [h * .595, .225, .225], [h * .53, .215, .215]], 20 if gr else 10, 'escuro', x, z); g.torno([[h * .53, .216, .216], [h * .545, .0, .0]], 10, 'madeira', x, z); R = np.random.default_rng(int(abs(x) * 31))
    for i in range((11 if gr else 5) if g.q else 4):  # espada-de-são-jorge
        a = i * 2.4; b = .03 + .11 * R.random(); H = h * R.uniform(.7, 1.35); ab = R.uniform(.03, .22); V, U = [], []; m = 4 if g.q and gr else 2
        for k in range(m + 1): f = k / m; w = (.034 if g.q else .05) * (1 - f ** 2.6) + .001; r = b + ab * f * f; t = a + math.pi / 2 + f * .7; c = np.array([x + math.cos(a) * r, h * .52 + H * f, z + math.sin(a) * r]); d = np.array([math.cos(t) * w, 0, math.sin(t) * w]); n = np.array([math.cos(a), 0, math.sin(a)]) * w * .35; V += [c - d + n, c, c + d + n]; U += [(f, .2), (f, .9), (f, .2)]
        F = [(k * 3 + j, k * 3 + 1 + j, k * 3 + 4 + j, k * 3 + 3 + j) for k in range(m) for j in range(2)]; g.malha(V, F, 'folha', U); g.malha(V, [f[::-1] for f in F], 'folha', U)
def porta(g, D):  # duas folhas almofadadas abertas para dentro
    X0, Y0, W, H = D; X1 = X0 + W; esp = .42; Zf = ZW - esp; M = 'madeira'
    for q, s in ((X0, 1), (X1, -1)): g.face([(q, 0, ZW), (q, 0, Zf), (q, H, Zf), (q, H, ZW)], (s, 0, 0), 'liso')
    g.face([(X0, H, ZW), (X1, H, ZW), (X1, H, Zf), (X0, H, Zf)], (0, -1, 0), 'liso'); g.cx(X0 - .12, X1 + .12, -.03, .018, Zf - .05, ZW + .12, 'gescuro', .008)
    for a, b in ((X0 - .18, X0 + .005), (X1 - .005, X1 + .18)): g.cx(a, b, 0, H + .18, ZW - .03, ZW + .05, 'gclaro', .012)
    g.cx(X0, X1, H - .005, H + .18, ZW - .03, ZW + .05, 'gclaro', .012)
    Zb = ZW - .12
    for a, b in ((X0, X0 + .075), (X1 - .075, X1)): g.cx(a, b, 0, H, Zb - .1, Zb, M, .008)
    g.cx(X0 + .075, X1 - .075, H - .075, H, Zb - .1, Zb, M, .008); w = W / 2 - .078; h = H - .085; e = .024
    def folha():
        g.cx(.002, w, .015, h, -e, e, M, .006)
        for k in (-1, 1):
            z = k * e; f = lambda a, b, c, d, t, r=.007: g.cx(a, b, c, d, z - k * .004, z + k * t, M, r)
            def qd(a, b, c, d, l, t): f(a, b, c, c + l, t); f(a, b, d - l, d, t); f(a, a + l, c + l, d - l, t); f(b - l, b, c + l, d - l, t)
            a, b = .09, w - .09; qd(a, b, .14, 1.02, .055, .024)
            if g.q: qd(a + .085, b - .085, .225, .935, .03, .014); qd(a + .085, b - .085, 1.285, h - .205, .03, .014)
            f(a + .15, b - .15, .29, .87, .020, .018); qd(a, b, 1.2, h - .12, .055, .024); f(a + .15, b - .15, 1.35, h - .27, .012, .010); m = (a + b) / 2; y = (1.2 + h - .12) / 2 + .06; f(m - .036, m + .036, y - .42, y + .36, .036, .008); f(m - .2, m + .2, y + .05, y + .122, .034, .008)
            q = w - .055; Z = z + k * .055; g.tubo([(q, .92, Z), (q, 1.42, Z)], .013, 10, 'bronze')
            if g.q: [g.tubo([(q, Y, z), (q, Y, Z)], .010, 8, 'bronze') for Y in (.96, 1.38)]; g.cx(q - .026, q + .026, 1.05, 1.25, z, z + k * .006, 'bronze', .002)
            g.cx(.10, w - .10, .03, .125, z, z + k * .004, 'bronze', .001)
        if g.q: [g.tubo([(-.004, Y - .07, -e), (-.004, Y + .07, -e)], .014, 8, 'bronze') for Y in (.3, 1.35, 2.4)]
    for s in (-1, 1): g.com(mv(X0 + .075 if s < 0 else X1 - .075, 0, Zb - .05, ry=1.36 if s < 0 else math.pi - 1.36), folha)
def santo(g):  # São Ludgero: bispo com mitra, casula, báculo e livro
    E = 'estatua'; A = np.arange
    g.torno([[.32, .335, .275], [.34, .35, .29], [.5, .325, .265], [.7, .31, .25], [.95, .295, .235], [1.2, .28, .22]], 44, E, prega=lambda a, v: .085 * np.sin(a * 11 + .6 * np.sin(a * 3)) * (1 - v * .6)) if g.q else g.torno([[.32, .335, .275], [1.2, .28, .22]], 18, E)
    g.torno([[.785, .375, .225, 0, .02], [.775, .415, .26, 0, .02], [.80, .43, .275, 0, .02], [.92, .44, .285, 0, .02], [1.05, .435, .285, 0, .02], [1.2, .415, .28, 0, .02], [1.35, .39, .275, 0, .02], [1.5, .36, .262, 0, .015], [1.62, .33, .25, 0, .01], [1.72, .312, .234], [1.80, .285, .213], [1.88, .25, .19], [1.94, .20, .155], [1.985, .13, .115], [2.02, .088, .088]], 48, E, prega=lambda a, v: (1 - v) ** .8 * (.075 * np.sin(a * 7 + 1 + .8 * v) + .04 * np.sin(a * 13 + 2 * v)) - .05 * (1 - v) * np.maximum(0, np.cos(a)))
    g.tubo([(0, .84, .312), (0, 1.2, .318), (0, 1.6, .272), (0, 1.84, .212)], [.045, .045, .042, .04], 8, E); [g.cx(-.05, .05, y, y + .02, .30, .352, E, .006) for y in (1.0, 1.3)] if g.q else 0
    for s in (-1, 1):
        g.tubo([(s * .20, 1.80, .0), (s * .30, 1.66, .02), (s * .385, 1.42, .08), (s * .36, 1.36, .20), (s * (.22 if s < 0 else .40), 1.38, .33)], [.085, .105, .115, .11, .088], 10, E); hx, hz = (-.2, .37) if s < 0 else (.42, .37); g.bola(hx, 1.385, hz, .042, .05, .055, 12, E)
        if g.q: [g.tubo([(hx + d, 1.40 - abs(d) * .3, hz + .03), (hx + d * 1.1, 1.385, hz + .065), (hx + d, 1.355, hz + .055)], [.013, .012, .009], 6, E) for d in (-.03, -.01, .01, .03)]
    g.tubo([(0, 1.98, .01), (0, 2.1, .02)], .074, 12, E); g.torno([[2.055, .02, .02, 0, .07], [2.065, .045, .05, 0, .055], [2.10, .072, .08, 0, .04], [2.14, .084, .098, 0, .032], [2.18, .090, .106, 0, .03], [2.22, .090, .108, 0, .028], [2.27, .086, .104, 0, .025]], 20, E); g.tubo([(0, 2.215, .128), (0, 2.18, .152), (0, 2.165, .14)], [.010, .017, .012], 8, E); g.bola(0, 2.098, .072, .064, .068, .056, 14, E)
    for s in (-1, 1): g.bola(s * .036, 2.205, .125, .017, .008, .010, 8, E); g.bola(s * .092, 2.17, .025, .014, .030, .018, 8, E)
    g.torno([[2.235, .103, .118, 0, .025], [2.30, .110, .116, 0, .025], [2.40, .113, .092, 0, .022], [2.48, .095, .070, 0, .02], [2.55, .062, .045, 0, .02], [2.62, .010, .012, 0, .02]], 20, E); g.torno([[2.24, .110, .124, 0, .025], [2.255, .116, .130, 0, .025], [2.275, .112, .126, 0, .025]], 20, 'bronze'); g.tubo([(0, 2.27, .143), (0, 2.40, .115), (0, 2.55, .066)], .008, 5, 'bronze')
    x, z = .43, .375; g.tubo([(x, .32, z), (x, 2.36, z)], .014, 10, 'bronze'); g.bola(x, 2.37, z, .028, .028, .028, 12, 'bronze'); g.tubo([(x, 2.38, z)] + [(x - .11 + math.cos(a) * (.12 - k * .0045), 2.46 + math.sin(a) * (.12 - k * .0045), z) for k, a in enumerate(np.linspace(0, 5.2, 18))], .012, 8, 'bronze')
    g.com(mv(-.19, 1.36, .40, ry=.25), lambda: (g.cx(-.1, .1, -.01, .23, 0, .052, 'madeira', .006), g.cx(-.09, .106, 0, .22, .008, .044, E, .002)))
def empena(g, fr):
    g.rb = .010 if fr else .03
    rel = fr
    for a, b in ((-6.6, -1.9), (2.1, 6.8)): g.muroP([(a, 0), (b, 0), (b, tt(b)), (a, tt(a))], -.45, .45, rel, 0, rel)
    XP, E, F = 13.7, 17.9, 16.3; y1 = lambda u: tt(u) + .10
    for s in (-1, 1):
        p = lambda a, b: (a * s, b); g.muroP([p(9.95, -1.2 if fr else 0), p(11.1, -1.2 if fr else 0), p(11.1, tt(11.1)), p(9.95, tt(9.95))], -.45, .45, 0, 0, 0)
        for z0, z1 in ((-.10, .44), (-5.5, -5)):
            u0 = 10.9; g.muroP([p(u0, BAIXO), p(E, BAIXO), p(E, y1(E)), p(u0, y1(u0))], z0, z1, 0, 0, 0); g.capa(p(E + .06, y1(E + .06)), p(11.2 if z0 > -2 else u0, y1(11.2 if z0 > -2 else u0)), z0, z1, .035, .0)
        f = sorted((s * (XP - .02), s * F)); g.lajotas(*f, -5, -.10, 0, .9, .9, 'gclaro', amarra=0); g.cantaria([(f[0], BAIXO), (f[1], BAIXO), (f[1], -.03), (f[0], -.03)], (0, 0, -.10), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0); g.cantaria([(-5, BAIXO), (-.10, BAIXO), (-.10, -.02), (-5, -.02)], (s * F, 0, 0), (0, 0, 1), (0, 1, 0), (s, 0, 0), 0)
        a, b = (6.8, 9.95) if s > 0 else (-9.95, -6.6); g.cx(a - .03, b + .03, 4.08, 4.75, -.3, .3, 'viga', .02, 1); g.cx(a - .02, b + .02, 4.75, 4.768, -.33, .33, 'aluminio', .005)
        q = [(a, tt(a) - .42), (b, tt(b) - .42), (b, tt(b) + .04), (a, tt(a) + .04)]; g.face([(*k, .25) for k in q], (0, 0, 1), 'viga', [0, 4, 4, 0], [.2, .2, 1, 1]); g.face([(*q[0], .25), (*q[1], .25), (*q[1], -.25), (*q[0], -.25)], (0, -1, 0), 'liso'); g.face([(*k, -.25) for k in q], (0, 0, -1), 'liso')  # viga inclinada
    xs = [k * x - .23 for k in (-1, 1) for x in (3.35, 4.47, 5.60, 6.75, 7.90)]; D = (-1.1, 0, 2.4, 2.86) if fr else (-.95, 0, 2.1, 2.5); R, YR, OX = (.82, 4.68, -.10) if fr else (.5, 4.1, .1); fr and [g.muro(*sorted((s * TX, s * 10.1)), YL - .05, 0, ZW, fx='liso') for s in (-1, 1)]; g.muro(-10.1, 10.1, 0, 5.5, ZW, [D, (OX - R - .1, YR - R - .1, 2 * R + .2, 2 * R + .2)] + [(x, 1.35, .46, 4.1) for x in xs] if fr else [D, (OX - R - .1, YR - R - .1, 2 * R + .2, 2 * R + .2)] + [(x, 1.35, .46, 4.1) for x in xs])
    for a, b in ((-10.1, -6), (-6, -2.6), (-2.6, 0), (0, 2.6), (2.6, 6), (6, 10.1)): g.face([(a, 5.5, ZW), (b, 5.5, ZW), (b, max(5.5, tt(b) + .1), ZW), (a, max(5.5, tt(a) + .1), ZW)], (0, 0, 1), 'liso', [a, b, b, a], [0, 0, (tt(b) - 5.3) / 8, (tt(a) - 5.3) / 8])
    for x in xs: g.vitral(x, 1.35, .46, 4.1, ZW, .24, 0)
    g.oculo(OX, YR, R, ZW, 1 if fr else 2)
    for a, b in ((-TX if fr else -10.1, D[0] - .19), (D[0] + D[2] + .19, TX if fr else 10.1)): g.cx(a, b, 0, .16, ZW - .02, ZW + .03, 'gescuro', .008)
    for s in (-1, 1): g.com(mv(s * 10.1, 0, (ZW - .45) / 2, ry=-s * math.pi / 2), lambda: g.muro(-(-.45 - ZW) / 2, (-.45 - ZW) / 2, YL - .05 if fr else 0, tt(10.1) + .06, 0, alt=6))
    g.cx(-1.9, 2.1, 7.42, 8.12, ZW - .02, .34, 'viga', .025, 1); g.cx(-1.92, 2.12, 8.12, 8.14, ZW, .37, 'aluminio', .006)
    for s in (-1, 1): a = lambda u: (s * u + .1 * (1 - u / 2), tt(u) + .05); b = lambda u: (s * u + .1 * (1 - u / 2), tt(u) - .42); g.face([(*b(2), -.05), (*b(0), -.05), (*a(0), -.05), (*a(2), -.05)], (0, 0, 1), 'viga', [0, 2.5, 2.5, 0], [0, 0, 1, 1]); g.face([(*b(2), -.05), (*b(0), -.05), (*b(0), -.6), (*b(2), -.6)], (0, -1, 0), 'liso'); g.face([(*b(2), -.6), (*b(0), -.6), (*a(0), -.6), (*a(2), -.6)], (0, 0, -1), 'liso')
    if fr:
        porta(g, D); (g.cx(-.52, .52, 7.84, 8.42, -.35, .92, 'liso', .025), g.com(mv(0, 8.42 - .32 * .74, .28) @ np.diag([.74, .74, .74, 1.]), lambda: santo(g))); [(g.cx(x - .19, x + .19, 4.03, 4.08, -.15, .15, 'escuro', .006), g.cx(x - .15, x + .15, 4.023, 4.035, -.11, .11, 'luz', .002)) for x in (-8.45, 8.45)]; [vaso(g, x, -1.85, .9) for x in (-1.62, 1.82)]
        g.cx(-3.45, -2.35, 1.15, 1.95, ZW - .01, ZW + .05, 'madeira', .010); g.cx(-3.39, -2.41, 1.21, 1.89, ZW + .04, ZW + .054, 'escuro', .002); [g.cx(x, x + w, y, y + h, ZW + .05, ZW + .057, 'luz', .001) for x, y, w, h in ((-3.3, 1.5, .24, .33), (-2.98, 1.3, .3, .42), (-2.62, 1.45, .17, .25))]
        g.cx(2.55, 3.25, 1.35, 1.8, ZW - .01, ZW + .022, 'bronze', .006); [g.cx(2.62, 3.02 + (i * 37 % 17) / 100, 1.71 - i * .055, 1.725 - i * .055, ZW + .02, ZW + .027, 'escuro', .001) for i in range(6)] if g.q else 0
    else:
        Z = ZW - .16; g.poe('massa', [(D[0], 0, Z), (D[0] + D[2], 0, Z), (D[0] + D[2], D[3], Z), (D[0], D[3], Z)], [(0, 1, 2, 3)], [[g.uvf('escuro', x, .5) for x in (0, 1, 1, 0)]]); [g.cx(q, q + .07, 0, D[3], Z, Z + .08, 'esquadria', .006) for q in (D[0], .065, D[0] + D[2] - .07)]; [g.cx(D[0], D[0] + D[2], y, y + .07, Z, Z + .07, 'esquadria', .006) for y in (0, 2.02, D[3] - .07)]; X0, X1, H = D[0], D[0] + D[2], D[3]
        for q, s in ((X0, 1), (X1, -1)): g.face([(q, 0, ZW), (q, 0, Z), (q, H, Z), (q, H, ZW)], (s, 0, 0), 'liso')
        g.face([(X0, H, ZW), (X1, H, ZW), (X1, H, Z), (X0, H, Z)], (0, -1, 0), 'liso'); [g.tubo([(x, .8, Z + .14), (x, 1.5, Z + .14)], .016, 8, 'inox') for x in (-.02, .22)]; [vaso(g, x, -1.8, .8) for x in (-1.5, 1.7)]
YB, YC, BE = 7.35, 11.4, 11.4
def nave(g, s):
    g.rb = .03
    def f():
        W = ZA - ZB; js = []; B = 7 if s > 0 else 5  # vão da porta lateral
        for i in range(NB): x = (i + .5) * PB - .31; js += [(x, 1.1, .62, 4.1)] * (i != B) + [(x, 5.85, .62, .8)]
        m = (B + .5) * PB; D = (m - .8, 0, 1.6, 2.5); g.muro(0, W, 0, YB, 0, js + [D, (m - .5, 3., 1., 1.)], passo=4.); [g.vitral(*j, 0, .26) for j in js]; g.oculo(m, 3.5, .4, 0, 2)
        for a, b in ((-.02, D[0] - .13), (D[0] + D[2] + .13, W + .02)): g.cx(a, b, 0, .3, -.02, .04, 'gescuro', .010)
        for i in range(NB + 1):  # pilar com capitel que abre para segurar a viga
            x = i * PB; e, z = .19, .34; g.cx(x - e, x + e, 0, YB - .5, -.02, z, 'parede', .02, 1); g.cx(x - e - .035, x + e + .035, 0, .34, -.01, z + .04, 'gescuro', .012); a, b = YB - .5, YB
            for q in (-1, 1): g.face([(x + q * e, a, 0), (x + q * e, a, z), (x + q * (e + .16), b, z + .3), (x + q * (e + .16), b, 0)], (q, 0, 0), 'liso')
            g.face([(x - e, a, z), (x + e, a, z), (x + e + .16, b, z + .3), (x - e - .16, b, z + .3)], (0, -.3, 1), 'liso')
        c = BE - XW; n = NB if g.q else 1; [g.cx(lerp(-1.3, W + 1.3, i / n), lerp(-1.3, W + 1.3, (i + 1) / n), YB, YB + .44, .48, c, 'viga', .022 if i in (0, n - 1) else .0, 1) for i in range(n)]; g.face([(-1.3, YB, 0), (W + 1.3, YB, 0), (W + 1.3, YB, .5), (-1.3, YB, .5)], (0, -1, 0), 'liso'); g.cx(-1.32, W + 1.32, YB + .44, YB + .465, .42, c + .04, 'aluminio', .006); g.cx(-1.32, W + 1.32, YB + .40, YB + .46, c - .004, c + .018, 'aluminio', .003)
        for i in (1, 4, 9, 12): x = i * PB + .34; g.tubo([(x, .22, .13), (x, .12, .08), (x, .5, .075), (x, YB, .075)][1:], .05, 12, 'liso', 0); [g.cx(x - .068, x + .068, y, y + .035, 0, .135, 'aluminio', .004) for y in (.8, 2.9, 5.)]
        for i in (0, 2, 3, 9, 10, 12) if g.q else ():  # condensadoras
            if s < 0 and not i % 2: continue
            x, y = (i + .5) * PB + .52, 3.1
            for q in (.06, .62): g.cx(x + q, x + q + .04, y - .04, y, 0, .42, 'aluminio', .003); g.tubo([(x + q + .02, y - .3, .01), (x + q + .02, y - .02, .38)], .012, 6, 'aluminio', 0)
            g.cx(x, x + .74, y, y + .52, .1, .39, 'liso', .02); C = (x + .28, y + .26); g.com(mv(C[0], C[1], .391, rx=math.pi / 2), lambda: (g.torno([[0, .21, .21], [.004, .205, .205], [.004, .0, .0]], 14, 'escuro')))
            if g.q: [g.tubo([(C[0] + math.cos(a) * r, C[1] + math.sin(a) * r, .40) for a in np.linspace(0, TAU, 13)], .006, 4, 'aluminio', 0) for r in (.12,)]; [g.tubo([(C[0], C[1], .402), (C[0] + math.cos(k * 1.047) * .2, C[1] + math.sin(k * 1.047) * .2, .402)], .004, 4, 'aluminio', 0) for k in range(4)]; g.tubo([(x + .7, y + .1, .2), (x + .72, y - .2, .12), (x + .7, y - .6, .03)], .014, 6, 'liso')
        # varanda lateral: laje inclinada entre dois muros de pedra
        a, b = (B - 1) * PB - .28, (B + 2) * PB + .28; q0, zf, ks = 7.2, 6.2, .5; yl = lambda z: q0 - z * ks; an = math.atan(ks); l = math.hypot(zf, zf * ks)  # medido em foto: a laje nasce logo abaixo da calha e o muro só começa a 5,5 m da parede
        def laje():
            n = 5 if g.q else 1
            for i in range(n): u, v = lerp(a - .5, b + .5, i / n), lerp(a - .5, b + .5, (i + 1) / n); g.cx(u - .003, v + .003, -.28, 0, 0, l, 'liso', .016 if n == 1 else .0); g.q and i and g.cx(u - .025, u + .025, -.005, .035, 0, l, 'telhado', .008)
            g.cx(a - .52, b + .52, -.40, .02, l - .02, l + .16, 'viga', .02, 1); g.cx(a - .54, b + .54, .02, .042, l - .10, l + .19, 'aluminio', .006); g.cx(a - .5, b + .5, -.02, .14, -.01, .04, 'aluminio', .006)
        g.com(mv(0, q0, 0, rx=an), laje)
        for x in (a, b):
            y1 = lambda u: 3.72 - (u - 5.5) * .714; Ex = 10.9; g.com(mv(x, 0, 0, ry=-math.pi / 2), lambda: (g.muroP([(5.5, BAIXO), (Ex, BAIXO), (Ex, y1(Ex)), (5.5, y1(5.5))], -.24, .24, 0, 0, 0), g.capa((5.5, y1(5.5)), (Ex + .04, y1(Ex + .04)), -.24, .24, .035, 0)))
        g.lajotas(a - .24, b + .24, 2.8, 5.52, 0, .9, .9, 'gclaro', amarra=0); g.cantaria([(a + .24, BAIXO), (b - .24, BAIXO), (b - .24, -.03), (a + .24, -.03)], (0, 0, 5.48), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0); [g.cantaria([(2.8, BAIXO), (5.5, BAIXO), (5.5, -.03), (2.8, -.03)], (q, 0, 0), (0, 0, 1), (0, 1, 0), (o, 0, 0), 0) for q, o in ((a - .22, -1), (b + .22, 1))]
        g.face([(a + .24, -.18, 5.505), (b - .24, -.18, 5.505), (b - .24, -.012, 5.505), (a + .24, -.012, 5.505)], (0, 0, 1), 'gescuro')
        for i in range(11): y, z = -.17 * (i + 1), 5.4 + i * .36; n = 4 if g.q else 1; [g.cx(lerp(a + .25, b - .25, k / n) + .002, lerp(a + .25, b - .25, (k + 1) / n) - .002, y - .045, y, z, z + .48, 'gescuro', .012) for k in range(n)]; g.face([(a + .25, y - .3, z + .45), (b - .25, y - .3, z + .45), (b - .25, y - .04, z + .45), (a + .25, y - .04, z + .45)], (0, 0, 1), 'gescuro')
        X0, X1, H, d = D[0], D[0] + D[2], D[3], .2
        for q, o in ((X0, 1), (X1, -1)): g.face([(q, 0, 0), (q, 0, -d), (q, H, -d), (q, H, 0)], (o, 0, 0), 'liso')
        g.face([(X0, H, 0), (X1, H, 0), (X1, H, -d), (X0, H, -d)], (0, -1, 0), 'liso'); [g.cx(p, q, 0, H + .13, -.01, .045, 'gclaro', .010) for p, q in ((X0 - .13, X0 + .004), (X1 - .004, X1 + .13))]; g.cx(X0, X1, H - .004, H + .13, -.01, .045, 'gclaro', .010); g.cx(X0 - .05, X1 + .05, -.02, .02, -d, .08, 'gescuro', .008); M = 'madeira'
        for k in (0, 1):
            p, q = lerp(X0, X1, k / 2), lerp(X0, X1, (k + 1) / 2); g.cx(p + .003, q - .003, .02, H, -d - .05, -d, M, .005); p, q = p + .07, q - .07
            for c, e in ((.16, .85), (.98, 1.62), (1.75, H - .12)): [g.cx(*t, -d - .004, -d + .025, M, .007) for t in ((p, q, c, c + .05), (p, q, e - .05, e), (p, p + .05, c + .05, e - .05), (q - .05, q, c + .05, e - .05))]; g.cx(p + .10, q - .10, c + .10, e - .10, -d - .004, -d + .018, M, .014)
        [g.tubo([(x, 1, -d + .06), (x, 1.35, -d + .06)], .012, 8, 'bronze') for x in (m - .07, m + .07)]; vaso(g, X0 - .45, .45, .75); vaso(g, X1 + .45, .45, .75); g.bola(m, 2.83, .12, .07, .07, .07, 14, 'luz')
    g.com(mv(XW, 0, ZA, ry=math.pi / 2) if s > 0 else mv(-XW, 0, ZB, ry=-math.pi / 2), f)
    for p, q in ((ZA, ZW), (-53 - ZW, ZB)): c = (p + q) / 2; w = abs(q - p) / 2; g.com(mv(s * XW, 0, c, ry=s * math.pi / 2), lambda: g.muro(-w, w, 0, 4.75, 0)); k = ZA + .5 if p == ZA else ZB - .5; g.com(mv(s * XW, 0, k, ry=s * math.pi / 2), lambda: g.muro(-.5, .5, 4.75, YB, 0, fx='liso'))
    g.rb = .010
def agua(g, ye, yc, e, z1, z0):  # duas águas com emendas em pé, beiral com espessura
    sl = math.hypot(e, yc - ye); an = math.atan2(yc - ye, e); n = round((z1 - z0) / 1.45)
    for s in (-1, 1):
        A = lambda f, d, z: (s * e * (1 - f), lerp(ye, yc, f) - d, z); m = 3 if g.q else 1
        for i in range(n if g.q else 4):
            N = n if g.q else 4; a, b = lerp(z1, z0, i / N), lerp(z1, z0, (i + 1) / N); o = g.R.random() * 12
            for k in range(m): u, v = k / m, (k + 1) / m; g.face([A(u, 0, a), A(u, 0, b), A(v, 0, b), A(v, 0, a)], (0, 1, 0), 'telhado', [o + sl * u, o + sl * u, o + sl * v, o + sl * v], [0, 1, 1, 0])
        for z, d in ((z1, 1), (z0, -1)): g.face([A(0, .24, z), A(1, .24, z), A(1, 0, z), A(0, 0, z)], (0, 0, d), 'viga', [0, sl, sl, 0], [.2, .2, 1, 1])
        g.face([A(0, .24, z1), A(0, .24, z0), A(1, .24, z0), A(1, .24, z1)], (0, -1, 0), 'liso'); g.face([A(0, .24, z1), A(0, .24, z0), A(0, 0, z0), A(0, 0, z1)], (s, 0, 0), 'viga', [0, z1 - z0, z1 - z0, 0], [.2, .2, 1, 1])
        for i in range(0, n + 1, 1 if g.q else 3): z = lerp(z1 - .03, z0 + .03, i / n); g.com(mv(0, yc, z) @ np.array(Matrix.Rotation(-s * an, 4, 'Z')), lambda: g.cx(0, s * sl, -.004, .055, -.022, .022, 'aluminio' if i in (0, n) else 'telhado', .008))
    g.tubo([(0, yc, z0), (0, yc, z1)], .10, 10, 'aluminio')
def telhados(g):
    agua(g, YB + .43, YC, BE, -4.6, -48.4); ye = lerp(YB + .43, YC, 1 - 7.1 / BE); yt = 15.5; agua(g, ye + .5, yt, 7.35, -25.0, -38.3)
    for z, o in ((-25.5, 1), (-37.8, -1)):  # empena de vidro do bloco alto
        pe = lambda x: lerp(YC + .04, ye + .42, abs(x) / 6.6)
        for q in (-1, 1): P = [(q * 6.6, pe(6.6), z), (0, pe(0), z), (0, yt - .3, z)]; P = P if q * o < 0 else P[::-1]; P = P if np.cross(np.subtract(P[1], P[0]), np.subtract(P[2], P[0]))[2] * o > 0 else P[::-1]; g.poe('vitral', P, [(0, 1, 2)], [[(.75 + p[0] / 40, .25 + (p[1] - 11) / 20) for p in P]])
        def bar(a, b, w, d=.05): a, b = np.array(a), np.array(b); l = np.hypot(*(b - a)); g.com(mv(a[0], a[1], z) @ np.array(Matrix.Rotation(math.atan2(*(b - a)[::-1]), 4, 'Z')), lambda: g.cx(0, l, -w, w, -d, d + .02, 'liso', .008))
        for s in (-1, 1):
            bar((s * 7, ye + .42), (0, YC + .12), .09, .08); bar((s * 7, ye + .4), (0, yt - .2), .12, .09)
            for k in ((.125, .25, .375, .5, .625, .75, .875) if g.q else (.25, .5, .75)): x = s * 6.6 * (1 - k); y = lerp(ye + .4, yt - .3, k); bar((x, pe(x)), (x, y), .03); x2 = s * 6.6 * max(0, .875 - k); bar((x, y), (x2, pe(x2)), .028)
        bar((0, YC), (0, yt - .3), .06); g.cx(-.26, .26, YC + .2, yt - .75, z - .09, z + .09, 'vermelho', .01); g.cx(-.85, .85, YC + 2.0, YC + 2.5, z - .09, z + .09, 'vermelho', .01)
    for s in (-1, 1): g.com(mv(s * 7, 0, -31.65, ry=s * math.pi / 2), lambda: g.muro(-6.1, 6.1, ye - .3, ye + .6, 0, fx='viga'))
    ny = lambda x: lerp(YB + .43, YC, 1 - x / BE); x0 = (AP - YC) / (K - (YC - YB - .43) / BE)
    for z, o in ((-4.95, 1), (-48.05, -1)):  # oitão branco entre o telhado da frente e o da nave
        for q in (-1, 1): P = [(q * x0, ny(x0) - .02, z), (q * XW, topo(XW) - .3, z), (q * XW, ny(XW) - .02, z)]; g.face(P, (0, 0, o), 'liso', [0, 7, 7], [.9, .1, .8])

def sino(g, x, z, y, k):
    pf = [(1.02, .60), (.98, .615), (.90, .56), (.78, .49), (.62, .42), (.45, .37), (.3, .34), (.16, .32), (.08, .285), (.03, .20), (0, .06), (-.02, .0)]; B = 'bronze'; g.torno([[y - a * k, r * k, r * k] for a, r in pf], 16, B, x, z); g.torno([[y - a * k, r * k, r * k] for a, r in ((.12, .01), (.14, .24), (.3, .30), (.6, .37), (.85, .47), (1.02, .595))], 12, B, x, z)
    if g.q: [g.torno([[y - a * k - .014, r * k, r * k], [y - a * k, (r + .022) * k, (r + .022) * k], [y - a * k + .014, r * k, r * k]], 16, B, x, z) for a, r in ((.74, .474), (.70, .455), (.24, .330))]
    g.tubo([(x, y - .92 * k, z), (x, y - .1, z)], .028 * k, 8, 'escuro'); g.bola(x, y - .98 * k, z, .09 * k, .10 * k, .09 * k, 12, 'escuro'); g.cx(x - .44 * k, x + .44 * k, y + .03, y + .25, z - .1, z + .1, 'madeira', .02); [g.cx(x + s * .2 * k - .022, x + s * .2 * k + .022, y - .05, y + .28, z - .12, z + .12, 'escuro', .006) for s in (-1, 1)]
def torre(g):  # quatro triângulos que se encostam no topo; entre eles a quina é funda, e a planta vira uma cruz fina lá em cima
    B, YP, YA, YS, HS, es = 3.5, 22.5, 16.15, 3.45, 1.96, .28; fz = lambda y: lerp(B, 3.05, y / YP); hw = lambda y: B * (1 - y / YP); va = lambda y: lerp(B, .09, y / YP); bor = lambda y: HS * (YA - y) / (YA - YS) if YS <= y <= YA else 0
    ys = [BAIXO, 0, 1.7, YS, *(np.linspace(YS, YA, 9)[1:-1] if g.q else [9.8]), YA, 18.2, 20.4, YP]
    def lado():
        for s in (-1, 1):
            for y0, y1 in zip(ys, ys[1:]):
                a0, a1 = min(hw(y0), B), max(hw(y1), .012); b0, b1 = bor(y0 + 1e-6), bor(y1 - 1e-6) if y1 <= YA else 0; z0, z1 = min(fz(y0), B), fz(y1); v0, v1 = min(va(y0), B), va(y1); t = lambda y: 1 - (YP - y) / 5.25
                if y0 < YS: b0 = b1 = HS + .02 if y0 >= 1.7 or 1 else 0
                fx = 'parede' if y0 > YA + 1 else 'liso'; T = (max(0, t(y0)), max(0, t(y1))) if fx == 'parede' else (.05, .9)
                g.face([(s * b0, y0, z0), (s * a0, y0, z0), (s * a1, y1, z1), (s * b1, y1, z1)], (0, 0, 1), 'liso', [y0 + b0, y0 + a0, y0 + a1, y0 + b1], [.1, .1, .8, .8])  # moldura
                g.face([(s * a0, y0, z0), (s * v0, y0, v0), (s * v1, y1, v1), (s * a1, y1, z1)], (s, 0, 0), fx, [y1 * 3 + z0, y1 * 3 + v0, y1 * 3 + v1, y1 * 3 + z1], [T[0], T[0], T[1], T[1]])  # aba da quina funda
                if y0 >= YS:
                    i0, i1 = max(b0, a0 - es), max(b1, a1 - es, .004); g.face([(s * b0, y0, z0 - es), (s * max(b0, a0 - .02), y0, z0 - es), (s * max(b1, a1 - .02), y1, z1 - es), (s * b1, y1, z1 - es)], (0, 0, -1), 'liso'); g.face([(s * (a0 - .02), y0, z0), (s * (v0 - .02), y0, v0 - .02), (s * (v1 - .02), y1, v1 - .02), (s * (a1 - .02), y1, z1)], (-s, 0, 0), 'liso')
                    if b0 > .001: g.face([(s * b0, y0, z0), (s * b1, y1, z1), (s * b1, y1, z1 - es), (s * b0, y0, z0 - es)], (-s, 0, 0), 'liso')
            g.face([(0, YP + .012, 3.10), (s * .07, YP - .02, 3.07), (s * .12, YP + .012, .09), (0, YP + .012, 0)], (0, 1, 0), 'liso')
        z = fz(YS); g.cx(-HS - .03, HS + .03, YS - .62, YS, z - .5, z + .012, 'viga', .02, 1)
        g.com(mv(0, 0, 0) @ np.array(Matrix.Translation((0, 0, B - .03)) @ Matrix.Rotation(-math.atan2(B - 3.05, YP), 4, 'X')), lambda: g.cantaria([(-HS - .06, BAIXO), (HS + .06, BAIXO), (HS + .06, YS - .55), (-HS - .06, YS - .55)], (0, 0, 0), (1, 0, 0), (0, 1, 0), (0, 0, 1), 0, .4))
        N, pa, w = (13, .285, .075) if g.q else (7, .52, .13)
        for i in range(-(N // 2), N // 2 + 1):  # brises em pé
            u = i * pa; yt = YA - abs(u) * (YA - YS) / HS - (.12 if i else .5)
            if yt < YS + .5: continue
            zz = lambda y: fz(y) - .10; V = [(u + a, q, zz(q) + b) for q in (YS, yt) for a, b in ((-w, 0), (w, 0), (w, -.05), (-w, -.05))]; g.malha(V, [(k, (k + 1) % 4, 4 + (k + 1) % 4, 4 + k) for k in range(4)], 'liso', [(q, .2 + .1 * k) for q in (YS, yt) for k in range(4)])
        for y in (7.8, 12.4): u = bor(y); g.cx(-u, u, y - .05, y + .05, fz(y) - .20, fz(y) - .08, 'liso', .0)
    for f in range(4): g.com(mv(ry=f * math.pi / 2), lado)
    g.cx(-2.6, 2.6, YS - .3, YS - .12, -2.6, 2.6, 'gescuro', 0); [g.cx(-1.75, 1.75, 9.6, 9.82, z - .1, z + .1, 'madeira', .02) for z in (-.6, .6)]
    sino(g, -.7, .6, 9.4, 1.05); sino(g, .75, .6, 9.4, .8); sino(g, 0, -.6, 9.4, .9)
    q = .075; g.cx(-q, q, YP - 1.2, 27.9, -q, q, 'inox', .012); g.cx(-1.4, 1.4, 26.48, 26.62, -q + .01, q - .01, 'inox', .012)
def tudo(q):
    g = Igreja(q); escadaria(g); empena(g, 1); beiral(g, 1.7, -5.35); g.com(mv(0, 0, -53, ry=math.pi), lambda: (empena(g, 0), beiral(g, 1.7, -5.35))); setattr(g, 'rb', .010); cruz(g, 1.0); cruz(g, -54.0)
    [g.tubo([(x, -.02, -55.85), (x, 1.05, -55.85)], .021, 8, 'inox', 0) for x in np.linspace(-13.5, 13.5, 13 if g.q else 7)]; [g.tubo([(-13.5, y, -55.85), (13.5, y, -55.85)], .024 if y > 1 else .011, 8, 'inox') for y in (1.05, .75, .45, .15)]
    nave(g, 1); nave(g, -1); telhados(g); g.com(mv(21.17, 0, -6.55), lambda: torre(g)); return g
if __name__ == '__main__':
    bpy.ops.wm.read_factory_settings(use_empty=True); mats = {}
    for m, t in (('pedra', 'pedra'), ('massa', 'igreja'), ('vitral', 'vitral')): M = mats[m] = material(tex, 'igreja_' + m, f'{t}_cor.png', f'{t}_nor.png', f'{t}_orm.png', 0); nt = M.node_tree; s = [n for n in nt.nodes if n.type == 'SEPARATE_COLOR'][0]; nt.links.new(s.outputs[2], nt.nodes['Principled BSDF'].inputs['Metallic'])
    for q, n in ((1, 'perto'), (0, 'medio')): tudo(q).grava(f'igreja_{n}', mats)
    bpy.ops.export_scene.gltf(filepath=f'{out}/igreja.glb', export_format='GLB', export_image_format='WEBP', export_image_quality=int(sys.argv[3]) if len(sys.argv) > 3 else 72, export_vertex_color='ACTIVE', export_yup=True, export_apply=True)
