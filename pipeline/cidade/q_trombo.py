# Avenida Monsenhor Frederico Trombock, lado oeste: da Phillippi até a esquina do SAMAE, pela ficha tromb_oeste (Street View de junho de 2025) e a vista aérea.
# s em metros a partir do cruzamento da Tombrock com a entrada em A. Lado 'e' = x cresce com s. Lado 'd' = x = s1 - s. As transversais cruzam em s 37, 110, 187 e 259.
from leve import *
import leve
R = Rua((-90, -184), (-283, -357)); P = R.poe
TIRA = [[-163.4, -205.0], [-166.2, -218.8], [-185.5, -214.1], [-225.1, -267.4], [-235.6, -279.6], [-263.1, -292.4], [-275.4, -307.0], [-292.1, -316.5], [-168.7, -277.7], [-182.9, -291.0], [-199.6, -298.0], [-206.2, -310.9], [-231.6, -327.8]]
W_, AZ, VP, PB = 0xe7e6e1, 0x4f7ab6, 0x415a68, 0xdcdedb
# ---------- peças só desta quadra ----------
def est(x, y=1, z=1): return np.diag([x, y, z, 1.])
def alto(fn): # obra que segue o chão, erguida até o nível da calçada
    def f(p):
        with p.em(mv(0, .19, 0)): fn(p)
        for s in p.solidos: s[5] += .19
    return f
def cruz(a, b): return float(a[0] * b[1] - a[1] * b[0])
def vira(p, a, b): return p.em(mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0]))), math.dist(a, b)
def claro(c): return sum(min(255, int((c >> k & 255) * m + 14)) << k for k, m in ((16, 1.7), (8, 1.55), (0, 1.8))) # o vidro do jogo escurece a cor pela metade
def pele(p, x0, x1, y0, y1, z, nx, ny, cs, cq, sem=3, e=.05): # pele de vidro espelhado: panos de tom um pouco diferente e malha de alumínio
    z += .03; cs = [claro(c) for c in cs]
    r = np.random.default_rng(sem); w, h = (x1 - x0) / nx, (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny): p.tp, p.cor = (14, .7, w, h), hx(cs[int(r.integers(0, len(cs)))]); a, b = x0 + i * w, y0 + j * h; p.quad((a, b, z), (a + w, b, z), (a + w, b + h, z), (a, b + h, z))
    p.mat('alu', cq); [p.cx(x0 + i * w - .025, x0 + i * w + .025, y0, y1, z, z + e, 0, 'tbc') for i in range(nx + 1)]; [p.cx(x0, x1, y0 + j * h - .02, y0 + j * h + .02, z, z + e * .8, 0, 'ted') for j in range(ny + 1)]
def redonda(p, x, y, r, c, z=0): # janela redonda de moldura fina
    def f(): p.mat('alu', 0xb9c0c6); p.disco(0, 0, .05, 1.1, 20, .97); p.tp, p.cor = (14, .7, 1, 1), hx(claro(c)); p.disco(0, 0, .03, 1., 20)
    p.peca(('red', c), x, y, z, f, est(r, r))
def gradil(p, x0, x1, y0, y1, c, z=0, passo=.13, vara=.02, mod=2.2): # ripas chatas em pé: um módulo só, esticado
    n = max(1, round((x1 - x0) / mod)); w = (x1 - x0) / n; k = round(mod / passo)
    def f(): p.mat('liso', c); p.cx(-.03, .03, -.08, 1.04, -.03, .03, 0, 'b'); [p.cx(.03, mod - .03, q - .025, q + .025, -.03, -.01, 0, 'ed') for q in (.12, .86)]; [p.cx(q - vara, q + vara, 0, 1, -.01, .01, 0, 'bt') for q in np.linspace(0, mod, k + 1)[1:-1]]; p.quad((mod, 0, -.012), (0, 0, -.012), (0, .02, -.012), (mod, .02, -.012))
    for i in range(n): p.peca(('gd', c, passo, vara), x0 + i * w, y0, z, f, est(w / mod, y1 - y0))
    p.mat('liso', c); p.cx(x1 - .03, x1 + .03, y0 - .08, y1 + .04, z - .03, z + .03, 0, 'b')
def capim(p, x0, x1, z0, z1, n, sem=1, s=(.6, 1.2), t='tufo'):
    g = np.random.default_rng(sem); [planta(p, t, float(g.uniform(x0, x1)), float(g.uniform(z0, z1)), round(float(g.uniform(*s)), 2)) for _ in range(n)]
def seco(p, x0, x1, z0, z1, c, mt='concreto', y=-.1): # piso de terra, brita ou grama com a beira torta
    g = np.random.default_rng(int(x1 * 7) + 3); nx, nz_ = max(2, round((x1 - x0) / 2.6)), max(2, round((z1 - z0) / 3)); P_ = [(x0 + (x1 - x0) * i / nx + (float(g.uniform(-.35, .35)) if 0 < i < nx else 0), y, z1 + (z0 - z1) * j / nz_ + (float(g.uniform(-.7, .7)) if j == nz_ else 0)) for i in range(nx + 1) for j in range(nz_ + 1)]
    F = [f for i in range(nx) for j in range(nz_) for a in (i * (nz_ + 1) + j,) for b in (a + nz_ + 1,) for f in ((a, b, b + 1), (a, b + 1, a + 1))]; p.mat(mt, c); p._p(P_, [(0, 1, 0)] * len(P_), [(x, -z) for x, _, z in P_], F)
def sebe(p, x0, x1, z, h, e, c=0x4a5f2c): # maciço verde irregular
    k = max(1, round((x1 - x0) / 1.6)); w = (x1 - x0) / k
    def f():
        r = np.random.default_rng(5); n = 5; Q = [(-1, 0), (-1.05, .45), (-.8, .9), (0, 1), (.8, .92), (1.05, .5), (1, 0)]; A = np.array([[(1.6 * i / n, y * float(r.uniform(.84, 1.1)), -q * float(r.uniform(.85, 1.15))) for q, y in Q] for i in range(n + 1)]); A[-1, :, 1:] = A[0, :, 1:]; p.mat('grama', c); p.fita(A, np.linspace(0, 1.6, n + 1), np.arange(7) * .3, lisoi=0, lisoj=0)
        for i, s in ((0, -1), (n, 1)): B = A[i]; p._p(B, [(s, 0, 0)] * 7, B[:, 1:], [(0, j, j + 1) if s < 0 else (0, j + 1, j) for j in range(1, 6)])
    for i in range(k): p.peca(('sb', c), x0 + i * w, 0, z, f, est(w / 1.6, h, e))
def bola_(p, x, z, r, c=0x55702e, y=.62): # buxo podado em bola, no toco
    def f():
        g = np.random.default_rng(4); a, b = np.linspace(0, 2 * math.pi, 9), np.linspace(0, math.pi, 7); k = g.uniform(.92, 1.08, (9, 7)); k[-1] = k[0]; p.mat('grama', c); p.fita(np.array([[(math.sin(v) * math.cos(u) * k[i, j], -math.cos(v) * k[i, j], -math.sin(v) * math.sin(u) * k[i, j]) for j, v in enumerate(b)] for i, u in enumerate(a)]), a, b)
    p.peca(('bola', c), x, y * r / .55 + .2, z, f, est(r, r, r)); p.mat('madeira', 0x5d4a3a); p.tubo([(x, -.2, z), (x, .5, z)], .05, 5)
# ================= lado sudoeste (e) =================
def predioe4(p): # sobrado branco no fundo do lote murado: varanda de cima com roupa no varal e quatro águas baixas de beiral cinza
    L, D = p.L, p.D; g = 0xb4b9ba; corpo(p, 0, L, -D, 0, 6.3, W_, jan((1.0,), 4.3, 1.2, 1.1, 2, g) + [dict(t='o', x=3.4, y=3.2, w=4.6, h=2.6, d=1.6, fc=0xdcdcd6, piso=0xa79f94, vs=[P_(.6, 1.5, 2.15, pc=0x8b8f8e) | dict(y=3.22), J(2.6, 4.1, 1.4, 1.1, n=2, cq=g, fino=1)])] + jan((9.0,), 4.3, 1.4, 1.1, 2, g) + jan((1.0, 9.0), 1.0, 1.3, 1.1, 2, g) + [P_(4.6, .9, 2.15, pc=0x8d9294)], lados(jan((2, 6), 4.3, 1.2, 1.1, 2, g) + jan((3, 7), 1.0, 1.2, 1.1, 2, g)), [], lados(jan((2, 7), 4.3, 1.2, 1.1, 2, g)), suj=.6)
    fx(p, 0xdfe0dc, 3.4, 8.0, 4.15, 4.2, -.08, -.02); fx(p, W_, 3.4, 8.0, 3.2, 4.0, -.12, 0, mt='reboco'); p.mat('zinco', 0x8d9294); p.tubo([(3.5, 5.35, -.25), (7.9, 5.35, -.25)], .008, 3)
    for x, w, c, h in ((3.7, .5, 0x3f4f6b, .75), (4.4, .7, 0xe0dcd2, .9), (5.3, .45, 0x7a3a3c, .6), (6.0, .8, 0xc9d3d6, .95), (7.1, .5, 0x4f5450, .7)): fx(p, c, x, x + w, 5.35 - h, 5.35, -.26, -.24)
    quatro_aguas(p, 0, L, -D, 0, 6.35, 1.0, .6, 0x9b9d9a, 'fibro', 0xb7b9b6); solido(p, 0, L, -D, 0, -1, 6.5)
def muroe4(p): # muro branco liso e portão branco de correr
    L = p.L; a = L - 4.2; mureta(p, 0, a, 2.3, 0xe3e3df, capa=0xd5d5d0); solido(p, 0, a, -.16, 0, -1, 2.3); fx(p, 0xe3e3df, L - .2, L, -.5, 2.4, -.2, .02, mt='reboco', t='b'); p.mat('liso', 0xe6e7e5); p.cx(a, L - .2, .05, 2.3, -.12, -.08); [fx(p, 0xd3d5d3, x, x + .03, .08, 2.26, -.08, -.065) for x in np.arange(a + .25, L - .3, .25)]; [fx(p, 0xdadcda, a, L - .2, y, y + .07, -.08, -.05) for y in (.05, 2.24)]; solido(p, a, L, -.15, 0, -1, 2.3)
    tapete(p, a, L - .2, -9, .1, 'concreto', 0xa7a196, -.06, 3); planta(p, 'ligustro', 3.0, -4.5, .7, 1); planta(p, 'mata2', 6.5, -8.0, .5, 1); planta(p, 'extremosa', 9.5, -3.4, .6, 1)
def casabranca(p): # casa branca de oitão atrás do terreno, com o volume de tijolo à vista ao lado
    L, D = p.L, p.D; w = 11.6; corpo(p, 0, w, -D, 0, 3.3, W_, jan((1.4, 7.8), 1.0, 1.6, 1.15, 2) + [P_(5.0, 1.0)], [], lados(jan((2, 6), 1, 1.3, 1.1)), lados(jan((2, 7), 1, 1.3, 1.1)), suj=.6); duas_aguas(p, 0, w, -D, 0, 3.3, 2.0, .6, 0xa9abaa, 'fibro', W_, beira=0xc9c7c0)
    corpo(p, w + .3, L, -D + 1, -.8, 7.0, 0xb0714f, jan((1.2,), 4.6, 1.5, 1.2, 2, 0x54585a) + jan((4.4,), 4.6, 1.2, 1.2, 2, 0x54585a) + jan((1.2, 4.4), 1.1, 1.4, 1.1, 2, 0x54585a), lados(jan((2, 5), 4.6, 1.2, 1.1)), [], [], mat='tijolo'); platibanda(p, w + .3, L, -D + 1, -.8, 6.9, .4, 0xd8d5cc); solido(p, 0, L, -D, 0, -1, 5)
def bloco_(p, x0, x1, h, c): # muro de bloco de cimento à vista: junta deitada a cada 20 cm e em pé desencontrada
    mureta(p, x0, x1, h, c, 'concreto', capa=0xa49d8e, passo=2.6); n = max(1, round((x1 - x0) / 2.4)); w = (x1 - x0) / n; m = round(h / .2)
    def f():
        p.mat('concreto', 0x7f786a); [p.quad((0, y - .008, .005), (2.4, y - .008, .005), (2.4, y + .008, .005), (0, y + .008, .005)) for y in np.arange(1, m) * h / m]
        for j in range(m): [p.quad((x - .007, j * h / m, .005), (x + .007, j * h / m, .005), (x + .007, (j + 1) * h / m, .005), (x - .007, (j + 1) * h / m, .005)) for x in np.arange(6) * .4 + .1 + .2 * (j % 2)]
    for i in range(n): p.peca(('blj', h), x0 + i * w, 0, 0, f, est(w / 2.4))
def muroe5(p): # muro de bloco sem reboco com mato e bananeira por cima, placa preta de propaganda e suporte de lixo
    L = p.L; c = 0xb3ab9a; bloco_(p, 0, L, 2.35, c); solido(p, 0, L, -.16, 0, -1, 2.35)
    with p.em(mv(L, 0, 0, math.pi / 2)): bloco_(p, .15, 19, 2.3, c); solido(p, 0, 19, -.16, 0, -1, 2.3)
    [fx(p, 0xa49c8c, x - .1, x + .1, -.4, 2.3, 0, .03, mt='concreto', t='tb') for x in np.linspace(3, L - 3, 8)]
    fx(p, 0x1c1d1f, 17.0, 19.4, .95, 2.05, .0, .04); recado(p, 17.2, 19.2, 1.1, 1.9, .04, 0xdcdad2, 3)
    k = 0x4d4a45; x = 2.9; [fx(p, k, x + a, x + a + .04, -.2, .8, .3 + b, .34 + b) for a in (0, 1.1) for b in (0, .4)]; [fx(p, k, x, x + 1.14, y, y + .03, .3 + b, .33 + b) for y in (.8, 1.05, 1.25) for b in (0, .4)]; [fx(p, k, x + a, x + a + .03, .8, 1.28, .3, .74) for a in (0, 1.11)]; fx(p, k, x, x + 1.14, .78, .81, .3, .74); [fx(p, k, x + q, x + q + .015, .8, 1.26, .725, .74) for q in np.arange(.12, 1.1, .14)]; solido(p, x, x + 1.14, .3, .74, -1, 1.2)
    for t, x, z, s in (('mata2', 8.5, -5.5, .65), ('mata2', 14.5, -8, .75), ('bana', 11.6, -3.4, .9), ('bana', 18.4, -4.4, 1.), ('ligustro', 22, -4.2, .95), ('mata2', 21, -11, .7), ('ligustro', 5.4, -3.0, .8)): planta(p, t, x, z, s, 1)
    capim(p, 1, L - 1, -3.2, -.8, 14, 3, (.9, 1.5), 'touceira'); capim(p, .5, L - .5, .06, .2, 9, 4, (.4, .7))
def muroe6(p): # muro de tijolo caiado, sujo no pé, em volta do terreno grande; palmeiras altas no fundo
    L = p.L; c = 0xcfccc2; mureta(p, 0, L, 2.4, c, 'tijolo', capa=0xb9b3a6, passo=2.7); solido(p, 0, L, -.16, 0, -1, 2.4); p.mat('caiado', 0xa49c8e); p.quad((0, -.3, .006), (L, -.3, .006), (L, .22, .006), (0, .22, .006)) if 0 else None
    with p.em(mv(.15, 0, -21, -math.pi / 2)): mureta(p, 0, 20.9, 2.3, c, 'tijolo', capa=0xb9b3a6, passo=2.7); solido(p, 0, 20.9, -.16, 0, -1, 2.3)
    [fx(p, c, x - .12, x + .12, -.4, 2.5, 0, .05, mt='tijolo', t='tb') for x in np.arange(3.9, L - 2, 4)]
    for t, x, z, s in (('palm', 9, -13, 1.25), ('palm', 14.5, -16.5, 1.4), ('palm', 24, -14, 1.2), ('mata2', 5, -9, .7), ('mata2', 28.5, -10, .7), ('ligustro', 19, -6, .9), ('bana', 29, -5, .9)): planta(p, t, x, z, s, 1)
    capim(p, 2, L - 1, -5, -.9, 14, 8, (.8, 1.3), 'touceira'); capim(p, .4, L - .4, .06, .2, 11, 9, (.4, .75))
def casae6(p): # casa simples no fundo do terreno murado: só o telhado aparece da rua
    L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.9, 0xddd6c6, jan((1.2, 6.8), 1, 1.4, 1.1) + [P_(4.4)], lados(jan((2.5,), 1, 1.2, 1.1)), lados(jan((2.5,), 1, 1.2, 1.1)), lados(jan((2, 6), 1, 1.2, 1.1))); duas_aguas(p, 0, L, -D, 0, 2.9, 1.7, .5, 0xa08a78, frente=0, parede_=0xddd6c6); solido(p, 0, L, -D, 0, -1, 4)
def casae7(p): # casa branca de telha clara: varanda de pilares brancos à esquerda, parede com plantas à direita
    L, D = p.L, p.D; g = 0x9b8a78; v = 5.4; zc = -2.6
    p.mat('concreto', 0xb5ada0); p.cx(-.1, L + .1, -1.6, .2, -D, .1)
    with p.em(mv(0, .2, 0)):
        with p.em(mv(0, 0, zc)): parede(p, 0, v, 0, 2.9, W_, [J(.6, .95, 1.5, 1.2, n=2, cq=g, fino=1), P_(2.9, 1.5, 2.2, pc=0x6d4c38)], suj=.4)
        parede(p, v, L, 0, 2.9, W_, [J(1.9 + v, .95, 1.7, 1.2, n=2, cq=g, fino=1)], suj=.4)
        with p.em(mv(v, 0, 0, -math.pi / 2) @ mv(zc)): parede(p, 0, -zc, 0, 2.9, W_)
        with p.lado('d'): parede(p, 0, D, 0, 2.9, W_, [J(k, .95, 1.4, 1.2, n=2, cq=g, fino=1) for k in (2, 6, 10)])
        with p.lado('e', z1=zc): parede(p, 0, D + zc, 0, 2.9, W_, [J(k, .95, 1.4, 1.2, n=2, cq=g, fino=1) for k in (2, 6.6)])
        with p.lado('f'): parede(p, 0, L, 0, 2.9, W_, [J(k, .95, 1.4, 1.2, n=2, cq=g, fino=1) for k in (2, 7)])
        quatro_aguas(p, 0, L, -D, 0, 2.95, 1.75, .65, 0xbcab90, 'fibro', forro=0xe9e6de); [fx(p, 0xeceae4, x, x + .24, 0, 2.8, -.27, -.03, mt='reboco', t='bc') for x in (.05, 2.6, v - .3)]; p.mat('ladrilho', 0xb39a86); p.quad((0, .012, 0), (v, .012, 0), (v, .012, zc), (0, .012, zc))
        for x in (.9, 1.6): fx(p, 0x7a5a42, x, x + .5, .38, .43, zc + .3, zc + .8, mt='madeira'); fx(p, 0x7a5a42, x, x + .5, .43, .9, zc + .28, zc + .33, mt='madeira'); [fx(p, 0x7a5a42, x + a, x + a + .05, 0, .4, zc + .7, zc + .75, mt='madeira') for a in (0, .45)]
    solido(p, v, L, -D, 0, -1, 3.4); solido(p, 0, v, -D, zc, -1, 3.4); [planta(p, a, x, .55, s) for a, x, s in (('hortensia', 6.2, 1.2), ('azaleia', 7.2, 1.3), ('vasocapim', 8.9, 1.), ('hortensia', 9.9, 1.1))]
def frentee7(p): # mureta com grade branca, portão da garagem e entrada de bloquete; arbustos altos atrás da grade
    L = p.L; c = 0xe2e0da; g = 0xe6e7e4; a, b = 4.6, 8.4; tapete(p, a, b, -5, .1, 'concreto', 0xa9a295, -.06, 2.5)
    for x0, x1 in ((0, a), (b, L)): mureta(p, x0, x1, .5, c); gradil(p, x0 + .1, x1 - .1, .55, 1.3, g, -.075, .14, .017); solido(p, x0, x1, -.16, 0, -1, 1.35)
    for x in (a, b): fx(p, c, x - .15, x + .15, -.4, 1.5, -.22, .05, mt='reboco', t='b')
    gradil(p, a + .17, b - .17, .08, 1.4, g, -.05, .14, .017, 1.73); solido(p, a, b, -.12, 0, -1, 1.4)
    with p.em(mv(L, 0, 0, math.pi / 2)): mureta(p, 0, 18, 1.5, c, capa=0xc9c5ba); solido(p, 0, 18, -.16, 0, -1, 1.5)
    with p.em(mv(.15, 0, -20, -math.pi / 2)): mureta(p, 0, 20, 1.6, c, capa=0xc9c5ba); solido(p, 0, 20, -.16, 0, -1, 1.6)
    for t, x, z, s in (('ligustro', 1.4, -1.6, .75), ('buxinho', 3.2, -1.2, 1.9), ('ligustro', 10.4, -1.8, .7), ('hortensia', 9.2, -1.2, 1.4), ('extremosa', 12.3, -2.4, .6), ('azaleia', 11.6, -1.0, 1.5)): planta(p, t, x, z, s)
def terrenoe8(p): # terreno vazio de esquina: mato de um metro com a beira torta e a quaresmeira na divisa
    L = p.L; sebe(p, .9, L - 3.2, -1.5, .62, 1.0, 0x4d6a2e); sebe(p, 2.2, L - 1.6, -4.2, .8, 1.2, 0x56732f); [planta(p, t, x, z, k) for t, x, z, k in [(['azaleia', 'touceira', 'vasorafis'][i % 3] if 0 else 'touceira', .8 + i * .72, -.7 - .5 * (i % 3), 1.5 + .25 * (i % 4)) for i in range(18)]]; seco(p, .2, L, -22, -.1, 0xffffff, 'grama', -0.090)
    planta(p, 'extremosa', 1.2, -2.2, 1.5, 1); capim(p, .5, L - 1, -14, -.5, 22, 5, (1.0, 1.7), 'touceira'); capim(p, .3, L - .3, -1.2, .1, 14, 6, (.8, 1.3)); planta(p, 'mata2', 6, -16, .7, 1); planta(p, 'bana', 11.5, -13, .9, 1)
def casae9(p): # casa creme de esquina: parede com janela, varanda recuada, parede lisa; telha clara de quatro águas
    L, D = p.L, p.D; c = 0xe6dcc6; a, b = 4.4, 8.4; z = -2.4
    p.mat('concreto', 0xb7afa2); p.cx(-.1, L + .1, -1.6, .16, -D, .1)
    with p.em(mv(0, .16, 0)):
        parede(p, 0, a, 0, 3.05, c, [J(1.2, .95, 1.9, 1.25, n=2, cq=0xe0e0dc, fino=1)], suj=.4); parede(p, b, L, 0, 3.05, c, suj=.4)
        with p.em(mv(0, 0, z)): parede(p, a, b, 0, 3.05, 0xddd2ba, [P_(a + .5, 1.0, 2.2, pc=0x7a5a42), J(a + 1.9, .5, 1.7, 1.7, n=2, cq=0xe0e0dc, fino=1)], suj=.3)
        with p.em(mv(a, 0, 0, math.pi / 2)): parede(p, 0, -z, 0, 3.05, c)
        with p.em(mv(b, 0, z, -math.pi / 2)): parede(p, 0, -z, 0, 3.05, c)
        with p.lado('d'): parede(p, 0, D, 0, 3.05, c, [J(k, .95, 1.5, 1.2, n=2, cq=0xe0e0dc, fino=1) for k in (3, 9)])
        with p.lado('e'): parede(p, 0, D, 0, 3.05, c, [J(k, .95, 1.6, 1.2, n=2, cq=0xe0e0dc, fino=1) for k in (2, 6, 10)] + [P_(12.6, .9, 2.15, pc=0x7a5a42)])
        with p.lado('f'): parede(p, 0, L, 0, 3.05, c, [J(k, .95, 1.4, 1.2, n=2, cq=0xe0e0dc, fino=1) for k in (2, 8)])
        quatro_aguas(p, 0, L, -D, 0, 3.1, 1.85, .7, 0xc4b8a2, 'fibro', forro=0xe6e2d8); fx(p, c, a, a + .3, 0, 2.95, -.3, 0, mt='reboco', t='bc'); p.mat('ladrilho', 0xc0ab92); p.quad((a, .012, 0), (b, .012, 0), (b, .012, z), (a, .012, z))
    solido(p, 0, L, -D, z, -1, 3.4); solido(p, 0, a, z, 0, -1, 3.4); solido(p, b, L, z, 0, -1, 3.4); planta(p, 'vasorafis', b - .5, -1.2, .9)
def frentee9(p): # muro creme com três trechos de grade branca, dobrando na transversal; bolas de buxo na calçada
    L = p.L; c = 0xe2d8c4; g = 0xeceeec
    def trecho(x0, x1, gr):
        if gr: mureta(p, x0, x1, .28, c, capa=0xd2c7b2); gradil(p, x0, x1, .34, 1.55, g, -.075, .15, .03); solido(p, x0, x1, -.16, 0, -1, 1.55)
        else: mureta(p, x0, x1, 1.55, c, capa=0xd2c7b2); solido(p, x0, x1, -.16, 0, -1, 1.55)
    q = [0, 1.4, 4.0, 5.9, 8.3, 10.3, L]; [trecho(u, v, i % 2) for i, (u, v) in enumerate(zip(q, q[1:]))] if 0 else [trecho(u, v, k) for u, v, k in ((0, 1.4, 0), (1.4, 4.0, 1), (4.0, 6.0, 0), (6.0, 8.6, 1), (8.6, 10.6, 0), (10.6, L, 1))]
    with p.em(mv(.15, 0, -20, -math.pi / 2)): [trecho(u, v, k) for u, v, k in ((0, 9, 0), (9, 12, 1), (12, 15, 0), (15, 18.4, 1), (18.4, 20, 0))]
    p.mat('ladrilho', 0xb9ad9c); fx(p, 0x8f9496, 4.6, 5.0, .7, 1.15, 0, .06); [bola_(p, x, -.75, .42) for x in (2.2, 3.3, 7.0, 7.9)]; [planta(p, 'vasocapim', x, -1.1, 1.1) for x in (9.2, 10.0)]; planta(p, 'buxinho', 11.6, -1.2, 1.2); seco(p, .3, L - .1, -4.6, -.2, 0xffffff, 'grama', -0.105)
def predio4(p): # prédio branco de quatro andares atrás da casa creme
    L, D = p.L, p.D; H = 12.4; g = 0xaab0b2; F = [y * 2.95 + 1. for y in range(4)]; corpo(p, 0, L, -D, 0, H, W_, [v for y in F for v in jan((1.1, 7.3), y, 1.5, 1.2, 2, g) + jan((4.9,), y + .5, .8, .7, 1, g)], lados([v for y in F for v in jan((2, 7), y, 1.4, 1.2, 2, g)]), lados([v for y in F for v in jan((2, 7), y, 1.4, 1.2, 2, g)]), lados([v for y in F[1:] for v in jan((2, 7), y, 1.4, 1.2, 2, g)]), suj=.7); platibanda(p, 0, L, -D, 0, H, .5, W_); fx(p, 0xd9d8d2, 4, 8, H, H + 2.1, -7.5, -3.5, mt='reboco', t='b'); solido(p, 0, L, -D, 0, -1, H)
def foto(p, x0, x1, y0, y1, z, c=(0x2d5a78, 0x5f8ea8, 0x9fb9c2)): # painel de foto de água, em faixas de tom
    fx(p, c[0], x0, x1, y0, y1, z, z + .04); h = y1 - y0; p.mat('liso', c[1]); p.quad((x0, y0 + h * .12, z + .045), (x1, y0 + h * .3, z + .045), (x1, y0 + h * .55, z + .045), (x0, y0 + h * .42, z + .045)); p.mat('liso', c[2]); p.quad((x0, y0 + h * .62, z + .045), (x1, y0 + h * .66, z + .045), (x1, y0 + h * .74, z + .045), (x0, y0 + h * .72, z + .045))
def samaea(p): # SAMAE 1: torre azul de janelas redondas, chanfro de pastilha branca, entrada recuada com jardim e totem preto
    L, D = p.L, p.D; vd = [0x3c6286, 0x426b90, 0x365a7c]; zb, zr = -1.7, -3.2; T = 8.3
    parede(p, 0, 4.2, p.low, T, AZ, z=0, suj=.7); fx(p, 0x3c629c, -.02, 4.2, -1, .16, 0, .03, mt='reboco', t='t')
    redonda(p, .98, 5.2, .66, 0x4b5a5e); redonda(p, .98, 2.35, .66, 0x6f9db0); pele(p, 2.2, 3.9, 3.8, 5.85, .0, 2, 3, vd, 0x3a4a5c, 4, .03); foto(p, 2.2, 3.9, 1.6, 3.05, .0)
    texto(p, 'SAMAE', 2.0, 7.05, .72, .02, 0xc4c8ca, 'liso', .1, larg=2.15, grosso=.03)
    E, w = vira(p, (4.2, 0), (5.8, zb))
    with E: parede(p, 0, w, p.low, 6.5, PB, mat='pastilha'); parede(p, 0, w, 6.5, T, AZ, base=0); fx(p, 0x3c629c, 0, w, -1, .16, 0, .03, mt='reboco', t='t')
    with p.em(mv(5.8, 0, zb)):
        w = 3.0; parede(p, 0, w, p.low, 5.65, W_, [dict(t='h', x=.62, y=3.75, w=1.8, h=1.75, d=.14), dict(t='h', x=.62, y=.05, w=1.9, h=2.5, d=.16)], suj=.4); parede(p, 0, w, 5.65, 7.55, VP, mat='pastilha', base=0); parede(p, 0, w, 7.55, 8.0, W_, base=0); pele(p, .62, 2.42, 3.75, 5.5, -.13, 2, 2, vd, 0x3a4a5c, 5, .03)
        fx(p, 0x1f3c4c, .62, 2.52, .05, 2.55, -.17, -.13); p.mat('liso', 0x3f8fae); p.quad((.62, .06, -.125), (2.52, .06, -.125), (2.52, 1.2, -.125), (.62, 1.0, -.125)); texto(p, 'samae', 1.1, 1.8, .2, -.13, 0xdfe5e6, larg=.62); fx(p, 0xe6e8e8, 1.55, 1.58, .05, 2.55, -.13, -.1); fx(p, 0x8d9496, .2, 2.95, 2.75, 2.85, 0, .75, mt='fibro')
    with p.em(mv(8.8, 0, zb, math.pi / 2)): parede(p, 0, 1.5, p.low, 5.65, W_); parede(p, 0, 1.5, 5.65, 7.55, VP, mat='pastilha', base=0); parede(p, 0, 1.5, 7.55, 8.0, W_, base=0)
    x0 = 8.8; parede(p, x0, L, 3.6, 5.6, W_, [dict(t='h', x=x0 + .1, y=4.45, w=1.1, h=1., d=.12), dict(t='h', x=x0 + 1.6, y=4.45, w=2.8, h=1., d=.12), dict(t='h', x=x0 + 4.9, y=4.45, w=1.2, h=1., d=.12)], z=zr, base=0, suj=.4); parede(p, x0, L, 5.6, 7.35, VP, mat='pastilha', z=zr, base=0); parede(p, x0, L, 7.35, 7.7, W_, z=zr, base=0)
    with p.em(mv(0, 0, zr - .11)): [pele(p, x0 + a, x0 + b, 4.45, 5.45, 0, n, 1, vd, 0x3a4a5c, 6, .03) for a, b, n in ((.1, 1.2, 1), (1.6, 4.4, 3), (4.9, 6.1, 1))]
    fx(p, W_, x0 + 1.3, x0 + 1.5, 3.6, 7.75, zr, zr + .15, mt='reboco', t='t'); z = zr + .7; parede(p, x0, L, p.low, 3.55, PB, [J(x0 + .2, .6, 1.5, 2.3, n=2, cq=0xb9bfc0, fino=1, ps=0), P_(x0 + 4.8, 1.0, 2.2, pc=0x2b3a4e)], z=z, mat='pastilha'); p.mat('concreto', 0xb1aea6); p.quad((x0, 3.55, z), (L, 3.55, z), (L, 3.55, zr), (x0, 3.55, zr)); fx(p, 0x1d2022, x0 + 6.0 - .0, x0 + 6.45 if L > x0 + 6.4 else L - .02, 1.6, 2.0, z, z + .04)
    # jardim com guarda de vidro e totem
    fx(p, AZ, 9.0, 13.2, -.6, .22, -1.5, -.3, mt='reboco', t='b'); p.mat('grama', 0xffffff); p.quad((9.1, .23, -.4), (13.1, .23, -.4), (13.1, .23, -1.4), (9.1, .23, -1.4)); p.mat('tijovidro', 0xc3d2d2); [p.quad(*q) for q in (((9.0, .3, -.33), (12.0, .3, -.33), (12.0, 1.05, -.33), (9.0, 1.05, -.33)), ((12.0, .3, -.34), (9.0, .3, -.34), (9.0, 1.05, -.34), (12.0, 1.05, -.34)))] if 0 else None
    p.mat('alu', 0xb9c0c2); [p.cx(x - .02, x + .02, .2, 1.1, -.36, -.32, 0, 'b') for x in (9.05, 10.4, 11.75, 13.15)]; p.cx(9.05, 13.15, 1.06, 1.1, -.36, -.32); [planta(p, 'buxinho', x, -.9, .75) for x in (9.6, 10.3, 11.0, 11.7)]; solido(p, 9, 13.2, -1.5, -.3, -1, 1.1)
    fx(p, 0x1d2430, 12.35, 12.8, .2, 2.8, -.95, -.65, t='b'); fx(p, 0x1a202b, 11.95, 13.0, 2.75, 5.5, -1.0, -.6); texto(p, 'samae', 12.47, 4.55, .22, -.6, 0xe2e6e8, larg=.8); recado(p, 12.15, 12.8, 3.2, 4.2, -.6, 0x9aa3ad, 4); fx(p, 0xc77b3a, 12.2, 12.75, 3.6, 3.7, -.6, -.585)
    planta(p, 'tuia', 5.6, -.6, .42, 1); [p.quad((x, .005, -.2), (x + .7, .005, -.2), (x + .7, .005, -.9), (x, .005, -.9)) for x in ()]
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D - 5, p.low, 6.9, W_, [J(k, 4.3, 1.2, 1.1, n=2, cq=0x5a6672, fino=1) for k in (3, 8)]); parede(p, D - 5, D, p.low, T, AZ, suj=.7)
    with p.lado('f', 0, L, -D, 0): parede(p, 0, L, p.low, 6.9, W_, [J(k, y, 1.4, 1.1, n=2, cq=0x5a6672, fino=1) for k in (2, 7, 11) for y in (1, 4.3)])
    p.mat('reboco', AZ); p.quad((4.2, 6.9, -5), (0, 6.9, -5), (0, T, -5), (4.2, T, -5)); p.quad((4.2, 6.9, 0), (4.2, 6.9, -5), (4.2, T, -5), (4.2, T, 0)); p.mat('concreto', 0x9b9890); p.quad((0, T - .25, 0), (4.2, T - .25, 0), (4.2, T - .25, -5), (0, T - .25, -5)); p.quad((0, 6.85, zb), (8.8, 6.85, zb), (8.8, 6.85, -D), (0, 6.85, -D)); p.quad((8.8, 6.86, zr), (L, 6.86, zr), (L, 6.86, -D), (8.8, 6.86, -D)); fx(p, 0xc9c9c4, 1.1, 3.6, T - .2, T + .75, -4.4, -2.4, mt='reboco', t='b')
    p.mat('zinco', 0x7d8588); p.corre([(-.12, T), (.04, T), (.04, T + .05), (-.12, T + .05)], [(0, -5), (0, 0), (4.2, 0), (5.8, zb)], 0); p.cx(5.8, 8.84, 8.0, 8.05, zb - .15, zb + .04); p.cx(8.8, L, 7.7, 7.75, zr - .15, zr + .04)
    solido(p, 0, 4.2, -D, 0, -1, T); solido(p, 4.2, 8.8, -D, zb, -1, 8); solido(p, 8.8, L, -D, z, -1, 7.5); solido(p, 11.95, 13, -1, -.6, 2.5, 5.5)
def samaeb(p): # SAMAE 2: corpo curvo de pastilha verde sobre o portão azul, guarita branca de marquise e a passagem alta
    L, D = p.L, p.D; vd = [0x3c6286, 0x426b90]; zi = -3.5; C = [(0, -3.2), (.8, -2.55), (1.7, -1.65), (2.7, -.85), (3.9, -.3), (5.3, -.05), (7.4, 0)]; T = 8.3
    p.mat('pastilha', VP); p.corre([(0, 4.9), (0, T)], C[2:], 0, lisocam=1); p.corre([(0, 3.55), (0, T)], C[:3], 0, lisocam=1); p.quad((7.4, 4.9, 0), (7.4, 4.9, -4.5), (7.4, T, -4.5), (7.4, T, 0)); p.quad((7.4, T - .9, -4.5), (0, T - .9, -4.5), (0, T, -4.5), (7.4, T, -4.5)); p.mat('zinco', 0x7d8588); p.corre([(-.14, T), (.04, T), (.04, T + .05), (-.14, T + .05)], C, 0)
    p.mat('reboco', W_); V = C[1:] + [(7.4, zi), (.8, zi)]; F = orelhas(V); A = np.array(V); F = [f if cruz(A[f[1]] - A[f[0]], A[f[2]] - A[f[0]]) > 0 else (f[0], f[2], f[1]) for f in F]; p._p([(x, 4.9, z) for x, z in V], [(0, -1, 0)] * len(V), V, F); p.mat('concreto', 0x9b9890); p._p([(x, T - .3, z) for x, z in V], [(0, 1, 0)] * len(V), V, [(a, c, b) for a, b, c in F])
    parede(p, 0, 12.4, p.low, 4.9, W_, [dict(t='h', x=2.0, y=.02, w=2.6, h=4.6, d=.15)], z=zi, suj=.4); p.mat('pastilha', PB); p.quad((0, p.low, -2.4), (1.5, p.low, -2.4), (1.5, 3.55, -2.4), (0, 3.55, -2.4)); fx(p, W_, 1.45, 1.75, -1, 4.9, zi, -1.5, mt='reboco', t='bc'); p.mat('concreto', 0xa7a39a); p.quad((0, 3.55, -2.4), (1.5, 3.55, -2.4), (1.5, 3.55, zi), (0, 3.55, zi))
    with p.em(mv(2.0, .02, zi - .14)): fx(p, 0x2f4d9b, 0, 2.6, 0, 3.0, 0, .04); fx(p, 0x5a6474, 0, 2.6, 3.0, 4.6, 0, .03); [fx(p, 0x27428a, x, x + .035, 0, 3.0, .04, .06) for x in np.arange(.2, 2.5, .22)]; [fx(p, 0x4b5462, x, x + .035, 3.0, 4.6, .03, .05) for x in np.arange(.2, 2.5, .22)]; redonda(p, 1.45, 3.75, .45, 0x35577a, .03); fx(p, 0x1f2b45, 1.7, 2.15, 1.0, 1.5, .06, .07)
    # guarita
    x0, x1, zg = 5.2, 12.4, -.7; fx(p, W_, x0, x1, -1.2, 3.35, zi, zg, mt='reboco', t='tb'); fx(p, 0x3c629c, x0 - .01, x1, -1, .18, zi, zg + .03, mt='reboco', t='tb')
    with p.em(mv(0, 0, zg)):
        fx(p, 0x252d33, x0 + .3, x0 + 1.05, .05, 2.3, 0, .03); fx(p, 0xb9c0c2, x0 + .28, x0 + .33, .05, 2.33, 0, .05); fx(p, 0xb9c0c2, x0 + 1.02, x0 + 1.07, .05, 2.33, 0, .05); fx(p, 0x2f6a8a, x0 + .42, x0 + .93, .9, 1.5, .03, .04)
        for x in (x0 + 1.6, x0 + 2.25): [fx(p, 0x54666e, x, x + .32, y, y + .34, 0, .03) for y in (1.0, 1.4, 1.8, 2.2)]
        fx(p, 0x171d24, x0 + 3.2, x0 + 6.6, 1.75, 2.65, 0, .05); texto(p, 'samae', x0 + 4.3, 2.0, .34, .05, 0xdfe4e6, larg=1.2); fx(p, 0x2f6a8a, x0 + 3.3, x0 + 6.5, 1.8, 1.9, .05, .055)
    fx(p, VP, 4.5, 14.3, 3.35, 3.7, zi, .3, mt='pastilha'); p.mat('reboco', W_); p.quad((4.5, 3.345, zi), (14.3, 3.345, zi), (14.3, 3.345, .28), (4.5, 3.345, .28))
    z = -1.6; parede(p, 7.4, 12.4, 3.7, 5.2, W_, z=z, base=0, suj=.3); fx(p, AZ, 7.4, 12.4, 5.2, 6.5, z - .4, z + .04, mt='reboco'); fx(p, AZ, 12.3, 14.3, -1.2, 6.5, -4, -.35, mt='reboco', t='b'); fx(p, AZ, 14.3, L, 4.95, 6.5, -2.4, -.35, mt='reboco', t='b' if 0 else ''); fx(p, 0x3f68a8, 12.5, 13.2, .05, 2.9, -.35, -.31, mt='reboco', t='t')
    fx(p, VP, 13.6, L, 6.5, 8.5, -5, -.5, mt='pastilha', t='b'); fx(p, 0x7d8588, 13.56, L, 8.5, 8.55, -5, -.45, mt='zinco')
    # passagem alta
    zp = -8.5; parede(p, 14.3, L, p.low, 4.95, 0xd9dbd8, [dict(t='h', x=14.6, y=.02, w=1.7, h=3.4, d=.12), P_(17.0, .85, 2.15, pc=0x2b3a4e)], z=zp); fx(p, 0x3d4a5c, 14.6, 16.3, .02, 3.42, zp - .12, zp - .06); [fx(p, 0x2f3b4b, x, x + .04, .02, 3.42, zp - .06, zp - .04) for x in np.arange(14.8, 16.3, .25)]
    p.mat('reboco', AZ); p.quad((14.3, p.low, -.4), (14.3, p.low, zp), (14.3, 4.95, zp), (14.3, 4.95, -.4)); p.mat('pastilha', PB); p.quad((L - .03, p.low, zp), (L - .03, p.low, -.02), (L - .03, 4.95, -.02), (L - .03, 4.95, zp)); p.mat('reboco', 0xe3e2dc); p.quad((14.3, 4.94, zp), (L, 4.94, zp), (L, 4.94, -.4), (14.3, 4.94, -.4)); p.mat('concreto', 0xa7a197); p.quad((14.3, .02, .3), (L, .02, .3), (L, .02, zp), (14.3, .02, zp))
    p.mat('concreto', 0x9b9890); p.quad((0, 6.45, -4), (14, 6.45, -4), (14, 6.45, -D), (0, 6.45, -D)); p.quad((7.4, 6.44, z), (14, 6.44, z), (14, 6.44, -4), (7.4, 6.44, -4)); p.quad((14, 6.45, -5), (L, 6.45, -5), (L, 6.45, -D), (14, 6.45, -D)); p.mat('reboco', W_); p.quad((L, p.low, -D), (0, p.low, -D), (0, 6.6, -D), (L, 6.6, -D)); p.quad((L, 4.9, -5), (L, 4.9, -D), (L, 6.5, -D), (L, 6.5, -5))
    p.mat('concreto', 0xa7a197); p.quad((1.75, .015, .2), (5.2, .015, .2), (5.2, .015, zi), (1.75, .015, zi)); planta(p, 'vasocapim', 4.75, -1.4, .9)
    solido(p, 0, 12.4, -D, zi, -1, 6.4); solido(p, 0, 1.75, zi, -1.7, -1, 4.9); solido(p, x0, x1, zi, zg, -1, 3.4); solido(p, 12.3, 14.3, -D, -.35, -1, 6.4); solido(p, 14.3, L, -D, zp, -1, 5)
def samaec(p): # SAMAE 3: bloco de pastilha branca de duas janelas redondas e a pele de vidro azul na esquina
    L, D = p.L, p.D; T = 8.5; a = 4.6; vd = [0x37608a, 0x3f6d99, 0x2f5479, 0x4a7ba6, 0x3a6690]
    parede(p, 0, a, p.low, T, PB, mat='pastilha'); fx(p, 0x3c629c, 0, L + .02, -1.4, .3, 0, .03, mt='reboco', t='t'); redonda(p, 3.5, 5.0, .5, 0x3f6d99); redonda(p, 3.5, 2.5, .5, 0x4c7f9c)
    for y, c in ((4.3, 0x4a6fa6), (1.0, 0x2d4048)): pele(p, .8, 1.6, y, y + 1.75, 0, 1, 2, [c], 0x4a5a70, 2, .04)
    pele(p, a, L, .3, 8.3, .02, 7, 8, vd, 0x2c4460, 11); parede(p, a, L, p.low, .3, 0x3c629c, topo=0); fx(p, 0xd4d6d4, a, L, 8.3, T, -.2, .08, mt='reboco', t='t')
    with p.lado('d', 0, L, -D, 0): pele(p, .0, 3.6, .3, 8.3, .02, 4, 8, vd, 0x2c4460, 12); parede(p, 0, 3.6, p.low, .3, 0x3c629c, topo=0); fx(p, 0xd4d6d4, 0, 3.6, 8.3, T, -.2, .06, mt='reboco', t='t'); parede(p, 3.6, D, p.low, T, PB, [J(k, y, 1.3, 1.1, n=2, cq=0x4a5a70, fino=1) for k in (6, 10) for y in (1.2, 4.6)], mat='pastilha')
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D, p.low, T, PB, mat='pastilha', base=0)
    with p.lado('f', 0, L, -D, 0): parede(p, 0, L, p.low, T, W_, [J(k, y, 1.4, 1.1, n=2, cq=0x4a5a70, fino=1) for k in (2, 7) for y in (1.2, 4.6)])
    laje(p, 0, L, -D, 0, T - .3); p.mat('zinco', 0x7d8588); p.corre([(-.14, T), (.05, T), (.05, T + .05), (-.14, T + .05)], [(0, 0), (L, 0), (L, -D), (0, -D)], 0, fecha=1); solido(p, 0, L, -D, 0, -1, T)
def pisosamae(p): # pátio de ladrilho e concreto da calçada até as fachadas, com as passagens dos carros
    L = p.L; tapete(p, 0, 15, -4, 0, 'concreto', 0xa39c90, .185, 2.5); tapete(p, 15, L, -4.6, 0, 'concreto', 0x9d968a, .185, 2.5); p.mat('grama', 0xffffff)
    for x0, x1, z in ((4.7, 7.6, -1.5), (12.9, 15.6, -3.0), (13.6, 16.6, -1.9)): p.cx(x0, x1, .1, .215, z - .35, z + .35, 0, 'b')
# ================= lado nordeste (d); x = s1 - s =================
def patiod1(p): # pátio do material elétrico: caixas d'água azuis, rolos de mangueira, tela com palanques e o galpão de zinco no fundo
    L = p.L; seco(p, 0, L, -13.5, 0, 0xa69883, 'concreto', -0.120); v = 0x4b7a52; a = 8.6
    def f(): p.mat('madeira', 0x6b5a48); p.tubo([(0, -.3, 0), (.02, 1.35, 0)], .055, 5, 0, 1)
    for x in np.linspace(.1, a, 5): p.peca(('pal',), x, 0, 0, f)
    p.mat('liso', v); [p.cx(.1, a, y, y + .012, -.006, .006) for y in np.linspace(.12, 1.25, 8)]; [p.cx(x, x + .012, .12, 1.25, -.006, .006) for x in np.arange(.25, a, .3)]; solido(p, 0, a, -.08, .08, -1, 1.3)
    fx(p, 0x8f7464, a + 3.4, L, -.4, 1.7, -.2, 0, mt='tijolo', t='b'); solido(p, a + 3.4, L, -.2, 0, -1, 1.7); fx(p, 0xdcdad3, L - .35, L, -.4, 2.6, -.4, .02, mt='reboco', t='b'); solido(p, L - .35, L, -.4, 0, -1, 2.6)
    [caixadagua(p, x, y, z, r, h) for x, y, z, r, h in ((1.3, .0, -2.0, .85, 1.1), (3.2, 0, -2.1, .8, 1.05), (5.1, 0, -1.9, .7, .95), (2.2, 1.15, -2.2, .85, 1.1), (3.0, 0, -4.2, 1.1, 1.5), (6.7, 0, -2.0, .6, .85), (1.1, 0, -4.4, .8, 1.05), (5.4, 0, -4.0, .75, 1.0))]; solido(p, .4, 7.3, -5.2, -1.2, -1, 1.6)
    def g():
        A = np.array([[((.36 + .13 * math.cos(b)) * math.cos(a_), (.13 + .13 * math.sin(b)), (.36 + .13 * math.cos(b)) * math.sin(a_)) for b in np.linspace(0, 2 * math.pi, 7)] for a_ in np.linspace(0, 2 * math.pi, 13)]); p.mat('borracha', 0x2b2d2c); p.fita(A, np.arange(13) * .2, np.arange(7) * .1)
    for x, y, z in ((7.6, 0, -3.4), (7.6, .27, -3.4), (7.7, .54, -3.4), (6.8, 0, -4.2), (6.8, .27, -4.2)): p.peca(('rolo',), x, y, z, g)
def galpaod1(p): # galpão baixo de zinco cinza-azulado, fechado
    L, D = p.L, p.D; c = 0x8495a0; n = 0
    for q, w in (('a', L), ('d', D), ('e', D), ('f', L)):
        with p.lado(q, 0, L, -D, 0): p.mat('liso', c); p.quad((0, p.low, 0), (w, p.low, 0), (w, 3.3, 0), (0, 3.3, 0)); [fx(p, 0x7b8c97, x, x + .06, 0, 3.3, 0, .03, t='tbc') for x in np.arange(.2, w, .42)]
    fx(p, 0x73838e, 3.6, 6.4, .02, 2.8, .03, .07); telha(p, (-.3, 3.35, .4), (L + .3, 3.35, .4), (L + .3, 3.75, -D - .3), (-.3, 3.75, -D - .3), 0xa3a8a9, 'fibro'); solido(p, 0, L, -D, 0, -1, 3.4)
def patiod5(p): # terreno de terra usado como estacionamento; muro branco no fundo e a lateral da rua de paralelepípedo aberta
    L = p.L; seco(p, .2, L, -22.6, .0, 0xa8987f, 'concreto', -0.085); mureta_ = 0xdedcd5
    with p.em(mv(0, 0, -22.8)): mureta(p, 0, L, 2.2, mureta_, capa=0xc2beb3, passo=2.7); solido(p, 0, L, -.16, 0, -1, 2.2)
    capim(p, .3, L - .3, -22.4, -21.6, 12, 2, (.6, 1.1)); capim(p, 0, L, -.3, .0, 9, 7, (.35, .6)); r = np.random.default_rng(6)
    for i in range(5): x = 4 + i * 4.6; fx(p, 0x8b8172, x, x + 1.7, .06, .17, -20.4, -20.2, mt='concreto')
def terrenod6(p): # grama seca de esquina com brita na ponta; placa PARE fica com o mobiliário do jogo
    L = p.L; seco(p, 0, L, -24, 0, 0xb39f72, 'concreto', -0.095); seco(p, L - 5, L, -9, .02, 0xa09a8e, 'concreto', -0.082); capim(p, .5, L - 5, -20, -.5, 26, 12, (.45, .9)); capim(p, .5, L - 4, -8, -.3, 14, 15, (.35, .6))
def casad7(p): # casa moderna: laje grossa em balanço, parede de madeira e varanda de vidro em cima; bloco menor à esquerda
    L, D = p.L, p.D; c = 0xcfcfcd; e = 0xe2e2df; md = 0x8c5a40; pt = 0x2a2c2f
    corpo(p, 1.9, 15, -D, 0, 3.6, c, [dict(t='h', x=.5, y=.3, w=.75, h=3.1, d=.15), dict(t='h', x=1.5, y=.3, w=.75, h=3.1, d=.15), V_(6.8, .1, 3.8, 2.5, n=4, pf=2, cq=pt, ramo=1)], lados(jan((3, 8), 1, 1.5, 1.2, 2, pt)), lados(jan((3, 8), 1, 1.5, 1.2, 2, pt)), lados(jan((2, 7), 1, 1.5, 1.2, 2, pt)), mat='concreto', suj=.3); pele(p, 2.4, 3.15, .3, 3.4, -.13, 1, 2, [0x39444a], pt); pele(p, 3.4, 4.15, .3, 3.4, -.13, 1, 2, [0x39444a], pt)
    p.mat('pedra', 0x8d8b86); p.cx(5.0, 6.6, 0, 3.6, 0, .12, 0, 'tb'); fx(p, e, 1.2, 8.6, 4.0, 5.5, -7, .9, mt='reboco'); fx(p, e, 8.6, 15.2, 3.55, 4.25, -5, 1.1, mt='reboco'); fx(p, pt, 1.9, 8.6, 3.6, 4.0, -6, .1)
    zb = -1.4; y0 = 4.25 # pavimento de cima
    with p.em(mv(0, 0, zb)): parede(p, 6.6, 14.4, 4.0, 6.7, c, [J(10.6, 4.3, 3.4, 2.2, n=4, cq=pt, fino=1, ps=0)], base=0, suj=.2); fx(p, md, 6.9, 10.5, 4.3, 6.7, 0, .05, mt='madeira'); [fx(p, 0x744732, 6.9, 10.5, y, y + .02, .05, .056, mt='madeira') for y in np.arange(4.5, 6.7, .2)]; J_ = dict(n=1, cq=pt, fino=1); pecas.janela(p, J_, 8.3, 4.7, .03, .9, 1.3)
    with p.lado('d', 6.6, 14.4, -D + 1, zb): parede(p, 0, D - 1 + zb, 4.0, 6.7, c, [J(k, 4.8, 1.5, 1.2, n=2, cq=pt, fino=1) for k in (2, 6)], base=0)
    with p.lado('e', 6.6, 14.4, -D + 1, zb): parede(p, 0, D - 1 + zb, 4.0, 6.7, c, [J(k, 5.0, 1.2, 1.0, n=2, cq=pt, fino=1) for k in (3, 7)], base=0)
    with p.lado('f', 6.6, 14.4, -D + 1, zb): parede(p, 0, 7.8, 3.6, 6.7, c, [J(k, 4.8, 1.4, 1.2, n=2, cq=pt, fino=1) for k in (1, 5)], base=0)
    fx(p, e, 5.3, 15.2, 6.7, 8.2, -D + .4, 1.0, mt='reboco'); fx(p, 0x9a9b99, 5.25, 15.25, 8.2, 8.26, -D + .35, 1.05, mt='zinco'); laje(p, 1.9, 6.6, -D, -5, 3.61); laje(p, 6.6, 15, -D, -5, 3.615)
    p.mat('tijovidro', 0xa9bcbd); p.quad((8.7, 4.3, 1.02), (15.1, 4.3, 1.02), (15.1, 5.2, 1.02), (8.7, 5.2, 1.02)); p.quad((15.1, 4.3, 1.0), (8.7, 4.3, 1.0), (8.7, 5.2, 1.0), (15.1, 5.2, 1.0)); p.quad((15.1, 4.3, 1.02), (15.1, 4.3, zb), (15.1, 5.2, zb), (15.1, 5.2, 1.02)); fx(p, 0x3a3d40, 8.7, 15.12, 5.2, 5.25, .99, 1.04)
    fx(p, 0x5b5e60, 9.8, 12.4, 8.2, 9.5, -6.5, -3.6, mt='reboco', t='b'); solido(p, 1.9, 15, -D, 0, -1, 8)
def frented7(p): # pórtico cinza com porta de vidro e portão preto largo; à esquerda o jardim atrás do vidro de perfil preto
    L = p.L; c = 0x9b9995; pt = 0x232528; H = 2.75; fx(p, c, 0, 1.9, -.5, 2.6, -.35, 0, mt='concreto', t='b'); fx(p, pt, .75, 1.25, 1.35, 1.75, 0, .04)
    mureta(p, 1.9, 6.4, .35, c, 'concreto', capa=0x8b8985); p.mat('tijovidro', 0xb4c4c2); p.quad((1.95, .42, -.08), (6.35, .42, -.08), (6.35, 1.9, -.08), (1.95, 1.9, -.08)); p.quad((6.35, .42, -.09), (1.95, .42, -.09), (1.95, 1.9, -.09), (6.35, 1.9, -.09)) if 0 else None
    [fx(p, pt, x - .025, x + .025, .38, 1.95, -.11, -.05) for x in np.linspace(1.93, 6.37, 5)]; fx(p, pt, 1.9, 6.4, 1.9, 1.95, -.11, -.05)
    fx(p, 0xc9c9c6, 6.4, 7.1, -.5, 3.3, -.4, .06, mt='reboco', t='b'); fx(p, 0xc9c9c6, 8.4, 9.4, -.5, 2.9, -.35, .0, mt='reboco', t='b'); fx(p, 0x8f8d89, 16.1, L, -.5, 3.3, -.4, .06, mt='concreto', t='b'); fx(p, 0x8f8d89, 7.1, 16.1, 2.9, 3.3, -.4, .06, mt='concreto'); fx(p, 0xb5b9ba, 8.7, 9.1, 1.2, 1.7, 0, .05); fx(p, 0x2f3336, 8.75, 9.05, .7, .95, 0, .03)
    fx(p, pt, 7.1, 7.18, 0, 2.9, -.2, -.12); fx(p, pt, 8.32, 8.4, 0, 2.9, -.2, -.12); fx(p, pt, 7.18, 8.32, 2.2, 2.3, -.2, -.12); fx(p, 0x5a676a, 7.18, 8.32, .02, 2.2, -.17, -.15, mt='tijovidro'); fx(p, 0xc4c6c8, 8.1, 8.14, .8, 1.5, -.15, -.09)
    fx(p, pt, 9.4, 16.1, .03, 2.88, -.2, -.14); [fx(p, 0x1b1d1f, 9.4, 16.1, y, y + .03, -.14, -.12) for y in np.arange(.2, 2.85, .24)]; [fx(p, 0x2f3235, x, x + .05, .03, 2.88, -.14, -.115) for x in (11.6, 13.85)]
    solido(p, 0, L, -.35, 0, -1, 2.9); tapete(p, 6.6, 16.4, -4.4, .1, 'concreto', 0xa29d94, -.06, 2.5); seco(p, 2, 6.5, -4.3, -.15, 0xffffff, 'grama', -0.105)
    [planta(p, t, x, z, s) for t, x, z, s in (('vasocapim', 2.6, -1.0, 1.4), ('buxinho', 3.5, -.8, 1.1), ('vasocapim', 4.3, -1.3, 1.5), ('buxinho', 5.1, -.9, 1.2), ('azaleia', 5.9, -1.4, 1.1), ('palm', 4.0, -2.8, .5))]; [planta(p, 'vasocapim', x, .22, .5) for x in (.4, 1.3)]
    for x in (0, L - .15):
        with p.em(mv(x + .15, 0, -20, -math.pi / 2)): mureta(p, 0, 19.7, 2.1, 0xbdbcb7, capa=0xa9a7a1, passo=2.8); solido(p, 0, 19.7, -.16, 0, -1, 2.1)
def casad8(p): # casa térrea creme de telha clara: portas-janela escuras e janela
    L, D = p.L, p.D; c = 0xe3dccb; pt = 0x3b3531; p.mat('concreto', 0xb4ac9e); p.cx(-.1, L + .1, -1.6, .2, -D, .5)
    with p.em(mv(0, .2, 0)):
        corpo(p, 0, L, -D, 0, 2.95, c, [J(1.0, .05, 1.8, 2.2, n=2, cq=pt, fino=1, ps=0), J(4.2, .05, 1.8, 2.2, n=2, cq=pt, fino=1, ps=0), P_(6.9, .95, 2.15, pc=0x4b3428), J(8.7, .95, 1.5, 1.2, n=2, cq=pt, fino=1)], lados(jan((2, 6, 9.5), 1, 1.3, 1.1, 2, pt)), lados(jan((2, 6, 9.5), 1, 1.3, 1.1, 2, pt)), lados(jan((2, 7), 1, 1.3, 1.1, 2, pt)), y0=0, suj=.4); quatro_aguas(p, 0, L, -D, 0, 3.0, 1.8, .75, 0xd2c8b4, 'fibro', forro=0xe6e1d5); arandela(p, 6.5, 1.8, 0)
    solido(p, 0, L, -D, 0, -1, 3.4)
def frented8(p): # grade branca de ripas sobre mureta baixa, portão no canto
    L = p.L; c = 0xdedbd2; g = 0xe9eae7; a = L - 3.6; mureta(p, 0, a, .3, c); gradil(p, 0, a, .36, 1.5, g, -.075, .17, .045); solido(p, 0, a, -.16, 0, -1, 1.5); fx(p, c, a, a + .28, -.4, 1.65, -.25, .02, mt='reboco', t='b'); fx(p, c, L - .28, L, -.4, 1.65, -.25, .02, mt='reboco', t='b'); gradil(p, a + .3, L - .3, .08, 1.5, g, -.06, .17, .045, 1.5); solido(p, a, L, -.12, 0, -1, 1.5)
    seco(p, .1, a, -4.8, -.2, 0xffffff, 'grama', -0.105); tapete(p, a, L - .1, -4.9, .1, 'concreto', 0xaaa498, -.06, 2.5); [planta(p, t, x, z, s) for t, x, z, s in (('azaleia', 1.2, -1.1, 1.2), ('hortensia', 3.6, -4.0, 1.1), ('buxinho', 5.6, -1.2, 1.2), ('extremosa', 8.0, -2.4, .55))]
def casad9(p): # sobrado azul-claro de esquina: varandas à esquerda, torre chanfrada de vidros pretos com topo em bico, telha cinza
    L, D = p.L, p.D; c = 0xd5e2ea; b = 0xe9ebea; pt = 0x1f2327; F = 3.05; H = 6.0; a = 4.6; t0, t1 = 5.0, 9.0; zt = 1.5; zv = -2.6; TT = 8.9
    p.mat('concreto', 0xb3b2ac); p.cx(-.1, L + .1, -1.6, .18, -D, .3)
    with p.em(mv(0, .18, 0)):
        with p.em(mv(0, 0, zv)): parede(p, 0, a, 0, H, c, [P_(.7, 1.4, 2.2, pc=0x5b4a40), J(2.7, .9, 1.4, 1.25, n=2, cq=0xd9dcdb, fino=1), P_(1.4, 1.7, 2.2, pc=0xb9c4c8) | dict(y=F + .1)], suj=.3); [fx(p, 0xa8b4b9, 1.4, 3.1, F + .25 + k * .16, F + .3 + k * .16, -.1, -.03) for k in range(12)]
        with p.em(mv(a, 0, zv, -math.pi / 2)): parede(p, 0, -zv, 0, H, c)
        parede(p, a, L, 0, H, c, [J(8.0 + 1.3, .9, 1.0, 1.2, n=1, cq=0xd9dcdb, fino=1)] if L > 10.4 else [], suj=.3)
        with p.lado('d'): parede(p, 0, D, 0, H, c, [J(k, y, 1.4, 1.2, n=2, cq=0xd9dcdb, fino=1) for k in (2, 7, 12) for y in (.9, F + .9)], suj=.3)
        with p.lado('e', z1=zv): parede(p, 0, D + zv, 0, H, c, [J(k, y, 1.4, 1.2, n=2, cq=0xd9dcdb, fino=1) for k in (2, 6, 10) for y in (.9, F + .9)], suj=.3)
        with p.lado('f'): parede(p, 0, L, 0, H, c, [J(k, y, 1.4, 1.2, n=2, cq=0xd9dcdb, fino=1) for k in (1.5, 7) for y in (.9, F + .9)], suj=.3)
        fx(p, b, -.05, a, F - .12, F + .08, zv, .1, mt='reboco'); [fx(p, b, x, x + .28, 0, H, -.25, .03, mt='reboco', t='bc') for x in (0, a - .28)]; gradil(p, .3, a - .3, F + .12, F + 1.0, 0xe9eae7, -.05, .14, .02, 2.0); fx(p, 0x7d6048, 2.4, 3.9, .4, .46, zv + .3, zv + .7, mt='madeira'); fx(p, 0x7d6048, 2.4, 3.9, .5, .85, zv + .25, zv + .3, mt='madeira'); [fx(p, 0x7d6048, x, x + .06, 0, .4, zv + .35, zv + .65, mt='madeira') for x in (2.5, 3.75)]
        quatro_aguas(p, 0, L, -D, 0, H + .05, 1.5, .75, 0x8d9294, 'fibro', b)
        m = (t0 + t1) / 2; r = [(t0, -.6), (t0, .55), (t0 + 1.0, zt), (t1 - 1.0, zt), (t1, .55), (t1, -.6)] # torre de três faces
        for u, v in zip(r, r[1:]):
            E, w = vira(p, u, v)
            with E: parede(p, 0, w, 0, TT, 0xdfe8ee, suj=.3); w > 1.2 and [pele(p, .22, w - .22, y0, y1, .015, 1 if w < 1.6 else 2, n, [0x1d2429, 0x252d33], 0xdfe3e4, 3, .04) for y0, y1, n in ((.5, 2.6, 2), (3.2, 6.1, 3))]
        Q = [(x, TT + (.1 if i in (0, 1, 4, 5) else .1), z) for i, (x, z) in enumerate(r)]; ap = (m, TT + .75, .2); p.mat('reboco', 0xe3eaee)
        for u, v in zip(Q, Q[1:] + Q[:1]): n = nz(np.cross(np.array(v) - u, np.array(ap) - u)); p._p([u, v, ap], [n] * 3, [(0, 0), (1, 0), (.5, 1)], [(0, 1, 2)])
        p.mat('reboco', b); p.corre([(-.1, TT - .08), (.12, TT - .08), (.12, TT + .1), (-.1, TT + .1)], r, 1); p.mat('reboco', 0xdfe8ee); p.quad((t1, H, -.6), (t0, H, -.6), (t0, TT, -.6), (t1, TT, -.6))
    solido(p, 0, L, -D, zv, -1, H); solido(p, a, L, zv, 0, -1, H); solido(p, t0 + .3, t1 - .3, 0, zt - .2, -1, TT)
def frented9(p): # mureta cinza com ripas brancas, primavera roxa no meio e o pórtico da entrada na esquina
    L = p.L; c = 0xb5b7b6; g = 0xe9eae7; a = 2.6
    for x in (0, 1.9): fx(p, 0xdde6ea, x, x + .5, -.5, 2.5, -.5, .0, mt='reboco', t='b')
    fx(p, 0xdde6ea, -.1, 2.5, 2.5, 2.75, -.6, .1, mt='reboco'); gradil(p, .5, 1.9, .08, 2.0, g, -.25, .15, .035, 1.4); solido(p, 0, 2.4, -.5, 0, -1, 2.6)
    mureta(p, 2.4, L, .55, c, capa=0xa2a4a3); gradil(p, 2.4, L, .62, 1.8, g, -.075, .17, .045); solido(p, 2.4, L, -.16, 0, -1, 1.8); [fx(p, 0xdde6ea, x - .16, x + .16, -.4, 1.95, -.25, .03, mt='reboco', t='b') for x in (6.2, 10.4, L - .16)]
    with p.em(mv(.15, 0, -22, -math.pi / 2)): mureta(p, 0, 21.4, .55, c, capa=0xa2a4a3); gradil(p, 0, 21.4, .62, 1.8, g, -.075, .17, .045); solido(p, 0, 21.4, -.16, 0, -1, 1.8)
    seco(p, .3, L - .1, -6.0, -.2, 0xffffff, 'grama', -0.105); tapete(p, .5, 1.9, -7.4, .1, 'ladrilho', 0xb8b0a4, -.06, 2.5)
    def f(): # primavera: galhada redonda cheia de folha e flor
        q = np.random.default_rng(8); p.mat('grama', 0x46602c); A = np.array([[(.85 * math.sin(u) * math.cos(v), -.85 * math.cos(u), -.8 * math.sin(u) * math.sin(v)) for u in np.linspace(0, math.pi, 6)] for v in np.linspace(0, 2 * math.pi, 10)]); p.fita(A, np.arange(10) * .3, np.arange(6) * .3)
        for k in range(120): v = nz(q.normal(size=3)); w = nz(v + .5 * nz(q.normal(size=3))); t = nz(np.cross(w, q.normal(size=3))); u = np.cross(w, t); o = v * [1, .95, .95] * float(q.uniform(.82, 1.0)); s = float(q.uniform(.07, .13)); p.mat('grama', [0x5a7a36, 0x4a6a30][k % 2]) if k % 3 == 0 else p.mat('liso', [0x8a3f86, 0x9a4a94, 0x7a3a80][k % 3]); p._p([o - t * s, o - u * s * .7, o + t * s, o + u * s * .7], [nz(v + [0, .3, 0])] * 4, [(0, 0), (.2, 0), (.2, .2), (0, .2)], [(0, 1, 2), (0, 2, 3)])
    p.peca(('prim',), 6.8, 1.25, -.75, f, est(1.25, 1.1, .85)); [planta(p, t, x, z, s) for t, x, z, s in (('buxinho', 4.0, -1.2, 1.0), ('azaleia', 9.2, -3.2, 1.2), ('hortensia', 11.6, -1.3, 1.1))]
def casad10(p): # casa térrea de pastilha bege, telha de barro vermelha e beiral marrom; varanda recuada com porta dupla na quina; janelas de madeira gradeadas na transversal
    L, D = p.L, p.D; c = 0xdccfb4; m = 0x5e3c29; a, b = 4.5, 7.0; z = -2.2; bx = L - 2.2; F = 3.0; jm = dict(mh=1, mv=0, cq=m)
    p.mat('concreto', 0xb4aa9a); p.cx(-.15, L + .15, -1.6, .2, -D, .15); K = lambda x, w=1.5: dict(t='i', x=x, y=.95, w=w, h=1.25, n=2, d=.13, **jm)
    with p.em(mv(0, .2, 0)):
        parede(p, 0, a, 0, F, c, mat='pastilha'); p.mat('ladrilho', c)
        with p.em(mv(0, 0, z)): parede(p, a, bx, 0, F, c, [P_(a + .25, 1.75, 2.2, pc=m)], mat='pastilha')
        with p.em(mv(a, 0, 0, math.pi / 2)): parede(p, 0, -z, 0, F, c, mat='pastilha')
        with p.em(mv(bx, 0, z, math.pi / 2)): parede(p, 0, 3.4, 0, F, c, [K(.9)], mat='pastilha')
        with p.em(mv(0, 0, z - 3.4)): parede(p, bx, L, 0, F, c, mat='pastilha')
        with p.lado('d', z1=z - 3.4): parede(p, 0, D + z - 3.4, 0, F, c, [K(1.2), K(4.6), K(7.8, 1.2)], mat='pastilha')
        with p.lado('e'): parede(p, 0, D, 0, F, c, [K(2.5), K(7), K(11.5)], mat='pastilha')
        with p.lado('f'): parede(p, 0, L, 0, F, c, [K(1.6), P_(4.6, .9, 2.15, pc=m), K(6.6, 1.2)], mat='pastilha')
        quatro_aguas(p, 0, L, -D, 0, F + .05, 1.7, .75, 0xb06c50, forro=0x5a3b2a); [fx(p, m, x, x + .22, 0, F - .1, z_, z_ + .22, mt='madeira', t='bc') for x, z_ in ((L - .3, -.35), (L - .3, z - 1.6))]; p.mat('ladrilho', 0xa6604c); p.quad((a, .012, 0), (L, .012, 0), (L, .012, z), (a, .012, z)); p.quad((bx, .012, z), (L, .012, z), (L, .012, z - 3.4), (bx, .012, z - 3.4))
    solido(p, 0, a, -D, 0, -1, 3.4); solido(p, a, bx, -D, z, -1, 3.4); solido(p, bx, L, -D, z - 3.4, -1, 3.4); [solido(p, L - .3, L - .08, z_, z_ + .22, -1, 3) for z_ in (-.35, z - 1.6)]
def sol(p, x0, x1, h=.95, c=0xcdbfa8, falta=()): # cerca de placas de concreto com o sol recortado: leque de raios vazados
    n = max(1, round((x1 - x0) / 1.55)); w = (x1 - x0) / n
    def f():
        W = 1.55; H = .95; p.mat('concreto', c); p.cx(-.07, .07, -.4, H + .03, -.07, .07, 0, 'b'); p.cx(.07, W - .07, -.4, .34, -.03, .03, 0, 'bed'); p.cx(.07, W - .07, .84, H, -.03, .03, 0, 'ed'); m = W / 2; [p.cx(*q, .34, .84, -.03, .03, 0, 'cb') for q in ((.07, .15), (W - .15, W - .07))]
        A = np.linspace(0, math.pi, 9); q = lambda a: min(.62 / max(abs(math.cos(a)), 1e-6), .5 / max(math.sin(a), 1e-6))
        for a in A[1:-1]:
            u, k = np.array([math.cos(a), math.sin(a)]), np.array([-math.sin(a), math.cos(a)]); o = np.array([m, .34]); T = [o + u * .1 - k * .018, o + u * q(a) - k * .05, o + u * q(a) + k * .05, o + u * .1 + k * .018]; p.quad(*((*v, .028) for v in T)); p.quad(*((*v, -.028) for v in T[::-1])); p.quad((*T[1], .028), (*T[0], .028), (*T[0], -.028), (*T[1], -.028)); p.quad((*T[3], .028), (*T[2], .028), (*T[2], -.028), (*T[3], -.028))
        t = np.linspace(0, math.pi, 7); D_ = [(m + .17 * math.cos(a), .34 + .17 * math.sin(a)) for a in t]
        for s in (1, -1): p._p([(m, .34, .03 * s)] + [(x, y, .03 * s) for x, y in D_], [(0, 0, s)] * 8, [(m, .34)] + D_, [(0, i, i + 1) if s > 0 else (0, i + 1, i) for i in range(1, 7)])
    for i in range(n):
        if i not in falta: p.peca(('sol', c), x0 + i * w, 0, 0, f, est(w / 1.55, h / .95)); solido(p, x0 + i * w, x0 + (i + 1) * w, -.08, .08, -1, h)
    p.mat('concreto', c); p.cx(x1 - .07, x1 + .07, -.4, h + .03, -.07, .07, 0, 'b')
def frented10(p): # cerca de sol nas duas ruas, gramado e o muro baixo de pedra na divisa
    L = p.L; sol(p, 0, L - 3.6); sol(p, L - 2.3, L)
    with p.em(mv(L, 0, 0, math.pi / 2)): sol(p, .1, 6.3); sol(p, 7.8, 23)
    with p.em(mv(.2, 0, -20, -math.pi / 2)): mureta(p, 0, 19.8, .55, 0x8c877c, 'pedra', capa=0x9a958a, passo=2.7); solido(p, 0, 19.8, -.16, 0, -1, .6)
    seco(p, .2, L - .1, -5.6, -.1, 0xffffff, 'grama', -0.105); tapete(p, L - 3.6, L - 2.3, -6, .1, 'concreto', 0xb1a999, -.06, 2); [planta(p, 'vasocapim', x, -4.9, s) for x, s in ((3.4, 1.1), (4.3, 1.4), (5.1, 1.0))]; capim(p, .4, L - 4, .1, .2, 7, 3, (.4, .7))
def terrenod11(p): # mandioca e capim alto, com duas placas da mesma cerca, uma caída
    L = p.L; seco(p, 0, L, -21, 0, 0xffffff, 'grama', -0.095); sol(p, L - 3.1, L)
    M = mv(L - 4.9, .06, -.5, .2); 
    r = np.random.default_rng(9)
    def f(): # pé de mandioca: haste e folhas em mão
        q = np.random.default_rng(3); p.mat('madeira', 0x7a6248); p.tubo([(0, -.1, 0), (.04, 1.1, .02), (0, 1.5, 0)], .02, 3)
        for k in range(11):
            a = k * 2.4; y = .75 + .08 * k; o = np.array([math.cos(a) * .33, y, math.sin(a) * .33]); p.mat('grama', [0x7f9a48, 0x90aa52][k % 2])
            for j in range(4): e = a + (j - 1.5) * .7; d = np.array([math.cos(e), -.35, math.sin(e)]) * .3; s = np.array([-math.sin(e), 0, math.cos(e)]) * .045; V = [o - s * .3, o + d * .6 - s, o + d, o + d * .6 + s]; [p._p(V, [(0, 1, 0)] * 4, [(0, 0), (.1, 0), (.2, 0), (.1, .1)], t) for t in ([(0, 1, 2), (0, 2, 3)], [(0, 2, 1), (0, 3, 2)])]
    for i in range(26): x, z, s, g = float(r.uniform(.6, L - .5)), float(r.uniform(-16, -1.3)), float(r.uniform(.8, 1.25)), float(r.uniform(0, 6)); m = mv(0, 0, 0, g); m[:3, :3] *= s; p.peca(('mand',), x, 0, z, f, m)
    capim(p, .3, L - .3, -18, -.6, 14, 21, (1., 1.6), 'touceira'); capim(p, .2, L - 3.2, -.6, .1, 9, 22, (.8, 1.3)); planta(p, 'ligustro', .8, -3.5, .8, 1)
def patiod12(p): # terra batida do pátio de caminhões, com rodado e mato na beira
    L = p.L; seco(p, 0, L, -26, 0, 0xa58d70, 'concreto', -0.090)
    for z in (-6.0, -7.9, -14.5, -16.4): p.mat('concreto', 0x927a60); X = np.linspace(1, L - 1, 9); A = np.array([[(x, .075, z + k * .22 + math.sin(x * .25 + z) * .8) for k in (1, -1)] for x in X]); p.fita(A, X, [0, .44])
    capim(p, 0, L, -26.5, -24.5, 14, 31, (.8, 1.5), 'touceira'); capim(p, 0, L, -.4, 0, 9, 33, (.4, .8)); planta(p, 'mata2', L - 2, -19, .5, 1); planta(p, 'ligustro', L - .8, -2.4, .8, 1)
# ================= meio da avenida e calçadas =================
def meio(p): # bolas de buxo e arvoretas podadas da foto, no canteiro que o jogo já desenha; x = s - 118
    for s in (121, 124.4, 128.6, 141, 144.6, 156, 159.4, 176.4): bola_(p, s - 118, 0, .5 if s % 2 else .43)
    [planta(p, t, s - 118, 0, k, 1) for s, t, k in ((131.8, 'extremosa', .8), (149.6, 'ligustro', .95), (169.5, 'ligustro', .95))]; [solido(p, s - 118 - .1, s - 118 + .1, -.1, .1, -1, 2) for s in (131.8, 149.6, 169.5)]
EE = lambda s: float(np.interp(s, [37, 110.6, 186.4, 259.1], [7.1, 8.9, 8.6, 7.3])) + 3.68
ED = lambda s: float(np.interp(s, [37, 110.3, 187.8, 259.1], [.2, -1.2, .4, .3])) - 3.68
def passeio(l, a, b, o, mt, c, faixa=1):
    n = max(1, round((b - a) / 10))
    for i in range(n):
        u, v = a + (b - a) * i / n, a + (b - a) * (i + 1) / n; m = max(EE(u), EE(v)) if l == 'e' else -min(ED(u), ED(v)); D = o - m
        def f(p, D=D, u=u): tapete(p, 0, p.L, -D, 0, mt, c, .178, 2.5); faixa and tapete(p, 0, p.L, -D * .5 - .2, -D * .5 + .2, 'ladrilho', 0x96564c, .186, 2.5)
        P(f'passeio {l}{int(u)}', l, u, v, m, D, f, cola=1)
# ---------- lugares ----------
P('predio e4', 'e', 62.4, 73.6, 25.2, 10.5, predioe4); P('muro e4', 'e', 62.0, 79.0, 14.05, 9, alto(muroe4), cola=1); P('casa branca', 'e', 81.0, 100.6, 36.4, 9.8, casabranca); P('muro e5', 'e', 79.0, 104.3, 14.15, 19, alto(muroe5), cola=1)
P('muro e6', 'e', 117.4, 149.0, 14.35, 20, alto(muroe6), cola=1); P('casa e6', 'e', 134, 143.5, 36.5, 7.5, casae6); P('casa e7', 'e', 150.6, 161.6, 19.4, 13, casae7); P('frente e7', 'e', 149.2, 163.2, 14.35, 20, alto(frentee7), cola=1); P('terreno e8', 'e', 163.4, 179.6, 14.4, 22, alto(terrenoe8), cola=1)
P('casa e9', 'e', 194.4, 206.4, 18.6, 15, casae9); P('frente e9', 'e', 193.4, 207.3, 13.95, 20, alto(frentee9), cola=1); P('predio 4', 'e', 194.6, 205.8, 37.6, 10.4, predio4)
P('samae a', 'e', 207.4, 222.4, 14.0, 20, samaea); P('samae b', 'e', 222.4, 240.95, 14.0, 22, samaeb); P('samae c', 'e', 240.95, 252.6, 14.0, 15, samaec); P('piso samae', 'e', 207.5, 252.5, 13.75, 4, pisosamae, cola=1)
P('patio d1', 'd', .4, 13.4, 5.9, 13, alto(patiod1), cola=1); P('galpao d1', 'd', 3.0, 12.8, 19.4, 5.6, galpaod1)
P('patio d5', 'd', 77.4, 103.6, 6.05, 23, alto(patiod5), cola=1); P('terreno d6', 'd', 117.2, 131.8, 6.05, 24, alto(terrenod6), cola=1)
P('casa d7', 'd', 132.4, 149.0, 11.4, 13, casad7); P('frente d7', 'd', 132.2, 149.2, 6.1, 20, alto(frented7), cola=1)
P('casa d8', 'd', 151.0, 162.2, 11.6, 13, casad8); P('frente d8', 'd', 149.5, 163.2, 6.1, 5, alto(frented8), cola=1); P('casa d9', 'd', 165.0, 176.4, 13.6, 17, casad9); P('frente d9', 'd', 163.4, 178.4, 5.9, 21, alto(frented9), cola=1)
P('casa d10', 'd', 194.2, 203.6, 11.0, 16.6, casad10); P('frente d10', 'd', 193.7, 212.6, 5.0, 22, alto(frented10), cola=1); P('terreno d11', 'd', 212.8, 222.0, 5.0, 21, alto(terrenod11), cola=1); P('patio d12', 'd', 222.2, 252.4, 5.1, 26, alto(patiod12), cola=1)
P('meio', 'e', 118, 180, 4.25, 1, alto(meio), cola=1)
passeio('e', 118, 147, 14.3, 'ladrilho', 0xa5a199); passeio('e', 207.5, 252, 13.8, 'ladrilho', 0xa5a199); passeio('d', 133, 150, 6.05, 'ladrilho', 0xa5a199); passeio('d', 60.5, 75, 5.95, 'ladrilho', 0xa5a199); passeio('e', 62, 104, 14.05, 'concreto', 0x9f9a8f, 0); passeio('d', 163.5, 178, 5.85, 'concreto', 0x9a958a, 0)
passeio('d', 193.6, 252.4, 5.0, 'concreto', 0xa19b90, 0)
OBRAS = R.obras
