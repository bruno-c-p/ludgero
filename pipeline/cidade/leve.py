import os, casas, pecas; os.environ.setdefault("AM", "400") # sombra sem grão: o arquivo comprime melhor
from casas import *
# Versões leves das peças do kit (sem chanfro, vão repetido, letra chapada). Quadra nova: 'from leve import *' no lugar de 'from casas import *'.
poe_ = Malha.poe; Malha.poe = lambda s, P, N, U, F, cor, tipo, lm=None: poe_(s, P, N, U if tipo[0] != 24 else np.zeros((np.size(U) // 2, 2)), F, cor, tipo, lm) # pintura lisa não usa os metros
cx_ = Predio.cx; Predio.cx = lambda p, x0, x1, y0, y1, z0, z1, ch=0, tira='', lm=0, tinta=None: cx_(p, x0, x1, y0, y1, z0, z1, 0, tira, lm, tinta)
def peitoril_(p, x, X, y, z, d, c): p.peca(('pei', round(X - x, 2), c), x, y, z, lambda: (p.mat('granito', c), p.cx(-.05, X - x + .05, -.05, -.006, -d + .05, .07, 0, 't')))
def porta_(p, v, x, y, Z, w, h): # folha lisa com dois rebaixos por folha e puxador
    c, n = v.get('pc', 0x5a4436), v.get('n') or (2 if w > 1.25 else 1)
    def f():
        p.mat('madeira', c); p.quad((0, 0, .02), (w, 0, .02), (w, h, .02), (0, h, .02)); [p.cx(*q, .02, .08, 0, 'tb') for q in ((0, .06, 0, h), (w - .06, w, 0, h), (.06, w - .06, h - .06, h))]; e = (w - .12) / n
        for i in range(n): [p.cx(.06 + i * e + .1, .06 + (i + 1) * e - .1, h * a, h * b, .02, .035, 0, 't') for a, b in ((.08, .44), (.52, .92))]
        p.mat('zinco', 0xb9bbbd); q = w - .16 if n == 1 else w / 2 + .06; p.cx(q - .015, q + .015, .95, 1.2, .035, .075, 0, 't')
    p.peca(('porl', round(w, 3), round(h, 3), n, c), x, y, Z, f)
def vitrine_(p, v, x, y, Z, w, h): # caixilho reto; porta de duas folhas no montante pf
    n, cq, pf = v.get('n') or max(1, round(w / 1.75)), v.get('cq', PRETO), v.get('pf', 0); e = w / n
    def f():
        p.mat('alu', cq); [p.cx(*q, 0, .08, 0, 't') for q in ((0, .05, 0, h), (w - .05, w, 0, h), (.05, w - .05, h - .05, h), (.05, w - .05, 0, .06))]; [p.cx(e * i - .025, e * i + .025, .06, h - .05, 0, .07, 0, 'tcb') for i in range(1, n)]
        if pf: p.cx(e * (pf - 1) if pf > 1 else .05, min(w - .05, e * (pf + 1)), 2.08, 2.14, 0, .07, 0, 't'); p.mat('zinco', 0xc4c6c8); [p.cx(e * pf + k - .012, e * pf + k + .012, .8, 1.4, .07, .11, 0, 't') for k in (-.09, .09)]
    p.peca(('vitl', round(w, 3), round(h, 3), n, cq, pf), x, y, Z, f); s = int(p.R.integers(0, 200)); p.mat('vitrine', 0xffffff, s * 4 + v.get('ramo', s % 4), w, h); p.quad((x, y, Z + .012), (x + w, y, Z + .012), (x + w, y + h, Z + .012), (x, y + h, Z + .012), [(0, 0), (w, 0), (w, h), (0, h)])
def split(p, x, y, z, sup=1, longe=0):
    def f(): p.mat('liso', 0xdfe0dc); p.cx(-.4, .4, 0, .55, .12, .42, 0, ''); p.mat('borracha', 0x2a2d2e); p.disco(-.1, .28, .422, .225, 14); p.mat('alu', 0xb9bbb9); p.cx(-.33, .13, .27, .29, .422, .43, 0, 't'); p.cx(-.11, -.09, .06, .5, .422, .43, 0, 't'); [p.cx(s - .018, s + .018, -.05, 0, 0, .42, 0, 't') for s in (-.28, .28)]
    p.peca(('spl',), x, y, z, f)
def texto(p, s, x, y, h, z, c, mt='liso', e=.03, meio=1, larg=None, grosso=0, deita=0): # letra desenhada por nós: face chapada, só as grandes ganham espessura
    cu = casas.bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.resolution_u = 2 if h > .5 else 1; cu.offset = grosso; cu.shear = deita; g = e if h > .4 else 0; cu.extrude = g / 2; cu.fill_mode = 'BACK' if not g else 'BOTH'; ob = casas.bpy.data.objects.new('t', cu); casas.bpy.context.scene.collection.objects.link(ob); me = ob.evaluated_get(casas.bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); V = np.array([v.co[:] for v in me.vertices]); F = np.array([t.vertices[:] for t in me.loop_triangles]); casas.bpy.data.objects.remove(ob)
    k = h / V[:, 1].max(); V = V * [k if not larg else larg / np.ptp(V[:, 0]), k, 1]; V[:, 0] += x - (V[:, 0].min() + V[:, 0].max()) / 2 if meio else x - V[:, 0].min(); V[:, 1] += y; V[:, 2] += z + g / 2 + (0 if g else .012); a = V[F]; n = nz(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0])); 
    if not g: F = np.where((n[:, 2] < 0)[:, None], F[:, ::-1], F); n = abs(n)
    P, N, G = [], [], []; ix = {}
    for t, m in zip(F, n):
        if m[2] < -.5: continue
        l = []
        for v in t: q = (tuple(np.round(V[v], 4)), tuple(np.round(m, 1))); l.append(ix.setdefault(q, len(ix))); (P.append(V[v]), N.append(m)) if l[-1] == len(P) else 0
        G.append(l)
    p.mat(mt, c); p._p(P, N, np.array(P)[:, :2], G)
def portao_l(p, v, x, y, Z, w, h): # porta de enrolar: as réguas vêm da superfície
    c = v.get('pc', 0xe4e5e4)
    def f(): p.mat('enrolar', c, 1, w, h); p.quad((0, 0, .03), (w, 0, .03), (w, h, .03), (0, h, .03)); p.mat('alu', c); [p.cx(*q, 0, .08, 0, 't') for q in ((0, .06, 0, h), (w - .06, w, 0, h), (.06, w - .06, 0, .1))]
    p.peca(('ptl', round(w, 3), round(h, 3), c), x, y, Z, f)
def cumeeira_(p, a, b, cor=0xffffff): # capa corrida em três faces
    a, b = np.array(a, float), np.array(b, float); d = nz(b - a); l = nz(np.cross(d, [0, 1, 0])); u = np.cross(l, d); p.mat('telha', cor, 7); p.fita(np.array([[q + l * x + u * y for x, y in ((.15, -.05), (.07, .07), (-.07, .07), (-.15, -.05))] for q in (a, b)]), [0, np.linalg.norm(b - a)], [0, .14, .28, .42])
def calha_(p, x0, x1, y, z, c=0x8f9496, r=.065): p.mat('zinco', c); p.cx(x0, x1, y - .1, y, z, z + .12, 0, 't')
pecas.portao = portao_l; pecas.peitoril, pecas.porta, pecas.vitrine, casas.cumeeira, casas.calha = peitoril_, porta_, vitrine_, cumeeira_, calha_; pecas.cumeeira = cumeeira_
vao_ = pecas.vao
def vao(p, v, cor, z, mat, suj): # vão repetido (ombreira, peitoril, caixilho e vidro) entra uma vez só no arquivo, com três vidros diferentes
    if p.dentro: return vao_(p, v, cor, z, mat, suj)
    y0 = 1. if v['y'] > .02 else v['y']; dx, dy = v['x'], v['y'] - y0; m = lambda u: {k: ([m(i) for i in a] if k == 'vs' else round(a - dx, 3) if k == 'x' else round(a - dy, 3) if k == 'y' else a) for k, a in u.items()}; u = m(v); p.nv = getattr(p, 'nv', 0) + 1; p.peca(('vao', repr(u), cor, mat, p.nv % 3 if v['t'] == 'j' else 0), dx, dy, z, lambda: vao_(p, u, cor, 0, mat, suj))
pecas.vao = vao
corpo_ = casas.corpo
def corpo(p, x0, x1, z0, z1, y1, cor, f=(), d=(), e=(), t=(), y0=None, mat='reboco', suj=1.): # janela 'r' = rente: caixilho saliente numa peça só, para os lados e fundos
    corpo_(p, x0, x1, z0, z1, y1, cor, *[[v for v in l if v['t'] != 's'] for l in (f, d, e, t)], y0=y0, mat=mat, suj=suj)
    for q, l in zip('adef', (f, d, e, t)):
        with p.lado(q, x0, x1, z0, z1):
            for i, v in enumerate(v for v in l if v['t'] == 's'):
                w, h, n, c, k = v['w'], v['h'], v['n'], v['cq'], (i * 5 + int(x1 * 3)) % 3
                def g():
                    p.mat('alu', c); [p.cx(*u, 0, .04, 0, 't') for u in ((0, .045, 0, h), (w - .045, w, 0, h), (.045, w - .045, h - .045, h), (.045, w - .045, 0, .045))]; [p.cx(w * j / n - .022, w * j / n + .022, .045, h - .045, 0, .035, 0, 'tcb') for j in range(1, n)]; p.mat('concreto', PEDRA); p.cx(-.05, w + .05, -.05, 0, 0, .07, 0, 't'); p.mat('vidro', 0xffffff, 41 + k * 97 + .5, w, h); p.quad((.02, .02, .012), (w - .02, .02, .012), (w - .02, h - .02, .012), (.02, h - .02, .012), [(0, 0), (w, 0), (w, h), (0, h)])
                p.peca(('jr', round(w, 2), h, n, c, k), v['x'], v['y'], 0, g)
def lados(l): return [v | dict(t='s') if v['t'] == 'j' else v for v in l]
PR, BR, CI = 0x23262a, 0xe8e6e0, 0xb9bbbb
def fx(p, c, *q, mt='liso', t=''): p.mat(mt, c); p.cx(*q, 0, t)
def giro(a): c, s = math.cos(a), math.sin(a); m = np.eye(4); m[:2, :2] = [[c, -s], [s, c]]; return m # gira no plano da fachada
def recado(p, x0, x1, y0, y1, z, c=0xdcdad2, n=2): # letreiro que não dá para ler na referência: só as faixas claras
    p.mat('liso', c); w = x1 - x0; [p.cx(x0 + w * (.06 * i), x1 - w * (.16 * i), y1 - (y1 - y0) * (i + .72) / n, y1 - (y1 - y0) * (i + .3) / n, z, z + .012, 0, 't') for i in range(n)]
def jan(xs, y, w, h, n=2, c=0xd4d6d6, **k): return [J(x, y, w, h, n=n, cq=c, fino=1, **k) for x in xs]
