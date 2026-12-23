# SC-108 (Rua João Wessler) da cabeceira da ponte até a Rua Princesa Isabel. Vista de rua de junho de 2025 na ponte, no cruzamento com a Irma Teofana e na sorveteria; do cruzamento com a Joinville em diante só há vista aérea.
# A = ponte -> Irma Teofana; B = Irma Teofana -> Joinville; C = Joinville -> Luciano Bianco. Lado 'e' = sudeste, 'd' = noroeste. o = distância do eixo.
import os, casas, pecas; os.environ.setdefault("AM", "400") # sombra sem grão: o arquivo comprime melhor
from casas import *
# Quadra comprida: para caber no arquivo, as peças pequenas entram sem chanfro e em versão mais leve que a da piloto (só aqui dentro; os arquivos do kit ficam como estão).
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
A = Rua((-224.6, 31), (-272.6, 83.1)); B = Rua((-272.6, 83.1), (-325.8, 135.1)); C = Rua((-325.8, 135.1), (-369.6, 178.7)); E_ = Rua((-385.1, 191.9), (-414.6, 210.1)); OBRAS = A.obras
for r_ in (B, C, E_): r_.obras = OBRAS
TIRA = [[-217.4, 66.7], [-245.6, 80.8], [-271.4, 44.5], [-295.3, 88.1], [-305.8, 78.6], [-317.5, 88.4], [-325.6, 116.2], [-330.8, 110.6], [-268.2, 103.5], [-269.8, 117.3], [-279.7, 110.9], [-290.5, 127], [-301.8, 141.6], [-332.6, 162], [-326.4, 156.7], [-316.7, 175.3], [-340.7, 169], [-351.5, 178.4], [-339.6, 185], [-352.2, 115.6], [-368.6, 128.3], [-373.4, 151.9], [-370.9, 203.4], [-380.9, 216], [-412, 224.1], [-402.8, 174.5], [-408, 183.1], [-418.4, 189], [-438.5, 206.5]]
PR, BR, CI = 0x23262a, 0xe8e6e0, 0xb9bbbb
def lote(nome, a, b, D, fn, rec=0, u0=0, u1=None, **k): # obra pela frente do lote (a = esquerda de quem olha), recuada rec e cortada de u0 a u1
    a, b = np.array(a, float), np.array(b, float); d = nz(b - a); n = np.array([-d[1], d[0]]); u1 = np.linalg.norm(b - a) if u1 is None else u1; q = lambda t: [round(float(v), 3) for v in a + d * t - n * rec]; OBRAS.append(dict(nome=nome, a=q(u0), b=q(u1), L=float(u1 - u0), D=D, fn=fn, **k))
def fx(p, c, *q, mt='liso', t=''): p.mat(mt, c); p.cx(*q, 0, t)
def giro(a): c, s = math.cos(a), math.sin(a); m = np.eye(4); m[:2, :2] = [[c, -s], [s, c]]; return m # gira no plano da fachada
def recado(p, x0, x1, y0, y1, z, c=0xdcdad2, n=2): # letreiro que não dá para ler na referência: só as faixas claras
    p.mat('liso', c); w = x1 - x0; [p.cx(x0 + w * (.06 * i), x1 - w * (.16 * i), y1 - (y1 - y0) * (i + .72) / n, y1 - (y1 - y0) * (i + .3) / n, z, z + .012, 0, 't') for i in range(n)]
def jan(xs, y, w, h, n=2, c=0xd4d6d6, **k): return [J(x, y, w, h, n=n, cq=c, fino=1, **k) for x in xs]
def telhadinho(p, x0, x1, y, z0, z1, c, dy=.45): telha(p, (x0, y, z1), (x1, y, z1), (x1, y + dy, z0), (x0, y + dy, z0), c, 'fibro'); p.mat('liso', 0x3a3d40); p.quad((x0, y - .02, z0), (x1, y - .02, z0), (x1, y - .02, z1), (x0, y - .02, z1))
def torreta(p, x, z, y0, y1, y2, r, c, ct, n=8): # torre oitavada com telhado de agulha
    a = np.linspace(0, 2 * math.pi, n + 1) + math.pi / n; f = lambda pf: np.array([[(x + k * math.cos(t), y, z - k * math.sin(t)) for k, y in pf] for t in a]); p.mat('reboco', c); p.fita(f([(r, y0), (r, y1)]), a * r, [y0, y1], lisoi=0); p.fita(f([(.02, y0), (r, y0)]), a * r, [0, r], lisoi=0); p.fita(f([(r + .16, y1 - .3), (r + .16, y1)]), a * r, [0, .3], lisoi=0); p.fita(f([(r, y1 - .3), (r + .16, y1 - .3)]), a * r, [0, .2], lisoi=0); p.mat('fibro', ct); p.fita(f([(r + .28, y1 - .02), (r * .5, y1 + (y2 - y1) * .5), (.02, y2)]), a * r, [0, 2, 4.4], lisoi=0)
    for i in (5, 6): # janelinhas da frente
        t = (a[i] + a[i + 1]) / 2; k = r * math.cos(math.pi / n)
        with p.em(mv(x + k * math.cos(t), 0, z - k * math.sin(t), t + math.pi / 2)): fx(p, 0x33383c, -.24, .24, y1 - 2.4, y1 - 1.0, 0, .02, t='t')
# ---------- ponte -> Irma Teofana ----------
def academia(p): # prédio branco comprido da margem: três pisos na rua e quatro para o rio, faixas pretas, sacadas de grade preta, beiral preto
    L, D = p.L, p.D; b = 0xe4e3df; k = 0x2b2d2f; f = [V_(1.2, .05, 5.6, 2.7, n=4, pf=2, ramo=1), V_(8.2, .05, 6.4, 2.7, n=5, pf=3, ramo=3), V_(16, .05, 4.2, 2.7, n=3, pf=1, ramo=2), P_(21.2, 1.1, 2.4, pc=0x3a3d40), R_(23.4, 4.2, 2.8, pc=0x9a9da0)]
    for y in (4.05, 7.15): f += [P_(x, .9, 2.15, pc=0x3a3d40) | dict(y=y - .4) for x in (4.3, 13.2, 22)] + jan((1.2, 6.2, 9.3, 15.4, 18.4, 24.4), y + .3, 1.9, 1.3, c=0x3a3d40, ps=0)
    e = []
    for i in range(9):
        q = D - 4.9 - i * 5.1; s = .3 * (i % 2); e += jan((q + s, q + 2.15), 4.95, 1.95, 1.3, c=0x55595c, ps=0) + jan((q + .3, q + 1.75 + s), 7.95, 1.15, 1.0, c=0x55595c, ps=0) + jan((q + (.6 if i == 2 else 0), q + 2.15), 2.35, (1.1 if i == 2 else 1.95), .72, c=0x55595c, ps=0) + jan((q, q + 2.15), -.35, 1.95, .95, c=0x55595c, ps=0)
    corpo(p, 0, L, -D, 0, 9.6, b, f, lados(jan(np.arange(2, D - 3, 6.2), 7.9, 1.3, 1.0) + jan(np.arange(2, D - 3, 6.2), 4.9, 1.3, 1.1)), lados(e), lados(jan(np.arange(2, L - 2, 5), 7.9, 1.3, 1.0)), suj=.8); p.mat('liso', k)
    for y in (1.5, 4.05, 6.85): p.cx(-.07, 0, y - .09, y + .09, -D, 0, 0, 'd')
    for y in (3.55, 6.65): # sacada corrida com grade preta fechada, vira a esquina
        fx(p, 0xd9d7d1, -.1, L, y - .2, y, 0, 1.45, mt='reboco', t='t'); fx(p, k, -.12, L, y - .2, y - .02, 1.45, 1.5); grade_(p, 0, L, y + .06, y + 1.0, k, 1.4, .13, 'v', 2.37, .014)
        with p.em(mv(0, 0, 0, -math.pi / 2)): grade_(p, .02, 1.4, y + .06, y + 1.0, k, .02, .13, 'v', 1.4, .014)
    p.mat('fibro', 0x3a3a3a); X0, X1, Z0, Z1 = -.7, L + .3, -D - .3, 1.75
    for a_, b_, c_, d_ in (((X0, 9.55, Z1), (X1, 9.55, Z1), (X1 - .3, 10.8, Z1 - 1.5), (X0 + .7, 10.8, Z1 - 1.5)), ((X0, 9.55, Z0), (X0, 9.55, Z1), (X0 + .7, 10.8, Z1 - 1.5), (X0 + .7, 10.8, Z0))): p.quad(a_, b_, c_, d_)
    fx(p, 0xc9c8c4, X0, X1, 9.45, 9.55, Z0, Z1, mt='reboco', t='c'); laje(p, X0 + .7, X1 - .3, Z0, Z1 - 1.5, 10.7, 0x8d8e8c); p.mat('reboco', b); p.quad((L, 9.5, 0), (L, 9.5, -D), (L, 10.7, -D), (L, 10.7, 0)); p.quad((L, 9.5, -D), (0, 9.5, -D), (0, 10.7, -D), (L, 10.7, -D))
    fx(p, 0x8f9ba0, 3, 7, 10.7, 13.0, -34, -29.5, mt='reboco', t='b'); fx(p, 0xb5b2a8, 3, 8, 10.7, 12.6, -13, -8, mt='casca', t='b')
    fx(p, 0x5b3a86, 1.0, 7.0, 2.85, 3.3, .0, .12, t='t'); recado(p, 1.6, 5.2, 2.92, 3.24, .12, n=1); fx(p, 0xd9dbd8, 8.0, 14.8, 2.8, 3.32, 0, .12, t='t'); recado(p, 9, 13.4, 2.9, 3.22, .12, 0x3c4a7a, 1); fx(p, 0x3b8a55, 15.8, 20.4, 2.85, 3.3, 0, .12, t='t'); recado(p, 16.4, 19.6, 2.93, 3.22, .12, n=1)
    with p.lado('e'): [split(p, D - q, 3.35, 0, longe=1) for q in (4, 14.3, 24.4, 34.6)]
    solido(p, 0, L, -D, 0, -9, 10.7)
def balcoes(p): # prédio branco de cinco pisos: sacadas de grade preta com canto chanfrado, lojas envidraçadas, parte recuada com cerca-viva e toldos pretos; telhado de barro
    L, D = p.L, p.D; b = 0xe8e6e1; ap = [3.75 + 2.9 * i for i in range(4)]; H = 15.35
    f = [V_(1.2, .1, 8.0, 2.75, n=5, ramo=1), V_(10.6, .06, 3.6, 2.8, n=3, pf=2, ramo=1), V_(17.9, .06, 4.0, 2.5, n=3, pf=1, ramo=0)]
    for y in ap: f += [J(1.0, y + .95, 1.5, 1.15, n=2, cq=PR, fino=1), J(5.4, y + .05, 3.4, 2.15, n=3, cq=PR, ps=0, fino=1), J(10.8, y + .05, 3.4, 2.15, n=3, cq=PR, ps=0, fino=1), J(15.0, y + .95 if y > 4 else y + 1.5, 1.25, 1.15 if y > 4 else .6, n=2, cq=PR, fino=1), J(17.9, y + .95, 1.35, 1.15, n=2, cq=PR, fino=1), J(20.4, y + .95, 1.35, 1.15, n=2, cq=PR, fino=1)]
    lat = [J(x, y + .95, 1.4, 1.15, n=2, cq=PR, fino=1) for x in (2, 6.5, 11, 15) for y in ap]; lat = lados(lat); corpo(p, 0, L, -D, 0, H, b, f, lat, lat, lat[:12], suj=.7)
    for y in ap: # sacada: frente reta e canto direito chanfrado voltando para a parede
        T = [(4.6, 0), (4.6, 1.35), (12.0, 1.35), (14.7, .1)]; P_t = lambda h: [(x, h, z) for x, z in T]; p.mat('reboco', b)
        p.corre([(0, y - .22), (0, y + .06)], T, 0, 0); p._p(P_t(y), [(0, 1, 0)] * 4, T, [(0, 1, 2), (0, 2, 3)]); p._p(P_t(y - .22), [(0, -1, 0)] * 4, T, [(0, 2, 1), (0, 3, 2)])
        for (xa, za), (xb, zb) in zip(T, T[1:]):
            W = math.dist((xa, za), (xb, zb))
            with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))): grade_(p, .03, W - .03, y + .12, y + 1.02, 0x2a2c2f, -.05, .14, 'v', 2.5, .009)
        split(p, 9.75, y + 1.5, 0, longe=1)
    fx(p, 0x1f2124, 9.0, 14.6, 2.86, 3.5, 0, .14, t='t'); recado(p, 10, 13.4, 3.0, 3.36, .14, 0xb59a5e, 1); telhadinho(p, 1.0, 9.0, 2.95, 0, 1.5, 0x5a5c5e, .3)
    p.mat('grama', 0x86a070); p.cx(14.9, 17.3, -.6, 2.3, .05, .7, .1); planta(p, 'azaleia', 15.4, 1.1, .8); planta(p, 'azaleia', 16.9, 1.1, .7); split(p, 15.4, 2.6, 0); split(p, 16.7, 2.6, 0)
    fx(p, b, 17.4, 17.7, -1, 3.0, 0, 1.0, mt='reboco'); telhadinho(p, 17.5, L + .1, 2.75, 0, 1.5, 0x2b2c30, .4); fx(p, 0x23232b, 18.0, 21.8, 2.25, 2.72, .9, 1.0); recado(p, 18.8, 21, 2.36, 2.62, 1.0, n=1); p.mat('grama', 0x7d9a68); p.cx(L - .9, L + .3, -.6, 1.7, .4, 1.4, .1)
    with p.lado('d'): telhadinho(p, 12, D, 2.6, 0, 1.6, 0x4a2f2c, .5)
    quatro_aguas(p, 0, L, -D, 0, H + .18, 2.5, .75, 0x8a7065, calhas=0); fx(p, 0xdedbd4, 9, 12.4, H + 1, H + 4.0, -11, -7.6, mt='reboco'); solido(p, 0, L, -D, 0, -4, H)
VM = 0xb8242c
def benoit(p): # loja térrea de faixa vermelha alta; o nome fica atrás do poste na referência, por isso não vai escrito
    L, D = p.L, p.D; b = 0xe6e5e0; corpo(p, 0, L, -D, 0, 5.5, b, [V_(1.9, .05, 4.8, 2.7, n=3, pf=1, cq=0xb9bcbd, ramo=1), V_(7.5, .05, 5.4, 2.7, n=3, pf=2, cq=0xb9bcbd, ramo=1)], [], [V_(D - 7, .05, 5.6, 2.6, n=3, ramo=1), R_(3, 3.4, 3.0, pc=0xb5b7b6)], [], suj=.7)
    fx(p, VM, -.3, L, 3.7, 5.9, -.1, 1.5, t='t'); fx(p, 0xe4e2dc, -.3, L, 3.5, 3.7, 0, 1.5, mt='reboco'); fx(p, 0x8f1d24, 8.9, 9.1, 3.9, 5.8, 1.5, 1.53, t='t'); fx(p, 0x4a4648, -.35, L, 5.9, 5.98, -.15, 1.55)
    for x in (2.0, 7.6): fx(p, 0x5a1c22, x, x + 4.6, 2.85, 3.3, 0, .1, t='t'); recado(p, x + .4, x + 3.6, 2.95, 3.2, .1, n=1)
    fx(p, VM, 6.75, 7.4, 0, 2.8, 0, .06, t='t'); telha(p, (0, 5.5, 0), (L, 5.5, 0), (L, 6.5, -D), (0, 6.5, -D), 0xc9c7c0, 'fibro'); p.mat('reboco', b); p.quad((L, 5.4, -D), (0, 5.4, -D), (0, 6.5, -D), (L, 6.5, -D)); [p._p([(x, 5.4, 0), (x, 5.4, -D), (x, 6.5, -D)], [(s, 0, 0)] * 3, [(0, 0), (D, 0), (D, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]; solido(p, 0, L, -D, 0, -4, 6)
def castelo(p): # prédio branco de três pisos com loja de faixa vermelha embaixo, sacadas brancas, laje de beiral larga, duas torres de agulha e telhado escuro
    L, D = p.L, p.D; b = 0xe7e6e2; g = 0x6d6c69; w = 0xeeedea; tl = 0x5e5450
    f = [V_(1.7, .12, 6.2, 2.85, n=2, cq=0xc2c5c6, ramo=1), V_(11.6, .05, 3.4, 2.8, n=3, pf=1, ramo=3), V_(16.6, .05, 4.6, 2.8, n=3, pf=2, ramo=1), V_(22.6, .05, 5.2, 2.8, n=4, pf=2, ramo=2)]
    for y in (5.95, 9.55): f += [J(1.2, y + .85, 6.6, 1.95, n=3, cq=0xd8dadb, ps=0, fino=1), J(9.9, y + .1, 1.8, 2.5, n=2, cq=0xc9cccd, ps=0, fino=1), J(16.2, y + .1, 2.4, 2.4, n=2, cq=0xc9cccd, ps=0, fino=1), J(20, y + .8, 1.7, 1.4, n=2, cq=0xc9cccd, fino=1), J(23.6, y + .8, 1.7, 1.4, n=2, cq=0xc9cccd, fino=1)]
    corpo(p, 0, L, -D, 0, 13.0, b, f, lados(jan((4, 13, 21), 6.6, 1.4, 1.2) + jan((6, 15), 9.9, 1.4, 1.2)), lados(jan((3, 9, 15, 21), 9.9, 1.4, 1.2) + jan((9, 15, 21), 6.7, 1.4, 1.2)), lados(jan((3, 9, 15, 21, 26), 6.6, 1.4, 1.2) + jan((3, 9, 15, 21, 26), 9.9, 1.4, 1.2)), suj=.6)
    fx(p, g, 0, .9, -1, 3.5, 0, .12, mt='granito', t='t'); fx(p, g, 8.2, 11.4, -1, 3.5, 0, .1, mt='granito', t='t'); fx(p, 0xc65a2c, 11.6, 15, 2.95, 3.45, .0, .12, t='t'); recado(p, 12, 14, 3.05, 3.35, .12, n=1)
    fx(p, VM, 0, L, 3.7, 5.9, -.1, 1.5, t='te'); fx(p, 0xe4e2dc, 0, L, 3.5, 3.7, 0, 1.5, mt='reboco'); laje(p, 0, L, 0, 1.5, 5.92, 0xb9b6ae); p.mat('liso', 0xf2f1ee)
    t = np.linspace(-2.5, 2.5, 25); h = [(2.6 + .055 * 16 * math.sin(q) ** 3 * .9, 4.75 + .05 * (13 * math.cos(q) - 5 * math.cos(2 * q) - 2 * math.cos(3 * q) - math.cos(4 * q)), 1.53) for q in t]; p.tubo(h, .06, 5); texto(p, 'ais fácil', 6.0, 4.35, 1.1, 1.5, 0xf2f1ee, larg=4.9, grosso=.025, deita=.25)
    grade_(p, .0, 12.2, 5.95, 6.9, w, 1.42, .17, 'v', 2.44, .014); grade_(p, 15, L, 5.95, 6.9, w, 1.42, .17, 'v', 2.5, .014)
    for a, c, z in ((-.1, 8.8, 1.5), (8.8, L + .1, 2.0)): # laje inclinada da sacada de cima e beiral
        p.mat('reboco', w); p.perfil([(0, 9.1), (z - .5, 9.1), (z, 9.55), (z, 9.8), (z - .12, 9.8), (z - .12, 9.56), (0, 9.56)], a, c)
        p.perfil([(0, 12.75), (z + .3, 13.0), (z + .75, 13.25), (z + .75, 13.75), (0, 13.95)], a - .3 * (a < 0), c + .3 * (c > 9))
    grade_(p, 0, 12.2, 9.75, 10.6, w, 1.36, .17, 'v', 2.44, .014); grade_(p, 15, L, 9.75, 10.6, w, 1.36, .17, 'v', 2.5, .014)
    laje(p, 0, L, -D, 0, 13.4, 0x7f7a76); fx(p, w, 0, L, 12.9, 13.4, -D - .35, 0, mt='reboco', t='c'); quatro_aguas(p, 11.5, L - .2, -D + .2, -7.5, 13.9, 6.2, .55, tl, 'fibro', forro=0xe4e2dc, calhas=0); p.mat('reboco', b); p.cx(11.7, L - .4, 13.3, 13.8, -D + .4, -7.7, 0, 'bc'); duas_aguas(p, .6, 10.8, -D + 1, -1.5, 13.6, 3.2, .4, tl, 'fibro', parede_=b, beira=0xdedcd6)
    torreta(p, 13.6, .75, 6.0, 16.0, 19.6, 1.25, w, tl); torreta(p, 27.4, .75, 6.0, 16.0, 19.6, 1.25, w, tl); solido(p, 0, L, -D, 0, -6, 13)
def pracinha(p): # calçadão largo de bloquete entre a guia e as lojas, com a trilha vermelha
    L = p.L; tapete(p, 0, L, -8.4, -2.35, 'ladrilho', 0x9c9890, .185, 3)
def guia(p): L = p.L; tapete(p, 0, L, -p.D, -.2, 'ladrilho', 0x979389, .19, 3); tapete(p, 0, L, -1.7, -1.3, 'ladrilho', 0x9c4f44, .2, 3); mureta(p, 0, L, .15, 0xa19d94, 'concreto', e=.2, z=0, capa=0xa8a49b)
def bancos(p): # banco de ferro preto com ripas escuras (três), cesto de ripas, poste antigo com globo quadrado, placa de travessia, cipreste
    def bc():
        p.mat('liso', 0x1d1d1f)
        for x in (-.8, .8): p.tubo([(x, 0, .3), (x, .22, .12), (x, .42, .28)], .025, 5); p.tubo([(x, 0, -.3), (x, .25, -.1), (x, .42, -.2), (x, .85, -.32)], .025, 5); p.tubo([(x, .42, .28), (x, .42, -.2)], .025, 5)
        p.mat('madeira', 0x2f2724); [p.cx(-1, 1, .43, .46, z, z + .09) for z in (.18, .06, -.06, -.18)]; [p.cx(-1, 1, y, y + .09, -.24 - (y - .5) * .2 - .03, -.24 - (y - .5) * .2) for y in (.54, .67, .8)]
    for x, z, r in ((8.2, -3.4, .35), (9.6, -5.2, -.4), (12.0, -4.2, .15)): p.peca(('banco',), x, .19, z, bc, mv(0, 0, 0, r)); solido(p, x - .9, x + .9, z - .3, z + .3, 0, .6)
    p.mat('madeira', 0x4a3a30); p.tubo([(6.4, .75, -4.6), (6.4, 1.45, -4.6)], [.26, .36], 12, 0, 1); p.mat('liso', 0x1d1d1f); p.tubo([(6.4, .1, -4.6), (6.4, .75, -4.6)], .05, 6)
    ciprestinho(p, 5.0, -4.2, 3.1, .5); x = .8; z = -3.5; p.mat('liso', 0x26282a); p.tubo([(x, .1, z), (x, .35, z), (x, .8, z), (x, 3.0, z), (x, 3.3, z)], [.17, .13, .07, .055, .08], 10); [p.tubo([(x, 2.7, z), (x + a, 2.9, z + b), (x + a, 3.25, z + b)], .02, 4) for a, b in ((.2, 0), (-.2, 0), (0, .2), (0, -.2))]; p.mat('luz', 0xf3ecd8); p.cx(x - .22, x + .22, 3.3, 3.65, z - .22, z + .22, .05); solido(p, x - .15, x + .15, z - .15, z + .15, 0, 3)
    with p.em(mv(4.6, 0, -1.7, math.pi / 2)): fx(p, 0x8f9496, -.03, .03, 0, 3.0, -.03, .03, t='b'); fx(p, 0xd9a21c, -.42, .42, 1.95, 3.0, .03, .06); fx(p, 0x1d1d1f, -.12, .12, 2.5, 2.8, .06, .066, t='t'); fx(p, 0x1d1d1f, -.3, .3, 2.12, 2.18, .06, .066, t='t')
def ciprestinho(p, x, z, h, r): n, m = 13, 11; g = np.random.default_rng(7); f = np.linspace(0, 2 * math.pi, n); t = np.linspace(0, 1, m); a = g.random((n, m)) * .35 + .8; a[-1] = a[0]; k = lambda q: math.sin(min(1, q * 3.2 + .3) * 1.57) * (1 - q ** 2.4) + .03; p.mat('grama', 0x55683f); p.fita(np.array([[(x + math.cos(b) * r * a[i, j] * k(q), .4 + q * h, z - math.sin(b) * r * a[i, j] * k(q)) for j, q in enumerate(t)] for i, b in enumerate(f)]), f, t * h); p.mat('madeira', 0x5a4636); p.tubo([(x, -.2, z), (x, .6, z)], .06, 6)
def totem(p): fx(p, 0xb8242c, 0, 1.15, -.3, 4.4, -.3, 0); texto(p, 'B', .57, 3.35, .75, 0, 0xf2f1ee); fx(p, 0xe4e2dc, .05, 1.1, 3.05, 3.1, 0, .012, t='t'); recado(p, .2, .95, 1.9, 2.5, 0, n=2); solido(p, 0, 1.15, -.3, 0, 0, 4)
def placa_braco(linhas, larg, y0): # poste cinza com braço sobre a pista e placa de destinos: (texto, cor do fundo, seta). Frente da placa em -x local
    def f(p):
        p.mat('concreto', 0x8f9496); p.tubo([(0, -.5, 0), (0, 5.0, 0)], .11, 10, 0, 1); p.mat('liso', 0x6f757a); p.tubo([(0, 4.6, 0), (0, 5.6, 1.6), (0, 5.75, 2.2), (0, 5.75, 2.2 + larg)], .07, 7, .5); h = .42
        with p.em(mv(.1, 0, 2.0 + larg, math.pi / 2)):
            H = h * len(linhas); fx(p, 0x9a9da0, -.04, larg + .04, y0 - .04, y0 + H + .04, -.06, 0)
            for i, (s, c, d) in enumerate(linhas):
                y = y0 + H - (i + 1) * h; fx(p, c, 0, larg, y + .015, y + h - .01, 0, .012, t='t'); recado(p, .5, larg - .5, y + .08, y + h - .08, .012, n=1) if not s else texto(p, s, larg / 2 - .12 * d, y + .11, .2, .012, 0xe8e8e2, e=.006, larg=min(larg - .75, .115 * len(s))); x = larg - .2 if d > 0 else .2; p.mat('liso', 0xe8e8e2); p.cx(x - .12, x + .1, y + .19, y + .22, .012, .018, 0, 't'); [p.tubo([(x + .12 * d, y + .205, .016), (x + .02 * d, y + .205 + k, .016)], .014, 4) for k in (-.08, .08)]
        solido(p, -.12, .12, -.12, .12, 0, 5)
    return f
def faixa_ped(p): # travessia elevada pintada: listras e fila de triângulos dos dois lados
    L = p.L; p.mat('liso', 0xb9b8b3)
    for i in range(11): x = .35 + i * (L - 1.1) / 10; tapete(p, x, x + .42, -4, 0, 'liso', 0xb9b8b3, .1, 2)
    for i in range(7):
        x = .5 + i * (L - 1.9) / 6
        for z, k in ((1.35, 1), (-5.35, -1)): p._p([(x, .1, z), (x + .9, .1, z), (x + .45, .1, z - 1.05 * k)], [(0, 1, 0)] * 3, [(0, 0)] * 3, [(0, 1, 2) if k > 0 else (0, 2, 1)])
def matinha(ks): return lambda p: (tapete(p, 1, 2, -3, -2, 'grama', 0xffffff, .01), [planta(p, t, x, z, s, 1) for t, x, z, s in ks])
# ---------- Irma Teofana -> Joinville ----------
def sorveteria(p): # prédio claro de quatro pisos: panos de vidro entre pilares; embaixo a sorveteria azul e uma loja preta, sob marquise que faz o letreiro
    L, D = p.L, p.D; b = 0xd6d8d8; z0 = -1.35; H = 13.0; a = 0x2a78c4
    with p.em(mv(0, 0, z0)):
        f = [V_(.35, .1, 4.9, 2.3, n=4, pf=2, cq=0xaeb2b4, ramo=0), V_(5.6, .1, 3.3, 2.3, n=3, cq=0xaeb2b4, ramo=0), V_(9.9, .06, 5.0, 2.4, n=3, pf=1, ramo=1), V_(15.6, .06, 4.9, 2.4, n=3, pf=2, ramo=2)]
        for y in (5.0, 7.95, 10.9): f += jan((1.5,), y, 4.6, 1.45, 4) + jan((8.0,), y, 4.6, 1.45, 4) + jan((14.6,), y, 4.6, 1.45, 4)
        corpo(p, 0, L, -D, 0, H, b, f, lados(jan((4.5, 11), 5.2, 1.3, 1.1) + [J(D - 9, y, 1.1, 1.9, n=1, cq=0x7c8184, fino=1) for y in (5, 7.9)] + jan((15.5, 12), 8.6, 1.3, 1.1)) + [R_(3, 3.6, 2.7, pc=0x8b8f92)], [], lados(jan((3, 8, 13, 18), 5.2, 1.3, 1.1) + jan((3, 8, 13, 18), 8.2, 1.3, 1.1) + jan((3, 8, 13, 18), 11.1, 1.3, 1.1)), suj=.6)
        for x in (0, 7.0, 13.6, L - .45): fx(p, 0xc4c6c6, x, x + .45, 4.2, H, 0, .22, mt='reboco', t='t')
        platibanda(p, 0, L, -D, 0, H - .1, .7, b); fx(p, 0xb9bcbd, L - 5.5, L - .6, H, H + 2.6, -8, -2, mt='reboco', t='b'); p.mat('pastilha', 0x7a5c46); p.cx(0, 9.5, 2.42, 2.95, 0, .1, 0, 't'); texto(p, 'SORVETERIA', 3.3, 2.55, .28, .1, 0xe9e7e0, larg=2.6)
    fx(p, 0x3a3d42, -.02, 0, -1.5, 2.75, z0 - D, z0, mt='reboco', t='d'); fx(p, 0xc9cac8, -.03, -.02, .75, .8, z0 - D, z0, t='d'); fx(p, 0xcdd0d0, -.015, 0, 5.0, 9.2, z0 - 7, z0 - 2.6, mt='reboco', t='d'); fx(p, 0x3c9a4e, -.05, -.03, 2.0, 2.5, z0 - 8.2, z0 - 7.7, t='d')
    fx(p, a, -.1, 9.5, 2.95, 4.3, z0, 0, t='t'); fx(p, 0x26282b, 9.5, L, 2.95, 4.15, z0, 0, t='t'); laje(p, 0, L, z0, 0, 4.31, 0x8d8b86); fx(p, 0xb5b3ac, -.1, L, 2.88, 2.95, z0, 0, mt='reboco', t='tc'); recado(p, 12, 15.5, 3.4, 3.75, 0, 0xc4a25a, 1)
    texto(p, 'SORVETERIA', 4.5, 3.3, .68, 0, 0xf0f0ec, larg=5.0, grosso=.02)
    def logo(): p.mat('liso', 0xd97ba6); p.disco(0, 0, .03, .56, 20); p.mat('liso', 0xb85a8c); p.disco(0, 0, .035, .56, 20, .5); texto(p, 'DON', 0, .08, .26, .035, 0x6cc6e8, larg=.74, grosso=.04); texto(p, 'GENO', 0, -.24, .27, .035, 0xf6e25a, larg=1.0, grosso=.04)
    with p.em(mv(8.7, 3.62, 0)): logo()
    with p.em(mv(-.1, 3.62, -.68, -math.pi / 2)): logo()
    for x in (1.7, 6.6): mesa(p, x, -.6)
    with p.lado('d', z1=z0): fx(p, 0x7f9aa0, D - 7.5, D - 3.5, 9.9, 11.5, 0, .1, t='t'); fx(p, 0x3f8f96, D - 7.4, D - 3.6, 10.0, 11.4, .1, .12, t='t'); recado(p, D - 6.9, D - 4.4, 10.3, 11.1, .12); fx(p, 0xa7abad, D - 9, D, 2.95, 3.9, 0, .15, t='t'); recado(p, D - 6, D - 1, 3.15, 3.7, .15, 0x4a5a8a, 1)
    solido(p, 0, L, z0 - D, z0, -2, H)
def mesa(p, x, z):
    def f():
        p.mat('madeira', 0x5e2620); p.cx(-.38, .38, .70, .74, -.38, .38, 0, 'b'); [p.cx(a - .025, a + .025, 0, .7, b - .025, b + .025, 0, 'bc') for a in (-.32, .32) for b in (-.32, .32)]
        for s in (-1, 1):
            p.cx(min(s * .55, s * .95), max(s * .55, s * .95), .42, .46, -.2, .2, 0, ''); [p.cx(s * a - .02, s * a + .02, 0, .9 if a > .8 else .42, b - .02, b + .02, 0, 'b') for a in (.57, .93) for b in (-.18, .18)]; [p.cx(s * .93 - .015, s * .93 + .015, y, y + .1, -.18, .18) for y in (.62, .78)]
    p.peca(('mesa',), x, .12, z, f); solido(p, x - .9, x + .9, z - .4, z + .4, 0, .9)
def bandeira(p, x, z, c1, c2, s=None): # bandeira de vento: pano curvo em faixas, base redonda
    t = np.linspace(0, 1, 9); e = lambda q: -.75 * max(0, q - .45) ** 1.6 * 2.2; Y = .35 + t * 2.7; W = [.62 * (1 if q < .75 else 1 - ((q - .75) / .25) ** 2 * .7) for q in t]
    for inv in (0, 1): A_ = np.array([[(x + e(q) + k * w, y, z) for k in (0, .26, 1)] for q, y, w in zip(t, Y, W)]); [(p.mat('liso', c), p.fita(A_[:, k:k + 2] + [0, 0, .004 * (inv * 2 - 1)], Y, [0, .4], inv=inv)) for k, c in ((0, c1), (1, c2))]
    p.mat('liso', 0xc4c6c8); p.tubo([(x + e(q), y, z) for q, y in zip(t, Y)], .015, 5); p.tubo([(x, 0, z), (x, .4, z)], .015, 5); p.mat('concreto', 0x8a8780); p.tubo([(x, .02, z), (x, .1, z)], .24, 12, 0, 1)
    if s:
        with p.em(mv(x + .47, .55, z + .005) @ giro(math.pi / 2)): texto(p, s, 0, -.08, .2, 0, 0x3a4644, e=.004, meio=0, larg=1.75)
def patio(p): # faixa de grama com meio-fio escuro, vaga de concreto claro, entrada e mureta em L da lanchonete
    L = p.L; x1 = L - .4; tapete(p, 0, L, -12, 0, 'concreto', 0xa99c84, .05, 3); tapete(p, 10.6, x1, -1.5, -.25, 'grama', 0xffffff, .16, 2); mureta(p, 10.6, x1, .16, 0x34363a, 'concreto', e=.14, z=-.06, capa=0x3b3d41); tapete(p, 10.4, x1, -4.0, -1.5, 'ladrilho', 0xa88a74, .07, 3)
    mureta(p, 0, 3.4, .75, 0x9a8f80, 'reboco', z=-1.0)
    with p.em(mv(3.4, 0, -5.4, math.pi / 2)): mureta(p, -4.4, 0, .75, 0x9a8f80, 'reboco', z=0)
    solido(p, 0, 3.4, -1.2, -1.0, 0, .8); p.mat('liso', 0xc9c7c0); [tapete(p, x, x + .1, -11.6, -6.6, 'liso', 0xc4c2bb, .062, 3) for x in (9.6, 12.2, 14.8, 17.4)]
    with p.em(mv(L - 1.9, .12, -.9)): bandeira(p, 0, 0, 0x4c6a5e, 0xdfe0dd, 'FARMÁCIA')
    with p.em(mv(L - .5, .12, .35, -.5)): bandeira(p, 0, 0, 0xb04c8c, 0xe2b23c)
def galpao(cor, tel, h, inc, portas, jans=(), mt='reboco', viga=0): # galpão de duas águas com oitão na frente
    def f(p):
        L, D = p.L, p.D; lat = lados(jan(np.arange(2.5, D - 2, 5), h - 1.3, 1.8, .7)); corpo(p, 0, L, -D, 0, h, cor, [*portas, *jans], lat, lat, [], mat=mt); duas_aguas(p, 0, L, -D, 0, h, inc, .4, tel, 'fibro', cor, beira=0x77797a)
        if viga: fx(p, viga, 0, L, h - .55, h - .1, 0, .06, t='t')
        solido(p, 0, L, -D, 0, -2, h)
    return f
def lanchonete(p): # construção térrea de laje cinza com mureta na beira; toldos claros atrás (só a aérea mostra)
    L, D = p.L, p.D; b = 0xa9a49b; corpo(p, 0, L, -D, 0, 3.2, b, [V_(.8, .06, 3.2, 2.4, n=2, pf=1, ramo=0), J(5.0, 1.0, 2.6, 1.2, n=3, cq=0xd4d6d6, fino=1), P_(8.0, .9, pc=0x4a4038)], lados(jan((2, 6), 1, 1.4, 1.1)), lados(jan((2, 6), 1, 1.4, 1.1))); platibanda(p, 0, L, -D, 0, 3.1, .55, b); telhadinho(p, .5, 4.4, 2.6, 0, 1.0, 0x7d3a34, .4); caixadagua(p, 7.4, 3.2, -7.6); fx(p, 0x3b3532, .8, 4.0, 3.0, 3.5, 0, .08, t='t'); recado(p, 1.2, 3.5, 3.1, 3.4, .08, n=1); solido(p, 0, L, -D, 0, -1, 3.7)
def trailer(p): L, D = p.L, p.D; [cobertura(p, 0, L, -(i + 1) * 2.0 + .15, -i * 2.0, 2.7, c, 0x6a6e72, 2, .2) for i, c in ((0, 0xd2d3d0), (1, 0xcbccc9))]; tapete(p, 0, L, -D, 0, 'concreto', 0x9b958a, .05); [mesa(p, x, z) for x, z in ((1.4, -1), (3.6, -3))]
def terra(c, y=.05, mt='concreto'): return lambda p: tapete(p, 0, p.L, -p.D, 0, mt, c, y, 3)
def dizco(p): # esquina: loja de dois pisos, faixa preta que dobra a esquina, sacadinha na ponta e beiral largo
    L, D = p.L, p.D; b = 0xe3e2dd; k = 0x24262a; f = [V_(.9, .05, 3.9, 2.5, n=3, pf=2, ramo=1), P_(6.0, 1.0, 2.4, pc=0x35383c), P_(8.4, .9, 2.4, pc=0x35383c), dict(t='o', x=.3, y=3.95, w=3.6, h=2.2, d=1.3, fc=b, piso=0xa8a49b, vs=[J(.8, 4.0, 1.8, 2.05, n=2, cq=0xb9bcbd, ps=0, fino=1)]), J(6.0, 4.6, 2.0, 1.35, n=3, cq=0xb9bcbd, fino=1)]
    e = [V_(D - 5.2, .05, 4.2, 2.5, n=3, ramo=1), R_(1.0, 3.2, 2.6, pc=0xb4b6b5)] + jan((D - 3.0, D - 8.4, D - 13.2, D - 17.6), 4.7, 1.9, 1.2, c=0xb9bcbd)
    corpo(p, 0, L, -D, 0, 6.6, b, f, [], lados(e), lados(jan((2, 6), 4.6, 1.4, 1.1)), suj=.7); fx(p, k, -.35, 7.2, 2.75, 3.65, -.02, .35); fx(p, k, -.35, 0, 2.75, 3.65, -13, 0); recado(p, .6, 2.2, 2.95, 3.4, .35, n=2)
    with p.lado('e'): recado(p, D - 5.5, D - 3.6, 2.95, 3.4, .35, n=2)
    grade_(p, .3, 3.9, 4.0, 4.85, 0xcfd1d0, -.03, .14, 'v', 1.8)
    fx(p, 0xe9e7e1, -.9, L + .1, 6.55, 6.85, -D - .3, 1.0, mt='reboco'); p.mat('fibro', 0x6e6b67); X0, X1, Z0, Z1, y = -.85, L + .05, -D - .25, .95, 6.86; m = (X0 + X1) / 2; quatro_aguas(p, 0, L - .8, -D, 0, 6.9, 1.3, .7, 0x77736e, 'fibro', calhas=0); split(p, 5.2, 4.3, 0); solido(p, 0, L, -D, 0, -1, 6.6)
def fritzen(p): # joalheria no térreo recuado, marquise preta com o nome, sacadas de peitoril cheio com vidro em cima e laje de beiral
    L, D = p.L, p.D; b = 0xdcdad3; cr = 0xd9cbb0; k = 0x1d1e24; dk = 0x3b3a3a; z0 = -1.8; n4 = 0x46484c
    with p.em(mv(0, 0, z0)):
        f = [P_(.7, 1.0, 2.5, pc=0x26282a), V_(2.2, .06, 3.2, 2.55, n=2, pf=1, ramo=1)] + [J(x, 5.05, 2.9, 1.75, n=3, cq=0xdfe0de, fino=1) for x in (.7, 4.5, 8.3)] + [J(x, 8.35, 3.4, 2.2, n=3, cq=0xc9cccd, fino=1, ps=0) for x in (.5, 4.3, 8.1)]
        corpo(p, 0, L, -D, 0, 12.0, b, f, lados(jan((3, 8, 13), 5.2, 1.4, 1.1) + jan((3, 8, 13), 8.6, 1.4, 1.1)), lados(jan((3, 8), 8.6, 1.4, 1.1)) + [dict(t='o', x=D - 7, y=6.9, w=2.0, h=4.2, d=1.2, fc=0xb9bbba, vs=[])], lados(jan((2, 6, 9), 5.2, 1.4, 1.1) + jan((2, 6, 9), 8.6, 1.4, 1.1)), suj=.5)
        fx(p, dk, -.0, L, 2.7, 3.2, 0, .05, t='t'); fx(p, dk, 5.6, L, -1, 2.7, 0, .06, t='t'); fx(p, 0xe2e1dd, 6.4, 11.3, .75, 2.5, .06, .1, t='t'); texto(p, 'Fritzen', 10.4, 2.12, .2, .1, 0x77736b, e=.01, larg=.95)
        t = np.linspace(.15, math.pi - .15, 14); p.mat('liso', 0x1d1d1f); p.tubo([(8.7 + 1.9 * math.cos(a), .75 + 1.35 * math.sin(a), .1) for a in t], .055, 4)
        [fx(p, cr, x, x + .45, 4.9, 7.0, 0, .12, mt='reboco', t='t') for x in (0, 3.8, 7.6, L - .5)]
    fx(p, k, -.2, L, 3.4, 4.9, z0, 0, t='tb'); fx(p, 0xb5b2aa, -.2, L, 3.2, 3.4, z0, 0, mt='reboco', t='t'); laje(p, 0, L, z0, 0, 4.92, 0x77756f)
    def marca(x, y, h, z, junto=0): # H estilizado e nome
        p.mat('liso', 0xeae4cc); s = h; [p.tubo([(x - .22 * s, y, z), (x - .2 * s, y + s, z)], .05 * s, 5), p.tubo([(x + .2 * s, y, z), (x + .22 * s, y + s, z)], .05 * s, 5), p.tubo([(x - .2 * s, y + .4 * s, z), (x + .2 * s, y + .62 * s, z)], .05 * s, 5)]
    marca(1.0, 3.95, .55, .02); texto(p, 'Fritzen', 2.35, 3.98, .5, 0, 0xeae4cc, larg=2.0); texto(p, 'JOALHERIA', 2.2, 3.7, .12, 0, 0xcfcab8, larg=.9, e=.01); texto(p, 'Simplesmente você', 8.4, 4.0, .36, 0, 0xeae4cc, larg=3.6, e=.015)
    with p.lado('d', z0=z0, z1=0): marca(.9, 4.2, .5, .02); texto(p, 'Fritzen', .9, 3.78, .27, 0, 0xeae4cc, larg=1.15, e=.015)
    p.mat('reboco', b)
    for y, h, v in ((7.1, 1.15, 1), (11.45, .95, 0)): # peitoril cheio que dobra a ponta; em cima vidro
        fx(p, b, -.1, L + .1, y, y + h, -.14, 0, mt='reboco'); fx(p, b, L - .04, L + .1, y, y + h, z0, -.14, mt='reboco'); fx(p, b, -.1, .04, y, y + h, z0, -.14, mt='reboco'); fx(p, 0xc9c7c0, -.1, L + .1, y - .02, y + .1, z0, -.14, mt='reboco'); fx(p, n4, -.12, L + .12, y + h, y + h + .05, -.18, .03)
        if v:
            [janela(p, dict(n=1, cq=0xb9bcbd, fino=1), x * (L / 8), y + h + .05, -.12, L / 8, 1.5) for x in range(8)]
            with p.lado('d', z0=z0, z1=0): janela(p, dict(n=1, cq=0xb9bcbd, fino=1), .05, y + h + .05, -.1, 1.65, 1.5)
    laje(p, -.1, L + .1, -D + z0, 0, 12.05, 0x8f8d88); fx(p, 0xc9c8c3, 2, 5.5, 12.05, 14.2, -10, -6.5, mt='reboco', t='b')
    fx(p, 0xb9b7b0, -.0, 11.6, .02, .18, z0, -.02, mt='concreto')
    for i in range(3): x = 5.9 + i * 1.95; fx(p, 0xc4bfae, x, x + 1.85, .1, .72, -.95, -.35, mt='concreto', t='b'); fx(p, 0x3a2c22, x + .06, x + 1.79, .66, .725, -.89, -.41, mt='concreto', t='b'); [planta(p, 'azaleia' if (i + j) % 3 else 'vasocapim', x + .5 + j * .85, -.65, .95) for j in (0, 1)]
    planta(p, 'vasorafis', 5.2, -.6, .8); 
    with p.em(mv(-.1 + .2, 0, .02)): fx(p, 0xd9d3c8, 1.6, 3.4, 5.6, 6.35, -.2, .0); fx(p, 0x24262a, 1.6, 3.4, 4.95, 5.6, -.2, .0); texto(p, 'ADVOCACIA', 2.5, 5.38, .14, 0, 0xe4e2dc, larg=1.1, e=.01); recado(p, 2.1, 3.2, 5.05, 5.3, 0, n=3)
    solido(p, 0, L, -D + z0, z0, -1, 12); solido(p, 5.9, 11.7, -.95, -.35, 0, .8)
def casarao(p): # dois pisos de telhado cinza grande de quatro águas com lojas embaixo (aérea; fachada sem referência)
    L, D = p.L, p.D; b = 0xd9d3c4; m = 0x8f8a7e; f = [V_(1, .05, 4.2, 2.55, n=3, pf=1, ramo=1), V_(6.2, .05, 4.2, 2.55, n=3, pf=2, ramo=1), P_(11.2, 1.0, 2.4, pc=0x5a4436), V_(13, .05, 3.4, 2.55, n=2, pf=1, ramo=0), V_(17, .05, 3.6, 2.55, n=3, pf=2, ramo=0)] + jan((1.4, 5.4, 14.6, 18.2), 4.5, 1.8, 1.3) + [dict(t='o', x=8.6, y=3.5, w=4.6, h=2.6, d=1.4, fc=b, piso=0xa8a49b, vs=[J(9.4, 3.55, 2.2, 2.1, n=2, cq=0xd4d6d6, ps=0, fino=1)])]
    lat = lados(jan((3, 8, 13), 4.5, 1.4, 1.2) + jan((3, 8, 13), 1.1, 1.4, 1.2)); corpo(p, 0, L, -D, 0, 6.5, b, f, lat, lat, lat); grade_(p, 8.6, 13.2, 3.55, 4.45, 0x4a4d50, -.04, .14, 'v', 2.3); fx(p, m, -.05, L + .05, 3.0, 3.4, 0, .95, mt='reboco', t='t'); [(fx(p, c, x, x + w, 3.06, 3.36, .95, .99, t='t'), recado(p, x + .3, x + w - .7, 3.12, 3.3, .99, n=1)) for x, w, c in ((1.2, 3.6, 0x7a4a5e), (6.4, 3.8, 0x3d4d5c), (13.2, 6.6, 0x4c5c3e))]
    quatro_aguas(p, 0, L, -D, 0, 6.6, 3.2, .75, 0x6f6d6c, 'fibro'); caixadagua(p, L / 2, 8.4, -D * .72, .6, 1.0); arandela(p, 12.6, 2.5); solido(p, 0, L, -D, 0, -1, 6.5)
def feira(p): # casa comprida de telha de barro virada para a rua, varanda de esteios e portas largas (telhado da aérea; fachada sem referência)
    L, D = p.L, p.D; b = 0xdfd0b2; md = 0x6b4630; corpo(p, 0, L, -D, -1.6, 3.3, b, [P_(1.0, 1.7, 2.35, pc=md), J(3.6, .95, 1.7, 1.2, n=2, cq=md), P_(6.2, 1.7, 2.35, pc=md), J(8.9, .95, 2.0, 1.2, n=2, cq=md)], lados(jan((3, 9, 15, 21), 1, 1.4, 1.1)), lados(jan((3, 9, 15, 21), 1, 1.4, 1.1)))
    quatro_aguas(p, 0, L, -D + 6, 0, 3.4, 2.2, .5, 0x8c7266); telha(p, (0, 3.3, -D), (0, 3.3, -D + 5.6), (L, 3.6, -D + 5.6), (L, 3.6, -D), 0x4d7da6, 'fibro'); fx(p, 0xb5aa98, 0, L, -1, .14, -1.6, 0, mt='concreto', t='b')
    for x in np.linspace(.1, L - .1, 5): fx(p, md, x - .08, x + .08, .1, 3.25, -.18, -.02, mt='madeira', t='bc')
    fx(p, 0x4e3a2b, 3.4, 8.6, 2.7, 3.2, -.02, .04, mt='madeira'); recado(p, 4.4, 7.6, 2.8, 3.1, .04, 0xd8cfae, 1); [fx(p, c, x, x + .6, .14, .5, -1.4, -.9, mt='madeira', t='b') for x, c in ((3.4, 0x8a6a44), (4.1, 0x7a5c3a), (9.2, 0x8a6a44))]; solido(p, 0, L, -D, -1.6, -1, 3.4)
# ---------- Joinville -> Princesa Isabel: só a aérea serve de base ----------
def apto(b, m, tipo): # três pisos e lojas: telhado de laje; tipo muda sacada, janelas e entrada
    def f(p):
        L, D = p.L, p.D; H = 10.4; ys = (4.2, 7.3)
        if tipo: g = [R_(1, 3.2, 2.7, pc=0x7d8286), R_(4.8, 3.2, 2.7, pc=0x7d8286), P_(8.6, 1.2, 2.5, pc=0x5a3c2a), V_(10.6, .05, 5.6, 2.6, n=4, pf=2, ramo=3)] + [q for y in ys for q in jan((1.2, 13.6), y + .85, 2.2, 1.3, 3) + jan((8.4,), y + 1.3, .9, .7, 1)] + [dict(t='o', x=x, y=y - .15, w=3.4, h=2.55, d=1.35, fc=m, piso=0xa8a49b, vs=[J(x + .5, y - .1, 2.3, 2.1, n=3, cq=PR, ps=0, fino=1)]) for x in (4.4, 9.9) for y in ys]
        else: g = [V_(.8, .05, 5.0, 2.6, n=4, pf=2, ramo=1), P_(6.6, 1.2, 2.5, pc=0x3d4145), V_(8.6, .05, 4.2, 2.6, n=3, pf=1, ramo=2), R_(13.8, 3.4, 2.7, pc=0xb4b7b7)] + [q for y in ys for q in [J(2.0, y, 2.4, 2.1, n=3, cq=PR, ps=0, fino=1), J(12.4, y, 2.4, 2.1, n=3, cq=PR, ps=0, fino=1)] + jan((6.3, 8.8), y + .9, 1.5, 1.2)]
        lat = lados([q for y in ys for q in jan(np.arange(2.5, D - 2, 5.2), y + .9, 1.4, 1.1)]); corpo(p, 0, L, -D, 0, H, b, g, lat, lat, lat[:6], suj=.7)
        if tipo: [grade_(p, x, x + 3.4, y - .1, y + .85, 0xd4d6d6, -.05, .14, 'v', 1.7) for x in (4.4, 9.9) for y in ys]; fx(p, m, 8.1, 9.6, 3.4, H + .9, 0, .12, mt='reboco', t='t')
        else:
            for x in (1.2, 11.6):
                for y in ys: fx(p, m, x, x + 4, y - .25, y - .02, 0, 1.3, mt='reboco', t='t'); fx(p, b, x, x + 4, y - .02, y + .5, 1.2, 1.3, mt='reboco'); [fx(p, b, x + q, x + q + .1, y - .02, y + .5, 0, 1.2, mt='reboco') for q in (0, 3.9)]; p.mat('alu', 0x8d9194); p.tubo([(x, y + .95, 1.25), (x + 4, y + .95, 1.25)], .025, 5); [p.tubo([(x + q, y + .5, 1.25), (x + q, y + .95, 1.25)], .018, 4) for q in (.05, 1.3, 2.7, 3.95)]
        platibanda(p, 0, L, -D, 0, H - .1, .8, b); fx(p, 0xc4c2bb, 5, 9, H, H + 2.6, -D * .5, -D * .5 + 4.5, mt='reboco', t='b'); caixadagua(p, 12, H, -D * .55); fx(p, m, 0, L, 2.85, 3.4, 0, .5, mt='reboco', t='t'); x0, x1 = (10.8, 16) if tipo else (1, 5.6); fx(p, 0x2f5c74 if tipo else 0x7a3230, x0, x1, 2.92, 3.34, .5, .56, t='t'); recado(p, x0 + .5, x1 - 1, 3.0, 3.26, .56, n=1); [split(p, x, y, 0, longe=1) for x, y in ((10.9 if not tipo else 3.9, 4.3), (7.4, 7.4))]; solido(p, 0, L, -D, 0, -2, H)
    return f
def casa(b, tel, h, inc, f, fr=0, mt='telha', beira=0x4a3528, extra=None, frente4=0): # casa térrea: vãos da frente dados; fr=1 oitão para a rua; frente4 = quatro águas
    def g(p):
        L, D = p.L, p.D; lat = lados(jan([x for x in (1.8, 6) if x + 1.4 < D - .5], 1, 1.4, 1.1, c=f[0].get('cq', 0xd4d6d6))); corpo(p, 0, L, -D, 0, h, b, f, lat, lat, lat[:1])
        quatro_aguas(p, 0, L, -D, 0, h + .05, inc, .6, tel, mt) if frente4 else duas_aguas(p, 0, L, -D, 0, h, inc, .55, tel, mt, b, fr, beira)
        if extra: extra(p)
        solido(p, 0, L, -D, 0, -1, h)
    return g
def lojadois(b, m, cb, seed): # sobrado de loja embaixo e moradia em cima
    def g(p):
        L, D = p.L, p.D; r = np.random.default_rng(seed); n = max(2, int(L // 4.6)); w = L / n; f = []
        for i in range(n): x = i * w; f.append(V_(x + .5, .05, w - 1, 2.6, n=max(2, round(w / 1.4)), pf=1, ramo=int(r.integers(0, 4))) if (i + seed) % 3 else R_(x + .6, min(w - 1.2, 3.4), 2.7, pc=[0x8b8f92, 0xb9bbb9, 0x5d6b62][seed % 3])); f += [J(x + w * .5 - .9, 4.4, 1.8, 1.25, n=2, cq=0xd4d6d6, fino=1)] if (i + seed) % 2 else [dict(t='o', x=x + .5, y=3.45, w=w - 1, h=2.5, d=1.2, fc=m, piso=0xa8a49b, vs=[J(x + 1.0, 3.5, 2.0, 2.1, n=2, cq=0xd4d6d6, ps=0, fino=1)])]
        lat = lados(jan(np.arange(2, D - 2, 4.6), 4.4, 1.4, 1.1)); corpo(p, 0, L, -D, 0, 6.4, b, f, lat, lat, lat[:3]); [grade_(p, i * w + .5, i * w + w - .5, 3.5, 4.4, 0xc9cbca if seed % 2 else 0x3a3d40, -.04, .14, 'v', (w - 1) / 2) for i in range(n) if not (i + seed) % 2]
        fx(p, m, -.05, L + .05, 2.8, 3.35, 0, .7, mt='reboco', t='t'); [(fx(p, cb, i * w + .6, i * w + w - .6, 2.87, 3.28, .7, .75, t='t'), recado(p, i * w + 1.1, i * w + w - 1.5, 2.96, 3.2, .75, n=1)) for i in range(n) if (i + seed) % 3]
        if seed % 2: platibanda(p, 0, L, -D, 0, 6.3, .7, b); caixadagua(p, L * .7, 6.3, -D * .6)
        else: duas_aguas(p, 0, L, -D, 0, 6.4, 1.7, .5, 0x8b8f90, 'fibro', b, 0, 0x77797a)
        split(p, w - .1, 3.9 + .2, 0, longe=1); solido(p, 0, L, -D, 0, -1, 6.4)
    return g
def quintal(L_, cor, h, grade=None, port=(0, 0), pl=(), chao=0xa29a8c): # muro baixo com grade e portão, piso e plantas
    def f(p):
        L = p.L; a, b = port; tapete(p, 0, L, -p.D, -.2, 'grama' if chao is None else 'concreto', 0xffffff if chao is None else chao, .04, 3)
        for x0, x1 in ((0, a), (b, L)):
            if x1 - x0 < .4: continue
            mureta(p, x0, x1, h, cor); solido(p, x0, x1, -.2, 0, -1, h + (.9 if grade else 0)); 
            if grade: grade_(p, x0, x1, h + .06, h + .95, grade, -.07, .14, 'v', 2.4)
        if b > a: tapete(p, a, b, -p.D, -.1, 'concreto', 0xa09a8e, .055, 3)
        for t, x, z, s in pl: planta(p, t, x, z, s, 1 if s > .5 and t not in ('azaleia', 'hortensia') else 0)
    return f
P = lote
P('academia', (-225.7, 40.5), (-244.4, 61.9), 47, academia, .6, low=-9); P('balcoes', (-246.7, 64.5), (-261.9, 80.9), 18, balcoes, 6.6, low=-5)
P('benoit', (-275.3, 71.0), (-245.1, 39.5), 28, benoit, 3.6, 0, 13.6, low=-3); P('castelo', (-275.3, 71.0), (-245.1, 39.5), 26, castelo, 3.6, 13.62, 43.6, low=-8)
A.poe('bancos', 'd', 36, 52, 4.75, 1, bancos, cola=1); A.poe('totem', 'd', 63.4, 64.55, 9.2, .3, totem, cola=1)
MA, VE, VR = 0x4a2f28, 0x1f6a4a, 0x7a2326; vol = [('', MA, -1), ('B. Beira Rio', VE, -1)]
A.poe('placa ponte', 'd', 36.0, 37.0, 6.4, .2, placa_braco(vol, 2.9, 5.2), cola=0); B.poe('placa bairro', 'e', 29.0, 30.0, 6.0, .2, placa_braco([('Corpo de Bombeiros Militar', VR, -1), ('CTG/Pesque-Pague', MA, 1), ('Morro do Cruzeiro', MA, 1), ('B. Beira Rio', VE, 1)], 3.0, 4.6), cola=0)
P('mata direita', (-247, 30), (-232, 14), 30, matinha([('mata2', 2, -3, .9), ('mata2', 7, -7, 1.05), ('figueira', 13, -10, .7), ('mata2', 18, -5, .95), ('mata2', 4, -14, 1.1), ('mata2', 11, -19, 1.05), ('ligustro', 1, -9, 1.1), ('mata2', 17, -17, 1.0), ('mata2', 21, -11, .9), ('ligustro', 14, -2, 1.0)]), cola=1); P('mata esquerda', (-205, 44), (-215, 56), 20, matinha([('ligustro', 0, -4, 1.0), ('mata2', 4, -9, .7), ('ligustro', 8, -3, .9), ('mata2', 11, -12, .75)]), cola=1)
B.poe('sorveteria', 'd', 8.5, 29.5, 7.15, 20, sorveteria, low=-2); B.poe('patio', 'd', 29.7, 48.4, 7.1, 12, patio, cola=1); B.poe('galpao branco', 'd', 30.4, 39.4, 19.4, 18, galpao(0xd9d7d0, 0xd2cfc8, 4.2, 1.2, [R_(2.4, 4.2, 3.2, pc=0xa9acac)])); B.poe('lanchonete', 'd', 48.8, 58.4, 7.3, 11, lanchonete); B.poe('trailer', 'd', 42.4, 47.4, 17.4, 4.3, trailer, cola=1); B.poe('terra', 'd', 58.6, 69.4, 7.1, 20, terra(0xa5977c), cola=1)
P('esquina', (-272.6, 92.4), (-279.6, 99.8), 21, dizco, .4); P('fritzen', (-281.9, 100.9), (-289.9, 109.9), 15, fritzen, 1.9); P('casarao', (-290.3, 112.3), (-305.2, 128), 20, casarao, .8, .6); P('feira', (-308.1, 127.1), (-316.5, 135.9), 28.5, feira, .4); B.poe('vagas', 'e', 32, 55, 7.1, 2.6, terra(0xa39d92, .18, 'ladrilho'), cola=1)
P('predio branco', (-346.1, 134.8), (-333.1, 122.1), 36, apto(0xdedcd5, 0x9fa3a3, 0), .3, low=-2); P('predio areia', (-362.4, 147.3), (-350, 135.4), 36, apto(0xcfc3aa, 0x8a6a52, 1), .3, low=-2)
C.poe('frente predios', 'd', 2, 38.5, 6.9, 7, terra(0x9c978d, .06), cola=1)
P('casa amarela', (-373.8, 165.3), (-360, 152.5), 12, casa(0xdcc98e, 0x84736a, 3.0, 1.9, [J(1.2, .95, 1.8, 1.25, n=2, cq=0x6b4630, fino=1), P_(4.6, .95, 2.15, pc=0x6b4630), J(7, .95, 1.8, 1.25, n=2, cq=0x6b4630, fino=1), R_(11, 3.0, 2.4, pc=0xc9c4b4), J(15.6, .95, 1.6, 1.25, n=2, cq=0x6b4630, fino=1)], frente4=1), 2.5)
P('jardim amarela', (-373.8, 165.3), (-360, 152.5), 7, quintal(0, 0xd8ccac, .7, 0x6b6e70, (10.8, 14.2), [('extremosa', 3, -3.5, .8), ('azaleia', 6.4, -2, 1.1), ('azaleia', 8.6, -4, 1.0), ('ligustro', 17, -2.6, .8), ('hortensia', 1.4, -1.6, 1.2)], None), -5.0, cola=1)
P('galpao esquina', (-318.9, 158.5), (-333.6, 174.1), 26, galpao(0xc9c7bf, 0x85898b, 5.2, 1.6, [R_(2.4, 4.4, 3.8, pc=0x6f7a80), R_(9, 4.4, 3.8, pc=0x6f7a80), P_(15, 1, 2.2, pc=0x55595c)], jan((17,), 1.2, 2.4, 1.1, 3), viga=0x4a6a80)); P('quiosque', (-327, 153.7), (-329.4, 156.2), 4.6, casa(0xcbbda6, 0x86736a, 2.6, .8, [J(.9, 1, 1.5, 1.1, n=2, cq=0xe0ddd4, fino=1)], 1), .2)
P('loja telha', (-334.1, 154.8), (-339.8, 160.9), 12, casa(0xe2dccd, 0x90776b, 3.2, 1.7, [V_(.8, .05, 3.4, 2.45, n=3, pf=1, ramo=1), P_(5.2, .9, pc=0x5a3c2a), J(6.5, 1, 1.2, 1.1, n=2, cq=0xd4d6d6, fino=1)], 1, extra=lambda p: (telhadinho(p, .4, 5.0, 2.75, 0, 1.2, 0x3f6b52, .35),)), .3); P('loja cinza', (-341.4, 161.8), (-347.9, 167.8), 11.5, lambda p: (corpo(p, 0, p.L, -p.D, 0, 3.6, 0xaeb0ae, [R_(.7, 3.4, 2.8, pc=0xd2d3d0), V_(4.9, .05, 3.2, 2.6, n=2, pf=1, ramo=2)], [], lados(jan((3, 7), 1.4, 1.4, .8))), platibanda(p, 0, p.L, -p.D, 0, 3.5, .8, 0xaeb0ae), fx(p, 0x31526e, .4, 8.4, 3.1, 3.9, 0, .1, t='t'), recado(p, 1.4, 6.6, 3.25, 3.75, .1), solido(p, 0, p.L, -p.D, 0, -1, 4)), .3)
P('casa marrom', (-349.3, 168.7), (-361.3, 180.2), 11, casa(0xcdbfa8, 0x74625a, 3.2, 2.0, [V_(1, .05, 4, 2.45, n=3, pf=2, ramo=1), P_(6.2, 1.0, pc=0x4a3528), J(8.4, .95, 2.0, 1.2, n=3, cq=0x4a3528, fino=1), R_(11.6, 3.4, 2.5, pc=0x9a8f80)], frente4=1, extra=lambda p: (telhadinho(p, .6, 5.4, 2.7, 0, 1.3, 0x8a4a3c, .4), fx(p, 0xe0dccc, 1, 5, 3.2 - .42, 3.1, .0, .05, t='t'))), .4); P('galpao fundo', (-335.5, 173.1), (-351.6, 188.9), 11, galpao(0xbcb5a6, 0x8b8f8e, 3.8, 1.3, [R_(3, 3.6, 3, pc=0x8b8f92), R_(12, 3.6, 3, pc=0x8b8f92)], jan((8.2, 17.5), 1.4, 2, .9)), .3)
C.poe('patio esquina', 'e', 5.5, 15, 6.9, 14, terra(0xa3957c), cola=1)
P('oficina', (-372.1, 190.3), (-383.7, 200.4), 21, lambda p: (corpo(p, 0, p.L, -p.D, 0, 4.4, 0xd2cec3, [R_(1, 3.8, 3.4, pc=0x4f6f84), R_(5.8, 3.8, 3.4, pc=0x4f6f84), V_(10.6, .05, 3.8, 2.6, n=3, pf=1, ramo=2)], lados(jan((4, 10, 16), 2.6, 2, .8)), lados(jan((4, 10, 16), 2.6, 2, .8))), platibanda(p, 0, p.L, -p.D, 0, 4.3, .9, 0xd2cec3), fx(p, 0x4f6f84, 0, p.L, 4.5, 5.1, 0, .05, t='t'), fx(p, 0xc9ccc9, 10.4, 14.8, 3.0, 3.7, 0, .1, t='t'), recado(p, 11, 14, 3.1, 3.6, .1, 0x3d4d5c), caixadagua(p, 10, 4.3, -12), solido(p, 0, p.L, -p.D, 0, -1, 5)), .4)
P('deposito', (-384.1, 203.3), (-393, 211), 23, galpao(0xb7ae9c, 0x7f8384, 4.6, 1.5, [R_(1.4, 4.2, 3.4, pc=0x9aa09c), P_(7.4, .95, pc=0x4a4d50)], jan((9,), 1.4, 1.8, 1, 2))); P('sobrado lojas', (-405.7, 211.3), (-426.3, 223.9), 14.5, lojadois(0xd9d5c9, 0x9a8468, 0x3f5b6e, 2), .7)
P('frente deposito', (-384.1, 203.3), (-393, 211), 4, quintal(0, 0xb5b0a4, .6, 0x8b8f92, (.8, 6.4), [('azaleia', 8, -1.6, 1), ('hortensia', 10, -2, 1)]), -4.2, cola=1)
P('sobrado estreito', (-398.8, 190), (-389.3, 183.1), 29, lojadois(0xc9d0cc, 0x7f8f8a, 0x6b3a3a, 1), .2); P('barracao', (-406.7, 194.5), (-398.9, 190), 14, galpao(0xa9a397, 0x77797a, 3.6, 1.0, [R_(1.2, 3.6, 2.8, pc=0x6b5a4a)], ()), 1.6, .8, 7.6); P('sobrado azulado', (-420.5, 200.3), (-410, 196.9), 19.5, lojadois(0xb9c4cc, 0x5f7280, 0x8a6a3a, 3), .4); P('guarita', (-441.6, 209.6), (-434.2, 207.6), 4.2, casa(0xd6cfbf, 0x86746a, 2.7, .9, [J(1, 1, 1.4, 1.1, n=2, cq=0x5a4436, fino=1), P_(3.4, .85, pc=0x5a4436), J(5.2, 1, 1.4, 1.1, n=2, cq=0x5a4436, fino=1)]), .3)
B.poe('lado sorveteria', 'd', 5.2, 8.5, 7.0, 20, terra(0x9c978d, .17), cola=1); A.poe('pracinha', 'd', 20, 65, 4.75, 8.7, pracinha, cola=1); A.poe('calcada se', 'e', 34.6, 62, 4.8, 8.4, guia, cola=1); A.poe('calcada academia', 'e', 5.5, 34.6, 4.8, 2.2, guia, cola=1); A.poe('faixa', 'e', 44, 48, 0, 1, None, cola=1); OBRAS.pop(); q_ = lambda s, o: [round(float(v), 3) for v in A.A + A.d * s + A.n * o]; OBRAS.append(dict(nome='faixa', a=q_(44, 4.45), b=q_(44, -4.45), L=8.9, D=4, fn=faixa_ped, cola=1))
