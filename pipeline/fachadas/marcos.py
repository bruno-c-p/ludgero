# Lugares marcantes, com as medidas tiradas do Street View e das fotos do lugar: pórtico da Rodovia Daniel Bruning e capela com a cruz do Morro da Cruz.
from pecas import *
def base3(o, x, y, z): m = np.eye(4); m[:3, 0], m[:3, 1], m[:3, 2], m[:3, 3] = x, y, z, o; return m
def viga(p, a, b, w, d, n=(0, 0, 1), ch=.02, tira='', fora=0): # peça de seção retangular de a até b; w no plano, d para fora do plano n
    a, b, n = np.array(a, float), np.array(b, float), nz(np.array(n, float)); y = b - a; L = np.linalg.norm(y); y = y / L; n = nz(n - y * (n @ y)); x = np.cross(y, n)
    with p.em(base3(a, x, y, n)): p.cx(-w / 2, w / 2, 0, L, fora - d / 2, fora + d / 2, ch, tira)
TIJ, MAD, TEL = 0xcf8a5a, 0x42291f, 0x4a4440
def portico(p): # x = 0 no eixo da rodovia, z = 0 no meio da espessura; +z olha para quem chega
    D = 1.3; yb, yv, ya = 6.7, 7.5, 13.15 # fundo e topo da viga, ponta do frontão
    oe = lambda y: 10.6 - 1.9 * y / yb; oi = lambda y: 7.9 - 1.4 * y / yb  # borda de fora e de dentro da perna
    te = lambda x: ya - .02 - .625 * abs(x)      # linha de baixo do telhado
    for z in (1, -1):
        with p.em(mv(0, 0, 0, 0 if z > 0 else math.pi)):
            for s in (-1, 1):
                f = lambda t, y: s * (oi(y) + (oe(y) - oi(y)) * t); P = lambda t, y, k=0: (f(t, y), y, D + k)
                p.mat('tijolo', TIJ); c = [P(0, -.4), P(1, -.4), P(1, yb), P(0, yb)]; c = c if s > 0 else [c[1], c[0], c[3], c[2]]; p.quad(*c, uv=[(q[0], q[1]) for q in c], lm=1, tinta=[('base', .4, .5)])
                p.mat('madeira', MAD)
                for t in (.07, .93): viga(p, P(t, -.4, .03), P(t, yb + .3, .03), .34, .16)
                for y in (2.15, 4.35): viga(p, P(0, y, .03), P(1, y, .03), .24, .13)
                for (a, b), (y0, y1) in zip(((.62, .62), (.62, .58), (.55, .5)), ((-.4, 2.15), (2.15, 4.35), (4.35, yb))): viga(p, P(a, y0, .02), P(b, y1, .02), .2, .1)
                p.cx(*sorted((f(.32, 1.25), f(1.12, 1.25))), 1.1, 1.38, D - .05, D + .42, .015) # prateleira de jardineira
            # frontão de tijolo
            p.mat('tijolo', TIJ); xm = (ya - yv) / .625
            p._p([(-xm, yv, D), (xm, yv, D), (0, ya, D)], [(0, 0, 1)] * 3, [(-xm, yv), (xm, yv), (0, ya)], [(0, 1, 2)], np.array([[p.item(2 * xm, ya - yv, [('topo', ya - yv, .4)]), 0, 0], [p.ki - 1, 2 * xm, 0], [p.ki - 1, xm, ya - yv]], float))
            p.mat('madeira', MAD); p.cx(-9.2, 9.2, yb, yv, D - .1, D + .16, .02) # viga do letreiro
            for y in (8.95, 10.45): e = (ya - y) / .625; viga(p, (-e, y, D + .03), (e, y, D + .03), .26, .13)
            for x, y0, y1 in ((-5.6, yv, 8.95), (5.6, yv, 8.95), (-3.1, yv, 10.45), (3.1, yv, 10.45), (-.75, yv, 12.5), (.75, yv, 12.5)): viga(p, (x, y0, D + .02), (x, y1, D + .02), .24, .11)
            for s in (-1, 1): viga(p, (s * 9, te(9) - .12, D + .04), (0, te(0) - .12, D + .04), .3, .14)
            # janela de folhas quadriculadas e jardineira
            x0, x1, y0, y1 = -.62, .62, 9.08, 10.32; p.mat('borracha', 0x8d99a6); p.quad((x0, y0, D + .012), (x1, y0, D + .012), (x1, y1, D + .012), (x0, y1, D + .012))
            p.mat('madeira', MAD)
            for x in (x0 + .04, -.04, .04, x1 - .04): p.cx(x - .04, x + .04, y0, y1, D, D + .07, .006, 't')
            for y in (y0 + .04, y1 - .04): p.cx(x0, x1, y - .04, y + .04, D, D + .07, .006, 't')
            for x in (-.31, .31): p.cx(x - .013, x + .013, y0, y1, D, D + .05, 0, 't')
            for y in (9.49, 9.9): p.cx(x0, x1, y - .013, y + .013, D, D + .05, 0, 't')
            p.cx(-.95, .95, 8.72, 9.02, D, D + .42, .015, 't')
            brasao(p, 0, 11.35, D + .02)
    # faces de dentro e de fora das pernas, forro da viga
    for s in (-1, 1):
        for g, k in ((oi, -1), (oe, 1)):
            with_ = lambda y, z, o=0: (s * (g(y) + k * o), y, z); n = nz(np.array([s * k, .24 if k > 0 else .2, 0])); c = [with_(-.4, D), with_(-.4, -D), with_(yb, -D), with_(yb, D)]; c = c if s * k > 0 else [c[1], c[0], c[3], c[2]]
            p.mat('tijolo', TIJ); p.quad(*c, uv=[(q[2], q[1]) for q in c], lm=1, tinta=[('base', .4, .5)]); p.mat('madeira', MAD)
            for y in (2.15, 4.35): viga(p, with_(y, -D, .02), with_(y, D, .02), .24, .12, n)
            for a, b, y0, y1 in ((.35, .35, -.4, 2.15), (-.3, -.3, 2.15, 4.35), (.3, .3, 4.35, yb)): viga(p, with_(y0, a, .02), with_(y1, b, .02), .2, .1, n)
            for z in (-D + .12, D - .12): viga(p, with_(-.4, z, .02), with_(yb, z, .02), .3, .1, n)
    p.mat('madeira', 0x2c1c15); p.quad((-8.8, yb + .01, -D), (8.8, yb + .01, -D), (8.8, yb + .01, D), (-8.8, yb + .01, D), lm=1)
    p.mat('madeira', MAD)
    for x in (-6.2, -3.1, 0, 3.1, 6.2): p.cx(x - .1, x + .1, yb - .03, yb + .12, -D, D, .012)
    # telhado: água reta que abre no beiral, ripado de baixo, testeira com lambrequim, mãos-francesas
    zb = D + 1.55; Q = [(0, ya + .32), (8.0, ya + .32 - 5.0), (9.4, ya + .32 - 5.75), (11.0, 7.45)]
    for s in (-1, 1):
        l = 0
        for (xa, h0), (xb, h1) in zip(Q, Q[1:]):
            t = math.hypot(xb - xa, h1 - h0); a, b, c, d = (s * xb, h1, zb * s), (s * xb, h1, -zb * s), (s * xa, h0, -zb * s), (s * xa, h0, zb * s); fi = max(1, round(t / .33)) if p.q else 1; up = nz(np.array([s * (h0 - h1), xb - xa, 0]))
            A = []
            for i in range(fi): # fiadas de telha chata: cada uma sobe 2,5 cm na ponta
                for r, e in ((i / fi, .028 if p.q else 0), ((i + 1) / fi, 0)): A.append([np.array([s * (xb + (xa - xb) * r), h1 + (h0 - h1) * r, z]) + up * e for z in (zb * s, -zb * s)])
            A = np.array(A).transpose(1, 0, 2); v = np.repeat(np.arange(fi + 1), 2)[1:-1] * t / fi; p.mat('fibro', TEL); p.fita(A, [0, 2 * zb], v, lisoj=0, lm=1, tinta=[('telha', 1)])
            p.mat('madeira', 0x2c1c15); o = -up * .1; p.quad(*[np.array(q) + o for q in (b, a, d, c)], lm=1); l += t
            for z in (zb, -zb): p.mat('madeira', MAD); viga(p, np.array([s * xb, h1, z]) - up * .08, np.array([s * xa, h0, z]) - up * .08, .24, .06, ch=.01)
        p.mat('madeira', MAD); p.cx(*sorted((s * 10.97, s * 11.04)), 7.22, 7.48, -zb, zb, .008)
        p.mat('zinco', 0x3b3230); p.tubo([(s * 11.1, 7.4, -zb), (s * 11.1, 7.4, zb)], .07, 8)
        L = [(np.array(a, float), np.array(b, float)) for a, b in zip(Q, Q[1:])]; T = sum(np.linalg.norm(b - a) for a, b in L); N = round(T / .3)
        def recorte(): # lambrequim: tábua com ponta arredondada e furo escuro
            p.mat('madeira', 0x5a3a2c); n = 9 if p.q else 5; t = np.linspace(0, math.pi, n); r = .145; pt = [(-r, 0), *[(-r * math.cos(k), -.13 - r * math.sin(k)) for k in t], (r, 0)]; p._p([(x, y, .014) for x, y in pt] + [(x, y, -.014) for x, y in pt], [(0, 0, 1)] * len(pt) + [(0, 0, -1)] * len(pt), pt + pt, [f for i in range(1, len(pt) - 1) for f in ((0, i, i + 1), (len(pt), len(pt) + i + 1, len(pt) + i))])
            if p.q: p.mat('borracha', 0x140d0a); p.disco(0, -.14, .016, .05, 8); 
        for i in range(N):
            d = (i + .5) * T / N
            for a, b in L:
                k = np.linalg.norm(b - a)
                if d <= k: break
                d -= k
            q = a + (b - a) * d / k; [p.peca(('lam',), s * q[0], q[1] - .2, z, recorte) for z in (zb + .035, -zb - .035)]
        for z in (1, -1): # caibros que seguram o beiral
            for x in (1.6, 3.7, 5.8, 7.9): viga(p, (s * x, te(x) - .55, z * D), (s * (x + .25), te(x) + .12, z * (zb - .12)), .12, .14, (0, 1, 0), .01)
        for z in (-1.1, 1.1): viga(p, (s * 8.75, 6.6, z), (s * 10.8, 7.35, z), .14, .16, ch=.01)
        for z in (-zb + .3, -.9, .9, zb - .3): viga(p, (s * 8.2, te(8.2) - .02, z), (s * 10.95, 7.3, z), .14, .1, ch=.01)
    p.mat('zinco', 0x3a3230); p.tubo([(0, ya + .33, -zb - .04), (0, ya + .33, zb + .04)], .11, 8, 0, 1); p.cx(-.03, .03, ya + .3, ya + .85, zb - .1, zb - .04, .004); p.cx(-.03, .03, ya + .3, ya + .85, -zb + .04, -zb + .1, .004)
def brasao(p, x, y, z): # escudo do município: coroa, campo amarelo e verde, faixa vermelha
    k = [(-.3, .26), (.3, .26), (.3, -.06), (.2, -.26), (0, -.4), (-.2, -.26), (-.3, -.06)]
    def forma(e, h, c, s=1.): p.mat('liso', c); q = [(x + a * s, y + b * s, z + h) for a, b in k][::-1]; q = q[::-1]; p._p(q, [(0, 0, 1)] * 7, k, [(0, i + 1, i) for i in range(1, 6)])
    forma(0, .03, 0xf1efe8, 1.12); forma(0, .034, 0xd9b52c)
    p.mat('liso', 0x2f7a3a); p.quad((x - .27, y - .1, z + .037), (x + .27, y - .1, z + .037), (x + .27, y + .02, z + .037), (x - .27, y + .02, z + .037)); p.mat('liso', 0x9b2a22); p.cx(x - .42, x + .42, y - .52, y - .4, z, z + .04, .006, 't')
    p.mat('liso', 0xc9a227); p.cx(x - .3, x + .3, y + .32, y + .4, z, z + .05, .004, 't'); [p.cx(x + a - .045, x + a + .045, y + .4, y + .52, z, z + .05, .004, 't') for a in (-.24, -.08, .08, .24)]
AZ, BR, GR = 0x24508f, 0xf3f2ee, 0x9a9b9c
def santacruz(p): # capela e cruz no alto do morro. x cresce para a direita de quem sobe a escadaria; z = 0 no pé do primeiro degrau
    # pátio de pedra em três degraus largos
    for i, (y, z) in enumerate(((.17, 0), (.34, -.75), (.51, -1.5))):
        p.mat('pedra', 0xa5a5a4); p.cx(-6.4 if i < 2 else -6.4, 3.4, y - .17 if i else -.6, y, -9.2, z, .02, 'bt', lm=1, tinta=[('chao', .35)])
    y0 = .51
    # ---- capela ----
    w, d, h = 1.7, 3.5, 3.55; cx_, zf = -3.4, -3.0
    with p.em(mv(cx_, y0, zf)):
        inc = .09 # paredes que afinam para cima, com quina engrossada
        ar, yi, hh = .86, .12, 2.05
        def par(x0, x1, y1, z, vs=()): parede(p, x0, x1, 0, y1, BR, vs, z, 'reboco', .3)
        # frente com o vão em arco
        n = 15 if p.q else 7; t = np.linspace(math.pi, 0, n); it = p.item(2 * w, h, [('base', 0, .3), ('topo', h, .25)]); p.mat('reboco', BR); P, F = [], []
        def face(a, b, c, e):
            k = len(P); P.extend([a, b, c, e]); F.extend([(k, k + 1, k + 2), (k, k + 2, k + 3)])
        face((-w, 0), (-ar, 0), (-ar, hh), (-w, hh)); face((ar, 0), (w, 0), (w, hh), (ar, hh)); face((-w, hh), (-ar, hh), (-ar, h), (-w, h)); face((ar, hh), (w, hh), (w, h), (ar, h))
        for a, b in zip(t, t[1:]): q = lambda k: (ar * math.cos(k), hh + ar * math.sin(k)); face(q(a), q(b), (q(b)[0], h), (q(a)[0], h))
        p._p([(a, b, 0) for a, b in P], [(0, 0, 1)] * len(P), P, F, np.array([[it, a + w, b] for a, b in P], float))
        G = [(-ar, 0), *[(ar * math.cos(k), hh + ar * math.sin(k)) for k in t], (ar, 0)]; A = np.array([[(x, y, 0), (x, y, -.22)] for x, y in G]); p.fita(A, np.linspace(0, 6, len(G)), [0, .22], lm=1, inv=0)
        # bandeira em leque de madeira e vidro
        p.mat('madeira', 0x4a2a1a); p.cx(-ar, ar, hh - .05, hh + .03, -.17, -.09, .006); r = .42; [p.tubo([(x1 * math.cos(k), hh + x1 * math.sin(k), -.13), (x2 * math.cos(k), hh + x2 * math.sin(k), -.13)], .02, 5) for k in np.linspace(0, math.pi, 8)[1:-1] for x1, x2 in ((.2, ar),)]
        for q in (.2, .5, ar - .03): p.tubo([(q * math.cos(k), hh + q * math.sin(k), -.13) for k in np.linspace(0, math.pi, 11)], .02, 5)
        p.mat('tijovidro', 0x1d2226); p._p([(0, hh, -.14)] + [(ar * math.cos(k), hh + ar * math.sin(k), -.14) for k in t[::-1]], [(0, 0, 1)] * (n + 1), [(0, 0)] * (n + 1), [(0, i, i + 1) for i in range(1, n)])
        # lados com janela em arco, fundo
        for s in (-1, 1):
            with p.em(mv(s * w, 0, -d / 2, s * math.pi / 2)):
                a, b, yv = .3, 1.95, 1.15; n2 = 9 if p.q else 5; t2 = np.linspace(math.pi, 0, n2); it = p.item(d, h, [('base', 0, .3), ('topo', h, .25)]); p.mat('reboco', BR); P.clear(); F.clear()
                face((-d / 2, 0), (d / 2, 0), (d / 2, yv), (-d / 2, yv)); face((-d / 2, yv), (-a, yv), (-a, h), (-d / 2, h)); face((a, yv), (d / 2, yv), (d / 2, h), (a, h))
                for e, g in zip(t2, t2[1:]): q = lambda k: (a * math.cos(k), yv + b - a + a * math.sin(k)); face(q(e), q(g), (q(g)[0], h), (q(e)[0], h))
                p._p([(x, y, 0) for x, y in P], [(0, 0, 1)] * len(P), list(P), list(F), np.array([[it, x + d / 2, y] for x, y in P], float))
                G = [(-a, yv), *[(a * math.cos(k), yv + b - a + a * math.sin(k)) for k in t2], (a, yv), (-a, yv)]; A = np.array([[(x, y, 0), (x, y, -.16)] for x, y in G]); p.fita(A, np.linspace(0, 4, len(G)), [0, .16], lisoi=0)
                p.mat('tijovidro', 0x20262b); q = G[:-1]; p._p([(x, y, -.13) for x, y in q], [(0, 0, 1)] * len(q), q, [(0, i + 1, i) for i in range(1, len(q) - 1)])
                p.mat('madeira', 0x4a2a1a); p.tubo([(x * .93, y, -.1) for x, y in G], .03, 5); p.cx(-.02, .02, yv, yv + b, -.12, -.08, .004); [p.cx(-a, a, y - .012, y + .012, -.12, -.09, 0) for y in np.arange(yv + .33, yv + 1.7, .33)]
        with p.em(mv(0, 0, -d, math.pi)): par(-w, w, h, 0)
        # por dentro: piso, paredes azuladas, forro, altar com a cruz e bancos
        e = .2; p.mat('reboco', 0xc9d5df); [p.quad(*q, lm=1) for q in (((-w + e, 0, -e), (-w + e, 0, -d + e), (-w + e, h, -d + e), (-w + e, h, -e)), ((w - e, 0, -d + e), (w - e, 0, -e), (w - e, h, -e), (w - e, h, -d + e)), ((-w + e, 0, -d + e), (w - e, 0, -d + e), (w - e, h, -d + e), (-w + e, h, -d + e)))]
        p.mat('granito', 0x8a5b45); p.quad((-w + e, .02, 0), (w - e, .02, 0), (w - e, .02, -d + e), (-w + e, .02, -d + e), lm=1); p.mat('madeira', 0x6b4a33); p.quad((-w + e, h - .1, -d + e), (w - e, h - .1, -d + e), (w - e, h - .1, -e), (-w + e, h - .1, -e), lm=1)
        p.mat('liso', 0xe9e6df); p.cx(-.7, .7, 0, .95, -d + e, -d + .75, .012, 'bt'); p.mat('madeira', 0x3a2418); p.cx(-.045, .045, 1.05, 2.1, -d + e, -d + e + .06, .005, 't'); p.cx(-.32, .32, 1.68, 1.77, -d + e, -d + e + .06, .005, 't')
        for s in (-1, 1): p.mat('madeira', 0x4a2e1f); p.cx(*sorted((s * (w - e), s * (w - e - .36))), .4, .45, -d + .9, -.5, .008); [p.cx(*sorted((s * (w - e - .05), s * (w - e - .3))), .02, .4, z - .03, z + .03, 0) for z in (-d + 1.1, -.7)]
        p.mat('liso', AZ); p.cx(-ar - .06, ar + .06, -.02, .12, -.3, .14, .012, 'b')
        # quinas engrossadas na base, cimalha azul em volta, frontão curvo, pináculos e cruz
        p.mat('reboco', BR)
        for s in (-1, 1):
            for z0, z1 in ((-.36, .1), (-d - .1, -d + .36)): x0, x1 = sorted((s * (w - .34), s * (w + .1))); b = [(x0, 0, z1), (x1, 0, z1), (x1, 0, z0), (x0, 0, z0)]; k = .11; X0, X1 = sorted((s * (w - .34), s * (w + .005))); u = [(X0, h, z1 - k * .85 if z1 > 0 else z1), (X1, h, z1 - k * .85 if z1 > 0 else z1), (X1, h, z0 if z1 > 0 else z0 + k * .85), (X0, h, z0 if z1 > 0 else z0 + k * .85)]; [p.quad(b[i], b[(i + 1) % 4], u[(i + 1) % 4], u[i], lm=1, tinta=[('base', 0, .3)]) for i in range(4)]
        cimalha(p, [(-w, -d), (-w, 0), (w, 0), (w, -d)][::1], h - .06, [(0, 0), (.06, 0), (.1, .06), (.15, .1), (.15, .2), (.2, .24), (.2, .3), (0, .3)], AZ, 0, 'liso', .3)
        m = 13 if p.q else 7; X = np.linspace(-w, w, m); cv = lambda x: h + .3 + .62 * (.5 + .5 * math.cos(math.pi * x / w)) ** .8; p.mat('reboco', BR)
        for z, i in ((0, 0), (-.24, 1)): A = np.array([[(x, h + .2, z), (x, cv(x), z)] for x in X]); p.fita(A, X + w, [0, 1], lm=1, inv=i)
        p.mat('liso', AZ); p.fita(np.array([[(x, cv(x) + y, z) for z, y in ((.09, -.07), (.09, .05), (-.32, .05), (-.32, -.07))] for x in X]), X + w, [0, .12, .5, .62], lisoj=0)
        for s in (-1, 1): p.cx(s * (w - .06) - .16, s * (w - .06) + .16, h + .24, h + .5, -.28, .06, .012); q = np.array([(-.14, -.25), (.14, -.25), (.14, .03), (-.14, .03)]); p._p([(s * (w - .06) + a, h + .5, b) for a, b in q[::-1]] + [(s * (w - .06), h + 1.12, -.11)], [nz([a, .4, b + .11]) for a, b in q[::-1]] + [(0, 1, 0)], [(0, 0)] * 5, [(i, (i + 1) % 4, 4) for i in range(4)])
        p.mat('concreto', 0xd9d8d3); yt = cv(0) + .05; p.cx(-.14, .14, yt, yt + .12, -.25, .03, .01); p.cx(-.05, .05, yt + .1, yt + .86, -.16, -.06, .008); p.cx(-.24, .24, yt + .5, yt + .6, -.16, -.06, .008)
        # duas águas de telha de barro atrás do frontão
        yr, ye, wb = h + .86, h + .24, w + .28
        telhado(p, (wb, ye, -.24), (wb, ye, -d - .2), (0, yr, -d - .2), (0, yr, -.24), 0xc9c0b6, kn=4); telhado(p, (-wb, ye, -d - .2), (-wb, ye, -.24), (0, yr, -.24), (0, yr, -d - .2), 0xc9c0b6, kn=4); cumeeira(p, (0, yr + .03, -.24), (0, yr + .03, -d - .2), 0xc9c0b6)
        with p.em(mv(0, 0, -d, math.pi)): p.mat('reboco', BR); p._p([(-w, h, 0), (w, h, 0), (0, yr - .05, 0)], [(0, 0, 1)] * 3, [(0, 0), (2 * w, 0), (w, .8)], [(0, 1, 2)])
        # vasos de planta
        def vaso():
            p.mat('concreto', 0x3f3530); n = 14 if p.q else 8; t = np.linspace(0, 2 * math.pi, n + 1); pf = [(.17, 0), (.24, .2), (.25, .42), (.21, .5), (.18, .5), (.17, .42)]; A = np.array([[(r * math.cos(k), y, -r * math.sin(k)) for r, y in pf] for k in t]); p.fita(A, t * .2, np.linspace(0, .7, 6), lisoj=1)
            p.mat('liso', 0x4f6a35); R = np.random.default_rng(3)
            for i in range(26 if p.q else 12):
                a = R.uniform(0, 6.28); r = R.uniform(.22, .42); k = R.uniform(.3, .6); u = np.array([math.cos(a), 0, math.sin(a)]); v = np.array([-u[2], 0, u[0]]) * .016; c = [np.array([0, .48, 0]) + u * r * q + np.array([0, k * (1.6 * q - 1.75 * q * q), 0]) for q in (0, .35, .7, 1.05)]; A = np.array([[x - v * (1 - j * .28), x + v * (1 - j * .28)] for j, x in enumerate(c)]); p.fita(A, [0, .2, .4, .6], [0, .03]); p.fita(A, [0, .2, .4, .6], [0, .03], inv=1)
        [p.peca(('vaso',), x, 0, .42, vaso) for x in (-1.32, 1.32)]
    # ---- cruz de concreto ----
    with p.em(mv(1.0, y0, -5.2)):
        p.mat('concreto', 0xb8b7b1); p.cx(-.8, .8, -.02, .22, -.8, .8, .02, 'b', lm=1); p.cx(-.5, .5, .2, .5, -.5, .5, .02, 'b'); p.mat('reboco', 0xf4f3ef)
        p.cx(-.225, .225, .5, 9.7, -.225, .225, .05, 'b', lm=1, tinta=[('base', -.5, .5)]); p.cx(-2.5, 2.5, 7.45, 7.88, -.2, .2, .05, '', lm=1)
        p.mat('zinco', 0x8e9294); [p.tubo([(x, 7.44, 0), (x, 7.3, .1)], .02, 5, 0, 1) for x in (-2.2, 2.2)]; [p.cx(x - .09, x + .09, 7.18, 7.31, .02, .16, .01) for x in (-2.2, 2.2)]
    # ---- oratório de vidro sobre pedra, bancos de laje e marcos da Via-Sacra ----
    with p.em(mv(7.2, 0, 3.4, -.5)):
        p.mat('pedra', 0x8f9091); p.cx(-.62, .62, -.3, .95, -.48, .48, .03, 'b', lm=1); p.mat('granito', 0x8a8b8c); p.cx(-.68, .68, .95, 1.02, -.54, .54, .01); p.mat('madeira', 0x3a241a)
        for x in (-.46, .46): [p.cx(x - .035, x + .035, 1.02, 1.95, z - .035, z + .035, .005) for z in (-.33, .33)]
        p.cx(-.5, .5, 1.02, 1.1, -.37, .37, .005); p.cx(-.5, .5, 1.88, 1.96, -.37, .37, .005); p.mat('tijovidro', 0x15181a); p.cx(-.45, .45, 1.1, 1.88, -.32, .32, 0, 'cb'); p.mat('zinco', 0x5a3a2c)
        for s in (-1, 1): q = [(-.66, 2.02 - .1, s * .5), (.66, 2.02 - .1, s * .5), (.66, 2.3, 0), (-.66, 2.3, 0)]; q = q if s > 0 else [q[1], q[0], q[3], q[2]]; p.quad(*q); p.quad(*[(a, b - .02, c) for a, b, c in q[::-1]])
        p.mat('madeira', 0x4a2e20)
        for s in (-1, 1): q = [(s * .5, 1.95, .4), (s * .5, 1.95, -.4), (s * .5, 2.28, 0)]; q = q if s > 0 else [q[1], q[0], q[2]]; p._p(q, [(s, 0, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2)])
    def banco(): p.mat('granito', 0xb5b6b5); p.cx(-1.25, 1.25, .4, .5, -.2, .2, .015); [p.cx(x - .07, x + .07, -.3, .4, -.15, .15, .01) for x in (-.9, .9)]
    for x, z, r in ((10.6, 1.0, -.25), (-8.6, -4.2, 1.35), (6.2, -7.8, 2.4), (-9, 3.2, .4)): p.peca(('banco',), x, 0, z, banco, mv(0, 0, 0, r))
    def marco(): # estação: coluna branca com nicho e base azul
        p.mat('liso', AZ); p.cx(-.27, .27, -.3, .16, -.23, .23, .012, 'b'); p.mat('reboco', 0xf4f4f1); p.cx(-.2, .2, .16, 1.42, -.16, .16, .012, 'b'); p.mat('liso', 0x9fc3e0); p.quad((-.13, .78, .163), (.13, .78, .163), (.13, 1.3, .163), (-.13, 1.3, .163)); p.mat('madeira', 0x3a2418); p.cx(-.015, .015, .85, 1.24, .163, .18, 0, 't'); p.cx(-.08, .08, 1.08, 1.11, .163, .18, 0, 't')
        p.mat('liso', AZ); q = [(-.27, .22), (.27, .22), (.27, -.22), (-.27, -.22)]; p.cx(-.27, .27, 1.42, 1.48, -.22, .22, .006); p._p([(a, 1.48, b) for a, b in q] + [(0, 1.86, 0)], [nz([a, .3, b]) for a, b in q] + [(0, 1, 0)], [(0, 0)] * 5, [(i, (i + 1) % 4, 4) for i in range(4)])
    for x, z, r in MARCOS: p.peca(('marco',), x, 0, z, marco, mv(0, 0, 0, r))
MARCOS = [(6.5, 10, -.5), (11.5, 6, -.7), (15.5, .5, -1), (16, -6, -1.5), (12, -12, -2.2), (-7, 10, .5), (-12.5, 6, .7), (-16.5, 0, 1), (-16.5, -7, 1.5)]
