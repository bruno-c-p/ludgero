# Partes de rua e de casa usadas por todas as quadras: muros, grades, portões, telhados simples, pisos, coberturas, letras em relevo.
import bpy, os
from pecas import *
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'): # pano plano com espessura: a,b no beiral, c,d em cima
    a, b, c, d = (np.array(v, float) for v in (a, b, c, d)); ux = nz(b - a); W = np.linalg.norm(b - a); n = nz(np.cross(b - a, d - a) if np.linalg.norm(np.cross(b - a, d - a)) > 1e-6 else np.cross(b - a, c - a)); up = np.cross(n, ux); f = lambda v: ((v - a) @ ux, (v - a) @ up); p.mat(mt, cor, int(p.R.integers(0, 90))); P = [a, b, c, d] if np.linalg.norm(c - d) > 1e-3 else [a, b, c]
    p._p(P, [n] * len(P), [f(v) for v in P], [(0, 1, 2), (0, 2, 3)][:len(P) - 2]); g = np.array([0, -.07, 0]); p.quad(a + g, b + g, b, a)
def quatro_aguas(p, x0, x1, z0, z1, y, h, b=.6, cor=0xffffff, mt='telha', forro=0xe8e4da, calhas=1): # beiral reto com testeira, forro e cumeeiras
    X0, X1, Z0, Z1 = x0 - b, x1 + b, z0 - b, z1 + b; lx, lz = X1 - X0, Z1 - Z0; m = min(lx, lz) / 2; A, B = ((X0 + m, y + h, (Z0 + Z1) / 2), (X1 - m, y + h, (Z0 + Z1) / 2)) if lx >= lz else (((X0 + X1) / 2, y + h, Z1 - m), ((X0 + X1) / 2, y + h, Z0 + m)); q = [(X0, y, Z1), (X1, y, Z1), (X1, y, Z0), (X0, y, Z0)]
    if lx >= lz: L = [(q[0], q[1], B, A), (q[1], q[2], B, B), (q[2], q[3], A, B), (q[3], q[0], A, A)]; E = [(q[0], A), (q[1], B), (q[2], B), (q[3], A)]
    else: L = [(q[0], q[1], A, A), (q[1], q[2], B, A), (q[2], q[3], B, B), (q[3], q[0], A, B)]; E = [(q[0], A), (q[1], A), (q[2], B), (q[3], B)]
    for l in L: telha(p, *l, cor, mt)
    if mt == 'telha': [cumeeira(p, a, c, cor) for a, c in E + [(A, B)] if math.dist(a, c) > .3]
    testeira(p, X0, X1, Z0, Z1, y, forro); 
    if calhas: calha(p, X0, X1, y - .01, Z1)
def testeira(p, X0, X1, Z0, Z1, y, c): p.mat('madeira', c); p.cx(X0, X1, y - .17, y - .01, Z0, Z1, 0, 'c')
def duas_aguas(p, x0, x1, z0, z1, y, h, b=.6, cor=0xffffff, mt='telha', parede_=0xe8e2d4, frente=1, beira=0x3a2a20, bf=None): # frente=1: oitão virado para a rua; 0: cumeeira paralela à rua
    bf = b if bf is None else bf; tb = .13
    if frente: X0, X1, Z0, Z1, xm = x0 - b, x1 + b, z0 - b, z1 + bf, (x0 + x1) / 2; yb = y - h * b / ((x1 - x0) / 2); R = [((X0, yb, Z0), (X0, yb, Z1), (xm, y + h, Z1), (xm, y + h, Z0)), ((X1, yb, Z1), (X1, yb, Z0), (xm, y + h, Z0), (xm, y + h, Z1))]
    else: X0, X1, Z0, Z1, zm = x0 - b, x1 + b, z0 - b, z1 + b, (z0 + z1) / 2; yb = y - h * b / ((z1 - z0) / 2); R = [((X0, yb, Z1), (X1, yb, Z1), (X1, y + h, zm), (X0, y + h, zm)), ((X1, yb, Z0), (X0, yb, Z0), (X0, y + h, zm), (X1, y + h, zm))]
    for r in R:
        telha(p, *r, cor, mt); p.mat('madeira', beira); g = np.array([0, -tb, 0]); a, b_, c, d = (np.array(v) for v in r); p.quad(b_ + g, a + g, d + g, c + g)
        for u, v in ((a, b_), (b_, c), (d, a)): p.quad(u + g, v + g, v, u)
    if mt == 'telha': cumeeira(p, (R[0][3]), (R[0][2]), cor) if frente else cumeeira(p, R[0][3], R[0][2], cor)
    p.mat('reboco', parede_, 7, x1 - x0, y + h)
    if frente: [p._p([(x0, y, z), (x1, y, z), ((x0 + x1) / 2, y + h - .05, z)], [(0, 0, s)] * 3, [(x0, y), (x1, y), ((x0 + x1) / 2, y + h)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for z, s in ((z1, 1), (z0, -1))]
    else: [p._p([(x, y, z0), (x, y, z1), (x, y + h - .05, (z0 + z1) / 2)], [(s, 0, 0)] * 3, [(z0, y), (z1, y), ((z0 + z1) / 2, y + h)], [(0, 1, 2) if s < 0 else (0, 2, 1)]) for x, s in ((x1, 1), (x0, -1))]
def corpo(p, x0, x1, z0, z1, y1, cor, f=(), d=(), e=(), t=(), y0=None, mat='reboco', suj=1.): # quatro paredes; x dos vãos contado da esquerda de quem olha cada face
    y0 = p.low if y0 is None else y0; w, D = x1 - x0, z1 - z0
    with p.em(mv(x0, 0, z1)): parede(p, 0, w, y0, y1, cor, f, mat=mat, suj=suj)
    with p.lado('d', x0, x1, z0, z1): parede(p, 0, D, y0, y1, cor, d, mat=mat, suj=suj)
    with p.lado('e', x0, x1, z0, z1): parede(p, 0, D, y0, y1, cor, e, mat=mat, suj=suj)
    with p.lado('f', x0, x1, z0, z1): parede(p, 0, w, y0, y1, cor, t, mat=mat, suj=suj)
def laje(p, x0, x1, z0, z1, y, cor=0x9b9890): p.mat('concreto', cor); p.quad((x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0))
def blocos(p, x0, x1, h, c, y0=-.4, e=.16, z=0, bw=.4, bh=.2): # muro de blocos de pedra de verdade: cada bloco com chanfro e tom próprio
    n = max(1, round((x1 - x0) / (bw * 5))); W = (x1 - x0) / n; m = max(1, round(h / bh)); H_ = h / m; g = .016
    def f(v):
        def q():
            r = np.random.default_rng(v); p.mat('concreto', 0x4f4c48); p.quad((0, y0, 0), (W, y0, 0), (W, h, 0), (0, h, 0)); w = W / 5
            for j in range(-1, m):
                for i in range(5 + j % 2):
                    a, b = max(0, (i - .5 * (j % 2)) * w), min(W, (i + 1 - .5 * (j % 2)) * w); y, Y = max(y0, j * H_), (j + 1) * H_; k = float(r.uniform(.82, 1.12)); c_ = sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0)); d = float(r.uniform(.022, .042)); p.mat('granito' if v % 7 == 9 else 'concreto', c_, float(r.integers(0, 90)))
                    A, B, C_, D = (a + .004, y + .004), (b - .004, y + .004), (b - .004, Y - .004), (a + .004, Y - .004); F = [(a + g, y + g), (b - g, y + g), (b - g, Y - g), (a + g, Y - g)]; P = [A, B, C_, D]; p.quad(*((u, t, d) for u, t in F)); [p.quad((*P[t], .003), (*P[(t + 1) % 4], .003), (*F[(t + 1) % 4], d), (*F[t], d)) for t in range(4)]
        return q
    for i in range(n): v = i % 3; p.peca(('blo', round(W, 3), h, c, v), x0 + i * W, 0, z - .04, f(v))
    p.mat('concreto', c); p.quad((x1, y0, z - e), (x0, y0, z - e), (x0, h, z - e), (x1, h, z - e)); [p.quad((x, y0, a), (x, y0, b), (x, h, b), (x, h, a)) for x, a, b in ((x0, z - e, z), (x1, z, z - e))]
def canteiro(p, x0, x1, z0, z1, n, sem=1, alto=.35, tipos=('azaleia', 'hortensia', 'ligustro', 'extremosa', 'vasocapim')): # jardim cheio e irregular; alto = parte de arvoretas
    r = np.random.default_rng(sem)
    for i in range(n):
        t = tipos[int(r.integers(0, len(tipos)))]; x = x0 + (x1 - x0) * (i + float(r.uniform(.15, .85))) / n; k = dict(ligustro=(.3, .55), extremosa=(.35, .6), azaleia=(.8, 1.5), hortensia=(.8, 1.5), vasocapim=(.9, 1.5)).get(t, (.7, 1.2))
        if t in ('ligustro', 'extremosa') and r.random() > alto: t, k = 'azaleia', (.8, 1.4)
        planta(p, t, x, float(r.uniform(z0, z1)), round(float(r.uniform(*k)), 2))
def mureta(p, x0, x1, h, c, mat='reboco', e=.15, z=0, capa=None, y0=-.5, passo=2.): # muro que acompanha o chão, em panos curtos
    if mat == 'blocos': blocos(p, x0, x1, h, c, y0, e, z); mat = None
    n = max(1, round((x1 - x0) / passo))
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; 
        if mat: p.mat(mat, c, 11 if mat == 'reboco' else None, x1 - x0, h); p.quad((a, y0, z), (b, y0, z), (b, h, z), (a, h, z), [(a, y0), (b, y0), (b, h), (a, h)]); p.quad((b, y0, z - e), (a, y0, z - e), (a, h, z - e), (b, h, z - e), [(b, y0), (a, y0), (a, h), (b, h)])
        p.mat('concreto' if capa is None else 'reboco', capa or 0xb0aba0); p.cx(a, b, h, h + .045, z - e - .025, z + .025, 0, 'b' + ('' if i == 0 else 'e') + ('' if i == n - 1 else 'd'))
    for x, s in ((x0, -1), (x1, 1)) if mat else (): p.mat(mat, c, 11 if mat == 'reboco' else None, 9, h); a, b = (z - e, z) if s < 0 else (z, z - e); p.quad((x, y0, a), (x, y0, b), (x, h, b), (x, h, a))
def grade_(p, x0, x1, y0, y1, c, z=0, passo=.12, tipo='v', post=2., vara=.012): # v barras em pé; h réguas deitadas; q quadros com tela
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); [p.cx(-.025, .025, y0 - .05, y1 + .03, -.025, .025, 0, 'b')]; [p.cx(.025, w - .025, q - .018, q + .018, -.014, .014, 0, 'ed') for q in (y0 + .06, y1 - .06)]
        if tipo == 'v': [p.cx(q - vara, q + vara, y0 + .02, y1 + .04, -vara, vara, 0, 'b') for q in np.arange(passo, w - .04, passo)]
        elif tipo == 'h': [p.cx(.025, w - .025, q - .035, q + .035, -.01, .01, 0, 'ed') for q in np.arange(y0 + .16, y1 - .12, passo)]
        else: p.mat('tijovidro', 0xd6dadb); [p.cx(q - .003, q + .003, y0 + .06, y1 - .06, -.003, .003, 0, 'bc') for q in np.arange(.08, w, .08)]
    for i in range(n): p.peca(('gr', round(w, 3), y0, y1, c, tipo, passo, vara), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .025, x1 + .025, y0 - .05, y1 + .03, z - .025, z + .025, 0, 'b')
def portao_(p, x0, x1, h, c, folhas=2, z=0, passo=.11, cheio=0, y0=.06):
    w = (x1 - x0) / folhas
    def f():
        p.mat('liso', c); [p.cx(*q, -.02, .02, 0, '') for q in ((.02, .07, y0, h), (w - .07, w - .02, y0, h), (.07, w - .07, y0, y0 + .05), (.07, w - .07, h - .05, h), (.07, w - .07, h * .52, h * .52 + .04))]
        if cheio: p.mat('enrolar', c, 1, w, h); p.quad((.07, y0 + .05, 0), (w - .07, y0 + .05, 0), (w - .07, h - .05, 0), (.07, h - .05, 0)); 
        else: [p.cx(q - .009, q + .009, y0 + .05, h + (.0), -.009, .009, 0, 'bc') for q in np.arange(.07 + passo, w - .08, passo)]
    for i in range(folhas): p.peca(('pt', round(w, 3), h, c, cheio, passo), x0 + i * w, 0, z, f)
def tapete(p, x0, x1, z0, z1, mt, c, y=.03, passo=2.5, sd=None): # piso que acompanha o chão
    n, m = max(1, math.ceil((x1 - x0) / passo)), max(1, math.ceil((z1 - z0) / passo)); X = np.linspace(x0, x1, n + 1); Z = np.linspace(z1, z0, m + 1); p.mat(mt, c, sd, x1 - x0, 99); P = [(x, y, z) for x in X for z in Z]; F = []
    for i in range(n):
        for j in range(m): a = i * (m + 1) + j; b = a + m + 1; F += [(a, b, b + 1), (a, b + 1, a + 1)]
    p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
def cobertura(p, x0, x1, z0, z1, y, cor=0xb9bec2, post=0x2c2f32, n=3, inc=.25, fundo=1, pr=.05): # telhado de chapa sobre postes de aço
    telha(p, (x0, y, z1), (x1, y, z1), (x1, y + inc, z0), (x0, y + inc, z0), cor, 'fibro'); p.mat('liso', post)
    for z, dy in ((z1 - .1, 0), (z0 + .1, inc)): p.cx(x0, x1, y - .16 + dy, y - .06 + dy, z - .04, z + .04, 0, '')
    for i in range(n):
        x = x0 + .12 + (x1 - x0 - .24) * i / max(1, n - 1); p.cx(x - pr, x + pr, -.6, y - .1, z1 - .1 - pr, z1 - .1 + pr, 0, 'bc'); p.tubo([(x, y - .1, z1 - .1), (x, y - .1 + inc, z0 + .1)], .03, 4)
        if fundo: p.cx(x - pr, x + pr, -.6, y + inc - .1, z0 + .1 - pr, z0 + .1 + pr, 0, 'bc')
FT = {}
def texto(p, s, x, y, h, z, c, mt='liso', e=.03, meio=1, fonte=None, larg=None): # letra em relevo desenhada pelo Blender
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.resolution_u = 2; cu.extrude = e / 2
    if fonte: cu.font = FT.setdefault(fonte, bpy.data.fonts.load(fonte))
    ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob); me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); V = np.array([v.co[:] for v in me.vertices]); F = np.array([t.vertices[:] for t in me.loop_triangles]); bpy.data.objects.remove(ob)
    ref = V[:, 1].max(); k = h / ref; kx = k if not larg else larg / np.ptp(V[:, 0]); V = V * [kx, k, 1]; V[:, 0] += x - (V[:, 0].min() + V[:, 0].max()) / 2 if meio else x - V[:, 0].min(); V[:, 1] += y; V[:, 2] += z + e / 2; a = V[F]; n = nz(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0])); t = n[:, 2] > -.5; P = a[t].reshape(-1, 3); p.mat(mt, c); p._p(P, np.repeat(n[t], 3, 0), P[:, :2], np.arange(len(P)).reshape(-1, 3))
def bola(p, x, y, z, r, c, mt='liso', n=14):
    t = np.linspace(0, math.pi, n // 2 + 1); f = np.linspace(0, 2 * math.pi, n + 1); A = np.array([[(x + r * math.sin(a) * math.cos(b), y - r * math.cos(a), z - r * math.sin(a) * math.sin(b)) for a in t] for b in f]); p.mat(mt, c); p.fita(A, f * r, t * r)
def pneu(p, x, y, z, c, r=.3): # pneu pintado, meio enterrado
    def f():
        A = np.array([[((r - .09 + .1 * math.cos(b)) * math.cos(a), (r - .09 + .1 * math.cos(b)) * math.sin(a), .1 * math.sin(b)) for b in np.linspace(0, 2 * math.pi, 7)] for a in np.linspace(-.3, math.pi + .3, 11)]); p.mat('borracha', c); p.fita(A, np.arange(11) * .1, np.arange(7) * .1)
    p.peca(('pneu', c), x, y, z, f)
def planta(p, t, x, z, s=1., solta=0): p.plantas.append([t, round(x, 2), round(z, 2), s, solta])
def solido(p, x0, x1, z0, z1, y0, y1): # acompanha p.em e p.lado no plano; a altura quem acerta é a obra. Muro torto vira uma fila de caixas curtas, senão a caixa única barra o que está em volta
    ax, az = abs(p.M[0, 0]), abs(p.M[2, 0]); torto = min(ax, az) > .05 * math.hypot(ax, az); u = x1 - x0 >= z1 - z0; n = max(1, math.ceil((x1 - x0 if u else z1 - z0) / .8)) if torto and min(x1 - x0, z1 - z0) < .6 else 1
    for i in range(n):
        f = lambda a, b, k: a + (b - a) * k / n; X = (f(x0, x1, i), f(x0, x1, i + 1)) if u else (x0, x1); Z = (z0, z1) if u else (f(z0, z1, i), f(z0, z1, i + 1))
        q = [(p.M @ np.array([x, 0, z, 1.]))[[0, 2]] for x in X for z in Z]; a, b = np.min(q, 0), np.max(q, 0); p.solidos.append([round(float(v), 3) for v in (a[0], b[0], a[1], b[1])] + [y0, y1])
J = lambda x, y, w, h, **k: dict(t='j', x=x, y=y, w=w, h=h, **k)
P_ = lambda x, w=.9, h=2.15, **k: dict(t='p', x=x, y=.02, w=w, h=h, **k)
R_ = lambda x, w, h=2.7, **k: dict(t='r', x=x, y=.02, w=w, h=h, **k)
V_ = lambda x, y, w, h, **k: dict(t='v', x=x, y=y, w=w, h=h, **k)
class Rua: # lugar das obras pela distância ao longo da rua (s) e para fora do eixo (o)
    def __init__(r, A, B): r.A, r.B = np.array(A, float), np.array(B, float); r.d = nz(r.B - r.A); r.n = np.array([r.d[1], -r.d[0]]); r.obras = []
    def poe(r, nome, lado, s0, s1, o, D, fn, **k): # lado 'e' = esquerda de quem anda de A para B
        s = 1 if lado == 'e' else -1; q = lambda t: [round(float(v), 3) for v in r.A + r.d * t + r.n * o * s]; a, b = (q(s0), q(s1)) if s > 0 else (q(s1), q(s0)); r.obras.append(dict(nome=nome, a=a, b=b, L=s1 - s0, D=D, fn=fn, **k))
