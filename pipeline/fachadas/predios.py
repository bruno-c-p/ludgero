# Prédios de frente para a praça da Matriz, montados com as peças. Medidas e lugares iguais aos de pipeline/gerador/js/centro.js; aparência tirada do Street View.
from pecas import *
def moveis(p): # loja de móveis, três pisos: faixas brancas, pilares e aletas cinza, marquise de concreto escurecida na beira
    L, D, h = p.L, p.D, 10.6; br, ci, cz = 0xeceded, 0xb9bfc4, 0xd0d4d6; pil = [.3, 6.6, 20.2, L - .3]; ale = [11.8, 12.6, 13.4, 14.2, 15.0]; blk = [(.6, 6.3), (6.9, 11.66), (15.14, 19.9), (20.5, L - .6)]; pr = 0x2a2521
    vs = [dict(t='p', x=.66, y=.02, w=.95, h=2.2, pc=0xc3c8cb, al=(1, 4)), dict(t='r', x=2.2, y=.02, w=4.05, h=2.75, pc=0xe9ebec, d=.16), dict(t='v', x=7.1, y=.28, w=4.3, h=2.72, n=4, pf=2, cq=pr, bola=1), dict(t='v', x=15.4, y=.55, w=4.4, h=2.45, n=4, cq=pr), dict(t='v', x=20.6, y=.55, w=5.5, h=2.45, n=5, cq=pr)] + [dict(t='v', x=a + .2, y=.06, w=.42, h=2.94, n=1, cq=pr) for a in ale[:-1]]
    parede(p, 0, L, p.low, 3.45, 0xe3e5e6, vs, topo=0); vs = []
    for y in (4.72, 7.92):
        for a, b in blk: vs.append(dict(t='j', x=a, y=y, w=b - a, h=1.33, n=max(4, round((b - a) / 1.1)), cq=pr, d=.16, psc=0x77797a))
        vs += [dict(t='j', x=a + .15, y=y - .35, w=.5, h=2.0, n=1, cq=pr, d=.16, ps=0) for a in ale[:-1]]
    parede(p, 0, L, 3.45, h, cz, vs, base=0)
    for y0, y1 in ((3.72, 4.67), (6.62, 7.87), (9.82, h)): # peitoris brancos salientes
        p.mat('reboco', br)
        for a, b in blk: p.cx(a - .06, b + .06, y0, y1, 0, .09, .012, 't', 1, [('topo', y1 - y0, .8), ('peitoril', .06, b - a + .06, y1 - y0, .8)])
    p.mat('reboco', ci)
    for x in pil: p.cx(x - .3, x + .3, p.low, h + .38, 0, .34, .015, 't', 1, [('topo', h + .38 - p.low, 1), ('base', -p.low, 1)])
    for x in ale: p.cx(x - .15, x + .15, p.low, h + .5, 0, .52, .015, 't', 1, [('topo', h + .5 - p.low, 1), ('base', -p.low, 1)])
    p.mat('zinco', 0x8f9599)
    for x, w, z in [(x, .34, .38) for x in pil] + [(x, .19, .56) for x in ale]: t = h + (.5 if w < .3 else .38); p.cx(x - w, x + w, t, t + .035, -.2, z, .006)
    p.mat('madeira', 0x6b4c30)
    for x, w, z in [(x, .3, .34) for x in pil[1:3]] + [(x, .15, .52) for x in ale]: [p.cx(x + s * w - .018, x + s * w + .018, .12, 1.75, z - .03, z + .014, .005) for s in (-1, 1)]
    # marquise: laje fina com beira escura, pingadeira, forro manchado e luminárias
    p.mat('concreto', 0xa9a8a3); p.corre([(-.02, 3.36), (1.60, 3.36), (1.60, 3.375), (1.64, 3.375), (1.64, 3.36), (1.70, 3.36), (1.71, 3.37), (1.71, 3.60), (1.69, 3.615), (.0, 3.68)], [(-.25, 0), (L + .25, 0)], 1, 0, 1, [('marquise', 1)])
    p.mat('liso', 0xe9e9e4)
    for x in (3.9, 9.2, 13.4, 17.6, 23.3): p.cx(x - .6, x + .6, 3.30, 3.36, .7, .86, .01); p.mat('luz', 0xfff2dc); p.quad((x - .56, 3.299, .72), (x + .56, 3.299, .72), (x + .56, 3.299, .84), (x - .56, 3.299, .84)); p.mat('liso', 0xe9e9e4)
    placa(p, 7.4, 16.6, 3.72, 5.02, 1.66, 0xd3dbdc, 0xf2f2f0); [refletor(p, x, 5.02, 1.55, .9, .55) for x in (8.8, 12, 15.2)]
    p.mat('zinco', 0x8f9599); [p.tubo([(x, 4.9, 1.54), (x, 4.6, .35)], .018, 6) for x in (8, 10.5, 13.4, 16)]
    for x, y in ((3.1, 6.65), (18.2, 3.78), (24.4, 6.65)): split(p, x, y, .09)
    p.mat('granito', 0x8d9092); p.cx(6.95, 11.6, p.low, .06, 0, .62, .012, 't'); p.cx(6.95, 11.6, .06, .26, 0, .3, .012, 't')
    for a in ale[:-1]: p.mat('concreto', 0x8e8a82); p.cx(a + .16, a + .64, p.low, .16, .0, .5, .01, 't')
    medidor(p, 1.72, 1.25, 0, 1); eletroduto(p, 1.92, 1.8, 3.36); suporte(p, 26.3, 8.9, .34)
    # lados e fundo
    p.dens = .55
    with p.lado('d'):
        parede(p, 0, D, p.low, h, br, [dict(t='j', x=8, y=8.2, w=2.2, h=.7, n=3, cq=pr), dict(t='j', x=16, y=8.2, w=2.2, h=.7, n=3, cq=pr)], tinta=[('desce', x, 1) for x in (12, 24, 36)])
        p.mat('reboco', cz)
        for x in (6, 12, 18, 24, 30, 36, D - .2): p.cx(x - .2, x + .2, p.low, h, 0, .07, .01, 't', 1, [('topo', h - p.low, 1), ('base', -p.low, 1)])
        for y in (3.4, 6.9): p.cx(0, D, y, y + .16, 0, .05, .008, 't')
        [descida(p, x, 0, h - .1, .05) for x in (12.35, 24.35, 36.35)]; split(p, 9.2, 5.2, 0); split(p, 27, 5.2, 0); medidor(p, 2.2, 1.1, 0, 2); eletroduto(p, 2.6, 1.65, 6.9)
        placa(p, D - 15, D - 8, 6.4, 9, .1, 0xf2f2ef, 0xc8cac9, .08)
    p.dens = .3
    with p.lado('e'): parede(p, 0, D, p.low, h, 0xa9a69e, mat='concreto', suj=1.5)
    with p.lado('f'): parede(p, 0, L, p.low, h, 0xd5d8d9, [dict(t='r', x=3, y=.05, w=6, h=3, pc=0xb9bdc0), dict(t='r', x=16, y=.05, w=6, h=3, pc=0xb9bdc0), *(dict(t='j', x=x, y=y, w=2.4, h=1.2, n=4, cq=pr) for y in (4.9, 8) for x in (2, 7, 12, 17, 22))])
    p.dens = .5; platibanda(p, 0, L, -D, 0, h - .5, .5, br, fora=0)
def vermelha(p): # pórtico vermelho de ACM, predinho de três pisos com sacadas curvas de vidro fumê e galpão-loja
    L, D = p.L, p.D; vm, b, mr, pr, lj = 0x9c2a20, 0xf0ece2, 0x35211b, 0x1d1f21, 0xd3cec3; lo = p.low
    # pórtico: testeira e pernas em chapa, rufo, forro branco com luminárias
    acm(p, 1.1, L - 1.2, 3.45, 4.9, .5, vm, 11, 1); 
    for a, c in ((-.4, 1.1), (L - 1.2, L + .4)):
        acm(p, a, c, lo, 4.9, .5, vm, 1, 5)
        with p.em(mv(c, 0, .5, math.pi / 2)): acm(p, 0, 2.1, lo, 4.9, 0, vm, 1, 5)
        with p.em(mv(a, 0, -1.6, -math.pi / 2)): acm(p, 0, 2.1, lo, 4.9, 0, vm, 1, 5)
        with p.em(mv(c, 0, -1.6, math.pi)): acm(p, 0, c - a, lo, 4.9, 0, vm, 1, 5)
        p.mat('granito', 0x6d6f70); p.cx(a - .02, c + .02, lo, .14, -1.62, .52, .01, 'b')
    p.dens = .6; p.mat('reboco', 0x8a251e); p.quad((L - 1.2, 3.45, -.7), (1.1, 3.45, -.7), (1.1, 4.9, -.7), (L - 1.2, 4.9, -.7), lm=1, tinta=[('topo', 1.45, 1)]); p.mat('zinco', 0x9ea2a3); p.quad((-.4, 4.93, .5), (L + .4, 4.93, .5), (L + .4, 4.93, -.7), (-.4, 4.93, -.7), lm=1, tinta=[('chao', .6)]); p.cx(-.44, L + .44, 4.88, 4.95, .47, .545, .006); p.cx(-.44, L + .44, 4.88, 4.95, -.74, -.68, .006); [p.cx(a, c, 4.9, 4.95, -1.64, -.7, .006, 'b') for a, c in ((-.44, 1.14), (L - 1.24, L + .44))]
    p.mat('reboco', 0xf1efe8); p.cx(1.0, L - 1.0, 3.25, 3.45, -4.6, .44, .008, '', 1, [('topo', .2, .3)]); p.dens = 1
    for x in np.arange(2.6, L - 2, 2.4): embutida(p, x, 3.25, -2.2); embutida(p, x, 3.25, -.5)
    # predinho
    with p.em(mv(.4, 0, -4.6)):
        w, d, h = 13., 17.4, 9.9; cr = [(.7, 5.4), (7.6, 12.3)]
        parede(p, 0, w, lo, 3.4, 0xe9e5da, [dict(t='v', x=1.9, y=.1, w=3, h=2.75, cq=mr, n=2), dict(t='v', x=5.4, y=.04, w=3.2, h=2.81, cq=mr, n=4, pf=2), dict(t='v', x=9.1, y=.1, w=3, h=2.75, cq=mr, n=2)], mat='pastilha', topo=0)
        for a, c in ((1.9, 4.9), (9.1, 12.1)): p.mat('granito', 0x6d625a); p.cx(a - .06, c + .06, .02, .1, -.3, .07, .008)
        p.mat('granito', 0x6d625a); p.cx(0, 1.85, lo, .22, 0, .025, .006, 't'); p.cx(12.15, w, lo, .22, 0, .025, .006, 't'); [coluna(p, x, .55, lo, 3.25, .15, mr) for x in (5.15, 8.85)]
        vs = []
        for y in (3.6, 6.8):
            for a, q in cr: vs += [dict(t='j', x=a + .7, y=y + .0, w=2.6, h=2.3, n=3, cq=pr, ps=0, d=.17), dict(t='j', x=q - 1.1, y=y + 1.1, w=.7, h=1, n=1, cq=pr)]
        parede(p, 0, w, 3.4, h, b, vs, base=0)
        # corpo curvo do meio: pastilha, com pano de tijolo de vidro em cada andar
        k = .6; za = lambda y0, y1, c, m, da=0, o=0: (p.mat(m, c), p.corre([(o, y0), (o, y1)], arco(5.45 + da, 7.55 - da, .55, k, 18 if p.q else 8), 0, 0, 1, [('topo', y1 - y0, .8)] if m == 'pastilha' else None, 1))
        for y0, y1 in ((3.4, 4.25), (5.57, 7.45), (8.77, h + .3)): za(y0, y1, 0xcdbfa6, 'pastilha')
        for y in (4.25, 7.45):
            za(y, y + 1.32, 0x9fb9bd, 'tijovidro', 0, -.03); p.mat('concreto', 0xd9d6cc)
            C = arco(5.45, 7.55, .55, k, 12); 
            for i, (x, z) in enumerate(C[1:-1] if p.q else C[3:-1:3]): p.cx(x - .008, x + .008, y, y + 1.32, z - .06, z - .012, 0, 'tcb')
            for j in range(0, 8 if p.q else 0): p.corre([(-.05, y + j * .1886 - .008), (-.018, y + j * .1886 - .008), (-.018, y + j * .1886 + .008), (-.05, y + j * .1886 + .008)], C, 0, 0, 0, None, 1)
        p.mat('zinco', 0xaeb2b3); faixa(p, 5.4, 7.6, .55, [(.0, h + .28), (.03, h + .28), (.03, h + .33), (-.05, h + .34)], 0, k, 18, 0)
        for y in (3.5, 6.7):
            for a, q in cr: sacada(p, a, q, y, .95, .45, laje=lj); split(p, q - .75, y + .12, .0, 0)
        for y in (3.6, 6.8): # forro da sacada de cima com ponto de luz
            for a, q in cr: arandela(p, a + 3.55, y + 1.75)
        for a, q in cr: # coroamento curvo com pingadeira
            p.mat('reboco', lj); faixa(p, a - .1, q + .1, 1.05, [(-.12, h - .55), (-.02, h - .55), (-.02, h - .53), (0, h - .53), (0, h - .12), (.04, h - .1), (.06, h - .04), (.06, h + .1), (.04, h + .13), (-.1, h + .15)], .5, tinta=[('topo', .7, 1.2)])
        p.mat('concreto', 0x9b9890)
        descida(p, .2, .0, h - .1, .06); suporte(p, 12.75, 8.9)
        for q, W in (('d', d), ('e', d), ('f', w)):
            p.dens = dict(d=.6, e=.4, f=.3)[q]
            with p.lado(q, 0, w, -d, 0):
                if q == 'd':
                    parede(p, 0, W, lo, h, b, [v for y in (3.6, 6.8) for v in (dict(t='j', x=1.6, y=y, w=2.4, h=2.2, cq=pr, n=3, ps=0), dict(t='j', x=7.6, y=y, w=2.4, h=2.2, cq=pr, n=3, ps=0), dict(t='j', x=12, y=y + 1, w=1.4, h=1.2, cq=pr))], suj=.6)
                    for y in (3.5, 6.7):
                        for a in (.9, 6.9): sacada(p, a, a + 4, y, 1, .3, laje=lj)
                    descida(p, 11.4, 5.9, h - .1, .06); descida(p, 6.3, 5.9, h - .1, .06); split(p, 14.6, 8.2, 0)
                elif q == 'e': parede(p, 0, W, lo, h, b, [dict(t='j', x=x, y=y + 1, w=1.7, h=1.25, cq=pr) for y in (3.6, 6.8) for x in (2.5, 6.07, 9.63, 13.2)]); descida(p, 5.2, .1, h - .1, .06); descida(p, 12.4, .1, h - .1, .06); split(p, 8.9, 6.2, 0); medidor(p, 15.6, 1.2, 0, 3)
                else: parede(p, 0, W, lo, h, b, [dict(t='j', x=x, y=y + 1, w=1.5, h=1.2, cq=pr, fino=1) for y in (3.6, 6.8) for x in (2.5, 5.75, 9)])
        p.dens = .45; platibanda(p, 0, w, -d, 0, h, .5, b); caixadagua(p, 4, h, -9)
        with p.em(mv(7, 0, -8)):
            for q, W in (('a', 3), ('d', 4), ('e', 4), ('f', 3)):
                with p.lado(q, 0, 3, -4, 0): parede(p, 0, W, h, h + 2.4, b, [dict(t='l', x=.8, y=h + .9, w=1., h=.7)] if q in 'ad' else [], base=0)
            p.mat('concreto', 0xb9b5aa); p.cx(-.12, 3.12, h + 2.4, h + 2.5, -4.12, .12, .01, '', 1, [('topo', .1, 1)])
    # galpão-loja
    p.dens = .8
    with p.em(mv(13.4, 0, -5.4)):
        w, d, g, br = L - 14, 25., 0xcac8c2, 0xe9e7e1
        parede(p, 0, w, lo, 5.3, g, [dict(t='v', x=.6, y=.1, w=4.6, h=2.9, cq=br, n=3, bd=.45), dict(t='v', x=5.9, y=.1, w=4.8, h=2.9, cq=br, n=3, bd=.45), dict(t='v', x=11.3, y=.1, w=w - 12.1, h=2.9, cq=br, n=4, pf=2, bd=.45)])
        for a, c in ((.6, 5.2), (5.9, 10.7)): p.mat('granito', 0x8d8982); p.cx(a - .05, c + .05, .02, .1, -.3, .07, .008)
        p.mat('reboco', 0xe6e3da); p.cx(0, w, 5.0, 5.16, 0, .07, .01, 't'); [p.cx(x - .22, x + .22, lo, 5.0, 0, .06, .01, 't', 1, [('base', -lo, 1)]) for x in (.28, 5.55, 11.0, w - .3)]
        for q, W in (('d', d), ('e', d), ('f', w)):
            p.dens = .5 if q == 'd' else .25
            with p.lado(q, 0, w, -d, 0):
                parede(p, 0, W, lo, 5.3, g if q == 'd' else 0xb3b0a8, [dict(t='b', x=x, y=3.7, w=2, h=.8, n=4) for x in (3.5, 9.5, 15.5, 21)] if q == 'd' else [], mat='reboco' if q == 'd' else 'concreto')
                if q == 'd': [p.cx(x - .2, x + .2, lo, 5.3, 0, .08, .01, 't') for x in (.2, 6.3, 12.5, 18.7, W - .2)]; [descida(p, x, 0, 5.1, .06) for x in (6.65, 18.95)]; split(p, 8, 3.6, 0)
        p.dens = .4; platibanda(p, 0, w, -d, 0, 5.3, .6, g)
def torre(p): # esquina da farmácia: térreo de lojas, três andares de salas com faixas curvas, torre recuada de nove pisos
    L, D, lo = p.L, p.D, p.low; br, ca, pt, tj = 0xf7f3e9, 0xeee7d8, 16.7, 0xe9e2d3; bc = 0xeeeeea; vn = 0x7f211d
    cg, cgm = 0xcdbfa9, 0x5e4334
    def pil(x, e=.5): # pilastra de granito com cantos castanhos, base e capitel
        p.mat('granito', cg); p.cx(x - e / 2 + .05, x + e / 2 - .05, lo, 4.88, 0, .28, .008, 't', 1, [('base', -lo, .8), ('topo', 4.9 - lo, .3)]); p.mat('granito', cgm); [p.q and p.cx(x + s * (e / 2 - .025) - .03, x + s * (e / 2 - .025) + .03, lo, 4.88, 0, .3, .008, 't') for s in (-1, 1)]; p.cx(x - e / 2 - .01, x + e / 2 + .01, lo, .18, 0, .325, .01, 't'); p.q and p.cx(x - e / 2 - .01, x + e / 2 + .01, 4.66, 4.88, 0, .325, .01, 't')
    def frisos(w, y0, y1, vs, z=0): # junta rebaixada do reboco: réguas largas com sulco entre elas, só onde não há vão
        p.mat('reboco', br); y = y0
        n = max(1, round((y1 - y0) / .42)); h = (y1 - y0) / n
        for k in range(n): p.cx(0, w, y0 + k * h + .014, y0 + (k + 1) * h - .014, z, z + .022, .009, 'ted', 1, [('topo', h, .25)])
    # ---- térreo ----
    p.dens = 1.
    parede(p, 0, L, lo, 4.9, tj, [dict(t='v', x=.9, y=.15, w=4.6, h=2.9, cq=vn, n=3), dict(t='v', x=6.1, y=.06, w=7.2, h=3.05, cq=vn, n=6, pf=3), dict(t='v', x=13.9, y=.06, w=5.2, h=3.04, n=4, pf=2, cq=0x1d1e20), dict(t='v', x=19.85, y=.06, w=1.35, h=3.04, n=1, cq=0xe9e7e2), dict(t='v', x=21.6, y=.06, w=2.2, h=2.7, n=2, pf=1, cq=0xb23a6c), dict(t='v', x=24.1, y=.06, w=1.15, h=2.9, n=1, cq=0x234a94), dict(t='v', x=26.45, y=.06, w=4.7, h=2.85, n=4, pf=2, cq=0x26221f)], topo=0)
    p.mat('liso', 0x86231f); p.quad((6.12, .08, -.325), (13.28, .08, -.325), (13.28, 3.1, -.325), (6.12, 3.1, -.325))
    for x in (.42, 5.82, 13.62, 19.42, 25.72, L - .42): pil(x)
    for a, c in ((.9, 5.5), (13.9, 19.1), (26.45, 31.15)): p.mat('granito', 0x6d625a); p.cx(a - .1, c + .1, -.06, .06, -.3, .1, .01)
    medidor(p, 19.18, 1.2, .0, 1) if 0 else None
    with p.lado('e'):
        parede(p, 0, D, lo, 4.9, tj, [dict(t='r', x=1.2, y=0, w=5, h=2.9, pc=0xe9e9e6, deitado=1, passo=.24), dict(t='o', x=7, y=.06, w=2.45, h=3.1, d=1.1, fc=0xd9d0c0, piso=0xb7aa96, vs=[dict(t='p', x=8.2, y=.07, w=.95, h=2.15, pc=0xe6e2d8)]), dict(t='v', x=10.15, y=.06, w=4.5, h=3.05, n=4, pf=2, cq=0x9fa5a6), dict(t='v', x=15.5, y=.15, w=5, h=2.9, cq=vn, n=3)], topo=0)
        [pil(x) for x in (.42, 6.6, 9.8, 15.07, D - .42)]; p.mat('granito', 0x6d625a); p.cx(15.4, 20.6, -.06, .06, -.3, .1, .01); medidor(p, .72, 1.1, 0, 1)
    # ---- cornija do térreo, com canto arredondado ----
    R = .9; c0 = [(R - R * math.cos(a), -R + R * math.sin(a)) for a in np.linspace(0, math.pi / 2, 9 if p.q else 4)]; cam = [(0, -D)] + c0 + [(L, 0)]
    p.mat('reboco', ca); p.dens = .8
    p.corre([(-.95, 4.86), (.42, 4.86), (.44, 4.90), (.50, 4.90), (.56, 4.96), (.70, 5.04), (.74, 5.06), (.76, 5.12), (.76, 5.34), (.73, 5.40), (.52, 5.44), (.50, 5.50), (.50, 6.06), (.53, 6.10), (.66, 6.14), (.72, 6.20), (.72, 6.34), (.69, 6.38), (-.95, 6.44)] if p.q else [(-.95, 4.86), (.50, 4.90), (.76, 5.10), (.76, 5.38), (.50, 5.45), (.50, 6.08), (.72, 6.18), (.72, 6.37), (-.95, 6.44)], cam, 1, 0, 1, [('topo', 3.9, .2), ('peitoril', 0, L + D, 2.35, .3)])
    # ---- salas: fita de janelas brancas, venezianas técnicas, réguas e faixas curvas ----
    def salas(w, m0, m1, corrida):
        vs = []; seq = [3, 1.7, 3.6, 1.7, 2.7, 1.8, 2.6, 1.8, 2.6]
        for k in range(3):
            y = 7.2 + k * 3.1; x = .9
            if corrida: vs.append(dict(t='j', x=1, y=y, w=14.5 if k else 19.4, h=1.35, n=14 if k else 19, cq=bc, d=.16, fino=2)); continue
            i = 0
            while x + seq[i % 9] < w - .7:
                a = seq[i % 9]; vs.append(dict(t='l', x=x, y=y - .05, w=a, h=1.45, cq=0xb4b7b6) if i % 2 else dict(t='j', x=x, y=y, w=a, h=1.35, n=round(a / .75), cq=bc, d=.16, fino=2)); x += a + .18; i += 1
        parede(p, 0, w, 6.3, pt, br, vs, base=0)
        for a, c in ((6.42, 7.08), (8.68, 9.38), (11.78, 12.48), (14.88, pt - .32)): frisos(w, a, c, vs)
        for y in (9.55, 12.65):
            p.mat('reboco', br); faixa(p, m0, m1, 1.05, [(-.16, y - .16), (-.10, y - .16), (-.10, y - .02), (-.02, y), (0, y + .03), (0, y + .40), (.10, y + .44), (.13, y + .48), (.13, y + .60), (.10, y + .63), (-.05, y + .64)], tinta=[('topo', .9, 1.1)], n=26)
    p.dens = .9; salas(L, 5.6, 22.6, 0)
    p.dens = .8
    with p.lado('e'): salas(D, 3.6, 16.6, 1)
    p.dens = .35
    with p.lado('d'): parede(p, 0, D, lo, pt, br, [dict(t='j', x=D - 3, y=6.8 + 3.1 * k, w=1.4, h=1.2, cq=bc) for k in range(3)]); descida(p, D - .5, .2, pt - .3, .06); descida(p, 8, .2, pt - .3, .06)
    with p.lado('f'): parede(p, 0, L, lo, pt, br, [dict(t='j', x=3 + i * (L - 7.6) / 5, y=6.9 + k * 3.1, w=1.6, h=1.2, cq=bc, fino=1) for k in range(3) for i in range(6)])
    # cimalha e platibanda do embasamento
    p.mat('reboco', ca); p.dens = .6; p.corre([(0, pt - .34), (.06, pt - .34), (.08, pt - .28), (.18, pt - .22), (.27, pt - .12), (.28, pt - .04), (.40, pt), (.45, pt + .04), (.45, pt + .24), (.41, pt + .29), (-.05, pt + .32)] if p.q else [(0, pt - .34), (.28, pt - .06), (.45, pt + .03), (.45, pt + .26), (-.05, pt + .32)], [(0, 0), (L, 0), (L, -D), (0, -D)], 0, 0, 1, [('cima', .7)], fecha=1)
    platibanda(p, 0, L, -D, 0, pt + .3, .75, br)
    # ---- torre ----
    x0, x1, z0, z1, tb, n, fh = 5.4, 25.2, -18.6, -4, 17., 9, 3.1; tt = tb + n * fh + .4; w, d = x1 - x0, z1 - z0; an = [tb + k * fh for k in range(n)]
    def fx(b, mn, a, q, y0, y1, k0): # faixa curva de um piso
        def f(): p.mat('reboco', br); faixa(p, a, q, b, [(-.06, y0 - .02), (0, y0), (0, y1), (.10, y1 + .03), (.13, y1 + .06), (.13, y1 + .13), (.10, y1 + .16), (-.05, y1 + .17)], mn, lm=0, n=20)
        return f
    p.dens = .42
    with p.em(mv(x0, 0, z1)):
        parede(p, 0, w, tb, tt, br, [v for y in an for v in (dict(t='j', x=3.2, y=y + 1.05, w=11.6, h=1.35, n=10, cq=bc, d=.16, fino=1), dict(t='j', x=16.4, y=y + 1.5, w=1.6, h=.55, n=2, cq=bc, fino=1))], base=0)
        for y in an: p.peca(('fxf',), 0, y, 0, fx(1.15, 0, 2.5, 15.4, -.1, .92, 0)); y > tb and split(p, 17.2, y + .3, 0, 1, 1)
        p.mat('reboco', br); p.cx(-.25, 2.5, tb, tt + 1.6, -1, .5, .02, 't', 1, [('topo', tt + 1.6 - tb, 1)]); faixa(p, 2.5, 15.4, 1.15, [(-.05, tt - .55), (0, tt - .53), (0, tt + .76), (.10, tt + .8), (.2, tt + .84), (.2, tt + 1.0), (.16, tt + 1.03), (-.1, tt + 1.05)], tinta=[('topo', 1.6, 1.2)])
        for y in an[1:]: p.mat('reboco', ca); p.cx(15.4, w, y - .08, y + .04, 0, .05, .01, 't'); p.cx(-.27, 2.52, y - .03, y + .01, .48, .515, .004, 't')
        with p.lado('e', 0, w, -d, 0):
            parede(p, 0, d, tb, tt, br, [dict(t='o', x=3, y=y, w=8.6, h=fh - .35, d=1.7, fc=0xe0dacb, pm='ladrilho', piso=0xc9c1b1, vs=[dict(t='j', x=4, y=y + .05, w=3, h=2.2, n=3, cq=bc, ps=0, fino=1), dict(t='j', x=8.2, y=y + .05, w=2.6, h=2.2, n=2, cq=bc, ps=0, fino=1)]) for y in an], base=0)
            p.mat('reboco', br)
            for a, c in ((-.25, 2.6), (d - 2.6, d + .25)): p.cx(a, c, tb, tt + 1.6, -.6, .55, .02, 't', 1, [('topo', tt + 1.6 - tb, 1)])
            for y in an: p.peca(('fxe',), 0, y, 0, fx(1.5, .25, 3, 11.6, -.16, .86, 0))
            p.mat('reboco', br); faixa(p, 2.6, 12, 1.5, [(-.05, tt - .3), (0, tt - .28), (0, tt + .9), (.1, tt + .94), (.1, tt + 1.05), (-.1, tt + 1.08)], .25, tinta=[('topo', 1.4, 1.2)])
        p.dens = .3
        with p.lado('d', 0, w, -d, 0): parede(p, 0, d, tb, tt, br, [v for y in an for v in (dict(t='j', x=2.5, y=y + 1, w=1.8, h=1.3, cq=bc, fino=1), dict(t='j', x=6.4, y=y + 1.5, w=.8, h=.6, n=1, cq=bc, fino=1), dict(t='j', x=9.6, y=y + 1, w=1.8, h=1.3, cq=bc, fino=1))], base=0)
        with p.lado('f', 0, w, -d, 0): parede(p, 0, w, tb, tt, br, [dict(t='j', x=2.6 + i * (w - 6.9) / 4, y=y + 1, w=1.7, h=1.3, cq=bc, fino=1) for y in an for i in range(5)], base=0)
        platibanda(p, 0, w, -d, 0, tt, 1, br, rufo=0xaeb2b3)
        with p.em(mv(6, 0, -5)):
            for q, W in (('a', 7), ('d', 6), ('e', 6), ('f', 7)):
                with p.lado(q, 0, 7, -6, 0): parede(p, 0, W, tt, tt + 4.2, br, [dict(t='l', x=1.2, y=tt + 1.4, w=1.4, h=1)] if q in 'ae' else [], base=0)
            p.mat('reboco', ca); p.cx(-.2, 7.2, tt + 4.2, tt + 4.4, -6.2, .2, .02, '', 1, [('topo', .2, 1)]); p.mat('zinco', 0x9a9a9a); p.tubo([(3, tt + 4.4, -3), (3, tt + 8.5, -3)], .04, 6)
    suporte(p, 32.4, 8.9)
def seminario(p): # sobrado comprido: caixilhos azul-acinzentados, beiral de tábuas, calha escura, telha de barro
    L, D, lo, h = p.L, p.D, p.low, 7.; b, aj, sl, ps = 0xf7f6f2, 0x9fb3c1, 0xc2b4a2, 0xd9cbbf
    jan = lambda x, y, w=1.05, g=1.65, n=2: dict(t='i', x=x - w / 2, y=y, w=w, h=g, n=n, mh=2, mv=1 if w / n > .6 else 0, cq=aj, psc=sl)
    vs = [jan(x, 4.55, .8 if x > 41 else 1.05) for x in (1.6, 4.2, 7, 9.4, 11.4, 12.7, 14, 16.4, 19, 21.6, 24.2, 28.4, 31.2, 34.2, 36.6, 39, 41.4, 43.6, 45.8)] + [jan(x, 1.15, 1.7 if x in (27.4, 1.6) else 1.05, 1.65, 4 if x in (27.4, 1.6) else 2) for x in (1.6, 7, 9.4, 11.4, 12.7, 14, 16.4, 21.6, 24.2, 27.4, 34.6, 37, 39.6)]
    vs += [dict(t='p', x=x - w / 2, y=.05, w=w, h=2.35, pc=aj, al=(2, 5)) for x, w in ((4.2, 1), (19, 1), (43.6, .95))] + [dict(t='p', x=30.1, y=.05, w=1.9, h=2.4, pc=aj, al=(2, 5))]
    parede(p, 0, L, lo, h, b, vs, suj=1.25, topo=0, mat='caiado', tinta=[('topo', h - lo, .35), *(('desce', x, .55) for x in (3, 15.2, 26.6, 40.2))])
    pil = [.2, 5.5, 8.15, 17.9, 22.9, 25.72, 32.6, 41.75, L - .2]; p.mat('reboco', ps)
    for x in pil: p.cx(x - .2, x + .2, lo, h - .12, 0, .06, .012, 't', 1, [('base', -lo, 1.2), ('topo', h - lo, .4)]); p.cx(x - .24, x + .24, h - .34, h - .12, 0, .1, .012, 't')
    p.corre([(0, 3.58), (.05, 3.58), (.06, 3.61), (.09, 3.64), (.09, 3.73), (.06, 3.76), (0, 3.78)], [(5.5, 0), (L, 0)], 1); p.corre([(0, 6.62), (.05, 6.62), (.07, 6.68), (.12, 6.74), (.12, 6.9), (0, 6.93)], [(0, 0), (L, 0)], 1)
    p.mat('concreto', 0xb4aea2); k = [(0, 3.68), (4.72, 18.48), (19.52, 30.08), (32.02, 43.1), (44.1, L)]; [p.cx(a, c, lo, .16, 0, .045, .012, 't', 1, [('base', -lo, .8)]) for a, c in k]
    p.mat('concreto', 0xcfc6ba); p.perfil([(0, 2.92), (.74, 2.92), (.74, 2.94), (.78, 2.94), (.78, 3.08), (.75, 3.11), (0, 3.18)], 28.9, 33.2, 1, 0, 1, [('marquise', .5)]); [p.perfil([(0, 2.45), (.1, 2.5), (.55, 2.92), (0, 2.92)], x - .06, x + .06) for x in (29.2, 32.9)]
    split(p, 35.8, 3.0, 0); medidor(p, 26.05, 1.2, 0, 1); eletroduto(p, 26.25, 1.75, 3.58); suporte(p, 46.2, 6.2); [arandela(p, x, 2.65) for x in (4.2, 19)]
    for x in (8.4, 17.6, 32.35, 41.45): descida(p, x, .1, h - .16, 1.0, .06, 0x6b7174)
    p.dens = .7
    with p.lado('e'): parede(p, 0, D, lo, h, b, [jan(2.55 + i * 2.27, 4.7, 1.1, 1.5) for i in range(4)] + [jan(2.8 + i * 2.1, 1.4, 1.7, 1.5, 4) for i in range(4)], suj=1.2, topo=0, mat='caiado'); p.mat('reboco', ps); [p.cx(x - .2, x + .2, lo, h - .12, 0, .06, .012, 't') for x in (.2, D - .2)]; descida(p, .55, .1, h - .16, 1.0, .06, 0x6b7174)
    with p.lado('d'): parede(p, 0, D, lo, h, b, [jan(2.55 + i * 3.4, 4.6) for i in range(3)], suj=1.2, topo=0, mat='caiado'); p.mat('reboco', ps); [p.cx(x - .2, x + .2, lo, h - .12, 0, .06, .012, 't') for x in (.2, D - .2)]
    p.dens = .3
    with p.lado('f'): parede(p, 0, L, lo, h, b, [dict(t='j', x=2 + i * 3.253, y=4.6, w=1.1, h=1.65, n=2, cq=aj, fino=1) for i in range(14)] + [dict(t='j', x=3 + i * 3.66, y=1.2, w=1.1, h=1.65, n=2, cq=aj, fino=1) for i in range(12)], topo=0)
    p.dens = .45; quatro(p, 0, L, -D, 0, h + .05, 2.3, 1, 6.811, 0xf2e6da, calhas='fd', kf=3)
def capela(p): # casa da capela mortuária: base de pedra, janelas estreitas de lâminas, entrada de vidro entre muretas de pedra
    L, D, lo, h = p.L, p.D, p.low, 6.05; b, pe, al = 0xf4f1ea, 0xb9b8b3, 0xd4d7d7; xs = [1.5, 2.25, 4.75, 5.5, 13.55, 14.3, 16.8, 17.55]
    bas = lambda x, y, g=1.5: dict(t='b', x=x, y=y, w=.55, h=g, n=8, cq=al)
    parede(p, 0, L, lo, h, b, [bas(x, 1.42) for x in xs] + [bas(x, 4.0) for x in xs] + [dict(t='j', x=8.4, y=4.0, w=2.8, h=1.5, n=4, cq=al), dict(t='v', x=8, y=.05, w=3.6, h=2.6, n=4, pf=2, cq=0x9ea3a5, bd=.4)], topo=0, tinta=[('topo', h - lo, .4)])
    def base(p, a, c): p.mat('pedra', pe); p.cx(a, c, lo, 1.3, 0, .07, .012, 't', 1, [('base', -lo, .8)]); p.mat('granito', 0xa7a59f); p.perfil([(0, 1.3), (.1, 1.3), (.1, 1.345), (0, 1.37)], a, c)
    base(p, 0, 7.35); base(p, 12.25, L); p.mat('pedra', pe)
    for x in (7.35, 11.9): p.mat('pedra', pe); p.perfil([(0, lo), (1.75, lo), (1.62, 1.0), (0, 2.96)], x, x + .35, 1, 0, 1, [('base', -lo, .7)]); p.mat('granito', 0xa7a59f); p.perfil([(-.0, 2.95), (1.62, .99), (1.70, 1.02), (1.68, 1.06), (.0, 3.06)], x - .03, x + .38)
    p.mat('concreto', 0xd6d4cd); p.perfil([(0, 3.02), (1.46, 3.02), (1.46, 3.04), (1.5, 3.04), (1.5, 3.2), (1.47, 3.23), (0, 3.3)], 7.1, 12.5, 1, 0, 1, [('marquise', .5)]); embutida(p, 9.8, 3.02, .8)
    p.mat('reboco', 0xe3ded2); p.corre([(0, 3.42), (.04, 3.42), (.06, 3.46), (.06, 3.56), (0, 3.6)], [(0, 0), (L, 0)], 1); [p.cx(x - .2, x + .2, 1.37, h - .35, 0, .05, .012, 't', 1, [('topo', 4.4, .4)]) for x in (.2, 7.2, 12.4, L - .2)]
    medidor(p, 6.45, 1.55, 0, 1); eletroduto(p, 6.65, 2.1, 3.42); suporte(p, L - .5, 5.3, .05); [descida(p, x, .1, 5.5, .55, .06) for x in (.55, L - .55)]; [arandela(p, x, 2.3) for x in (7.1, 12.5)]
    p.dens = .65
    for q in 'ed':
        with p.lado(q):
            X = [1.6, 2.35, 5.2, 5.95, 8.8, 9.55, 12.2, 12.95]; parede(p, 0, D, lo, h, b, [bas(x, y) for y in (1.42, 4.0) for x in X], topo=0, tinta=[('topo', h - lo, .4)]); base(p, 0, D); p.mat('reboco', 0xe3ded2); p.corre([(0, 3.42), (.04, 3.42), (.06, 3.46), (.06, 3.56), (0, 3.6)], [(0, 0), (D, 0)], 1)
            split(p, 7.5, 4.0, .0) if q == 'e' else split(p, 11.0, 3.9, 0)
    p.dens = .35
    with p.lado('f'): parede(p, 0, L, lo, h, b, [dict(t='j', x=1.8 + i * 3.6, y=y, w=1.7, h=1.2, n=2, cq=al, fino=1) for y in (1.3, 4.1) for i in range(5)], topo=0)
    p.dens = .5; quatro(p, 0, L, -D, 0, 5.735, 4.495, .55, 7.27, 0xffe2cc, calhas='fde')
def coberta(p): # Rua Coberta: pórticos treliçados de aço, terças, telha trapezoidal de chapa, calhas com descida nos pilares, luminárias e o brasão da cidade nas duas empenas (treliça preta e brasão: foto de 06/2026 no Google Maps). x = 0 no meio.
    hx, hz = 48.8, 4.7; e, w, y0, y1 = hx + .8, hz + .9, 4.35, 6.45; br, zn = 0xe6e8e7, 0xaeb3b5; alt = lambda z: y1 - (y1 - y0) * abs(z) / w; X = np.linspace(-hx, hx, 12); zs = hz - .3
    def portico():
        for s in (-1, 1):
            p.mat('alu', br); p.tubo([(0, .02, s * zs), (0, alt(zs) - .2, s * zs)], .11, 14); p.mat('zinco', 0x8d9294); p.cx(-.2, .2, 0, .02, s * zs - .2, s * zs + .2, 0, 'b')
            if p.q:
                for a in (-.15, .15): [p.tubo([(a, .02, s * zs + b), (a, .055, s * zs + b)], .016, 6, 0, 1) for b in (-.15, .15)]
                for a in (0, 1): q = [(-.008, 0), (.008, 0)]; p.mat('alu', br); p.cx(-.17, .17, .02, .16, s * zs - .006, s * zs + .006, 0, 'b')
            p.mat('concreto', 0xa9a79f); p.cx(-.28, .28, -.6, 0, s * zs - .28, s * zs + .28, .015, 'b')
        p.mat('alu', 0x2a2c2e); f = lambda z: alt(z) - .22; n = 5; Z = np.linspace(-hz, hz, 2 * n + 1)
        p.tubo([(0, 4.36, -hz), (0, 4.36, hz)], .045, 8); [p.tubo([(0, f(hz), s * hz), (0, f(0), 0)], .05, 8) for s in (-1, 1)]; p.tubo([(0, 4.36, -hz), (0, f(hz), -hz)], .04, 6); p.tubo([(0, 4.36, hz), (0, f(hz), hz)], .04, 6)
        if p.q:
            for k, z in enumerate(Z[1:-1]): p.tubo([(0, 4.36, z), (0, f(z), z)], .024, 6)
            for a, c in zip(Z, Z[1:]): m, o = (a, c) if a >= 0 else (c, a); p.tubo([(0, 4.36, o), (0, f(m), m)], .022, 6)
            for z in (0, -zs, zs): p.cx(-.007, .007, f(z) - .16, f(z) + .05, z - .13, z + .13, 0)
        else: [p.tubo([(0, 4.36, a), (0, f(c), c)], .024, 6) for a, c in ((-3.8, -2.8), (-2.8, -1.9), (-1.9, 0), (0, 0), (1.9, 0), (2.8, 1.9), (3.8, 2.8), (-1.9, -1.9), (1.9, 1.9), (-2.8, -2.8), (2.8, 2.8))]
    for x in X: p.peca(('port',), x, 0, 0, portico)
    p.mat('zinco', zn)
    for s in (-1, 1): # terças em perfil enrijecido
        for t in (.08, 1.35, 2.65, 3.95, 5.2): y = alt(t) - .045; p.cx(-e, e, y - .12, y, s * t - .025, s * t + .025, 0) if not p.q else p.corre([(-.025, y - .1), (-.025, y - .12), (.025, y - .12), (.025, y - .113), (-.018, y - .113), (-.018, y - .007), (.025, y - .007), (.025, y), (-.025, y)], [(-e, s * t), (e, s * t)])
    if p.q: # contraventamento em xis
        p.mat('alu', 0xcfd2d1)
        for i in (0, 5, 10):
            for s in (-1, 1):
                for a, c in ((X[i], X[i + 1]), (X[i + 1], X[i])): p.tubo([(a, alt(zs) - .26, s * zs), (c, alt(.1) - .26, s * .1)], .009, 5)
    p.dens = .22; g = .25; n = round(2 * e / g); u = np.array([(k + a) * g for k in range(n) for a in (0, .15, .28, .72, .85)] + [n * g]) if p.q else np.linspace(0, 2 * e, 9); v = np.array([.03 if 1 <= k % 5 <= 1 or k % 5 == 0 else 0 for k in range(len(u))]) if p.q else np.zeros(len(u)); u = u * 2 * e / u[-1]
    if p.q: v = np.array([[.0, .035, .035, 0, 0][k % 5] for k in range(len(u))]); u = np.array([(k + a) * g for k in range(n) for a in (.0, .1, .3, .4, .7)] + [n * g]) * 2 * e / (n * g)
    for s in (0, 1):
        with p.em(mv(0, 0, 0, s * math.pi)):
            no = nz([0, w, y1 - y0]); up = np.array([[0, y0, w], [0, y1, .0]]); A = np.array([[(-e + a, q[1] + no[1] * b, q[2] + no[2] * b) for q in up] for a, b in zip(u, v)]); l = math.hypot(w, y1 - y0)
            p.mat('zinco', 0x74797c); p.fita(A, u, [0, l], lisoi=0 if p.q else 1, lm=1, tinta=[('topo', l, .7), ('base', 0, .5)]); p.mat('alu', 0xe3e4e1); p.fita(A - [0, .008, 0], u, [0, l], lisoi=0 if p.q else 1, inv=1)
            p.mat('alu', br); p.cx(-e, e, y0 - .2, y0 + .005, w - .03, w - .002, 0, 't'); calha(p, -e, e, y0 - .015, w, 0x9ba0a2, .075)
            for x in X[1::3]: p.mat('liso', 0xdadcda); p.tubo([(x + .2, y0 - .08, w + .07), (x + .2, y0 - .25, w + .06), (x + .2, y0 - .52, zs), (x + .2, .3, zs), (x + .2, .18, zs + .12)], .045, 9, .12); p.mat('zinco', 0x9a9da0); [p.cx(x + .08, x + .26, y, y + .03, zs - .055, zs + .055) for y in (.9, 2.4)]
    p.mat('zinco', 0x74797c); p.corre([(-.32, y1 - .085), (0, y1 + .045), (.32, y1 - .085)][::-1], [(-e, 0), (e, 0)], 0, 0)
    for s in (-1, 1): # tímpano de chapa com friso
        with p.em(mv(s * e, 0, 0, s * math.pi / 2)): p.mat('alu', br); [p.fita([[(c, alt(c) - .22, 0), (c, alt(c) + .03, 0)], [(d, alt(d) - .22, 0), (d, alt(d) + .03, 0)]], [0, w], [0, .25]) for c, d in ((-w, 0), (0, w))]; brasao(p, 0, y1 - .75, .03)
    def lum(): p.mat('alu', 0xd5d7d6); p.cx(-.6, .6, .03, .08, -.07, .07, .008); [p.tubo([(a, .08, 0), (a, .5, 0)], .006, 4) for a in (-.5, .5)]; p.mat('luz', 0xfff0d8); p.quad((-.57, .029, -.055), (.57, .029, -.055), (.57, .029, .055), (-.57, .029, .055))
    for a, c in zip(X, X[1:]): [p.peca(('lum',), (a + c) / 2, alt(z) - .62, z, lum) for z in (-2.2, 2.2)]
from marcos import portico, santacruz, brasao
PREDIOS = dict(moveis=(moveis, 26.83, 41.8, -1.6), vermelha=(vermelha, 30.555, 22, -1.6), torre=(torre, 32.893, 21.4, -2), seminario=(seminario, 47.38, 11.9, -2), coberta=(coberta, 48.8, 4.7, -.6), capela=(capela, 19.6, 14.6, -1.7), portico=(portico, 11, 3, -.6), santacruz=(santacruz, 12, 10, -.6))
