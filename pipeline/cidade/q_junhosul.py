# Rua 12 de Junho a sudeste da Nicolau Gesing. O Street View que existe não entra neste trecho: a base são as vistas aéreas de hoje (capturas 16, 61, 62 e 105),
# as esquinas vistas da Nicolau (175, 176), a obra vista da XV de Novembro (6, 211, 212) e a aérea do Estado. Fachada de casa que só se vê de cima é simples e está marcada "sem fachada".
# Lado 'e' = nordeste. s em metros a partir da Nicolau; o = distância do eixo da pista (8,8 m).
from casas import *
import pecas
A_, B_ = np.array([135., -105.]), np.array([262., 7.]); R = Rua(A_, B_); d_, n_ = R.d, R.n
G = Rua(A_ + d_ * 169, A_ + d_ * 169 + n_ * 75) # Germano Niehues, contada a partir da 12 de Junho
TIRA = [[181.3, -87.0], [191.9, -79.1], [202.1, -71.4], [196.9, -95.1], [217.0, -65.5], [218.7, -49.6], [229.3, -43.6], [245.7, -49.5], [250.8, -41.0], [248.8, -22.4], [255.6, -16.7], [262.0, -11.7], [268.6, -25.5], [249.6, -72.5],
    [138.9, -82.1], [127.6, -83.0], [149.2, -71.8], [161.2, -62.3], [155.8, -55.7], [170.0, -50.4], [161.8, -43.1], [142.4, -51.0], [179.6, -42.4], [175.2, -27.3], [176.3, -18.5], [190.3, -34.5], [222.3, -7.8], [228.6, 10.0], [134.6, -60.1]]
J = lambda x, y, w, h, **k: dict(dict(t='j', x=x, y=y, w=w, h=h, fino=2), **k)
Jl = lambda *a, **k: J(*a, leve=1, **k)
P_ = lambda x, w=.9, h=2.15, **k: dict(dict(t='p', x=x, y=.02, w=w, h=h, al=(1, 2)), **k)
_grade = grade_; _portao = portao_
def grade_(p, x0, x1, y0, y1, c, z=0, passo=.12, tipo='v', post=2., vara=.012): _grade(p, x0, x1, y0, y1, c, z, passo * 1.12, tipo, min(post, 1.15), vara) # painel curto e repetido pesa menos no arquivo
def portao_(p, x0, x1, h, c, folhas=2, z=0, passo=.11, cheio=0): _portao(p, x0, x1, h, c, folhas * (1 if (x1 - x0) / folhas < 1.8 else 2), z, passo * 1.15, cheio)
_corpo = corpo
def corpo(p, x0, x1, z0, z1, y1, cor, f=(), d=(), e=(), t=(), **k): # peitoril de pedra só na fachada da rua
    for l in (d, e, t):
        for v in l: v.setdefault('ps', 0); v.setdefault('leve', 1)
    _corpo(p, x0, x1, z0, z1, y1, cor, f, d, e, t, **k)
PR, BR, AC = 0x23262a, 0xe8e6e0, 0xe9e9e6
def portaleve(p, v, x, y, Z, w, h): # porta de duas almofadas com poucos triângulos: casa do fundo, fachada que só se vê do meio da rua
    c = v.get('pc', 0xa9bcc8); b = .05
    def f():
        p.mat('madeira', c); q4 = lambda a, b, c, e, z: p.quad((a, c, z), (b, c, z), (b, e, z), (a, e, z)); [q4(*q, .09) for q in ((0, b, 0, h), (w - b, w, 0, h), (b, w - b, h - b, h))]; q4(b, w - b, .01, h - b, .03); p.quad((b, .01, .09), (b, .01, .03), (b, h - b, .03), (b, h - b, .09)); p.quad((w - b, .01, .03), (w - b, .01, .09), (w - b, h - b, .09), (w - b, h - b, .03)); [p.cx(.16, w - .16, u, t, .03, .045, 0, 'tedb') for u, t in ((.18, .92), (1.1, h - .2))]
        p.mat('zinco', 0xb9bbbd); p.cx(w - .15, w - .1, .98, 1.02, .03, .09, 0, 'tedb'); p.quad((0, .012, .2), (w, .012, .2), (w, .012, 0), (0, .012, 0))
    p.peca(('pol', round(w, 3), round(h, 3), c), x, y, Z, f)
def janelaleve(p, v, x, y, Z, w, h): # janela de lado e de fundo: só o quadro e o encontro das folhas, chapados no fundo do vão
    cq = v.get('cq', ALU); n = v.get('n', 2); l = .04
    def f():
        p.mat('alu', cq)
        for a, b, c, e in ((0, w, 0, l), (0, w, h - l, h), (0, l, l, h - l), (w - l, w, l, h - l), *((w * i / n - .025, w * i / n + .025, l, h - l) for i in range(1, n))): p.quad((a, c, .06), (b, c, .06), (b, e, .06), (a, e, .06))
    p.peca(('jal', round(w, 3), round(h, 3), n, cq), x, y, Z, f); vidro(p, x, x + w, y, y + h, Z + .03, w, h, sem(p))
_janela = pecas.janela; pecas.janela = lambda p, v, *a: (janelaleve if v.get('leve') else _janela)(p, v, *a)
_porta = pecas.porta; pecas.porta = lambda p, v, *a: (_porta if v.get('rica') else portaleve)(p, v, *a) # só vale enquanto esta quadra é montada
def forro(p, x0, x1, z0, z1, y, c=0xe6e2d8): p.mat('madeira', c); p.quad((x0, y, z0), (x1, y, z0), (x1, y, z1), (x0, y, z1))
def piso(p, x0, x1, z0, z1, y, c=0xa9a196): p.mat('concreto', c); p.cx(x0, x1, -1.6, y, z0, z1, 0, 'b')
def pilar(p, x, z, h, c, r=.11, mt='reboco'): p.mat(mt, c); p.cx(x - r, x + r, -.5, h, z - r, z + r, 0, 'b')
def mato(p, x0, x1, z0, z1, n, sd=1, t=('tufo',), e=(.7, 1.3)):
    r = np.random.default_rng(sd)
    for _ in range(n): planta(p, t[int(r.integers(len(t)))], float(r.uniform(x0, x1)), float(r.uniform(z0, z1)), round(float(r.uniform(*e)), 2))
def moirao(p, x0, x1, h=1.25, passo=2.4, z=0): # cerca de mourão de concreto com quatro fios
    n = round((x1 - x0) / passo); w = (x1 - x0) / n
    def f(): p.mat('concreto', 0x9d988d); p.cx(-.05, .05, -.5, h, -.05, .05, 0, 'b')
    def g(): p.mat('zinco', 0x8f9496); [p.cx(0, w, y - .005, y + .005, .05, .06, 0, 'edb') for y in np.linspace(.25, h - .08, 4)]
    for i in range(n + 1): p.peca(('moi', h), x0 + i * w, 0, z, f); i < n and p.peca(('fio', round(w, 3), h), x0 + i * w, 0, z, g)
def tapume(p, x0, x1, h, c=0xb9bdbf, z=0): # folhas de telha metálica em pé
    n = max(1, round((x1 - x0) / 1.1)); w = (x1 - x0) / n
    def f():
        p.mat('alu', c); q = [(i * w / 6 + a, b) for i in range(6) for a, b in ((0, 0), (.04, .025), (w / 12, .025), (w / 12 + .04, 0))] + [(w, 0)]; p.fita(np.array([[(x, y, z_) for y in (-.3, h)] for x, z_ in q]), [x for x, _ in q], [0, h + .3], lisoi=0); p.quad((w, -.3, -.01), (0, -.3, -.01), (0, h, -.01), (w, h, -.01))
    for i in range(n): p.peca(('tap', round(w, 3), h, c), x0 + i * w, 0, z, f)
    p.mat('madeira', 0x8a6f52); p.cx(x0, x1, h - .35, h - .27, z - .09, z - .02, 0, ''); solido(p, x0, x1, z - .15, z + .05, -1, h)
# ---------- lado nordeste ----------
def murobosque(p): # captura 62 e aérea: muro com arvoredo por trás, ao lado do banco
    L = p.L; mureta(p, 0, L - 3.6, 1.75, 0xd9d3c4, z=0); mureta(p, L - .35, L, 1.75, 0xd9d3c4); portao_(p, L - 3.5, L - .4, 1.7, 0xdfe0de, 2, -.07, .12); solido(p, 0, L - 3.6, -.2, 0, -1, 1.75); tapete(p, 0, L - 3.6, -14, -.2, 'grama', 0xffffff, .05, 3); tapete(p, L - 3.6, L, -13.8, .05, 'concreto', 0xa39b8d, .04)
    for t, x, z, s in (('mata2', 3.6, -5.6, .72), ('ligustro', 7.4, -3.6, 1.05), ('platano', 6.2, -10.2, .72), ('ligustro', 1.6, -11, .95)): planta(p, t, x, z, s, 1)
    mato(p, .5, L - 4, -9, -.6, 9, 4, ('tufo', 'samambaia', 'azaleia'))
def casacapri(p): # aérea: quatro águas marrom-claro; sem fachada. Varanda no canto com dois pilares
    L, D = p.L, p.D; c = 0xe2d6bb; m = 0x5d3a28; piso(p, -.15, L + .15, -D, .35, .22, 0xa58a76)
    with p.em(mv(0, .22, 0)):
        corpo(p, 0, L, -D, 0, 2.85, c, [dict(t='o', x=.0 + .25, y=.02, w=4.3, h=2.45, d=2.1, fc=c, piso=0x8f5a47, vs=[P_(.8, 1.0, 2.15, pc=m), J(2.3, .85, 1.7, 1.25, n=2, cq=0xdad6cc)]), dict(t='l', x=5.4, y=.85, w=1.7, h=1.25, cq=m), dict(t='l', x=8.2, y=.85, w=1.7, h=1.25, cq=m)], [J(2.4, 1, 1.4, 1.1, n=2), J(6.8, 1.5, .8, .6, n=1), J(11, 1, 1.4, 1.1, n=2)], [J(4, 1, 1.4, 1.1, n=2), J(9, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), P_(7, .9)], y0=0); quatro_aguas(p, 0, L, -D, 0, 2.9, 1.9, .65, 0x9caaa2); pilar(p, 2.4, -.12, 2.5, 0xeee6d2)
        arandela(p, 4.75, 1.9); split(p, 7.6, 2.2, 0, 1, 1)
    solido(p, 0, L, -D, 0, -1, 3)
def frentecapri(p): # mureta creme com pilaretes e gradil branco, gramado
    L = p.L; c = 0xe2d6bb; mureta(p, 0, 6.6, .55, c); grade_(p, 0, 6.6, .6, 1.3, 0xe9e9e6, -.07, .13, 'v', 2.2)
    for x in (0, 2.2, 4.4, 6.6, 9.9): p.mat('reboco', c); p.cx(x - .16, x + .16, -.5, 1.42, -.24, .08, .01, 'b'); p.mat('concreto', 0xb7ae9b); p.cx(x - .2, x + .2, 1.42, 1.49, -.28, .12)
    portao_(p, 6.8, 9.75, 1.35, 0xe9e9e6, 2, -.07, .13); mureta(p, 10.05, L, .55, c); solido(p, 0, 6.7, -.2, 0, -1, 1.4); tapete(p, 0, 6.6, -1.9, -.2, 'grama', 0xffffff, .05); tapete(p, 6.6, 9.9, -2.0, .1, 'ladrilho', 0xb59d88, .06); tapete(p, 9.9, L, -1.9, -.2, 'grama', 0xffffff, .05); canteiro(p, .3, 6.4, -1.0, -.5, 5, 21, .1); planta(p, 'buxinho', 10.4, -.9, 1.1)
def telhavermelha(p): # aérea: coberta baixa de telha metálica avermelhada, com beiral reto na frente; sem fachada
    L, D = p.L, p.D; c = 0xd5d3cd; corpo(p, 0, L, -D, 0, 3.1, c, [J(.8, .9, 2.4, 1.3, n=3, cq=0x3b3f43), P_(4.1, 1.1, 2.25, pc=0x4e3527), J(6.0, 1.7, 1.2, .55, n=2, cq=0x3b3f43), dict(t='r', x=8.2, y=.02, w=3.4, h=2.5, pc=0xd9dad8, passo=.26)], [J(3, 1.1, 1.4, 1.1, n=2), J(8, 1.1, 1.4, 1.1, n=2)], [J(4, 1.1, 1.4, 1.1, n=2)])
    telha(p, (-.5, 3.12, .9), (L + .5, 3.12, .9), (L + .5, 4.15, -D * .55), (-.5, 4.15, -D * .55), 0x84675d, 'fibro'); telha(p, (L + .5, 3.12, -D - .4), (-.5, 3.12, -D - .4), (-.5, 4.15, -D * .55), (L + .5, 4.15, -D * .55), 0x7d625a, 'fibro')
    p.mat('reboco', c); [p._p([(x, 3.1, 0), (x, 3.1, -D), (x, 4.1, -D * .55)], [(s, 0, 0)] * 3, [(0, 3), (D, 3), (D * .55, 4)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]; p.mat('madeira', 0xe6e3db); p.cx(-.5, L + .5, 2.94, 3.1, .84, .9); forro(p, -.5, L + .5, 0, .86, 2.96); piso(p, -.1, 8, -.05, 1.1, .08, 0x9b8f84); medidor(p, 5.4, 1.2, 0, 1); solido(p, 0, L, -D, 0, -1, 3.5)
def frentevermelha(p): # captura 16 (ponta): arbustos cheios na frente, entre muro baixo e casa
    L = p.L; mureta(p, 0, 8.1, .7, 0xc9c6be); solido(p, 0, 8.1, -.2, 0, -1, .8); tapete(p, 0, 8.1, -4, -.2, 'grama', 0xffffff, .05); tapete(p, 8.1, L, -4.1, .1, 'concreto', 0xa59d90, .045)
    for t, x, z, s in (('arb', .9, -1.3, .8), ('sebe', 3.0, -1.0, 1.0), ('arb', 5.2, -1.4, .75), ('azaleia', 6.9, -1.3, 1.3), ('buxinho', 7.6, -2.6, 1.4), ('arb', 1.8, -2.6, .85), ('touceira', 4.4, -2.4, 1.2)): planta(p, t, x, z, s)
def trespisos(p): # captura 16: bloco de três pisos com laje clara avançada na frente, poço escuro no meio e telhas cinza no resto; sem fachada
    L, D = p.L, p.D; b = 0xe3e1da; cz = 0x8d9196; xl = 9.3; H = 9.3
    vs = [J(.9, .95, 2.9, 1.3, n=3, cq=PR), dict(t='p', x=4.7, y=.02, w=1.0, h=2.3, pc=0x3a3d40), dict(t='r', x=6.1, y=.02, w=2.9, h=2.55, pc=0xc9cbca, passo=.26)] + [dict(t='o', x=.5, y=y, w=4.6, h=2.4, d=1.2, fc=b, piso=0xa79c8b, vs=[J(.9, y + .04, 2.6, 2.1, n=3, cq=PR, ps=0), J(3.9, y + .9, .9, 1.2, n=1, cq=PR)]) for y in (3.3, 6.4)] + [J(6.4, y, 1.8, 1.15, n=2, cq=PR) for y in (4.3, 7.4)]
    corpo(p, 0, xl, -D, 0, H, b, vs, [J(k, 7.4, 1.3, 1.1, n=2, cq=PR) for k in (9, 13.5)], [J(k, y, 1.3, 1.1, n=2, cq=PR, fino=1) for k in (3, 8, 13) for y in (4.3, 7.4)], [J(k, y, 1.3, 1.1, n=2) for k in (1.5, 5.6) for y in (4.3, 7.4)], suj=.8)
    for y in (3.3, 6.4): p.mat('reboco', cz); p.cx(.4, 5.2, y - .22, y + .02, 0, .7, 0, 't'); grade_(p, .45, 5.15, y + .1, y + 1.0, 0x33373b, .6, .13, 'v', 2.35); [grade_lado(p, x, 0, .6, y) for x in (.45, 5.15)]; p.mat('concreto', 0xa79c8b); p.quad((.4, y + .025, .7), (5.2, y + .025, .7), (5.2, y + .025, 0), (.4, y + .025, 0))
    p.mat('reboco', cz); p.cx(5.45, 5.75, 0, H, 0, .12, 0, 't'); platibanda(p, 0, xl, -4.6, 0, H - .1, .35, b, laje=0xc6c0b4)
    p.mat('reboco', b); p.cx(0, xl, H - .1, H + .5, -10.2, -10.0); p.mat('borracha', 0x26282a); p.quad((5.6, H - .04, -4.6), (8.4, H - .04, -4.6), (8.4, H - .04, -10), (5.6, H - .04, -10)); laje(p, 0, 5.6, -10, -4.6, H - .05, 0xb3ada2); laje(p, 8.4, xl, -10, -4.6, H - .05, 0xb3ada2)
    telha(p, (-.2, H + .1, -10.2), (xl + .2, H + .1, -10.2), (xl + .2, H + 1.0, -D - .2), (-.2, H + 1.0, -D - .2), 0xa2a5a4, 'fibro'); p.mat('reboco', b); p.quad((xl, H, -D), (0, H, -D), (0, H + 1.0, -D), (xl, H + 1.0, -D)); [p._p([(x, H, -10.2), (x, H, -D), (x, H + 1, -D)], [(s, 0, 0)] * 3, [(0, 0), (8, 0), (8, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (xl, 1))]
    corpo(p, xl, L, -D, -1.6, 6.2, 0xc7c8c6, [dict(t='r', x=.5, y=.02, w=3.0, h=2.6, pc=0x5d646c, passo=.26), J(1.0, 4.3, 2.0, 1.15, n=2, cq=PR)], [J(k, y, 1.3, 1.1, n=2, fino=1) for k in (3, 8, 13) for y in (1.2, 4.3)], (), [J(1.2, 4.3, 1.2, 1.1, n=2, fino=1)]); quatro_aguas(p, xl + .35, L, -D, -1.6, 6.25, 1.3, .35, 0xa7a9a8, 'fibro')
    split(p, 9.0, 8.8, 0, 1, 1); caixadagua(p, 2.4, H - .05, -7.4); medidor(p, 4.26, 1.2, 0, 1); solido(p, 0, xl, -D, 0, -1, H - .1); solido(p, xl, L, -D, -1.6, -1, 6.2)
def grade_lado(p, x, z0, z1, y):
    with p.em(mv(x, 0, z1, math.pi / 2)): grade_(p, 0, z1 - z0, y + .1, y + 1.0, 0x33373b, 0, .13, 'v', 9)
def frentetres(p): tapete(p, 0, p.L, -2.1, .1, 'ladrilho', 0xa9a195, .09); [planta(p, 'vasobuxo', x, -.45, 1.1) for x in (4.45, 5.9)]
def lotepatio(p): # captura 16: entrada de concreto comprida à esquerda e quintal de piso gasto na frente da casa do fundo
    L = p.L; tapete(p, 0, 3.0, -26, .1, 'concreto', 0xa7a196, .05, 3); tapete(p, 3.0, 9.6, -14, -.1, 'concreto', 0xb09b8a, .035, 3); tapete(p, 6.2, 9.8, -11.6, -1, 'grama', 0xffffff, .06, 2); mureta(p, 3.3, 10.2, .9, 0xbfb8aa, 'reboco'); solido(p, 3.3, 10.2, -.2, 0, -1, .9)
    portao_(p, .1, 3.2, 1.6, 0x9da2a5, 2, -.07, .14); planta(p, 'ligustro', 8.1, -5.6, .8, 1); planta(p, 'touceira', 9.2, -8.6, 1.3); planta(p, 'azaleia', 4.3, -1.1, 1.2); mato(p, 6.6, 9.6, -11, -1.2, 9, 8); mureta(p, 10.05, 10.2, 1.7, 0xb9b3a6, 'reboco', e=26, z=-.2); solido(p, 10.0, 10.25, -26, 0, -1, 1.7)
def casapequena(p): # captura 16: duas águas alaranjadas, metade clara (telha nova) e varal coberto na frente; sem fachada
    L, D = p.L, p.D; c = 0xdfe3df; corpo(p, 0, L, -D, 0, 2.7, c, [Jl(.8, .95, 1.5, 1.1, n=2), P_(3.2, .85, pc=0xe4e2dc)], [Jl(3, 1, 1.3, 1.1, n=2)], [Jl(3, 1, 1.3, 1.1, n=2)]); x = L / 2
    duas_aguas(p, 0, L, -D, 0, 2.7, 1.25, .45, 0xbcb8a8, parede_=c); cobertura(p, .3, 3.2, .3, 2.4, 2.35, 0xb7b4aa, 0x8d9296, 2, .15); solido(p, 0, L, -D, 0, -1, 3)
def casasombra(p): # captura 16: casa escondida na sombra da obra, telhado cinza liso; sem fachada
    L, D = p.L, p.D; c = 0xcfcac0; corpo(p, 0, L, -D, 0, 2.8, c, [Jl(.7, .95, 1.4, 1.1, n=2), P_(3.3, .9, pc=0x7a5a42)], [Jl(4, 1, 1.4, 1.1, n=2)], [Jl(4, 1, 1.4, 1.1, n=2)]); duas_aguas(p, 0, L, -D, 0, 2.8, .9, .4, 0x9ea19f, 'fibro', parede_=c); solido(p, 0, L, -D, 0, -1, 3)
def canteiroobra(p): # captura 16: terreno limpo da obra que dá fundos para a rua; tapume metálico, contêiner claro e portão de tela
    L = p.L; tapete(p, 0, L, -39, .1, 'concreto', 0xb39d7f, .1, 2.5); tapume(p, 0, 11.2, 2.1); tapume(p, 17.6, L, 2.1); portao_(p, 11.3, 14.4, 2.05, 0x6f7477, 1, -.05, .1); portao_(p, 14.4, 17.5, 2.05, 0x6f7477, 1, -.05, .1); solido(p, 11.2, 17.6, -.1, 0, -1, 2.05)
    r = np.random.default_rng(4)
    for x, z, w, h in ((3.2, -9, 3.6, 1.0), (6.6, -12, 2.8, .75)): # montes de areia e brita
        t = np.linspace(0, 2 * math.pi, 13); k = r.uniform(.88, 1.12, 13); k[-1] = k[0]; A = np.array([[(x + math.cos(a) * w / 2 * q * k[i], h * (1 - q ** 1.4) - (.1 if q == 1 else 0), z - math.sin(a) * w / 2 * q * k[i]) for q in (1, .72, .42, .02)] for i, a in enumerate(t)]); p.mat('concreto', 0xc2ab86 if w > 3 else 0x8d8a85); p.fita(A, t * w / 2, [0, .6, 1.2, 1.8], lisoi=1, lisoj=1)
    def pal():
        p.mat('tijolo', 0xc4a48e); p.cx(-.5, .5, .12, 1.05, -.5, .5, 0, 'b'); p.mat('madeira', 0x9a7a55); [p.cx(-.55, .55, 0, .12, z - .06, z + .06) for z in (-.44, 0, .44)]
    for x, z in ((10.2, -14), (11.5, -14.1), (12.8, -14), (10.3, -15.5), (11.6, -15.4)): p.peca(('pal',), x, 0, z, pal)
    p.mat('zinco', 0x7f6350); [p.cx(1.2 + .1 * (i % 5), 9.0 + .1 * (i % 4), .05 + .03 * (i // 5), .075 + .03 * (i // 5), -18 + .07 * (i % 5), -17.97 + .07 * (i % 5)) for i in range(12)]
    mato(p, .6, L - .5, -6, -.5, 12, 9); mato(p, .6, L - .5, -34, -20, 10, 10)
def conteiner(p): # caixa clara de escritório de obra atrás do tapume
    L, D = p.L, p.D; p.mat('liso', 0x9ea2a4); p.cx(0, L, .0, .12, -D, 0); c = 0xe2e0d8
    with p.em(mv(0, .12, 0)):
        parede(p, 0, L, 0, 2.5, c, [P_(.8, .85, 2.05, pc=0xd4d5d2), Jl(2.7, 1.0, 1.4, 1.0, n=2)], mat='caiado', suj=.4)
        for q in 'dfe':
            with p.lado(q): w = D if q != 'f' else L; p.mat('enrolar', c, 1, w, 2.5); p.quad((0, 0, 0), (w, 0, 0), (w, 2.5, 0), (0, 2.5, 0))
        p.mat('liso', 0xd6d4cb); p.cx(-.05, L + .05, 2.5, 2.62, -D - .05, .05)
    split(p, 5.3, 1.7, 0, 1, 1); solido(p, 0, L, -D, 0, -1, 2.7)
def obra(p): # capturas 6, 211 e 212: prédio em construção na XV de Novembro, visto pelos fundos: esqueleto de concreto, tijolo sem reboco, pavimentos de cima abertos
    L, D = p.L, p.D; fh = 3.05; co = 0x9c988f; ti = 0xc6a894; NX = 6; NZ = 4; ex = lambda i: i * L / NX; ez = lambda j: -D + j * D / NZ
    def pl(): p.mat('concreto', co); p.cx(-.15, .15, 0, fh - .3, -.15, .15, 0, 'cb')
    for k in range(9):
        y = k * fh; fora = k <= 3; a, b = (0, L) if fora else (L / NX, L); p.mat('concreto', co if k % 2 else 0x938f86); p.cx(a - .2, b + .2, y - (.35 if k else .8), y, -D - .2, .2, 0, '' if k else 'b')
        if k == 8: break
        for i in range(0 if fora else 1, NX + 1):
            for j in (0, 1, 2, 3, 4) if i in (0 if fora else 1, NX) else (0, NZ): p.peca(('plo',), ex(i), y, ez(j), pl)
        if k in (1, 2) or k == 7: continue # pisos abertos: garagem embaixo, topo ainda sem parede
        for z, inv in ((-.02, 0), (-D + .02, 1)):
            with p.em(mv(0, y, z) if not inv else mv(L, y, z, math.pi)):
                for i in range(0 if fora else 1, NX):
                    q = i if not inv else NX - 1 - i; u = ex(q if not inv else NX - 1 - q) if 0 else (ex(i) if not inv else L - ex(i + 1)); w = L / NX
                    if (i * 7 + k * 3) % 11 == 5: continue
                    vs = [] if (i + k) % 3 == 1 else [dict(t='h', x=u + w * .3, y=.9, w=1.5, h=1.2, d=.14, rc=0x8a5a44)]; parede(p, u + .15, u + w - .15, 0, fh - .35, ti if (i + k) % 4 else 0xbda08e, vs, mat='tijolo', suj=0, base=0, topo=0)
        for q, x in (('e', 0 if fora else L / NX), ('d', L)):
            with p.lado(q, x0=x, x1=x):
                for j in range(NZ):
                    w = D / NZ; parede(p, j * w + .15, (j + 1) * w - .15, y, y + fh - .35, ti, [] if (j + k) % 2 else [dict(t='h', x=j * w + w * .35, y=y + .9, w=1.5, h=1.2, d=.14, rc=0x8a5a44)], mat='tijolo', suj=0, base=0, topo=0)
    p.mat('tijolo', 0xbda08e); p.cx(L * .5, L * .5 + 5, 8 * fh, 8 * fh + 3.4, -D * .6, -D * .6 + 4.4); p.mat('concreto', co); p.cx(L * .5 - .15, L * .5 + 5.15, 8 * fh + 3.4, 8 * fh + 3.6, -D * .6 - .15, -D * .6 + 4.55)
    p.mat('zinco', 0x7d6048); [p.cx(ex(i) + dx - .012, ex(i) + dx + .012, 8 * fh, 8 * fh + .9, z - .012, z + .012, 0, 'b') for i in range(1, NX + 1) for z in (-.1,) for dx in (0,)]
    solido(p, 0, L, -D, 0, -1, 3 * fh); solido(p, L / NX, L, -D, 0, 3 * fh, 8 * fh)
def lotefundo(p): # aérea: terreno comprido com a casa atrás; hoje sem referência da rua
    L = p.L; moirao(p, 0, 9.8); moirao(p, 13.3, L); portao_(p, 9.95, 13.15, 1.2, 0x8d7355, 1, 0, .16); tapete(p, 9.9, 13.3, -13.5, .1, 'concreto', 0xa7957c, .035, 3); tapete(p, 0, 9.9, -14, -.05, 'grama', 0xffffff, .05, 3); tapete(p, 13.3, L, -14, -.05, 'grama', 0xffffff, .05, 3)
    planta(p, 'ligustro', 4.2, -6.4, 1.1, 1); planta(p, 'bana', 1.6, -10.4, .9, 1); planta(p, 'rua', 14.8, -4.6, .6, 1); mato(p, .4, 9.4, -1.2, -.2, 7, 12); mato(p, .5, 9, -12, -2, 6, 13, ('tufo', 'azaleia', 'hortrosa')); solido(p, 0, 9.8, -.1, .1, -1, 1.2); solido(p, 13.3, L, -.1, .1, -1, 1.2)
def casalonga(p): # aérea: casa comprida de duas águas marrom; sem fachada
    L, D = p.L, p.D; c = 0xd8dcda; m = 0x3f5a52; corpo(p, 0, L, -D, 0, 2.9, c, [dict(t='l', x=1.0, y=.9, w=1.6, h=1.25, cq=m), P_(4.4, .95, pc=m), dict(t='l', x=7.4, y=.9, w=1.6, h=1.25, cq=m)], [Jl(k, 1, 1.4, 1.1, n=2) for k in (2, 6, 11)], [Jl(k, 1, 1.4, 1.1, n=2) for k in (3, 8, 12)], [P_(4, .9)]); duas_aguas(p, 0, L, -D, 0, 2.9, 1.8, .6, 0x7c8886, parede_=c, beira=0xdedad0); p.mat('madeira', 0xdedad0)
    telha(p, (3.2, 2.45, 1.9), (6.8, 2.45, 1.9), (6.8, 2.85, 0), (3.2, 2.85, 0), 0x7c8886); [pilar(p, x, 1.75, 2.45, 0xe7e5dd, .07) for x in (3.4, 6.6)]; piso(p, 3.2, 6.8, 0, 1.9, .1, 0x9a6a55); solido(p, 0, L, -D, 0, -1, 3)
def rancho(p): # aérea: puxado baixo de telha cinza ao lado
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.4, 0xb9b1a2, [R_(.7, 2.6, 2.1, pc=0x8b8f8c, passo=.26), Jl(4.6, 1.2, 1.2, .8, n=2)], (), (), (), mat='tijolo'); telha(p, (-.3, 2.45, .5), (L + .3, 2.45, .5), (L + .3, 3.1, -D - .3), (-.3, 3.1, -D - .3), 0xa5a7a2, 'fibro'); p.mat('tijolo', 0xb9b1a2); p.quad((L, 2.4, -D), (0, 2.4, -D), (0, 3.05, -D), (L, 3.05, -D)); [p._p([(x, 2.4, 0), (x, 2.4, -D), (x, 3.05, -D)], [(s, 0, 0)] * 3, [(0, 0), (D, 0), (D, .6)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]; solido(p, 0, L, -D, 0, -1, 2.8)
def casamarrom(p): # aérea: casa térrea estreita, duas águas de telha marrom com a frente em oitão; sem fachada
    L, D = p.L, p.D; c = 0xe7e0cf; corpo(p, 0, L, -D, 0, 2.85, c, [J(.8, .9, 2.0, 1.25, n=2, cq=0x6b4630), P_(3.7, .95, pc=0x6b4630), J(5.8, .9, 1.6, 1.25, n=2, cq=0x6b4630)], [J(2, 1, 1.4, 1.1, n=2), J(6, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2)], [P_(3, .85)]); duas_aguas(p, 0, L, -D, 0, 2.85, 1.45, .55, 0x909c96, parede_=c); p.mat('liso', 0x6b4630); [p.cx(L / 2 - .5 + .25 * i, L / 2 - .34 + .25 * i, 3.35, 3.75, .0, .03, 0, 't') for i in range(5)]; piso(p, 2.9, 5.4, 0, 1.1, .1, 0x9d6b57); solido(p, 0, L, -D, 0, -1, 3)
def frentemarrom(p): # muro baixo com gradil de réguas e os dois lotes vizinhos juntos
    L = p.L; mureta(p, 0, 8.6, .45, 0xb8a58c); grade_(p, 0, 8.6, .5, 1.15, 0xe3e0d6, -.07, .22, 'h', 2.15); portao_(p, 8.75, 11.9, 1.15, 0xe3e0d6, 1, -.07, .15); mureta(p, 12.05, L, 1.5, 0xc7bdaa, 'reboco'); solido(p, 0, 8.6, -.2, 0, -1, 1.2); solido(p, 12.05, L, -.2, 0, -1, 1.5)
    tapete(p, 0, 8.6, -2.0, -.2, 'grama', 0xffffff, .05); tapete(p, 8.6, 12, -9, .1, 'concreto', 0xa59a8a, .04); canteiro(p, .4, 8.2, -1.2, -.6, 6, 31, .15); tapete(p, 12, L, -13, -.2, 'grama', 0xffffff, .05, 3); planta(p, 'ligustro', 14.4, -4.0, .95, 1); planta(p, 'bana', 16.4, -8.5, .85, 1); mato(p, 12.6, L - .4, -7, -1, 5, 15, ('hortensia', 'tufo', 'azaleia'))
def edicula(p): # aérea: puxado pequeno entre as casas
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.5, 0xcac2b2, [P_(.6, .85, 2.05, pc=0x8e8f8b), Jl(2.2, 1.1, 1.4, .9, n=2)]); telha(p, (-.35, 2.52, .45), (L + .35, 2.52, .45), (L + .35, 3.0, -D - .35), (-.35, 3.0, -D - .35), 0x9b9d99, 'fibro'); solido(p, 0, L, -D, 0, -1, 2.6)
def casaesquina(p): # capturas 105 e aérea: casa de duas águas marrom com a cumeeira para a Germano; a frente de carro dá para lá; sem fachada
    L, D = p.L, p.D; c = 0xdcd2bd; m = 0x74452f
    corpo(p, 0, L, -D, 0, 5.5, c, [J(1.0, .95, 1.8, 1.2, n=2, cq=m), dict(t='o', x=3.6, y=.02, w=3.4, h=2.45, d=1.4, fc=c, piso=0x8f5a47, vs=[P_(4.2, .95, pc=m), J(5.5, .9, 1.1, 1.2, n=1, cq=m)]), J(1.0, 3.75, 1.8, 1.15, n=2, cq=m), dict(t='p', x=4.0, y=2.95, w=.9, h=2.1, pc=m), J(5.4, 3.75, 1.4, 1.15, n=2, cq=m)], [J(1.2, 1, 1.4, 1.1, n=2, cq=m), R_(4.2, 3.2, 2.4, pc=0xd8d6cf, passo=.26), J(1.2, 3.75, 1.4, 1.1, n=2, cq=m), J(5, 3.75, 1.4, 1.1, n=2, cq=m)], [J(3, 1, 1.4, 1.1, n=2), J(5, 3.75, 1.4, 1.1, n=2)], [J(3, 3.75, 1.4, 1.1, n=2), P_(3, .85)])
    p.mat('reboco', 0xc9bda5); p.cx(3.3, L + .05, 2.72, 2.93, 0, 1.1, 0, 't'); grade_(p, 3.35, L, 3.0, 3.85, 0x5a4636, 1.02, .13, 'v', 2.0)
    for x in (3.35, L): 
        with p.em(mv(x, 0, 1.02, math.pi / 2)): grade_(p, 0, 1.0, 3.0, 3.85, 0x5a4636, 0, .13, 'v', 9)
    pilar(p, 3.5, .95, 2.72, c); pilar(p, L - .12, .95, 2.72, c); duas_aguas(p, 0, L, -D, 0, 5.5, 1.5, .65, 0x747f7e, parede_=c, frente=0); solido(p, 0, L, -D, 0, -1, 5.5)
def esquinaverde(p): # capturas 105: árvore larga na esquina com a Germano, terra pisada em volta
    L = p.L; tapete(p, 0, L, -12.5, -.1, 'grama', 0xffffff, .045, 3); tapete(p, 0, L, -14.5, -12.5, 'concreto', 0xb3a58c, .035, 3); mureta(p, 0, 8.0, .6, 0xc4baa6, 'reboco'); solido(p, 0, 8, -.2, 0, -1, .6); planta(p, 'platano', 8.9, -3.6, .85, 1); planta(p, 'ligustro', 9.6, -6.2, 1.0, 1); planta(p, 'touceira', 1.4, -1.0, 1.2); planta(p, 'hortensia', 3.4, -.9, 1.1); mato(p, 5, L - .4, -9, -.6, 8, 17)
def patiogermano(p): # captura 105: frente de terra clara e calçada estreita na Germano Niehues
    L = p.L; tapete(p, 0, L, -6.8, -.1, 'concreto', 0xb8a88c, .03, 3); mato(p, 1, L - 1, -6, -4, 5, 19)
def cinza(p): # captura 105: casa grande de telhado cinza em vários panos, com cobertura metálica lisa do lado sudoeste e tampa clara no meio
    L, D = p.L, p.D; c = 0xcfcfca; xs = 4.2 # x = distância ao longo da Germano; a cobertura fica do lado da 12 de Junho
    corpo(p, xs, L, -D, 0, 3.3, c, [J(.8, 1.0, 2.2, 1.2, n=3, cq=PR), P_(3.8, 1.0, 2.2, pc=0xb9bcbb), J(5.6, 1.4, 1.2, .8, n=2, cq=PR)], [J(k, 1.2, 1.4, 1.0, n=2) for k in (3, 8, 13)], [J(k, 1.5, 1.2, .7, n=2, cq=PR) for k in (3, 8, 13)], [J(2, 1.2, 1.4, 1.0, n=2)]); xm = (xs + L) / 2
    telha(p, (xs - .3, 3.32, .5), (L + .3, 3.32, .5), (L + .3, 3.95, -7.5), (xs - .3, 3.95, -7.5), 0xa9a69e, 'fibro'); telha(p, (xs - .3, 3.5, -7.6), (L + .3, 3.5, -7.6), (L + .3, 4.1, -D - .3), (xs - .3, 4.1, -D - .3), 0xa29f98, 'fibro')
    p.mat('reboco', c); p.quad((L, 3.3, -D), (xs, 3.3, -D), (xs, 4.05, -D), (L, 4.05, -D)); [p.quad(*(((x, 3.3, a), (x, 3.3, b), (x, y1, b), (x, y0, a)) if s > 0 else ((x, 3.3, b), (x, 3.3, a), (x, y0, a), (x, y1, b)))) for x, s in ((L, 1), (xs, -1)) for a, b, y0, y1 in ((0, -7.5, 3.32, 3.9), (-7.5, -D, 3.5, 4.05))]
    p.cx(xs + 3.4, L - .4, 3.7, 4.9, -14.5, -9.4); telha(p, (xs + 3.2, 4.9, -9.2), (L - .2, 4.9, -9.2), (L - .2, 5.15, -14.7), (xs + 3.2, 5.15, -14.7), 0xb8b2a4, 'fibro'); p.mat('concreto', 0xd5cfc2); p.cx(xs + .3, xs + 2.6, 3.8, 4.35, -17, -14)
    cobertura(p, .1, xs - .35, -D + 1, -.2, 2.95, 0x55616d, 0x6b7075, 2, .02); p.mat('concreto', 0x9c968b); p.quad((.1, .03, 0), (xs, .03, 0), (xs, .03, -D), (.1, .03, -D)); solido(p, xs, L, -D, 0, -1, 3.5)
# ---------- lado sudoeste ----------
def terrenoesquina(p): # captura 61: terreno de esquina limpo, chão de terra clara, só capim nas beiras e um estrado perto da Nicolau
    L = p.L; tapete(p, 0, L, -18.2, 0, 'concreto', 0xc0ab8a, .08, 2.5); mato(p, .5, L - 1, -1.2, -.1, 16, 41); mato(p, .5, L - 1, -17.8, -16.2, 14, 42); mato(p, 1, L - 2, -15, -2, 7, 43, e=(.5, .9)); mato(p, L - 1.4, L - .4, -16, -1, 7, 44)
    p.mat('madeira', 0xa08a6c); p.cx(L - 3.9, L - 1.9, .06, .2, -12.6, -11.0); [p.cx(L - 3.9 + .41 * i, L - 3.55 + .41 * i, .2, .23, -12.6, -11.0, 0, 'b') for i in range(5)]
def murofundo(p): mureta(p, 0, p.L, 1.7, 0xb5b0a6, 'bloco', capa=0xa39d92); solido(p, 0, p.L, -.2, 0, -1, 1.7) # captura 61: muro escuro entre o terreno e o sobrado
def casabeje(p): # aérea: duas águas marrom, frente em oitão; sem fachada
    L, D = p.L, p.D; c = 0xe6e2d8; m = 0x7b5138; piso(p, -.1, L + .1, -D, .2, .18, 0xa59c8f)
    with p.em(mv(0, .18, 0)):
        corpo(p, 0, L, -D, 0, 2.85, c, [dict(t='l', x=.9, y=.9, w=1.5, h=1.2, cq=m), P_(3.2, .95, pc=m), dict(t='o', x=5.2, y=.02, w=L - 5.5, h=2.4, d=4.6, fc=c, piso=0x9c958a, vs=[J(5.9, 1.2, 1.6, .9, n=2)])], [J(6, 1, 1.4, 1.1, n=2), J(10.5, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(9, 1, 1.4, 1.1, n=2)], [P_(3, .85)], y0=0); duas_aguas(p, 0, L, -D, 0, 2.85, 1.7, .6, 0x869290, parede_=c); arandela(p, 4.6, 1.9)
    solido(p, 0, 5.2, -D, 0, -1, 3); solido(p, 5.2, L, -D, -4.6, -1, 3)
def frentebeje(p): # muro branco com ripado; entrada de carro à direita de quem olha
    L = p.L; mureta(p, 0, 4.9, 1.05, 0xe4e1d9); mureta(p, 8.4, L, 1.05, 0xe4e1d9); portao_(p, 5.0, 8.3, 1.45, 0xb9bcbd, 1, -.07, .1); solido(p, 0, 4.9, -.2, 0, -1, 1.05); solido(p, 8.4, L, -.2, 0, -1, 1.05); tapete(p, 0, 4.9, -1.9, -.2, 'grama', 0xffffff, .05); tapete(p, 4.9, 8.4, -2.0, .1, 'ladrilho', 0xaaa296, .05); tapete(p, 8.4, L, -1.9, -.2, 'grama', 0xffffff, .05); canteiro(p, .4, 4.6, -1.1, -.6, 4, 51, .1); planta(p, 'vasorafis', 9.2, -1.0, 1.2)
def telhavinho(p): # aérea: quatro águas avermelhado com corpo mais largo nos fundos; sem fachada. Varanda corrida com três pilares
    L, D = p.L, p.D; c = 0xdccfae; m = 0x6a3b28; piso(p, 1.5, 12.3, -10, .3, .3, 0xa07a68)
    with p.em(mv(0, .3, 0)):
        corpo(p, 1.6, 12.2, -12.4, -1.8, 2.9, c, [J(.8, .9, 1.7, 1.25, n=2, cq=AC), P_(3.6, 1.0, 2.2, pc=m), J(5.5, .9, 1.7, 1.25, n=2, cq=AC), J(8.2, .9, 1.5, 1.25, n=2, cq=AC)], [J(3, 1, 1.4, 1.1, n=2, cq=AC), J(7, 1, 1.4, 1.1, n=2, cq=AC)], [J(3, 1, 1.4, 1.1, n=2, cq=AC), J(7, 1.4, .8, .7, n=1, cq=AC)], y0=0); quatro_aguas(p, 1.6, 12.2, -12.4, 0, 2.95, 1.9, .55, 0x988884)
        for x in (1.75, 5.2, 8.7, 12.05): pilar(p, x, -.1, 2.82, 0xece2c6)
        grade_(p, 1.75, 5.2, .1, .85, 0xe9e9e6, -.1, .13); grade_(p, 8.7, 12.05, .1, .85, 0xe9e9e6, -.1, .13)
    corpo(p, 0, L, -D, -12.4, 2.9, 0xd2c6a8, (), [J(2, 1, 1.4, 1.1, n=2)], [J(2, 1, 1.4, 1.1, n=2)], [J(2, 1, 1.4, 1.1, n=2), P_(6, .9), J(10, 1, 1.4, 1.1, n=2)]); telha(p, (L + .4, 2.7, -D - .4), (-.4, 2.7, -D - .4), (-.4, 3.75, -12.5), (L + .4, 3.75, -12.5), 0x8c7e7a); p.mat('reboco', 0xd2c6a8); p.quad((0, 2.9, -12.42), (1.6, 2.9, -12.42), (1.6, 3.7, -12.42), (0, 3.7, -12.42)); p.quad((12.2, 2.9, -12.42), (L, 2.9, -12.42), (L, 3.7, -12.42), (12.2, 3.7, -12.42)); [p._p([(x, 2.9, -12.4), (x, 2.9, -D), (x, 3.7, -12.4)], [(s, 0, 0)] * 3, [(0, 0), (5, 0), (0, .8)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((0, -1), (L, 1))]; solido(p, 0, L, -D, -.2, -1, 3)
def frentevinho(p): # aérea: murinho claro com pilaretes na calçada e jardim
    L = p.L; c = 0xe6e0d0; mureta(p, 0, 9.4, .8, c); mureta(p, 12.9, L, .8, c); portao_(p, 9.6, 12.7, 1.4, AC, 2, -.07, .13)
    for x in (0, 3.1, 6.2, 9.4, 12.9, L): p.mat('reboco', c); p.cx(x - .17, x + .17, -.5, 1.05, -.25, .1, .01, 'b'); p.mat('telha', 0x988884); p.cx(x - .22, x + .22, 1.05, 1.12, -.3, .15)
    solido(p, 0, 9.4, -.2, 0, -1, 1); tapete(p, 0, 9.4, -2.2, -.2, 'grama', 0xffffff, .05); tapete(p, 9.4, 12.9, -3.4, .1, 'ladrilho', 0xb09482, .05); tapete(p, 12.9, L, -2.2, -.2, 'grama', 0xffffff, .05); canteiro(p, .5, 9, -1.4, -.7, 7, 61, .12); planta(p, 'palm', 7.4, -1.4, .38, 1)
def laranja(p): # captura 16: telhado alaranjado novo de quatro águas, frente pavimentada clara; sem fachada
    L, D = p.L, p.D; c = 0xe9e4d8; cz = 0x9a8f83; corpo(p, 0, L, -D, 0, 3.05, c, [dict(t='o', x=.4, y=.02, w=4.4, h=2.55, d=5.0, fc=c, piso=0xb7ab99, vs=[P_(3.4, .9, pc=0x5a3a2a), J(.9, 1.2, 1.6, 1.0, n=2, cq=PR)]), dict(t='p', x=5.7, y=.02, w=1.3, h=2.35, pc=0x5a3a2a), J(8.0, .55, 3.0, 1.85, n=3, cq=PR), J(11.9, 1.2, 1.2, 1.0, n=2, cq=PR)], [J(5, 1, 1.5, 1.2, n=2, cq=PR), J(11, 1, 1.5, 1.2, n=2, cq=PR)], [J(3, 1, 1.5, 1.2, n=2, cq=PR), J(9, 1, 1.5, 1.2, n=2, cq=PR)], [J(2, 1, 1.5, 1.2, n=2, cq=PR), V_(6, .05, 3, 2.3, n=3, cq=PR, ramo=0)])
    p.mat('pedra', cz); p.cx(7.45, 7.75, 0, 3.0, 0, .1, 0, 't'); p.cx(11.25, 11.55, 0, 3.0, 0, .1, 0, 't'); quatro_aguas(p, 0, L, -D, 0, 3.1, 2.0, .7, 0xe6dcc6); p.mat('concreto', 0xc9c0b0); p.cx(5.3, 7.4, -.6, .1, 0, 1.2); [arandela(p, x, 2.1) for x in (5.25, 7.2)]; solido(p, 0, .4, -D, 0, -1, 3); solido(p, .4, 4.8, -D, -5, -1, 3); solido(p, 4.8, L, -D, 0, -1, 3)
def frentelaranja(p): # captura 16: gramado bem verde de um lado, piso claro do outro
    L = p.L; tapete(p, 0, 7.0, -4.6, -.1, 'grama', 0xffffff, .06, 2.5); tapete(p, 7.0, L, -4.7, .1, 'concreto', 0xcfc2ab, .045, 2.5); mureta(p, 0, 7.0, .4, 0xd8d0c0); solido(p, 0, 7, -.2, 0, -1, .4); planta(p, 'tuia', 1.0, -3.2, .5); planta(p, 'buxinho', 3.0, -1.0, 1.4); planta(p, 'buxinho', 4.6, -1.0, 1.2); planta(p, 'hortrosa', 6.2, -1.1, 1.3); planta(p, 'azaleia', 7.6, -3.8, 1.1); planta(p, 'vasobuxo', 9.2, -4.1, 1.2)
def telhamusgo(p): # captura 16: telhado vermelho manchado de limo, com puxado comprido nos fundos; sem fachada
    L, D = p.L, p.D; c = 0xd9d6cc; m = 0x4f5f58; corpo(p, 0, L, -12.6, 0, 2.8, c, [dict(t='l', x=.8, y=.9, w=1.6, h=1.2, cq=m), dict(t='o', x=3.3, y=.02, w=3.4, h=2.35, d=1.6, fc=c, piso=0x8c5b4b, vs=[P_(3.9, .9, pc=m), J(5.2, .9, 1.1, 1.15, n=1)]), J(7.6, .9, 1.7, 1.2, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)])
    quatro_aguas(p, 0, L, -12.6, 0, 2.85, 1.6, .55, 0x8d8a8a); corpo(p, 0, 7.6, -D, -13.2, 2.5, 0xc4bdb0, (), [J(3, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2)], [P_(2, .85)]); duas_aguas(p, 0, 7.6, -D, -13.2, 2.5, 1.1, .3, 0x858282, parede_=0xc4bdb0); pilar(p, 5.0, -.15, 2.35, 0xe6e3d9, .09); solido(p, 0, L, -12.6, 0, -1, 2.8); solido(p, 0, 7.6, -D, -12.6, -1, 2.5)
def frentemusgo(p): # captura 16: arbustos redondos em fila e piso rosado na divisa
    L = p.L; mureta(p, 0, L - .2, .55, 0xbdb2a1, 'reboco'); solido(p, 0, L - .2, -.2, 0, -1, .6); tapete(p, 0, L, -4.1, -.2, 'grama', 0xffffff, .05); tapete(p, 3.9, 5.4, -4.1, .1, 'ladrilho', 0xb39483, .07)
    for t, x, z, s in (('buxinho', 1.0, -1.3, 1.9), ('arb', 2.7, -1.6, .8), ('ligustro', 6.7, -1.9, .5), ('buxinho', 8.3, -1.5, 1.7), ('arb', 9.4, -1.7, .7), ('touceira', 7.4, -3.2, 1.2), ('samambaia', 2.2, -3.2, 1.3)): planta(p, t, x, z, s)
def fibrocinza(p): # captura 16: casa de telhado de fibrocimento cinza em três corpos; sem fachada
    L, D = p.L, p.D; c = 0xbfc4c6; a = 3.5 # lado estreito à esquerda de quem olha (sudeste)
    corpo(p, a, L, -10.6, 0, 2.9, c, [dict(t='o', x=.4, y=.02, w=3.6, h=2.4, d=3.2, fc=c, piso=0x9a958b, vs=[P_(1.2, .9, pc=0x7b4a33)]), J(4.8, .95, 1.6, 1.15, n=2), J(7.2, .95, 1.4, 1.15, n=2)], [J(3, 1, 1.4, 1.1, n=2)], (), ()); quatro_aguas(p, a, L, -10.6, 0, 2.95, 1.15, .45, 0x8e9191, 'fibro')
    corpo(p, .3, a, -10.2, -.6, 2.5, 0xa9aca9, [R_(.35, 2.4, 2.2, pc=0x8b9092, passo=.26)], (), [J(3, 1.4, 1.2, .8, n=2)]); telha(p, (-.1, 2.55, -.2), (a - .3, 2.55, -.2), (a - .3, 2.85, -10.4), (-.1, 2.85, -10.4), 0x74797b, 'fibro')
    corpo(p, a + .4, L, -D, -11.2, 2.6, 0xb7b3aa, (), [J(3, 1, 1.4, 1.1, n=2)], [J(3, 1, 1.4, 1.1, n=2)], [P_(3, .85), J(5, 1, 1.4, 1.1, n=2)]); duas_aguas(p, a + .4, L, -D, -11.2, 2.6, .9, .3, 0x868a89, 'fibro', parede_=0xb7b3aa); solido(p, .3, L, -D, 0, -1, 3)
def frentefibro(p): # captura 16: abrigo de telha cinza encostado no muro da calçada, e passagem de concreto ao lado
    L = p.L; tapete(p, 0, L, -4.2, .1, 'concreto', 0x9b968c, .05, 2.5); mureta(p, 0, 3.6, 1.7, 0xc8c2b4); mureta(p, 12.5, L, 1.7, 0xc8c2b4, e=.15) if L > 12.8 else None; solido(p, 0, 3.6, -.2, 0, -1, 1.7); portao_(p, 3.8, 6.9, 2.0, 0x8e9396, 1, -.08, .09, 1); portao_(p, 6.95, 10.05, 2.0, 0x8e9396, 1, -.08, .09, 1); p.mat('reboco', 0xc8c2b4); [p.cx(x - .12, x + .12, -.5, 2.3, -.24, 0) for x in (3.7, 10.2)]; solido(p, 3.6, 10.3, -.2, 0, -1, 2)
def abrigofibro(p): cobertura(p, 0, p.L, -3.5, 0, 2.5, 0x9a9b98, 0x7d8285, 3, .12) # captura 16
def lotemurado(p): # captura 16: lote gramado vazio atrás de muro de concreto, trilha de terra no lado esquerdo e muro no meio
    L = p.L; h = 1.75; xm = 12.4; c = 0xb9b1a1; mureta(p, 0, L, h, c, capa=0xa8a296); mureta(p, xm, xm + .15, h, c, e=22, z=-.15); solido(p, 0, L, -.2, 0, -1, h); solido(p, xm - .05, xm + .2, -22, 0, -1, h); mureta(p, L - .15, L, h - .1, 0x6f7a63, 'reboco', e=26, z=-.15); solido(p, L - .2, L, -26, 0, -1, h)
    tapete(p, 0, L, -30, -.2, 'grama', 0xffffff, .08, 3); tapete(p, L - 6.4, L - .3, -30, -.2, 'concreto', 0xb7a788, .1, 3); mato(p, .6, L - 7, -26, -1, 16, 71); mato(p, L - 6, L - .6, -26, -1, 5, 72); planta(p, 'ligustro', 6.2, -17, .9, 1); planta(p, 'ligustro', 3.0, -24, 1.1, 1)
def ultimacasa(p): # aérea: casa pequena alaranjada antes do terreno arborizado; sem fachada
    L, D = p.L, p.D; c = 0xd3dbd2; m = 0xe6e4dc; corpo(p, 0, L, -D, 0, 2.85, c, [J(1.0, .9, 1.7, 1.2, n=2, cq=m), dict(t='o', x=3.6, y=.02, w=4.2, h=2.35, d=1.7, fc=c, piso=0x9a6452, vs=[P_(4.4, .95, pc=m), J(6.0, .9, 1.4, 1.2, n=2, cq=m)]), J(9.2, .9, 1.7, 1.2, n=2, cq=m)], [J(3, 1, 1.4, 1.1, n=2), J(8, 1, 1.4, 1.1, n=2)], [J(4, 1, 1.4, 1.1, n=2)], [P_(4, .85)]); quatro_aguas(p, 0, L, -D, 0, 2.9, 1.7, .6, 0xb4aea0); pilar(p, 5.7, -.13, 2.35, 0xe8e8e2, .1); caixadagua(p, 2.0, 0, -D - 1.4, .7, 1.1) if 0 else None; solido(p, 0, L, -D, 0, -1, 3)
def frenteultima(p): L = p.L; mureta(p, 0, 9.2, .5, 0xa89c8a, 'pedra'); grade_(p, 0, 9.2, .55, 1.2, 0xdfe0db, -.07, .14, 'v', 2.3); portao_(p, 9.35, 12.5, 1.2, 0xdfe0db, 2, -.07, .14); solido(p, 0, 9.2, -.2, 0, -1, 1.2); tapete(p, 0, 9.2, -2.4, -.2, 'grama', 0xffffff, .05); tapete(p, 9.2, L, -14, .1, 'concreto', 0xa39a8b, .04, 3); canteiro(p, .4, 8.8, -1.5, -.7, 6, 81, .2)
def bosque(p): # aérea: terreno de esquina arborizado, cercado de mourão e tela
    L = p.L; moirao(p, 0, L, 1.3); solido(p, 0, L, -.1, .1, -1, 1.2); tapete(p, 0, L, -34, -.05, 'grama', 0xffffff, .09, 3)
    for t, x, z, s in (('mata2', 5, -9, .85), ('platano', 11.5, -6.5, .8), ('ligustro', 18.5, -4.6, 1.15), ('mata2', 21, -14, .9), ('figueira', 13, -19, .7), ('ligustro', 3.4, -18, 1.2), ('bana', 8.6, -13.5, 1), ('bana', 9.8, -14.6, .9), ('jeriva', 23.4, -8.4, .9), ('mata2', 6, -27, .8), ('platano', 19.6, -26, .8)): planta(p, t, x, z, s, 1)
    mato(p, .5, L - .5, -3, -.4, 16, 91, ('tufo', 'tufo', 'samambaia', 'touceira'))
def galpaozinho(c, t, mt='fibro', h=2.4, m='reboco'):
    def f(p): L, D = p.L, p.D; corpo(p, 0, L, -D, 0, h, c, [P_(.6, .85, 2.0, pc=0x7d7468)], (), (), (), mat=m); duas_aguas(p, 0, L, -D, 0, h, .7, .3, t, mt, parede_=c, frente=int(D > L)); solido(p, 0, L, -D, 0, -1, h)
    return f
def tijolofundos(p): # captura 61 (canto): telhado alaranjado atrás do sobrado; sem fachada
    galpaozinho(0xddd6c6, 0xa2a69c, 'telha', 2.8)(p)
def calcada(cor, larg, faixas=()): # piso de cimento claro sem faixa tátil (a captura 16 não mostra faixa vermelha neste trecho), com remendos
    def f(p):
        L = p.L; tapete(p, 0, L, -larg, -.16, 'concreto', cor, .255, 1.8)
        for a, b, m, c in faixas: 
            if b <= L: tapete(p, a, b, -larg, -.16, m, c, .262, 1.8)
    return f
P = R.poe
# o sobrado branco atrás do banco e a casa dos fundos ficam na quadra da Nicolau
P('muro bosque', 'e', 26.6, 40.2, 6.2, 16, murobosque, cola=1)
P('casa capri', 'e', 41.2, 52, 8.6, 17.6, casacapri); P('frente capri', 'e', 40.4, 52.6, 6.35, 2, frentecapri, cola=1); P('telha vermelha', 'e', 53.8, 65.8, 11.4, 13.4, telhavermelha); P('frente vermelha', 'e', 52.8, 66.4, 6.45, 4, frentevermelha, cola=1)
P('tres pisos', 'e', 67.6, 80.8, 8.6, 18.6, trespisos); P('frente tres', 'e', 66.8, 80.9, 6.5, 2, frentetres, cola=1); P('lote patio', 'e', 81.0, 91.4, 6.55, 26, lotepatio, cola=1); P('casa pequena', 'e', 84.4, 90.2, 20.6, 9.6, casapequena); P('casa sombra', 'e', 91.8, 96.2, 22.6, 11, casasombra)
P('canteiro obra', 'e', 91.5, 118.2, 6.75, 39, canteiroobra, cola=1); P('conteiner', 'e', 107.6, 113.6, 8.0, 2.5, conteiner); P('obra xv', 'e', 91, 119, 46, 20, obra)
P('lote fundo', 'e', 118.6, 135.0, 6.9, 14, lotefundo, cola=1); P('casa longa', 'e', 124.2, 134.4, 21, 15.4, casalonga); P('rancho', 'e', 116.8, 123.6, 27.2, 8.4, rancho); P('casa marrom', 'e', 135.8, 144.2, 9.0, 9.6, casamarrom); P('frente marrom', 'e', 135.2, 152.4, 6.95, 2, frentemarrom, cola=1); P('edicula', 'e', 147.4, 151.8, 14.6, 5, edicula)
P('casa esquina', 'e', 152.9, 160.6, 10.4, 8.6, casaesquina); P('esquina verde', 'e', 152.6, 164.0, 6.95, 3, esquinaverde, cola=1); G.poe('cinza', 'e', 22.8, 39.4, 11.6, 20, cinza); G.poe('patio germano', 'e', 19.6, 40.6, 4.8, 7, patiogermano, cola=1)
P('terreno esquina', 'd', 5.0, 27.4, 6.4, 18, terrenoesquina, cola=1); P('muro terreno', 'd', 5.4, 22.6, 24.7, 1, murofundo, cola=1); P('casa beje', 'd', 28.0, 37.2, 8.4, 14.2, casabeje); P('frente beje', 'd', 27.6, 38.2, 6.4, 2, frentebeje, cola=1)
P('telha vinho', 'd', 39.4, 54.2, 8.2, 17.4, telhavinho); P('frente vinho', 'd', 38.6, 54.6, 6.4, 2, frentevinho, cola=1); P('laranja', 'd', 55.8, 69.4, 11.2, 14.6, laranja); P('frente laranja', 'd', 55.0, 69.8, 6.3, 5, frentelaranja, cola=1)
P('telha musgo', 'd', 70.6, 80.6, 10.4, 22, telhamusgo); P('frente musgo', 'd', 70.2, 80.8, 6.2, 4, frentemusgo, cola=1); P('fibro cinza', 'd', 81.4, 94.6, 10.4, 17, fibrocinza); P('frente fibro', 'd', 81.2, 95.0, 6.1, 4, frentefibro, cola=1); P('abrigo fibro', 'd', 84.6, 91.4, 6.5, 3.5, abrigofibro, cola=1)
P('lote murado', 'd', 95.2, 122.2, 6.05, 30, lotemurado, cola=1); P('ultima casa', 'd', 123.4, 134.8, 8.8, 12, ultimacasa); P('frente ultima', 'd', 122.4, 136.6, 5.9, 2, frenteultima, cola=1); P('bosque', 'd', 137.0, 162.6, 5.9, 34, bosque, cola=1)
P('galpao a', 'd', 55.4, 66.6, 27.2, 3.2, galpaozinho(0xcfcac0, 0xa9aaa4)); P('galpao b', 'd', 38.6, 43.8, 33.0, 5, galpaozinho(0xc7b8a2, 0x86685f)); P('galpao c', 'd', 78.6, 84.4, 32.4, 3.6, galpaozinho(0xb7a694, 0x9a9c98, 'fibro', 2.3, 'tijolo')); P('galpao d', 'd', 86.2, 90.2, 34.4, 6, galpaozinho(0xd4d0c4, 0x7e625a)); P('fundos sobrado', 'd', 24.4, 34.6, 29.4, 9, tijolofundos); P('galpao e', 'e', 50.4, 55.4, 31.2, 5, galpaozinho(0xbdb4a2, 0x9b9d99))
eixo = lambda s: -.6 + 1.55 * (s - 12) / 149 # o eixo da rua no jogo não é bem reto: a calçada acompanha
for a, b, c, fx in ((27, 52, 0xa39c8e, ((11, 14, 'ladrilho', 0x98938a),)), (52, 81, 0x9f988b, ((15, 29, 'ladrilho', 0xa59d92),)), (81, 107, 0xb0a28e, ((0, 3.2, 'concreto', 0xb79c88),)), (107, 135, 0xb3a68f, ((12, 15, 'concreto', 0x9d9587),)), (135, 163, 0xa79e8e, ())): P(f'calcada ne {a}', 'e', a, b, eixo((a + b) / 2) + 4.4, 1.87, calcada(c, 1.87, fx), cola=1)
for a, b, c, fx in ((6, 28, 0xa8a093, ()), (28, 55, 0x9d968a, ((11, 14, 'ladrilho', 0xa08c7e),)), (55, 81, 0xb0a28f, ((11, 14.6, 'concreto', 0xbba98f),)), (81, 109, 0xb8a88c, ((14, 27, 'concreto', 0xada08a),)), (109, 136, 0xaa9f8d, ()), (136, 163, 0x99928a, ())): P(f'calcada so {a}', 'd', a, b, 4.4 - eixo((a + b) / 2), 1.82, calcada(c, 1.82, fx), cola=1)
OBRAS = R.obras + G.obras
