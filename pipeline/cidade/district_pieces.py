from lightweight import *
BC, PT, CZ, VD, MR = 0xe4e4e0, 0x26282a, 0x8b8f91, 0x3f5e4a, 0x5b3a28
esc = lambda c, k: sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def clay(c): l = lambda v: ((v / 255 + .055) / 1.055) ** 2.4; g = lambda v: round(255 * (1.055 * min(1, v) ** (1 / 2.4) - .055)); a, b, d = (l(c >> s & 255) for s in (16, 8, 0)); return g(a * .7) << 16 | g(b * 2.5) << 8 | g(d * 4.6)
_tile, _ridge = houses.telha, houses.ridge
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'):
    q = p.quad; p.quad = lambda *k: None; _tile(p, a, b, c, d, clay(cor) if mt == 'telha' else cor, mt); del p.quad
    with near(): g = np.array([0, -.07, 0]); a, b = np.array(a, float), np.array(b, float); p.quad(a + g, b + g, b, a)
def ridge(p, a, b, cor=0xffffff):
    with near(): _ridge(p, a, b, clay(cor))
houses.telha, houses.ridge = telha, ridge
def thickness(n=1): return mv() @ np.diag([n, 1, 1, 1.])
def qd(p, x0, x1, y0, y1, z=0): p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))
def wire_(p, x, a, b, r=.012, z=0):
    if not TWO[0]: return qd(p, x - r, x + r, a, b, z)
    p._p([(x + q, y, z + w) for y in (a, b) for q, w in ((-r, .005), (r, .005), (0, -.012))], [(-.5, 0, .87), (.5, 0, .87), (0, 0, -1)] * 2, [(0, 0)] * 6, [t for i, j in ((0, 1), (1, 2), (2, 0)) for t in ((i, j, j + 3), (i, j + 3, i + 3))])
def ruler(p, x0, x1, y0, y1, z=0):
    qd(p, x0, x1, y0, y1, z)
    if TWO[0]: back_side(p, (x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z))
def back_side(p, a, b, c, d, uv=None, e=.016):
    q = [np.array(v, float) for v in (a, b, c, d)]; n = nz(np.cross(q[1] - q[0], q[3] - q[0])) * e; q = [v - n for v in q]
    with near(): p.quad(q[1], q[0], q[3], q[2], uv and [uv[1], uv[0], uv[3], uv[2]])
def rim(p, x0, x1, y0, y1, l, z=0, L=None):
    L = L or l; P = [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z), (x0 + l, y0 + L, z), (x1 - l, y0 + L, z), (x1 - l, y1 - L, z), (x0 + l, y1 - L, z)]; p._p(P, [(0, 0, 1)] * 8, [q[:2] for q in P], [t for i in range(4) for j in ((i + 1) % 4,) for t in ((i, j, j + 4), (i, j + 4, i + 4))])
    if TWO[0]:
      with near(): P = [(a, b, z - .016) for a, b, _ in P]; p._p(P, [(0, 0, -1)] * 8, [q[:2] for q in P], [t for i in range(4) for j in ((i + 1) % 4,) for t in ((i, j + 4, j), (i, i + 4, j + 4))])
NEAR = [0]; TWO = [0]; TINY = [()]
class near:
    def __enter__(s): s.v = NEAR[0]; NEAR[0] = 1
    def __exit__(s, *a): NEAR[0] = s.v
class two:
    def __enter__(s): s.v = TWO[0]; TWO[0] = 1
    def __exit__(s, *a): TWO[0] = s.v
def miudo(f):
    with near(): f()
def two_(f):
    with two(): f()
_put = Mesh.put
def put_near(s, P, N, U, F, cor, tipo, lm=None):
    F = np.asarray(F, int).reshape(-1, 3); _put(s, P, N, U if tipo[0] != MT['grama'] else np.zeros((np.size(U) // 2, 2)), F, cor, tipo, lm); s.__dict__.setdefault('so', []).append((len(F), NEAR[0] or tipo[0] == MT['madeira'] or tipo[0] in TINY[0]))
Mesh.put = put_near
def fits(L, u): n = max(1, math.ceil(L / u - .02)); return n, L / n, L / n / u
def panels(x0, x1, y0, y1, F):
    def cut(A0, A1, B0, B1, V):
        X = sorted({A0, A1, *(np.clip(q, A0, A1) for v in V for q in v[:2])}); aberto = {}; R = []
        for a, b in zip(X, X[1:]):
            if b - a < .002: continue
            m, y, L = (a + b) / 2, B0, []
            for v in sorted((v for v in V if v[0] < m < v[1]), key=lambda v: v[2]): v[2] - y > .004 and L.append((y, v[2])); y = max(y, v[3])
            B1 - y > .004 and L.append((y, B1)); is_new = {q: aberto.pop(q, a) for q in L}; R += [(i, a, *q) for q, i in aberto.items()]; aberto = is_new
        return R + [(i, A1, *q) for q, i in aberto.items()]
    V = [(v['x'], v['x'] + v['w'], v['y'], v['y'] + v['h']) for v in F]; A = cut(x0, x1, y0, y1, V); B = [(c, d, a, b) for a, b, c, d in cut(y0, y1, x0, x1, [(*v[2:], *v[:2]) for v in V])]; return A if len(A) <= len(B) else B
def par(p, w, y0, y1, cor, vs=(), mat='reboco', suj=1., barra=None, x0=0):
    t = mat in ('tabua', 'tabuad'); p.mat('enrolar' if t else mat, cor, 1 if t else int(p.R.integers(0, 90)) if mat == 'reboco' else None, 9, y1 if suj > 1.2 else 99); ix, G = {}, []
    for a, b, c, d in panels(x0, w, y0, y1, [v for v in vs if not v.get('r')]): q = [ix.setdefault((round(float(x), 4), round(float(y), 4)), len(ix)) for x, y in ((a, c), (b, c), (b, d), (a, d))]; G += [(q[0], q[1], q[2]), (q[0], q[2], q[3])]
    P = list(ix); P and p._p([(*c, 0) for c in P], [(0, 0, 1)] * len(P), [(c[1], c[0]) if mat == 'tabua' else c for c in P], G)
    if barra:
        a = x0; p.mat(barra[2] if len(barra) > 2 else 'reboco', barra[0], 5 if len(barra) < 3 or barra[2] == 'reboco' else None)
        with near():
            for v in sorted((v for v in vs if v['y'] < barra[1] and not v.get('r')), key=lambda v: v['x']) + [dict(x=w, w=0)]: v['x'] - a > .1 and qd(p, a, v['x'], y0, barra[1], .012); a = v['x'] + v['w']
    for v in vs: frame(p, v)
GLASS = (41.5, 138.5, 235.5, 511.5, 702.5)
def flush_with(p, k, w, h, c, r, sd):
    fi = k in 'fvG'; v = 'fol' if fi else 'vid'
    def f():
        if r > 1: NEAR[0] = 1
        with near(): p.mat('alu' if not fi else 'liso', c); qd(p, 0, w, 0, h, .012); fi or (r < 2 and w > .7 and (p.mat('alu', c), qd(p, w / 2 - .025, w / 2 + .025, .04, h - .04, .05))); fi or (k == 'b' and h > .6 and qd(p, .04, w - .04, h * .5 - .02, h * .5 + .02, .05))
        if fi: p.mat('enrolar', esc(c, .92), 0, w, h); q = [(.05, .05), (w - .05, .05), (w - .05, h - .05), (.05, h - .05)]; p.quad(*[(*t, .03) for t in q], [(t[1], t[0]) for t in q])
        else: p.mat('vidro', 0xffffff, GLASS[sd], w, h); p.quad((.045, .045, .032), (w - .045, .045, .032), (w - .045, h - .045, .032), (.045, h - .045, .032), [(0, 0), (w, 0), (w, h), (0, h)])
        if r > 1: NEAR[0] = 0
    sd = (int(w * 10) + int(h * 10)) % 3; p.piece(('rj', v, k if k == 'b' else '', w, h, c, r, 0), 0, 0, 0, f)
def frame(p, v):
    k, w, h, c, rc, g, r = v['k'], round(v['w'], 2), round(v['h'], 2), v.get('c', 0xd4d6d6), v.get('rc', BR), v.get('g', 0), v.get('r', 0); mo = v.get('mo', 0); sd = v.get('sd', p.nv % 3 if hasattr(p, 'nv') else 0); p.nv = getattr(p, 'nv', 0) + 1; d = .16 if k not in ('G', 'O') else .22; por = k in 'PAVGOXW'
    if r:
        with p.at(mv(v['x'], v['y'], 0)): flush_with(p, k, w, h, c, r, sd)
        return
    VID = k in 'cvmbtXqV'
    def pane(z=.012): p.mat('vidro', 0xffffff, GLASS[sd], w, h); p.quad((.02, .02, z), (w - .02, .02, z), (w - .02, h - .02, z), (.02, h - .02, z), [(0, 0), (w, 0), (w, h), (0, h)])
    def slat(x0, x1, y0, y1, z, c, direction=0, passo=0, mt='enrolar'): p.mat(mt, c, passo, w, h); q = [(x0, y0), (x1, y0), (x1, y1), (x0, y1)]; p.quad(*[(*t, z) for t in q], [(t[1], t[0]) if direction else t for t in q])
    def f():
        with near():
            p.mat('reboco', rc, 7); P = [(x, y, z) for x, y in ((0, 0), (0, h), (w, h), (w, 0)) for z in (d, 0)]; N = [(1, 0, 0)] * 2 + [(.7, -.7, 0)] * 2 + [(-.7, -.7, 0)] * 2 + [(-1, 0, 0)] * 2; p._p(P, N, [(q[1] + q[0], q[2]) for q in P], [t for i in (0, 2, 4) for t in ((i, i + 1, i + 3), (i, i + 3, i + 2))])
        if mo and k not in 'GO':
            p.mat('reboco', v.get('moc', BR), 7)
            if mo == 2: P = [(-.12, 0), (-.12, h + .12), (w + .12, h + .12), (w + .12, 0), (0, 0), (0, h), (w, h), (w, 0)]; p._p([(*q, d + .025) for q in P], [(0, 0, 1)] * 8, P, [t for i in range(3) for t in ((i, i + 4, i + 5), (i, i + 5, i + 1))])
            else: [p.cx(*q, d, d + .05, 0, 'ted') for q in [(-.12, w + .12, h, h + .12)] + ([(-.12, w + .12, -.17, -.05)] if mo == 3 and not por else [])]
        if not por: p.mat('granito', STONE); p.cx(-.05, w + .05, -.05, 0, 0, d + .06, 0, 'tedb')
        if k in 'cvmbtX':
            n = 1 if w < .7 else 2 if w < 1.9 else 4; p.mat('alu', c); rim(p, 0, w, 0, h, .045, .05); n_ = n if k != 'm' else max(1, round(w / .7)); [qd(p, w * i / n_ - .022, w * i / n_ + .022, .045, h - .045, .045) for i in range(1, n_)]
            if k == 'b': [qd(p, .045, w - .045, y - .014, y + .014, .048) for y in np.linspace(0, h, max(3, round(h / .25)) + 1)[1:-1]]
            if k == 'm': qd(p, .045, w - .045, h * .3 - .02, h * .3 + .02, .048)
            if k == 't': slat(.045, w - .045, h * .42, h - .045, .056, BC)
        if k in 'vf':
            e = w / 2
            for x, z in ((-e - .02, d + .015), (w + .02, d + .015)) if k == 'v' else ((0, .03), (e, .03)): p.mat('liso', c); rim(p, x, x + e, 0, h, .06, z + .03); slat(x + .05, x + e - .05, .05, h - .05, z + .012, esc(c, .92))
        if k == 'q':
            p.mat('madeira', c); rim(p, 0, w, 0, h, .06, .05); [qd(p, w * i / 4 - .02, w * i / 4 + .02, .06, h - .06, .045) for i in (1, 2, 3)]; [qd(p, .06, w - .06, y - .012, y + .012, .042) for y in (h * .35, h * .67)]
        if k in 'PA':
            n = 2 if w > 1.25 else 1; e = w / n; p.mat('madeira' if k == 'P' else 'liso', c); qd(p, 0, w, 0, h, .02); rim(p, 0, w, 0, h, .06, .07)
            if k == 'P': p.mat('madeira', esc(c, .82)); [rim(p, i * e + .16, (i + 1) * e - .16, h * a, h * b, .03, .034) for i in range(n) for a, b in ((.08, .44), (.52, .92))]
            else: slat(.12, w - .12, .1, h * .48, .034, esc(c, .95)); p.mat('vidro', 0xffffff, GLASS[0], w, h); qd(p, .14, w - .14, h * .54, h * .92, .036)
            p.mat('zinco', 0xb9bbbd); q = w - .15 if n == 1 else w / 2 + .06; qd(p, q - .015, q + .015, .92, 1.14, .08)
        if k == 'V': p.mat('alu', c); rim(p, 0, w, 0, h, .05, .05); qd(p, w * .5 - .025, w * .5 + .025, .05, h - .05, .05); p.mat('zinco', 0xc4c6c8); qd(p, w * .5 - .1, w * .5 - .075, .8, 1.4, .1)
        if k == 'G':
            t = v.get('pt', 0); slat(0, w, 0, h, .02, c, t >= 2, 0 if t in (1, 2) else 1) if t < 3 else slat(0, w, 0, h, .02, c, 1, 0, 'madeira'); p.mat('alu', c); rim(p, 0, w, 0, h, .07, .08)
        if k == 'O': p.mat('borracha', 0x1b1b1a); qd(p, 0, w, 0, h, 0)
        if g:
            c2 = v.get('gc', BC); p.mat('liso', c2); z = d - .02; [qd(p, 0, w, y - .012, y + .012, z) for y in ((.06, h - .06) if g != 2 else np.arange(.08, h, .17))]
            if g == 1: [wire_(p, x, 0, h, .01, z + .01) for x in np.arange(.09, w - .03, .16)]
            if g == 3:
                for s in (1, -1):
                    for x in np.arange(-h, w, .42):
                        a, b = max(0, x), min(w, x + h); 
                        if b - a > .05: ya, yb = a - x, b - x; A, B = ((a, ya), (b, yb)) if s > 0 else ((a, h - ya), (b, h - yb)); p.quad((A[0], A[1] - .013, z + .02), (B[0], B[1] - .013, z + .02), (B[0], B[1] + .013, z + .02), (A[0], A[1] + .013, z + .02))
    if k == 'W': shopwindow2(p, v['x'], v['y'], -d, w, h, c, v.get('ramo'))
    if VID: p.piece(('vid', w, h, sd), v['x'], v['y'], -d + .012, lambda: pane(0))
    p.piece(('esq', k, w, h, c, rc, g, v.get('gc') if g else 0, v.get('pt', 0), mo, v.get('moc') if mo else 0), v['x'], v['y'], -d, f)
def shopwindow2(p, x, y, z, w, h, c, ramo=None):
    n = max(1, round(w / 1.75)); e = w / n
    def f(): p.mat('alu', c); rim(p, 0, w, 0, h, .05, .06); [qd(p, e * i - .025, e * i + .025, .05, h - .05, .055) for i in range(1, n)]; qd(p, .05, w - .05, 2.08, 2.14, .055); p.mat('zinco', 0xc4c6c8); qd(p, e - .1, e - .075, .8, 1.4, .09)
    p.piece(('vit2', w, h, n, c), x, y, z, f); s = int(p.R.integers(0, 200)); p.mat('vitrine', 0xffffff, s * 4 + (s % 4 if ramo is None else ramo), w, h); p.quad((x, y, z + .012), (x + w, y, z + .012), (x + w, y + h, z + .012), (x, y + h, z + .012), [(0, 0), (w, 0), (w, h), (0, h)])
def box_(p, c, cor, F={}, mat='reboco', suj=1., barra=None, faces='adef', y0=None):
    x0, x1, z0, z1, h = c[:5]; y0 = p.low if y0 is None else y0
    for q in faces:
        with p.lado(q, x0, x1, z0, z1): par(p, x1 - x0 if q in 'af' else z1 - z0, y0, h, cor, F.get(q, ()), mat, suj, barra)
def block_(p, c, *q, mt='reboco', t='b'): p.mat(mt, c, 3 if mt == 'reboco' else None); p.cx(*q, 0, t)
TEL = dict(nova=(0xc27b56, 'telha'), velha=(0xa06e58, 'telha'), escura=(0x5e4a42, 'telha'), bege=(0xb39c80, 'telha'), cinza=(0x5f6164, 'fibro'), fibro=(0x9a9891, 'fibro'), fibrovelho=(0x74716a, 'fibro'), metal=(0xc2c7c9, 'fibro'), metalazul=(0x48657f, 'fibro'), metalverde=(0x55705f, 'fibro'), metalbranco=(0xdfe1df, 'fibro'))
def ring(p, x0, x1, z0, z1, e, y):
    P = [(x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0), (x0 + e, y, z1 - e), (x1 - e, y, z1 - e), (x1 - e, y, z0 + e), (x0 + e, y, z0 + e)]; p._p(P, [(0, 1, 0)] * 8, [(q[0], q[2]) for q in P], [t for i in range(4) for j in ((i + 1) % 4,) for t in ((i, j, j + 4), (i, j + 4, i + 4))])
def ground_platform(pl): return max(.02, pl - .45)
def platform(p, x0, x1, z0, z1, y, h, c, e=.15, vig=.0, capa=None, forro=1):
    if vig: x0, x1, z0, z1 = x0 - .03, x1 + .03, z0 - .03, z1 + .03
    a, Y = y - vig, y + h; p.mat('reboco', c, 9); X0, X1, Z0, Z1, b = x0 + e, x1 - e, z0 + e, z1 - e, y + ground_platform(h)
    for A, B in (((x0, z1), (x1, z1)), ((x1, z1), (x1, z0)), ((x1, z0), (x0, z0)), ((x0, z0), (x0, z1))): p.quad((A[0], a, A[1]), (B[0], a, B[1]), (B[0], Y, B[1]), (A[0], Y, A[1]))
    with near():
        if forro and vig: p.quad((x0, a, z0), (x1, a, z0), (x1, a, z1), (x0, a, z1))
        p.mat('zinco' if not capa else 'reboco', capa or 0x9aa0a2); ring(p, x0, x1, z0, z1, e, Y + .004)
        p.mat('reboco', esc(c, .85), 9); [p.quad((B[0], b, B[1]), (A[0], b, A[1]), (A[0], Y, A[1]), (B[0], Y, B[1])) for A, B in (((X0, Z1), (X1, Z1)), ((X1, Z1), (X1, Z0)), ((X1, Z0), (X0, Z0)), ((X0, Z0), (X0, Z1)))]
    p.mat('fibro', 0x85847e); p.quad((X0, b, Z1), (X1, b, Z1), (X1, b, Z0), (X0, b, Z0))
def half(p, x0, x1, z0, z1, y, h, b, cor, mt, c, direction=1, oit=1):
    A = dict([(1, ((x1 + b, z0 - b), (x0 - b, z0 - b), (x0 - b, z1 + b), (x1 + b, z1 + b))), (-1, ((x0 - b, z1 + b), (x1 + b, z1 + b), (x1 + b, z0 - b), (x0 - b, z0 - b))), (2, ((x1 + b, z1 + b), (x1 + b, z0 - b), (x0 - b, z0 - b), (x0 - b, z1 + b))), (-2, ((x0 - b, z0 - b), (x0 - b, z1 + b), (x1 + b, z1 + b), (x1 + b, z0 - b)))])[direction]; Y = (y, y, y + h, y + h); q = [(a[0], v, a[1]) for a, v in zip(A, Y)]; telha(p, *q, cor, mt); p.mat('liso', 0xd2cfc6); g = np.array([0, -.09, 0]); q = [np.array(v) for v in q]; p.quad(*[v + g for v in q[::-1]]); [p.quad(q[i] + g, q[(i + 1) % 4] + g, q[(i + 1) % 4], q[i]) for i in range(4)]
    if not oit: return
    f = lambda x, z: y + h * (dict([(1, (z - z0 + b) / (z1 - z0 + 2 * b)), (-1, (z1 + b - z) / (z1 - z0 + 2 * b)), (2, (x1 + b - x) / (x1 - x0 + 2 * b)), (-2, (x - x0 + b) / (x1 - x0 + 2 * b))])[direction]) - .08; p.mat('reboco', c, 7); C = [(x0, z1), (x1, z1), (x1, z0), (x0, z0)]; [p.quad((*(a[0], y - .1), a[1]), (d[0], y - .1, d[1]), (d[0], f(*d), d[1]), (a[0], f(*a), a[1])) for a, d in zip(C, C[1:] + C[:1])]
def covers(p, k, x0, x1, z0, z1, y, tel, c, W=None, b=.55, h=None, edging=0xdedbd2, plank=None, pl=.6, capa=None, forro=1):
    cor, mt = TEL[tel]; v = min(x1 - x0, z1 - z0); incline = .32 if mt == 'telha' else .18
    if k == 'plat': return platform(p, x0, x1, z0, z1, y, pl, c, vig=.0 if not forro else .22, capa=capa, forro=forro)
    if k == 'laje': p.mat('caiado', 0xb1aea5, 7); p.cx(x0 - .35, x1 + .35, y, y + .14, z0 - .35, z1 + .35, 0); return
    if k == '4a': return four_slopes(p, x0, x1, z0, z1, y + .16, h or (v + 2 * b) / 2 * incline * 1.05, b, cor, mt, edging, calhas=0)
    if k in ('meia', 'meiaf'): return half(p, x0, x1, z0, z1, y, h or min(1.6, (z1 - z0) * .14 + .15), min(b, .4), cor, mt, c, 1 if k == 'meia' else -1)
    fr = k == 'f2'; h = h or ((x1 - x0) if fr else (z1 - z0)) / 2 * incline * 1.1; two_slopes(p, x0, x1, z0, z1, y, h, b, cor, mt, c, 1 if fr else 0, edging)
    if plank:
        p.mat('enrolar', plank, 1); T = ([(x0, z1), (x1, z1), ((x0 + x1) / 2, z1)], (0, 0, 1), .014) if fr else None
        if T: A, B, m = T[0]; P = [(A[0], y, z1 + .014), (B[0], y, z1 + .014), (m[0], y + h - .05, z1 + .014)]; p._p(P, [(0, 0, 1)] * 3, [(q[1], q[0]) for q in P], [(0, 1, 2)])
def cuts(p, L, passo=6.):
    if not hasattr(p, 'ground'): return [0, L]
    n = max(1, math.ceil(L / 1.5)); T = np.linspace(0, L, n + 1); h = [p.ground(*(p.M @ np.array([t, 0, 0, 1.]))[[0, 2]]) for t in T]; R = [0]
    while R[-1] < n:
        i = R[-1]; j = n
        while j > i + 1 and max(abs(h[k] - (h[i] + (h[j] - h[i]) * (k - i) / (j - i))) for k in range(i + 1, j)) > .035: j -= 1
        R.append(j)
    return [float(T[i]) for i in R]
def muro(p, x0, x1, h, c, mat='reboco', e=.14, capa=0xa9a59b, y0=-.5, z=0, sol=1, fim=1):
    L = x1 - x0; 
    if L < .06: return
    with p.at(mv(x0, 0, z)):
        X = cuts(p, L); mt = lambda: p.mat(mat, c, 11 if mat == 'reboco' else None, 9, h if mat == 'reboco' else 99); mt()
        g = lambda ya, za, yb, zb: p.strip_of(np.array([[(x, ya, za), (x, yb, zb)] for x in X]), X, [ya, yb]); g(y0, 0, h, 0)
        with near():
            g(h, -e, y0, -e)
            if capa: k = .03; p.mat('concreto', capa); p.strip_of(np.array([[(x, h - k, k), (x, h + k, k), (x, h + k, -e - k)] for x in X]), X, [0, .06, .06 + e], smooth_j=0)
            else: p.strip_of(np.array([[(x, h, 0), (x, h, -e)] for x in X]), X, [0, e])
            mt()
            for x, s in ((0, 0), (L, 1))[:1 + fim]: q = [(x, y0, -e), (x, y0, 0), (x, h, 0), (x, h, -e)]; p.quad(*(q if not s else [q[1], q[0], q[3], q[2]]))
        if sol: solidos(p, L, -e, 0, h)
def solidos(p, L, z0, z1, h): solid(p, 0, L, z0, z1, -.8, h)
def trim_(p, H=None):
    R = []; S = [list(s) for s in p.solidos]
    for k in (0, 1):
        a, b, c, d = (0, 1, 2, 3) if not k else (2, 3, 0, 1); T = sorted([s for s in S if (s[1] - s[0] >= s[3] - s[2]) == (not k)], key=lambda s: s[a]); F = []
        for s in T:
            m = next((q for q in F if s[d] - s[c] < .3 and q[d] - q[c] < .3 and abs(s[c] + s[d] - q[c] - q[d]) < .4 and -.6 < s[a] - q[b] < .4 and min(s[5], q[5]) > .7 and abs(s[4] - q[4]) < .5), None)
            if m: m[b] = max(m[b], s[b]); m[c], m[d] = min(m[c], s[c]), max(m[d], s[d]); m[4] = min(m[4], s[4]); m[5] = min(m[5], s[5])
            else: F.append(list(s))
        for s in F:
            n = 1
            if H and s[b] - s[a] > 3: f = lambda t: H(*((t, (s[2] + s[3]) / 2) if not k else ((s[0] + s[1]) / 2, t))); n = min(4, max(1, math.ceil(abs(f(s[b]) - f(s[a])) / 1.1)))
            for i in range(n): q = list(s); q[a], q[b] = (round(s[a] + (s[b] - s[a]) * j / n, 3) for j in (i, i + 1)); q[5] = round(q[5] + min(0, *(f(u) - f((q[a] + q[b]) / 2) for u in np.linspace(q[a], q[b], 5))), 2) if H and s[b] - s[a] > 3 else q[5]; R.append(q)
    p.solidos[:] = R
def railing2(p, x0, x1, y0, y1, c, tipo='v', z=-.07, U=2., dd=0):
    n, w, k = fits(x1 - x0, U); y0, y1 = round(y0, 2), round(y1, 2); vz = 0x858a86; pos = lambda c, a, b: (p.mat('liso', c), p.cx(-.03, .03, a, b, -.03, .03, 0, 'btc'))
    def f():
        W = U; tipo == 't' or pos(c, y0 - .1, y1 + .03); p.mat('liso', c); reg = lambda y, t=.018: ruler(p, .03, W, y - t, y + t, .012); V = lambda n: np.linspace(0, W, n)[1:-1]
        if tipo in 'vlxad': reg(y0 + .07); reg(y1 - (.1 if tipo != 'l' else .2))
        if tipo == 'v': [wire_(p, x, y0 + .02, y1, .013) for x in V(14)]
        if tipo == 'd': [wire_(p, x, y0 + .02, y1 if i % 2 else (y0 + y1) / 2, .009) for i, x in enumerate(V(19))]; reg((y0 + y1) / 2, .012)
        if tipo == 'l':
            for x in V(12): b = y1 - .07; q = [(x - .012, y0 + .02), (x + .012, y0 + .02), (x + .024, b), (x, y1 + .07), (x - .024, b)]; p._p([(*t, 0) for t in q], [(0, 0, 1)] * 5, q, [(0, 1, 2), (0, 2, 4), (4, 2, 3)])
        if tipo in 'xa':
            m = 4; e = W / m; H = y1 - .1 - y0 - .07
            for i in range(m):
                i and wire_(p, e * i, y0 + .07, y1 - .1); A = (e * i, y0 + .07); B = (e * (i + 1), y1 - .1)
                for q in [[A, B], [(A[0], B[1]), (B[0], A[1])]] if tipo == 'x' else [[(e * (i + .5) + e * .46 * math.cos(t), y1 - .1 - H * .75 * math.sin(t)) for t in np.linspace(0, math.pi, 6)]]:
                    q = np.array(q); g = nz(np.gradient(q, axis=0)) * .012; o = np.stack([-g[:, 1], g[:, 0]], 1); P = np.concatenate([q - o, q + o]); j = len(q); p._p([(*t, .006) for t in P], [(0, 0, 1)] * len(P), P, [t for s in range(j - 1) for t in ((s, s + 1, j + s + 1), (s, j + s + 1, j + s))])
        if tipo == 'h': [ruler(p, .03, W, y - .038, y + .038, .008) for y in np.linspace(y0 + .08, y1 - .05, max(3, round((y1 - y0) / .15)))]
        if tipo == 't': pos(vz, y0 - .3, y1 + .04); [qd(p, 0, W, y - .012, y + .012) for y in (y0 + .04, y1)]; [wire_(p, x, y0 + .04, y1, .004) for x in V(11)]; [qd(p, 0, W, y - .004, y + .004) for y in np.linspace(y0 + .04, y1, 6)[1:-1]]
        if tipo == 'w': p.mat('tijovidro', 0x7f9896); two_(lambda: ruler(p, .04, W - .01, y0 + .04, y1)); p.mat('alu', c); qd(p, .03, W, y1 - .02, y1 + .015, .01)
        if tipo == 'e': [ruler(p, x, x + .11, y0, y1 - (.0 if i % 2 else .06), .012) for i, x in enumerate(np.arange(.05, W - .08, .195))]; reg(y0 + .2, .03); reg(y1 - .25, .03)
        if tipo == 'r': p.mat('enrolar', c, 1); two_(lambda: ruler(p, .03, W, y0, y1))
    with near(): [p.piece(('gd', y0, y1, c, tipo, U, dd), x0 + i * w, 0, z, (lambda: two_(f)) if dd else f, thickness(k)) for i in range(n)]
    c_ = c if tipo != 't' else vz; p.piece(('gf', y0, y1, c_), x1, 0, z, lambda: pos(c_, y0 - .1, y1 + .03)); return n
def gate2(p, x0, x1, h, c, tipo='v', z=-.07, leaves=2, aberto=0, dd=0):
    U = (1.75 if leaves == 2 else 3.4) if x1 - x0 > 1.6 else 1.1; w = (x1 - x0) / leaves; k = w / U; h = round(h, 1)
    def f():
        p.mat('liso', c); rim(p, .02, U - .02, .08, h, .055, .012)
        if tipo in 'vx': [wire_(p, q, .13, h - .05, .012) for q in np.arange(.2, U - .1, .145)]; ruler(p, .07, U - .07, h * .5 - .02, h * .5 + .02, .008)
        if tipo == 'x': [ruler(p, .07, U - .07, y - .01, y + .01, .004) for y in np.arange(.32, h - .1, .2)]
        if tipo == 'h': [ruler(p, .07, U - .07, y - .045, y + .045, .004) for y in np.arange(.24, h - .1, .14)]
        if tipo in 'rcm': q = [(.07, .13), (U - .07, .13), (U - .07, h - .05), (.07, h - .05)]; p.mat('madeira' if tipo == 'm' else 'enrolar', c, 1 if tipo == 'r' else 0); uv = [(t[1], t[0]) for t in q] if tipo != 'r' else q; q = [(*t, 0) for t in q]; p.quad(*q, uv); back_side(p, *q, uv)
    f2 = (lambda: two_(f)) if dd else f
    for i in range(leaves):
        x = x0 + i * w; ch = ('pt', U, h, c, tipo, dd)
        if not aberto: p.piece(ch, x, 0, z, f2, thickness(k))
        else: p.piece(ch, x + (.03 if i == 0 else w - .03), 0, z - .05, f2, mv(0, 0, 0, math.pi / 2) @ thickness(k))
    if not aberto: solid(p, x0, x1, z - .03, z + .03, -.5, h)
GREENS = (0x5f7a3c, 0x4f6b38, 0x6f8446, 0x77883f)
def ball(p, c, r, h, y=0, x=0, z=0, sd=0):
    q = np.random.default_rng(sd); a = np.arange(6) / 6 * 2 * math.pi + q.uniform(0, 1); P = [(x + math.cos(t) * r * R * j, y + h * H * k, z + math.sin(t) * r * R * j) for R, H in ((.82, 0), (1, .5), (.62, .9)) for t, j, k in zip(a, q.uniform(.86, 1.12, 6), q.uniform(.92, 1.1, 6))] + [(x, y + h, z)]; N = [nz(np.array([math.cos(t), v, math.sin(t)])) for v in (-.1, .5, 1.6) for t in a] + [(0, 1, 0)]
    F = [t for j in (0, 6) for i in range(6) for m in ((i + 1) % 6,) for t in ((j + i, j + 6 + i, j + 6 + m), (j + i, j + 6 + m, j + m))] + [(12 + i, 18, 12 + (i + 1) % 6) for i in range(6)]; p.mat('grama', c); p._p(P, N, [(q_[0], q_[2]) for q_ in P], F)
def bush(p, x, z, s=1., flower=None, v=0):
    s = min((.6, .8, 1.), key=lambda q: abs(q - s)); v %= 4
    def f():
        ball(p, GREENS[v], .5 * s, .85 * s, -.05, sd=v + 1)
        if flower: p.mat('liso', flower); q = np.random.default_rng(v + 9); [p.quad(*[(c[0] + u * m, c[1] + t * .05 * s, c[2] + w * m) for u, t, w in ((-n[2], -1, n[0]), (n[2], -1, -n[0]), (n[2], 1, -n[0]), (-n[2], 1, n[0]))]) for a, y in zip(q.uniform(0, 6.28, 7), q.uniform(.3, .8, 7)) for n in ((math.cos(a), 0, math.sin(a)),) for m in (.06 * s,) for r in (.53 * s * math.sqrt(max(.1, 1.02 - (y - .35) ** 2 * 2)),) for c in ((n[0] * r, y * .9 * s, n[2] * r),)]
    p.piece(('moi', s, flower, v), x, 0, z, f)
def grass(p, x, z, s=1., v=0):
    s = min((.6, .9, 1.2), key=lambda q: abs(q - s)); v %= 3
    def f():
        q = np.random.default_rng(v + 3); p.mat('grama', (0x86975a, 0x9a9a5c, 0x74894c)[v]); P, N, F = [], [], []
        for a, r, h in zip(np.arange(7) * .9 + q.uniform(0, .4, 7), q.uniform(.15, .45, 7) * s, q.uniform(.35, .7, 7) * s): k = len(P); P += [(math.cos(a) * .1 + math.cos(a + g) * .06, 0, math.sin(a) * .1 + math.sin(a + g) * .06) for g in (0, 2.1, 4.2)] + [(math.cos(a) * r, h, math.sin(a) * r)]; N += [(math.cos(a + g) * .6, .8, math.sin(a + g) * .6) for g in (0, 2.1, 4.2)] + [(0, 1, 0)]; F += [(k + i, k + 3, k + (i + 1) % 3) for i in range(3)]
        p._p(P, N, [(0, 0)] * len(P), F)
    p.piece(('cap', s, v), x, 0, z, f)
def vase(p, x, z, v=0):
    def f(): p.mat('concreto' if v % 2 else 'reboco', 0xa7a39a if v % 2 else 0x9a5f45); p.tube([(0, 0, 0), (0, .42, 0)], [.17, .25], 6); ball(p, GREENS[v % 4], .3, .5, .4, sd=v + 5)
    p.piece(('vas', v), x, 0, z, f)
def hedge2(p, x0, x1, h=1.3, z=-.45, cor=0x3a4c2a, passo=1.5):
    with p.at(mv(x0, 0, z + .2)):
        L = x1 - x0; n = max(2, round(L / passo)); q = np.random.default_rng(int(L * 10)); X = np.linspace(0, L, n + 1); p.mat('grama', cor); pf = [(-.3, -.08), (.5, -.06), (.84, -.1), (.86, -.36), (.5, -.4), (-.3, -.38)]
        A = np.array([[(x, h * y * (1 + q.uniform(-.05, .05) if y > .5 else 1), w + q.uniform(-.03, .03)) for y, w in pf] for x in X]); p.strip_of(A, X, [0, 1, 1.4, 1.7, 2.1, 2.9], smooth_i=1, smooth_j=1); [p.quad(*[(x, h * y, w) for y, w in ((-.3, -.38), (-.3, -.08), (.82, -.1), (.82, -.36))]) for x in (0, L)]; solidos(p, L, -.47, .0, h)
    m = min(8, max(1, round((x1 - x0) / passo))); [plan(p, 'sebe', x0 + (i + .5) * (x1 - x0) / m, z, round(h * (.98 + .08 * ((i * 7) % 3) / 2), 2)) for i in range(m)]
def precast(p, x0, x1, h, c=0xaaa69c, z=0):
    n, w, k = fits(x1 - x0, 2.2); h = round(h, 1)
    def f():
        p.mat('concreto', c); p.cx(-.07, .07, -.4, h + .06, -.12, .02, 0, 'bt'); m = max(2, round(h / .5)); qd(p, .07, 2.2, -.3, h, -.025); p.quad((.07, h, -.025), (2.2, h, -.025), (2.2, h, -.075), (.07, h, -.075)); p.quad((2.2, -.3, -.075), (.07, -.3, -.075), (.07, h, -.075), (2.2, h, -.075)); p.mat('concreto', esc(c, .55)); [qd(p, .07, 2.2, h * i / m - .012, h * i / m + .012, -.016) for i in range(1, m)]
    for i in range(n): p.piece(('pre', h, c), x0 + i * w, 0, z, f, thickness(k))
    p.mat('concreto', c); p.cx(x1 - .07, x1 + .07, -.4, h + .06, z - .12, z + .02, 0, 'bt')
    with p.at(mv(x0, 0, z)): solidos(p, x1 - x0, -.12, .02, h)
def cutout(p, x0, x1, z0, z1, y):
    from district import world_
    W = world_(); C = np.array([p.world_(x, z) for x, z in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]); A = np.array(p.world_(0, 0)); u, v = np.array(p.world_(1, 0)) - A, np.array(p.world_(0, 1)) - A; ids, P, T = {}, [], []
    (i0, j0), (i1, j1) = np.floor((C.min(0) - (W.X0, W.Z0)) / 4).astype(int), np.floor((C.max(0) - (W.X0, W.Z0)) / 4).astype(int)
    def vert(q):
        k = (round(q[0], 2), round(q[1], 2))
        if k not in ids: ids[k] = len(P); P.append((float(q[0]), y, float(q[1])))
        return ids[k]
    for i in range(i0, i1 + 1):
        for j in range(j0, j1 + 1):
            g = lambda a, b: np.array([W.X0 + (i + a) * 4, W.Z0 + (j + b) * 4])
            for t in ((g(0, 0), g(1, 0), g(0, 1)), (g(1, 0), g(1, 1), g(0, 1))):
                Q = [((q - A) @ u, (q - A) @ v) for q in t]
                for k, limits, sg in ((0, x0, 1), (0, x1, -1), (1, z0, 1), (1, z1, -1)):
                    R = []
                    for a, b in zip(Q, Q[1:] + Q[:1]):
                        da, db = (a[k] - limits) * sg, (b[k] - limits) * sg
                        if da >= 0: R.append(a)
                        if (da > 0) != (db > 0) and da != db: h = da / (da - db); R.append((a[0] + (b[0] - a[0]) * h, a[1] + (b[1] - a[1]) * h))
                    Q = R
                    if len(Q) < 3: break
                if len(Q) < 3: continue
                n = list(dict.fromkeys(vert(q) for q in Q)); ar = sum(P[a][0] * P[b][2] - P[b][0] * P[a][2] for a, b in zip(n, n[1:] + n[:1]))
                if len(n) < 3 or abs(ar) < .02: continue
                n = n if ar < 0 else n[::-1]; T += [(n[0], n[k], n[k + 1]) for k in range(1, len(n) - 1)]
    return P, T
def piso(p, x0, x1, z0, z1, mt, c, y=.1, alvo=None, passo=4., tol=.045):
    n, m = max(1, math.ceil((x1 - x0) / passo - .05)), max(1, math.ceil((z1 - z0) / passo - .05)); f = (lambda x, z: alvo(x, z)) if alvo else (lambda x, z: y)
    if hasattr(p, 'ground'):
        h = lambda x, z: p.ground(x, z) + f(x, z); xs, zs = np.linspace(x0, x1, max(3, n * 2 + 1)), np.linspace(z1, z0, max(3, m * 2 + 1)); T = np.array([[h(a, b) for b in zs] for a in xs])
        def erro(i, j):
            e = 0
            for A, us, vs, k in ((T, xs, zs, i), (T.T, zs, xs, j)):
                g = np.linspace(0, len(us) - 1, k + 1); o = np.arange(len(us)); q = np.array([np.interp(o, g, np.array([np.interp(t, o, l) for t in g])) for l in A.T]); e = max(e, np.abs(q - A.T).max())
            return e
        n, m = min(((i, j) for i in range(1, n + 1) for j in range(1, m + 1) if (i, j) == (n, m) or erro(i, j) < tol), key=lambda q: q[0] * q[1])
        if not alvo and hasattr(p, 'world_') and (x1 - x0) * abs(z1 - z0) > 30 and erro(n, m) > tol: P, T = cutout(p, x0, x1, min(z0, z1), max(z0, z1), y); p.mat(mt, c); p._p(P, [(0, 1, 0)] * len(P), [(q[0], -q[2]) for q in P], T); return
    X, Z = np.linspace(x0, x1, n + 1), np.linspace(z1, z0, m + 1); P = [(x, f(x, z), z) for x in X for z in Z]; p.mat(mt, c); p._p(P, [(0, 1, 0)] * len(P), [(q[0], -q[2]) for q in P], [t for i in range(n) for j in range(m) for a in (i * (m + 1) + j,) for t in ((a, a + m + 1, a + m + 2), (a, a + m + 2, a + 1))])
def water_tank2(p, x, y, z, tipo=0):
    def f(): p.mat('liso' if not tipo else 'concreto', (0x2f6fb0, 0xa3a199)[tipo]); p.tube([(0, 0, 0), (0, .86, 0)], [.55, .66], 8); p.tube([(0, .86, 0), (0, 1.05, 0)], [.7, .1], 8)
    p.piece(('cx', tipo), x, y, z, f)
def antenna2(p, x, y, z, tipo=0):
    def f():
        if tipo: p.mat('zinco', 0x8e9395); p.cx(-.02, .02, -.3, 2., -.02, .02, 0, 'btc'); qd(p, -.7, .7, 1.85, 1.885); [p.quad((q - .012, 1.87, -.3), (q + .012, 1.87, -.3), (q + .012, 1.87, .3), (q - .012, 1.87, .3)) for q in (-.6, -.2, .2, .6)]
        else: t = np.arange(8) / 8 * 2 * math.pi; P = [(0, 0, .28)] + [(math.cos(a) * .48, math.sin(a) * .38, .4) for a in t]; p.mat('liso', 0xb4b7b6); p._p(P, [(0, 0, 1)] + [nz(np.array([-math.cos(a) * .5, -math.sin(a) * .5, 1])) for a in t], [(0, 0)] * 9, [(0, i + 1, (i + 1) % 8 + 1) for i in range(8)]); p._p([(a, b, c - .02) for a, b, c in P], [(0, 0, -1)] * 9, [(0, 0)] * 9, [(0, (i + 1) % 8 + 1, i + 1) for i in range(8)]); p.mat('zinco', 0x8e9395); p.quad((-.02, -.05, 0), (.02, -.05, 0), (.02, 0, .28), (-.02, 0, .28)); p.quad((-.012, -.38, .38), (.012, -.38, .38), (.012, -.02, .7), (-.012, -.02, .7))
    g = lambda: two_(f); p.piece(('ant', tipo), x, y, z, g)
def air_conditioner(p, x, y, z):
    def f(): p.mat('liso', 0xdfe0dc); p.cx(-.4, .4, 0, .55, .1, .4, 0, 'tb'); p.mat('borracha', 0x2a2d2e); a = np.arange(6) / 6 * 2 * math.pi; p._p([(-.1 + math.cos(t) * .22, .28 + math.sin(t) * .22, .412) for t in a], [(0, 0, 1)] * 6, [(0, 0)] * 6, [(0, i, i + 1) for i in range(1, 5)])
    p.piece(('ac',), x, y, z, f)
def meter2(p, x, y, z=0):
    def f(): p.mat('liso', 0xc9c9c2); p.cx(-.18, .18, -.25, .25, 0, .1, 0, 'tb'); p.mat('vidro', 0xffffff, 41.5, .2, .2); qd(p, -.1, .1, .02, .18, .112); p.mat('zinco', 0xa9adad); qd(p, -.02, .02, .25, 1.4, .04)
    p.piece(('med',), x, y, z, f)
def trash_can(p, x, z):
    def f(): p.mat('liso', 0x4a5a50); p.cx(-.03, .03, -.3, .95, -.03, .03, 0, 'btc'); P = [(x_, y, z_) for y in (.96, 1.0, 1.26, 1.3) for x_, z_ in ((-.3, .2), (.3, .2), (.3, -.2), (-.3, -.2))]; N = [nz(np.array([q[0], 0, q[2]])) for q in P]; p._p(P, N, [(0, 0)] * 16, [(0, 1, 2), (0, 2, 3)] + [t for b in (0, 8) for i in range(4) for j in ((i + 1) % 4,) for t in ((b + i, b + j, b + 4 + j), (b + i, b + 4 + j, b + 4 + i))]); [qd(p, a - .01, a + .01, 1., 1.26, b) for a in (-.29, 0, .29) for b in (-.2, .2)]
    g = lambda: two_(f); p.piece(('lix',), x, 0, z, g)
def clothesline(p, x, z, w=3.2, ry=0):
    def f():
        p.mat('madeira', 0x7a6a58); [p.cx(a - .04, a + .04, -.4, 1.75, -.04, .04, 0, 'btc') for a in (0, w)]; p.mat('zinco', 0xb9bbbb); qd(p, 0, w, 1.695, 1.71)
        for a, l, h, c in ((.3, .5, .7, 0xd8d4c8), (1., .45, .55, 0x6f8aa3), (1.65, .7, .8, 0xc6b7a2), (2.5, .4, .6, 0x9c5f56)): p.mat('liso', c); ruler(p, a, a + l, 1.7 - h, 1.7, .006)
    g = lambda: two_(f); p.piece(('var', w), x, 0, z, g, mv(0, 0, 0, ry))
def pillar(p, x, z, y0, y1, c, tipo=0):
    a = round(math.ceil((y1 - y0) * 10 - .01) / 10, 1)
    with near(): p.piece(('pil', a, c, tipo), x, y1 - a, z, lambda: pillar_(p, 0, 0, 0, a, c, tipo))
def pillar_(p, x, z, y0, y1, c, tipo):
    if tipo == 1: p.mat('reboco', c, 3); p.tube([(x, y0, z), (x, y1, z)], .13, 7)
    else: r = (.13, 0, .065, .035)[tipo]; p.mat(('reboco', '', 'madeira', 'liso')[tipo], c, 3 if not tipo else None); p.cx(x - r, x + r, y0, y1, z - r, z + r, 0, 'bc')
def downspout2(p, x, h, z=0, c=BR): a = round(h, 1); p.piece(('desc', a, c), x, h - a, z, lambda: miudo(lambda: (p.mat('liso', c), p.cx(-.04, .04, 0, a, .03, .11, 0, 'tbc'), p.quad((-.04, a - .04, .1), (.04, a - .04, .1), (.04, a - .02, .5), (-.04, a - .02, .5)))))
def canopy2(p, x, y, w, c):
    w = round(w, 1); p.piece(('told', w, c), x, y, 0, lambda: two_(lambda: (p.mat('liso', c), p.quad((0, -.35, .75), (w, -.35, .75), (w, .12, 0), (0, .12, 0)), back_side(p, (0, -.35, .75), (w, -.35, .75), (w, .12, 0), (0, .12, 0)), ruler(p, 0, w, -.52, -.35, .75))))
def solar(p, x, y, z, incline):
    def f(): p.mat('borracha', 0x1c2430); a = incline; p.quad((-1, .12, .0), (1, .12, .0), (1, .12 + 1.6 * math.sin(a), -1.6 * math.cos(a)), (-1, .12 + 1.6 * math.sin(a), -1.6 * math.cos(a))); p.mat('alu', 0xb9bdbd); qd(p, -1, 1, .06, .13, .004)
    p.piece(('sol', round(incline, 2)), x, y, z, f)
def chimney(p, x, y, z, h=1.2, c=0x9c6a52): p.mat('tijolo', c); p.cx(x - .25, x + .25, y - .8, y + h, z - .25, z + .25, 0, 'bc'); p.mat('concreto', 0x8f8b82); p.cx(x - .32, x + .32, y + h, y + h + .08, z - .32, z + .32, 0, 'b')
def shelter(p, x0, x1, z0, z1, h=2.4, cor=0x9a9891, post=0x6b5644, y=0):
    half(p, x0, x1, z0, z1, h + y, .35, .2, cor, 'fibro', 0, 1, 0); [pillar(p, x, z, -.5, h + y + (.3 if z > (z0 + z1) / 2 else .02), post, 2) for x in (x0 + .08, x1 - .08) for z in (z0 + .08, z1 - .08)]
