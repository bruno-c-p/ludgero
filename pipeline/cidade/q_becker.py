# Rua Álvaro Becker, da 12 de Junho até a Pedro Auling, pela ficha becker (Street View de junho de 2025) e a vista aérea.
# As quatro esquinas já são de junhonw2, trombo e auling: aqui entra o miolo. s em metros a partir da 12 de Junho; lado 'e' tem x = s - s0, lado 'd' tem x = s1 - s.
from leve import *
from q_wessler import carro
from q_teofana1 import cipreste
from q_anawessler import vidros
from q_junhosul import tronco
from q_nicolau import fuscavelho
from q_auling import antenao
from q_junhonw2 import tela
from q_trombo import seco, capim, alto, gradil, sebe
COMUM = 1
TIRA = [[-132.5, -275.1], [-122.6, -264.5], [-156.2, -297.9], [-166.5, -308.4], [-175.2, -205.6], [-201.7, -188.4], [-220.8, -228.1], [-230.0, -240.3], [-230.5, -218.0], [-246.9, -232.7]]
A, B = np.array([-115, -327.]), np.array([-254, -165.]); d_ = nz(B - A); n_ = np.array([d_[1], -d_[0]]); no = lambda s, o: A + d_ * s + n_ * o
R1, R2 = Rua(no(0, .1), no(88.6, 1.9)), Rua(no(111.5, .4), no(201.3, -1.0)); OBRAS = [] # o eixo dobra no cruzamento: cada trecho tem a sua reta
def P(nome, lado, s0, s1, o, D, fn, **k):
    r, k0 = (R1, 0) if s1 < 95 else (R2, 111.5); r.obras.clear(); r.poe(nome, lado, s0 - k0, s1 - k0, o, D, fn, **k); OBRAS.extend(r.obras)
BR_, CZ = 0xe5e3dd, 0xa3a7a8
def VF(x, y, w, h, c=0x6a4632): return dict(t='l', x=x, y=y, w=w, h=h, cq=c, d=.05) # folha de veneziana
def jm(x, y, w, h, c=0x6a4632): return [VF(x, y, w * .27, h, c), J(x + w * .27, y, w * .46, h, n=2, cq=c, fino=1), VF(x + w * .73, y, w * .27, h, c)]
def murob(p, x0, x1, h, c, mt='reboco', capa=None, **k): mureta(p, x0, x1, h, c, mt, capa=capa or c, passo=2.7, **k); solido(p, x0, x1, -.16, 0, -1, h)
def leque(p, x, y, z, k=1., n=34, sem=2, c=0x66772f): # palmeira-leque: folhas redondas franjadas em volta da copa e um pouco de palha seca embaixo
    def folha_(c_, seca=0):
        def f():
            a = np.linspace(-2.3, 2.3, 16); V = [(0, 0, .75)] + [(math.sin(t) * .55 * q, .03 - .07 * abs(t) - .05 * (i % 2), .75 + math.cos(t) * .55 * q) for i, t in enumerate(a) for q in [1 if i % 2 else .62]]; F = [(0, i, i + 1) for i in range(1, len(a))]; p.mat('liso', c_)
            for u, G in ((0, F), (-.02, [g[::-1] for g in F])): p._p([(q, w + u, e) for q, w, e in V], [(0, 1, .05)] * len(V), [(q, e) for q, _, e in V], G)
            p.mat('casca', 0x9aa368); p.cx(-.012, .012, -.03, 0, 0, .78, 0, 'tb')
        return f
    r = np.random.default_rng(sem)
    for i in range(n):
        s_ = i >= n - 4; e = 1.35 - 2.0 * i / n; q = i * 2.4; s = k * float(r.uniform(.85, 1.15)) * (.75 if s_ else 1); ce, se = math.cos(e), math.sin(e); X = np.eye(4); X[:3, :3] = np.array([[1, 0, 0], [0, ce, se], [0, -se, ce]]) * s; p.peca(('leq', c, s_), x, y, z, folha_(0xa98f62 if s_ else c), mv(0, 0, 0, q) @ X)
# ================= lado e =================
def patioe1(p): # brita do pátio de carros velhos: palanques de concreto com arame, o fusca vermelho e o furgão
    L = p.L; tapete(p, 0, L, -5.6, 0, 'concreto', 0xa39d90, -.07, 3); capim(p, .3, L - .3, -.5, .1, 12, 4, (.4, .8)); capim(p, .5, L - .4, -5.4, -4.6, 7, 5, (.6, 1.)); carro(p, 5.0, -3.6, .12, 0xc9c6ba, 1, -.05)
    with p.em(mv(1.0, -.05, -4.3, .06)): fuscavelho(p)
def cercae1(p): # cerca de arame em palanques de concreto
    L = p.L; k = max(1, round(L / 2.4)); w = L / k
    def f(): p.mat('concreto', 0xb3aea2); p.cx(-.06, .06, -.5, 1.45, -.06, .06, 0, 'b')
    [p.peca(('pal',), min(L - .07, max(.07, i * w)), 0, 0, f) for i in range(k + 1)]
    def g(): p.mat('zinco', 0x858a87); [p.cx(0, 1, y - .006, y + .006, -.006, .006, 0, 'ed') for y in (.25, .55, .85, 1.12, 1.36)]
    [p.peca(('ara',), i * w, 0, .07, g, np.diag([w, 1, 1, 1.])) for i in range(k)]; solido(p, 0, L, -.08, .08, -1, 1.4)
def casae2(p): # casa branca térrea larga de telhado cinza, garagem na direita
    L, D = p.L, p.D; g = L - 5.0; p.mat('concreto', 0xb7b2a6); p.cx(-.15, L + .1, -1.4, .14, -D, .15)
    with p.em(mv(0, .14, 0)):
        corpo(p, 0, g, -D, 0, 3.0, BR_, [J(1.2, .95, 2.0, 1.25, n=4, cq=0x5c6163, fino=1), dict(t='o', x=4.6, y=.02, w=4.2, h=2.5, d=1.7, fc=0xd6d4cd, piso=0xb3a593, vs=[P_(5.0, 1.0, 2.15, pc=0x5e4433), J(6.5, .6, 1.9, 1.6, n=2, cq=0x5c6163, fino=1)]), J(10.4, .95, 2.0, 1.25, n=4, cq=0x5c6163, fino=1)], [], [J(3, 1, 1.4, 1.1, n=2, fino=1), J(8, 1, 1.4, 1.1, n=2, fino=1)], [J(3, 1, 1.4, 1.1, n=2, fino=1), J(9, 1, 1.4, 1.1, n=2, fino=1)], suj=.4)
        quatro_aguas(p, 0, g, -D, 0, 3.05, 1.8, .7, 0x9ea2a2, 'fibro', 0xe3e1da)
        corpo(p, g, L, -D + 2.4, -.7, 2.75, 0xdedcd5, [R_(g * 0 + .55, 3.6, 2.35, pc=0xdfe0dd)], [J(4, 1, 1.3, 1.1, n=2, fino=1)], suj=.4); telha(p, (g + .72, 2.98, -.2), (L + .4, 2.98, -.2), (L + .4, 3.5, -D + 2), (g + .72, 3.5, -D + 2), 0x9ea2a2, 'fibro'); fx(p, 0xe3e1da, g, L + .1, 2.72, 2.98, -.72, -.5, t='b')
        [fx(p, BR_, x, x + .2, .02, 2.5, -.22, -.02, mt='reboco', t='bc') for x in (4.6, 8.6)]; split(p, 13.2, 2.1, 0)
    solido(p, 0, g, -D, 0, -1, 3.3); solido(p, g, L, -D + 2.4, -.7, -1, 3)
def edicula(p): # telheiro escuro do fundo (aérea)
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.5, 0xcfcbc0, [P_(1.2, .9, 2.05, pc=0x7d7f7c), J(3.4, 1, 1.3, 1, n=2, fino=1)], suj=.8); telha(p, (-.4, 2.6, .5), (L + .4, 2.6, .5), (L + .4, 3.1, -D - .3), (-.4, 3.1, -D - .3), 0x86857f, 'fibro'); solido(p, 0, L, -D, 0, -1, 2.8)
def frentee2(p): # gradil preto de 1,2 m, duas palmeiras-leque de tronco caiado, coqueiro na divisa esquerda, entrada de cimento na direita
    L = p.L; k = 0x1d1f21; a, b = L - 5.8, L - 1.3; [(mureta(p, u, v, .18, 0xd3d1ca, passo=2.7), gradil(p, u + .05, v - .05, .24, 1.2, k, -.07, .14, .012), solido(p, u, v, -.15, 0, -1, 1.2)) for u, v in ((0, a), (b, L))]
    gradil(p, a + .06, b - .06, .07, 1.2, k, -.05, .14, .012); solido(p, a, b, -.12, 0, -1, 1.2); tapete(p, a - .1, L, -10.4, .05, 'concreto', 0xb0aca1, -.055, 3); seco(p, .1, a - .1, -10, -.15, 0xffffff, 'grama', -.075); tapete(p, 6.0, 7.4, -10.2, -.2, 'concreto', 0xb5b0a4, -.06, 3)
    for x, z, h, i in ((3.9, -3.0, 3.6, 2), (9.6, -3.4, 3.1, 5)): tronco(p, x, z, h, .17); p.mat('caiado', 0xe9e8e3); p.tubo([(x, -.2, z), (x + .02, 1.15, z)], .215, 9); leque(p, x, h - .05, z, 1.15, 34, i)
    planta(p, 'jeriva', .9, -2.2, .95, 1); [planta(p, t, x, z, s) for t, x, z, s in (('vasocapim', 5.4, -1.2, 1.1), ('azaleia', 8.0, -1.1, 1.3), ('hortensia', 11.6, -1.2, 1.2), ('buxinho', 13.4, -1.2, 1.3), ('azaleia', 2.4, -1.1, 1.2))]
def curvas(p): # casa moderna de linhas curvas: corpo branco redondo de dois pisos, corpo cinza recuado de canto redondo, janelas curvas de cortina vermelha, chaminé de tijolo
    L, D = p.L, p.D; r = 4.6; T, U = 8.0, 7.5; q = [(r - r * math.cos(t), -r + r * math.sin(t)) for t in np.linspace(0, math.pi / 2, 15)]; e = L - 1.6; z1 = -.85
    C1 = [(0, -D)] + q + [(6.6, 0)] + [(6.6 + .85 * math.sin(t), -.85 + .85 * math.cos(t)) for t in np.linspace(.4, math.pi / 2, 5)]; C2 = [(7.45, z1)] + [(e + 1.6 * math.sin(t), z1 - 1.6 + 1.6 * math.cos(t)) for t in np.linspace(0, math.pi / 2, 7)] + [(L, -D)]; f = 0xe8e7e3
    p.mat('reboco', f, 7, 9, 99); p.corre([(0, p.low), (0, T)], C1, 0, lisocam=1); p.mat('reboco', CZ, 7, 9, 99); p.corre([(0, p.low), (0, U)], C2, 0, lisocam=1)
    p.mat('reboco', f, 7, 9, 99); p.quad((L, p.low, -D), (0, p.low, -D), (0, U, -D), (L, U, -D)); p.quad((7.45, U - .4, z1), (7.45, U - .4, -D), (7.45, T, -D), (7.45, T, z1)); p.quad((7.4, U, -D), (0, U, -D), (0, T, -D), (7.4, T, -D))
    def aba(C, y0, y1, o, c): p.mat('reboco', c, 7); p.corre([(0, y0), (o, y0), (o, y1), (0, y1)], C, 0, lisocam=1)
    aba(C1, 3.45, 3.85, .1, 0x8d9294); aba(C1, T - .3, T, .16, 0x8d9294); aba(C2, 3.45, 3.85, .1, f); aba(C2, U - .3, U, .12, f)
    for C, y in ((C1, T - .3), (C2 + [(7.45, -D)], U - .3)): V = [tuple(v) for v in C]; V = V + ([(7.45, -D)] if C is C1 else []); p.mat('concreto', 0x9b9890); F = orelhas(V); a = np.array(V); cr = lambda f_: (a[f_[1]] - a[f_[0]])[0] * (a[f_[2]] - a[f_[0]])[1] - (a[f_[1]] - a[f_[0]])[1] * (a[f_[2]] - a[f_[0]])[0]; p._p([(x, y, z) for x, z in V], [(0, 1, 0)] * len(V), V, [f_ if cr(f_) < 0 else f_[::-1] for f_ in F])
    def jc(C, y0, y1): # janela que acompanha a curva: vidro, cortina vermelha dos lados e montantes
        O = [np.array(v) for v in C]; m = len(O) - 1
        for i, (a, b) in enumerate(zip(O, O[1:])):
            w = float(np.linalg.norm(b - a))
            with p.em(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))):
                p.mat('vidro', 0xffffff, 41.5, w, y1 - y0); p.quad((0, y0, .03), (w, y0, .03), (w, y1, .03), (0, y1, .03)); p.mat('alu', 0xd9dbda); [p.cx(*u, .02, .09, 0, 't') for u in ((0, w, y0 - .06, y0), (0, w, y1, y1 + .06), (0, .04, y0, y1))]
                if i in (0, m - 1) or m > 6 and i == m // 2: g, h = (.05, min(w - .03, .6)) if i == 0 else (max(.05, w - .55), w - .03); p.mat('liso', 0x6e2022); p.quad((g, y0, .042), (h, y0, .042), (h, y1, .042), (g, y1, .042)); p.mat('liso', 0x581718); [p.cx(x, x + .05, y0, y1, .042, .055, 0, 'tcb') for x in np.arange(g + .07, h - .05, .15)]
        a, b = O[-2], O[-1]; w = float(np.linalg.norm(b - a))
        with p.em(mv(b[0], 0, b[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))): p.mat('alu', 0xd9dbda); p.cx(-.04, 0, y0, y1, .02, .09, 0, 't')
    jc(C1[6:17], .75, 2.65); jc(C1[6:17], 4.7, 6.5); jc(C2[1:6], 4.6, 6.2); p.mat('madeira', 0x5a4030); p.cx(7.75, 8.75, .05, 2.3, z1, z1 + .06, 0, 't'); p.mat('concreto', 0xb7b2a6); p.cx(7.5, 9.0, -1.2, .05, z1, z1 + .8, 0, 'b')
    p.mat('tijolo', 0x7d5b4b); p.cx(8.3, 9.4, U - .4, 9.9, -3.6, -2.7, 0, 'b'); p.mat('concreto', 0xb7b2a6); p.cx(8.2, 9.5, 9.9, 10.02, -3.7, -2.6); solido(p, 0, L, -D, z1, -1, U); solido(p, 1.4, 6.9, z1, 0, -1, U)
def frentee5(p): # grade e portão brancos; depois parede branca lisa com pórtico, porta de vidro fosco e painel de pedra com cerca-viva
    L = p.L; w = 0xe9e9e6; a, b, c = 4.6, 9.4, 11.4; mureta(p, 0, a, .4, BR_, passo=2.3); gradil(p, .05, a - .05, .46, 1.7, w, -.07, .13, .014); solido(p, 0, a, -.15, 0, -1, 1.7); gradil(p, a + .1, c - .1, .07, 1.75, w, -.05, .13, .014); solido(p, a, c, -.12, 0, -1, 1.75)
    [fx(p, BR_, x - .16, x + .16, -.5, 1.95, -.24, .06, mt='reboco', t='b') for x in (a, c)]; tapete(p, a, c, -1.9, .02, 'concreto', 0xb0aca2, -.05, 2.5); tapete(p, 0, a, -1.9, -.1, 'grama', 0xffffff, -.06, 2.5); canteiro(p, .3, a - .3, -1.5, -.5, 4, 7, .2, ('azaleia', 'vasocapim', 'buxinho'))
    x0, x1, x2 = 15.6, 18.2, 22.0; [(murob(p, u, v, 2.5, 0xe6e5e1)) for u, v in ((c + .1, x0), (x2, L))]
    [fx(p, 0xe9e8e4, x, x + .3, -.5, 2.9, -.45, .12, mt='reboco', t='b') for x in (x0, x1 - .3)]; fx(p, 0xe9e8e4, x0 - .15, x1 + .15, 2.75, 3.05, -.6, .2, mt='reboco'); fx(p, 0xb7bcbb, x0 + .3, x1 - .3, -.3, 2.75, -.3, -.24); p.mat('tijovidro', 0xcfdadb); p.quad((x0 + .4, .1, -.225), (x1 - .4, .1, -.225), (x1 - .4, 2.6, -.225), (x0 + .4, 2.6, -.225)); [fx(p, 0xd7dad9, x - .025, x + .025, .05, 2.7, -.23, -.19) for x in (x0 + .36, (x0 + x1) / 2, x1 - .36)]; p.mat('zinco', 0xb9bbbd); p.cx((x0 + x1) / 2 + .08, (x0 + x1) / 2 + .11, .8, 1.5, -.19, -.14); solido(p, x0, x1, -.45, .1, -1, 2.9)
    p.mat('pedra', 0x9c9486, 3); p.cx(x1, x2, -.5, 2.2, -.2, .04, 0, 'b'); solido(p, x1, x2, -1.0, .04, -1, 2.6); sebe(p, x1 + .1, x2 - .1, -.65, 2.75, .42, 0x4d6630)
def piscina(p): # aérea: piscina redonda no meio do quintal, com deque de pedra clara e coqueiros
    cx, cz, r = 6.6, -7.6, 4.1; a = np.linspace(0, 2 * math.pi, 23); an = lambda q, y: [(cx + q * math.cos(t), y, cz - q * math.sin(t)) for t in a]; F = [(0, i, i + 1) for i in range(1, 23)]
    for q, y, mt, c in ((r + 1.4, .05, 'concreto', 0xc9bfa9), (r, .075, 'ladrilho', 0x3f8fb4)): V = [(cx, y, cz)] + an(q, y); p.mat(mt, c); p._p(V, [(0, 1, 0)] * 24, [(x, -z) for x, _, z in V], F)
    p.mat('liso', 0xe3e0d8); p.fita(np.array([[(cx + q * math.cos(t), y, cz - q * math.sin(t)) for q, y in ((r + .22, .06), (r + .18, .13), (r, .13), (r - .02, .07))] for t in a]), a * r, [0, .1, .3, .4]); seco(p, .2, p.L - .2, -14, -.4, 0xffffff, 'grama', -.02)
    [planta(p, t, x, z, s, 1) for t, x, z, s in (('jeriva', 1.3, -3.4, .9), ('jeriva', 11.8, -12.6, .8), ('ligustro', 11.6, -2.2, .7))]
def casae6(p): # casa clara de laje: corpo da frente baixo com varanda, corpo de trás mais alto
    L, D = p.L, p.D; c = 0xe3e0d8; g = 0x6b7072; corpo(p, 0, L, -6.0, 0, 3.4, c, [J(.8, .5, 2.4, 2.1, n=3, cq=g, fino=1), dict(t='o', x=4.4, y=.02, w=5.4, h=2.7, d=1.9, fc=0xcbc6ba, piso=0xb5a995, vs=[P_(4.8, 1.1, 2.2, pc=0x6a4a36), J(6.6, .1, 2.8, 2.3, n=3, cq=g, fino=1, ps=0)]), J(11.0, .95, 2.0, 1.3, n=2, cq=g, fino=1)], [J(2, 1, 1.6, 1.2, n=2, cq=g, fino=1)], [J(2, 1, 1.6, 1.2, n=2, cq=g, fino=1)], suj=.3); platibanda(p, 0, L, -6.0, 0, 3.4, .35, 0x8f9596)
    corpo(p, 2.2, L, -D, -6.0, 4.3, 0xd3cfc5, [], [J(2, 1, 1.6, 1.2, n=2, cq=g, fino=1)], [J(3, 1, 1.6, 1.2, n=2, cq=g, fino=1)], [J(3, 1, 1.6, 1.2, n=2, cq=g, fino=1), J(8, 1, 1.6, 1.2, n=2, cq=g, fino=1)], suj=.3); quatro_aguas(p, 2.2, L, -D, -6.0, 4.35, .9, .4, 0x83888a, 'fibro', c, 0); solido(p, 0, L, -6, 0, -1, 3.7); solido(p, 2.2, L, -D, -6, -1, 4.5); fx(p, 0xb7b2a6, 4.2, 10, -.6, .02, 0, 1.2, mt='concreto', t='b')
def frentee6(p): # fechamento de vidro de moldura branca, gramado, grupo de ciprestes e o caminho claro da garagem (aérea)
    L = p.L; w = 0xe9e9e6; a, b = 11.6, 16.0
    for u, v in ((0, a), (b, L)): mureta(p, u, v, .25, 0xe2e1dc, passo=2.7); vidros(p, u + .05, v - .05, .3, 1.75, c=w, post=1.5); p.mat('liso', w); p.cx(u, v, 1.74, 1.82, -.12, -.02)
    [fx(p, 0xe6e5e1, x - .15, x + .15, -.5, 2.0, -.24, .05, mt='reboco', t='b') for x in (.15, a, b, L - .15)]; vidros(p, a + .2, b - .2, .1, 1.7, -.06, w, 1.0); seco(p, .2, a, -9.6, -.2, 0xffffff, 'grama', -.075); seco(p, b, L - .1, -1.7, -.2, 0xffffff, 'grama', -.075); tapete(p, a, b, -1.7, .02, 'concreto', 0xc9c0a8, -.05, 2.5); p.mat('concreto', 0xc9c0a8); p.quad((a + .2, -.045, -1.7), (b - .2, -.045, -1.7), (11.5, -.045, -9.6), (9.0, -.045, -9.6))
    [cipreste(p, x, z, h, r) for x, z, h, r in ((2.0, -2.2, 6.2, .8), (3.5, -2.9, 7.0, .85), (5.0, -2.1, 6.2, .8), (4.2, -4.2, 7.0, .85))]; [planta(p, t, x, z, s) for t, x, z, s in (('buxinho', 7.2, -1.1, 1.2), ('azaleia', 8.6, -1.2, 1.2), ('vasocapim', 10.3, -1.0, 1.1), ('buxinho', 18.5, -1.1, 1.3), ('buxinho', 21.4, -1.1, 1.3), ('azaleia', 24.4, -1.1, 1.4))]
def pontae7(p): # começo do muro da casa de frontão: mureta roxo-amarronzada com tábuas brancas, ravenalas e a palmeira-imperial
    L = p.L; murob(p, 0, L, .6, 0x6d5058); [fx(p, 0xe6e4de, .06, L - .06, y, y + .14, -.1, -.06, mt='madeira') for y in (.72, .94, 1.16)]; [fx(p, 0xe6e4de, x - .04, x + .04, .6, 1.34, -.14, -.06, mt='madeira', t='b') for x in (.1, L - .1)]; solido(p, 0, L, -.16, 0, -1, 1.35); planta(p, 'bana', .75, -1.0, .9, 1); planta(p, 'bana', 1.4, -1.5, .8, 1); planta(p, 'palm', 1.2, -2.9, 1.3, 1)
def telheiroe(p): # fundo do terreno murado: casa baixa de telha laranja que a aérea mostra
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.7, 0xd8d1c1, [J(1.0, 1, 1.3, 1.1, n=2, fino=1), P_(3.4, .9)], [J(2, 1, 1.2, 1.1, n=2, fino=1)], [J(2, 1, 1.2, 1.1, n=2, fino=1)]); duas_aguas(p, 0, L, -D, 0, 2.7, 1.4, .5, 0xffffff, frente=0, parede_=0xd8d1c1); solido(p, 0, L, -D, 0, -1, 3)
# ================= lado d =================
def rancho(p): # rancho velho de tábuas escuras, telha marrom, metade aberta; barco encostado
    L, D = p.L, p.D; m = 0x6f6154; a = 8.2
    for x in np.linspace(.1, L - .1, 7): p.mat('madeira', 0x5b4e42); p.cx(x - .09, x + .09, -.8, 2.7, -.1, .08, 0, 'b')
    def tab(x0, x1, y1=2.7): 
        n = round((x1 - x0) / .28); w = (x1 - x0) / n; g = np.random.default_rng(int(x1 * 10))
        for i in range(n): k = int(g.integers(-9, 10)); p.mat('madeira', m + k * 0x010101); p.quad((x0 + i * w + .012, -.3, .0), (x0 + (i + 1) * w - .012, -.3, 0), (x0 + (i + 1) * w - .012, y1 - float(g.uniform(0, .06)), 0), (x0 + i * w + .012, y1, 0))
        p.mat('madeira', 0x2e2823); p.quad((x0, -.3, -.02), (x1, -.3, -.02), (x1, y1, -.02), (x0, y1, -.02))
    tab(0, a - 3.0); tab(a - 1.2, a); p.mat('madeira', 0x4c423a); p.cx(a - 2.95, a - 1.25, .05, 2.4, -.12, -.06); p.cx(0, L, 2.6, 2.78, -.08, .06)
    for q, w in (('d', D), ('e', D), ('f', L)):
        with p.lado(q): tab(0, w)
    with p.em(mv(a, 0, 0, math.pi / 2)): tab(0, D)
    duas_aguas(p, 0, L, -D, 0, 2.75, 1.9, .7, 0x8d7c70, frente=0, parede_=0x5f5347, beira=0x4a3f36); solido(p, 0, a, -D, 0, -1, 3); solido(p, a, L, -D, -D + .3, -1, 3); solido(p, L - .2, L, -D, 0, -1, 3)
    # tralha na parte aberta
    p.mat('madeira', 0x7a6a58); [p.cx(a + 1 + i * .1, a + 4.4 - i * .1, .02 + i * .16, .16 + i * .16, -3.0, -1.6) for i in range(5)]; solido(p, a + 1, a + 4.4, -3, -1.6, -1, .8)
def barco(p, x, z, r): # barquinho de alumínio encostado de pé, inclinado contra a parede
    X = [(0, .1, .42), (.35, .5, .42), (1.0, .62, .4), (2.6, .66, .38), (3.6, .62, .38)]
    with p.em(mv(x, .1, z, r) @ np.array([[0, -1, 0, 0], [1, 0, 0, 0], [0, 0, 1, 0], [0, 0, 0, 1.]]) @ mv(0, 0, 0, .13)):
        for s, c in ((0, 0x7f9496), (1, 0x55645f)): V = np.array([[(3.6 - a, w * math.cos(t), (h - .02 * s) * math.sin(t)) for t in np.linspace(0, math.pi, 7)] for a, w, h in X]); p.mat('alu', c); p.fita(V, [q[0] for q in X], np.arange(7) * .25, inv=s)
        p.mat('alu', 0x5f7274); p.cx(.1, 3.3, -.025, .025, .36, .46); [p.cx(.1, 2.9, y - .02, y + .02, .27, .33) for y in (-.42, .42)]
        p.mat('madeira', 0x84705a); [p.cx(3.6 - a - .1, 3.6 - a + .1, -.55, .55, .0, .04) for a in (1.1, 2.4)]
def patiod2(p): # pátio de terra batida com toras, tijolo na ponta e mato na beira
    L = p.L; seco(p, .1, L - .1, -17.4, .02, 0xb09a72, 'concreto', -.08); capim(p, 4.8, L - .3, -.3, .1, 13, 3, (.4, .8)); capim(p, .4, L - .4, -17, -10, 22, 6, (.5, 1.1))
    c = 0x80604f; mureta(p, .1, 4.6, 1.8, c, 'tijolo', capa=0x9a8d80, passo=2.3); solido(p, .1, 4.6, -.16, 0, -1, 1.8)
    r = np.random.default_rng(4)
    for x, z, a, q in ((8.4, -8.2, .15, 5), (17.2, -10.6, -.2, 4)): # toras
        for i in range(q):
            u = z + (i % 3) * .46 + .23 * (i > 2); y = .13 + .4 * (i > 2); h = float(r.uniform(3.0, 4.2)); k = mv(x, 0, u, a) @ np.array([0, 0, 0, 1.]); e = np.array([math.cos(a), 0, -math.sin(a)]) * h / 2; o = np.array([x, y, u]); p.mat('casca', 0x7b6a58); p.tubo([o - e, o + e], .22, 8); p.mat('madeira', 0xb59a74)
            for s in (-1, 1): t = o + e * s * 1.002; b = np.linspace(0, 2 * math.pi, 9); N = nz(e) * s; W = np.cross([0, 1, 0], N); V = [t] + [t + .22 * (math.cos(f) * W + np.array([0, math.sin(f), 0])) for f in b]; p._p(V, [N] * 10, [(0, 0)] * 10, [(0, j, j + 1) for j in range(1, 9)])
        solido(p, x - 1.9, x + 1.9, z - .3, z + 1.2, -1, .9)
    barco(p, 13.4, -16.75, 0); [planta(p, t, x, z, s, 1) for t, x, z, s in (('mata2', 23.6, -13.2, .75), ('ligustro', 2.0, -13.5, .8), ('mata2', 1.6, -5.4, .6))]
def murod4(p): # último pano do muro caiado do terreno grande, manchado no pé, com a quina que encosta no vizinho
    L = p.L; c = 0xd0cdc4; mureta(p, 0, L, 2.2, c, 'tijolo', capa=0xb9b3a6, passo=2.7); solido(p, 0, L, -.16, 0, -1, 2.2); p.mat('caiado', 0xa59d8f)
    for i, h in enumerate((.35, .22, .42, .28)): x = L * i / 4; p.quad((x, -.3, .006), (x + L / 4, -.3, .006), (x + L / 4, h * .7, .006), (x, h, .006))
    with p.em(mv(L - .02, 0, .95, math.pi / 2)): mureta(p, 0, .95, 2.2, c, 'tijolo', capa=0xb9b3a6)
    solido(p, L - .16, L, 0, .95, -1, 2.2); capim(p, .3, L - .3, .06, .2, 5, 4, (.4, .7)); capim(p, .5, L - .3, -9, -.8, 12, 8, (.8, 1.3), 'touceira'); planta(p, 'mata2', 3.4, -6.5, .6, 1)
def irma(v): # as duas casas irmãs: creme, venezianas marrons, quatro águas marrom; a segunda é espelhada, mais comprida e tem varanda de canto
    def f(p):
        L, D = p.L, p.D; c = 0xe7dcc3 if not v else 0xe3d6ba; p.mat('concreto', 0xb3aa9b); p.cx(-.2, L + .2, -1.4, .2, -D, .2); b = .2
        with p.em(mv(0, b, 0)):
            if not v: F = [*jm(.9, .95, 2.3, 1.2), P_(4.6, 1.0, 2.15, pc=0x5a3a29), *jm(7.0, .95, 2.6, 1.2)]
            else: F = [dict(t='o', x=.3, y=.02, w=4.2, h=2.45, d=1.9, fc=c, piso=0xa5714f, vs=[P_(.8, 1.0, 2.15, pc=0x5a3a29), J(2.3, .95, 1.6, 1.2, n=2, cq=0x6a4632, fino=1)]), *jm(5.6, .95, 2.2, 1.2), VF(8.5, .95, 1.0, 1.2)]
            corpo(p, 0, L, -D, 0, 2.95, c, F, [*jm(2, .95, 2.0, 1.2), J(7, 1, 1.2, 1.1, n=2, cq=0x6a4632, fino=1)], [*jm(2, .95, 2.0, 1.2), J(7, 1, 1.2, 1.1, n=2, cq=0x6a4632, fino=1)], [J(2, 1, 1.4, 1.1, n=2, cq=0x6a4632, fino=1), P_(6.0, .9, pc=0x5a3a29)], suj=.4)
            quatro_aguas(p, 0, L, -D, 0, 3.0, 2.0 if not v else 2.2, .75, 0x9c8172 if not v else 0x8a7468, forro=0x7d5a44 if v else 0xe3dccb)
            if v: [fx(p, 0xefe9da, x, x + .22, .02, 2.45, -.24, -.02, mt='reboco', t='bc') for x in (.3, 4.28)]
            else: telha(p, (4.1, 2.3, .95), (6.1, 2.3, .95), (6.1, 2.75, 0), (4.1, 2.75, 0), 0x9c8172); p.mat('madeira', 0x5a3a29); [p.tubo([(x, 1.7, .02), (x, 2.26, .85)], .035, 4) for x in (4.25, 5.95)]
        p.mat('concreto', 0xa79f91); x = 4.4 if not v else .6; p.cx(x, x + 1.5, -1.2, .06, .2, .6, 0, 'b'); solido(p, 0, L, -D, 0, -1, 3.3)
    return f
def frented56(v): # gradil branco sobre mureta; palmeiras altas na primeira, bambu amarelo na segunda
    def f(p):
        L = p.L; g = 0xe9e8e3; m = 0xe0d8c4 if not v else 0xd9cfb8; a, b = (L - 4.4, L - .5) if not v else (.4, 4.2)
        for u, w in ((0, a), (b, L)): mureta(p, u, w, .5, m, passo=2.5); gradil(p, u + .04, w - .04, .56, 1.35, g, -.07, .14, .014); solido(p, u, w, -.15, 0, -1, 1.35)
        [fx(p, m, x - .15, x + .15, -.5, 1.55, -.22, .05, mt='reboco', t='b') for x in (a, b)]; gradil(p, a + .17, b - .17, .07, 1.4, g, -.05, .14, .014); solido(p, a, b, -.12, 0, -1, 1.4)
        q = -14 if not v else -4.6; tapete(p, a + .1, b - .1, q, .03, 'concreto', 0xb58f74 if not v else 0xaea696, -.05, 3); seco(p, .1 if not v else b, a if not v else L - .1, -4.6, -.15, 0xffffff, 'grama', -.07)
        if not v: tapete(p, 6.6, 8.0, -4.6, -.2, 'concreto', 0xb3aa98, -.055, 2.4); [planta(p, t, x, z, s, k) for t, x, z, s, k in (('palm', 2.2, -2.3, 1.35, 1), ('palm', 5.2, -2.6, 1.2, 1), ('jeriva', 9.7, -2.4, 1.1, 1), ('hortensia', 3.6, -1.1, 1.3, 0), ('azaleia', 9.0, -1.0, 1.3, 0), ('vasocapim', 1.0, -1.0, 1.1, 0))]
        else: bambu(p, L - 2.6, -2.2); tapete(p, 1.0, 2.3, -4.6, -4.2, 'concreto', 0xb3aa98, -.045, 2.4); [planta(p, t, x, z, s, k) for t, x, z, s, k in (('ligustro', 8.4, -2.4, .7, 1), ('azaleia', 5.6, -1.1, 1.3, 0), ('hortensia', 7.0, -1.0, 1.2, 0), ('buxinho', 11.0, -1.1, 1.3, 0), ('mata2', L - 1.4, -9.0, .65, 1))]
    return f
def bambu(p, x, z): # touceira de bambu amarelo: varas de nó marcado que abrem para fora e folhas finas caindo
    g = np.random.default_rng(6)
    for i in range(17):
        a = i * 2.4; r = .12 + .55 * math.sqrt(i / 17); h = float(g.uniform(4.2, 6.6)); b = r * .9 + float(g.uniform(.3, .9)); P0 = [(x + math.cos(a) * (r + b * t * t), h * t - .2 * (t == 0), z + math.sin(a) * (r + b * t * t)) for t in (0, .4, .75, 1)]; p.mat('madeira', (0xe0c255, 0xd2b34a, 0xe8d070)[i % 3]); p.tubo(P0, [.045, .04, .028, .012], 5)
        for j in range(12):
            t = .42 + .58 * j / 12; o = np.array([np.interp(t, (0, .4, .75, 1), [q[k] for q in P0]) for k in range(3)]); w = float(g.uniform(0, 6.28)); e = np.array([math.cos(w), -.35 - .3 * float(g.random()), math.sin(w)]) * float(g.uniform(.6, 1.05)); l = np.array([-math.sin(w), 0, math.cos(w)]) * .11; c = (0x9aa850, 0xb3b75c, 0x7f9647)[j % 3]; p.mat('liso', c)
            for s in (1, -1): V = [o, o + e * .5 + l + [0, .06, 0], o + e, o + e * .5 - l + [0, .06, 0]]; V = [v + np.array([0, .01 * s, 0]) for v in V]; p._p(V if s < 0 else V[::-1], [(0, 1, .1)] * 4, [(0, 0), (.3, .5), (0, 1), (-.3, .5)], [(0, 1, 2), (0, 2, 3)])
    solido(p, x - .5, x + .5, z - .5, z + .5, -1, 4)
def barracaod(p): # galpãozinho comprido de telha nos fundos da segunda casa (aérea)
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.6, 0xd3cab6, [P_(1.0, .9, 2.05, pc=0x6b5848), J(2.6, 1, 1.0, 1, n=2, fino=1)], [J(3, 1, 1.4, 1, n=2, fino=1), J(8, 1, 1.4, 1, n=2, fino=1)], suj=.7); duas_aguas(p, 0, L, -D, 0, 2.6, .9, .45, 0x94796b, parede_=0xd3cab6); solido(p, 0, L, -D, 0, -1, 3)
def garagemd8(p): # garagem velha de concreto cinza
    L, D = p.L, p.D; c = 0x9d9a93; corpo(p, 0, L, -D, 0, 3.0, c, [R_(.6, L - 1.2, 2.35, pc=0x8b8e8c)], [J(2, 1.5, 1.0, .7, n=2, cq=0x7d8080, fino=1)], [], mat='concreto', suj=1.); p.mat('concreto', 0x8a877f); p.cx(-.2, L + .2, 3.0, 3.18, -D - .2, .35); solido(p, 0, L, -D, 0, -1, 3.2)
def terrad8(p): # terreiro de terra e capim entre o bambu e a garagem, aberto para a rua
    L = p.L; seco(p, 0, L, -16, .02, 0xa8946c, 'concreto', -.085); capim(p, .3, L - .3, -15, -6, 22, 11, (.5, 1.1)); capim(p, .3, 2.4, -6, 0, 6, 12, (.4, .8)); [planta(p, t, x, z, s, 1) for t, x, z, s in (('mata2', L - 2.6, -12.5, .7), ('ligustro', L - 1.4, -7.2, .6))]
def frented7(p): # cerca branca de tela soldada, laranjeira grande à esquerda e parabólica
    L = p.L; w = 0xe3e4e0; k = round(L / 2.5); m = L / k; mureta(p, 0, L, .2, 0xd3d0c8, passo=2.5)
    def f():
        p.mat('liso', w); p.cx(-.03, .03, -.1, 1.45, -.03, .03, 0, 'b'); [p.cx(.03, m - .03, y - .012, y + .012, -.01, .01, 0, 'ed') for y in (.28, .82, 1.38)]; [p.cx(.03, m - .03, y - .004, y + .004, -.004, .004, 0, 'edtb') for y in np.arange(.46, 1.36, .18)]; [p.cx(x - .004, x + .004, .28, 1.38, -.004, .004, 0, 'cbt') for x in np.arange(.12, m - .05, .1)]
    [p.peca(('sol', round(m, 3)), i * m, 0, -.07, f) for i in range(k)]; p.mat('liso', w); p.cx(L - .06, L, -.1, 1.45, -.1, -.04, 0, 'b'); solido(p, 0, L, -.14, 0, -1, 1.45); seco(p, .1, L - .1, -3.3, -.15, 0xffffff, 'grama', -.07)
    x, z = 2.0, -1.9; planta(p, 'ligustro', x, z, .9, 1); g = np.random.default_rng(3)
    def lar(): t = np.linspace(0, math.pi, 4); a = np.linspace(0, 2 * math.pi, 6); p.mat('liso', 0xd98a2b); p.fita(np.array([[(.06 * math.sin(v) * math.cos(u), -.06 * math.cos(v), -.06 * math.sin(v) * math.sin(u)) for v in t] for u in a]), a, t)
    for i in range(26): a = float(g.uniform(0, 6.28)); h = float(g.uniform(1.7, 3.1)); r = 1.25 * math.sqrt(max(.1, 1 - ((h - 2.4) / 1.3) ** 2)); p.peca(('lar',), x + r * math.cos(a), h, z + r * math.sin(a), lar)
    antenao(p, L - 2.2, 2.2, -2.0, .8); [planta(p, t, q, -1.0, s) for t, q, s in (('hortensia', 5.4, 1.2), ('azaleia', 7.6, 1.3), ('vasocapim', 9.4, 1.))]
Fe1, Fd1, Fe2, Fd2 = 6.6, 6.35, 7.1, 7.1
P('cerca e1 a', 'e', 9.4, 21.6, Fe1, 1, alto(cercae1), cola=1); P('patio e1', 'e', 25.4, 32.9, Fe1 + .1, 6, alto(patioe1), cola=1); P('cerca e1 b', 'e', 25.4, 33.0, Fe1, 1, alto(cercae1), cola=1)
P('frente e2', 'e', 33.4, 58.6, Fe1, 10.5, alto(frentee2), cola=1); P('casa e2', 'e', 35.4, 57.0, 17.0, 11.5, casae2); P('edicula e2', 'e', 47.0, 55.5, 30.6, 5, edicula)
P('curvas', 'e', 125.6, 137.2, 9.0, 9.4, curvas); P('frente e5', 'e', 124.2, 149.8, Fe2, 2, alto(frentee5), cola=1); P('piscina', 'e', 137.6, 151.2, 9.4, 14, alto(piscina), cola=1)
P('casa e6', 'e', 153.4, 167.4, 17.3, 13, casae6); P('frente e6', 'e', 150.0, 177.3, Fe2, 10, alto(frentee6), cola=1); P('ponta e7', 'e', 177.4, 179.6, Fe2, 3, alto(pontae7), cola=1); P('telheiro e5', 'e', 117.0, 124.8, 29.8, 6.2, telheiroe)
P('rancho', 'd', 38.6, 53.0, 24.2, 9, rancho); P('patio d2', 'd', 33.0, 59.2, Fd1, 17.6, alto(patiod2), cola=1)
P('muro d4', 'd', 124.2, 131.0, Fd2, 9, alto(murod4), cola=1); P('casa d5', 'd', 136.4, 147.4, 12.0, 12, irma(0)); P('frente d5', 'd', 131.1, 148.4, Fd2, 14, alto(frented56(0)), cola=1)
P('casa d6', 'd', 150.0, 160.4, 12.0, 13.2, irma(1)); P('frente d6', 'd', 148.5, 163.6, Fd2, 5, alto(frented56(1)), cola=1); P('fundo d6', 'd', 156.4, 160.6, 27.5, 14, barracaod)
P('terra d8', 'd', 163.7, 176.0, Fd2, 16, alto(terrad8), cola=1); P('garagem d8', 'd', 170.4, 175.2, 12.8, 6, garagemd8); P('frente d7', 'd', 176.2, 190.0, Fd2, 3.4, alto(frented7), cola=1)
