# Rua João Wessler (SC-108) da Rua Princesa Isabel até a Henrique Brunning, pela ficha de fachadas (junho de 2025) e por oito pontos do Street View.
# Lugares em (s, o): s ao longo da reta A->B, o para o lado 'e' (sul) positivo. A rua faz curva: a guia de cada lado sai de guia(s, lado).
from leve import *
A, B = (-436, 220), (-576, 236); R = Rua(A, B); OBRAS = R.obras
TIRA = [[-439.6, 249.1], [-435.5, 239.3], [-458.0, 255.6], [-466.1, 251.0], [-481.9, 260.1], [-494.1, 251.7], [-523.7, 257.8], [-533.7, 256.6], [-570.5, 254.2], [-584.5, 259.2], [-597.9, 264.2], [-538.0, 216.7], [-566.7, 219.3], [-580.2, 215.4], [-584.6, 211.1], [-598.3, 215.7]]
EIXO = ((-1, .1, 5.6), (.4, .3, 5.6), (33.2, 7.8, 5.75), (73.6, 7.3, 5.75), (73.7, 7.3, 5.6), (176.5, -2, 5.6))
def guia(s, k): S, O, M = zip(*EIXO); return float(np.interp(s, S, O)) + k * float(np.interp(s, S, M)) # k = 1 lado sul, -1 lado norte
def livre(nome, a, b, D, fn, **k): # a = ponta esquerda de quem olha a fachada, b = direita, em (s, o)
    q = lambda s, o: [round(float(v), 3) for v in R.A + R.d * s + R.n * o]; OBRAS.append(dict(nome=nome, a=q(*a), b=q(*b), L=math.dist(a, b), D=D, fn=fn, **k))
# ---------- peças desta quadra ----------
def espelho(p, c=0x4a5c68, w=9, h=99): p.tp, p.cor = (14, .7, w, h), hx(c) # vidro escuro que reflete o céu
def plano(p, C, y, cima=1): # tampo ou forro de uma planta qualquer (x, z)
    g = lambda f: (C[f[1]][0] - C[f[0]][0]) * (C[f[2]][1] - C[f[0]][1]) - (C[f[1]][1] - C[f[0]][1]) * (C[f[2]][0] - C[f[0]][0]); F = [f if (g(f) < 0) == bool(cima) else (f[0], f[2], f[1]) for f in orelhas(C)]; p._p([(x, y, z) for x, z in C], [(0, 1 if cima else -1, 0)] * len(C), C, F)
def bojo(x0, x1, b, r, n=5, z0=0, esq=1, dir=1): # planta de volume saliente com canto redondo
    a = [i * math.pi / 2 / n for i in range(n + 1)]; E = [(x0 + r - r * math.cos(t), b - r + r * math.sin(t)) for t in a] if esq else [(x0, b)]; D = [(x1 - r + r * math.sin(t), b - r + r * math.cos(t)) for t in a] if dir else [(x1, b)]; return [(x0, z0)] + E + D + [(x1, z0)]
def corrida(p, C, y0, y1, fora=0): p.corre([(fora, y0), (fora, y1)], C, 0, 1, lisocam=1)
def volume(p, C, y0, y1, c, mt='reboco', cima=1, baixo=1): p.mat(mt, c, 3, 9, 99); corrida(p, C, y0, y1); cima and plano(p, C, y1); baixo and plano(p, C, y0, 0)
def ripado(p, x0, x1, y0, y1, z, c, passo=.14): # painel de ripas de madeira deitadas
    p.mat('madeira', c); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)); p.mat('madeira', 0x4a3020); [p.quad((x0, y, z + .006), (x1, y, z + .006), (x1, y + .02, z + .006), (x0, y + .02, z + .006)) for y in np.arange(y0 + passo, y1, passo)]
def pedrao(p, x, z, r, k=0): # pedra solta de canteiro
    def f():
        g = np.random.default_rng(k); n, m = 6, 4; q = g.uniform(.75, 1.15, (n + 1, m)); q[-1] = q[0]; p.mat('granito', [0x8f7059, 0x7a6353, 0x9c8168][k], 5); p.fita(np.array([[(q[i, j] * math.cos(a) * w, y, -q[i, j] * math.sin(a) * w) for j, (w, y) in enumerate(((.95, -.3), (1, .25), (.62, .62), (.02, .7)))] for i, a in enumerate(np.linspace(0, 2 * math.pi, n + 1))]), np.arange(n + 1), np.arange(m), lisoi=0, lisoj=0)
    s = np.diag([r, r, r, 1.]); p.peca(('pedrao', k), x, .17, z, f, mv(0, 0, 0, x * 2.1) @ s)
def pedreira(p, x0, x1, z0, z1, n, sem=1): # roda de pedras de um canteiro, com terra dentro
    g = np.random.default_rng(sem); cx, cz, a, b = (x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2; tapete(p, x0 + .2, x1 - .2, z0 + .2, z1 - .2, 'concreto', 0x7a6248, .2, 3)
    for i in range(n): t = 2 * math.pi * i / n; pedrao(p, cx + a * math.cos(t), cz + b * math.sin(t), float(g.uniform(.22, .36)), i % 3)
    solido(p, x0, x1, z0, z1, 0, .4)
def carro(p, x, z, r, c, i=0, y=.06): # carro à venda, parado: silhueta com cabine, vidro e rodas, sem marca e sem placa
    alto = i % 2
    def f():
        h = .12 * alto; B_ = [(-2.0, .32), (2.02, .32), (2.05, .62), (1.95, .82 + h), (1.0, .95 + h), (-1.9, 1.0 + h), (-2.03, .7)]; T = [(1.0, .95 + h), (.35, 1.42 + h), (-1.35, 1.46 + h), (-1.88, 1.0 + h)]; F = orelhas(B_)
        for s in (1, -1):
            w = .84 * s; p.mat('alu', c); p._p([(a, b, w) for a, b in B_], [(0, 0, s)] * len(B_), B_, [f_ if s > 0 else f_[::-1] for f_ in F]); q = [(a, b, (.84 if b < 1.2 else .68) * s) for a, b in T]; q = q if s < 0 else q[::-1]; p.quad(*q); espelho(p, 0x2e363c, 2, 1); g = [(.72, 1.0 + h, .835), (.28, 1.36 + h, .72), (-1.22, 1.38 + h, .72), (-1.55, 1.04 + h, .835)]; g = [(a, b, (d + .015) * s) for a, b, d in g]; p.quad(*(g if s < 0 else g[::-1])); p.mat('alu', c); p.cx(-.46, -.38, 1.0 + h, 1.42 + h, *sorted((.72 * s, .86 * s)), 0, 'cb')
            for a in (-1.25, 1.3): 
                with p.em(mv(a, .32, .80 * s, 0 if s > 0 else math.pi)): p.mat('borracha', 0x151617); p.tubo([(0, 0, -.12), (0, 0, .06)], .32, 12, 0, 1); p.mat('alu', 0xaeb2b4); p.disco(0, 0, .07, .2, 8)
        def sobe(P, W, m):
            for (a, b), (d, e), wa, wb in zip(P, P[1:], W, W[1:]): m(); p.quad((a, b, wa), (a, b, -wa), (d, e, -wb), (d, e, wb))
        pin = lambda: p.mat('alu', c); sobe(B_[1:5], [.84] * 4, pin); sobe(T[:2], [.8, .68], lambda: espelho(p, 0x2e363c, 2, 1)); sobe(T[1:3], [.68, .68], pin); sobe(T[2:4], [.68, .8], lambda: espelho(p, 0x2e363c, 2, 1)); sobe([B_[5], B_[6], B_[0]], [.84] * 3, pin)
        p.mat('luz', 0xe9ebea); [p.cx(1.93, 2.06, .64, .78, *sorted((s * .5, s * .8))) for s in (1, -1)]; p.mat('liso', 0x9a1f1f); [p.cx(-2.04, -1.93, .72, .9, *sorted((s * .58, s * .82))) for s in (1, -1)]
    p.peca(('carro', c, alto), x, y, z, f, mv(0, 0, 0, r)); C, S = abs(math.cos(r)), abs(math.sin(r)); solido(p, x - 2 * C - .8 * S, x + 2 * C + .8 * S, z - 2 * S - .8 * C, z + 2 * S + .8 * C, 0, 1.4)
def mesa(p, x, z): # mesa e quatro cadeiras de plástico vermelho
    v = 0xb3251f
    def cad(): p.mat('liso', v); p.cx(-.21, .21, .40, .44, -.21, .21); p.quad((-.2, .5, -.2), (.2, .5, -.2), (.22, .86, -.27), (-.22, .86, -.27)); p.quad((.2, .5, -.21), (-.2, .5, -.21), (-.22, .86, -.28), (.22, .86, -.28)); [p.cx(a - .02, a + .02, 0, .62 if b > 0 else .5, b - .02, b + .02, 0, 'b') for a in (-.2, .2) for b in (-.2, .2)]; [p.cx(a - .025, a + .025, .6, .63, -.22, .22) for a in (-.21, .21)]
    def me(): p.mat('liso', v); p.cx(-.36, .36, .70, .74, -.36, .36); [p.cx(a - .025, a + .025, 0, .7, b - .025, b + .025, 0, 'bc') for a in (-.3, .3) for b in (-.3, .3)]
    p.peca(('mesa',), x, .02, z, me); [p.peca(('cad',), x + .62 * math.sin(a), .02, z + .62 * math.cos(a), cad, mv(0, 0, 0, a + math.pi)) for a in (.2, 1.75, 3.3, 4.8)]; solido(p, x - .6, x + .6, z - .6, z + .6, 0, .7)
def vaso(p, x, z, t='vasorafis', s=.8): planta(p, t, x, z, s)
def pilar(p, c, x, y0, y1, z=0, e=.12, mt='liso'): fx(p, c, x - e, x + e, y0, y1, z - e, z + e, mt=mt, t='b')
def piso_guia(s0, s1, k, fundo, cor=0xa19d95, trilha=1, mt='ladrilho', y=.186): # calçada larga entre a guia e as fachadas; fundo(s) = o da fachada; trilha = faixa tátil vermelha
    n = max(1, round((s1 - s0) / 3)); S = np.linspace(s0, s1, n + 1)
    def f(p):
        def pano(a, b, c, m, yy): # a, b: fração até a fachada (b = 1) ou metros da guia
            P = []
            for s in S:
                e, w = guia(s, k), fundo(s) - guia(s, k); u = np.linspace(a, 1, 5) * w if b == 1 else np.array([a, b]) * k; P.append([((s - s0) if k > 0 else (s1 - s), yy, -k * (e + v)) for v in u])
            G = np.array(P); V = [0, *np.cumsum(np.linalg.norm(np.diff(G[0], axis=0), axis=1))]; p.mat(m, c, None, s1 - s0, 99); p.fita(G, S - s0, V, inv=0 if np.cross(G[1, 0] - G[0, 0], G[0, 1] - G[0, 0])[1] > 0 else 1)
        pano(.02, 1, cor, mt, y); trilha and pano(1.55, 1.95, 0x9c4f44, 'ladrilho', y + .008)
    q = ((s0, 0), (s1, 0)) if k > 0 else ((s1, 0), (s0, 0)); return q[0], q[1], f
# ---------- lado sul ----------
CZ, CE, CF = 0xa7abae, 0x868b8f, 0x54585c
def spm(p): # esquina de três pisos: vitrines embaixo, bojos redondos de cimento com faixa de vidro escuro em cima
    L, D = p.L, p.D; e = [J(D - k, y, 2.2, 1.3, n=3, cq=PR, fino=1) for k in (6, 11, 16, 21) for y in (4.0, 7.6)]; f = [V_(.3, .1, 3.7, 2.8, n=4, pf=2, ramo=1), V_(4.6, .1, 3.3, 2.8, n=2, ramo=1), J(.3, 3.75, 3.6, 1.95, n=4, cq=PR, ps=0, fino=1), J(4.6, 3.75, 3.3, 1.95, n=2, cq=PR, ps=0, fino=1)]
    corpo(p, 0, L, -D, 0, 10.0, CF, f, [], lados(e), lados(jan((1.5, 5), 7.6, 1.5, 1.2) + jan((1.5, 5), 4.2, 1.5, 1.2)), suj=.5); platibanda(p, 0, L, -D, 0, 9.9, .5, CE); fx(p, 0x3f4347, -.05, L + .05, 3.05, 3.5, 0, .35, mt='reboco', t='t')
    for x0, x1, b, esq in ((-.05, 1.75, 1.0, 1), (2.45, 7.3, 1.5, 1)): # bojos do último piso
        C = bojo(x0, x1, b, .7, z0=-.1); volume(p, bojo(x0 + .5, x1 - .5, b - .45, .6), 5.75, 6.15, CF, cima=0); volume(p, C, 6.1, 7.45, CZ, cima=1); p.mat('concreto', CE); p.corre([(.03, 6.1), (.05, 6.3), (.0, 6.34)], C, 0); volume(p, C, 8.75, 10.35, CE); espelho(p, 0x46545f, 4, 1.3); corrida(p, bojo(x0 + .14, x1 - .14, b - .14, .6), 7.45, 8.75)
        p.mat('alu', PR); [p.cx(x - .03, x + .03, 7.45, 8.75, b - .16, b - .1, 0, 'tcb') for x in np.linspace(x0 + .7, x1 - .7, max(2, round((x1 - x0) / 1.2)))]; [p.corre([(-.10, y), (-.10, y + .07)], C, 0) for y in (7.45, 8.68)]
    fx(p, 0xb08f82, 1.8, 2.4, 5.8, 9.9, 0, .06, mt='pedra', t='t'); C = bojo(7.3, L + .02, .5, .45, esq=0); volume(p, C, 5.75, 8.7, 0xc6c9ca); volume(p, C, 8.7, 10.35, CE)
    fx(p, 0xd4d7d8, 4.75, 7.9, 3.8, 5.65, -.02, .06, mt='reboco'); texto(p, 'SPM', 5.85, 4.75, .5, .06, 0x1f4a94, 'reboco', larg=1.7, grosso=.03, deita=.15); texto(p, 'KIDS', 6.1, 4.35, .26, .06, 0x2a62a8, 'reboco', larg=.8, grosso=.02); p.mat('reboco', 0xc9702a); p.disco(7.25, 4.9, .1, .28, 10); p.mat('reboco', 0x4b8a3a); p.disco(7.45, 4.6, .1, .2, 8)
    fx(p, 0x2f62ae, .35, 1.35, 1.7, 2.6, .0, .05); fx(p, 0xe0c437, .35, 1.35, 1.2, 1.6, 0, .05); recado(p, .5, 1.2, 1.85, 2.4, .05, n=2); recado(p, 5.2, 7.2, 2.62, 2.82, .02, 0xcdb98f, 1)
    p.mat('liso', 0x1f2224); [p.tubo([(4.25, 0, z), (4.25, .95, z)], .03, 5) for z in (.3, 1.6)]; [p.tubo([(4.25, y, .3), (4.25, y, 1.6)], .025, 5) for y in (.5, .95)]; solido(p, 0, L, -D, 0, -2, 10); solido(p, 4.2, 4.3, .3, 1.6, 0, 1)
CHA, VDE = 0xa4a9ad, 0x5c7168
def magazine(p): # loja larga de vidro com estrutura verde e testeira de chapa ondulada de pontas redondas
    L, D = p.L, p.D; H = 5.75; T = 7.6; x1, x2 = 4.1, 7.9; corpo(p, 0, L, -D, -1.6, T - .3, 0xa3a7a8, [], lados(jan((4, 10, 16, 22), 5.2, 1.6, .9)), [], lados(jan((2, 6, 9.5), 5.2, 1.6, .9)), suj=.6); platibanda(p, 0, L, -D, -1.6, T - .35, .35, 0xa3a7a8)
    f = lambda a, b, z, pf=0: parede(p, a, b, -1.5, H, 0xb9bcb8, [V_(a + .1, .12, b - a - .2, 2.85, n=3, pf=pf, cq=VDE, ramo=1), V_(a + .1, 3.3, b - a - .2, 2.35, n=3, cq=VDE, ramo=2)], z)
    f(0, x1, 0); f(x2, L, 0)
    with p.em(mv(0, 0, .5)): f(x1, x2, 0, 2)
    p.mat('alu', VDE)
    for x in (.05, x1 - .05, x2 + .05, L - .05): p.tubo([(x, 0, .75), (x, H, .75)], .05, 6); [p.tubo([(x, y, .75), (x, y + .75, .1), (x, y + 1.5, .75)], .022, 4) for y in (.3, 1.8, 3.3)]
    fx(p, VDE, 0, L, 3.02, 3.22, .0, .62, mt='alu', t='t')
    for a, b, C in ((0, x1 + .1, bojo(-.1, x1 + .1, 1.3, .7, z0=-1.6, dir=0)), (x2 - .1, L, bojo(x2 - .1, L + .1, 1.3, .7, z0=-1.6, esq=0))): volume(p, C, H, T, CHA, 'enrolar')
    C = bojo(x1 + .1, x2 - .1, 1.75, .35, z0=-1.6); volume(p, C, H, T + .12, 0xb1b5b8, 'enrolar'); p.mat('zinco', 0xc9cccd); [p.corre([(.04, y), (.04, y + .09)], c, 0) for y in (H, T - .06) for c in (bojo(-.1, x1 + .1, 1.3, .7, z0=-1.6, dir=0), bojo(x2 - .1, L + .1, 1.3, .7, z0=-1.6, esq=0))]
    xm = (x1 + x2) / 2; fx(p, 0xc3c7c9, x1 + .5, x2 - .5, 6.45, 7.5, 1.7, 1.82, mt='alu'); texto(p, 'São Paulo', xm, 6.93, .48, 1.83, 0x2d5da6, larg=2.5, grosso=.03); texto(p, 'magazine', xm + .55, 6.55, .26, 1.83, 0xd29a2e, larg=1.35, grosso=.02); recado(p, xm - 1.3, xm + 1.35, 5.95, 6.2, 1.76, 0xd29a2e, 1)
    fx(p, 0x25356b, xm - 1.05, xm + 1.05, 3.0, 3.55, .62, .72); texto(p, 'BEM VINDO!', xm, 3.17, .24, .72, 0xf0f0ec, larg=1.7, grosso=.02)
    for x, c in ((x1 - .7, 0xb5282d), (xm + .7, 0x2f7a46), (L - .5, 0xc9d0c6)): p.mat('zinco', 0xc9cccd); p.tubo([(x, T, -.5), (x, T + 2.7, -.5)], .025, 5); p.mat('liso', c); p.fita(np.array([[(x + .03 + .5 * i / 5, T + 2.65 - .32 * i / 5 * (1.2 - .2 * i / 5) - h * (.95 - .3 * i / 5), -.5 + .07 * math.sin(i * 1.4)) for h in (1, 0)] for i in range(6)]), [0, .1, .2, .3, .4, .5], [0, .9]); p.fita(np.array([[(x + .03 + .5 * i / 5, T + 2.65 - .32 * i / 5 * (1.2 - .2 * i / 5) - h * (.95 - .3 * i / 5), -.51 + .07 * math.sin(i * 1.4)) for h in (1, 0)] for i in range(6)]), [0, .1, .2, .3, .4, .5], [0, .9], inv=1)
    solido(p, 0, L, -D, .1, -2, T); solido(p, x1, x2, 0, .55, -2, T)
def frentemagazine(p): # canteiros de pedra, vasos de barro, painel de tábuas na divisa, totem cinza e tapete
    L = p.L; pedreira(p, .3, 3.2, -4.4, -2.7, 14, 1); pedreira(p, 8.5, 11.2, -4.6, -3.4, 12, 2); pedreira(p, 11.6, 13.4, -2.6, -1.1, 9, 3); planta(p, 'azaleia', 1.2, -3.6, .8); planta(p, 'buxinho', 2.3, -3.4, .9); planta(p, 'azaleia', 9.4, -4.0, .7); planta(p, 'tufo', 10.5, -4.0, 1.0); planta(p, 'vasocapim', 12.2, -1.9, 1.1); planta(p, 'ligustro', 12.9, -2.1, .55)
    [vaso(p, x, -3.7) for x in (4.5, 7.6)]; ripado(p, -.35, .75, 0, 2.7, -4.3, 0x6a5038); fx(p, 0x5a4634, -.35, .75, 0, 2.72, -4.45, -4.31, mt='madeira', t='f'); solido(p, -.35, .75, -4.45, -4.3, 0, 2.7)
    tapete(p, 5.3, 6.9, -3.9, -2.9, 'borracha', 0x3a3a3c, .2); [tapete(p, 5.4, 6.8, z, z + .3, 'liso', 0xc3c0b8, .197) for z in (-2.5, -1.9, -1.3)]
    fx(p, 0xa9adb0, 12.6, 13.0, -.3, 5.2, -3.6, -3.2, mt='alu', t='b'); fx(p, 0x7f8589, 13.05, 13.3, -.3, 4.4, -3.6, -3.2, mt='alu', t='b'); fx(p, 0x3a4048, 12.45, 13.45, 4.4, 5.3, -3.7, -3.1); recado(p, 12.55, 13.35, 4.6, 5.1, -3.1, n=2); solido(p, 12.5, 13.4, -3.7, -3.1, 0, 5)
def portico(larg, sg, linhas=0, y0=5.6): # poste cinza com braço sobre a pista e placa grande; sg = lado para onde a placa olha
    def f(p):
        p.mat('concreto', 0x8f9496); p.tubo([(0, -.5, 0), (0, 5.2, 0)], .12, 9, 0, 1); p.mat('zinco', 0x7d8387); p.tubo([(0, 5.0, 0), (0, 6.2, 1.5), (0, 6.7, 2.6), (0, 6.75, 2.7 + larg)], .08, 7, .5)
        with p.em(mv(sg * .14, 0, 2.2 + larg / 2, sg * math.pi / 2)): fx(p, 0x2f5f49, -larg / 2, larg / 2, y0, y0 + 1.9, -.03, .02); fx(p, 0x33373a, -larg / 2, larg / 2, y0, y0 + 1.9, -.06, -.03); [recado(p, -larg / 2 + .3, larg / 2 - .5, y0 + .15 + i * .55, y0 + .6 + i * .55, .02, n=1) for i in range(3)]
        solido(p, -.14, .14, -.14, .14, 0, 5)
    return f
BG, MR = 0xc0b5a5, 0x5a4a42
def advocacia(p): # escritório baixo em caixas: ala escura à esquerda, porta e painel de madeira no meio, caixa bege saliente com placa de pedra
    L, D = p.L, p.D; corpo(p, 0, 6.4, -D, -2.2, 3.9, 0x5f6060, [dict(t='j', x=1.0, y=1.0, w=2.2, h=1.1, n=4, cq=0x4a2f20, ps=0, fino=1)], [], lados(jan((3, 7), 1.2, 1.6, 1.0)), [], suj=.5); laje(p, 0, 6.4, -D, -2.2, 3.9, 0x6d6e6d)
    ripado(p, 3.6, 6.2, .05, 3.3, -2.17, 0x7a4c30); fx(p, 0x4a2f20, 4.6, 5.6, .05, 2.4, -2.17, -2.1, mt='madeira', t='t'); fx(p, 0xc9cbca, 5.4, 5.45, .9, 1.5, -2.1, -2.03, mt='zinco', t='t'); fx(p, 0x2f3133, .2, 6.6, 3.3, 3.42, -2.2, -.3, t='')
    corpo(p, 6.4, L, -D, 0, 4.4, BG, [], lados(jan((3.5, 7.5), 1.3, 1.6, 1.0)), [], [], suj=.4); fx(p, MR, 6.2, 6.42, -.3, 4.5, -D, .02, mt='reboco'); platibanda(p, 6.4, L, -D, 0, 4.3, .2, BG); p.mat('reboco', 0x9a8f80); [p.quad((6.45, y, .012), (L, y, .012), (L, y + .025, .012), (6.45, y + .025, .012)) for y in (1.95, 3.2)]
    fx(p, 0x3d3630, 7.0, L - .1, .55, 1.75, 0, .08, mt='pedra', t='t'); texto(p, 'ADVOCACIA', 9.5, .8, .3, .08, 0xc39a4a, larg=2.9, grosso=.015); recado(p, 8.1, 11.2, 1.25, 1.55, .08, 0xc39a4a, 1); fx(p, 0xc39a4a, 7.3, 7.75, .85, 1.45, .08, .1, t='t')
    corpo(p, 2, L, -D - 6, -D, 5.4, 0x4f5254, [], lados(jan((2,), 2, 1.6, 1.0)), [], [], suj=.4); telha(p, (2, 5.4, -D), (L, 5.4, -D), (L, 6.1, -D - 6), (2, 6.1, -D - 6), 0x6f7376, 'fibro'); solido(p, 0, L, -D, -2.2, -2, 4); solido(p, 6.3, L, -2.3, 0, -2, 4.4); solido(p, 2, L, -D - 6, -D, -2, 5)
def jardimadv(p): # passagem de cimento à esquerda, gramado e rampa baixa
    L = p.L; tapete(p, 0, 5.9, -7.0, 0, 'concreto', 0x99958d, .15, 3); tapete(p, 6.0, L, -4.8, -.2, 'grama', 0xffffff, .2, 3); fx(p, 0x55585a, 5.9, 6.05, -.2, .32, -4.8, -.1, mt='concreto'); planta(p, 'vasocapim', 6.7, -4.2, 1.1); [planta(p, 'buxinho', x, -4.4, .6) for x in (8.2, 9.2, 10.2, 11.2)]
    portao_(p, -1.9, -.1, 2.2, 0x6a4530, 1, -6.4, .11, 1); solido(p, -1.9, -.1, -6.5, -6.3, 0, 2.2)
def veiculos(p): # loja de carros: caixa funda, pele de vidro verde espelhado em cima e salão aberto embaixo
    L, D = p.L, p.D; H = 7.9; k = 0x5e6366; f = [V_(.25, .5, 2.7, 3.6, n=3, cq=0x8f9699, ramo=1), dict(t='o', x=3.2, y=.05, w=2.8, h=4.0, d=6, fc=0x6d7173, piso=0x8f8e8a, vs=[]), dict(t='o', x=6.2, y=.05, w=2.75, h=4.0, d=6, fc=0x6d7173, piso=0x8f8e8a, vs=[])]
    corpo(p, 0, L, -D, 0, H, k, f, lados(jan((3, 9, 15), 1.6, 3.2, 1.0, 3)), lados(jan((5, 13, 20), 1.6, 3.2, 1.0, 3)), [R_(3, 3.2, 3)], suj=.4); laje(p, 0, L, -D, 0, H - .05, 0x77797a)
    n, m = 8, 3; w, h = (L - .2) / n, (H + .1 - 4.35) / m; g = np.random.default_rng(3)
    for i in range(n):
        for j in range(m): espelho(p, [0x8fc0b4, 0x7fb3a8, 0x9ccabf][int(g.integers(0, 3))], w, h); x, y = .1 + i * w, 4.35 + j * h; p.quad((x, y, .1), (x + w, y, .1), (x + w, y + h, .1), (x, y + h, .1))
    p.mat('alu', 0x4c6a64); [p.cx(.1 + i * w - .02, .1 + i * w + .02, 4.35, H + .1, .1, .125, 0, 'tcb') for i in range(n + 1)]; [p.cx(.1, L - .1, 4.35 + j * h - .02, 4.35 + j * h + .02, .1, .12, 0, 't') for j in range(m + 1)]; fx(p, 0x2e3234, 0, L, 4.05, 4.35, 0, .16, mt='alu', t='t'); [pilar(p, 0x3a3e40, x, -.3, 4.1, .06, .11) for x in (.12, 3.08, 6.1, L - .1)]
    y = 5.75; p.mat('liso', 0x1b1d1f); C = [(2.7, y), (3.1, y + .32), (3.9, y + .42), (4.5, y + .72), (5.3, y + .74), (5.9, y + .42), (6.6, y + .3), (6.75, y)]; p.tubo([(a, b, .15) for a, b in C], .045, 4); fx(p, 0x1b1d1f, 2.7, 6.75, y - .32, y + .1, .1, .15, mt='reboco'); texto(p, 'DELLA GIUSTINA', 4.72, y - .2, .22, .15, 0xe9eaea, larg=3.6, grosso=.02); texto(p, 'VEÍCULOS', 6.9, 4.62, .2, .13, 0x1b1d1f, larg=1.4, grosso=.02)
    [carro(p, x, -2.8, math.pi / 2 * .94, c, i) for x, c, i in ((4.6, 0x23262a, 0), (7.6, 0x8d9296, 1))]; solido(p, 0, 3.2, -D, 0, -2, H); solido(p, 3.2, L, -D, -6, -2, H); solido(p, L - .2, L, -6, 0, -2, H); solido(p, 0, L, -6, 0, 4.1, H); [solido(p, x - .11, x + .11, -.1, .2, 0, 4) for x in (6.1,)]
def rampa(p): # rampa da vitrine e entrada de cimento da loja de carros
    L = p.L; tapete(p, 0, L, -5.2, 0, 'concreto', 0x9d9a92, .16, 3); q = lambda x, y, z: (x, y, z); p.mat('concreto', 0x8a8b89); p.quad((.2, .1, -.6), (2.9, .1, -.6), (2.9, .62, -5.1), (.2, .62, -5.1)); p.mat('concreto', 0x6f706f); p._p([(2.9, .1, -.6), (2.9, .0, -5.1), (2.9, .62, -5.1)], [(1, 0, 0)] * 3, [(0, 0), (4, 0), (4, 1)], [(0, 1, 2)]); p._p([(.2, .1, -.6), (.2, .0, -5.1), (.2, .62, -5.1)], [(-1, 0, 0)] * 3, [(0, 0), (4, 0), (4, 1)], [(0, 2, 1)]); vaso(p, 3.3, -4.4, 'vasocapim', 1.0); solido(p, .2, 2.9, -5.1, -3.2, 0, .5)
def patiocarros(p): # gramado com carros à venda, palanques pretos com barra e palmeiras
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'grama', 0xffffff, .05, 4); tapete(p, .3, L - 1.5, -D, -11, 'concreto', 0x8e8b84, .09, 4)
    def pal(): p.mat('liso', 0x1c1d1f); p.cx(-.05, .05, -.2, .75, -.05, .05, 0, 'b')
    n = 10; [p.peca(('pal',), .2 + (L - .4) * i / n, 0, -.15, pal) for i in range(n + 1)]; m = 11; X = lambda z: L - .2 + (-z) * .092; [p.peca(('pal',), X(-.15 - 2.9 * i), 0, -.15 - 2.9 * i, pal) for i in range(1, m)]
    p.mat('liso', 0x26282a); [p.tubo([(.2 + (L - .4) * i / n, .6, -.15), (.2 + (L - .4) * (i + 1) / n, .6, -.15)], .03, 4) for i in range(n)]; [p.tubo([(X(-.15 - 2.9 * i), .6, -.15 - 2.9 * i), (X(-3.05 - 2.9 * i), .6, -3.05 - 2.9 * i)], .03, 4) for i in range(m - 1)]
    solido(p, 0, L, -.22, -.08, 0, .8); [solido(p, X(-3 * i) - .1, X(-3 * i) + .35, -3 * i - 3, -3 * i, 0, .8) for i in range(m - 1)]
    cs = [0xe2e3e2, 0x9a9ea2, 0x2a2d31, 0x8a2622, 0xe2e3e2, 0x5b646c]; [carro(p, 3.0 + 3.5 * i, -12.6 - .3 * (i % 2), math.pi / 2 + .1 * (i % 3 - 1), cs[i], i) for i in range(6)]; [carro(p, 4.5 + 5.2 * i, -20.5, math.pi / 2, c, i + 1) for i, c in enumerate((0x9a9ea2, 0xe2e3e2, 0x2a2d31))]
    [planta(p, t, x, z, s, 1) for t, x, z, s in (('jeriva', 18.6, -4.2, .62), ('jeriva', 20.4, -9.5, .7), ('jeriva', 21.6, -16, .6))]; [planta(p, t, x, z, s) for t, x, z, s in (('samambaia', 5, -4, 1.1), ('buxinho', 8.4, -4.4, 1.5), ('samambaia', 13, -4, 1.1), ('ligustro', 16, -3, .45))]
def galpaoaberto(p): # telheiro escuro no fundo do pátio
    L, D = p.L, p.D; X = np.linspace(.3, L - .3, 6); telha(p, (0, 3.5, 0), (L, 3.5, 0), (L, 4.8, -D), (0, 4.8, -D), 0x55504c, 'fibro'); p.mat('madeira', 0x3a3330); p.quad((0, 4.7, -D), (L, 4.7, -D), (L, 3.4, 0), (0, 3.4, 0)); fx(p, 0x3a3330, 0, L, 3.25, 3.52, -.1, .02, mt='madeira')
    for x in X: pilar(p, 0x6a625a, x, -.4, 3.4, -.3, .1); solido(p, x - .1, x + .1, -.4, -.2, 0, 3.4)
    corpo(p, 0, L, -D - .3, -D, 4.6, 0xb0aba0, [], suj=.8); solido(p, 0, L, -D - .3, -D, 0, 4.6); [carro(p, x, -4.2, math.pi / 2, c, i) for i, (x, c) in enumerate(((3, 0xe2e3e2), (7.6, 0x5b646c), (12, 0xe2e3e2), (17, 0x23262a)))]
LJ = 0xc8501f
def bar(p): # bar da esquina: branco em cima e laranja embaixo, telheiro de chapa em postes laranja
    L, D = p.L, p.D; H = 4.0; o = LJ; ze = -2.9
    with p.em(mv(0, 0, ze)):
        d = D + ze; corpo(p, 0, L, -d, 0, H, BR, [R_(.9, 2.2, 2.35, pc=0x8f9494), dict(t='p', x=3.6, y=.02, w=1.4, h=2.3, pc=0x6b3a22), J(5.7, 1.0, 1.2, 1.0, n=2, cq=0xb9bcbb, fino=1)], [], [P_(d - 4, 1.0, 2.2, pc=0x6b3a22)] + lados(jan((d - 8, d - 12.5), 1.3, 1.6, .9)), [], suj=.8)
        for q, w in (('a', L), ('e', d), ('d', d)):
            with p.lado(q, 0, L, -d, 0):
                vs = dict(a=((.9, 3.1), (3.6, 5.0)), e=((d - 4, d - 3),), d=())[q]; x = 0; p.mat('reboco', o, 5, w, 99)
                for a, b in (*vs, (w, w)): a > x and p.cx(x, a, -.4, .95 if q == 'a' else 1.5, 0, .02, 0, 'tb'); x = b
        platibanda(p, 0, L, -d, 0, H - .1, .35, BR); fx(p, 0xb8492a, .05, L - .05, 3.05, 3.12, 0, .03, t='t')
    telha(p, (-.1, 2.85, .1), (L + .1, 2.85, .1), (L + .1, 3.4, ze), (-.1, 3.4, ze), 0xa7a9a6, 'fibro'); p.mat('zinco', 0x8f9290); p.quad((-.1, 3.3, ze), (L + .1, 3.3, ze), (L + .1, 2.78, .1), (-.1, 2.78, .1)); fx(p, o, -.1, L + .1, 2.68, 2.84, .0, .1)
    for x in (.05, 2.5, 5.0, L - .05): pilar(p, o, x, -.3, 2.75, 0, .055); solido(p, x - .06, x + .06, -.06, .06, 0, 2.7)
    fx(p, 0xe2e0d8, .6, L - .6, 3.35, 3.85, ze, ze + .08, t='t'); texto(p, 'BAR MENEGASSO', L / 2, 3.47, .26, ze + .08, 0x9c2a22, larg=3.8, grosso=.02)
    [mesa(p, x, z) for x, z in ((1.2, -1.2), (3.6, -.9), (6.0, -1.3))]; solido(p, 0, L, -D, ze, -1, H + .3)
    fx(p, 0x5a2f22, L + .12, L + .32, -.3, 5.3, -.7, .1); fx(p, o, L + .1, L + .34, 2.6, 5.35, -.72, .12); solido(p, L + .1, L + .34, -.72, .12, 0, 5); p.mat('liso', 0xb9bbb9); p.tubo([(5.3, H, -6), (5.3, H + .7, -6)], .025, 5)
    with p.em(mv(5.3, H + .9, -5.9, .3)): p.mat('liso', 0xa9acab); p.disco(0, 0, 0, .42, 12); p.tubo([(0, 0, 0), (0, 0, .35)], .012, 4)
VC, TM = 0xcdd6b8, 0x7f625a
def vene(p, x, y, w, h, c=0xe4e4de, a=None): # janela de folhas venezianas abertas
    a = w * .46 if a is None else a
    for x0 in (x - a - .03, x + w + .03):
        fx(p, c, x0, x0 + a, y - .02, y + h + .02, 0, .045, mt='madeira', t='t'); p.mat('madeira', 0xb4b4ae); [p.quad((x0 + .06, y + k, .05), (x0 + a - .06, y + k, .05), (x0 + a - .06, y + k + .03, .05), (x0 + .06, y + k + .03, .05)) for k in np.arange(.08, h - .06, .11)]
def casaverde(p): # casa térrea verde-clara de empena para a rua; garagem coberta à esquerda, varanda rasa no meio
    L, D = p.L, p.D; g = 3.0; h = 2.9; lat = jan((2.2, 5.6, 9), 1, 1.3, 1.1, c=0xe4e4de)
    corpo(p, g, L, -D, 0, h, VC, [dict(t='o', x=.25, y=.12, w=3.9, h=2.5, d=1.3, fc=VC, piso=0x9a5a4a, vs=[J(.6, 1.05, 1.3, 1.05, n=2, cq=0x6b6f6a, fino=1), P_(2.85, .9, 2.1, pc=0x6b3f2a) | dict(y=.13)]), J(5.6, .95, 1.0, 1.2, n=2, cq=0xe4e4de, fino=1)], lados(lat), [], lados(lat[:1]), suj=.8)
    with p.em(mv(g, 0, 0)): vene(p, 5.6, .95, 1.0, 1.2); fx(p, 0xaeb79a, 4.2, L - g, -.4, .35, 0, .03, mt='reboco', t='t')
    with p.lado('d'): [vene(p, x, 1, 1.3, 1.1) for x in (2.2, 5.6, 9)]
    duas_aguas(p, g, L, -D, 0, h, 1.95, .55, TM, parede_=VC, beira=0xd8d6cc)
    telha(p, (-.2, 2.65, .3), (g + .1, 2.65, .3), (g + .1, 3.3, -8), (-.2, 3.3, -8), TM); p.mat('madeira', 0xd8d6cc); p.quad((-.2, 3.2, -8), (g, 3.2, -8), (g, 2.56, .3), (-.2, 2.56, .3)); fx(p, 0xd8d6cc, -.2, g, 2.5, 2.7, .26, .32)
    corpo(p, 0, g, -8.2, -8, 3.2, VC, [P_(1, .9)]); [pilar(p, 0xe2e0d8, x, -.3, 2.6, z, .1) for x, z in ((.1, 0), (.1, -4))]; carro(p, 1.6, -4.6, math.pi / 2, 0x33383e, 0)
    solido(p, g, L, -D, 0, -1, h + 1); solido(p, 0, g, -8.2, -8, 0, 3); [solido(p, 0, .2, z - .1, z + .1, 0, 2.6) for z in (0, -4)]
def frenteverde(p): # frente aberta de cimento, grade branca baixa ao lado do bar e folhagem no canto
    L = p.L; tapete(p, 0, L, -4.6, 0, 'concreto', 0x9e9a90, .12, 3); grade_(p, 3.1, 5.0, .1, .95, 0xe0dfd8, -3.0, .13, 'v', 1.9); solido(p, 3.1, 5, -3.1, -2.9, 0, 1); planta(p, 'azaleia', 6.6, -4.2, .9); planta(p, 'samambaia', 7.6, -4.2, .9); planta(p, 'ligustro', L - .5, -3.4, .55); planta(p, 'azaleia', L - 1.2, -4, 1.2)
def horta(p): # terreno de horta: grade bege de ripas na frente, leiras, capim, árvore redonda grande ao fundo
    L, D = p.L, p.D; tapete(p, 0, L, -D, -.1, 'grama', 0xffffff, .05, 4); BE = 0xb3a78e
    n = round(L / 2.6); w = L / n
    def f(): p.mat('concreto', 0xb9b2a2); p.cx(-.06, .06, -.3, 1.05, -.06, .06, 0, 'b'); p.mat('madeira', BE); [p.cx(.06, w - .06, y, y + .06, -.02, .02) for y in (.25, .5, .75)]
    [p.peca(('ripa',), w * i, 0, -.1, f) for i in range(n)]; solido(p, 0, L, -.2, 0, 0, 1.05); g = np.random.default_rng(4)
    for j in range(5): # leiras de terra com verdura
        z = -4.5 - 3.1 * j; tapete(p, 3, L - 3.5, z - .7, z + .7, 'concreto', 0x7d654a, .09, 4); [planta(p, ['tufo', 'samambaia', 'buxinho', 'samambaia'][int(g.integers(0, 4))], float(x) + float(g.uniform(-.3, .3)), z, round(float(g.uniform(.5, .9)), 2)) for x in np.arange(3.6, L - 3.6, 1.3)]
    [planta(p, 'samambaia', float(x), -1.1, .8) for x in np.arange(1, L, 2.3)]; [planta(p, 'buxinho', 1.0 + .3 * (i % 2), -2.5 - 1.6 * i, 1.7) for i in range(7)]; planta(p, 'ligustro', 7.6, -D + 2.5, 1.35, 1); planta(p, 'ligustro', 5.6, -D + 3.6, 1.1, 1)
    p.mat('liso', 0x9b9e9d); p.tubo([(9.6, 0, -D + 2), (9.6, 2.2, -D + 2)], .04, 5)
    with p.em(mv(9.6, 2.6, -D + 2.1, .4)): p.disco(0, 0, 0, .8, 14)
    with p.lado('d'): mureta(p, 3.5, D, 1.7, 0x9a7a68, 'tijolo', capa=0xa8a298) # quem olha de fora vê o muro da divisa
    solido(p, L - .15, L, -D, -3.5, 0, 1.7)
def palmaleque(p): # canto do lote da casa dos comércios: palmeira-leque e grade branca
    L = p.L; tapete(p, 0, L, -5, 0, 'grama', 0xffffff, .06, 3); planta(p, 'palm', 1.6, -2.8, .55, 1); grade_(p, 0, L, .1, .95, 0xe0dfd8, -.1, .14, 'v', L); solido(p, 0, L, -.15, -.05, 0, 1); planta(p, 'azaleia', .8, -1.4, .9)
TJ, VM = 0xb07a5c, 0xb5232a
def teccell(p): # casa de duas águas com dois comércios: engenharia à esquerda, loja vermelha à direita
    L, D = p.L, p.D; h = 3.35; f = [V_(.9, .75, 1.7, 1.65, n=2, cq=0xc2c5c5, ramo=2), dict(t='p', x=2.95, y=.05, w=1.0, h=2.4, pc=0x7fa39a), R_(5.4, 1.6, 2.45, pc=0x565b5e), V_(8.2, .05, 1.9, 2.5, n=2, pf=1, cq=PR, ramo=1)]
    corpo(p, 0, L, -D, 0, h, 0xcbbda6, f, lados(jan((3, 8, 13), 1.1, 1.4, 1.1)), lados(jan((3, 8, 13), 1.1, 1.4, 1.1)), [], suj=.8); duas_aguas(p, 0, L - .5, -D, 0, h, 2.15, .6, TM, parede_=0xcbbda6, beira=0x6a4a38, bf=.7)
    fx(p, TJ, 0, .75, -.4, h, 0, .04, mt='tijolo', t='t'); fx(p, TJ, 0, 4.6, 2.55, 3.0, 0, .3, mt='tijolo', t='t'); fx(p, TJ, .75, 2.8, -.4, .7, 0, .04, mt='tijolo', t='t'); fx(p, 0x3f7a55, 1.1, 2.5, 1.35, 1.95, -.2, .02); recado(p, 1.25, 2.35, 1.45, 1.85, .02, n=2); texto(p, 'ENGENHARIA', 2.0, 2.68, .17, .3, 0xefeee8, larg=1.7, grosso=.012)
    for q in ((4.6, 5.4, -.4, 3.5), (7.0, 8.2, -.4, 3.5), (10.1, L + .05, -.4, 3.5), (5.4, 7.0, 2.5, 3.5), (8.2, 10.1, 2.6, 3.5)): fx(p, VM, *q, 0, .07, t='t')
    fx(p, VM, 4.6, L + .05, 3.5, 3.62, -.3, .12); fx(p, VM, L, L + .06, -.4, 3.5, -4, .07); texto(p, 'TECCELL', 6.25, 2.85, .4, .07, 0xf0efea, larg=2.6, grosso=.03)
    fx(p, 0x3f63b5, 7.3, 7.65, 1.1, 1.5, .07, .09, t='t'); fx(p, 0xe9e8e3, 7.3, 7.6, 1.85, 2.2, .07, .09, t='t'); fx(p, 0xd9a13a, 7.75, 8.05, 1.85, 2.2, .07, .09, t='t'); recado(p, 7.15, 8.05, .5, .8, .07, n=2); recado(p, 4.75, 5.2, .6, 2.2, .07, 0xd77a72, 5); solido(p, 0, L, -D, 0, -1, h + .5)
def frentetec(p): L = p.L; tapete(p, 0, L, -p.D, 0, 'concreto', 0x9b978e, .13, 3); mureta(p, 0, 3.4, .35, 0xa9a297, 'pedra', z=-1.6); [planta(p, t, x, -2.3, s) for t, x, s in (('azaleia', .7, 1.0), ('buxinho', 1.7, .9), ('azaleia', 2.7, 1.1))]; solido(p, 0, 3.4, -1.75, -1.6, 0, .4)
def baldio(p): # terreno de terra batida com muro de tijolo no fundo e mureta branca na divisa
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'concreto', 0xa88763, .05, 4); [tapete(p, a, b, c, d, 'concreto', q, .075, 3) for a, b, c, d, q in ((1, 5, -12, -9, 0xb8804f), (4, 9, -7, -5, 0xb58a5c), (8, 12.6, -15, -12, 0x9c8a66))]
    with p.em(mv(0, 0, -D)): fx(p, 0xb06f4a, 0, 8.6, -.4, 2.7, -.2, 0, mt='tijolo', t='b'); fx(p, 0x9b978e, 0, 8.7, 2.7, 2.8, -.25, .05, mt='concreto'); [fx(p, 0x9b978e, x, x + .2, -.4, 2.7, 0, .05, mt='concreto', t='t') for x in (0, 2.8, 5.6, 8.4)]
    solido(p, 0, 8.6, -D - .2, -D, 0, 2.7); [planta(p, 'tufo', x, z, .7) for x, z in ((.6, -1), (.5, -5), (7, -17.5), (3, -18.3), (12.8, -9), (12.6, -4), (5.5, -18))]
    with p.lado('d'): mureta(p, .3, D, 1.35, 0xe0ded6, capa=0xd2cfc6)
    fx(p, 0xd9d6cc, -.02, .2, -.3, 1.9, -.6, -.35, mt='concreto'); solido(p, -.02, .2, -.6, -.35, 0, 1.9); solido(p, L - .18, L, -D, -.3, 0, 1.4)
def casafinal(p): # casa branca de telha marrom, garagem coberta à direita, já perto da Henrique Brunning
    L, D = p.L, p.D; h = 3.0; g = L - 3.4; corpo(p, 0, g, -D, 0, h, BR, [J(.8, .95, 1.5, 1.2, n=2, cq=0x5a4436, fino=1), P_(3.0, .95, pc=0x5a3c2a), J(4.8, .95, 1.7, 1.2, n=3, cq=0x5a4436, fino=1)], lados(jan((2, 6), 1, 1.4, 1.1)), lados(jan((2, 6), 1, 1.4, 1.1)), lados(jan((2,), 1, 1.4, 1.1)), suj=.6); quatro_aguas(p, 0, g, -D, 0, h + .05, 1.75, .65, 0x7d6258)
    fx(p, 0xe2e0d8, g - .1, L, 2.6, 2.8, -6.5, .3, mt='reboco'); [pilar(p, 0xd9c9a6, L - .2, -.3, 2.6, z, .14, 'reboco') for z in (.1, -6.2)]; fx(p, 0xc9b48c, 2.6, 4.3, 2.5, 2.62, 0, 1.0, mt='reboco'); solido(p, 0, g, -D, 0, -1, h); [solido(p, L - .34, L - .06, z - .14, z + .14, 0, 2.6) for z in (.1, -6.2)]
CR = 0xcbb78c
def murofinal(p): # quatro pilares bege largos, réguas claras entre eles, arbusto na frente de cada pilar, palmeiras no gramado
    L, D = p.L, p.D; tapete(p, 0, L, -D, -.2, 'grama', 0xffffff, .06, 4); tapete(p, L - 4.4, L - .8, -D, -.2, 'concreto', 0xaaa69b, .1, 3); X = [(-.0, .3), (2.55, 4.0), (6.0, 7.5), (9.4, 10.9), (L - .4, L)]
    for i, (a, b) in enumerate(X):
        fx(p, CR, a, b, -.4, 1.3, -.22, 0, mt='reboco', t='b'); fx(p, 0xb3a078, a - .03, b + .03, 1.3, 1.36, -.25, .03, mt='reboco')
        if i in (1, 2, 3): planta(p, 'buxinho', (a + b) / 2, .28, 1.0)
        if i < 4: q = X[i + 1][0]; mureta(p, b, q, .3, 0xd9d6cc, z=-.05, e=.12); p.mat('liso', 0xb4b8b8); [p.cx(b, q, y, y + .24, -.13, -.09, 0, 'ed') for y in (.42, .72, 1.02)]
    solido(p, 0, L, -.25, .02, 0, 1.36); [planta(p, 'palm', x, z, s, 1) for x, z, s in ((4.6, -3.4, .42), (8.6, -3, .4), (11.3, -5.2, .45))]; planta(p, 'azaleia', 2.0, -4.6, 1.0)
    with p.lado('d'): mureta(p, .3, D, 1.2, 0xe4e2da, capa=0xd2cfc6); 
    solido(p, L - .15, L, -D, 0, 0, 1.2)
# ---------- lado norte ----------
def placas(sem=1): # muro do estádio: placas de concreto caiadas entre montantes
    def f(p):
        n = round(p.L / 1.95); w = p.L / n
        for i in range(n):
            v = (i * 7 + sem) % 3
            def g(): p.mat('concreto', [0xecebe8, 0xe2e2e0, 0xf0eeea][v], 3 + v * 11, w, 2.2); p.cx(.05, w - .05, -.4, 2.15, -.07, -.02, 0, 'bed'); p.mat('concreto', 0xb4b2ac); [p.quad((.05, y, -.015), (w - .05, y, -.015), (w - .05, y + .018, -.015), (.05, y + .018, -.015)) for y in (.55, 1.08, 1.62)]; p.mat('concreto', 0xc6c5c0); p.cx(-.06, .06, -.4, 2.22, -.1, .03, 0, 'b')
            p.peca(('placa', v), i * w, 0, 0, g)
        p.mat('concreto', 0xc6c5c0); p.cx(p.L - .06, p.L + .06, -.4, 2.22, -.1, .03, 0, 'b'); solido(p, 0, p.L, -.1, .03, -1, 2.2)
    return f
def batentes(p): # vagas de frente para o muro: blocos de concreto claros e escuros, um pouco tortos
    def f(): p.mat('concreto', 0xb9b6ad); p.cx(-.75, .75, .15, .36, -.09, .09, 0, 'b'); p.mat('concreto', 0x4c4a47); [p.cx(x, x + .3, .151, .362, -.092, .092, 0, 'b') for x in (-.45, .15)]
    for i in range(int(p.L // 2.55)): x = 1.2 + i * 2.55; p.peca(('bat',), x, 0, 1.7 + .06 * (i % 3), f, mv(0, 0, 0, (-.12, .05, .16, -.04)[i % 4])); solido(p, x - .7, x + .7, 1.55, 1.95, 0, .3)
def refletorcampo(p): # poste alto de concreto com refletores do estádio
    p.mat('concreto', 0x7f8284); p.tubo([(0, -.5, 0), (0, 11.5, 0)], [.17, .1], 8, 0, 1); p.mat('liso', 0x2a2d2f); p.cx(-.9, .9, 11.2, 11.3, -.05, .05); [p.cx(x - .2, x + .2, 11.0, 11.45, -.3, -.06) for x in (-.65, 0, .65)]; solido(p, -.17, .17, -.17, .17, 0, 11)
def onibus(p): # abrigo de concreto verde e creme
    L, D = p.L, p.D; v, c = 0x6d957a, 0xddd5bd; fx(p, c, 0, L, -.3, 2.35, -D, -D + .12, mt='reboco', t='b'); [fx(p, c, a, a + .12, -.3, 2.35, -D, -.25, mt='reboco', t='b') for a in (0, L - .12)]; [fx(p, v, *q, mt='reboco') for q in ((-.01, L + .01, .1, .9, -D - .01, -D + .13), (-.01, .13, .1, .9, -D, -.24), (L - .13, L + .01, .1, .9, -D, -.24))]; fx(p, v, -.2, L + .2, 2.35, 2.55, -D - .15, .15, mt='concreto'); fx(p, 0xa9a59a, .15, L - .15, .55, .65, -D + .12, -D + .55, mt='concreto'); [fx(p, 0xa9a59a, x, x + .12, 0, .55, -D + .15, -D + .5, mt='concreto', t='c') for x in (.4, L - .5)]
    solido(p, 0, L, -D, -D + .55, 0, 2.4); solido(p, 0, .12, -D, -.25, 0, 2.4); solido(p, L - .12, L, -D, -.25, 0, 2.4)
BC = 0xdedcd7
def nutrisil(p): # quatro pisos: agropecuária de portas gradeadas embaixo; em cima, sacadas embutidas dos dois lados de um pano cego
    L, D = p.L, p.D; H = 13.2; f = [V_(.9, .1, 2.1, 2.5, n=4, cq=0x9ba19f, ramo=1), V_(5.0, .1, 2.2, 2.5, n=4, pf=2, cq=0x9ba19f, ramo=1)]
    lat = [J(x, y, 1.1, .95, n=2, cq=0x4b5052, fino=1) for x in (3.5, 8.5, 13.5, 18) for y in (5.1, 8.2, 11.3)]
    corpo(p, 0, L, -D, 0, 3.75, BC, f, suj=.6); corpo(p, 0, L, -D, -.6, H, BC, [], lados(lat), lados(lat[3:]), lados(jan((1.5, 5.5), 5.1, 1.4, 1.1) + jan((1.5, 5.5), 8.2, 1.4, 1.1)), y0=3.7, suj=.7)
    z = .85; Y = [3.75, 6.85, 9.95]
    with p.em(mv(-.25, 0, z)): # corpo avançado
        W = L + .5; vs = []
        for i, y in enumerate(Y):
            for x, w in ((.35, 2.75), (4.75, 3.2)): vs.append(dict(t='o', x=x, y=y + 1.12, w=w, h=1.8, d=1.35, fc=0xcfcdc7, piso=0xb0aca2, vs=[J(x + w * .3, y + 1.14, w * .5, 1.7, n=3, cq=0x3f4446, ps=0, fino=1)]))
        parede(p, 0, W, 3.75, H, BC, vs, suj=.6)
        for x, s in ((0, -1), (W, 1)): a, b = (-z - .7, 0) if s < 0 else (0, -z - .7); p.mat('reboco', BC, 9, 1, 99); p.quad((x, 3.75, a), (x, 3.75, b), (x, H, b), (x, H, a))
        p.mat('reboco', 0xc9c7c0); p.quad((0, 3.75, -z), (W, 3.75, -z), (W, 3.75, 0), (0, 3.75, 0)); [fx(p, 0xb7b4ac, -.03, W + .03, y - .06, y + .1, 0, .05, mt='reboco', t='t') for y in Y]; [fx(p, 0xa39f98, -.03, W + .03, y + 1.02, y + 1.12, 0, .04, mt='granito', t='t') for y in Y]
        for i, y in enumerate(Y): # guarda-corpo de vidro; o piso do meio está fechado com vidro de cima a baixo
            for x, w in ((.35, 2.75), (4.75, 3.2)): espelho(p, 0x8c9596, w, 1); t = y + (1.62 if i != 1 else 2.9); p.quad((x, y + 1.12, -.05), (x + w, y + 1.12, -.05), (x + w, t, -.05), (x, t, -.05)); p.mat('alu', 0x8d9294); p.cx(x, x + w, t - .03, t + .02, -.08, -.02); i == 1 and [p.cx(x + w * j / 4 - .02, x + w * j / 4 + .02, y + 1.12, t, -.07, -.03, 0, 'tcb') for j in range(1, 4)]
    platibanda(p, -.25, L + .25, -D, z, H - .05, .5, BC); fx(p, BC, 1, 5, H, H + 2.2, -12, -7, mt='reboco', t='b')
    fx(p, 0xdfe0da, 3.3, 4.35, .9, 2.55, 0, .04, t='t'); fx(p, 0x5f9a3e, 3.35, 4.3, .95, 1.55, .04, .05, t='t'); fx(p, 0xd7a63a, 3.5, 3.95, 1.1, 1.4, .05, .06, t='t'); fx(p, 0x7a3a2c, 3.45, 3.75, 1.75, 2.1, .04, .05, t='t'); fx(p, 0x2d3f7a, 3.85, 4.2, 1.75, 2.1, .04, .05, t='t'); recado(p, 3.45, 4.2, 2.2, 2.45, .04, 0x4a78b5, 1); split(p, 3.7, 2.85, 0)
    fx(p, 0xe3c231, 7.3, L, .4, 3.5, 0, .06, t='t'); fx(p, 0x3f8a48, 7.3, L, .4, .75, .06, .07, t='t')
    with p.em(mv(7.53, .85, .06) @ giro(math.pi / 2)): texto(p, 'NUTRISIL', 1.25, -.0, .19, 0, 0x2f7a3a, larg=2.4, grosso=.02); texto(p, 'AGROPECUÁRIA', 1.25, -.3, .15, 0, 0x2f7a3a, larg=2.4, grosso=.012)
    solido(p, -.25, L + .25, -D, 0, -2, H); solido(p, -.25, L + .25, 0, z, 3.7, H)
def passagem(p): portao_(p, .05, p.L - .05, 2.4, 0xe0dfd9, 1, 0, .11, 1); solido(p, 0, p.L, -.05, .05, 0, 2.4)
CM, AM = 0xe0d7b8, 0xc99a2e
def musical(p): # três pisos com proa em V no meio, sacadas à esquerda, faixa amarela no alto e letreiro preto quebrado em dois panos
    L, D = p.L, p.D; H = 10.3; W = 0xe2dfd6; f = [dict(t='p', x=2.4, y=.05, w=.95, h=2.3, pc=0xd6d5cf), V_(5.35, .35, 2.2, 2.35, n=3, cq=PR, ramo=3)]; lat = [J(x, y, .9, .9, n=1, cq=0x5a3034, fino=1) for x in (4, 10, 16, 22) for y in (4.7, 7.9)]
    for y in (3.9, 7.1): f += [dict(t='o', x=.2, y=y + .1, w=2.7, h=2.55, d=1.5, fc=W, piso=0xa8a49b, vs=[J(1.0, y + .15, 1.5, 2.1, n=2, cq=0x4a3034, ps=0, fino=1)]), J(5.6, y + 1.05, 1.5, 1.05, n=2, cq=0x4a2228, fino=1)]
    corpo(p, 0, L, -D, 0, H, CM, f, lados(lat), lados(lat), lados(jan((1.5, 5), 4.9, 1.4, 1.1)), suj=.6)
    P = [(3.1, 0), (4.15, 1.15), (5.2, 0)]; volume(p, P, 3.6, H + .9, W, baixo=1); p.mat('reboco', AM, 5, 9, 99); [p.corre([(.03, a), (.03, b)], P, 0) for a, b in ((H - .9, H + .93), (6.5, 7.3))]
    fx(p, AM, -.1, 3.1, H - .85, H + .15, 0, .12, mt='reboco', t='t'); fx(p, AM, 5.2, L + .1, H - .85, H + .15, 0, .12, mt='reboco', t='t'); fx(p, AM, L - .55, L, -.4, H - .8, 0, .16, mt='reboco', t='t'); fx(p, AM, 4.0, 4.4, -.4, 3.4, .55, .95, mt='reboco', t='b'); fx(p, W, 0, .25, 3.6, H - .8, 0, .1, mt='reboco', t='t')
    for y in (3.9, 7.1): fx(p, W, .1, 3.0, y - .15, y + .95, .0, .7, mt='reboco', t='t'); fx(p, 0x8f8a80, .1, 3.0, y + .95, y + 1.0, .0, .72, mt='granito', t='')
    G = [(-.15, 0), (-.15, 1.35), (5.0, 1.35), (L + .5, .55), (L + .5, 0)]; volume(p, G, 3.35, 3.6, AM); volume(p, G, 3.6, 5.05, 0x17181a, 'liso')
    texto(p, 'Musical', 1.75, 4.38, .5, 1.36, 0xf0efea, larg=2.4, grosso=.03); texto(p, 'Philippi', 1.75, 3.78, .5, 1.36, 0xf0efea, larg=2.4, grosso=.03)
    a = math.atan2(.8, L + .5 - 5.0)
    with p.em(mv(5.0, 0, 1.36, a)): texto(p, 'Musical', 1.1, 4.4, .36, 0, 0xf0efea, larg=1.35, grosso=.02); texto(p, 'Philippi', 1.1, 3.95, .36, 0, 0xf0efea, larg=1.35, grosso=.02); p.mat('liso', 0xc9862c); p.disco(2.55, 4.15, .02, .2, 10); p.disco(2.8, 4.25, .02, .15, 10); p.tubo([(2.8, 4.25, .02), (3.35, 4.65, .02)], .03, 4)
    p.mat('liso', 0x25282a)
    for x in (.75, 1.6): p.disco(x, 1.35, .02, .15, 9); p.disco(x + .06, 1.6, .02, .11, 9); p.tubo([(x + .05, 1.6, .02), (x + .25, 2.2, .02)], .02, 4) # guitarras pintadas na parede
    duas_aguas(p, .2, L - .2, -D, -1.5, H, 1.5, .1, 0x8b8f90, 'fibro', CM, 1, 0x77797a); laje(p, 0, L, -D, 0, H, 0x9b9890); solido(p, 0, L, -D, 0, -2, H); solido(p, 4.0, 4.4, .55, .95, 0, 3.4); solido(p, -.1, L + .4, 0, 1.3, 3.4, 5)
def patiomusical(p): # paralelepípedo com balizas amarelas
    L = p.L; tapete(p, 0, L, -p.D, 0, 'ladrilho', 0x8a857c, .19, 1.5)
    for x in (1.0, 3.4, 5.8, 7.6): p.mat('liso', 0xd9a92a); p.tubo([(x, 0, -.5), (x, .85, -.5)], .055, 6, 0, 1); solido(p, x - .06, x + .06, -.56, -.44, 0, .85)
def condominio(p): # muro branco de ripas com a placa preta, pilares nas pontas e a entrada comprida de bloquete com palmeiras
    L, D = p.L, p.D; m = 8.6 # à esquerda a entrada, à direita o muro
    x0 = L - m + .9; tapete(p, .1, x0 - .3, -D, .0, 'ladrilho', 0x8f8c85, .1, 4); w = 0xe2e1dc; mureta(p, x0, L, .35, w, z=-.3); p.mat('liso', w); [p.cx(x0, L, y, y + .17, -.42, -.38, 0, 'ed') for y in (.45, .7, .95, 1.2, 1.45)]; [pilar(p, w, x, -.4, 1.85, -.4, .16, 'reboco') for x in (x0, x0 + 4.9, x0 + 6.3, L - .1)]
    fx(p, 0xe2e1dc, x0 + 6.3, L - .1, .3, 1.8, -.5, -.3, mt='reboco'); fx(p, 0x8f9496, x0 + .5, x0 + 2.9, .75, 1.55, -.38, -.34); recado(p, x0 + .7, x0 + 2.7, .9, 1.45, -.34, 0xb9bdbf); fx(p, 0x1a1b1d, x0 + 3.55, x0 + 4.75, .7, 1.65, -.38, -.32); texto(p, 'CONDOMÍNIO', x0 + 4.15, 1.3, .12, -.32, 0xe4e3de, larg=.9, grosso=.01); texto(p, 'CONRADO', x0 + 4.15, 1.08, .13, -.32, 0xe4e3de, larg=.8, grosso=.01); texto(p, 'PHILIPPI', x0 + 4.15, .87, .13, -.32, 0xe4e3de, larg=.8, grosso=.01); solido(p, x0 - .15, L, -.6, -.2, 0, 1.8)
    tapete(p, x0 - .2, L, -D, -.7, 'grama', 0xffffff, .06, 4); [planta(p, 'palm', x, z, s, 1) for x, z, s in ((L - 1.4, -9, .5), (L - 3.2, -15, .55), (L - 3.4, -21, .5), (L - 3.4, -27, .55))]; [planta(p, 'buxinho', L - 3.6, z, 1.4) for z in (-12, -18, -24)]; carro(p, x0 - 1.6, -17, math.pi / 2, 0xb9bcbe, 0); carro(p, x0 - 1.6, -23.5, math.pi / 2, 0xe2e3e2, 1); carro(p, x0 - 1.6, -30, math.pi / 2, 0x43484d, 0); fx(p, 0xe2e1dc, 0, .25, -.3, 2.1, -1.0, -.6, mt='reboco'); solido(p, 0, .25, -1, -.6, 0, 2.1)
def estetica(p): # clínica baixa cinza-clara: placa escura no alto, porta escura de moldura branca e porta de vidro alta
    L, D = p.L, p.D; c = 0xb9bcc2; corpo(p, 0, L, -D, 0, 4.4, c, [V_(3.1, .1, 1.7, 2.8, n=2, pf=1, cq=0x7f8588, ramo=2), dict(t='p', x=.75, y=.05, w=1.0, h=2.4, pc=0x24272a)], lados(jan((3, 8, 12), 1.4, 1.2, 1)), [], [], suj=.4); platibanda(p, 0, L, -D, 0, 4.3, .3, 0xaeb1b8)
    [fx(p, 0xe4e4e1, *q, 0, .09, mt='reboco', t='t') for q in ((.45, .75, -.3, 2.75), (1.75, 2.05, -.3, 2.75), (.75, 1.75, 2.45, 2.75))]; fx(p, 0x55585f, 2.4, 5.2, 3.15, 4.3, 0, .12, t='t'); texto(p, 'CENTRO DE', 3.8, 3.85, .2, .12, 0xe4e3de, larg=1.4, grosso=.012); texto(p, 'ESTÉTICA', 3.8, 3.42, .27, .12, 0xe4e3de, larg=1.8, grosso=.015); fx(p, 0xdcdde0, 5.3, 5.75, -.3, 4.5, 0, .1, mt='reboco', t='t'); [arandela(p, x, 2.0, .02) for x in (2.6, 5.05)]; solido(p, 0, L, -D, 0, -1, 4.5)
AZ = 0x4b5461
def barbearia(p): # caixa azul-acinzentada escura com riscos dourados finos; porta e janela na parede do lado da clínica
    L, D = p.L, p.D; H = 4.5; corpo(p, 0, L, -D, 0, H, AZ, [], [V_(2.3, .7, 1.2, 1.7, n=1, cq=PR, ramo=2), dict(t='p', x=4.4, y=.05, w=1.1, h=2.5, pc=0x17181a)], [], [], suj=.25); platibanda(p, 0, L, -D, 0, H - .1, .2, AZ, rufo=0x3a3f45)
    p.mat('liso', 0xb09a62); [p.tubo([(*a, .012), (*b, .012)], .011, 4) for a, b in (((.2, 4.4), (3.6, .1)), ((1.6, 4.4), (.3, 1.6)), ((2.2, 4.4), (4.4, .1)), ((3.3, .1), (5.6, 4.4)), ((4.9, .1), (7.9, 3.2)), ((6.9, 4.4), (5.2, 1.9)), ((7.4, .1), (L - .1, 2.2)))]; fx(p, 0x3c444f, .9, .95, .1, 3.3, 0, .012, t='t')
    fx(p, 0x1b1d20, 5.1, 7.6, 2.55, 3.25, 0, .05); texto(p, 'BARBEARIA', 6.35, 2.75, .28, .05, 0xe9e8e3, larg=2.0, grosso=.02); p.mat('liso', 0xc9ccce); p.disco(2.2, 1.6, .015, .16, 12, .11); fx(p, 0xc9ccce, 1.95, 2.45, 1.2, 1.27, 0, .02, t='t')
    with p.lado('d'): fx(p, 0xe4e4e1, 2.75, 3.05, .75, 1.5, .02, .12)
    [planta(p, 'buxinho', -.7, -z, 1.6) for z in (.6, 1.7, 2.8, 3.9)]; planta(p, 'vasocapim', L + .7, -7.4, .8); solido(p, 0, L, -D, 0, -1, H)
VP, VL, BP = 0x5b7672, 0xc6cfb8, 0xc6bc9c
def procycling(p): # quatro pisos: pano de pastilha bege que vira xadrez verde embaixo, prumada verde-escura e sacadas de vidro à direita
    L, D = p.L, p.D; H = 13.8; g = 4.05; lat = lados([J(x, y, 1.4, 1.15, n=2, cq=0x53585a, fino=1) for x in (4, 8.5, 13, 17.5, 22) for y in (5.2, 8.3, 11.4)])
    f = [V_(1.0, .1, 3.4, 2.7, n=4, pf=2, cq=PR, ramo=1), R_(4.9, 1.6, 2.75, pc=0xd6d7d6), R_(6.9, 2.4, 2.75, pc=0xd6d7d6), P_(9.8, 1.0, 2.3, pc=0xc9cbca)]; Y = (4.3, 7.4, 10.5)
    for i, y in enumerate(Y): f += [J(5.25, y + 1.35, .8, .85, n=1, cq=0x33373a, fino=1), dict(t='o', x=6.6, y=y + .05, w=L - 6.8, h=2.6, d=1.4, fc=VL, piso=0xa8a49b, vs=[J(7.5, y + .1, 2.6, 2.1, n=3, cq=0x33373a, ps=0, fino=1)])]
    corpo(p, 0, L, -D, 0, H, VL, f, lat, lat, lat[:9], suj=.5); q = 1.55
    [fx(p, 0xdcdcd8, a, b, -.4, 4.0, 0, .05, mt='reboco', t='t') for a, b in ((0, 1.0), (4.4, 4.9), (6.5, 6.9), (9.3, 9.8), (10.8, L))]; p.mat('pastilha', BP, 3, 9, 99); p.cx(-.02, 4.7, 4.1, H, 0, q, 0, 'tb'); p.mat('reboco', BP); p.quad((-.02, 4.1, 0), (4.7, 4.1, 0), (4.7, 4.1, q), (-.02, 4.1, q)); e = 4.72 / 16; G = np.random.default_rng(2)
    for j in range(8):
        for i in range(16):
            if (i + j) % 2 if j > 2 else G.random() < .8 - j * .1: 
                if j > 5 and G.random() < .5: continue
                p.mat('pastilha', VP, 3, 9, 99); x, y = -.02 + i * e, 4.1 + j * e; p.quad((x, y, q + .008), (x + e, y, q + .008), (x + e, y + e, q + .008), (x, y + e, q + .008))
    vs = [J(5.25, y + 1.35, .8, .85, n=1, cq=0x33373a, fino=1) for y in Y]; p.mat('pastilha', VP, 3, 9, 99); [p.cx(a, b, c, d, 0, .5, 0, 't') for a, b, c, d in ((4.7, 5.25, 4.0, H + .5), (6.05, 6.6, 4.0, H + .5), *((5.25, 6.05, c, d) for c, d in zip((4.0, *(y + 2.2 for y in Y)), (*(y + 1.35 for y in Y), H + .5))))]
    for i, y in enumerate(Y): # sacadas da direita
        fx(p, VL, 6.6, L + .1, y - .25, y + .12, 0, 1.0, mt='reboco', t='t'); fx(p, VP, 6.6, L + .1, y - .3, y - .25, 0, 1.02, mt='reboco', t='t'); t = y + (1.15 if i != 1 else 2.75); espelho(p, 0x9fb3b0 if i != 1 else 0x5d6b70, 4, 1); p.quad((6.65, y + .2, .95), (L + .05, y + .2, .95), (L + .05, t, .95), (6.65, t, .95)); p.quad((L + .05, y + .2, .95), (L + .05, y + .2, 0), (L + .05, t, 0), (L + .05, t, .95)); p.mat('alu', 0x3a3f42 if i == 1 else 0xb4b8b8); p.cx(6.62, L + .08, t, t + .05, .91, .99); [p.cx(x - .025, x + .025, y + .12, t, .93, .985, 0, 'tb') for x in np.linspace(6.65, L + .05, 5)]
    fx(p, BP, 4.7, L + .1, H - .55, H + .5, 0, 1.0, mt='pastilha'); platibanda(p, 0, L, -D, 0, H - .05, .55, VL); fx(p, 0x7f9578, 2, 7, H, H + 2.7, -16, -10, mt='reboco', t='b')
    for i, y in enumerate(Y): # sacadas do lado, na ponta esquerda
        fx(p, VL, -1.2, 0, y - .2, y + .1, -4.6, -.6, mt='reboco', t='d'); espelho(p, 0x8fa3a3, 4, 1); [p.quad(*w) for w in (((-1.18, y + .1, -4.5), (-1.18, y + .1, -.65), (-1.18, y + 1.15, -.65), (-1.18, y + 1.15, -4.5)), ((-1.18, y + .1, -.65), (0, y + .1, -.65), (0, y + 1.15, -.65), (-1.18, y + 1.15, -.65)))]
    fx(p, 0xe2e2df, 0, L, 2.95, 4.05, 0, .1, mt='reboco', t='t'); fx(p, 0x4d5357, -3.9, 4.6, 3.35, 4.95, 1.3, 1.75); fx(p, 0xc46a2a, -3.9, 4.8, 3.2, 3.35, 0, 1.75); fx(p, 0xc46a2a, 4.8, 9.2, 3.12, 3.18, .1, .13, t='t'); texto(p, 'PROCYCLING', 1.9, 4.25, .42, 1.75, 0xe2b52e, larg=3.5, grosso=.03); texto(p, 'BIKE SHOP', 2.5, 3.72, .3, 1.75, 0xeceae4, larg=2.1, grosso=.02); fx(p, 0xb8262a, .25, 1.0, 3.6, 4.0, 1.75, 1.77, t='t')
    texto(p, 'MOTO SILVA', -2.0, 4.0, .42, 1.75, 0xeceae4, larg=3.0, grosso=.03); fx(p, 0xe3c231, -3.75, -3.0, 4.6, 5.2, 1.2, 1.8); fx(p, 0x2c3033, 9.7, L - .1, 3.15, 3.85, .1, .16, t='t'); recado(p, 9.9, 11.3, 3.3, 3.7, .16, n=2); solido(p, 0, L, -D, 0, -2, H); solido(p, 0, 4.7, 0, q, 4, H)
def motosilva(p): # loja baixa colada no prédio: colunas laranja e vidro
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 4.4, 0xc6c9c4, [V_(.45, .1, L - .7, 2.75, n=3, pf=2, cq=PR, ramo=1)], [], lados(jan((3, 8), 1.6, 1.6, 1)), [], suj=.5); platibanda(p, 0, L, -D, 0, 4.3, .4, 0xc6c9c4); fx(p, 0xc46a2a, 0, .4, -.3, 3.2, 0, .35, mt='reboco', t='t'); fx(p, 0x3f7a55, 1.6, 2.6, 2.35, 2.75, .0, .05, t='t'); solido(p, 0, L, -D, 0, -1, 4.4); solido(p, 0, .4, 0, .35, 0, 3.2)
def vagas(p): # vagas com murinho azul e arbustos do lado da loja amarela
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'ladrilho', 0x9d9a93, .187, 3); fx(p, 0x31568f, 0, .22, -.3, .45, -D + .3, -1.8, mt='reboco', t='b'); solido(p, 0, .22, -D + .3, -1.8, 0, .5); [planta(p, 'buxinho', .85, z, 1.6) for z in (-3.0, -4.6, -6.4)]; carro(p, 5.0, -5.4, math.pi / 2 - .5, 0xe2e3e2, 1, .19); carro(p, 13.4, -5.6, math.pi / 2, 0x3f464d, 1, .19)
AA, AB = 0xd9a02a, 0x2c559c
def lojaamarela(p): # loja térrea amarela de rodapé azul com testeira alta; nome escondido na foto, só o desenho escuro no meio
    L, D = p.L, p.D; H = 4.9; f = [V_(1.35, .95, 1.75, 1.6, n=2, cq=0x3d4a58, ramo=1), dict(t='o', x=4.3, y=.2, w=3.4, h=2.55, d=.9, fc=AA, piso=0xb9b5aa, vs=[V_(4.4, .22, 2.4, 2.4, n=3, pf=2, cq=0xc9cbca, ramo=1)]), V_(8.75, .95, 1.75, 1.6, n=1, cq=0x3d4a58, ramo=2)]
    corpo(p, 0, L, -D, 0, H, AA, f, lados(jan((4, 10), 1.6, 1.6, 1)), lados(jan((4, 10), 1.6, 1.6, 1)), [], suj=.4); platibanda(p, 0, L, -D, 0, H - .1, .15, AA); fx(p, AA, -.12, L + .12, 3.05, H + .05, 0, .28, mt='reboco', t='t'); fx(p, 0xb98420, -.12, L + .12, 3.0, 3.06, 0, .3, mt='reboco', t='t')
    for a, b in ((0, 4.3), (7.7, L)): fx(p, AB, a, b, -.4, .75, 0, .05, mt='reboco', t='t')
    for q in 'de':
        with p.lado(q): fx(p, AB, 0, D, -.4, .75, 0, .04, mt='reboco', t='t')
    fx(p, AB, 6.95, 7.65, .22, 1.7, -.85, -.8); fx(p, 0xb9b5aa, 4.1, 7.9, -.3, .2, 0, .5, mt='concreto', t='b'); xm = L / 2; k = 0x243a78; p.mat('liso', k)
    for P in ([(-.55, 4.75), (-.1, 4.35), (.35, 4.4), (.6, 4.6), (.3, 4.2), (.05, 4.0), (-.3, 4.05), (-.15, 4.3)], [(-.35, 4.0), (.25, 3.95), (.45, 3.75), (-.1, 3.8)]): F = orelhas(P); p._p([(xm + a, b, .3) for a, b in P], [(0, 0, 1)] * len(P), P, F)
    recado(p, xm - 1.2, xm + 1.2, 3.42, 3.72, .28, k, 1); recado(p, .4, 2.7, 3.22, 3.42, .28, k, 1); recado(p, L - 4.1, L - .3, 3.22, 3.42, .28, k, 1); solido(p, 0, 4.3, -D, 0, -1, H); solido(p, 7.7, L, -D, 0, -1, H); solido(p, 4.3, 7.7, -D, -.9, -1, H)
def patioamarela(p): # bloquete avermelhado, passeio com bolas de buxo e placa em poste na esquina
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'ladrilho', 0x96736a, .188, 3); tapete(p, 5.7, 7.5, -D, 0, 'concreto', 0xb0aba0, .2, 3); [planta(p, 'buxinho', x, z, .9) for x in (5.4, 7.8) for z in (-3.0, -4.4, -5.8)]; planta(p, 'buxinho', L - .5, -D + 1, 1.5)
    p.mat('liso', 0x25282a); p.tubo([(-1.0, -.4, -5.0), (-1.0, 2.7, -5.0)], .08, 7); fx(p, 0x25282a, -2.1, .1, 2.6, 4.3, -5.15, -4.9); fx(p, AA, -1.8, .15, 2.68, 4.2, -5.0, -4.86); recado(p, -1.6, -.5, 3.0, 3.8, -4.86, 0x243a78, 2); fx(p, 0x243a78, -.4, 0, 3.2, 3.8, -4.86, -4.85, t='t'); solido(p, -1.1, -.9, -5.1, -4.9, 0, 3); planta(p, 'buxinho', -.5, -7.5, 1.6)
# ---------- lugares ----------
q = lambda s, k, r: (s, guia(s, k) + k * r) # ponto recuado r metros da guia
livre('spm kids', (1.8, 11.7), (9.9, 13.6), 24, spm); livre('magazine', (10.3, 13.6), (22.0, 16.3), 26, magazine); livre('frente magazine', (10.3, 9.4), (22.0, 12.1), 5, frentemagazine, cola=1)
livre('advocacia', (23.6, 19.2), (35.9, 20.7), 11, advocacia); livre('jardim adv', (23.6, 14.5), (35.9, 16.0), 7, jardimadv, cola=1); livre('veiculos', (36.6, 21.0), (45.7, 21.0), 25, veiculos); livre('rampa', (36.6, 15.8), (45.7, 15.8), 5.2, rampa, cola=1)
livre('patio carros', (46.0, 15.5), (69.3, 15.2), 30, patiocarros, cola=1); livre('telheiro', (47.0, 39.0), (68.5, 38.8), 8, galpaoaberto)
livre('bar', (81.7, 14.9), (89.0, 14.2), 19, bar); livre('casa verde', (90.4, 17.6), (101.2, 16.6), 17, casaverde); livre('frente verde', (89.6, 13.4), (101.2, 12.3), 4.6, frenteverde, cola=1); livre('horta', (101.4, 12.3), (124.6, 10.2), 24, horta, cola=1); livre('palma', (124.8, 12.4), (128.4, 12.1), 6, palmaleque, cola=1)
livre('teccell', (128.9, 12.4), (139.9, 11.4), 20, teccell); livre('frente tec', (128.9, 8.9), (139.9, 7.9), 3.6, frentetec, cola=1); livre('baldio', (140.4, 8.1), (154.6, 6.8), 19.5, baldio, cola=1); livre('muro final', (155.0, 6.9), (168.6, 5.7), 12, murofinal, cola=1); livre('casa final', (156.6, 19.0), (167.6, 18.0), 11, casafinal)
livre('muro estadio 1', (84.6, -1.5), (72, -1.6), 1, placas(1), cola=1); livre('muro estadio 2', (72, -1.6), (5.2, -11.0), 1, placas(2), cola=1); livre('muro estadio 3', (84.8, -30), (84.6, -1.5), 1, placas(0), cola=1); livre('batentes', (71, -1.7), (6, -10.9), 1, batentes, cola=1); livre('refletor 1', (78, -9), (77, -9), 1, refletorcampo, cola=1); livre('refletor 2', (8.6, -22), (7.6, -22), 1, refletorcampo, cola=1); livre('onibus', (56.2, .5), (53.0, .5), 1.7, onibus)
livre('nutrisil', (95.9, -5.4), (88.0, -4.7), 20, nutrisil); livre('passagem', (97.3, -13), (96.1, -13), 1, passagem, cola=1); livre('musical', (105.2, -9.6), (97.3, -8.9), 26, musical); livre('patio musical', (105.2, -3.2), (97.3, -2.5), 6.3, patiomusical, cola=1); livre('condominio', (121.6, -4.8), (105.6, -3.3), 38, condominio, cola=1)
livre('estetica', (128.7, -12.2), (122.6, -11.7), 13, estetica); livre('barbearia', (137.3, -9.0), (128.9, -8.2), 14, barbearia); livre('procycling', (150.4, -15.5), (138.7, -14.4), 26, procycling); livre('moto silva', (154.3, -15.9), (150.5, -15.5), 14, motosilva); livre('vagas', (154.4, -7.4), (137.4, -5.8), 8.4, vagas, cola=1)
livre('loja amarela', (166.3, -17.2), (154.7, -16.1), 14, lojaamarela); livre('patio amarela', (166.3, -8.5), (154.7, -7.4), 8.7, patioamarela, cola=1)
livre('portico 1', (18.0, guia(18, 1) + .6), (19.0, guia(19, 1) + .6), .2, portico(3.2, 1)); livre('portico 2', (134.6, guia(134.6, -1) - .7), (133.6, guia(133.6, -1) - .7), .2, portico(3.2, 1))
for i, (s0, s1, k, fundo, c, t) in enumerate(((3.4, 22.5, 1, lambda s: 11.9 + (s - 1.8) * .232, 0xa19c92, 1), (6, 71.5, -1, lambda s: np.interp(s, (5.2, 72), (-10.9, -1.7)), 0x8d8982, 0), (72, 84.4, -1, lambda s: -1.45, 0x8d8982, 0), (85, 97.2, -1, lambda s: -4.7 - (s - 88) * .09, 0xa5a199, 1), (97.4, 121.4, -1, lambda s: guia(s, -1) - 2.2, 0xa5a199, 1), (121.7, 137.8, -1, lambda s: -12.0 if s < 128.8 else -8.3 - (s - 129) * .1, 0xa8a49c, 1), (137.9, 167.5, -1, lambda s: guia(s, -1) - 2.3, 0xa5a199, 1))): a, b, f = piso_guia(s0, s1, k, fundo, c, t); livre('calcada %d' % i, a, b, 12, f, cola=1)
