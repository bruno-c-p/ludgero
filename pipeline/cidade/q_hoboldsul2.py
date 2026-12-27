# Rua Henrique Hobold, ponta sul (s 206 a 415), lado das casas (o lado do rio está em q_hoboldsul2b.py): ficha henrique_hobold_sul.json (Street View de junho de 2025) e aérea do Estado.
# s corre pela linha E; a pista do jogo segue E, e a real passa uns 5 m a leste: cada casa saiu da aérea com esse desconto. No lote, x = metros a partir da divisa esquerda de quem olha, z = 0 na beira da calçada.
import q_hobold as QH
E = [(-27.5, 220), (-19, 229), (90, 328.5), (160, 397), (164, 436.5), (163.5, 473), (164, 485), (166.5, 498.5), (167, 508), (166.5, 513), (165, 515.5), (147, 548.5), (139.5, 559.5)]
QH.OBRAS.clear(); QH.C = QH.G = E # as peças de lote da ponta norte servem aqui com a linha desta ponta
from q_hobold import *
from q_junhosul import poli, janarco, est
from q_tromb import pedras
from q_semaforo import chao
OBRAS = QH.OBRAS
TIRA = [[114.2, 368.6], [123.5, 377.1], [130.8, 382.7], [136.4, 389.8], [120.0, 395.4], [110.7, 385.2], [140.2, 397.2], [141.1, 408.2], [142.5, 416.5], [135.3, 417.8], [151.0, 425.1], [153.6, 433.9], [151.2, 442.6], [150.2, 457.1], [149.2, 508.6], [139.5, 497.4], [135.5, 506.2]]
TR, GR, CZ = 0x8d7357, 0xffffff, 0xa8a297 # terra batida, grama, cimento
class LP(Lote): # lote de contorno livre: pontos do mundo, da esquerda para a direita de quem olha
    def __init__(l, *q): q = [np.array(v, float) for v in q]; l.a, l.b = q[0], q[-1]; l.L = math.dist(l.a, l.b); d = (l.b - l.a) / l.L; l.d = d; l.n = np.array([-d[1], d[0]]); l.p = [((v - l.a) @ d, (v - l.a) @ l.n) for v in q]
D_ = lambda s1, s0: Lote(s0, s1, 5.45)           # lado das casas: esquerda = s maior
R_io = lambda s0, s1, o=5.45: Lote(s0, s1, o, 1) # lado do rio: esquerda = s menor
def torta(l, nome, x, z, L, g, D, fn, **k): # casa fora de esquadro com a rua: canto esquerdo da frente em (x, z), girada g graus
    a = np.array(l.w(x, z)); c, s = math.cos(math.radians(g)), math.sin(math.radians(g)); b = a + (l.d * c + l.n * s) * L; OBRAS.append(dict(nome=nome, a=[float(v) for v in a], b=[float(v) for v in b], L=L, D=D, fn=fn, **k))
# ---------- peças ----------
def solido(p, x0, x1, z0, z1, y0, y1): # parede torta vira uma fila de blocos curtos: um só, reto, fecharia a esquina inteira
    k = p.M[:3, :3]; t = abs(math.atan2(k[2, 0], k[0, 0])) % (math.pi / 2); t = min(t, math.pi / 2 - t); dx, dz = x1 - x0, z1 - z0; n = max(1, math.ceil(max(dx, dz) * math.sin(t) / .3)) if min(dx, dz) < .8 else 1
    for i in range(n): a, b = i / n, (i + 1) / n; casas.solido(p, *((x0 + dx * a, x0 + dx * b, z0, z1) if dx >= dz else (x0, x1, z0 + dz * a, z0 + dz * b)), y0, y1)
def mad(p, H, h, c, f, d=(), e=(), y=.3, x0=0, x1=None, D=None, b=.6, tel=0x7d675a, mt='telha', emp=None, bei=0xdedbd2, frente=1, bf=.6, diag=0, atras=1): # casa de tábua sobre sapatas; oitão para a rua ou para os lados
    x1 = p.L if x1 is None else x1; D = D or p.D; w = x1 - x0
    with p.em(mv(x0, 0, 0)): pes(p, w, D, y)
    p.M = p.M @ mv(0, y, 0); tabuas(p, x0, x1, -D, 0, H, c, f, d, e, lados([J(2, 1, 1.1, 1.05)]) if atras else []); duas_aguas(p, x0, x1, -D, 0, H, h, b, tel, mt, emp or c, frente, bei, bf)
    if frente: frontao(p, x0, x1, H, h, emp or c, diag=diag); beiral(p, x0, x1, H, h, bf + .02, b, bei); p.mat(TB, esc(emp or c, .8)); p.cx(x0, x1, H - .04, H + .04, 0, .035, 0, 't')
    solido(p, x0, x1, -D, 0, -1, H + y)
def mpedra(p, x0, x1, h, sem=2, c=(0xa88474, 0xb5917f, 0x977564, 0xbb9c8c, 0x8f7060, 0xa98a7c), e=.32, capa=0x9b8878, ate=None): # muro de pedra bruta de junta funda, liso por trás
    pedras(p, x0, x1, -.35, h, 0, sem, .52, c); p.mat('concreto', 0x8d7a6d); p.quad((x1, -.4, -e), (x0, -.4, -e), (x0, h, -e), (x1, h, -e)); [p.quad((x, -.4, u), (x, -.4, v), (x, h, v), (x, h, u)) for x, u, v in ((x0, -e, 0), (x1, 0, -e))]; p.mat('concreto', capa); p.cx(x0, x1, h, h + .05, -e - .02, .05, 0, 'b'); solido(p, x0, x1, -e, .05, -1, ate or h)
def blocos_(p, x0, x1, h, c, z=0): # bloco de cimento à vista (de q_trombo.py)
    with p.em(mv(0, 0, z)):
        mureta(p, x0, x1, h, c, 'concreto', capa=esc(c, .92), passo=2.6); n = max(1, round((x1 - x0) / 2.4)); w = (x1 - x0) / n; m = round(h / .2)
        def f():
            p.mat('concreto', esc(c, .72)); [p.quad((0, y - .008, .005), (2.4, y - .008, .005), (2.4, y + .008, .005), (0, y + .008, .005)) for y in np.arange(1, m) * h / m]
            for j in range(m): [p.quad((x - .007, j * h / m, .005), (x + .007, j * h / m, .005), (x + .007, (j + 1) * h / m, .005), (x - .007, (j + 1) * h / m, .005)) for x in np.arange(6) * .4 + .1 + .2 * (j % 2)]
        for i in range(n): p.peca(('blj', h, c), x0 + i * w, 0, 0, f, est(w / 2.4))
        solido(p, x0, x1, -.17, .02, -1, h)
def estacas(p, x0, x1, y0, h, c, passo=.16, z=-.07, w=.085, torto=1): # cerquinha de estacas de ponta
    n = max(1, round((x1 - x0) / 2)); e = (x1 - x0) / n; g = np.random.default_rng(int(x0 * 9 + 7)); k = g.uniform(-.07, .05, 40) * torto
    def f():
        p.mat('madeira', esc(c, .8)); [p.cx(0, e, y - .03, y + .03, -.05, -.015, 0, 'ed') for y in (y0 + (h - y0) * .25, y0 + (h - y0) * .75)]; m = max(2, round(e / passo))
        for i in range(m): x = (i + .5) * e / m; H = h + k[i]; p.mat('madeira', esc(c, (1, .9, 1.1)[i % 3])); p.cx(x - w / 2, x + w / 2, y0, H, -.015, .01, 0, 'cb'); [p._p([(x - w / 2, H, q), (x + w / 2, H, q), (x, H + .07, q)], [(0, 0, s)] * 3, [(0, 0), (.1, 0), (.05, .1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for q, s in ((.01, 1), (-.015, -1))]
    for i in range(n): p.peca(('est', round(e, 2), y0, h, c, passo), x0 + i * e, 0, z, f)
    solido(p, x0, x1, z - .06, z + .03, -1, h)
def vela(p, x, y0, y1, z, c, w=.13): p.mat('reboco', c); p.cx(x - w, x + w, y0, y1, z - w, z + w, 0, 'b'); solido(p, x - w, x + w, z - w, z + w, y0, y1) # pilar
def fibra(p, x0, x1, z0, z1, y0, y1, c=0xaeaba2, b=0x8f897d): # pano de fibrocimento que cai para a frente, com testeira e forro escuro
    telha(p, (x0, y0, z1), (x1, y0, z1), (x1, y1, z0), (x0, y1, z0), c, 'fibro'); p.mat('madeira', b); p.quad((x1, y0 - .07, z1), (x0, y0 - .07, z1), (x0, y1 - .07, z0), (x1, y1 - .07, z0)); p.cx(x0, x1, y0 - .16, y0 - .06, z1 - .12, z1 - .06)
def moita(p, x0, x1, z0, z1, n, sem=1, tipos=('tufo', 'touceira', 'tufo', 'samambaia'), s=(.5, 1.)): g = np.random.default_rng(sem); [planta(p, tipos[i % len(tipos)], float(g.uniform(x0, x1)), float(g.uniform(z0, z1)), round(float(g.uniform(*s)), 2)) for i in range(n)]
def espada(p, x, z, sem=1): # espada-de-são-jorge: lâminas em pé com beira amarela
    def f():
        g = np.random.default_rng(sem)
        for i in range(13): a = i * 2.4; r = .05 + .022 * i; h = float(g.uniform(.45, .8)); d = np.array([math.cos(a), 0, math.sin(a)]); s = np.array([-d[2], 0, d[0]]); b = d * r; t = b + d * .1 + [0, h, 0]; p.mat('grama', (0x55703f, 0x46603a, 0x7d8a4a)[i % 3]); Q = [b - s * .035, b + s * .035, b + s * .04 + [0, h * .6, 0] + d * .05, b - s * .04 + [0, h * .6, 0] + d * .05]; [(p.quad(*(Q if k else Q[::-1])), p._p([Q[3], Q[2], t], [d] * 3, [(0, 0), (.1, 0), (.05, .3)], [(0, 1, 2) if k else (0, 2, 1)])) for k in (0, 1)]
    p.peca(('esp', sem), x, 0, z, f)
def leira(p, x0, x1, z, g): # canteiro de horta
    tapete(p, x0, x1, z - .5, z + .5, 'concreto', 0x6d553d, .1, 3); [planta(p, ('buxinho', 'samambaia', 'tufo')[int(g.integers(0, 3))], float(x), z + float(g.uniform(-.15, .15)), round(float(g.uniform(.4, .7)), 2)) for x in np.arange(x0 + .3, x1 - .2, .75)]
def roupa(p, x0, x1, y, z, cs, sem=1): # varal com roupa
    g = np.random.default_rng(sem); p.mat('zinco', 0xb9bbbd); p.tubo([(x0, y, z), (x1, y, z)], .006, 3); x = x0 + .2
    for c in cs:
        w, h = float(g.uniform(.4, .75)), float(g.uniform(.5, .95)); 
        if x + w > x1: break
        p.mat('liso', c); p.cx(x, x + w, y - h, y, z - .012, z + .012); x += w + float(g.uniform(.08, .3))
def muro(p, l, a, b, h, c, mt='reboco', **k):
    for t in l.beira(p, a, b): mureta(p, 0, t, h, c, mt, **k); solido(p, 0, t, -.2, .03, -1, h)
def lateral(p, x, z1, z0, fn): # peça da divisa, da frente (z1) para o fundo (z0), vista de fora
    with p.em(mv(x, 0, z1, math.pi / 2)): fn(z1 - z0)
def simples(c, tel, mt='telha', H=2.7, h=1.3, frente=1, beira=0xd4cfc4): # segunda fila, só pela aérea: volume discreto
    def f(p):
        L, D = p.L, p.D; w = lados([J(L * .22, 1, 1.2, 1.1), J(L * .65, 1, 1.2, 1.1)]); corpo(p, 0, L, -D, 0, H, c, w, lados([J(D * .4, 1, 1.2, 1.1)]), lados([J(D * .4, 1, 1.2, 1.1)]), [], suj=.5); duas_aguas(p, 0, L, -D, 0, H, h, .5, tel, mt, c, frente, beira); solido(p, 0, L, -D, 0, -1, H)
    return f
# ---------- d18: casa branca com mosaico de pedra ----------
def mosaico(p): # porta-janela de cortina à esquerda, painel de pedra marrom, janela em arco de veneziana escura
    L, D = p.L, p.D; c = 0xe2dfd7; H = 2.85; f = [J(1.1, .05, 1.8, 2.15, cq=0xe0dfda, ps=0)]
    corpo(p, 0, L, -D, 0, H, c, f, lados([J(2, 1, 1.2, 1.1), J(6, 1, 1.2, 1.1)]), lados([J(3, 1, 1.2, 1.1), J(7, 1, .7, .6, n=1)]), lados([J(3, 1, 1.2, 1.1)]), suj=.5)
    pedras(p, 3.5, 5.6, .0, H - .1, .0, 6, .42, (0x7a5a45, 0x8d6b52, 0x6a4c3a, 0x9a7a60, 0x806150)); janarco(p, 6.5, .85, 1.5, 1.45, .55, 0x4a3226, 0x4a3226); p.mat('concreto', 0xb5aea2); p.cx(.6, 6.0, -.8, .04, 0, 1.3, 0, 'bt')
    quatro_aguas(p, 0, L, -D, 0, H + .12, 1.7, .7, 0x6f594d, forro=0xdedad0); antena(p, L - .8, H + 1.0, .1, .45); solido(p, 0, L, -D, 0, -1, H)
def garagem18(p): # coberta estreita ao lado (telhado claro na aérea)
    L, D = p.L, p.D; fibra(p, -.1, L, -D, -.2, 2.35, 2.75, 0xb1a489); [vela(p, x, -.5, 2.3, z, 0xd8d5cc, .09) for x in (.1, L - .15) for z in (-.4, -D * .5, -D + .2)]
def falsamadeira(p, l): # muro inteiro de porcelanato que imita madeira, gradil branco por cima e o portão igual
    L = l.L; m = 0x5e4335; k = 4.2
    for t in l.beira(p, k, L):
        mureta(p, 0, t, 1.15, m, 'madeira', e=.18, capa=0x54382a); p.mat('liso', 0x3f281c); [p.quad((0, y - .006, .006), (t, y - .006, .006), (t, y + .006, .006), (0, y + .006, .006)) for y in (.2, .4, .6, .8, 1.0)]
        for i, y in enumerate((0, .2, .4, .6, .8, 1.0)): [p.quad((x - .005, y, .006), (x + .005, y, .006), (x + .005, min(1.15, y + .2), .006), (x - .005, min(1.15, y + .2), .006)) for x in np.arange(.4 + .4 * (i % 2), t, 1.2)]
        grade(p, 0, t, 1.85, BC, -.09, 1.2, .14); solido(p, 0, t, -.2, .02, -1, 1.85)
    for t in l.beira(p, .1, k - .15):
        p.mat('liso', 0x3b2a20); [p.cx(*q, -.12, -.05) for q in ((0, .07, .05, 1.85), (t - .07, t, .05, 1.85), (.07, t - .07, .05, .12), (.07, t - .07, 1.78, 1.85))]
        for i in range(9): p.mat('madeira', esc(m, (1, .92, 1.08)[i % 3])); p.cx(.07, t - .07, .13 + i * .183, .3 + i * .183, -.1, -.07, 0, 'ed')
        solido(p, 0, t, -.13, -.04, -1, 1.85)
    l.chao(p, 0, L, -.12, 5, 'concreto', 0xb0a99c, .04); l.chao(p, 0, k, -5, 14, 'concreto', 0xa39c8f, .04); [planta(p, *q) for q in (('buxinho', L - 1.0, -1.2, 1.1), ('azaleia', L - 2.6, -1.1, .8), ('vasocapim', k + 2.2, -1.0, 1.0))]
# ---------- d19: casa de madeira velha ----------
def velha(p): # tábua branca descascada, janela de folhas de madeira crua, porta escura aberta
    L, D = p.L, p.D; c = 0xcfcabd; cr = 0x8f6a45; y = .4; mad(p, 2.6, 1.5, c, [dict(t='o', x=5.3, y=.02, w=.9, h=2.05, d=.6, fc=0x2a2522, vs=[])], [J(3, 1, 1, 1.05, cq=0x8f7a60)], [J(2, 1, 1, 1.05, cq=0x8f7a60), J(6, 1, 1, 1.05, cq=0x8f7a60)], y, tel=0x73604f, bei=0xb9b3a4, b=.55)
    fechada(p, 1.5, .9, 1.4, 1.15, cr); folha_v(p, 6.22, .02, .45, 2.05, 0x4a3a2e, .02); aro(p, 5.3, .02, .9, 2.05, 0x6f5a45, .06); degraus(p, 5.1, 6.4, y, 2); g = np.random.default_rng(3); p.mat(TB, 0x9d9584) # tinta que caiu das tábuas
    for i in range(34): x, u = float(g.uniform(.1, L - .5)), float(g.uniform(0, 1) ** 2 * 2.2); w, h = float(g.uniform(.05, .16)), float(g.uniform(.1, .5)); (1.35 < x + w and x < 3.05 and u + h > .75) or (x + w > 5.2 and x < 6.75) or p.quad((x, u, .009), (x + w, u, .009), (x + w * .8, u + h, .009), (x + .02, u + h * .9, .009))
def frentevelha(p, l): # mureta branca de pilares com estacas marrons, corredor de cimento e o muro de blocos da divisa
    L = l.L; c = 0xd6d3c9; mr = 0x6b4a35; k = 3.2
    for t in l.beira(p, k + .1, L):
        mureta(p, 0, t, .7, c, 'caiado', e=.16, capa=0xb5b0a4); n = 4; solido(p, 0, t, -.2, .02, -1, 1.25)
        for i in range(n + 1): x = min(t - .13, max(.13, i * t / n)); p.mat('caiado', c); p.cx(x - .13, x + .13, -.4, 1.35, -.22, .03, 0, 'b')
        for i in range(n): estacas(p, i * t / n + .15, (i + 1) * t / n - .15, .78, 1.22, mr, .17)
    lateral(p, k, -.1, -20, lambda t: blocos_(p, 0, t, 1.7, 0x9a968c)); l.chao(p, 0, k - .1, 0, 22, 'concreto', 0x9d968a, .05); l.chao(p, k + .1, L, -.1, 14, 'grama', GR, .05); l.chao(p, 7.4, 9.2, -.1, 4.6, 'concreto', 0x9b9283, .08)
    antenao(p, L - 2.0, 0, -2.6, .9, .4, 1.1); moita(p, k + .5, L - .5, -3.5, -.5, 12, 4); [planta(p, *q) for q in (('azaleia', 5.4, -1.3, 1.0), ('ligustro', L - 1.0, -8.5, .8, 1), ('bana', 4.4, -12, .8), ('arb', L - .9, -5.5, .7))]
# ---------- d20: casa rosada de varanda até a calçada ----------
def rosada(p): # varanda de fibrocimento na beira da calçada com mesa; atrás o oitão de telha laranja velha; puxado comprido na direita
    L, D = p.L, p.D; c = 0xbe9a91; W = 7.6; z = -3.9; H = 2.7; f = [J(1.2, 1, 1.4, 1.1, cq=0xdedcd6), P_(3.6, .85, 2.1, pc=0xdedcd6), J(5.3, 1, 1.4, 1.1, cq=0xdedcd6)]
    corpo(p, 0, W, -D, z, H, c, f, lados([J(3, 1, 1.2, 1.1)]), lados([J(2, 1, 1.2, 1.1), J(6, 1, 1.2, 1.1)]), lados([J(3, 1, 1.2, 1.1)]), suj=.7); duas_aguas(p, 0, W, -D, z, H, 1.45, .5, 0x9c6a4c, parede_=c, beira=0xcfc8bb)
    corpo(p, W, L, -D + 1.5, z, 2.3, esc(c, .95), [P_(1.0, .8, 2.05, pc=0x7d6a58)], lados([J(3, 1, 1, .8)]), [], [], suj=.7); fibra(p, W, L + .3, -D + 1.2, z + .3, 2.42, 2.62, 0xa9a996)
    fibra(p, -.15, L + .25, z, .12, 2.3, 2.66, 0xa7a69b); p.mat('concreto', 0xaba394); p.cx(0, L, -.7, .1, z, .05, 0, 'bt'); [vela(p, x, .1, 2.2, -.12, 0xd9d3c8, .09) for x in (.12, 3.6, 7.2, L - .12)]; p.mat('reboco', c); p.cx(-.02, .1, .1, 2.35, z, -.25, 0, 'b')
    for a, b in ((.2, 3.5), (3.7, 7.1)): p.mat('reboco', esc(c, 1.05)); p.cx(a, b, .1, .75, -.18, -.06, 0, 'b'); solido(p, a, b, -.2, -.04, -1, .8)
    p.mat('madeira', 0x7a5a40); p.cx(1.3, 3.0, .8, .86, -2.4, -1.4); [p.cx(x - .04, x + .04, .1, .8, z_ - .04, z_ + .04, 0, 'bc') for x in (1.4, 2.9) for z_ in (-2.3, -1.5)]; p.mat('liso', 0xdedcd6)
    for x, z_ in ((1.6, -1.05), (2.6, -1.05), (1.0, -1.9), (2.2, -2.75)): p.cx(x - .2, x + .2, .5, .54, z_ - .2, z_ + .2); p.cx(x - .2, x + .2, .54, .95, z_ + .17, z_ + .2); [p.cx(x + a - .02, x + a + .02, .1, .5, z_ + b - .02, z_ + b + .02, 0, 'bc') for a in (-.17, .17) for b in (-.17, .17)]
    solido(p, 1.3, 3.0, -2.4, -1.4, -1, .86); solido(p, 0, L, -D, z, -1, H); solido(p, 0, L, z, .05, -1, .1)
def medidores(p, l): # caixa de medidores de cimento na direita e o piso
    L = l.L; p.mat('concreto', 0xb3aea2); p.cx(L - 1.35, L - .15, -.4, 1.2, -.45, -.02, 0, 'b'); p.cx(L - 1.42, L - .08, 1.2, 1.27, -.5, .04)
    for i in (0, 1): p.mat('alu', 0x8f9694); p.cx(L - 1.25 + i * .53, L - .78 + i * .53, .45, 1.05, -.02, .0, 0, 't'); p.mat('tijovidro', 0x2b3436); p.cx(L - 1.15 + i * .53, L - .88 + i * .53, .72, .95, 0, .012, 0, 't')
    solido(p, L - 1.4, L - .1, -.5, .02, -1, 1.25); l.chao(p, 0, L, 0, 17, 'concreto', 0x9d968a, .03); moita(p, .1, .8, -9, -.6, 5, 5)
# ---------- d21: casa de tábua cinza-clara comprida ----------
def cinzaclara(p):
    L, D = p.L, p.D; c = 0xc3c4bf; js = [J(1.4, 1, 1.1, 1.1), J(5.2, 1, 1.1, 1.1)]; mad(p, 2.6, 1.55, c, js + [P_(3.5, .85, 2.1, pc=0x8a7058)], [J(3, 1, 1.1, 1.05), J(8, 1, 1.1, 1.05), J(12, 1, 1.1, 1.05)], [J(3, 1, 1.1, 1.05), J(9, 1, 1.1, 1.05)], .35, tel=0x8d604a, bei=0xe0ddd4); janelas(p, js, 0xdcdad4); degraus(p, 3.3, 4.6, .35, 2)
def frente21(p, l): # mureta de cimento com lanças brancas e a árvore de copa redonda
    L = l.L
    for t in l.beira(p, .1, 5.6): cerca(p, 0, t, 1.2, BC, .45, 0xa9a498)
    for t in l.beira(p, 5.7, 6.9): portao(p, 0, t, 1.2, BC)
    for t in l.beira(p, 7.0, L - .1): cerca(p, 0, t, 1.2, BC, .45, 0xa9a498)
    l.chao(p, 0, L, -.12, 17, 'grama', GR, .05); l.chao(p, 5.7, 6.9, -.1, 5.4, 'concreto', 0xa59e92, .08); [planta(p, *q) for q in (('ligustro', L - 5.0, -3.6, 1.35, 1), ('ligustro', L - 2.4, -9.5, 1.0, 1), ('buxinho', 3.4, -1.4, 1.1), ('azaleia', 8.6, -1.3, .9), ('hortensia', 2.0, -1.5, .8), ('mata2', L - 3.0, -15, .55, 1))]; moita(p, L - 8, L - .6, -7, -.6, 14, 6)
# ---------- d22: templo em caixa reta ----------
def templo(p): # caixa cinza, platibanda de chapa preta de friso vermelho, porta de vidro com grade branca, quatro janelas em pé, nome e quatro quadrinhos
    L, D = p.L, p.D; c = 0x9a9c9f; H = 3.5; T = 4.5; m = L / 2; js = [J(x, .75, .5, 1.75, n=1, cq=0xe2e2de) for x in (.7, 1.75, L - 2.25, L - 1.2)]; f = js + [V_(m - .95, .02, 1.9, 2.4, n=2, pf=1, cq=0xe2e2de, ramo=3)]
    corpo(p, 0, L, -D, 0, H, c, f, lados([J(x, 1, 1.0, 1.2) for x in (2, 5.5, 9)]), lados([J(x, 1, 1.0, 1.2) for x in (2, 5.5, 9)]), [P_(1.5, .9)], suj=.4); p.mat('liso', BC); [p.cx(x - .01, x + .01, .05, 2.4, .02, .045, 0, 't') for x in np.arange(m - .9, m + .95, .15)]; [p.cx(m - .95, m + .95, y - .02, y + .02, .02, .05, 0, 't') for y in (.12, 1.2, 2.36)]
    p.mat('enrolar', 0x24262a, 1, L, 1); z1 = .16
    p.quad((-.12, H - .1, z1), (L + .12, H - .1, z1), (L + .12, T, z1), (-.12, T, z1)); p.mat('alu', 0x24262a); p.quad((L + .12, H - .1, z1), (L + .12, H - .1, -D), (L + .12, T, -D), (L + .12, T, z1)); p.quad((-.12, H - .1, -D), (-.12, H - .1, z1), (-.12, T, z1), (-.12, T, -D)); p.quad((L, H - .1, z1 - .2), (0, H - .1, z1 - .2), (0, T, z1 - .2), (L, T, z1 - .2)); p.quad((-.12, H - .1, -D), (L + .12, H - .1, -D), (L + .12, H - .1, z1), (-.12, H - .1, z1)); p.quad((0, H, -D), (0, H, 0), (0, T, 0), (0, T, -D)); p.quad((L, H, 0), (L, H, -D), (L, T, -D), (L, T, 0))
    p.mat('liso', 0xa82a2a); p.cx(-.14, L + .14, T - .02, T + .08, z1 - .22, z1 + .03); [p.cx(x - .02, x + .02, T - .02, T + .08, -D, z1 - .2) for x in (-.06, L + .06)]; p.cx(-.13, L + .13, H - .16, H - .1, .0, z1 + .02)
    telha(p, (0, H + .15, -D - .15), (0, H + .15, 0), (m, H + .7, 0), (m, H + .7, -D - .15), 0xc3bba2, 'fibro'); telha(p, (L, H + .15, 0), (L, H + .15, -D - .15), (m, H + .7, -D - .15), (m, H + .7, 0), 0xc3bba2, 'fibro')
    p.mat('liso', 0xd3d5d6); p.cx(m - 3.1, m + 3.1, 2.62, 3.3, 0, .06, 0, 't'); texto(p, 'QUADRANGULAR', m + .75, 2.83, .29, .062, 0x1c1d1f, larg=3.9, grosso=.01)
    B_ = 0xf0efeb; x0 = m - 2.9; q = .34
    for i, k in enumerate((0x8c2a2c, 0x2f5a8c, 0xb08a2c, 0x6a3a7c)): p.mat('liso', k); p.cx(x0 + i * .38, x0 + i * .38 + q, 2.79, 2.79 + q, .06, .07, 0, 't')
    def d(i, pts): poli(p, [(x0 + i * .38 + a * q, 2.79 + b * q) for a, b in pts], .074, 'liso', B_)
    d(0, [(.44, .12), (.56, .12), (.56, .55), (.78, .55), (.78, .67), (.56, .67), (.56, .88), (.44, .88), (.44, .67), (.22, .67), (.22, .55), (.44, .55)]); d(1, [(.12, .4), (.4, .42), (.66, .3), (.62, .5), (.88, .62), (.66, .66), (.5, .6), (.36, .86), (.34, .56)]); d(2, [(.3, .12), (.7, .12), (.54, .26), (.54, .46), (.76, .62), (.76, .86), (.24, .86), (.24, .62), (.46, .46), (.46, .26)]); d(3, [(.18, .22), (.82, .22), (.88, .72), (.66, .48), (.5, .82), (.34, .48), (.12, .72)])
    [refletor(p, x, T + .02, z1, .7, .25) for x in (m - 2.6, m + 2.6)]; p.mat('concreto', 0xa9a59b); p.cx(m - 1.4, m + 1.4, -.9, .02, 0, 1.0, 0, 'bt'); solido(p, 0, L, -D, 0, -1, T)
def brita(p, l): l.chao(p, 0, l.L, 0, 20, 'concreto', 0xa39d90, .04); moita(p, .1, .7, -14, -2, 6, 8); [planta(p, *q) for q in (('vasobuxo', 2.6, -6.2, 1.2), ('vasobuxo', l.L - 2.6, -6.2, 1.2))]
# ---------- d23: galpão baixo gradeado ----------
def galpaobaixo(p): # branco, platibanda escura, vão fundo atrás de grade
    L, D = p.L, p.D; c = 0xdedbd3; H = 3.1; f = [dict(t='o', x=1.0, y=.02, w=4.6, h=2.45, d=2.2, fc=0x8b8a86, piso=0x8f8a80, vs=[P_(1.6, .9, 2.1, pc=0x6a6d70)]), J(6.7, 1.1, 1.6, 1.0, cq=0x5a5d60)]
    corpo(p, 0, L, -D, 0, H, c, f, lados([J(3, 1.2, 1.4, .9)]), lados([J(3, 1.2, 1.4, .9)]), [], suj=.6); fx(p, 0x3b3d42, -.05, L + .05, H - .05, H + .85, -.12, .06, mt='alu'); [fx(p, 0x3b3d42, *q, H - .05, H + .85, -D, -.12, mt='alu') for q in ((-.05, .05), (L - .05, L + .05))]
    telha(p, (0, H + .55, 0), (L, H + .55, 0), (L, H + .12, -D - .2), (0, H + .12, -D - .2), 0xd5d3c6, 'fibro'); n = 4; w = 4.6 / n
    def g(): p.mat('liso', 0x54585c); [p.cx(*q, -.02, .02) for q in ((0, .04, .06, 2.45), (w - .04, w, .06, 2.45), (.04, w - .04, .06, .1), (.04, w - .04, 1.2, 1.24), (.04, w - .04, 2.4, 2.45))]; [p.cx(x - .008, x + .008, .1, 2.4, -.008, .008, 0, 'cb') for x in np.arange(.15, w - .05, .125)]
    [p.peca(('gg',), 1.0 + i * w, 0, .03, g) for i in range(n)]; solido(p, 0, L, -D, .05, -1, H + .8)
def muro23(p, l): muro(p, l, .1, 6.2, 1.0, 0xd9d6cd, 'caiado'); muro(p, l, 9.2, l.L - .1, 1.0, 0xd9d6cd, 'caiado'); l.chao(p, 0, l.L, -.1, 14, 'concreto', CZ, .04); moita(p, .4, 5.8, -2.4, -.4, 7, 9)
# ---------- d24: casinha azul atrás da palmeira ----------
def azulzinha(p): # tábua azul-clara com pé de tijolo, telhado de fibrocimento
    L, D = p.L, p.D; c = 0xa7c3d4; js = [J(1.0, 1.05, 1.1, 1.05), J(5.4, 1.05, 1.1, 1.05)]; mad(p, 2.5, 1.1, c, js + [P_(3.4, .85, 2.1, pc=0xd9d6cc)], [J(2.5, 1, 1.1, 1.05)], [J(2.5, 1, 1.1, 1.05)], .2, tel=0xa3a198, mt='fibro', bei=0xc9c6bc, b=.5); janelas(p, js[:1], 0xd9d6cc); fechada(p, 5.4, 1.05, 1.1, 1.05, 0xd9d6cc, .02)
    p.mat('tijolo', 0x94705e); [p.cx(a, b, -.2, .82, 0, .06, 0, 't') for a, b in ((-.06, 3.34), (4.31, L + .06))]; p.cx(-.06, 0, -.2, .82, -D, 0, 0, 'd'); p.cx(L, L + .06, -.2, .82, -D, 0, 0, 'e'); degraus(p, 3.3, 4.4, .2, 1)
def garagem24(p): # coberta baixa de pilares de madeira
    L, D = p.L, p.D; fibra(p, -.2, L + .2, -D, .2, 2.15, 2.5, 0x9f9282, 0x7d6f60); [poste_v(p, x, z, 2.1, 0x8a6a4c, .06) for x in (.05, L - .05) for z in (0, -D + .15)]; [solido(p, x - .07, x + .07, z - .07, z + .07, -1, 2.1) for x in (.05, L - .05) for z in (0, -D + .15)]; p.mat('madeira', 0x86705c); [p.cx(.1 + i * .3, .37 + i * .3, .0, 2.2, -D + .05, -D + .08, 0, 'b') for i in range(int((L - .2) / .3))]; solido(p, 0, L, -D, -D + .1, -1, 2.2)
def patio24(p, l): # brita, palmeira-imperial, árvore de folha miúda e a lixeira feita de máquina de lavar
    L = l.L; l.chao(p, 0, L, 0, 15, 'concreto', 0xa59e90, .04); planta(p, 'palm', 2.0, -2.2, 1.35, 1); planta(p, 'ligustro', 6.0, -2.6, .95, 1); moita(p, .3, 7.5, -5.5, -.8, 9, 11); planta(p, 'buxinho', 8.6, -5.8, 1.0); x = 8.2
    p.mat('liso', 0xd6d8d6); p.cx(x, x + .62, .06, .95, -.8, -.2, 0, 'c'); p.mat('borracha', 0x2a2d2e); p.quad((x + .03, .93, -.23), (x + .59, .93, -.23), (x + .59, .93, -.77), (x + .03, .93, -.77)); p.mat('liso', 0xb5b9ba); p.cx(x, x + .62, .8, .95, -.2, -.17, 0, 't'); p.mat('alu', 0x7f8587); p.disco(x + .31, .45, -.195, .17, 12); solido(p, x, x + .62, -.8, -.17, -1, .95)
# ---------- d25: parede cega de galpão ----------
def cega(p): # blocos chapiscados sem janela, porta suja, fibrocimento
    L, D = p.L, p.D; c = 0xa59f92; corpo(p, 0, L, -D, 0, 3.1, c, [P_(.5, .9, 2.1, pc=0x7a7266)], [], [], [], mat='casca', suj=1.7); telha(p, (-.15, 3.05, .3), (L + .15, 3.05, .3), (L + .15, 3.6, -D - .2), (-.15, 3.6, -D - .2), 0x9b988e, 'fibro'); p.mat('casca', c); [p._p([(x, 3.1, 0), (x, 3.1, -D), (x, 3.55, -D)], [(s, 0, 0)] * 3, [(0, 3.1), (D, 3.1), (D, 3.55)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]; p.quad((L, 3.1, -D), (0, 3.1, -D), (0, 3.55, -D), (L, 3.55, -D))
    p.mat('concreto', 0x8d8578); p.cx(1.45, L, -.4, .55, 0, .012, 0, 'tb'); p.mat('madeira', 0x75695a); [p.cx(x - .04, x + .04, 2.92, 3.02, .0, .28) for x in np.arange(.2, L, .9)]; solido(p, 0, L, -D, 0, -1, 3.4)
# ---------- d26: casa verde-limão da esquina ----------
def limaoesq(p): # lado comprido virado para o quintal da esquina
    L, D = p.L, p.D; c = 0xa0b868; v = 0x4f7a3c; js = [J(1.0, 1, 1.1, 1.1, cq=0xd4d6c8), J(5.2, 1, 1.1, 1.1, cq=0xd4d6c8)]; mad(p, 2.55, 1.45, c, js + [P_(3.2, .85, 2.1, pc=v)], [J(2, 1, 1.1, 1.05, cq=v)], [J(2, 1, 1.1, 1.05, cq=v)], .3, tel=0x7a5c4a, bei=0x6b5a48, frente=0, b=.5); janelas(p, js, v); degraus(p, 3.0, 4.3, .3, 1)
    for q in 'de':
        with p.lado(q): frontao(p, 0, D, 2.55, 1.45, esc(c, .92), .012)
def horta26(p, l): # muro branco de blocos que faz a volta na esquina, leiras de horta, arbustos e a parabólica velha
    muro(p, l, 0, l.L, .8, 0xdad8d0, 'caiado', e=.16, capa=0xb9b5aa, passo=1.5)
def quintal26(p): # contorno do quintal em coordenadas do mundo: x para leste a partir de 144, z para sul a partir de 470
    q = lambda *P: [(a - 144, b - 470) for a, b in P]; chao(p, q((158, 454), (158, 464.5), (156.4, 466.6), (154.9, 465.8), (147, 457.9), (151, 452)), 'grama', GR, .05, 3); chao(p, q((157.8, 460), (157.8, 464.2), (156.4, 466.2), (154.9, 465.4), (153, 463.4)), 'concreto', 0x7a6147, .09, 3); g = np.random.default_rng(12)
    for i, (a, b, z) in enumerate(((155.2, 157.3, 459.4), (154.2, 157.4, 461.2), (154.0, 157.4, 463.0), (155.0, 157.0, 464.8))): leira(p, a - 144, b - 144, z - 470, g)
    [planta(p, t, x - 144, z - 470, s, k) for t, x, z, s, k in (('arb', 157.2, 456.2, .7, 0), ('ligustro', 157.0, 457.6, .7, 1), ('azaleia', 152.2, 462.2, 1.0, 0), ('touceira', 150.2, 460.4, 1.0, 0), ('bana', 148.4, 458.2, .7, 0), ('buxinho', 156.2, 465.7, 1.1, 0), ('hortensia', 151.6, 461.6, .8, 0))]; antenao(p, 153.4 - 144, 0, 462.3 - 470, .9, -.5, .9)
# ---------- d27: terreno de muro chapiscado com placa ----------
def ripado27(p, l): # muro de cimento chapiscado que vira a esquina, ripa deitada em cima
    for t in l.beira(p, 0, l.L):
        mureta(p, 0, t, 1.2, 0x9f9a8f, 'casca', e=.16, capa=0x8e897e); solido(p, 0, t, -.2, .02, -1, 1.6); n = max(1, round(t / 2.6))
        for i in range(n + 1): x = min(t - .05, max(.05, i * t / n)); p.mat('madeira', 0x7f6c58); p.cx(x - .04, x + .04, 1.2, 1.62, -.12, -.05, 0, 'b')
        p.mat('madeira', 0x937d66); p.cx(0, t, 1.48, 1.6, -.05, -.02)
def vende(p): # placa branca de letra vermelha em dois paus
    p.mat('madeira', 0x8a745c); [p.cx(x - .04, x + .04, -.4, 2.5, -.09, -.02, 0, 'b') for x in (.25, 1.55)]; p.mat('liso', 0xe8e6e0); p.cx(0, 1.8, 1.65, 2.55, -.02, .02); texto(p, 'VENDE', .9, 1.93, .36, .02, 0xb02a26, grosso=.012); solido(p, 0, 1.8, -.1, .02, -1, 2.5)
def quintal27(p, l): l.chao(p, 0, l.L, -.2, 22, 'grama', GR, .05); [planta(p, *q) for q in (('jeriva', 3.2, -4.6, .85, 1), ('ligustro', 7.4, -6.4, 1.2, 1), ('mata2', 5.0, -11.5, .6, 1), ('ligustro', 1.6, -10, 1.0, 1), ('bana', 8.6, -11, .9), ('arb', 9.4, -3.2, .9), ('arb', .9, -2.4, .7))]; moita(p, .5, l.L - .5, -13, -.7, 26, 13, s=(.6, 1.2))
def fundo27(p): # casa branca do fundo, telha marrom
    L, D = p.L, p.D; c = 0xdedbd2; corpo(p, 0, L, -D, 0, 2.75, c, [J(1.2, 1, 1.4, 1.1), P_(4.0, .85), J(6.2, 1, 1.2, 1.1)], lados([J(3, 1, 1.2, 1.1)]), lados([J(3, 1, 1.2, 1.1)]), [], suj=.6); duas_aguas(p, 0, L, -D, 0, 2.75, 1.4, .55, 0x7f6450, parede_=c, frente=0, beira=0xcfc9bd); solido(p, 0, L, -D, 0, -1, 2.8)
# ---------- d28: casa nova creme ----------
def creme(p): # garagem branca na esquerda, coluna de pedra, varanda recuada com janelas brancas e painel marrom-alaranjado; telhado de várias águas
    L, D = p.L, p.D; c = 0xd9c899; pn = 0xa5623a; H = 2.9; g = 4.2; r = 2.2; b = 0xe6e4de
    corpo(p, g, L, -D, -r, H, c, [J(.7, .9, 1.5, 1.3, cq=b), P_(2.7, 1.0, 2.2, pc=b), J(4.9, .9, 1.9, 1.3, n=3, cq=b)], lados([J(2.5, 1, 1.3, 1.1), J(6, 1, 1.3, 1.1)]), [], lados([J(3, 1, 1.3, 1.1)]), suj=.4); corpo(p, 0, g, -D + 1.5, 0, H, c, [dict(t='r', x=.6, y=.02, w=3.0, h=2.4, pc=b)], [], lados([J(3, 1, 1.3, 1.1)]), [], suj=.4)
    p.mat('reboco', pn); p.cx(g + 2.35, g + 2.62, 0, H - .1, -r, -r + .05, 0, 'tb'); p.cx(g + 3.78, g + 4.7, 0, H - .1, -r, -r + .05, 0, 'tb'); p.mat('concreto', 0xbdb6a8); p.cx(g, L, -.8, .06, -r, .05, 0, 'bt')
    for x in (g + .3, L - .3): 
        with p.em(mv(x - .28, 0, -.02)): pedras(p, 0, .56, 0, 2.6, 0, 5, .3, (0x9c8a72, 0xb09e84, 0x86745e, 0xbfae94)); p.mat('pedra', 0x9c8a72); p.cx(0, .56, -.5, 2.6, -.5, 0, 0, 'fcb')
        solido(p, x - .28, x + .28, -.52, .05, -1, 2.7)
    p.mat('reboco', b); p.cx(g, L, 2.6, H, -.5, -.02, 0, 't'); p.quad((g, 2.62, -r), (L, 2.62, -r), (L, 2.62, -.5), (g, 2.62, -.5)); quatro_aguas(p, g - .4, L, -D, 0, H + .1, 1.9, .6, 0x7d5847, forro=b); quatro_aguas(p, 0, g, -D + 1.5, .35, H + .1, 1.2, .5, 0x7d5847, forro=b, calhas=0)
    split(p, L - 1.6, 2.0, -r + .06); solido(p, 0, g, -D + 1.5, 0, -1, H); solido(p, g, L, -D, -r, -1, H)
def vidroepedra(p, l): # mureta de filetes de pedra bege com quadros de vidro e portão branco de correr na direita
    L = l.L; pe = 0xb5a48a; k = L - 5.2; g = np.random.default_rng(4)
    for t in l.beira(p, .1, k):
        mureta(p, 0, t, .6, pe, 'pedra', e=.2, capa=0xcfc4ae); n = max(1, round(t / 2.1)); w = t / n; solido(p, 0, t, -.22, .04, -1, 1.45)
        def f():
            for i, y in enumerate(np.arange(.02, .56, .08)):
                x = .0
                while x < w - .05: b = min(w, x + float(g.uniform(.3, .8))); p.mat('pedra', esc(pe, float(g.uniform(.8, 1.15)))); p.cx(x, b, y, y + .068, 0, .012 + .012 * int(g.integers(0, 3)), 0, 'tb'); x = b
            p.mat('pedra', pe); p.cx(0, .22, .6, 1.42, -.2, .02, 0, 'b'); p.mat('alu', 0xd9dbda); p.cx(.22, w, 1.4, 1.44, -.12, -.06)
        for i in range(n): p.peca(('fil', round(w, 2)), i * w, 0, 0, f); vidro(p, i * w + .26, (i + 1) * w - .04, .68, 1.4, -.09, w, .75, 41.5)
        p.mat('pedra', pe); p.cx(t - .22, t, .6, 1.42, -.2, .02, 0, 'b')
    for t in l.beira(p, k + .1, L - .1):
        def f(): p.mat('liso', BC); [p.cx(*q, -.12, -.06) for q in ((0, .06, .06, 1.5), (t - .06, t, .06, 1.5))]; [p.cx(.06, t - .06, y, y + .1, -.105, -.075, 0, 'ed') for y in np.arange(.1, 1.45, .14)]
        f(); solido(p, 0, t, -.13, -.05, -1, 1.5)
    l.chao(p, 0, k - 2.2, -.2, 7, 'grama', GR, .05); l.chao(p, k - 2.2, L, -.1, 9, 'concreto', 0xb7b0a3, .05); l.chao(p, 0, L, -9, 11, 'grama', GR, .05); [planta(p, *q) for q in (('buxinho', 1.4, -1.4, 1.1), ('azaleia', 3.4, -1.2, .8), ('buxinho', 5.4, -1.4, 1.0), ('vasocapim', 7.2, -1.2, 1.0), ('jeriva', 2.0, -20.4, 1.0, 1), ('jeriva', 6.0, -21.6, 1.15, 1), ('jeriva', 10.5, -20.2, .95, 1), ('jeriva', 14, -21.4, 1.05, 1))]
# ---------- d29: parede creme de dois vãos ----------
def deposito(p): # uma água, dois vãos sem janela
    L, D = p.L, p.D; c = 0xddd3b5; vs = [dict(t='h', x=x, y=1.1, w=1.3, h=1.3) for x in (1.2, 4.9)]; vs = [v | dict(t='o', d=.9, fc=0x33302c, vs=[]) for v in vs]; corpo(p, 0, L, -D, 0, 3.6, c, vs, [], [], [P_(2)], suj=.7); telha(p, (-.3, 4.75, .4), (-.3, 3.55, -D - .4), (L + .3, 3.55, -D - .4), (L + .3, 4.75, .4), 0x9b8a7c, 'fibro') if 0 else telha(p, (L + .3, 3.55, -D - .4), (-.3, 3.55, -D - .4), (-.3, 4.75, .4), (L + .3, 4.75, .4), 0x8f8478, 'fibro')
    y = lambda z: 4.66 + z * 1.2 / (D + .8); p.mat('reboco', c, 7, L, 4.7); p.quad((0, 3.6, 0), (L, 3.6, 0), (L, 4.62, 0), (0, 4.62, 0)); [p._p([(x, 3.6, 0), (x, 3.6, -D), (x, y(0) - .04, 0)], [(s, 0, 0)] * 3, [(0, 3.6), (D, 3.6), (0, 4.6)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((L, 1), (0, -1))]; p.mat('madeira', 0x7d6f60); p.cx(-.3, L + .3, 4.6, 4.75, .32, .4); solido(p, 0, L, -D, 0, -1, 4.6)
def telaazul(p, l):
    L = l.L
    for t in l.beira(p, .1, L - .1): grade_(p, 0, t, .08, 1.35, 0x3c62ac, -.08, .1, 'q', 2.4); solido(p, 0, t, -.12, -.04, -1, 1.35)
    l.chao(p, 0, L, 0, 16, 'concreto', TR, .04); moita(p, .5, L - .5, -6, -.5, 14, 15)
# ---------- d30: renque de palmeiras-imperiais ----------
def renque(p, l): # tela de moirões azul-royal, terra batida e doze palmeiras em linha
    L = l.L; m = L - .2
    for t in l.beira(p, .1, m): escora(p, t, 1.45, -.0, 0x2d4aa8); solido(p, 0, t, -.13, -.02, -1, 1.5)
    l.chao(p, 0, L, 0, 17, 'concreto', TR, .035, 3.4, 4)
    for i in range(12): planta(p, 'palm', 1.2 + i * (L - 2.6) / 11, -2.1 - .25 * (i % 2), (1.42, 1.3, 1.5, 1.36, 1.25, 1.47, 1.4, 1.33, 1.5, 1.28, 1.44, 1.38)[i], 1)
    moita(p, .5, L - .5, -13, -.4, 30, 17)
# ---------- lugares ----------
M = lambda nome, a, b, D, fn, **k: P(nome, tuple(map(float, a)), tuple(map(float, b)), D, fn, **k)
l = D_(221.3, 206.2); l.casa('d18 mosaico', 4.9, 14.6, -4.2, 10, mosaico, alt=-.1); l.casa('d18 coberta', .4, 4.5, -5.2, 10, garagem18, alt=-.1); l.frente('d18 muro', 14, falsamadeira)
l = D_(240.8, 221.5); torta(l, 'd19 velha', 6.2, -5.6, 8.6, 9, 9, velha, alt=-.15); l.frente('d19 frente', 22, frentevelha)
l = D_(254, 241); l.casa('d20 rosada', 1.6, 12.4, -.15, 14.5, rosada, alt=-.1); l.frente('d20 medidores', 17, medidores)
l = D_(271.3, 254.2); M('d21 cinza', (149.8, 412.0), (149.4, 404.2), 15, cinzaclara, alt=-.15); l.frente('d21 frente', 17, frente21)
l = D_(281.2, 271.5); l.casa('d22 templo', .5, 9.3, -7, 11.5, templo, alt=-.05); l.frente('d22 brita', 20, brita)
l = D_(292.6, 281.4); l.casa('d23 galpao', .9, 10.4, -3, 10, galpaobaixo, alt=-.05); l.frente('d23 muro', 14, muro23)
l = D_(309.0, 292.8); l.casa('d24 azul', 3.2, 11.0, -7.4, 6.8, azulzinha, alt=-.12); l.casa('d24 garagem', 11.5, 16, -2.2, 5.6, garagem24, alt=-.1); l.frente('d24 patio', 15, patio24)
M('d25 cega', (158.35, 453.3), (158.45, 448.0), 4.6, cega, alt=-.1)
M('d26 limao', (151.4, 461.0), (156.3, 455.2), 6.3, limaoesq, alt=-.12); M('d26 quintal', (144, 470), (145, 470), 1, quintal26, cola=1)
LP((146.6, 457.6), (154.6, 465.6), (156.4, 466.8), (157.7, 466.3), (158.15, 464.6), (158.3, 453.5)).frente('d26 muro', 1, horta26)
l = LP((160.95, 500.9), (160.6, 498.6), (159.3, 491.2), (158.3, 489.3), (155.6, 487.1), (147.2, 479.4)); l.frente('d27 muro', 1, ripado27); l = D_(362.2, 351.4); l.frente('d27 quintal', 22, quintal27); l.casa('d27 vende', 6.0, 7.8, -.5, .3, vende, cola=1); torta(l, 'd27 casa', 1.6, -16.4, 8.8, 12, 8, fundo27, alt=-.1)
l = D_(379.0, 362.4); l.casa('d28 creme', 1.4, 14.2, -6.2, 11, creme, alt=-.08); l.frente('d28 vidro', 22, vidroepedra)
l = D_(389.2, 379.3); l.casa('d29 deposito', 1.0, 8.6, -7, 6.5, deposito, alt=-.1); l.frente('d29 tela', 16, telaazul)
D_(415.2, 389.4).frente('d30 renque', 17, renque)
# segunda fila, só pela aérea (sem referência de fachada)
for nome, a, b, D, k in (('f laranja', (127.0, 400.0), (125.6, 391.6), 8, (0xd6cfc0, 0xa8683f)), ('f palida', (116.6, 392.6), (111.9, 386.0), 7.5, (0xcfc8b6, 0x9d8f7a, 'fibro')), ('f marrom', (131.8, 419.4), (133.6, 412.4), 7, (0xc9bfb0, 0x6b5146)), ('f28', (139.0, 508.8), (138.6, 502.6), 6, (0xc7bfae, 0x8f7f6c, 'fibro'))): M(nome, a, b, D, simples(*k), alt=-.1)
