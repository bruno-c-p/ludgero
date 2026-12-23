# Lugares de destaque: posto da SC-108, ginásio da 12 de Junho, fábrica da Antônio Warmeling e os dois campos de futebol.
from bairro_destaque import *
C1 = 0xe6e5e0
def tela(p, L, h=1.6, U=3., t=.09, malha=(9, 5)): # mourão de concreto e tela, vista dos dois lados
    n, w, k = cabe(L, U)
    def f():
        p.mat('concreto', 0xb1ada2); p.cx(-t / 2, t / 2, -.6, h + .15, -t / 2, t / 2, 0, 'b'); p.mat('liso', 0x8b908d)
        with duas(), perto(): [fio(p, x, .06, h, .006) for x in np.linspace(0, U, malha[0] + 2)[1:-1]]; [regua(p, t / 2, U - t / 2, y - .007, y + .007) for y in np.linspace(.06, h, malha[1])]
    for i in range(n): p.peca(('telac', h, U, malha), i * w, 0, 0, f, esp(k))
    p.mat('concreto', 0xb1ada2); p.cx(L - t / 2, L + t / 2, -.6, h + .15, -t / 2, t / 2, 0, 'b'); solido(p, 0, L, -.06, .06, -.8, min(h, 3))
def posto108(p): # vista da João Wessler: cobertura branca de faixas amarela e vermelha à esquerda, loja cinza à direita
    L, D = p.L, p.D; W = 20.6; y = 4.6; T = 5.55
    p.mat('liso', C1); p.cx(0, W, y, T, -D, 0, 0, 'c'); p.mat('liso', AMA); p.cx(-.03, W + .03, y + .32, y + .64, -D - .03, .03, 0, 'cb'); p.mat('liso', VM); p.cx(-.035, W + .035, y + .1, y + .32, -D - .035, .035, 0, 'cb'); laje(p, 0, W, -D, 0, T - .04, 0xc3c1b8); solido(p, 0, W, -D, 0, y, T)
    texto(p, 'Shell', 3, y + .28, .42, .045, VM, larg=1.7, grosso=.014)
    with p.lado('e', 0, L, -D, 0): texto(p, 'Shell', D - 3, y + .28, .42, .045, VM, larg=1.7, grosso=.014)
    with perto(): [embutida(p, a, y, z, .16) for a in (2.4, 7.8, 12.8, 18.2) for z in (-3.5, -10, -16)]
    def bomba():
        p.mat('liso', 0xe2e2dc); p.cx(-.42, .42, .15, 1.75, -.33, .33, 0, 'b'); p.mat('liso', VM); p.cx(-.43, .43, 1.45, 1.78, -.34, .34, 0, 'b'); p.mat('liso', AMA); p.cx(-.428, .428, .3, .5, -.338, .338, 0, 'cb'); p.mat('liso', 0x1f2428); p.cx(-.3, .3, .95, 1.33, -.345, .345, 0, 'cb'); p.mat('borracha', 0x1b1c1e); [p.tubo([(.2, 1.3, s * .36), (.25, .75, s * .52), (.2, .35, s * .38), (-.1, 1.0, s * .36)], .022, 4) for s in (1, -1)]
    for x in (5.2, W - 5.2):
        p.mat('concreto', 0xb9b5aa); p.cx(x - .6, x + .6, -.8, .16, -16, -3.4, 0, 'b'); p.mat('liso', AMA); p.cx(x - .62, x + .62, .02, .12, -16.02, -3.38, 0, 'bc')
        for z in (-4.4, -14.9): p.mat('liso', C1); p.cx(x - .2, x + .2, .1, y, z - .2, z + .2, 0, 'bc'); p.mat('liso', VM); p.cx(x - .21, x + .21, .16, 1.2, z - .21, z + .21, 0, 'bc'); solido(p, x - .2, x + .2, z - .2, z + .2, -1, y)
        for z in (-7.2, -12.1): p.peca(('bomba',), x, 0, z, bomba, mv(0, 0, 0, math.pi / 2)); solido(p, x - .35, x + .35, z - .43, z + .43, -1, 1.7)
    x0, h, g = W + .9, 4.2, 0xb4b5b2; w = L - x0 # loja
    with p.em(mv(x0, 0, 0)):
        caixa(p, (0, w, -D, 0, h), g, dict(a=[dict(k='W', x=.8, y=.02, w=5.2, h=2.7, c=0x3a3d40), dict(k='W', x=6.8, y=.02, w=5.2, h=2.7, c=0x3a3d40)], e=[dict(k='W', x=D - 9, y=.02, w=5.2, h=2.7, c=0x3a3d40)], f=[dict(k='b', x=3 + i * 4, y=2.6, w=1.2, h=.7, r=2) for i in range(3)], d=[dict(k='b', x=4 + i * 5, y=2.6, w=1.2, h=.7, r=1) for i in range(3)])); plat(p, 0, w, -D, 0, h, .8, g, capa=0x9a9c9b, forro=0); solido(p, 0, w, -D, 0, -1, h + chao_plat(.8))
        for c, a, b in ((AMA, 3.45, 3.95), (VM, 3.2, 3.45)): p.mat('liso', c); p.cx(-.06, w + .04, a, b, -D * .6, .07, 0, '')
def totem(p, x, z): # placa alta da esquina: amarela com o nome em vermelho nas duas faces
    p.mat('liso', C1); p.cx(x - .2, x + .2, -.5, 6.6, z - .85, z + .85, 0, 'b'); p.mat('liso', AMA); p.cx(x - .24, x + .24, 4.7, 6.65, z - .9, z + .9, 0, ''); p.mat('liso', VM); p.cx(x - .235, x + .235, 4.45, 4.7, z - .9, z + .9, 0, ''); solido(p, x - .2, x + .2, z - .85, z + .85, -1, 6.6)
    for s in (1, -1):
        with p.em(mv(x, 0, z, s * math.pi / 2)): texto(p, 'Shell', 0, 5.4, .5, .245, VM, larg=1.45, grosso=.014); p.mat('liso', 0x2a2d30); [qd(p, -.7, .7, y, y + .5, .215) for y in (1.7, 2.4, 3.1, 3.8)]
def patio108(p): # pátio de concreto aberto para as duas ruas, muro bege no fundo, totem e carros na frente da loja
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'concreto', 0xa8a59b, .11, 4); totem(p, 2.2, -3)
    with p.em(mv(0, 0, -D + .2)): muro(p, 21, L, 2.0, 0xcdbd9c)
    [carro(p, x, z, r, c) for x, z, r, c in ((24, -7.4, math.pi / 2, 0xe0e0dc), (27.2, -7.2, -math.pi / 2, 0x3a3f46), (33.4, -7.3, math.pi / 2, 0x8c2f2b))]
def ginasio12(p): # arco para a rua: embaixo branco-azulado com dois painéis de cobogó, faixa vermelha, chapa azul em cima
    L, D = p.L, p.D; AZ, BA = 0x4a71a6, 0xd3dbe2; h = 6.; m = 3.7
    def face(w, topo, k=1):
        p.mat('reboco', BA, 5); p.cx(0, w, p.low, m, 0, .08, 0, 'tb'); p.mat('zinco', VM); p.cx(-.02, w + .02, m, m + .55, 0, .12, 0, 't'); p.mat('zinco', esc(AZ, .82)); [qd(p, x - .03, x + .03, m + .55, topo(x) - .3, .02) for x in np.linspace(0, w, round(w / 2) + 1)[1:-1]]
        if k: [(vazado(p, a, a + 5.4, .9, lambda x: 3.4, 0xb9b7ae, .1), p.mat('reboco', C1, 5), aro(p, a - .12, a + 5.52, .78, 2.97, .12, .16)) for a in (3.4, w - 8.8)]
    fundo = lambda w, t: (face(w, t, 0), p.mat('liso', 0x5f6a74), qd(p, w / 2 - 1.8, w / 2 + 1.8, .02, 3., .1))
    lado = lambda w, t: face(w, lambda x: h, 0); nave(p, L, D, h, 3., AZ, 'zinco', teto=0xbfc4c6, beira=0xc9cccb, b=.5, extra=dict(a=face, f=fundo, d=lado, e=lado))
def fabrica(p): # dois galpões geminados de frontão baixo, tijolo creme e pilares cinza
    L, D = p.L, p.D; W = L / 2; h, f = 7., 2.; tj, pc = 0xd2c3a2, 0x97999a
    lad = lambda w: [dict(k='b', x=w * (i + .5) / 8 - 1.6, y=5.1, w=3.2, h=.9, c=0xb9bcbb, r=1) for i in range(8)]
    fr = [dict(k='G', x=.8, y=.02, w=5.8, h=4.6, c=0x8d9499, pt=2), dict(k='A', x=11.6, y=.02, w=1.1, h=2.2, c=0xb9bcbb)] + [dict(k='b', x=x, y=1.7, w=2.6, h=1., c=0xb9bcbb) for x in (15.2, W + 2.2, W + 8., W + 11., W + 16.2)] + [dict(k='b', x=x, y=5.4, w=2.6, h=.9, c=0xb9bcbb) for x in (3.2, 9.2, 15.2, W + 3.2, W + 9.2, W + 15.2)]
    caixa(p, (0, L, -D, 0, h), tj, dict(a=fr, d=lad(D), e=lad(D), f=[dict(k='b', x=L * (i + .5) / 6 - 1.6, y=5.1, w=3.2, h=.9, c=0xb9bcbb, r=2) for i in range(6)]), mat='tijolo'); solido(p, 0, L, -D, 0, -1.5, h)
    for i in (0, 1):
        x = i * W; duas_aguas(p, x, x + W, -D, 0, h, f, .35, 0xaeb1ad, 'fibro', tj, 1, 0xb9bcbb); p.mat('tijolo', tj); P = [(x, h, .015), (x + W, h, .015), (x + W / 2, h + f - .06, .015)]; p._p(P, [(0, 0, 1)] * 3, [q[:2] for q in P], [(0, 1, 2)])
    p.mat('reboco', pc, 5)
    for q, w, k in (('a', L, 6), ('d', D, 8), ('e', D, 8), ('f', L, 6)):
        with p.lado(q, 0, L, -D, 0): [p.cx(max(0, w * i / k - .22), min(w, w * i / k + .22), p.low, h - .02, 0, .16, 0, 'tb') for i in range(k + 1)]; q == 'a' and p.cx(0, L, h - .25, h, 0, .14, 0, 't')
    p.mat('concreto', 0xa9a8a2); p.cx(.3, 7.1, 4.85, 5.1, 0, 2.2, 0, 't')
def patiofab(p): # pátio de asfalto, totem verde-escuro sem nome (não lido), palmeiras e o portão alto de metal na direita
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'concreto', 0x6f7072, .1, 4); x = 7.; p.mat('liso', 0x25463a); p.cx(x - .9, x + .9, -.5, 5.2, -1.9, -1.5, 0, 'b'); p.mat('liso', 0xc9ccc4); p.cx(x - .7, x + .7, 3.7, 3.85, -1.92, -1.48, 0, 'cb'); solido(p, x - .9, x + .9, -1.9, -1.5, -1, 5.2)
    [planta(p, 'jeriva', x, z, s, 1) for x, z, s in ((13.5, -1.6, .95), (15, -2.2, .85), (27, -1.8, 1.))]
def patioterra(p): # pátio de terra: moirões baixos, trecho de grade de ferro escura, três grupos de palmeiras
    L, D = p.L, p.D; tapete(p, 0, L, -D, -.2, 'casca', 0xa9764e, .08, 5); a, b = L * .36, L * .68
    def m(): p.mat('madeira', 0x7d6d5a); p.cx(-.06, .06, -.4, .8, -.06, .06, 0, 'b')
    [p.peca(('moir',), x, 0, -.1, m) for x in (*np.arange(.2, a - .5, 1.8), *np.arange(b + .8, L, 1.8))]; grade2(p, a, b, .1, 1.9, 0x2a2c2e, 'v', dd=1); solido(p, a, b, -.12, 0, -.6, 1.9)
    [planta(p, 'jeriva', x, z, s, 1) for x, z, s in ((2.6, -1.6, 1.), (4.1, -2.4, .85), (L / 2, -1.8, 1.05), (L / 2 + 1.7, -2.5, .85), (L - 4, -1.7, .95), (L - 2.4, -2.4, .85))]
def linha(p, x0, x1, z0, z1): tapete(p, x0, x1, z0, z1, 'liso', 0xe4e5de, .145, 4)
def marcas(p, x0, x1, z0, z1): # riscos do gramado; gols nas pontas de z
    e = .12; m, zc = (x0 + x1) / 2, (z0 + z1) / 2
    with perto():
        [linha(p, x - e / 2, x + e / 2, z0, z1) for x in (x0, x1)]; [linha(p, x0, x1, z - e / 2, z + e / 2) for z in (z0, zc, z1)]
        for z, s in ((z1, -1), (z0, 1)):
            for a, d in ((9.5, 8.5), (4.6, 3.2)): t = sorted((z, z + s * d)); [linha(p, x - e / 2, x + e / 2, *t) for x in (m - a, m + a)]; linha(p, m - a, m + a, z + s * d - e / 2, z + s * d + e / 2)
        a = np.linspace(0, 2 * math.pi, 25); p.mat('liso', 0xe4e5de); P = [(m + r * math.cos(t), .145, zc + r * math.sin(t)) for r in (5.5, 5.62) for t in a]; p._p(P, [(0, 1, 0)] * 50, [(0, 0)] * 50, [t for i in range(24) for t in ((i, i + 1, i + 26), (i, i + 26, i + 25))])
def campo(p): # campo inteiro visto da curva da Nereu Ramos; x = X + 670,2 e z = Z - 759 no mapa
    D = p.D; xl = p.L; tapete(p, .1, xl, -D, -.1, 'grama', 0x76894a, .1, 4); marcas(p, 6.5, 45.5, -D + 4.2, -4.2)
    q = math.pi / 2; tela(p, xl)
    with p.em(mv(0, 0, 0, q)): tela(p, D)
    with p.em(mv(0, 0, -D)): tela(p, xl)
    with p.em(mv(xl, 0, 0, q)): tela(p, D)
    for z in (-1.3, -D + 1.3): # tela alta atrás dos gols
        with p.em(mv(14, 0, z)): tela(p, 24, 6., 6., .16, (11, 11))
    for x, z, s in ((2.6, -8, 0), (2.6, -D + 9, 0), (xl - 1, -D + 6, 1), (xl - 1, -7, 1)): # refletores virados para o campo
        with p.em(mv(x, 0, z, q if not s else -q)): refletor(p, 0, 0, 13, 1)
    sebe2(p, 2, 10, 1.4, -.7); [planta(p, 'ligustro', 1.7, z, s, 1) for z, s in ((-15, .9), (-23, 1.05), (-31, .85))]
def areia(p): # quadra de areia com rede, galpãozinho e árvores redondas; tela na frente e do lado da Henrique Brunning
    L, D = p.L, p.D; q = math.pi / 2; tapete(p, 0, L, -D, -.1, 'grama', 0x8b9058, .09, 4); tela(p, L)
    with p.em(mv(L, 0, 0, q)): tela(p, D)
    x0, x1, z0, z1 = 2.5, L - 1.6, -14.2, -2.2; tapete(p, x0, x1, z0, z1, 'caiado', 0xd9c594, .15, 4); p.mat('madeira', 0x8a7458); [p.cx(*k, 0, 'b') for k in ((x0 - .12, x1 + .12, -.3, .24, z1, z1 + .12), (x0 - .12, x1 + .12, -.3, .24, z0 - .12, z0), (x0 - .12, x0, -.3, .24, z0, z1), (x1, x1 + .12, -.3, .24, z0, z1))] # quadra de areia
    xm = (x0 + x1) / 2
    with p.em(mv(xm, 0, z1 - .6, q)): # rede no meio
        w = z1 - z0 - 1.2; p.mat('zinco', 0x8f9496); [p.tubo([(x, -.3, 0), (x, 2.5, 0)], .05, 6, 0, 1) for x in (0, w)]; [solido(p, x - .08, x + .08, -.08, .08, -1, 2.4) for x in (0, w)]; p.mat('liso', 0xd9dad2)
        with duas(), perto(): [regua(p, 0, w, y - r, y + r) for y, r in ((2.43, .03), (2.2, .006), (1.95, .006), (1.7, .006), (1.5, .02))]; [fio(p, x, 1.5, 2.43, .005) for x in np.linspace(0, w, 24)[1:-1]]
    with p.em(mv(x0, 0, z0 - .5)): # galpãozinho branco e cinza com churrasqueira
        w, d, h = 6., 2.5, 2.5; caixa(p, (0, w, -d, 0, h), 0xe6e5e0, dict(a=[dict(k='O', x=.5, y=.02, w=3., h=2.1), dict(k='A', x=4.4, y=.02, w=.9, h=2.1, c=0x8d9296)]), barra=(0x8d9092, .9)); cobre(p, 'meia', 0, w, -d, 0, h, 'fibro', 0xe6e5e0, h=.5); solido(p, 0, w, -d, 0, -1, h); chamine(p, 1.1, h + .3, -d + .5, 1.3)
    [planta(p, t, x, z, s, 1) for t, x, z, s in (('ligustro', L - 1.1, -8, 1.1), ('ligustro', L - 1.1, -4.4, 1.2), ('mata2', x0 - 1.1, -6, .9))]
def galpaocampo(p, l, c): # galpão baixo e comprido: branco, barra cinza-escura, janelinhas com grade
    W, D = c['w'], c['d']; h = 3.2; b = 0xe6e5e0; n = 7; e = W / n
    fa = [dict(k='b', x=round((i + .5) * e - .5, 2), y=1.5, w=1., h=.7, c=0xb9bcbb, g=1, gc=0x6b6f72) if i not in (2, 5) else dict(k='A', x=round((i + .5) * e - .5, 2), y=.02, w=1., h=2.1, c=0x8d9296) for i in range(n)]
    caixa(p, (0, W, -D, 0, h), b, dict(a=fa, f=[dict(k='b', x=(i + .5) * e - .5, y=1.6, w=1., h=.7, r=2) for i in range(n)], d=[dict(k='b', x=D / 2 - .5, y=1.6, w=1., h=.7, r=1)], e=[dict(k='b', x=D / 2 - .5, y=1.6, w=1., h=.7, r=1)]), barra=(0x55585b, .9)); cobre(p, 'l2', 0, W, -D, 0, h, 'cinza', b, h=1.3); solido(p, 0, W, -D, 0, -1.5, h)
def onibus(p, x, z, r): # ônibus branco parado, faixas amarela e azul, sem nome
    with p.em(mv(x, 0, z, r)):
        a, w = 5.6, 1.25; p.mat('alu', 0xe6e6e2); p.cx(-a, a, .45, 3.15, -w, w); p.mat('liso', 0x26282a); p.cx(-a + .2, a - .2, .3, .46, -w + .08, w - .08); p.mat('liso', AMA); p.cx(-a - .01, a + .01, 1.1, 1.28, -w - .012, w + .012, 0, 'cb'); p.mat('liso', 0x2f5590); p.cx(-a - .01, a + .01, .9, 1.1, -w - .012, w + .012, 0, 'cb'); p.mat('vidro', 0xffffff, 41.5, 2, 1)
        for i in (0, 1):
            with p.em(mv(0, 0, 0, i * math.pi)): [qd(p, -a + .5 + j * 1.55, -a + 1.9 + j * 1.55, 1.7, 2.65, w + .02) for j in range(7)]
        for s in (1, -1):
            with p.em(mv(s * a, 0, 0, s * math.pi / 2)): p.mat('vidro', 0xffffff, 41.5, 2, 1); qd(p, -1.1, 1.1, 1.5, 2.8, .02); p.mat('liso', 0xdadcdb if s > 0 else 0x8c2f28); [qd(p, k - .15, k + .15, .65, .82, .02) for k in (-.95, .95)]
            for k in (-3.3, 3.3): p.mat('borracha', 0x1c1d1f); p.tubo([(k, .48, s * .95), (k, .48, s * (w + .03))], .48, 12, 0, 1); p.mat('zinco', 0xa9acae); p.tubo([(k, .48, s * 1.2), (k, .48, s * (w + .045))], .25, 8, 0, 1)
        solido(p, -a, a, -w, w, -1, 3.15)
def patioonibus(p): # vão entre o vizinho e o galpão: cimento e terra, com o ônibus na frente do galpão
    L, D = p.L, p.D; tapete(p, 0, L, -D, 0, 'concreto', 0xa39f94, .1, 4)
def murocampo26(p): # muro de placas creme e brancas com pilares cinza; por dentro grama, a árvore enorme e o refletor
    L = p.L; n = round(L / 7.5); w = L / n; [premold(p, i * w, (i + 1) * w, 2.0, 0xddd2b8 if i % 2 else 0xe4e2da) for i in range(n)]; p.mat('concreto', 0x8f9190)
    for i in range(n * 3 + 1): x = min(max(i * w / 3, .1), L - .1); p.cx(x - .1, x + .1, -.5, 2.08, -.16, .05, 0, 'b')
    tapete(p, 0, L, -9.5, -.25, 'grama', 0x7f8a4c, .1, 4); planta(p, 'mata2', L - 12, -5, 2.1, 1); planta(p, 'ligustro', L - 21, -4, 1.2, 1); refletor(p, L * .42, -7, 13, -1)
