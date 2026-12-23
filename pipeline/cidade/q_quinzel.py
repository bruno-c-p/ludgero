# Rua XV de Novembro entre a Nicolau Gesing e a Germano Niehues, pela ficha quinze_leste.json e pelo Street View de junho de 2025.
# s em metros a partir da Nicolau; lado 'e' = nordeste (casas e prédio AMH), lado 'd' = sudoeste (prédio de reboco, pátio de máquinas, obra, casa moderna).
# No lado 'd' o x de cada obra corre ao contrário do s. A torre da esquina, as lojas e o quintal são de q_nicolau.py; o esqueleto da obra é de q_junhosul.py.
from leve import *
A, B = (184, -161), (313, -50); R = Rua(A, B); P = R.poe
TIRA = [[237.0, -133.1], [228.9, -142.9], [253.4, -119.3], [265.9, -110.5], [275.0, -99.9], [289.7, -97.0], [301.3, -74.3], [208.9, -112.4], [215.2, -87.9], [277.6, -53.2], [289.8, -47.4]]
BG, AL, VM = 0xd2c8b6, 0xdfe1df, 0x9a4a3c; Y = .15 # Y = altura do piso dos lotes, rente à calçada
# ---------- peças desta quadra ----------
def L_(x, y, w, h, c=0xe2e3e0, **k): return dict(t='r', x=x, y=y, w=w, h=h, pc=c, d=.09, **k) # veneziana fechada, régua na superfície
def E_(x, y, w, h, n=1, c=PR, d=.14, pf=0): return dict(t='h', x=x, y=y, w=w, h=h, d=d, esc=(n, c, pf)) # vão de vidro escuro, sem cortina nem prateleira
def escuros(p, vs, z=0): # caixilho e vidro dos vãos E_
    for v in vs:
        if v['t'] == 'o': escuros(p, v.get('vs', ()), z - v['d'])
        if 'esc' in v:
            n, c, pf = v['esc']; x, y, w, h = (v[k] for k in 'xywh'); Z = z - v['d']; vidro(p, x, x + w, y, y + h, Z + .01, 99, 99, 41.5, 49.5 - w / 2, 49)
            def f(): p.mat('alu', c); [p.cx(*q, 0, .07, 0, 't') for q in ((0, .05, 0, h), (w - .05, w, 0, h), (.05, w - .05, h - .05, h), (.05, w - .05, 0, .05))]; [p.cx(w * i / n - .025, w * i / n + .025, .05, h - .05, 0, .06, 0, 'tcb') for i in range(1, n)]
            p.peca(('esc', round(w, 2), round(h, 2), n, c), x, y, Z, f)
corpo_l, parede_l = corpo, parede
def parede(p, x0, x1, y0, y1, c, vs=(), z=0, **k): parede_l(p, x0, x1, y0, y1, c, vs, z, **k); escuros(p, vs, z)
def corpo(p, x0, x1, z0, z1, y1, c, f=(), *a, **k): # aqui os vãos da frente contam do x da obra, não do canto do corpo
    k.setdefault('suj', .5); g = lambda l: [v | dict(x=v['x'] - x0) | (dict(vs=g(v['vs'])) if v.get('vs') else {}) for v in l]; corpo_l(p, x0, x1, z0, z1, y1, c, g(f), *a, **k)
    with p.em(mv(0, 0, z1)): escuros(p, f)
def O_(x, w, h, d, fc, vs=(), piso=0xa9a298): return dict(t='o', x=x, y=.02, w=w, h=h, d=d, fc=fc, vs=vs, piso=piso)
def pil(p, x, z, h, c=BR, r=.1, y=-.7): p.mat('reboco', c); p.cx(x - r, x + r, y, h, z - r, z + r, 0, 'bc')
def viga(p, x0, x1, y0, y1, z0, z1, c=BR): p.mat('reboco', c); p.cx(x0, x1, y0, y1, z0, z1)
def divisa(p, x, z0, z1, h, c, mt='reboco', capa=None, e=.15): # da frente (z0) para o fundo (z1 < z0), visto dos dois lados
    with p.em(mv(x, 0, z0, math.pi / 2)): mureta(p, 0, z0 - z1, h, c, mt, e, capa=capa); solido(p, 0, z0 - z1, -e, 0, -1, h)
def grad(p, x0, x1, y0, y1, c, z=-.07, **k): grade_(p, x0, x1, y0, y1, c, z, **k); solido(p, x0, x1, z - .08, z + .08, -1, y1)
def folhagem(p, x0, x1, z0, z1, n, sem=1, tipos=('azaleia', 'buxinho', 'touceira'), k=(.7, 1.1)):
    r = np.random.default_rng(sem)
    for i in range(n): planta(p, tipos[int(r.integers(0, len(tipos)))], x0 + (x1 - x0) * (i + float(r.uniform(.2, .8))) / n, float(r.uniform(z0, z1)), round(float(r.uniform(*k)), 2))
def capim(p, x0, x1, z0, z1, sem=1, k=.7, y=.17): # mancha de capim com a beira torta (de q_nicolau)
    g = np.random.default_rng(sem); deit = x1 - x0 > z1 - z0; a0, a1, b0, b1 = (x0, x1, z0, z1) if deit else (z0, z1, x0, x1); n = max(4, round((a1 - a0) / 2)); V = []
    for i in range(n + 1):
        t = i / n; m = (b0 + b1) / 2; q = (b1 - b0) / 2 * (1 if .01 < t < .99 else .3); a = a0 + (a1 - a0) * t
        for b in (m - q + float(g.uniform(0, k)), m, m + q - float(g.uniform(0, k))): V.append((a, y, b) if deit else (b, y, a))
    V = np.array(V); F = [f for i in range(n) for j in (0, 1) for f in ((i * 3 + j, i * 3 + j + 1, i * 3 + j + 4), (i * 3 + j, i * 3 + j + 4, i * 3 + j + 3))]; F = [f if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])[1] > 0 else (f[0], f[2], f[1]) for f in F]; p.mat('grama', 0xffffff); p._p(V, [(0, 1, 0)] * len(V), [(x, -z) for x, _, z in V], F)
def roda(p, x, z, r, w=.3, c=0xc9b23a): p.mat('borracha', 0x1b1c1c); p.tubo([(x, r, z - w), (x, r, z)], r, 14, 0, 1); p.mat('liso', c); p.disco(x, r, z + .006, r * .52, 10); 
def trator(p, x, z, c, ry=0, pa=0): # trator de lavoura; pa = braço de escavar e concha na frente
    def f():
        for q in (.75, -.5): roda(p, 0, q, .72, .34)
        for q in (.6, -.38): roda(p, 1.95, q, .42, .24)
        p.mat('liso', c); p.cx(.55, 2.35, .85, 1.42, -.3, .32); p.cx(-.55, .5, .95, 1.15, -.75, .77); p.mat('borracha', 0x2a2c2d); p.cx(-.2, 2.2, .5, .85, -.2, .22); p.cx(1.6, 1.68, 1.42, 2.0, .1, .18, 0, 'b')
        p.mat('tijovidro', 0x2b3538); p.cx(-.5, .5, 1.15, 2.15, -.6, .62, 0, 'cb'); p.mat('liso', c); p.cx(-.62, .62, 2.15, 2.28, -.7, .72)
        if pa: p.cx(2.4, 3.1, .3, .95, -.9, .92); p.tubo([(1.9, 1.0, -.55), (2.6, .7, -.55)], .06, 5); p.tubo([(1.9, 1.0, .57), (2.6, .7, .57)], .06, 5); p.tubo([(-.7, 1.0, 0), (-1.5, 2.9, 0), (-2.4, 1.6, 0), (-2.3, .7, 0)], .1, 6); p.cx(-2.6, -2.1, .3, .8, -.3, .3)
    p.peca(('trator', c, pa), x, .12, z, f, mv(0, 0, 0, ry)[:4, :4]); r = 1.5; solido(p, x - r, x + r, z - 1.2, z + 1.2, -1, 2.2)
def grade_disco(p, x, z, c): # implemento vermelho largado na brita
    def f(): p.mat('liso', c); p.cx(-1.6, 1.6, .75, .95, -.5, -.3); p.cx(-1.6, 1.6, .75, .95, .3, .5); [p.cx(k - .07, k + .07, .7, 1.0, -.9, 1.0) for k in (-1.4, 0, 1.4)]; p.mat('zinco', 0x77706a); [p.tubo([(k, .4, z_ - .03), (k, .4, z_ + .03)], .38, 8, 0, 1) for k in (-1.2, -.6, 0, .6, 1.2) for z_ in (-.4, .45)]
    p.peca(('disco', c), x, .1, z, f); solido(p, x - 1.6, x + 1.6, z - .9, z + 1, -1, 1)
def calcada(larg, mt, cor, faixas=(), verm=1.35, dy=0): # do meio-fio ao muro, com a tira vermelha no meio
    def f(p):
        tapete(p, 0, p.L, -larg, 0, mt, cor, .192 + dy, 2)
        if verm: tapete(p, 0, p.L, -verm - .42, -verm, 'ladrilho', 0x96493e, .204 + dy, 2)
        for a, b, z0, z1, m, c in faixas: tapete(p, a, b, z0, z1, m, c, .199 + dy, 2)
    return f
# ---------- lado nordeste ----------
def garagem(p): # anexo de parede cega com duas portas de veneziana e a garagem de portão branco; x = s - 40
    L, D = p.L, p.D; c = 0xcbbd9f; H = 3.45; corpo(p, 0, 3.6, -D, 0, 4.1, c, [L_(.3, .04, .85, 2.1), L_(2.45, .04, .85, 2.1)], [], [], suj=.5)
    for i in range(7): p.mat('borracha', 0x3a3630); a = .5 + i * .38; p.cx(a, a + .26, 3.2, 3.5, 0, .012, 0, 't')
    p.mat('zinco', 0xb7ad9b); p.cx(-.1, 3.65, 4.05, 4.4, -D, .22); telha(p, (0, 4.41, .1), (3.6, 4.41, .1), (3.6, 4.6, -D), (0, 4.6, -D), 0xb3aea4, 'fibro')
    corpo(p, 3.6, L, -D, 0, H, 0xd3cab8, [dict(t='h', x=4.0, y=.02, w=4.6, h=2.45, d=.16)], [], [], [J(6, 1, 1.4, 1.1, n=2, fino=1)]); p.mat('liso', 0xe9eaea)
    p.quad((4.0, .02, -.14), (8.6, .02, -.14), (8.6, 2.47, -.14), (4.0, 2.47, -.14)); p.mat('liso', 0xbfc3c5); [p.cx(4.0, 8.6, y, y + .025, -.14, -.132, 0, 't') for y in (.5, 1.0, 1.5, 2.0)]
    p.mat('liso', 0xf0f0ee); [p.cx(*q, -.02, .05, 0, 't') for q in ((3.85, 4.0, 0, 2.6), (8.6, 8.75, 0, 2.6), (4.0, 8.6, 2.47, 2.6))]; p.mat('reboco', 0xe6e4de); p.cx(3.55, L + .25, 2.95, 3.2, -.2, .5); platibanda(p, 3.6, L, -D, 0, H - .1, .45, 0xd3cab8)
    solido(p, 0, L, -D, 0, -1, 3.5)
def entrada3(p): # pórtico branco com a porta de faixas pretas, muro bege com três rasgos, portão da casa vizinha; x = s - 49
    L = p.L; tapete(p, 0, L, -2.4, 0, 'ladrilho', 0xb6ada0, .19, 2.5); w = 0xe6e4de; p.mat('reboco', w); p.cx(.05, .4, -.4, 2.75, -.5, -.05, 0, 'b'); p.cx(0, 3.6, 2.75, 3.0, -1.5, .0)
    p.mat('pastilha', 0x7a5140); p.cx(.4, 3.4, -.4, 2.75, -1.5, -1.3, 0, 'bt'); p.mat('madeira', 0xe9e9e6); p.cx(1.05, 2.15, .19, 2.35, -1.3, -1.24, 0, 'b'); p.mat('borracha', 0x26262a); [p.cx(1.15, 2.05, y, y + .13, -1.24, -1.23, 0, 't') for y in (.75, 1.1, 1.45, 1.8)]
    c = 0xd8cfbf; p.mat('reboco', c); p.cx(3.05, 5.4, -.4, .75, -.95, -.75, 0, 'b'); p.cx(3.05, 5.4, 2.0, 2.35, -.95, -.75); [p.cx(a, b, .75, 2.0, -.95, -.75, 0, 'cb') for a, b in ((3.05, 3.3), (3.7, 3.95), (4.35, 4.6), (4.95, 5.4))]
    p.mat('reboco', 0xcfc7b8); p.cx(3.0, 5.4, -.3, .42, -.7, -.1); folhagem(p, 3.1, 5.3, -.42, -.36, 5, 3, ('buxinho',), (.55, .7)); medidor(p, 4.98, 1.0, -.74); planta(p, 'vasocapim', .75, -.75, .9); solido(p, 0, 5.4, -1.5, -.1, -1, 2.7)
    tapete(p, 5.5, 8.3, -24, -.05, 'ladrilho', 0xa88f80, Y, 3); pil(p, 5.55, -.2, 2.35, w, .09); pil(p, 8.35, -.2, 2.35, w, .13); p.mat('reboco', w); p.cx(8.0, 9.5, 2.0, 2.12, -.9, .1)
    grade_(p, 5.7, 8.2, .25, 1.95, AL, -.2, .15, 'h', 3); solido(p, 5.5, 8.4, -.3, -.1, -1, 2); divisa(p, 5.45, -1.6, -19, 1.9, 0xd8cfbf)
def casa3(p): # casa de trás com telhado vermelho escuro e o volume marrom da caixa d'água; x = s - 46,5
    L, D = p.L, p.D; c = 0xd9cfc0; corpo(p, 0, L, -D, 0, 3.0, c, [J(1, 1, 1.5, 1.2, n=2, fino=1), J(5, .04, .9, 2.1, n=1, cq=BR, ps=0)], lados(jan((2, 6), 1, 1.4, 1.1)), lados(jan((2, 6), 1, 1.4, 1.1)), lados(jan((2,), 1, 1.4, 1.1))); quatro_aguas(p, 0, L, -D, 0, 3.05, 1.5, .6, 0x86564a); m = 0x74503f; corpo(p, 3.6, 6.8, -5.2, -2.4, 5.0, m, y0=3); p.mat('reboco', 0x5d3f33); p.cx(3.5, 6.9, 5.0, 5.12, -5.3, -2.3); solido(p, 0, L, -D, 0, -1, 3.2)
def casa4(p): # casa branca de quatro águas: varanda marrom de três janelas estreitas e porta, janela de veneziana; x = s - 57
    L, D = p.L, p.D; m = 0x8a7a70; vd = O_(.35, 5.5, 2.5, 1.7, m, [J(x, .75, .42, 1.6, n=1, cq=BR, fino=1, ps=0) for x in (.8, 1.75, 2.7)] + [P_(3.9, .95, 2.15, pc=0xe8e8e5)])
    corpo(p, 0, L, -D, 0, 3.05, 0xe2dfd8, [vd, L_(7.1, 1.0, 1.7, 1.25)], lados(jan((2, 6, 9), 1, 1.4, 1.1)), lados(jan((2.4, 6.4, 9.4), 1, 1.2, 1.1)), lados(jan((2, 6), 1, 1.4, 1.1))); pil(p, 3.3, -.1, 2.6, BR, .09); quatro_aguas(p, 0, L, -D, 0, 3.1, 1.75, .75, 0x7f6455)
    with p.lado('d', 0, L, -D, 0): split(p, 2.3, 2.1, 0)
    p.mat('concreto', 0xa9a298); p.cx(.1, 6.1, -.6, .03, 0, .8); solido(p, 0, L, -D, 0, -1, 3.2)
def frente4(p): # grade branca, jardim de pedrisco com cica, muro de topo de telha na divisa; x = s - 57,4
    L = p.L; mureta(p, 0, L - .15, .22, 0xd9d5cc); grad(p, 0, L - .15, .28, 1.42, 0xe4e6e5, passo=.13); tapete(p, 0, L - .2, -5.6, -.1, 'concreto', 0xa39c92, Y, 3); tapete(p, .4, 2.0, -5.6, -.1, 'ladrilho', 0xb3a899, Y + .01, 3); divisa(p, L, 0, -17, 1.45, 0xd6ccb9, capa=0xa85e48)
    planta(p, 'touceira', 6.6, -2.4, 1.1); planta(p, 'vasorafis', .2, .55 - 1.2, 1.0); planta(p, 'vasocapim', 2.6, -5.0, .9); planta(p, 'azaleia', 8.6, -4.6, .7)
def casa5(p): # oitão branco largo: garagem aberta, varanda marrom, janela; x = s - 75,6
    L, D = p.L, p.D; w = 0xe4e2dc; m = 0x7d6a66; g = 3.3
    corpo(p, g, L, -D, 0, 2.95, w, [O_(g + .1, 4.2, 2.45, 1.3, m, [J(x, .85, .5, 1.45, n=1, cq=BR, fino=1, ps=0) for x in (g + .5, g + 1.45)] + [P_(g + 2.7, .95, 2.15, pc=0xe9e8e4)]), J(L - 3.5, .95, 1.9, 1.35, n=4, cq=0xc9cccc, fino=1)], lados(jan((2, 6, 9), 1, 1.4, 1.1)), lados(jan((3, 7), 1, 1.4, 1.1)), lados(jan((5, 9), 1, 1.4, 1.1)))
    p.mat('reboco', w); p.quad((0, 2.95, -D), (g, 2.95, -D), (g, 2.95, 0), (0, 2.95, 0)); p.cx(0, g, 2.7, 2.95, -.15, 0, 0, 't'); p.cx(0, .15, 2.7, 2.95, -D, -.15, 0, 'c'); [pil(p, .12, z, 2.75, w, .12) for z in (-.14, -4.2, -8.4, -D + .15)]
    with p.em(mv(0, 0, -D + .15)): parede(p, 0, g, -.6, 2.95, w)
    p.mat('concreto', 0xb3ada2); p.quad((0, .03, 0), (g, .03, 0), (g, .03, -D), (0, .03, -D)); duas_aguas(p, 0, L, -D, 0, 2.95, 1.75, .65, 0x8a6a5a, parede_=w, beira=0xe3e0d9, bf=.7); p.mat('concreto', 0xb0aaa0); p.cx(g, 8, -.6, .03, 0, .7); solido(p, g, L, -D, 0, -1, 3); solido(p, 0, g, -D, -D + .2, -1, 3); solido(p, 0, .25, -.3, 0, -1, 2.8)
def frente5(p): # grade preta baixa e fina, entrada de cimento, touceiras redondas, palmeiras em grupo; x = s - 67,6
    L = p.L; k = 0x202325
    for a, b in ((0, 7.9), (11.6, L)): mureta(p, a, b, .2, 0x9c968b, 'concreto'); grad(p, a, b, .26, 1.18, k, passo=.13, post=2.4, vara=.009)
    grade_(p, 8.0, 11.5, .22, 1.18, k, -.12, .12, 'v', 1.75, .009); solido(p, 8.0, 11.5, -.2, 0, -1, 1.2)
    tapete(p, 7.9, 11.6, -6.6, -.05, 'concreto', 0xb7b0a4, Y, 3); tapete(p, 0, 7.9, -22, -.1, 'ladrilho', 0x86807a, Y, 3.5); tapete(p, 11.6, L, -6.6, -.1, 'concreto', 0xaaa49a, Y, 3); tapete(p, .1, 5.0, -5, -.8, 'grama', 0xffffff, Y + .02, 2.5)
    for x, z, s in ((3.3, -3.2, .74), (4.6, -4.6, .82), (5.7, -3.4, .7)): planta(p, 'jeriva', x, z, s, 1)
    planta(p, 'palm', 1.8, -2.2, .5, 1); [planta(p, 'touceira', x, z, s) for x, z, s in ((13.6, -1.5, 1.7), (13.9, -1.2, 1.4), (17.2, -1.4, 1.8), (17.6, -1.6, 1.5))]
def casa6(p): # oitão rosa desbotado, corpo comprido e telhado de garagem corrido na esquerda; x = s - 88,5
    L, D = p.L, p.D; c = 0xd3bfb1; g = 3.6; mr = 0xe2ddd6
    corpo(p, g, L, -D, 0, 2.9, c, [O_(g + .2, 3.0, 2.4, 1.4, 0xc6b0a2, [P_(g + .6, .9, 2.1, pc=0x6a4636), J(g + 1.8, .95, 1.1, 1.2, n=2, cq=mr, fino=1)]), J(L - 3.3, 1.0, 1.9, 1.2, n=2, cq=mr, fino=1)], lados(jan((1.6, 5, 9, 13), 1, 1.3, 1.1)), lados(jan((3, 8, 12), 1, 1.3, 1.1)), lados(jan((2,), 1, 1.3, 1.1)))
    duas_aguas(p, g, L, -D, 0, 2.95, 1.6, .55, 0x6c5145, parede_=c, beira=0x5b4032)
    telha(p, (-.35, 2.4, -D), (-.35, 2.4, .5), (g - .45, 2.72, .5), (g - .45, 2.72, -D), 0x725649); p.mat('madeira', 0xb9a793); p.quad((-.35, 2.32, .5), (-.35, 2.32, -D), (g - .45, 2.64, -D), (g - .45, 2.64, .5)); p.cx(-.35, g - .4, 2.24, 2.36, .3, .42)
    [pil(p, .05, z, 2.35, 0xdcd5cc, .1) for z in (0, -3.6, -7.2, -10.8, -14.4)]; p.mat('concreto', 0xa79f93); p.quad((-.2, .03, .4), (g, .03, .4), (g, .03, -D), (-.2, .03, -D)); solido(p, g, L, -D, 0, -1, 3); [solido(p, -.05, .15, z - .1, z + .1, -1, 2.4) for z in (0, -3.6, -7.2, -10.8, -14.4)]
def frente6(p): # grade branca com portão de correr, folhagem alta; x = s - 88,3
    L = p.L; mureta(p, 4.4, L, .25, 0xcfcac0); grad(p, 4.4, L, .3, 1.35, 0xdfe2e0, passo=.14); portao_(p, .2, 4.3, 1.4, 0xdfe2e0, 1, -.12, .14, y0=.24); solido(p, .1, 4.3, -.2, 0, -1, 1.4); tapete(p, .1, 4.4, -6, -.05, 'concreto', 0xa9a296, Y, 3); tapete(p, 4.4, L, -6, -.1, 'grama', 0xffffff, Y, 3); divisa(p, 0, 0, -20, 1.3, 0xc9bfb2); divisa(p, L, 0, -22, 1.2, 0xc4beb4, 'concreto')
    folhagem(p, 5, L - .5, -2.4, -.9, 6, 8, ('touceira', 'hortensia', 'azaleia'), (1.0, 1.6)); planta(p, 'bana', 5.4, -3.2, .7); planta(p, 'extremosa', 10.6, -3.4, .55, 1)
def casa7(p): # duas empenas verde-água, garagem branca baixa com porta de vidro, varanda de janela gradeada; x = s - 103,6
    L, D = p.L, p.D; v = 0xa5bbab; g = 4.3; b = BR
    corpo(p, 0, g, -D + 2, -.6, 2.75, 0xe0ded7, [E_(1.5, .05, 2.2, 2.2, 3)], [], lados(jan((3,), 1, 1.2, 1))); telha(p, (-.35, 2.7, -.1), (g, 2.95, -.1), (g, 2.95, -D + 1.6), (-.35, 2.7, -D + 1.6), 0xa8917e); p.mat('madeira', 0xddd9cf); p.cx(-.35, g, 2.52, 2.68, -.14, -.08)
    corpo(p, g, L, -D, -1.6, 3.0, v, [J(g + 1.0, .85, 2.0, 1.45, n=3, cq=b, fino=1, grade=b)], lados(jan((2, 5), 1, 1.3, 1.1)), [], lados(jan((2, 6), 1, 1.3, 1.1)), suj=.6); duas_aguas(p, g - .2, L, -D, -1.6, 3.0, 1.75, .55, 0xa8917e, parede_=v, beira=0xe0ddd5)
    corpo(p, 8.1, L, -1.6, 0, 2.75, v, [J(8.4, 1.1, 1.0, 1.2, n=1, cq=PR, fino=1), L_(9.7, .95, 1.7, 1.35)], [], [], suj=.6); duas_aguas(p, 8.1, L, -2.2, 0, 2.78, .95, .6, 0xa8917e, parede_=v, beira=0xe0ddd5, bf=.6)
    telha(p, (g - .1, 2.6, .1), (8.1, 2.6, .1), (8.1, 2.98, -1.7), (g - .1, 2.98, -1.7), 0xa8917e); pil(p, g + .15, 0, 2.6, b, .08); p.mat('concreto', 0xaaa398); p.cx(g, 8.1, -.6, .04, -1.6, .1); solido(p, 0, g, -D, -.6, -1, 3); solido(p, g, L, -D, -1.6, -1, 3); solido(p, 8.1, L, -1.6, 0, -1, 3)
def frente7(p): # mureta com quadros brancos, pilar de pedra, pátio de pedrisco, entrada de cimento até o fundo; x = s - 100,6
    L = p.L; b = 0xdfe2e0; mureta(p, 7.6, L, .45, 0xb9b0a4); grad(p, 7.6, L, .5, 1.5, b, passo=.14); p.mat('pedra', 0x8d7b6b); p.cx(0, .45, -.4, 1.75, -.45, 0, 0, 'b')
    portao_(p, .55, 4.0, 1.5, b, 1, -.12, .14, y0=.24); portao_(p, 4.05, 7.5, 1.5, b, 1, -.12, .14, y0=.24); solido(p, 0, 7.5, -.2, 0, -1, 1.5); tapete(p, .4, 3.0, -24, -.05, 'concreto', 0xb4ada2, Y, 3); tapete(p, 3.0, L, -7.4, -.05, 'concreto', 0xa7a095, Y - .004, 3)
    folhagem(p, 8.4, L - .4, -1.6, -.6, 5, 12, ('azaleia', 'buxinho', 'samambaia'), (.6, 1.0))
def predio(p): # prédio AMH: seis pisos claros sobre térreo de pedra bege; corpo do meio saliente com os vãos pretos; x = s - 116,6
    L, D = p.L, p.D; c = 0xd3cfc9; c2 = 0xc4c0ba; G = 3.35; fh = 2.95; N = 6; H = G + N * fh; pd = 0xbfae96; xa, xb = 2.7, 9.6; pt = 0x1e2225; W = 13.4
    corpo(p, 0, W, -D, -.5, G, pd, [dict(t='h', x=2.7, y=.02, w=3.4, h=2.65, d=.18)], [], [], suj=.3); p.mat('liso', 0xe6e7e6); p.quad((2.7, .02, -.66), (6.1, .02, -.66), (6.1, 2.67, -.66), (2.7, 2.67, -.66)); p.mat('liso', 0x8f989c); [p.cx(2.95 + i * 1.02, 3.8 + i * 1.02, y, y + .42, -.66, -.652, 0, 't') for i in range(3) for y in (.25, 2.0)]; p.mat('liso', 0xe6e7e6); [p.cx(4.4 + d, 4.43 + d, 0, 2.67, -.66, -.64, 0, 't') for d in (-.86, .0, .86)]
    p.mat('liso', 0xb89a55); p.cx(7.7, 8.7, 1.75, 2.05, -.5, -.48, 0, 't'); texto(p, 'AMH', 8.2, 1.84, .12, -.475, 0x2b2622); [arandela(p, x, 2.0, -.5) for x in (7.2, 9.2)]; p.mat('liso', 0xb3252a); p.cx(10.4, 11.0, .85, 1.7, -.5, -.36, 0, 't'); p.mat('liso', 0xe7d9d6); p.cx(10.52, 10.88, 1.2, 1.55, -.36, -.355, 0, 't')
    corpo(p, W, L, -D + 6, -.9, 4.4, c, [O_(W + .02, L - W - .3, 2.6, 1.2, 0x4a4743, [E_(W + .1, .05, .95, 2.4)])], [], [], suj=.3); laje(p, W, L, -D + 6, -.9, 4.38)
    ys = [G + i * fh + .95 for i in range(N)]
    with p.em(mv(0, 0, -.35)): parede(p, 0, xa, G, H + .9, c, [L_(1.0, y, 1.35, 1.1) for y in ys], base=0, suj=.3); 
    with p.em(mv(0, 0, 0)): parede(p, xa, xb, G, H + .9, c, [E_(x, y, 2.15, 1.3, 2, pt) for x in (3.15, 7.0) for y in ys], base=0, suj=.3)
    with p.em(mv(0, 0, -.35)): parede(p, xb, W, G, H + .9, c, [L_(xb + .75, y, 1.45, 1.1) for y in ys], base=0, suj=.3)
    p.mat('reboco', c); p.quad((xa, G, -.35), (xa, G, 0), (xa, H + .9, 0), (xa, H + .9, -.35)); p.quad((xb, G, 0), (xb, G, -.35), (xb, H + .9, -.35), (xb, H + .9, 0)); p.mat('reboco', c2); p.quad((0, G, -.5), (W, G, -.5), (W, G, 0), (0, G, 0)); p.mat('reboco', 0xb5afa6); [p.cx(xa, xb, G + i * fh - .04, G + i * fh, 0, .02, 0, 't') for i in range(1, N + 1)]
    for q, z in (('d', 1), ('e', -1)): # laterais: tira funda dos aparelhos de ar e colunas de janela
        with p.lado(q, 0, W, -D, -.35):
            T = D - .35; f = lambda x: x if z > 0 else T - x; nx = [f(5.2) - .55, f(13.4) - .55]; vs = [dict(t='h', x=x, y=G + .4, w=1.1, h=N * fh - .6, d=.8, rc=0xaaa6a0) for x in nx] + [J(f(a) - .5, y, 1.0 if a != 9.4 else .7, 1.05 if a != 9.4 else .7, n=2 if a != 9.4 else 1, cq=0xe3e4e1, fino=1) for a in (2.4, 9.4, 17.0, 19.6) for y in ys]; parede(p, 0, T, G, H + .9, c, vs, base=0, suj=.3)
            for x in nx: p.mat('reboco', 0x8f8c88); p.quad((x, G + .4, -.8), (x + 1.1, G + .4, -.8), (x + 1.1, H - .2, -.8), (x, H - .2, -.8)); [(p.mat('concreto', 0xb9b5ae), p.cx(x, x + 1.1, y - .55, y - .47, -.78, -.02, 0, 'tb'), split(p, x + .52, y - .45, -.78, 0)) for y in ys]
            if z > 0: texto(p, 'AMH', f(18.4), H - .55, .95, .02, 0x6b6660)
    with p.lado('f', 0, W, -D, -.35): parede(p, 0, W, G, H + .9, c, [J(x, y, 1.5, 1.1, n=2, cq=0xe3e4e1, fino=1) for x in (1.6, 5.6, 9.8) for y in ys], base=0, suj=.3)
    platibanda(p, 0, W, -D, -.35, H, .9, c, fora=0); laje(p, xa, xb, -.4, 0, H + .9, c); corpo(p, 4, 9.6, -15, -8, H + 3.2, c2, y0=H); laje(p, 4, 9.6, -15, -8, H + 3.2); solido(p, 0, W, -D, -.35, -1, H); solido(p, W, L, -D + 6, -2, -1, 4.4)
def frente8(p): # rampa da garagem, gramado com arbustos, passeio da entrada, muro branco do quadro de avisos; x = s - 116,4
    L = p.L; tapete(p, 0, L, -4.8, 0, 'concreto', 0xc3beb5, Y + .04, 2.5); tapete(p, 6.7, 10.9, -4.5, -.5, 'grama', 0xffffff, Y + .07, 2.5); tapete(p, 3.1, 3.5, -4.6, 0, 'concreto', 0x8f8a83, Y + .05, 2.5); tapete(p, 5.4, 5.8, -4.6, 0, 'concreto', 0x8f8a83, Y + .05, 2.5); folhagem(p, 7, 10.8, -4.1, -3.7, 7, 5, ('azaleia', 'buxinho'), (.7, 1.0)); planta(p, 'touceira', 8.9, -3.0, .9)
    p.mat('reboco', 0xdad6cf); p.cx(.02, .9, -.4, 2.1, -4.6, -.6, 0, 'b'); p.mat('alu', 0xc9cdcd); p.cx(.9, .94, 1.0, 1.75, -2.4, -1.1, 0, 'e'); p.mat('tijovidro', 0x5a6266); p.cx(.94, .945, 1.06, 1.69, -2.3, -1.2, 0, 'e'); solido(p, 0, .9, -4.6, -.6, -1, 2.1)
def casa9(p): # casa larga bege de telhado cinza baixo: garagem aberta, janelas estreitas, veneziana, varanda de canto; x = s - 137
    L, D = p.L, p.D; c = 0xd0c3b3; g = 5.6; e = 3.6; H = 2.95; m = 0x8a7466
    corpo(p, g, L - e, -D, 0, H, c, [J(g + 2.3, .95, .55, 1.3, n=1, cq=BR, fino=1), J(g + 3.1, .95, .55, 1.3, n=1, cq=BR, fino=1), L_(g + 6.6, .95, 1.8, 1.25)], [J(1.8, .04, .95, 2.15, n=1, cq=BR, fino=1, ps=0)], [J(2, .9, 1.6, 1.3, n=2, cq=PR, fino=1), P_(5, .9)], lados(jan((2, 6), 1, 1.4, 1.1))); corpo(p, L - e, L, -D, -2.2, H, c, [J(L - e + .7, .9, 1.7, 1.3, n=2, cq=PR, fino=1)], lados(jan((2,), 1, 1.4, 1.1)))
    with p.em(mv(0, 0, -D + .16)): parede(p, 0, g, -.6, H, m)
    for x, z in ((.15, -.15), (.15, -D + .3), (L - .15, -.15), (g - .1, -.15)): pil(p, x, z, H, c, .15)
    viga(p, 0, g, 2.5, H, -.3, 0, c); viga(p, 0, .3, 2.5, H, -D, -.3, c); viga(p, L - e, L, 2.55, H, -.3, 0, c); viga(p, L - .3, L, 2.55, H, -2.2, -.3, c); p.mat('concreto', 0xb4ab9e); p.cx(0, g, -.6, .03, -D, 0, 0, 'b'); p.cx(L - e, L, -.6, .05, -2.2, 0, 0, 'b')
    quatro_aguas(p, 0, L, -D, 0, H + .1, 1.35, .75, 0x8b8f92, 'fibro', 0xddd6ca); solido(p, g, L - e, -D, 0, -1, 3); solido(p, L - e, L, -D, -2.2, -1, 3); solido(p, 0, g, -D, -D + .2, -1, 3)
def frente9(p): # mureta de bloco com grade branca, portão de correr, gramado e as duas palmeiras-reais; x = s - 131,4
    L = p.L; b = 0xd9dddb; mureta(p, 5.0, L, .62, 0x978d81, 'concreto', capa=0xaea89d); grad(p, 5.0, L, .66, 1.45, b, passo=.16, post=2.6); portao_(p, .4, 4.9, 1.45, b, 1, -.12, .15, y0=.24); solido(p, .3, 4.9, -.2, 0, -1, 1.5); divisa(p, .15, 0, -13, 1.6, 0xc9c3b8)
    tapete(p, .3, 6.2, -12, -.05, 'concreto', 0xb2aa9d, Y, 3); tapete(p, 6.2, L, -4.2, -.1, 'grama', 0xffffff, Y, 3); tapete(p, L - 5.6, L, -11, -4.2, 'grama', 0xffffff, Y, 3)
    with p.em(mv(L, 0, 0, math.pi / 2)): mureta(p, 0, 11, .62, 0x978d81, 'concreto', capa=0xaea89d); grad(p, 0, 11, .66, 1.45, b, passo=.16, post=2.6)
    planta(p, 'palm', 16.4, -2.0, 1.25, 1); planta(p, 'palm', 21.6, -2.0, 1.18, 1); planta(p, 'ligustro', 1.2, -6.8, .85, 1); folhagem(p, 8, 24, -3.7, -3.2, 7, 22, ('azaleia', 'buxinho', 'vasocapim'), (.6, .9)); planta(p, 'extremosa', L - 2.4, -5.6, .6, 1)
# ---------- lado sudoeste (x corre contra o s) ----------
def frente2(p): # grade branca de tubos, pedrisco, gramado e a antena da casa de madeira; x = 24 - s
    L = p.L; b = 0xdfe1de; mureta(p, 4.2, L, .2, 0xb8b1a5, 'concreto'); grad(p, 4.2, L, .28, 1.35, b, passo=.16, post=2.2, vara=.016); portao_(p, .1, 4.1, 1.4, b, 1, -.12, .16, y0=.24); solido(p, 0, 4.1, -.2, 0, -1, 1.4); tapete(p, 0, 4.2, -3.3, -.05, 'concreto', 0xa59c90, Y, 3); tapete(p, 4.2, L, -3.3, -.1, 'grama', 0xffffff, Y, 3)
    p.mat('zinco', 0x8f9496); p.tubo([(5.4, 0, -1.7), (5.4, 1.5, -1.7)], .035, 6); a = np.linspace(0, 2 * math.pi, 13); D_ = np.array([[(5.4 + r * math.cos(t), 1.75 + r * math.sin(t) * .8, -1.7 + .28 * r * r + .35 * r * math.sin(t)) for r in (.02, .45, .8)] for t in a]); p.mat('zinco', 0xb4b8b6); p.fita(D_, a, [0, .4, .8]); p.fita(D_ - [0, 0, .01], a, [0, .4, .8], inv=1); folhagem(p, 6.5, L - .5, -2.6, -1.4, 4, 14, ('azaleia', 'hortensia'), (.6, .9))
def patiocam(p): # terreno de terra com árvores, grade cinza e portão largo; no fundo o caminhão de baú escuro; x = 43 - s
    L = p.L; c = 0x7f8686; mureta(p, 0, 6.2, .15, 0x9d978c, 'concreto'); grad(p, 0, 6.2, .22, 1.35, c, passo=.15); mureta(p, 12.4, L, .15, 0x9d978c, 'concreto'); grad(p, 12.4, L, .22, 1.35, c, passo=.15); portao_(p, 6.3, 12.3, 1.4, c, 2, -.1, .16, y0=.24); solido(p, 6.2, 12.4, -.2, 0, -1, 1.4)
    tapete(p, 0, 10.1, -27, -.1, 'concreto', 0x9a8a72, Y - .02, 3, 3); tapete(p, 10.1, L, -1.8, -.1, 'concreto', 0x9a8a72, Y - .02, 3, 3); capim(p, .3, 5.8, -8.5, -.6, 4); capim(p, 13, L - .3, -1.7, -.3, 5, .3); capim(p, .2, 2.0, -26, -9, 6)
    planta(p, 'ligustro', 3.2, -3.4, .95, 1); planta(p, 'figueira', 8.2, -9.5, .85, 1); planta(p, 'mata2', 1.6, -22, .8, 1); [planta(p, 'tufo', x, z, s) for x, z, s in ((.8, -1.2, 1.1), (5.4, -2.0, 1), (2.6, -7.6, 1.2), (6.0, -12, 1), (14.6, -1, .9), (17.4, -1.2, 1.1))]
    with p.em(mv(3.0, 0, -15.2)): p.mat('alu', 0x3c3a42); p.cx(0, 5.4, 1.0, 3.2, -2.3, 0); p.mat('liso', 0xa8302c); p.cx(5.5, 7.1, .75, 2.6, -2.2, -.1); p.mat('tijovidro', 0x20282c); p.cx(6.5, 7.12, 1.7, 2.4, -2.05, -.25); p.mat('borracha', 0x232425); p.cx(0, 6.9, .6, .98, -1.7, -.6); [roda(p, x, z, .48, .28, 0x9fa3a5) for x in (.9, 2.1, 6.2) for z in (-.06, -1.95)]; solido(p, 0, 7.1, -2.3, 0, -1, 3.2)
def reboco3(p): # três pisos de reboco cinza sem pintura: lojas de vidro, laje corrida, sacadas de vidro no canto chanfrado; x = 57 - s
    L, D = p.L, p.D; c = 0x96938b; k = 0x8a877f; e = 0xdadedd; G = 3.75; fh = 3.35; H = G + 2 * fh; zr = -1.5; T = H + .5; xv = 8.0; mt = dict(suj=.9)
    corpo(p, 0, L, -D, -.9, G, c, [E_(.85, .05, 3.4, 2.85, 4, 0xc9cdcc), E_(4.95, .05, 3.4, 2.85, 4, 0xc9cdcc), O_(10.9, 1.9, 2.95, .8, k, [P_(11.2, 1.25, 2.3, pc=0x4e2c20, n=1)])], [], [], suj=.8)
    [pil(p, x, -.72, G, c, .17) for x in (.3, 4.6, 8.7, 10.6)]; p.mat('concreto', k); p.quad((0, G - .1, -.9), (L, G - .1, -.9), (L, G - .1, .45), (0, G - .1, .45)); p.mat('reboco', 0x9f9c94); p.cx(-.15, L + .15, G - .1, G + .32, -.9, .5)
    lat = [J(6, y, 1.2, 1.1, n=2, cq=e, fino=1) for y in (G + 1.3, G + fh + 1.3)]
    with p.lado('e', 0, L, -D, 0): parede(p, 0, D, G, T, c, [], base=0) # empena cega para o pátio das máquinas
    with p.lado('d', 0, L, -D, zr): parede(p, 0, D + zr, G, T, c, lat, base=0)
    with p.lado('f', 0, L, -D, 0): parede(p, 0, L, G, T, c, [J(x, y, 1.4, 1.1, n=2, cq=e, fino=1) for x in (2, 6, 10) for y in (G + 1.3, G + fh + 1.3)], base=0)
    with p.em(mv(0, 0, zr)): parede(p, 0, L, G, T, c, [q for y in (G + .33, G + fh) for q in (J(1.0, y + 1.1, 1.1, 1.2, n=2, cq=PR, fino=1), J(4.5, y + 1.0, 2.2, 1.15, n=3, cq=e, fino=1))], base=0)
    for x in (.2, 3.0, 7.6): p.mat('reboco', 0xa3a098); p.cx(x - .2, x + .2, G + .3, H + .1, zr, 0, 0, 'tb')
    C = [(xv - .2, 0), (12.0, 0), (L, zr)]
    for i in (0, 1):
        y = G + .32 + i * (fh - .15); topo = G + fh - .15 if i == 0 else H; p.mat('reboco', c)
        if i: [p.cx(.4, 2.8, y - .3, y + .75, zr, -.15, 0, 't'), p.cx(3.2, 7.4, y - .3, y - .02, zr, -.6, 0, 't')]
        for (xa, za), (xb, zb) in zip(C, C[1:]):
            w = math.dist((xa, za), (xb, zb))
            with p.em(mv(xa, 0, za, math.atan2(-(zb - za), xb - xa))):
                p.mat('alu', e); [p.cx(0, w, v, v + .07, -.06, .03) for v in (y, y + .95, topo - .12)]; [p.cx(q - .03, q + .03, y, topo - .05, -.05, .03, 0, 'cb') for q in np.linspace(.03, w - .03, 3 if w > 3 else 2)]; p.mat('vidro', 0xffffff, 41.5, w, 2.5); p.quad((0, y + .05, 0), (w, y + .05, 0), (w, topo - .05, 0), (0, topo - .05, 0))
        F = [(xv - .2, 0), (12.0, 0), (L, zr)]; p.mat('reboco', 0xa09d95); p.corre([(-.2, topo - .06), (.12, topo - .06), (.12, topo + .3), (-.2, topo + .3)], F, 1); p.mat('concreto', k); p._p([(xv - .2, topo - .05, zr), (xv - .2, topo - .05, 0), (12, topo - .05, 0), (L, topo - .05, zr)], [(0, -1, 0)] * 4, [(0, 0)] * 4, [(0, 2, 1), (0, 3, 2)])
    p.mat('reboco', 0xa3a098); p.cx(-.1, 12.2, H + .1, H + .75, zr - .2, .45); p.cx(12.2, L + .1, H + .1, H + .75, zr - .2, -.9); laje(p, 0, L, -D, zr, H + .4); platibanda(p, 0, L, -D, zr, H + .05, .7, c, fora=0); corpo(p, 4, 9, -11, -6, H + 2.6, c, y0=H + .3); laje(p, 4, 9, -11, -6, H + 2.6); solido(p, 0, L, -D, -.9, -1, G); solido(p, 0, L, -D, zr, G, H)
def frente4d(p): # pátio de placas claras, vaso alto, mureta de reboco na divisa do terreno; x = 58,6 - s
    L = p.L; tapete(p, 0, L, -9.2, 0, 'ladrilho', 0xbab3a8, Y + .03, 3); divisa(p, L, -.1, -8.6, 1.25, 0x908d86, 'reboco', 0x9a978f); planta(p, 'vasorafis', 11.6, -2.2, 1.5); solido(p, 11.3, 11.9, -2.5, -1.9, -1, .8); divisa(p, .15, -.1, -22, .55, 0xa19c92, 'concreto'); folhagem(p, .6, 1.2, -6.5, -1.5, 5, 6, ('buxinho', 'azaleia'), (.9, 1.2))
def maquinas(p): # pátio de brita com tela, portão, tratores e retroescavadeira; x = 87 - s
    L, D = p.L, p.D; c = 0xa9aeab; tapete(p, 0, L, -D, -.1, 'concreto', 0x9b9387, Y - .02, 3.5, 5)
    for a, b in ((0, 10.2), (17.6, L)): mureta(p, a, b, .3, 0x99938a, 'concreto'); grade_(p, a, b, .34, 1.75, c, -.07, tipo='q', post=2.6); solido(p, a, b, -.16, .02, -1, 1.8)
    pil(p, 10.35, -.1, 2.1, 0xc9cac5, .1); grade_(p, 10.5, 17.5, .22, 1.7, 0x8f9593, -.14, tipo='q', post=2.35); solido(p, 10.3, 17.6, -.25, 0, -1, 1.7); [(p.mat('liso', 0x8f9593), p.cx(10.5, 17.5, y, y + .05, -.16, -.12)) for y in (.22, 1.66)]
    trator(p, 4.8, -4.4, 0x3565a0, .2); grade_disco(p, 8.0, -3.4, 0xb8302c); grade_disco(p, 3.6, -7.6, 0xb8302c); trator(p, 7.6, -9.2, 0xb03028, 2.6); trator(p, 23.2, -9.8, 0xd3a728, .15, 1); trator(p, 25.0, -16.2, 0xb03028, 3.0); grade_disco(p, 24.4, -5.4, 0xc4572e); trator(p, 17.4, -20.6, 0x3a3d3e, 1.3); divisa(p, .1, -.1, -D, 1.7, 0xa59a8b, 'concreto'); capim(p, .3, 2.2, -20, -2, 7, .5, .16); [planta(p, 'tufo', x, -.5, 1.0) for x in (1.6, 9.3, 19.4, 22.8, 27)]
def galpao(p): # galpão aberto de seis vãos com postes finos de concreto e barraco na esquerda; x = 84 - s
    L, D = p.L, p.D; H = 3.1; n = 6; a = 2.8; telha(p, (-.3, H, .7), (L + .3, H, .7), (L + .3, H + .75, -D - .3), (-.3, H + .75, -D - .3), 0x8f8d88, 'fibro'); p.mat('borracha', 0x4d4a46); p.quad((-.3, H - .08, -D), (L + .3, H - .08, -D), (L + .3, H - .08, .7), (-.3, H - .08, .7)); p.mat('madeira', 0x6b5c4c); p.cx(-.3, L + .3, H - .26, H - .02, .5, .62)
    [pil(p, a + i * (L - a - .1) / n, 0, H - .1, 0xa8a49b, .1) for i in range(n + 1)]
    with p.em(mv(0, 0, -D)): parede(p, a, L, -.6, H + .7, 0x6f6a62, suj=.8)
    p.mat('reboco', 0x837b70); p.cx(L - .16, L, -.6, H + .1, -D, 0, 0, 'cb'); p.mat('concreto', 0x7d776d); p.quad((a, .03, .5), (L, .03, .5), (L, .03, -D), (a, .03, -D)); corpo(p, 0, a, -D, .1, H, 0xa58b6c, [J(.4, 1, .9, .9, n=1, cq=0x5a4a3c, fino=1), P_(1.6, .85, 2.1, pc=0x5e4a3a)], mat='madeira')
    r = np.random.default_rng(3)
    for i in range(5): x = a + 1.9 + i * 3.4; p.mat('liso', (0x7a3a30, 0x56605e, 0x8d7a3a, 0x4a5a70, 0x6d6a64)[i]); p.cx(x - .9, x + .9, .03, float(r.uniform(.9, 1.7)), -4.4, -2.2, 0, 'b')
    solido(p, 0, a, -D, .1, -1, H); solido(p, a, L, -D, -D + .2, -1, H); solido(p, a, L, -4.5, -2.2, -1, 1.7)
def estande(p): # estande de vendas da obra: caixa azul-marinho com porta de vidro, M grande em cima e o painel corrido; x = 96 - s
    L = p.L; az = 0x1d2547; cl = 0x6fa8d8; H = 3.05; x0 = 5.4 # a caixa fica no canto da esquerda da obra; o painel corre rente à estrutura
    corpo(p, x0, L, -4.4, 0, H, az, [E_(x0 + .5, .05, 2.4, 2.15, 3, 0xd5d8d8)], [], [J(.6, .3, 2.0, 1.8, n=2, cq=0xd5d8d8, fino=1)], suj=0); laje(p, x0, L, -4.4, 0, H, 0x7e8086); texto(p, 'PLANTÃO DE VENDAS', (x0 + L) / 2, 2.5, .2, .02, 0xeceef0, larg=3.0)
    k = (x0 + L) / 2; y = H; M = [(-1.15, 0), (-.7, 0), (-.7, 1.55), (0, .7), (.7, 1.55), (.7, 0), (1.15, 0), (1.15, 2.5), (.75, 2.5), (0, 1.55), (-.75, 2.5), (-1.15, 2.5)]; F = orelhas(M)
    for z, s in ((-.4, 1), (-.75, -1)): p.mat('liso', 0x2c4f9e); p._p([(k + a, y + b, z) for a, b in M], [(0, 0, s)] * len(M), M, [f if s > 0 else f[::-1] for f in F])
    for (a, b), (c, d) in zip(M, M[1:] + M[:1]): p.mat('liso', 0x213d7d); p.quad((k + c, y + d, -.4), (k + a, y + b, -.4), (k + a, y + b, -.75), (k + c, y + d, -.75))
    p.mat('liso', az); p.cx(0, x0 - .05, .1, H, -1.0, -.86, 0, 'b'); p.cx(.0, .1, -.4, .1, -1.0, -.86); texto(p, 'MARTINHO', x0 / 2, 1.85, .55, -.85, 0xeceef0, larg=4.2); texto(p, 'RESIDENCE', x0 / 2, 1.35, .28, -.85, cl, larg=3.0); p.mat('liso', cl); p.cx(.6, x0 - .6, 1.1, 1.14, -.86, -.85, 0, 't')
    solido(p, x0, L, -4.4, 0, -1, H); solido(p, 0, x0, -1.0, -.86, -1, H)
def empena(p): # lateral de tijolo da obra virada para o pátio: panos laranja entre pilares e vigas de concreto; frente = divisa, x corre para o fundo
    L = p.L; H = 12.1; ti = 0xb9714d; p.mat('tijolo', ti); p.quad((0, -.8, 0), (L, -.8, 0), (L, H, 0), (0, H, 0)); p.quad((0, -.8, -.1), (0, -.8, 0), (0, H, 0), (0, H, -.1)); p.mat('concreto', 0x9c988f); [p.cx(L * i / 6 - .16, L * i / 6 + .16, -.8, H, 0, .03, 0, 'tb') for i in range(7)]; [p.cx(0, L, y - .3, y, 0, .035, 0, 't') for y in (.3, 3.05, 6.1, 9.15, H)]; solido(p, 0, L, -.1, .03, -1, H)
def canteiro_(p): # chão de brita e terra da obra, areia, blocos empilhados e tela laranja; x = 132 - s
    L = p.L; tapete(p, 0, 12.6, -21, 0, 'concreto', 0xa08d74, Y, 3, 4); tapete(p, 12.6, 36, -1.1, 0, 'concreto', 0x9d9282, Y, 3, 4)
    for x, z, w, h, c in ((8.6, -4.4, 3.4, 1.05, 0xbda583), (9.4, -8.2, 2.8, .8, 0x8c8983)):
        t = np.linspace(0, 2 * math.pi, 13); r = np.random.default_rng(int(x * 9)).uniform(.88, 1.12, 13); r[-1] = r[0]; A_ = np.array([[(x + math.cos(a) * w / 2 * q * r[i], .1 + h * (1 - q ** 1.4), z - math.sin(a) * w / 2 * q * r[i]) for q in (1, .7, .4, .02)] for i, a in enumerate(t)]); p.mat('concreto', c); p.fita(A_, t * w / 2, [0, .6, 1.2, 1.8]); solido(p, x - w / 3, x + w / 3, z - w / 3, z + w / 3, -1, h * .7)
    def pal(): p.mat('tijolo', 0xb9714d); p.cx(-.5, .5, .12, 1.05, -.5, .5, 0, 'b'); p.mat('madeira', 0x9a7a55); [p.cx(-.55, .55, 0, .12, z - .06, z + .06) for z in (-.44, 0, .44)]
    for x, z in ((2.2, -5.0), (3.5, -5.1), (2.3, -6.5), (3.6, -6.6), (4.9, -5.2)): p.peca(('pal',), x, .12, z, pal)
    solido(p, 1.6, 5.5, -7.2, -4.4, -1, 1.1); p.mat('madeira', 0x927150); [p.cx(1.2, 5.2, .2 + i * .09, .27 + i * .09, -10.4 + (i % 3) * .1, -9.2 + (i % 3) * .1) for i in range(6)]; p.mat('alu', 0xb4b9bb); divisa(p, .15, -.2, -20, 1.8, 0xa9a194, 'concreto')
    def tl(): p.mat('liso', 0x8a6a4a); p.cx(-.04, .04, -.3, 1.3, -.04, .04, 0, 'b'); p.mat('liso', 0xd2682e); [(p.quad((.04, y, 0), (2.2, y, 0), (2.2, y + .11, 0), (.04, y + .11, 0)), p.quad((2.2, y, 0), (.04, y, 0), (.04, y + .11, 0), (2.2, y + .11, 0))) for y in (.3, .5, .7, .9, 1.1)]
    [p.peca(('tl',), .5 + i * 2.2, 0, -.3, tl) for i in range(3)]; solido(p, .5, 7.1, -.4, -.2, -1, 1.3); [planta(p, 'tufo', x, z, .9) for x, z in ((1.0, -1.4), (6.2, -2.0), (1.0, -13), (11, -14))]
def casa7d(p): # casa creme de telhado cinza baixo, garagem coberta e varanda com porta e venezianas bege; x = 143,4 - s
    L, D = p.L, p.D; c = 0xd8cbb2; v = 0xb9a88c; H = 2.85; vd = O_(1.2, 5.0, 2.4, 1.6, 0xcbbd9f, [L_(1.7, .95, 1.4, 1.2, v), P_(3.7, .9, 2.1, pc=0x8d7658), L_(4.9, .95, 1.0, 1.2, v)]); corpo(p, 0, L, -D, 0, H, c, [vd, L_(7.2, .95, 1.6, 1.2, v)], lados(jan((2, 6, 9), 1, 1.4, 1.1)), lados(jan((2, 7), 1, 1.4, 1.1)), lados(jan((2, 6), 1, 1.4, 1.1))); pil(p, 3.5, -.12, 2.5, c, .11); quatro_aguas(p, 0, L, -D, 0, H + .05, 1.35, .8, 0x9a9d9e, 'fibro', 0xd9d0bf); p.mat('concreto', 0xb0a897); p.cx(1, 6.4, -.6, .03, 0, .7); solido(p, 0, L, -D, 0, -1, 3)
def frente7d(p): # grade creme de tubos; x = 144 - s
    L = p.L; c = 0xd9cdb0; mureta(p, 4.0, L, .28, 0xcabfa8); grad(p, 4.0, L, .34, 1.3, c, passo=.15, vara=.016, post=2.4); portao_(p, .3, 3.9, 1.35, c, 1, -.1, .15, y0=.24); solido(p, .2, 3.9, -.2, 0, -1, 1.35); tapete(p, .1, 4.0, -5.4, -.05, 'concreto', 0xb3a996, Y, 3); tapete(p, 4.0, L, -5.4, -.1, 'concreto', 0xaaa08e, Y, 3); folhagem(p, 5, L - .5, -1.3, -.6, 4, 31, ('azaleia', 'buxinho'), (.6, .8))
def moderna(p): # casa moderna bege-cinza com molduras marrons: janela, tiras de vidro, porta de madeira laranja, garagem aberta; x = 158 - s
    L, D = p.L, p.D; c = 0xc6baab; m = 0x75665d; H = 3.75; g = 9.6; w = L - g
    corpo(p, 0, 4.3, -D, 0, H, c, [J(2.3, 1.1, 1.3, 1.0, n=2, cq=0xe6e7e5, fino=1)], [], lados(jan((3, 7), 1.1, 1.4, 1.0)), lados(jan((1,), 1.1, 1.4, 1.0)), suj=.4); z = -1.4
    corpo(p, 4.3, g, -D, z, H, c, [J(5.0, .3, .5, 2.3, n=1, cq=0xdcdddb, fino=1, ps=0), J(5.9, .3, .5, 2.3, n=1, cq=PR, fino=1, ps=0), dict(t='p', x=7.0, y=.02, w=1.5, h=2.55, pc=0xb8672c, n=1), J(8.8, .3, .5, 2.3, n=1, cq=PR, fino=1, ps=0)], [], [], lados(jan((1,), 1.1, 1.4, 1.0)), suj=.4)
    corpo(p, g, L, -D, -6.4, H - .3, c, [P_(g + .8, .9, 2.1, pc=0x6b5a4c)], [], [], lados(jan((1,), 1.1, 1.4, 1.0)), suj=.4)
    p.mat('reboco', c); p.cx(L - .22, L, -.6, 2.55, -6.4, -.1, 0, 'b'); p.cx(g - .02, L, 2.55, H - .3, -6.4, 0, 0, 'b'); p.cx(4.3, g - .02, 2.9, H, z, -.25); p.mat('reboco', 0xb0a598); p.quad((g, 2.55, -6.4), (L - .2, 2.55, -6.4), (L - .2, 2.55, 0), (g, 2.55, 0)); p.mat('reboco', m); p.cx(4.0, L + .1, 2.6, 2.92, -.3, .55); p.cx(4.0, 4.3, -.4, 2.6, -.05, .5, 0, 'bc'); p.cx(g - .3, g, -.4, 2.6, -1.4, .5, 0, 'bc')
    p.mat('concreto', 0xa7a29b); p.cx(4.3, g, -.6, .02, z, .5, 0, 'b'); p.quad((g, .03, .3), (L, .03, .3), (L, .03, -6.4), (g, .03, -6.4)); laje(p, 4.3, L, -D, z, H - .35); laje(p, 0, 4.3, -D, 0, H - .35); platibanda(p, 0, 4.3, -D, 0, H - .3, .32, c); p.mat('zinco', 0x8d8780); p.cx(4.3, g, H, H + .05, -.6, -.2); embutida(p, g + 1.4, 2.55, -2.5); solido(p, 0, 4.3, -D, 0, -1, H); solido(p, 4.3, g, -D, z, -1, H); solido(p, g, L, -D, -6.4, -1, H); solido(p, L - .22, L, -6.4, -.1, -1, 2.6)
def frente8d(p): # mureta marrom, pórtico com degraus, gramado, parede de cobogó, bananeira-do-viajante e placa na esquina; x = 163 - s
    L = p.L; m = 0x75665d; mureta(p, 5.2, 12.3, .55, m, capa=0x6b5c54); solido(p, 5.2, 12.3, -.15, 0, -1, .6); p.mat('reboco', m); [p.cx(a, a + .5, -.4, 2.55, -.55, 0, 0, 'b') for a in (12.3, 14.7)]; p.cx(12.3, 15.2, 2.55, 2.85, -.55, 0); solido(p, 12.3, 12.8, -.55, 0, -1, 2.6); solido(p, 14.7, 15.2, -.55, 0, -1, 2.6)
    p.mat('concreto', 0xb9b2a8); [p.cx(12.85, 14.65, -.3, .2 + i * .03, -5.0, -.3 - i * .9, 0, 'b') for i in range(3)]; tapete(p, 15.2, L - .1, -5.8, 0, 'ladrilho', 0x9d9a95, Y + .03, 3); tapete(p, 5.3, 12.8, -5.4, -.1, 'grama', 0xffffff, Y + .1, 2.5); tapete(p, 0, 5.2, -17, -.1, 'grama', 0xffffff, Y, 3); divisa(p, L, 0, -14, 1.5, 0x9c8f84)
    with p.em(mv(3.0, 0, -.9)): # cobogó cinza de 2,5 m
        w, h = 3.3, 2.5; p.mat('borracha', 0x4d4844); p.quad((0, .2, -.1), (w, .2, -.1), (w, h, -.1), (0, h, -.1)); p.quad((w, .2, -.12), (0, .2, -.12), (0, h, -.12), (w, h, -.12)); p.mat('concreto', 0x918579); [p.cx(0, w, y - .035, y + .035, -.2, 0) for y in np.linspace(.2, h, 8)]; [p.cx(x - .035, x + .035, .2, h, -.2, 0, 0, 'cb') for x in np.linspace(.035, w - .035, 10)]; p.cx(0, w, -.4, .2, -.2, 0, 0, 'b'); solido(p, 0, w, -.2, 0, -1, h)
    planta(p, 'palm', 8.8, -2.4, .3); folhagem(p, 6, 8, -4.6, -4.1, 3, 41, ('azaleia', 'buxinho'), (.6, .8)); [planta(p, 'bana', x, z, s) for x, z, s in ((1.3, -1.9, 1.05), (2.3, -2.2, .9))]
    with p.em(mv(.5, 0, -.6)): p.mat('liso', 0x5f6365); [p.cx(x, x + .1, -.4, 4.2, -.1, 0, 0, 'b') for x in (.2, 2.2)]; p.mat('liso', 0xd6d8d6); p.cx(-.2, 2.7, 2.5, 4.3, 0, .06); recado(p, .1, 2.4, 2.8, 4.0, .062, 0xa9b0b4, 3); solido(p, .2, 2.3, -.1, 0, -1, 4.2)
def ladogermano(p): # e8 e e7 da Germano, na lateral da mesma casa: muro cinza-lilás com cobogó, parede cega de 3 luminárias em moldura de madeira, entrada recuada de porta dupla; frente = Germano, x corre para a XV
    L = p.L; c = 0x918584; m = 0x957a60; a, b = 12.0, 18.2; H = 4.1; muro_h = 1.0
    mureta(p, 0, a, muro_h, c, capa=0x857876); n = 16; w = a / n # cobogó em xadrez
    def g():
        p.mat('concreto', 0xa39c97); [p.cx(i * w / 4, (i + 1) * w / 4, j * .2, (j + 1) * .2, -.13, -.02, 0, '') for i in range(4) for j in range(6) if (i + j) % 2]; p.cx(0, w, 1.2, 1.26, -.15, 0, 0, 'ed')
    [p.peca(('cobg',), i * w, muro_h + .045, 0, g) for i in range(n)]; p.mat('concreto', 0x6b6461); p.quad((0, 1.0, -.075), (a, 1.0, -.075), (a, 2.25, -.075), (0, 2.25, -.075)); p.quad((a, 1.0, -.078), (0, 1.0, -.078), (0, 2.25, -.078), (a, 2.25, -.078)); solido(p, 0, a, -.15, 0, -1, 2.25)
    corpo(p, a, b, -3.0, 0, H, c, suj=.3); p.mat('madeira', m); p.cx(a - .06, b + .06, H, H + .2, -3.05, .22); p.cx(a - .06, a + .16, -.5, H, 0, .22, 0, 'tcb'); p.cx(b - .16, b + .06, -.5, H, 0, .22, 0, 'tcb'); laje(p, a, b, -3, 0, H + .2)
    for x in (a + 1.5, a + 3.1, a + 4.7): p.mat('liso', 0x1d1e20); p.cx(x - .07, x + .07, 2.05, 2.4, 0, .13); p.mat('luz', 0xffe6b8); p.quad((x - .05, 2.045, .02), (x + .05, 2.045, .02), (x + .05, 2.045, .11), (x - .05, 2.045, .11)) if 0 else None
    zi = -1.6; e = b + 3.0; corpo(p, b, e, -2.2, zi, 2.95, m, [dict(t='p', x=.75, y=.12, w=1.6, h=2.2, pc=0x6b4128, n=2)], mat='madeira', suj=0); p.mat('madeira', m); p.cx(b, e + .1, 2.95, 3.25, -2.25, .05); p.mat('reboco', c); p.cx(e - .22, e + .1, -.5, 2.95, -.5, .05, 0, 'bc'); p.mat('concreto', 0xb0a99f); p.cx(b, e, -.5, .12, zi, -.05, 0, 'b')
    p.mat('liso', 0x5a3f2b); p.cx(b - .95, b - .45, .75, 3.55, 0, .05, 0, 't')
    for i, l in enumerate('ADVOCACIA'): texto(p, l, b - .7, 3.2 - i * .29, .19, .05, 0xc9a45c, e=.01)
    solido(p, a, b, -3, 0, -1, H); solido(p, b, e, -2.2, zi, -1, 3); solido(p, e - .22, e + .1, -.5, .05, -1, 3); tapete(p, b, L, zi, 1.0, 'concreto', 0xa9a298, .05, 2.5)
# ---------- lugares ----------
CZ, CM = 0x827f79, 0x8d877d
P('calcada e1', 'e', 5.6, 40, 4.45, 3.4, calcada(3.4, 'ladrilho', CZ), cola=1); P('calcada e2', 'e', 40, 67.5, 4.32, 4.1, calcada(4.1, 'ladrilho', CZ), cola=1); P('calcada e3', 'e', 67.5, 88.3, 4.32, 4.1, calcada(4.1, 'concreto', CM, ((3, 5.6, -4.1, -.02, 'concreto', 0x8f897e), (12.5, 14, -2, -.02, 'concreto', 0xaba598)), 0), cola=1); P('calcada e4', 'e', 88.3, 133, 4.32, 4.1, calcada(4.1, 'ladrilho', CZ), cola=1); P('calcada e5', 'e', 133, 163, 4.32, 4.1, calcada(4.1, 'concreto', CM, tuple((k, k + .05, -4.05, -.05, 'concreto', 0x7d776c) for k in range(3, 29, 3)), 0), cola=1)
P('garagem', 'e', 40, 49, 8.45, 6.4, garagem); P('entrada 3', 'e', 49, 57.4, 8.45, 24, entrada3, cola=1); P('casa 3', 'e', 46.6, 54, 15.4, 10, casa3); P('casa 4', 'e', 57.2, 67, 14.2, 12, casa4); P('frente 4', 'e', 57.4, 67.6, 8.45, 17, frente4, cola=1)
P('casa 5', 'e', 75.6, 87.6, 14.9, 12, casa5); P('frente 5', 'e', 67.6, 88.2, 8.45, 22, frente5, cola=1); P('casa 6', 'e', 88.6, 100.2, 14.4, 15, casa6); P('frente 6', 'e', 88.3, 100.5, 8.45, 22, frente6, cola=1)
P('casa 7', 'e', 103.6, 115.4, 14.0, 8.6, casa7); P('frente 7', 'e', 100.6, 116.3, 8.45, 24, frente7, cola=1); P('predio', 'e', 116.6, 131.2, 13.2, 21.4, predio); P('frente 8', 'e', 116.4, 131.3, 8.45, 5, frente8, cola=1); P('casa 9', 'e', 137, 156.6, 12.4, 7.7, casa9); P('frente 9', 'e', 131.4, 163, 8.45, 12, frente9, cola=1)
P('calcada d1', 'd', 4.6, 9.4, 5.7, 4.2, calcada(4.2, 'ladrilho', CZ), cola=1); P('calcada d2', 'd', 9.4, 59, 5.92, 2.42, calcada(2.42, 'ladrilho', CZ), cola=1); P('calcada d3', 'd', 59, 87, 5.92, 2.42, calcada(2.42, 'concreto', 0x857e73, ((10, 18, -2.4, -.02, 'concreto', 0x9f998e),)), cola=1); P('calcada d4', 'd', 87, 132, 5.92, 2.42, calcada(2.42, 'concreto', 0xa19580, (), 0), cola=1); P('calcada d5', 'd', 132, 163, 5.92, 2.42, calcada(2.42, 'ladrilho', CZ), cola=1)
P('frente 2', 'd', 9.6, 24, 8.35, 3.4, frente2, cola=1); P('patio caminhao', 'd', 24.1, 43, 8.35, 27, patiocam, cola=1); P('reboco 3', 'd', 43.4, 57, 16.4, 13.4, reboco3); P('frente 4d', 'd', 43.2, 58.6, 8.35, 22, frente4d, cola=1)
P('maquinas', 'd', 58.8, 87, 8.35, 22.8, maquinas, cola=1); P('galpao', 'd', 59.2, 84, 31.6, 6.6, galpao); P('estande', 'd', 87.1, 96, 8.35, 4.4, estande); P('canteiro', 'd', 96, 132, 8.35, 21, canteiro_, cola=1)
P('casa 7d', 'd', 133.6, 143.4, 14.0, 11.6, casa7d); P('frente 7d', 'd', 132.1, 144, 8.35, 6, frente7d, cola=1); P('moderna', 'd', 144.9, 158, 14.2, 11.8, moderna); P('frente 8d', 'd', 144.1, 163, 8.35, 17, frente8d, cola=1)
OBRAS = R.obras; q = lambda s, o: [round(float(v), 3) for v in R.A + R.d * s + R.n * o]
OBRAS.append(dict(nome='lado germano', a=q(161.6, -32.4), b=q(161.6, -8.6), L=23.8, D=4, fn=ladogermano, cola=1)); OBRAS.append(dict(nome='empena', a=q(90.62, -9.4), b=q(90.62, -29.9), L=20.5, D=.1, fn=empena))
