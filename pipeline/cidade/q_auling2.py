# Rua Padre Auling entre a Padre Roher/SC-108 (s=0) e a Cônego Bernardo Phillippi (s=81), pelo Street View de junho de 2025 e a vista aérea.
# Lado 'e' = sudoeste (rio), x = s - s0. Lado 'd' = nordeste, x = s1 - s. o = distância do eixo. O chão dos lotes fica nivelado com a calçada (0,19 m).
from leve import *
A_, B_ = (-135, -64), (-196, -118); R = Rua(A_, B_)
TIRA = [[-202.5, -90.9], [-131.4, -94.8], [-139.5, -109.0], [-143.8, -89.7], [-172.6, -62.8], [-167.0, -72.7], [-182.3, -71.9], [-173.6, -125.2], [-166.4, -114.6]]
AZ, VN, CM, VM = 0x2b4f9a, 0x4a2b27, 0xe4dac2, 0xb8342b
SERIF = '/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'
def livre(nome, a, b, D, fn, **k): # obra com a frente em qualquer rumo: a = ponta esquerda e b = direita de quem olha, em (s, o)
    q = lambda t: [round(float(v), 3) for v in R.A + R.d * t[0] + R.n * t[1]]; R.obras.append(dict(nome=nome, a=q(a), b=q(b), L=math.dist(a, b), D=D, fn=fn, **k))
def alto(fn): # obra que segue o chão, erguida até o nível da calçada
    def f(p):
        with p.em(mv(0, .19, 0)): fn(p)
        for s in p.solidos: s[5] = s[5] + .19
    return f
def trecho(p, a, b): # matriz do pedaço de muro que vai de a até b em (x, z); devolve também o comprimento
    return mv(a[0], 0, a[1], math.atan2(-(b[1] - a[1]), b[0] - a[0])), math.dist(a, b)
def poly(p, P, y, mt, c): # chapa deitada de contorno qualquer
    p.mat(mt, c); V = [(x, y, z) for x, z in P]; n = np.cross(np.subtract(V[1], V[0]), np.subtract(V[2], V[0]))[1]; V = V if n > 0 else V[::-1]; p._p(V, [(0, 1, 0)] * len(V), [(v[0], -v[2]) for v in V], [(0, i, i + 1) for i in range(1, len(V) - 1)])
def escuro(p, x, y, w, h, z, sd=3.5): vidro(p, x, x + w, y, y + h, z, 99, 99, sd, 49.5 - w / 2, 49) # vidro sem cortina: vão falso de 99 m
def disco(p, x, y, z, rx, ry, c, n=16): t = np.linspace(0, 2 * math.pi, n + 1)[:-1]; p.mat('liso', c); P = [(x + rx * math.cos(a), y + ry * math.sin(a), z) for a in t]; p._p(P, [(0, 0, 1)] * n, [(0, 0)] * n, [(0, i, i + 1) for i in range(1, n - 1)])
def ferro(p, x, y, w, h, c=0xdcdcd6): # grade de janela em arabesco simples
    def f(): p.mat('liso', c); [p.cx(a - .008, a + .008, 0, h, .06, .076, 0, 'tcb') for a in np.linspace(0, w, max(3, round(w / .16)))]; [p.cx(0, w, b - .01, b + .01, .06, .08, 0, 'ted') for b in (.0, h * .3, h * .7, h)]
    p.peca(('fer', round(w, 2), round(h, 2), c), x, y, 0, f)
def corrimao(p, a, b, y0, y1, h=.95, c=0x5a3026, n=3, passo=1.3, r=.022): # guarda-corpo de cano entre dois pontos, subindo de y0 a y1
    m = max(1, round(math.dist(a, b) / passo)); p.mat('liso', c); q = lambda t, y: (a[0] + (b[0] - a[0]) * t, y0 + (y1 - y0) * t + y, a[1] + (b[1] - a[1]) * t)
    [p.tubo([q(i / m, -.05), q(i / m, h)], r, 5) for i in range(m + 1)]; [p.tubo([q(0, h * k), q(1, h * k)], r * .8, 5) for k in np.linspace(1, .35, n)]
def barras(p, L, y0, y1, c, passo=.13): # guarda-corpo de barras em pé, por módulos
    n = max(1, round(L / 1.6)); w = L / n
    def f(): p.mat('liso', c); p.cx(0, .045, y0, y1, -.022, .022, 0, 'b'); p.cx(0, w, y1 - .04, y1, -.025, .025, 0, 'ed'); p.cx(0, w, y0 + .07, y0 + .1, -.015, .015, 0, 'ed'); [p.cx(q - .01, q + .01, y0 + .1, y1 - .04, -.008, .008, 0, 'tcb') for q in np.arange(passo, w - .04, passo)]; [p.quad((q + .01, y0 + .1, -.008), (q - .01, y0 + .1, -.008), (q - .01, y1 - .04, -.008), (q + .01, y1 - .04, -.008)) for q in np.arange(passo, w - .04, passo)]
    for i in range(n): p.peca(('bar', round(w, 3), y0, y1, c), i * w, 0, 0, f)
def chamine(p, x, z, y0, y1, r=.2): p.mat('zinco', 0xb9bdbf); p.tubo([(x, y0, z), (x, y1, z)], r, 12); p.tubo([(x, y1 + .1, z), (x, y1 + .16, z)], r * 1.7, 12, 0, 1); p.tubo([(x, y1, z), (x, y1 + .1, z)], r * .5, 6)
def tampa(p, x0, x1, z0, z1, y0, y1, fc, forro_, topo=0x8f908c): # laje de beiral: testeira, forro claro e chapa em cima
    p.mat('reboco', fc, 3, 9, 99); p.cx(x0, x1, y0, y1, z0, z1, 0, 'cb'); p.mat('reboco', forro_, 5); p.quad((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1)); p.mat('fibro', topo); p.quad((x0 + .1, y1 - .05, z1 - .1), (x1 - .1, y1 - .05, z1 - .1), (x1 - .1, y1 - .05, z0 + .1), (x0 + .1, y1 - .05, z0 + .1)); p.mat('zinco', 0x8a8c8c); [p.cx(*q, 0, 'b') for q in ((x0 - .02, x1 + .02, y1 - .01, y1 + .03, z1 - .12, z1 + .02), (x0 - .02, x1 + .02, y1 - .01, y1 + .03, z0 - .02, z0 + .12), (x0 - .02, x0 + .12, y1 - .01, y1 + .03, z0, z1), (x1 - .12, x1 + .02, y1 - .01, y1 + .03, z0, z1))]
def malha_(p, L, h, c=0x6f7672): # tela de arame em quadro de cano
    p.mat('liso', c); [p.tubo([(x, .05, 0), (x, h, 0)], .024, 5) for x in (0, L)]; [p.tubo([(0, y, 0), (L, y, 0)], .02, 5) for y in (.08, h)]
    for s in (1, -1): [p.quad(*(((x - .004 * s, .08, 0), (x + .004 * s, .08, 0), (x + .004 * s, h, 0), (x - .004 * s, h, 0)))) for x in np.arange(.12, L, .12)]; [p.quad(*(((0, y - .004, 0), (L, y - .004, 0), (L, y + .004, 0), (0, y + .004, 0)) if s > 0 else ((L, y - .004, 0), (0, y - .004, 0), (0, y + .004, 0), (L, y + .004, 0)))) for y in np.arange(.2, h, .14)]
# ================= lado do rio =================
def cobertura_posto(p): # laje branca do antigo posto: 32 m, forro de réguas creme, luminárias embutidas e pilares claros; à direita o pano cinza do bar
    L, D = p.L, p.D; y0, y1 = 6.15, 7.05; b = 0xdad9d3; p.mat('reboco', b, 9, L, 7.05)
    for q in 'ade':
        with p.lado(q): W = L if q == 'a' else D; n = round(W / 4); [p.quad((W * i / n, y0, 0), (W * (i + 1) / n, y0, 0), (W * (i + 1) / n, y1, 0), (W * i / n, y1, 0), [(W * i / n, y0), (W * (i + 1) / n, y0), (W * (i + 1) / n, y1), (W * i / n, y1)]) for i in range(n)]
    laje(p, 0, L, -D, 0, y1 - .02, 0xaaa79c); p.mat('painel', 0xd9d2bf, 3); p.mat('madeira', 0xded7c4)
    p.quad((0, y0, -D), (L, y0, -D), (L, y0, 0), (0, y0, 0)); p.mat('liso', 0xc3bba6); [p.cx(x - .012, x + .012, y0 - .012, y0, -D, 0, 0, 'c') for x in np.arange(1.0, L, 1.0)]; p.mat('zinco', 0xb7b9b8); [p.cx(*q, y0 - .02, y0 + .04, *z, 0, 'c') for q, z in (((0, L), (-.09, 0)), ((0, .09), (-D, 0)), ((L - .09, L), (-D, 0)))]
    def lum(): p.mat('liso', 0x77736a); p.cx(-.3, .3, -.03, 0, -.3, .3, 0, 'c'); p.mat('luz', 0xe9e2cc); p.quad((-.22, -.031, -.22), (.22, -.031, -.22), (.22, -.031, .22), (-.22, -.031, .22))
    for x in (4.6, 10.4, 16.2, 22.0, 27.8):
        for z in (-2.6, -6.4, -10.0): p.peca(('lum',), x, y0, z, lum)
    p.mat('reboco', 0xe2e1db, 4)
    for x, z in ((5.5, -3.5), (19.2, -3.6), (5.7, -11.6), (18.6, -11.7)): p.cx(x - .17, x + .17, -.3, y0, z - .17, z + .17, 0, 'cb'); solido(p, x - .19, x + .19, z - .19, z + .19, -1, y0)
    p.mat('liso', 0xf0efea); [p.cx(5.5 - .17 + k, 5.5 + .17 + k, 1.25, 1.75, -3.33, -3.32, 0, 't') for k in (0, 13.7)]
    p.mat('liso', 0x1e2022); p.cx(31.2, 31.55, -.3, y0, -7.7, -7.35, 0, 'cb'); solido(p, 31.2, 31.55, -7.7, -7.35, -1, y0)
    # pano lateral do bar: cinza por fora, preto com riscos dourados por dentro, cartaz e remendo de madeira
    z0, z1 = -D, -3.2; p.mat('caiado', 0x868d93); p.quad((L - .02, -.4, z1), (L - .02, -.4, z0), (L - .02, y0, z0), (L - .02, y0, z1)); p.quad((L - .24, -.4, z1), (L - .02, -.4, z1), (L - .02, y0, z1), (L - .24, y0, z1)); p.mat('liso', 0x1d1f21); p.quad((L - .24, -.4, z0), (L - .24, -.4, z1), (L - .24, y0, z1), (L - .24, y0, z0)); solido(p, L - .26, L, z0, z1, -1, y0)
    with p.em(mv(L - .25, 0, z0, -math.pi / 2)): # x cresce para a rua, olhando de dentro do bar
        W = z1 - z0; g = [((1, .3), (3.1, 3.6)), ((3.1, 3.6), (5.0, .3)), ((2.1, 2.0), (4.6, 1.0)), ((5.0, .3), (6.4, 3.2)), ((6.4, 3.2), (8.6, .6)), ((4.2, 1.9), (7.4, 2.0)), ((7.4, 2.0), (8.4, 3.6)), ((.3, 2.6), (2.1, 2.0))]; p.mat('liso', 0xb8923f); [p.tubo([(a, b, .012), (c, d, .012)], .02, 4) for (a, b), (c, d) in g]
    with p.em(mv(L - .02, 0, z1, math.pi / 2)): # face de fora, x cresce para o fundo
        p.mat('liso', 0xeeedea); p.cx(2.4, 4.1, 2.6, 4.7, 0, .03, 0, 't'); p.mat('liso', VM); p.cx(2.5, 4.0, 4.4, 4.62, .03, .036, 0, 't'); p.mat('liso', 0x2a2c30); p.cx(2.55, 3.95, 3.65, 4.1, .03, .036, 0, 't'); recado(p, 2.6, 3.9, 2.75, 3.5, .03, 0x7b7f84, 5); p.mat('madeira', 0x9a7350); p.cx(4.6, 5.9, .15, 1.75, 0, .05, 0, 't'); p.mat('madeira', 0x6b4a34); p.cx(4.5, 6.0, 1.75, 1.85, 0, .07, 0, 't'); p.mat('alu', 0xc9cbca); p.cx(1.6, 1.85, 1.2, 1.5, 0, .06, 0, 't')
def sorvetes(p): # sobrado branco atrás da laje: frente de azulejo sob a cobertura, quiosque vermelho na ponta, varanda e toldos para a SC-108
    L, D = p.L, p.D; z = 0xd8d5ca; b = 0xe8e7e3; H = 7.2; am = 0xe0b02c; xk = 4.1
    # frente, x = s - 11,6
    parede(p, xk, L, p.low, H, z, [dict(t='h', x=4.8, y=.02, w=1.75, h=2.25, d=.12), dict(t='h', x=7.3, y=.35, w=4.5, h=2.15, d=.2), J(8.6, 4.5, 2.1, 1.1, n=4, cq=0xd4d6d6, fino=1), J(13.6, 4.5, 2.0, 1.1, n=3, cq=0xd4d6d6, fino=1), V_(13.1, .55, 2.6, 1.95, n=4, cq=PR, ramo=3), dict(t='p', x=16.0, y=.02, w=.95, h=2.3, pc=0xc6c8c4)], suj=.4)
    escuro(p, 7.3, .35, 4.5, 2.15, -.18); p.mat('liso', PR); [p.cx(x, x + .05, .35, 2.5, -.18, -.1, 0, 'tcb') for x in (7.3, 8.95, 10.35, 11.75)]; p.mat('liso', 0xc9c6bd); p.cx(9.0, 11.75, .35, 1.2, -.17, -.12, 0, 't')
    p.mat('liso', 0xb3b0a5); fora = lambda x, y: y > 3.2 and not (8.5 < x < 10.8 or 13.5 < x < 15.7) or y < 3.2 and (x < 4.8 or 6.6 < x < 6.8 or 12.9 > x > 12.4 or x > 17)
    [p.quad((x - .006, a, .006), (x + .006, a, .006), (x + .006, c, .006), (x - .006, c, .006)) for x in np.arange(xk + .35, L, .35) for a, c in ((0, 3.2), (3.2, 6.15)) if fora(x, (a + c) / 2)]; [p.quad((a, y - .006, .006), (c, y - .006, .006), (c, y + .006, .006), (a, y + .006, .006)) for y in np.arange(.35, 6.1, .35) for a, c in (((xk, 8.5), (10.75, 13.5), (15.7, L)) if 4.4 < y < 5.7 else ((xk, L),) if y > 3.2 else ((xk, 4.75), (17.0, L)))]
    p.mat('madeira', 0x1f2d27); p.quad((4.8, .02, -.11), (6.55, .02, -.11), (6.55, 2.27, -.11), (4.8, 2.27, -.11)); p.mat('liso', 0x33443c); p.cx(5.66, 5.69, .02, 2.27, -.11, -.09, 0, 't')
    p.mat('liso', 0xc9483a); [p.cx(*q, 0, .1, 0, 't') for q in ((6.75, 7.3, 0, 3.2), (11.8, 12.35, 0, 3.2), (7.3, 11.8, 2.5, 3.2), (7.3, 9.0, 0, .35), (9.0, 11.8, 0, .35))]; recado(p, 10.4, 11.9, 2.7, 3.0, .1, 0xf1e6de, 2); p.mat('liso', 0xe05a48); p.cx(9.2, 11.75, 1.25, 1.33, -.1, .04, 0, 't')
    disco(p, 9.35, 3.3, .13, .58, .58, 0xb7342c, 20); disco(p, 9.35, 3.3, .14, .5, .5, 0xe9e4da, 20); disco(p, 9.35, 3.3, .15, .34, .34, 0x2a2a2c, 16); p.mat('liso', 0xe9e4da); [p.cx(9.35 + a, 9.35 + a + .07, 3.12, 3.48, .15, .158, 0, 't') for a in (-.16, -.035, .09)]
    p.mat('reboco', 0xe2e1db); p.cx(12.45, 12.85, -.3, 6.1, 0, .25, 0, 'tcb'); p.mat('liso', 0x25282a); p.cx(13.1, 15.6, 2.95, 3.65, 0, .04, 0, 't'); p.mat('liso', 0x6d8a4a); p.cx(13.25, 14.3, 3.05, 3.5, .04, .046, 0, 't'); recado(p, 14.5, 15.5, 3.1, 3.5, .04)
    def banco(): p.mat('liso', 0xdedcd4); [p.cx(0, 2.4, y, y + .05, *q, 0) for y, q in ((.42, (.05, .2)), (.42, (.24, .4)), (.62, (.0, .04)), (.8, (.0, .04)))]; [p.cx(x, x + .05, 0, .82, .0, .06, 0, 'b') for x in (.15, 2.2)]; [p.cx(x, x + .05, 0, .42, .34, .39, 0, 'b') for x in (.15, 2.2)]
    p.peca(('banco',), 13.2, 0, .35, banco); solido(p, 13.2, 15.6, .35, .75, -1, .8)
    # quiosque vermelho: guichê preto de moldura amarela e o cartaz de casquinhas
    parede(p, 0, xk, p.low, 3.75, 0xc23a2c, [dict(t='h', x=.55, y=1.45, w=1.15, h=1.5, d=.2)], mat='caiado', suj=.3); p.mat('liso', 0x17181a); p.quad((.55, 1.45, -.19), (1.7, 1.45, -.19), (1.7, 2.95, -.19), (.55, 2.95, -.19)); p.mat('liso', am); [p.cx(*q, 0, .05, 0, 't') for q in ((.43, .55, 1.33, 3.07), (1.7, 1.82, 1.33, 3.07), (.55, 1.7, 2.95, 3.07), (.55, 1.7, 1.33, 1.45))]
    p.mat('liso', 0xe07a2e); P = [(2.05, .5), (3.95, .3), (3.95, 2.3), (3.5, 2.75), (2.6, 2.5), (2.1, 1.7)]; p._p([(x, y, .02) for x, y in P], [(0, 0, 1)] * 6, P, [(0, i, i + 1) for i in range(1, 5)])
    for x, y, c in ((2.6, 1.15, 0xf0e2c8), (3.05, 1.35, 0x6b3a26), (3.5, 1.2, 0xf3c9c4)): p.mat('liso', 0xc98f4c); p._p([(x - .16, y, .035), (x + .16, y, .035), (x, y - .62, .035)], [(0, 0, 1)] * 3, [(0, 0)] * 3, [(1, 0, 2)]); disco(p, x, y + .14, .04, .2, .24, c, 12)
    recado(p, .6, 3.6, 3.12, 3.6, .01, am, 2); p.mat('liso', 0x23262a); p.cx(-.3, xk + .1, .82, .9, .5, 1.0, 0); [p.cx(x, x + .06, 0, .82, *q, 0, 'cb') for x in (-.2, 1.9, 3.9) for q in ((.52, .58), (.9, .96))]; solido(p, -.3, xk + .1, .5, 1.0, -1, .9)
    parede(p, 1.9, xk, 3.75, H, z, [dict(t='l', x=2.6, y=5.1, w=.6, h=.5, cq=0x5c5e5e)], mat='pastilha', base=0, suj=.5)
    # lado da SC-108: x cresce do fundo para a rua
    with p.lado('e'):
        W = D; v = 1.9
        parede(p, 0, W, p.low, 3.75, b, [dict(t='h', x=5.4, y=.02, w=2.6, h=2.55, d=.5), dict(t='h', x=10.4, y=1.3, w=2.5, h=1.35, d=.2), V_(1.2, .5, 2.4, 2.1, n=2, cq=PR, ramo=2)], suj=.4)
        p.mat('liso', 0x15171a); p.quad((5.4, 0, -.5), (8, 0, -.5), (8, 2.57, -.5), (5.4, 2.57, -.5)); p.quad((10.4, 1.3, -.19), (12.9, 1.3, -.19), (12.9, 2.65, -.19), (10.4, 2.65, -.19)); p.mat('liso', 0x2c3033); [p.cx(x, x + .04, .02, 2.55, -.42, -.38, 0, 'tcb') for x in np.linspace(5.45, 7.9, 9)]; [p.cx(5.4, 8, y, y + .05, -.43, -.37, 0, 'ted') for y in (.1, 1.2, 2.4)]
        p.mat('liso', am); [p.cx(*q, 0, .05, 0, 't') for q in ((10.25, 10.4, 1.15, 2.8), (12.9, 13.05, 1.15, 2.8), (10.4, 12.9, 2.65, 2.8), (10.4, 12.9, 1.15, 1.3))]; p.mat('liso', VM)
        [p.cx(x, x + w, -.4, 3.0, 0, .14, 0, 'tcb') for x, w in ((4.2, .45), (8.3, .4), (8.85, .4), (9.4, .4))]; p.cx(4.2, W, 3.0, 3.75, 0, .16, 0, 't'); p.mat('liso', 0xe2682f); p.cx(10.2, W - .1, .12, 1.05, 0, .03, 0, 't'); disco(p, 12.4, .62, .04, .42, .3, 0xf0e2c8, 14); texto(p, 'SORVETES', 11.4, 3.2, .34, .16, 0xf4efe6, larg=2.7); recado(p, 5.3, 7.7, 3.2, 3.55, .16, 0xf4efe6, 1)
        for x0, x1 in ((4.9, 8.3), (8.7, 12.4)): p.mat('liso', 0x7d3b40); A0, A1 = (3.0, .16), (2.45, 1.55); p.quad((x0, A1[0], A1[1]), (x1, A1[0], A1[1]), (x1, A0[0], A0[1]), (x0, A0[0], A0[1])); p.quad((x1, A1[0] - .01, A1[1]), (x0, A1[0] - .01, A1[1]), (x0, A0[0] - .01, A0[1]), (x1, A0[0] - .01, A0[1])); p.cx(x0, x1, 2.27, 2.45, 1.53, 1.56, 0, 'c')
        # varanda de cima, recuada, com pilares e guarda-corpo branco
        with p.em(mv(0, 0, -v)): parede(p, 4.2, W, 3.75, H, b, [J(5.4, 4.7, 1.9, 1.3, n=2, cq=0x8a8d8f, fino=1), P_(9.2, .9, 2.1, pc=0x8d8f8f) | dict(y=3.8), J(11.0, 4.7, 1.6, 1.3, n=2, cq=0x8a8d8f, fino=1)], base=0, suj=.3)
        parede(p, 0, 4.2, 3.75, H, b, [J(1.2, 4.8, 1.6, 1.2, n=2, fino=1)], base=0, suj=.4); p.quad((4.2, 3.75, 0), (4.2, 3.75, -v), (4.2, H, -v), (4.2, H, 0)); p.mat('ladrilho', 0xb9a99a); p.quad((4.2, 3.78, 0), (W, 3.78, 0), (W, 3.78, -v), (4.2, 3.78, -v)); p.mat('reboco', b); [p.cx(x, x + .3, 3.75, 6.35, -.3, 0, 0, 'cb') for x in (4.2, 9.0, W - .3)]; p.cx(4.2, W, 6.35, H, -.3, 0, 0, '')
        with p.em(mv(4.5, 0, -.15)): barras(p, W - 4.8, 3.8, 4.75, BR)
    with p.em(mv(0, 0, -.15)): barras(p, 1.9, 3.8, 4.75, BR)
    p.mat('reboco', b); p.cx(0, 1.9, 6.35, H, -.3, 0, 0, '')
    with p.lado('f'): parede(p, 0, L, p.low, H, 0xdedcd5, [J(x, y, 1.5, 1.2, n=2, fino=1) for x in (1.5, 6, 11, 15) for y in (1.1, 4.7)])
    with p.lado('d'): parede(p, 0, D, 5.5, H, 0xdedcd5, [], base=0)
    quatro_aguas(p, 0, L, -D, 0, H + .15, 2.1, .35, 0x64716a); solido(p, 0, L, -D, 0, -1, H)
def placahora(p): # totem oval vermelho da sorveteria na calçada da SC-108
    p.mat('liso', 0x2a2d30); p.tubo([(1.2, -.3, 0), (1.2, 3.4, 0)], .06, 8); p.mat('liso', 0xb42b22)
    for s in (0, math.pi):
        with p.em(mv(0 if not s else 2.4, 0, 0, s)): disco(p, 1.2, 3.0, .07, 1.2, .5, 0xe8c23a, 24); disco(p, 1.2, 3.0, .08, 1.13, .44, 0xc22a22, 24); texto(p, 'Hora', 1.35, 2.86, .32, .08, 0xf2cf3e, larg=1.0)
    solido(p, 1.1, 1.3, -.1, .1, -1, 3.4)
def bar(p): # bar preto na ponta da laje: parede escura, caixa do letreiro com emblema vermelho (dizeres ilegíveis), corpo claro atrás
    L, D = p.L, p.D; pt = 0x1f2224; H = 7.0
    parede(p, 0, L, p.low, H, pt, [dict(t='v', x=4.6, y=.02, w=2.3, h=2.5, n=2, pf=1, cq=0xa8352c, ramo=2), J(1.4, 4.2, .7, .5, n=1, cq=0x8a8d8f, fino=1)], mat='caiado', suj=.2); p.mat('liso', 0x2b2f35); p.cx(3.4, 6.6, 3.0, 4.6, .05, .3, 0, 't'); disco(p, 5.0, 4.0, .31, .36, .36, 0xb2342c, 6); p.mat('liso', 0x2b2f35); [p.cx(5.0 + k, 5.0 + k + .06, 3.78, 4.22, .31, .318, 0, 't') for k in (-.16, .1)]; recado(p, 3.7, 6.4, 3.12, 3.5, .3, 0xd9d6cf, 1)
    p.mat('liso', VM); p.cx(4.4, 7.1, 1.15, 1.27, .0, .06, 0, 't'); p.mat('alu', 0xdfe0dc); p.cx(.55, 1.15, 2.5, 2.95, 0, .3, 0, 't')
    for q, W in (('d', D), ('e', D), ('f', L)):
        with p.lado(q): parede(p, 0, W, p.low, 6.1, 0xd9d6cc, [] if q != 'f' else [P_(2, 1), J(4.4, 1.2, 1.6, 1.1, n=2, fino=1)], suj=.8)
    platibanda(p, 0, L, -D, -.05, 6.0, .45, 0xd9d6cc, laje=0xb5b0a2); p.mat('caiado', pt); p.quad((L, 6.0, -.06), (0, 6.0, -.06), (0, H, -.06), (L, H, -.06)); split(p, 2.2, 6.05, -6, 1); solido(p, 0, L, -D, 0, -1, 6.4)
def deque(p): # cercado de madeira avermelhada do bar, com esteios, travessa em cima e a passagem de piso verde; canto esquerdo em diagonal (captura s=24)
    m, m2 = 0x684034, 0x54342a; pts = [((3.3, -10.9), (0, 0)), ((0, 0), (3.4, 0)), ((4.7, 0), (8.4, 0)), ((8.4, 0), (8.4, -2.5))]
    poly(p, [(0, .0), (8.5, .0), (8.5, -11.2), (3.3, -11.2)], .03, 'madeira', 0x6b4a3a); poly(p, [(3.4, .25), (4.7, .25), (4.7, -6), (3.4, -6)], .05, 'grama', 0xffffff)
    for k, (a, b) in enumerate(pts):
        M, W = trecho(p, a, b); n = max(1, round(W / 1.75)); w = W / n
        with p.em(M):
            for i in range(n):
                def f():
                    for y in range(6): p.mat('madeira', [m, m2, 0x70463a][y % 3]); p.cx(0, w, .03 + y * .175, .03 + y * .175 + .165, -.035, .035, 0, 'ed')
                    p.mat('madeira', 0x5c3a2e); p.cx(-.01, w + .01, 1.08, 1.14, -.09, .09, 0, 'ed')
                p.peca(('tab', round(w, 3)), i * w, 0, 0, f)
            p.mat('madeira', 0x5c3a2e); [p.cx(x - .06, x + .06, -.2, 2.72, -.06, .06, 0, 'b') for x in np.linspace(0, W, n + 1)]; p.cx(-.08, W + .08, 2.72, 2.86, -.07, .07); [p.tubo([(x, 2.3, 0), (x + s * .38, 2.72, 0)], .035, 4) for x, s in ((0, 1), (W, -1))]
        c, s = (b[0] - a[0]) / W, (b[1] - a[1]) / W; q = max(1, round(W / .8)) if k == 0 else 1
        for i in range(q): x0, x1 = sorted((a[0] + c * W * i / q, a[0] + c * W * (i + 1) / q)); z0, z1 = sorted((a[1] + s * W * i / q, a[1] + s * W * (i + 1) / q)); solido(p, x0 - .06, x1 + .06, z0 - .06, z1 + .06, -1, 1.2)
    p.mat('madeira', 0x5c3a2e); p.cx(3.4, 4.7, 2.72, 2.86, -.07, .07, 0, 'ed'); planta(p, 'vasorafis', 2.6, -4.6, 1.1); planta(p, 'vasocapim', 5.6, -2.2, 1.0)
    def mesa(): p.mat('madeira', 0x4a3328); p.cx(-.4, .4, .72, .77, -.4, .4); p.mat('liso', 0x222426); p.cx(-.04, .04, 0, .72, -.04, .04, 0, 'cb'); p.cx(-.25, .25, .03, .06, -.25, .25, 0, 'b')
    for x, z in ((6.9, -1.7), (5.6, -4.6)): p.peca(('mesa',), x, .03, z, mesa); solido(p, x - .4, x + .4, z - .4, z + .4, -1, .8)
def oficina(p): # lavação e oficina: boca alta aberta, faixa azul-escura de ponta a ponta em cima (dizeres pequenos demais), telhado de fibrocimento
    L, D = p.L, p.D; b = 0xdfded8; H = 5.75
    parede(p, 0, L, p.low, H, b, [dict(t='o', x=.45, y=.02, w=L - .75, h=4.2, d=9.5, fc=0x7c7971, piso=0x5a4c3e, vs=[P_(3.2, .9, 2.1, pc=0x5c5f62), J(.8, 2.6, 1.4, .9, n=2, cq=0x777b7d, fino=1)])], suj=.8); p.mat('liso', 0x25304a); p.cx(0, L, 4.42, 5.72, 0, .08, 0, 't'); p.mat('liso', 0x3e4a78); P = [(1.7, 4.45), (4.2, 4.45), (3.6, 5.3), (2.4, 5.6)]; p._p([(x, y, .086) for x, y in P], [(0, 0, 1)] * 4, P, [(0, 1, 2), (0, 2, 3)])
    P = [(.25, 5.2), (.8, 4.6), (1.35, 5.2), (1.25, 5.5), (.8, 5.6), (.35, 5.5)]; p.mat('liso', 0x9fd0c9); p._p([(x, y, .09) for x, y in P], [(0, 0, 1)] * 6, P, [(0, i, i + 1) for i in range(1, 5)]); p.mat('liso', 0x25304a); p.cx(.45, 1.15, 5.05, 5.35, .09, .096, 0, 't'); recado(p, 1.6, 3.2, 4.6, 5.6, .08, 0xe6e8ea, 6); p.mat('liso', 0xe6e8ea); p.cx(4.0, 5.2, 5.2, 5.5, .08, .086, 0, 't')
    with p.lado('d'): parede(p, 0, D, p.low, H - .5, b, [J(3, 2.4, 1.4, 1, n=2, fino=1)], suj=.9)
    with p.lado('e'): parede(p, 0, D, p.low, H - .5, b, [])
    with p.lado('f'): parede(p, 0, L, p.low, H - .5, b, [])
    telha(p, (-.1, H - .55, .0), (L + .15, H - .55, .0), (L + .15, H - .1, -D - .2), (-.1, H - .1, -D - .2), 0xb3b0a4, 'fibro'); split(p, 1.2, 5.75, -.2, 1); p.mat('liso', 0x9a3a26); p.cx(3.6, 4.5, .02, 1.5, -8.6, -8.0); p.mat('liso', 0x3a4048); p.cx(.6, 1.2, .02, 1.0, -6.5, -4.5); p.mat('madeira', 0x6b5038); p.cx(.55, 1.3, 1.0, 1.06, -6.6, -4.4)
    solido(p, 0, .45, -9.5, 0, -1, H); solido(p, L - .3, L, -9.5, 0, -1, H); solido(p, 0, L, -D, -9.5, -1, H); solido(p, .5, 1.3, -6.6, -4.4, -1, 1.1); solido(p, 3.6, 4.5, -8.6, -8.0, -1, 1.5); solido(p, .45, L - .3, -9.5, 0, 4.25, H)
def telheiro(p): # cobertura de tesouras de ferro ao lado da oficina
    L, D = p.L, p.D; c = 0x4a453f; telha(p, (0, 3.95, 0), (L, 3.75, 0), (L, 4.15, -D), (0, 4.35, -D), 0xa9a597, 'fibro'); telha(p, (0, 4.3, -D), (L, 4.1, -D), (L, 3.7, 0), (0, 3.9, 0), 0x8b877b, 'fibro')
    for z in (-.15, -D / 2, -D + .15):
        k = -z * .4 / D; p.mat('liso', c); a, b = (0, 3.82 + k), (L, 3.62 + k); n = 8; p.tubo([(a[0], a[1], z), (b[0], b[1], z)], .035, 4); p.tubo([(a[0], a[1] - .38, z), (b[0], b[1] - .38, z)], .03, 4)
        for i in range(n): x0, x1 = L * i / n, L * (i + 1) / n; y = lambda x: 3.82 + k - .2 * x / L; p.tubo([(x0, y(x0) - (.38 if i % 2 else 0), z), (x1, y(x1) - (0 if i % 2 else .38), z)], .014, 4)
        for x in (.1, L - .15): p.cx(x - .07, x + .07, -.4, 3.75 + k - .2 * x / L, z - .07, z + .07, 0, 'cb'); solido(p, x - .09, x + .09, z - .09, z + .09, -1, 3.8)
    pneu(p, 1.2, .12, .8, 0x26282a, .3); p.mat('liso', 0x2b6cb0); p.tubo([(.5, 0, -.8), (.5, .85, -.8)], .28, 12, 0, 1); p.mat('liso', 0x3a6a4a); p.tubo([(.55, 0, -1.6), (.55, .8, -1.6)], .26, 12, 0, 1); solido(p, .2, .85, -1.9, -.5, -1, .9)
def patioposto(p): # piso de cimento do posto e da oficina, juntas, demarcação amarela gasta e mancha de óleo; x = s - 7,3
    L = p.L; e = .19; T = lambda *q, y=0, c=0x9b978d, mt='concreto', ps=3.4: tapete(p, *q, mt, c, y + .012, ps, 5)
    T(-1.4, 0, -25, 0, c=0xa29e94, ps=1.4); T(0, 30.6, -10.4, 0, c=0xa29e94, ps=1.8); T(4.3, 30.6, -10.4, -3.0, y=.006, c=0x7d7a73); T(30.6, L, -28.8, 0, c=0xa8a397); T(0, 4.3, -25, -10.4, c=0xa29e94, ps=1.8)
    p.mat('concreto', 0xa09b90) # espelho do piso na beira da SC-108 e da calçada: desce até o chão, porque o terreno cai na esquina
    for i in range(25): z = -i; p.quad((-1.4, -.6, z - 1), (-1.4, -.6, z), (-1.4, .012, z), (-1.4, .012, z - 1))
    for i in range(18): x = -1.4 + i * 1.8; p.quad((x, -.6, 0), (x + 1.8, -.6, 0), (x + 1.8, .012, 0), (x, .012, 0))
    p.quad((4.3, -.6, -25), (-1.4, -.6, -25), (-1.4, .012, -25), (4.3, .012, -25))
    p.mat('liso', 0xc09a35)
    for x0, x1, z in ((.4, 6.0, -1.0), (8.6, 14.2, -1.0), (15.6, 20.4, -1.0)): p.cx(x0, x1, .02, .024, z, z + .09, 0, 'tedb'); p.cx(x1 - .09, x1, .02, .024, z - 2.4, z, 0, 'tedb')
    p.mat('borracha', 0x4a4842)
    for z in (-3.0, .0): p.cx(0, 30.4, .018, .022, z - .02, z + .02, 0, 'tedb')
    for x in np.arange(33.4, L, 4.2): p.cx(x - .012, x + .012, .016, .02, -28, 0, 0, 'tedb')
    for x, z, r, s in ((34.6, -7.6, 1.6, 1), (40.5, -10.2, 1.1, 2), (47.2, -14, .9, 3), (20.6, -5.2, 1.0, 4)): g = np.random.default_rng(s); poly(p, [(x + r * k * math.cos(a), z + r * .7 * k * math.sin(a)) for a, k in zip(np.arange(9) * .698, g.uniform(.7, 1.15, 9))], .025, 'concreto', 0x7a756b)
def corrente(p): # quatro moirões finos com corrente e a plaquinha escura
    X = (0, .35, 4.5, 9.0, 12.6); p.mat('zinco', 0x8f938f); [p.tubo([(x, -.3, 0), (x + (.03 if i % 2 else -.03), .95, 0)], .028, 6, 0, 1) for i, x in enumerate(X)]; p.mat('liso', 0x9b9a92)
    for a, b in zip(X[1:], X[2:]): p.tubo([(a + (b - a) * t, .88 - .28 * 4 * t * (1 - t), 0) for t in np.linspace(0, 1, 7)], .012, 4)
    p.mat('liso', 0x2a2730); p.cx(5.0, 6.1, .48, .82, .015, .035); solido(p, 0, X[-1], -.06, .06, -1, .9)
def murocasa(p): # muro caiado e manchado que separa o pátio da oficina da casa bege; x cresce para o fundo
    L = p.L; mureta(p, 5.6, L, 2.9, 0xd9d8d2, 'casca', passo=3); mureta(p, 0, 5.6, .75, 0xc4bba9, 'casca'); grade_(p, 0, 5.6, .8, 1.75, 0xefefec, -.07, 9, 'v', 1.8); vidros_(p, 0, 5.6, 1.86, -.075); solido(p, 0, 5.6, -.2, 0, -1, 1.7); solido(p, 5.6, L, -.2, 0, -1, 2.9)
def vidros_(p, x0, x1, w, z): # vidro incolor entre os montantes: só um friso e um véu azulado estreito, o resto é aberto
    n = round((x1 - x0) / w); w = (x1 - x0) / n; p.mat('tijovidro', 0xcfe0de)
    for i in range(n): a = x0 + i * w; [p.cx(a + .06, a + w - .06, y, y + .012, z - .006, z + .006, 0, 'ed') for y in (.92, 1.66)]
def canteirolado(p): # nesga de terra com cano branco de PVC no meio-fio e duas palmeiras
    poly(p, [(0, 0), (2.4, .3), (2.4, -5.6), (1.2, -5.6)], .22, 'concreto', 0x7d6d58); p.mat('liso', 0xe2e1da); p.tubo([(-.1, .24, .05), (2.3, .24, .4)], .1, 8); p.tubo([(-.1, .24, .05), (1.1, .24, -5.6)], .1, 8)
    t = np.linspace(0, 2 * math.pi, 13)[:-1]; poly(p, [(-.4 + 1.0 * math.cos(a), -1.2 + .8 * math.sin(a)) for a in t], .215, 'casca', 0x7a4a34); planta(p, 'jeriva', 1.3, -1.3, .5, 1); planta(p, 'jeriva', 1.9, -4.7, .66, 1); planta(p, 'azaleia', 2.0, -2.9, .8)
def casabege(p): # casa térrea creme-rosada de vários telhados claros, varanda à esquerda, janelas brancas
    L, D = p.L, p.D; c = 0xd9ba9b; t = 0xe2d4b4; b = 0xeeece6; j = lambda x, y=.95, w=1.5, h=1.25, n=2: J(x, y, w, h, n=n, cq=b, fino=1)
    p.mat('concreto', 0xb5a690); p.cx(-.3, L + .3, -1.4, .06, -D, .5, 0, 'b')
    corpo(p, 0, L, -D, -4.6, 3.1, c, [P_(1.0, 1.0, 2.2, pc=0xe9e6de), j(3.3)], [j(4), j(8)], [j(2.5), j(6.5), j(10.5)], [j(3), j(8)], suj=.4)
    corpo(p, 6.0, L - .8, -4.7, 0, 3.1, c, [j(1.1, .95, 1.35), j(3.6, .5, .8, 1.7, 1), J(5.3, .95, 1.6, 1.25, n=2, cq=b, fino=1)], [j(1.4)], [j(1.6, .5, .6, 1.8, 1)], suj=.4)
    p.mat('reboco', c); [p.cx(x, x + .26, -.3, 2.95, -.9, -.64, 0, 'cb') for x in (.1, 3.0)]; [solido(p, x, x + .26, -.9, -.64, -1, 3) for x in (.1, 3.0)]; p.mat('ladrilho', 0xb59a80); p.quad((0, .07, -.5), (6, .07, -.5), (6, .07, -4.6), (0, .07, -4.6))
    F = 'fibro'; quatro_aguas(p, 0, L, -D, -4.4, 3.15, 2.15, .7, t, F, 0xe6dccb); quatro_aguas(p, 6.0, L - .8, -9.5, 0, 3.2, 1.75, .8, t, F, 0xe6dccb)
    telha(p, (-.6, 2.95, -.4), (6.0, 2.95, -.4), (6.0, 3.9, -5.6), (-.6, 3.9, -5.6), t, F); p.mat('madeira', 0xe6dccb); p.cx(-.6, 6.0, 2.78, 2.95, -.5, -.42); p.quad((-.6, 2.86, -5), (6, 2.86, -5), (6, 2.86, -.5), (-.6, 2.86, -.5)); p.mat('madeira', 0xb39a78)
    p.mat('liso', 0x5b7a44); p.tubo([(1.5 + .24 * math.cos(a), 1.65 + .24 * math.sin(a), -4.5) for a in np.linspace(0, 2 * math.pi, 11)], .05, 5); arandela(p, 9.9, 2.2); solido(p, 0, L, -D, -4.6, -1, 3.3); solido(p, 6, L - .8, -4.7, 0, -1, 3.3)
def frentecasa(p): # portão branco de réguas e vidro, mureta creme com quadros de vidro, jardim de pedras, duas palmeiras cheias
    L = p.L; b = 0xf0f0ec; c = 0xd9ba9b; p.mat('liso', b); p.cx(-.2, .05, -.3, 1.95, -.15, .1, 0, 'b')
    def reg(): p.mat('liso', b); p.cx(0, .075, 0, .74, 0, .03, 0, 'tb')
    p.mat('liso', b); [p.cx(*q, -.06, 0, 0, '') for q in ((.1, .18, .06, 1.82), (4.42, 4.5, .06, 1.82), (2.3, 2.38, .9, 1.76), (.18, 4.42, .06, .14), (.18, 4.42, .86, .94), (.18, 4.42, 1.74, 1.82))]; p.cx(.18, 4.42, .14, .86, -.05, -.02, 0, ''); [p.peca(('reg',), x, .13, -.02, reg) for x in np.arange(.22, 4.36, .135)]; vidros_(p, .15, 4.45, 2.1, -.03)
    mureta(p, 4.6, L, .72, c, capa=0xe9e2d2); grade_(p, 4.6, L, .78, 1.75, b, -.07, 9, 'v', 2.05, .012); vidros_(p, 4.6, L, 2.05, -.07); solido(p, -.2, L, -.2, .05, -1, 1.75)
    tapete(p, 0, 4.6, -7.2, -.1, 'ladrilho', 0xb9a78f, .02, 2.6); tapete(p, 4.6, L, -6.2, -.16, 'grama', 0xffffff, .03, 3); tapete(p, 6.2, 9.0, -6.2, -1.0, 'concreto', 0xcfc6b2, .05, 2.8)
    r = np.random.default_rng(3); p.mat('concreto', 0xb7aa96)
    for x, z in ((3.9, -2.6), (4.9, -3.0), (5.6, -2.0), (10.6, -2.6), (13.3, -3.2)): a = float(r.uniform(.25, .5)); p.cx(x, x + a * 1.6, 0, a, z, z + a, 0, 'b')
    planta(p, 'palm', 7.7, -2.0, .68, 1); planta(p, 'palm', 12.3, -2.1, .7, 1); canteiro(p, 4.9, 7.2, -1.6, -.7, 4, 41, .1); canteiro(p, 9.2, L - .4, -1.5, -.6, 7, 42, .1); planta(p, 'vasorafis', 2.6, -6.6, 1.2); planta(p, 'buxinho', 9.9, -3.6, 1.2); planta(p, 'buxinho', 14.4, -4.2, 1.4)
def fundoverde(p): # mata e palmeiras do fundo do pátio, já na descida do rio
    L = p.L; tapete(p, 0, L, -9, 0, 'grama', 0xffffff, .2, 4)
    for t, x, z, s in (('jeriva', 13.6, -1.6, 1.0), ('jeriva', 18.0, -.9, 1.12), ('mata2', 2.5, -5, .7), ('mata2', 8, -5.5, .75), ('mata', 13, -7, .62), ('mata2', 20.5, -4.5, .85), ('bana', 10.5, -1.6, 1.1), ('bana', 15.6, -2.2, 1.0), ('ligustro', 6, -1.6, .9), ('ligustro', 21.2, -1.4, .9)): planta(p, t, x, z, s, 1)
# ================= lado da cidade =================
def pizzaria(p): # salão de chapa preta da Vila: esquina com duas águas de telha metálica cinza, cortina de plástico, faixa Pizzaria e totem
    L, D = p.L, p.D; k = 0x1b1c1d; tl = 0x85837f; yb, yc, m = 2.62, 4.25, 4.7; b = .35
    def bloco(W, n, porta=None):
        w = W / n
        def f():
            p.mat('liso', k); p.cx(0, w, -.3, 1.2, -.05, 0, 0, 'tedb'); [p.cx(x, x + .05, 0, 1.17, 0, .03, 0, 'tcb') for x in np.arange(.04, w, .2)]; p.mat('liso', 0x5a2f28); p.cx(0, w, 1.18, 1.24, -.06, .045, 0, 'edb'); p.mat('liso', 0x26282a); [p.cx(*q, -.05, .03, 0, 't') for q in ((0, .09, 1.24, yb), (.09, w, 1.24, 1.36), (.09, w, yb - .2, yb))]
        for i in range(n):
            if i == porta: continue
            p.peca(('blc', round(w, 3)), i * w, 0, 0, f); q = (i * 7 + n) % 5; escuro(p, i * w + .09, 1.36, w - .09, yb - 1.56, -.02, (10.5, 36.5, 7.5, 46.5, 59.5)[i % 5]) if q else (p.mat('liso', 0x4a504e), p.quad((i * w + .09, 1.36, -.02), (i * w + w, 1.36, -.02), (i * w + w, yb - .2, -.02), (i * w + .09, yb - .2, -.02)))
    n = 10; w = L / n; bloco(L, n, 3); p.mat('liso', 0x0f1011); p.quad((3 * w, 0, -.6), (4 * w, 0, -.6), (4 * w, yb, -.6), (3 * w, yb, -.6)); p.mat('liso', k); [p.cx(x, x + .09, 0, yb, -.6, .03, 0, 'b') for x in (3 * w - .02, 4 * w - .02)]; p.cx(3 * w, 4 * w, yb - .2, yb, -.05, .03, 0, 't')
    p.mat('madeira', 0x4a3026); [p.cx(2 * w + .2, 3 * w, .02 + y * .19, .19 + y * .19, .03, .07, 0, 't') for y in range(6)]
    with p.lado('d'): bloco(D, 7)
    for q, W in (('e', D), ('f', L)):
        with p.lado(q): p.mat('caiado', 0x2a2c2d); p.quad((0, -1, 0), (W, -1, 0), (W, yb, 0), (0, yb, 0))
    # telhado em L: água da Auling, água da Roher e as duas de dentro
    T = lambda *q: telha(p, *q, tl, 'fibro'); y0 = yb - .03; T((-.1, y0, b), (L + b, y0, b), (L - m, yc, -m), (-.1, yc, -m)); T((L + b, y0, b), (L + b, y0, -D - .1), (L - m, yc, -D - .1), (L - m, yc, -m)); T((L - 2 * m, 3.1, -2 * m), (-.1, 3.1, -2 * m), (-.1, yc, -m), (L - m, yc, -m)); T((L - 2 * m, 3.1, -D - .1), (L - 2 * m, 3.1, -2 * m), (L - m, yc, -m), (L - m, yc, -D - .1)); laje(p, 0, L - 2 * m, -D, -2 * m, 3.05, 0x77756f)
    p.mat('caiado', 0x2a2c2d); p._p([(0, yb, 0), (0, yb, -2 * m), (0, yc - .04, -m)], [(-1, 0, 0)] * 3, [(0, 0)] * 3, [(0, 2, 1)]); p.quad((0, yb, -D), (0, yb, -2 * m), (0, 3.05, -2 * m), (0, 3.05, -D)) ; p._p([(L, yb, -D), (L - 2 * m, yb, -D), (L - m, yc - .04, -D)], [(0, 0, -1)] * 3, [(0, 0)] * 3, [(0, 1, 2)])
    p.mat('liso', 0x2c2e30); p.cx(-.1, L + b, y0 - .13, y0, b - .04, b, 0, ''); p.cx(L + b - .04, L + b, y0 - .13, y0, -D, b, 0, ''); p.mat('zinco', 0x9a9a96); p.tubo([(0, yc + .02, -m), (L - m, yc + .02, -m), (L - m, yc + .02, -D)], .06, 5); p.tubo([(L - m, yc + .02, -m), (L + b, y0 + .02, b)], .05, 5)
    # faixa preta com o nome, dobrando a esquina
    p.mat('liso', 0x141516); p.cx(L - 4.75, L + .3, .12, 1.32, .06, .22, 0, 't'); p.cx(L + .06, L + .3, .12, 1.32, -2.7, .06, 0, 'f'); texto(p, 'Pizzaria', L - 1.65, .5, .66, .22, 0xe6e5e1, larg=3.0, e=.02); chef(p, L - 3.85, .72, .23, .95)
    with p.em(mv(L + .3, 0, .1, math.pi / 2)): texto(p, 'Pizzaria', 1.45, .52, .52, 0, 0xe6e5e1, larg=2.1, e=.02)
    # totem da Roher
    zt = -4.4; p.mat('liso', 0x1a1b1c); p.cx(L + .5, L + .75, -.3, 3.0, zt - .25, zt + .25, 0, 'b'); p.cx(L + .47, L + .78, 2.9, 5.6, zt - .8, zt + .8)
    for s, x in ((0, .8), (1, .8)):
        with p.em(mv(L + .78, 0, zt + .8, math.pi / 2) if not s else mv(L + .47, 0, zt - .8, -math.pi / 2)): chef(p, x, 4.55, .0, 1.25); p.mat('liso', 0xd9622b); p.cx(.4, 1.2, 3.35, 3.4, 0, .01, 0, 't')
    solido(p, 0, L, -D, .05, -1, 3.6); solido(p, L + .45, L + .8, zt - .3, zt + .3, -1, 5.6)
    for x in (6.0, 8.0): planta(p, 'vasorafis', x, .62, 1.15)
    p.mat('concreto', 0xa7a08f); p.cx(-.1, L + .05, -.3, .02, .03, .3, 0, 'b')
def chef(p, x, y, z, k): # chapéu de cozinheiro simples e o nome Vila em laranja (desenho nosso)
    for dx, dy, r in ((-.17, .16, .14), (.17, .16, .14), (0, .23, .17)): disco(p, x + dx * k, y + dy * k, z + .006, r * k, r * k, 0xe3e2de, 10)
    p.mat('liso', 0xe3e2de); p.cx(x - .19 * k, x + .19 * k, y - .08 * k, y + .15 * k, z + .001, z + .01, 0, 't'); p.mat('liso', 0x8c8c88); p.tubo([(x - .28 * k, y - .3 * k, z + .01), (x + .24 * k, y - .1 * k, z + .01)], .025 * k, 4); p.tubo([(x + .28 * k, y - .3 * k, z + .01), (x - .24 * k, y - .1 * k, z + .01)], .025 * k, 4); texto(p, 'Vila', x, y - .66 * k, .3 * k, z, 0xe0672c, larg=.62 * k, deita=.25)
def puxado(p): # casinha antiga entre a pizzaria e a cozinha: beiral de telha de barro, vão verde-escuro coberto, antena parabólica
    L, D = p.L, p.D; parede(p, 0, L, p.low, 3.0, 0x46564c, [P_(2.1, .85, 2.1, pc=0x2e3a34), J(.4, 1.3, 1.1, .8, n=2, cq=0x5b625e, fino=1)], mat='casca', suj=.6)
    for q in 'def':
        with p.lado(q): parede(p, 0, D if q != 'f' else L, p.low, 3.0, 0xb9b1a2, [] if q != 'f' else [J(1, 1, 1.2, 1, n=2, fino=1)], suj=1.1)
    t = 0x9aa392; duas_aguas(p, 0, L, -D, 0, 3.0, 1.25, .3, t, parede_=0xb9b1a2, frente=0); telha(p, (-.2, 2.55, 1.9), (L * .72, 2.55, 1.9), (L * .72, 3.1, -.1), (-.2, 3.1, -.1), 0x7b857a); p.mat('madeira', 0x4a3a30); p.cx(-.2, L * .72, 2.4, 2.55, 1.84, 1.9); telha(p, (L * .3, 2.45, 2.9), (L + .1, 2.45, 2.9), (L + .1, 2.6, .1), (L * .3, 2.6, .1), 0xc3c4bf, 'fibro'); p.mat('liso', 0x3a3d3e); [p.tubo([(x, 0, 2.8), (x, 2.45, 2.8)], .035, 5) for x in (L * .32, L)]
    x, y, z = 1.0, 3.9, .9; n = 13; q = np.linspace(0, 2 * math.pi, n); r = .95; A = np.array([[(x + math.cos(a) * r * f, y + math.sin(a) * r * f * .75 + g * .5, z - math.sin(a) * r * f * .5 + g) for f, g in ((0, 0), (.6, .1), (1, .26))] for a in q]); p.mat('liso', 0x55585a); [p.tubo([tuple(A[i, k]) for i in range(n)], .014, 4) for k in (1, 2)]; [p.tubo([tuple(v) for v in A[i]], .012, 4) for i in range(0, 12, 1)]; p.tubo([(x, 2.7, z - .3), (x, y, z)], .04, 5); p.tubo([tuple(A[3, 2]), (x, y + .5, z + .75)], .012, 4); p.tubo([tuple(A[9, 2]), (x, y + .5, z + .75)], .012, 4); solido(p, 0, L, -D, 0, -1, 3.2)
def beco(p): # passagem coberta, medidores, banco de madeira e o portão branco dos cilindros entre paredes de bloco chapiscado; x=0 no estacionamento
    L = p.L; g = 0xa7a49b; tapete(p, 6.4, L, -3.4, 0, 'concreto', 0xa39c8d, .015, 3); mureta(p, 0, 3.5, 2.55, g, 'casca', e=.18); mureta(p, 6.15, 6.4, 2.15, g, 'casca', e=3.2); p.mat('concreto', 0x8f8d84); p.cx(3.3, 6.5, 2.08, 2.2, -3.2, .06); portao_(p, 3.55, 6.1, 2.02, 0xe8e8e3, 2, -.08, .13); p.mat('caiado', 0x6d6f6b); p.quad((3.5, 0, -1.6), (6.15, 0, -1.6), (6.15, 2.1, -1.6), (3.5, 2.1, -1.6)); p.mat('liso', 0xb9bcbb); [p.tubo([(x, .02, -1.1), (x, 1.35, -1.1)], .19, 10, 0, 1) for x in (3.95, 4.6, 5.3)]
    with p.em(mv(6.4, 0, 0, math.pi / 2)):
        for i in range(3): medidor(p, .35 + i * .5, 1.25)
        p.mat('madeira', 0x5a2f28); p.cx(.5, 2.4, .4, .46, .05, .45); p.cx(.5, 2.4, .6, .95, .02, .07); p.mat('liso', 0x4a4c4a); p.cx(.4, 1.0, 0, .4, .1, .5, 0, 'b')
    p.mat('liso', 0xf0f0ec); p.cx(7.5, 7.8, .42, .46, -1.0, -.7); [p.cx(x, x + .03, 0, .42, z, z + .03, 0, 'cb') for x in (7.5, 7.77) for z in (-1.0, -.73)]; p.mat('liso', 0xb4492e); p.tubo([(7.2, 0, -1.6), (7.2, .75, -1.6)], [.17, .04], 8); solido(p, 0, 6.4, -3.2, 0, -1, 2.3); solido(p, 6.4, 6.9, -2.5, -.4, -1, 1)
def tijolos(p): # cozinha de tijolo à vista com o reboco faltando, respiros redondos, três chaminés de zinco; oitão no fundo
    L, D = p.L, p.D; t = 0xbd9f8a; vs = [dict(t='h', x=D * .28, y=1.1, w=1.5, h=1.3, d=.3)]
    with p.lado('e'): parede(p, 0, D, p.low, 3.7, t, vs, mat='tijolo', suj=.7); p.mat('madeira', 0x4a3c34); p.quad((D * .28, 1.1, -.28), (D * .28 + 1.5, 1.1, -.28), (D * .28 + 1.5, 2.4, -.28), (D * .28, 2.4, -.28)); p.mat('concreto', 0x9a938a); p.cx(D * .28 - .2, D * .28 + 1.7, 2.4, 2.5, 0, .6); [disco(p, x, 2.55, .012, .2, .2, 0x3a3432, 12) for x in (1.2, 2.3, 8.0, 9.6)]; p.mat('concreto', 0xb0a698); p.cx(7.0, 7.25, -1, 3.7, 0, .02, 0, 't'); p.cx(0, D, 2.95, 3.12, 0, .015, 0, 't')
    for q in 'adf':
        with p.lado(q): parede(p, 0, D if q == 'd' else L, p.low, 3.7, t if q != 'a' else 0xa7a49b, [], mat='tijolo' if q != 'a' else 'casca', suj=.7)
    duas_aguas(p, 0, L, -D, 0, 3.7, .9, .12, 0x74827a, parede_=0xae9280, frente=1); [chamine(p, x, z, 3.6, y) for x, z, y in ((1.0, -1.2, 5.6), (2.6, -1.8, 4.7), (3.4, -3.4, 4.6))]; solido(p, 0, L, -D, 0, -1, 4)
def estacionamento(p): # pátio de brita com trilha clara, mato nas bordas, tela com escora de concreto na frente, muros no fundo; x = 47 - s
    L, D = p.L, p.D; tapete(p, 0, L, -D, .1, 'concreto', 0x8b867c, .012, 3.6, 8); tapete(p, 6.0, 9.2, -D + 1, .1, 'concreto', 0xa59b89, .02, 3.6, 3)
    for q, s in (((-.0, 1.5, -D + 6, -.4), 5), ((.6, 5.8, -2.4, -.5), 7), ((9.6, 11.9, -4.5, -.3), 9), ((10.9, 12, -17, -6), 11)): capim(p, *q, s, .45, .05)
    c = 0xb5b1a6; p.mat('concreto', c)
    for x in (.35, 3.0, 5.4, 9.0): p.cx(x - .07, x + .07, -.4, 1.5, -.95, -.8, 0, 'b'); solido(p, x - .08, x + .08, -.95, -.8, -1, 1.5)
    p.tubo([(.45, 1.3, -.87), (1.7, .05, -.87)], .06, 4); p.tubo([(5.3, 1.3, -.87), (4.0, .05, -.87)], .06, 4); p.tubo([(9.1, 1.2, -.87), (11.4, .5, -1.4)], .06, 4)
    with p.em(mv(.6, 0, -.68)): malha_(p, 5.2, 1.3)
    solido(p, .4, 5.8, -.8, -.6, -1, 1.35); mureta(p, 0, L, 2.6, 0x8f8c84, 'casca', z=-D + .3, passo=4); solido(p, 0, L, -D, -D + .3, -1, 2.6)
    p.mat('liso', 0x2a6e3c); p.cx(10.3, 11.9, .25, 1.35, -3.2, -1.6); p.mat('liso', 0x215a30); p.cx(10.22, 11.98, 1.3, 1.45, -3.28, -1.52); [p.cx(x, x + .06, .3, 1.3, -1.6, -1.55, 0, 't') for x in (10.7, 11.1, 11.5)]; p.mat('borracha', 0x1c1d1e); [p.cx(x, x + .1, 0, .25, z, z + .2, 0, 'c') for x in (10.4, 11.7) for z in (-3.1, -1.9)]; solido(p, 10.2, 12, -3.3, -1.5, -1, 1.45)
    planta(p, 'touceira', 3.4, -1.3, .8); planta(p, 'tufo', 5.6, -1.6, 1.4); planta(p, 'tufo', 10.0, -.7, 1.3); planta(p, 'touceira', .7, -9, .8)
def capim(p, x0, x1, z0, z1, sem=1, k=.9, y=.12): # mancha de capim com a beira torta (de q_nicolau.py)
    g = np.random.default_rng(sem); deit = x1 - x0 > z1 - z0; a0, a1, b0, b1 = (x0, x1, z0, z1) if deit else (z0, z1, x0, x1); n = max(4, round((a1 - a0) / 1.6)); P = []
    for i in range(n + 1):
        t = i / n; m = (b0 + b1) / 2; q = (b1 - b0) / 2 * (1 if .01 < t < .99 else .25); a = a0 + (a1 - a0) * t
        for b in (m - q + float(g.uniform(0, k)) * .8, m, m + q - float(g.uniform(0, k)) * .8): P.append((a, y, b) if deit else (b, y, a))
    F = [f for i in range(n) for j in (0, 1) for f in ((i * 3 + j, i * 3 + j + 1, i * 3 + j + 4), (i * 3 + j, i * 3 + j + 4, i * 3 + j + 3))]; p.mat('grama', 0xffffff); V = np.array(P); F = [f if np.cross(V[f[1]] - V[f[0]], V[f[2]] - V[f[0]])[1] > 0 else (f[0], f[2], f[1]) for f in F]; p._p(P, [(0, 1, 0)] * len(P), [(x, -z) for x, _, z in P], F)
def murotijolo(p): L = p.L; mureta(p, 0, L, 2.2, 0xb79b87, 'tijolo', passo=3.5); solido(p, 0, L, -.2, 0, -1, 2.2)
def secretaria(p): # Secretaria de Saúde: dois pisos creme, barrado e friso vinho, beiral reto escuro, porta adesivada, placa azul
    L, D = p.L, p.D; H = 6.1; jc = 0x9aa09b; g = lambda x, y, w=1.75, h=1.15: dict(t='j', x=x, y=y, w=w, h=h, n=2, cq=jc, fino=1, ps=1)
    F = [g(1.75, 1.45), g(L - 2.3, 1.45), dict(t='h', x=4.95, y=.02, w=1.55, h=2.35, d=.1)]
    def bar_(vs, W, sj=.35): # barrado vinho áspero embaixo, creme em cima
        parede(p, 0, W, p.low, 1.98, VN, [{**v, 'h': min(v['h'], 1.98 - v['y'])} | ({'t': 'h', 'd': .15} if v['y'] + v['h'] > 1.98 else {}) for v in vs if v['y'] < 1.98], suj=.2, topo=0); parede(p, 0, W, 1.98, H, CM, [({**v, 'h': v['y'] + v['h'] - 1.98, 'y': 1.98} | dict(t='h', d=.15)) if v['y'] < 1.98 < v['y'] + v['h'] else v for v in vs if v['y'] + v['h'] > 1.98], base=0, suj=sj)
        for v in vs:
            if v['t'] == 'j' and v['y'] < 1.98: janela(p, v, v['x'], v['y'], -.15, v['w'], v['h']); basc(p, v)
        p.mat('caiado', VN); p.cx(0, W, 3.28, 3.42, 0, .03, 0, 't')
    def basc(p, v): # travessas do vitrô
        p.mat('alu', jc); [p.cx(v['x'] + .03, v['x'] + v['w'] - .03, v['y'] + v['h'] * k - .012, v['y'] + v['h'] * k + .012, -.13, -.09, 0, 'ted') for k in (.2, .4, .6, .8)]
    bar_(F, L); p.mat('liso', 0xc3c7cb); p.quad((4.95, .02, -.09), (6.5, .02, -.09), (6.5, 2.37, -.09), (4.95, 2.37, -.09)); p.mat('alu', 0x8d9296); [p.cx(x, x + .04, .02, 2.37, -.09, -.05, 0, 'tcb') for x in (4.95, 5.35, 6.0, 6.46)]; p.mat('liso', 0x2c3033); [p.tubo([(x, 1.05, -.05), (x, 1.05, -.0)], .05, 8, 0, 1) for x in (5.94, 6.12)]; texto(p, 'SÃO', 5.52, 1.92, .13, -.09, 0x34383c, larg=.32); texto(p, 'LUDGERO', 5.66, 1.72, .13, -.09, 0x34383c, larg=.62); p.mat('liso', 0x9aa0a6); p.tubo([(5.1 + .12 * math.cos(a), .95 + .22 * math.sin(a), -.085) for a in np.linspace(0, 6.28, 9)], .012, 4)
    p.mat('liso', 0x33302e); p.quad((4.6, 2.42, .85), (7.15, 2.42, .85), (7.15, 2.66, 0), (4.6, 2.66, 0)); p.quad((7.15, 2.4, .85), (4.6, 2.4, .85), (4.6, 2.64, 0), (7.15, 2.64, 0)); p.mat('liso', 0x25282a); p.cx(4.6, 7.15, 2.34, 2.43, .82, .87)
    p.mat('liso', 0xe6e8e6); p.cx(4.5, 5.08, 3.46, 4.12, .02, .06, 0, 't'); p.mat('liso', AZ); p.cx(5.08, 6.95, 3.46, 4.12, .02, .06, 0, 't'); texto(p, 'SECRETARIA DE SAÚDE', 6.01, 3.7, .17, .06, 0xeef0f2, larg=1.72); texto(p, 'SÃO LUDGERO', 4.79, 3.6, .08, .06, 0x2f3438, larg=.46); p.mat('liso', 0x2f3438); [p.cx(4.6 + i * .09, 4.95, 3.8 + i * .07, 3.84 + i * .07, .06, .066, 0, 't') for i in range(3)]
    with p.lado('d'):
        bar_([g(1.4, 1.45, 1.5), g(5.6, 1.6, 1.1, .8), g(9.4, 1.45, 1.5), {**g(1.3, 4.15, 1.4, 1.2), 't': 'i', 'mh': 4, 'mv': 0}, {**g(5.2, 4.25, 1.2, 1.1), 't': 'i', 'mh': 4, 'mv': 0}, {**g(8.0, 4.25, 1.0, 1.1), 't': 'i', 'mh': 4, 'mv': 0}], D, .5); p.mat('madeira', 0x4f8a72); p.cx(11.7, 12.6, 3.55, 5.65, 0, .05, 0, 't')
        split(p, .75, 5.1, 0); split(p, .7, 3.5, 0); split(p, 7.4, 5.0, 0); medidor(p, .15, .75, 0, 2)
        # escada de concreto para o piso de cima, pilares e guarda-corpo marrom
        z0, z1, n = 5.2, 11.4, 18; p.mat('concreto', 0xa7a298)
        for i in range(n): a = z0 + (z1 - z0) * i / n; y = 3.5 * (i + 1) / n; p.cx(a, a + (z1 - z0) / n + .02, y - .3, y, .15, 1.35, 0, '')
        p.cx(z1, 14.4, 3.32, 3.5, 0, 1.4); p.mat('caiado', VN); [p.cx(x, x + .16, -.4, y, 1.05, 1.21, 0, 'cb') for x, y in ((8.4, 1.6), (11.4, 3.3), (14.1, 3.3))]; corrimao(p, (z0, 1.32), (z1, 1.32), .2, 3.5); corrimao(p, (z1, 1.36), (14.4, 1.36), 3.5, 3.5); solido(p, z0 + 1.2, 14.4, 0, 1.4, -1, 3.5)
    with p.lado('e'): bar_([g(2.2, 1.45), g(7, 1.45), g(11.6, 1.45), g(2.2, 4.2), g(7, 4.2), g(11.6, 4.2)], D)
    with p.lado('f'): bar_([g(1.5, 1.45), g(5.8, 1.45), g(1.5, 4.2), g(5.8, 4.2)], L)
    tampa(p, -.6, L + .75, -D - .5, .85, H, H + .36, 0x46302b, 0xddd2ba); solido(p, 0, L, -D, 0, -1, H)
def frentesecretaria(p): # lajotas sextavadas, passeio um degrau acima, tapete de cerâmica rosada até a porta, rampa de piso claro à direita com muro vinho; x = 58,9 - s
    L = p.L; tapete(p, 0, L - .1, -3.0, .05, 'ladrilho', 0x8d8876, .014, 3, 1.2); p.mat('concreto', 0xa09c90); p.cx(-.1, L, -.3, .16, -3.75, -2.6, 0, 'b')
    P = [((5.05, -2.6), (6.4, -2.6)), ((5.2, -.4), (6.6, -.4))]; p.mat('ladrilho', 0xc9b0a6); a, b, c, d = (5.2, .03, -.35), (6.6, .03, -.35), (6.4, .19, -2.75), (5.05, .19, -2.75); p.quad(a, b, c, d); p.mat('ladrilho', 0xb4938a)
    for i in range(6): t0, t1 = i / 6 + .03, i / 6 + .1; q = lambda k, t: tuple(np.array((a, b)[k]) * (1 - t) + np.array((d, c)[k]) * t + [0, .008, 0]); m = lambda t: tuple((np.array(q(0, t)) + np.array(q(1, t))) / 2); p.quad(q(0, t0), m(t0 + .06), m(t1 + .06), q(0, t1)); p.quad(m(t0 + .06), q(1, t0), q(1, t1), m(t1 + .06))
    planta(p, 'vasobuxo', 4.6, -3.1, 1.2)
    x0, x1 = L + .15, L + 2.0; p.mat('ladrilho', 0xc7c3b8); p.quad((x0, .02, .05), (x1, .02, .05), (x1, .55, -5.5), (x0, .55, -5.5)); p.quad((x0, .55, -5.5), (x1, .55, -5.5), (x1, .55, -8.6), (x0, .55, -8.6)); p.mat('concreto', 0x9b968a); p.quad((x0, -.4, -8.6), (x0, -.4, .05), (x0, .02, .05), (x0, .55, -5.5)); p.quad((x0, -.4, -8.6), (x0, .55, -5.5), (x0, .55, -8.6), (x0, .3, -8.6))
    p.mat('caiado', 0x5c3b34); p.cx(x1, x1 + .16, -.5, 1.5, -5.0, -.6, 0, 'b'); p.cx(x1, x1 + .16, -.5, .9, -16, -5.0, 0, 'b'); p.mat('concreto', 0x8f8a80); p.cx(x1 - .03, x1 + .19, 1.5, 1.56, -5.0, -.58); corrimao(p, (x0, -.2), (x0, -3.6), .05, .42, .9); corrimao(p, (x1 + .08, -5), (x1 + .08, -16), .85, .85, .75, n=2)
    solido(p, x1, x1 + .16, -16, -.6, -1, 1.5); solido(p, x0 - .04, x0 + .04, -3.6, -.2, -1, 1.2)
def sobradocinza(p): # sobrado branco e cinza-pedrisco da esquina: laje de sacada em volta, beiral reto cinza, escada lateral com pilar de pedrisco; x = 73 - s
    L, D = p.L, p.D; b = 0xe6e6e3; g = 0x868c94; y1 = 2.95; H = 5.95; B = 1.7; S = 1.15; E = 1.75; cb = 0xd0d3d4; j = lambda x, y, w=1.3, h=1.25, n=2: J(x, y, w, h, n=n, cq=0xc9cccd, fino=1)
    def fach(W, vs, pd, up=()): # parede branca e painéis de pedrisco por cima, contornando os vãos
        parede(p, 0, W, p.low, H, b, [*vs, *up], suj=.35)
        for a, c, y0, y2 in pd: # retalhos do pedrisco fora dos vãos
            cs = sorted({a, c, *(k for v in (*vs, *up) for k in (v['x'] - .06, v['x'] + v['w'] + .06) if a < k < c)}); p.mat('granito', g)
            for u, w in zip(cs, cs[1:]):
                m = (u + w) / 2; o = [(v['y'] - .06, v['y'] + v['h'] + .02) for v in (*vs, *up) if v['x'] - .06 < m < v['x'] + v['w'] + .06 and v['y'] < y2 and v['y'] + v['h'] > y0]; y = y0
                for k0, k1 in sorted(o) + [(y2, y2)]:
                    if k0 - y > .03: p.cx(u, w, y, k0, 0, .03, 0, 't')
                    y = max(y, k1)
        for v in (*vs, *up):
            if v['t'] == 'j' and v['w'] > .9: ferro(p, v['x'] - .05, v['y'] - .05, v['w'] + .1, v['h'] + .1)
    fach(L, [j(5.5, 1.35, 2.6, 1.35, 4), dict(t='h', x=1.9, y=.27, w=1.4, h=2.3, d=.2)], [(3.4, 5.5, .1, 2.7), (5.5, L, .1, 1.3), (0, 1.1, .1, 1.3)], [j(1.2, 4.1), dict(t='h', x=3.6, y=y1 + .1, w=.9, h=2.15, d=.12), j(5.8, 4.1, 1.7)])
    p.mat('liso', 0x22262a); p.quad((1.9, .27, -.19), (3.3, .27, -.19), (3.3, 2.57, -.19), (1.9, 2.57, -.19)); p.mat('alu', 0x8d9296); [p.cx(x, x + .04, .27, 2.57, -.19, -.14, 0, 'tcb') for x in (1.9, 2.58, 3.26)]; p.mat('liso', 0xe4e6e6); p.cx(2.0, 2.5, 1.7, 2.3, -.18, -.17, 0, 't'); p.mat('madeira', 0x7d858b); p.quad((3.6, y1 + .1, -.11), (4.5, y1 + .1, -.11), (4.5, y1 + 2.25, -.11), (3.6, y1 + 2.25, -.11)); p.mat('alu', 0x7a7f84); p.cx(1.25, 1.6, 1.5, 1.95, 0, .09, 0, 't')
    with p.lado('e'): fach(D, [j(D - 3.4, 1.35), j(D - 8.4, 1.25, 1.8, 1.35, 2), j(D - 10.4, 1.7, .7, .7, 1)], [(D - 6.4, D - 2.0, .1, 2.7), (D - 2.0, D, .1, 1.3)], [j(D - 3.6, 4.0, 1.3, 1.35), j(D - 9.4, 4.1, 1.2)]); p.mat('granito', g); p.cx(D - 7.0, D - 3.72, y1 + .1, 5.55, 0, .03, 0, 't'); split(p, D - 1.4, 2.2, 0); split(p, D - 5.0, 5.1, .03)
    with p.lado('d'):
        fach(D, [j(6.4, 1.2), P_(9.0, .9, 2.1, pc=0x9aa0a2)], [(0, .9, .1, 1.3)], [dict(t='h', x=.2, y=y1 + .1, w=.95, h=2.15, d=.12), j(3.1, 4.0, 1.35, 1.35), j(6.6, 4.1, 1.1), j(8.8, 4.3, .7, .8, 1)]); p.mat('madeira', 0x7d858b); p.quad((.2, y1 + .1, -.11), (1.15, y1 + .1, -.11), (1.15, y1 + 2.25, -.11), (.2, y1 + 2.25, -.11)); split(p, 2.3, 4.9, 0); split(p, 5.2, 4.2, 0); split(p, 5.4, 2.3, 0); split(p, 7.4, 2.2, 0)
        # escada: desce da sacada para o fundo, com a parede branca triangular embaixo
        a, c, n = .9, 6.2, 16; p.mat('concreto', 0x8b9097); 
        for i in range(n): x = a + (c - a) * i / n; y = y1 + .1 - (y1 - .1) * (i + 1) / n; p.cx(x, x + (c - a) / n + .02, y - .26, y, .35, E, 0, '')
        p.mat('reboco', b, 6); T = [(a - .4, -.6), (c - 1.2, -.6), (c - 1.2, .45), (a - .4, y1 - .18)]; p._p([(x, y, E - .25) for x, y in T], [(0, 0, 1)] * 4, T, [(0, 1, 2), (0, 2, 3)])
        with p.em(mv(a, 0, E - .06)):
            m = 21; p.mat('liso', cb); y_ = lambda t: y1 + .15 - (y1 - .1) * t; [p.cx((c - a) * i / m - .011, (c - a) * i / m + .011, y_(i / m) - .1, y_(i / m) + .92, -.011, .011, 0, 'cb') for i in range(m + 1)]; [p.tubo([(0, y_(0) + k, 0), (c - a, y_(1) + k, 0)], .022, 4) for k in (.05, .92)]
        p.mat('granito', g); p.cx(-.5, -.05, -.6, y1 - .1, E - .5, E - .05, 0, 'cb'); p.cx(2.6, 2.9, -.6, 1.55, E - .3, E - .02, 0, 'cb'); p.mat('concreto', 0xa5a79f); p.cx(1.0, 1.75, .25, 1.05, E - .26, E - .02, 0, 't'); solido(p, -.5, 5.2, 0, E, -1, 1.9)
        with p.em(mv(3.0, 0, E + .1)): grade_(p, 0, D - 3.4, .1, 1.95, 0xc9cccc, 0, .13, 'v', 2.2)
        solido(p, 3, D - .4, E, E + .2, -1, 1.9)
    with p.lado('f'): parede(p, 0, L, p.low, H, b, [j(2, 1.2), j(6, 4.1), j(2, 4.1)], suj=.7)
    # laje da sacada em L e guarda-corpo de barras claras
    p.mat('reboco', 0xaeb4ba, 8); p.cx(-S, L + E, y1 - .1, y1 + .08, 0, B, 0, ''); p.cx(-S, 0, y1 - .1, y1 + .08, -D + .4, 0, 0, 'f'); p.cx(L, L + E, y1 - .1, y1 + .08, -.9, 0, 0, 'f'); p.mat('ladrilho', 0xa7a19a); p.quad((-S, y1 + .085, B), (L + E, y1 + .085, B), (L + E, y1 + .085, 0), (-S, y1 + .085, 0))
    for a, c in (((-S + .05, B - .05), (L + E - .05, B - .05)), ((-S + .05, -D + .4), (-S + .05, B - .05)), ((L + E - .05, B - .05), (L + E - .05, -.9))):
        M, W = trecho(p, a, c)
        with p.em(M): barras(p, W, y1 + .08, y1 + 1.08, cb)
    p.mat('liso', 0x2a2c2e); p.tubo([(-.06, 2.72, -D + 1), (-.06, 2.72, -4.2), (-.06, 2.5, -4.2)], .035, 5)
    tampa(p, -S - .55, L + 1.3, -D - .5, B + .15, H, H + .5, 0x8d949b, 0xdcdcd8); p.mat('ladrilho', 0xc9c6bd); p.cx(-S - .1, 0, -.5, .26, -D + .4, 1.35, 0, 'b'); p.cx(0, L, -.5, .26, 0, 1.35, 0, 'eb'); solido(p, 0, L, -D, 0, -1, H); solido(p, -S - .1, L, 0, 1.35, -1, .26); solido(p, -S - .1, 0, -D + .4, 0, -1, .26)
def plantao(p): # corpo térreo do plantão nos fundos, telha de fibrocimento, janela com persiana e placa branca
    L, D = p.L, p.D; b = 0xe6e6e3; corpo(p, 0, L, -D, 0, 2.85, b, [], [], [J(D - 2.6, 1.1, 1.7, 1.2, n=2, cq=0xb9bec2, fino=1)], [P_(2.0, .95, pc=0xdedfda), J(4.4, 1.1, 1.3, 1.0, n=2, fino=1)], suj=.4)
    with p.lado('e'): p.mat('liso', 0xeceae2); p.cx(D - 2.8, D - .9, 2.42, 2.95, .02, .06, 0, 't'); texto(p, 'PLANTÃO', D - 1.75, 2.62, .2, .06, 0x24272b, larg=1.15); disco(p, D - 2.55, 2.7, .065, .13, .16, 0xc9a23a, 8); ferro(p, D - 2.65, 1.05, 1.8, 1.3); medidor(p, D - 2.95 - .6, 1.6)
    telha(p, (-.5, 2.92, -D - .4), (-.5, 2.92, 0), (L, 3.45, 0), (L, 3.45, -D - .4), 0x8e8d88, 'fibro'); p.mat('madeira', 0xd9d9d4); p.cx(-.5, -.44, 2.72, 2.9, -D - .4, 0); p.mat('reboco', b); p.quad((L, 2.8, -D), (0, 2.8, -D), (0, 2.95, -D), (L, 3.42, -D)); p.quad((L, 2.8, 0), (L, 2.8, -D), (L, 3.42, -D), (L, 3.42, 0)); solido(p, 0, L, -D, 0, -1, 3)
def frentesobrado(p): # pátio de paralelepípedo claro, canteiro de pedrisco com buxinhos, árvores podadas e a espada-de-são-jorge; x = 74,6 - s
    L = p.L; tapete(p, 0, L, -2.9, .1, 'ladrilho', 0x99958b, .012, 3); tapete(p, 0, 1.6, -15.5, -2.9, 'ladrilho', 0x99958b, .012, 3); tapete(p, L - 2.6, L, -17, -2.9, 'ladrilho', 0x99958b, .012, 3)
    P = [(8.4, -.5), (13.9, -.5), (13.5, -2.1), (8.2, -2.1)]; poly(p, P, .1, 'casca', 0xc9c0ae); p.mat('concreto', 0x9b978c); [p.tubo([(*a, )[:1] + (.1,) + a[1:], b[:1] + (.1,) + b[1:]], .08, 5) for a, b in zip(P, P[1:] + P[:1])]
    planta(p, 'buxinho', 9.6, -1.3, 1.5); planta(p, 'buxinho', 11.2, -1.2, 1.35); planta(p, 'buxinho', 12.8, -1.3, 1.7); planta(p, 'ligustro', 1.5, -.5, .82, 1); planta(p, 'ligustro', .3, -2.2, .7, 1); planta(p, 'vasocapim', 2.1, -.3, 1.0); planta(p, 'ligustro', .3, -13.4, 1.05, 1)
def loja(p): # sobrado branco da Padre Roher: placa preta corrida, pôsteres da loja, varanda de pilares azulados, telhado de barro escuro; x=0 na pizzaria
    L, D = p.L, p.D; b = 0xe3e3e0; az = 0x5f7486; H = 6.5; v = 1.6; y1 = 3.4
    parede(p, 0, L, p.low, y1, b, [dict(t='o', x=.4, y=.02, w=1.9, h=2.4, d=1.2, fc=0x8f9390, vs=[P_(.8, .9, 2.1, pc=0x4b5258)]), V_(5.6, .1, 3.0, 2.5, n=3, pf=2, cq=PR, ramo=2), V_(9.2, .1, 2.6, 2.5, n=2, cq=PR, ramo=2)], suj=.5); p.mat('liso', 0x3a4046); p.cx(2.6, 5.2, .1, 2.6, 0, .05, 0, 't'); p.mat('liso', 0x8d979e); P = [(2.7, 1.1), (5.1, .9), (5.1, 2.1), (4.2, 2.5), (2.7, 2.3)]; p._p([(x, y, .056) for x, y in P], [(0, 0, 1)] * 5, P, [(0, i, i + 1) for i in range(1, 4)]); texto(p, 'LOJA', 3.3, .72, .22, .05, 0xdfe2e4, larg=.8); texto(p, 'MODA', 4.0, .36, .3, .05, 0xf0f1f1, larg=1.6)
    p.mat('liso', 0xb8bab6); p.quad((.2, 2.5, 1.0), (2.4, 2.5, 1.0), (2.4, 2.85, 0), (.2, 2.85, 0)); p.quad((2.4, 2.49, 1.0), (.2, 2.49, 1.0), (.2, 2.84, 0), (2.4, 2.84, 0)); p.mat('liso', 0x222427); p.cx(2.4, L, 2.75, 4.0, .02, .95, 0, 't'); recado(p, 4.6, L - 1.0, 3.0, 3.8, .95, 0xe4e4e0, 2)
    parede(p, 0, 2.4, y1, H, b, [J(.7, 4.4, 1.0, 1.3, n=2, cq=az, fino=1)], base=0, suj=.5)
    with p.em(mv(0, 0, -v)): parede(p, 2.4, L, y1, H, b, [J(4.0, 4.5, 1.9, 1.3, n=3, cq=0xb9bcb8, fino=1), P_(6.9, .9, 2.1, pc=az) | dict(y=3.5), J(9.2, 4.5, 1.9, 1.3, n=3, cq=0xb9bcb8, fino=1)], base=0, suj=.4)
    p.mat('reboco', b); p.quad((2.4, y1, 0), (2.4, y1, -v), (2.4, H, -v), (2.4, H, 0)); p.mat('ladrilho', 0xa89a8c); p.quad((2.4, 3.45, 0), (L, 3.45, 0), (L, 3.45, -v), (2.4, 3.45, -v)); p.mat('caiado', az); [p.cx(x, x + .2, 3.4, 6.0, -.2, 0, 0, 'cb') for x in (2.6, 5.6, 8.7, L - .2)]; p.cx(2.4, L, 5.95, 6.15, -.2, 0); p.cx(2.4, L, 4.05, 4.2, -.18, -.04); p.mat('reboco', b); p.cx(2.4, L, 6.15, H, -.2, 0)
    with p.lado('e'): parede(p, 0, D, p.low, H, b, [q | dict(cq=az) for q in (J(2, 4.4, 1.1, 1.3, n=2, fino=1), J(6, 4.4, 1.1, 1.3, n=2, fino=1), J(10.5, 4.4, 1.1, 1.3, n=2, fino=1))], suj=.5)
    with p.lado('d'): parede(p, 0, D, p.low, H, b, [J(3, 4.4, 1.2, 1.3, n=2, fino=1), J(9, 4.4, 1.2, 1.3, n=2, fino=1)], suj=.5)
    with p.lado('f'): parede(p, 0, L, p.low, H, b, [J(x, y, 1.4, 1.2, n=2, fino=1) for x in (1.5, 6, 9.6) for y in (1.1, 4.4)], suj=.8)
    quatro_aguas(p, 0, L, -D, 0, H + .05, 2.2, .55, 0x626f69, forro=0xd9d6cc); suporte(p, 2.0, 5.9); solido(p, 0, L, -D, 0, -1, H)
P = R.poe
P('cobertura posto', 'e', 5.5, 37.6, 5.3, 12.1, cobertura_posto); P('sorvetes', 'e', 11.6, 29.0, 17.4, 13.6, sorvetes); P('bar', 'e', 29.05, 37.6, 17.4, 15.6, bar); P('deque', 'e', 29.0, 37.6, 7.15, 10.2, alto(deque), cola=1)
P('oficina', 'e', 38.6, 44.3, 16.4, 14.6, oficina); P('telheiro', 'e', 44.4, 51.0, 17.0, 11, telheiro); P('patio posto', 'e', 7.3, 59.5, 7.1, 28.8, alto(patioposto), cola=1); P('corrente', 'e', 45.0, 57.6, 7.4, .3, alto(corrente), cola=1); P('fundo verde', 'e', 37.8, 60.4, 36.0, 9, fundoverde, cola=1)
livre('muro casa', (59.75, 8.2), (59.75, 36), .3, alto(murocasa), cola=1); P('canteiro lado', 'e', 57.2, 59.6, 7.7, 6, canteirolado, cola=1)
P('casa bege', 'e', 62.4, 76.8, 15.2, 18, casabege); P('frente casa', 'e', 60.4, 77.9, 8.0, 7, alto(frentecasa), cola=1); livre('placa hora', (8.6, 30.4), (8.6, 28.0), .3, alto(placahora), cola=1)
P('piso pizzaria', 'd', 7.6, 25.6, 6.95, 1.5, lambda p: tapete(p, 0, p.L, -1.5, 0, 'ladrilho', 0x8d8a84, .2, 3), cola=1); P('passeio casa', 'e', 60.0, 78.2, 6.9, 1.2, lambda p: tapete(p, 0, p.L, -1.2, 0, 'ladrilho', 0xb3a895, .2, 3), cola=1); P('puxado', 'd', 25.5, 30.3, 11.6, 9, puxado); P('beco', 'd', 25.5, 34.9, 8.35, 3.2, alto(beco), cola=1); P('tijolos', 'd', 30.4, 34.9, 12.0, 12.5, tijolos); P('estacionamento', 'd', 35.0, 47.0, 7.1, 28, alto(estacionamento), cola=1)
livre('muro tijolo', (35.0, -24.6), (35.0, -35.0), .2, alto(murotijolo), cola=1)
P('secretaria', 'd', 49.2, 58.9, 10.85, 15.7, secretaria); P('frente secretaria', 'd', 49.2, 58.9, 7.1, 17, alto(frentesecretaria), cola=1); P('sobrado cinza', 'd', 63.6, 73.0, 11.4, 11.2, sobradocinza); P('plantao', 'd', 63.6, 71.6, 22.7, 3, plantao); P('frente sobrado', 'd', 59.4, 74.6, 7.1, 16, alto(frentesobrado), cola=1)
OBRAS = R.obras
