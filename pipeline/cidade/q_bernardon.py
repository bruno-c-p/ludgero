# Rua Cônego Bernardo Phillippi entre a Reinaldo Bruning e a Huberto Peters (fim da rua), pela ficha bernardo_norte.json (Street View de junho de 2025) e pela aérea do Estado.
# O começo da rua (s até 137) já é da quadra phillippi. s = metros a partir de (-60,-276), o mesmo da ficha; o = distância do eixo do jogo; 'e' = noroeste, 'd' = sudeste.
from leve import *
A0, B0 = np.array((-60., -276.)), np.array((83., -439.)); d0 = nz(B0 - A0); n0 = np.array([d0[1], -d0[0]]); S0 = 151.2
R = Rua(A0 + d0 * S0 + n0 * 1.2, A0 + d0 * 208.1 - n0 * .1)
TIRA = [[21.2, -408.2], [11.7, -416.7], [20.9, -426.4], [48.1, -442.5], [42.1, -456.1], [38.4, -431.5], [33.3, -417.3], [52.1, -382.3], [59.9, -392.8], [72.1, -381.6], [80.6, -415.3], [72.1, -406.0], [96.9, -397.5], [91.2, -404.1], [86.1, -387.2]]
def P(nome, l, s0, s1, o, D, fn, **k): R.poe(nome, l, s0 - S0, s1 - S0, o, D, fn, **k)
def rua2(nome, a, b, D, fn, **k): # frente dada por dois pontos (s, o) com o sinal do lado
    q = lambda v: [round(float(t), 3) for t in R.A + R.d * (v[0] - S0) + R.n * v[1]]; R.obras.append(dict(nome=nome, a=q(a), b=q(b), L=math.dist(a, b), D=D, fn=fn, **k))
BC, VI = 0xe4e4e0, 0x6e3436
TB = 'liso'
MT['verniz'] = 35 # vidro de guarda-corpo
# ---------- peças ----------
esc = lambda c, k: sum(min(255, int((c >> s & 255) * k)) << s for s in (16, 8, 0))
def barro(c): l = lambda v: ((v / 255 + .055) / 1.055) ** 2.4; g = lambda v: round(255 * (1.055 * min(1, v) ** (1 / 2.4) - .055)); a, b, d = (l(c >> s & 255) for s in (16, 8, 0)); return g(a * .7) << 16 | g(b * 2.5) << 8 | g(d * 4.6)
_telha, _cume = casas.telha, casas.cumeeira
def telha(p, a, b, c, d, cor=0xffffff, mt='telha'): _telha(p, a, b, c, d, barro(cor) if mt == 'telha' else cor, mt)
def cumeeira(p, a, b, cor=0xffffff): _cume(p, a, b, barro(cor))
casas.telha, casas.cumeeira = telha, cumeeira
def pau(p, a, b, w, z, t=.08): # caibro no plano da fachada, de a até b
    d = math.dist(a, b)
    with p.em(mv(a[0], a[1], z) @ giro(math.atan2(b[1] - a[1], b[0] - a[0]))): p.cx(0, d, -w / 2, w / 2, -t, 0)
def folha_v(p, x, y, w, h, c, z=.0): # folha de veneziana de madeira
    def f():
        p.mat(TB, c); l = .055; [p.cx(*q, 0, .04, 0, 't') for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, 0, l), (l, w - l, h - l, h), (l, w - l, h * .5 - .03, h * .5 + .03))]; p.mat(TB, esc(c, .84)); p.quad((l, l, .008), (w - l, l, .008), (w - l, h - l, .008), (l, h - l, .008)); p.mat(TB, c); n = max(6, round(h / .1)); g = (h - 2 * l) / n
        [p.quad((l, l + k * g, .03), (w - l, l + k * g, .03), (w - l, l + (k + .8) * g, .012), (l, l + (k + .8) * g, .012)) for k in range(n)]
    p.peca(('fv', round(w, 2), round(h, 2), c), x, y, z, f)
def aro(p, x, y, w, h, c, m=.07, z=0): p.mat(TB, c); [p.cx(*q, z, z + .035, 0, 't') for q in ((x - m, x, y - m, y + h + m), (x + w, x + w + m, y - m, y + h + m), (x, x + w, y - m, y), (x, x + w, y + h, y + h + m))]
def fechada(p, x, y, w, h, c, z=0): folha_v(p, x, y, w / 2, h, c, z + .005); folha_v(p, x + w / 2, y, w / 2, h, c, z + .005); aro(p, x, y, w, h, esc(c, .85), .06, z) # janela com as duas folhas fechadas
def aberta(p, x, y, w, h, c, z=0, c2=None): f = w * .52; folha_v(p, x - f - .03, y, f, h, c, z + .01); folha_v(p, x + w + .03, y, f, h, c2 or c, z + .01); aro(p, x, y, w, h, c, .05, z)
def antena(p, x, y, z, r=.45): # parabólica de parede
    n = 13; t = np.linspace(0, 2 * math.pi, n); f = [(0, 0), (.6, .04), (1, .12)]; A = np.array([[(x + math.cos(a) * r * q * 1.15, y + math.sin(a) * r * q * .85, z + .26 + d) for q, d in f] for a in t]); p.mat('liso', 0xb9bcbb); p.fita(A, t * r, [0, r * .5, r], inv=1); p.fita(A - [0, 0, .012], t * r, [0, r * .5, r])
    p.mat('zinco', 0x8e9395); p.tubo([(x, y - .35, z), (x, y - .1, z + .26)], .022, 5); p.tubo([(x, y - .35, z + .32), (x, y - .05, z + .62)], .012, 4)
def grade(p, x0, x1, h=1.35, c=BC, z=0, y0=.2, passo=.125, post=2.4): # gradil branco de varas em pé que passam da travessa
    n = max(1, round((x1 - x0) / post)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); p.cx(-.035, .035, -.3, h + .06, -.035, .035, 0, 'b'); [p.cx(.035, w - .035, q - .022, q + .022, -.016, .016, 0, 'ed') for q in (y0 + .1, h - .14)]; m = max(2, round(w / passo))
        [p.tubo([(q, y0, 0), (q, h, 0)], .017, 3) for q in np.linspace(0, w, m + 1)[1:-1]]
    for i in range(n): p.peca(('gb', round(w, 3), h, c, y0), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .035, x1 + .035, -.3, h + .06, z - .035, z + .035, 0, 'b')
def cerca(p, x0, x1, h=1.45, c=BC, base=.3, cb=0xb3afa5): # mureta baixa com o gradil em cima
    mureta(p, x0, x1, base, cb, 'casca', e=.14, passo=2.5); grade(p, x0, x1, h, c, -.07, base + .02); solido(p, x0, x1, -.16, .02, -1, h)
def portao(p, x0, x1, h=1.45, c=BC, folhas=1): # portão no mesmo desenho
    w = (x1 - x0) / folhas
    def f(): p.mat('liso', c); [p.cx(*q, -.02, .02, 0, '') for q in ((.02, .07, .08, h), (w - .07, w - .02, .08, h), (.07, w - .07, .08, .13), (.07, w - .07, h - .2, h - .15))]; [p.tubo([(q, .1, 0), (q, h + .03, 0)], .016, 3) for q in np.linspace(.07, w - .07, max(3, round(w / .13)) + 1)[1:-1]]
    for i in range(folhas): p.peca(('gp', round(w, 3), h, c), x0 + i * w, 0, -.07, f)
    solido(p, x0, x1, -.12, -.02, -1, h)
def simples(c, h, inc, tel, fr, fs, ls=(), mt='telha', b=.5): # casa dos fundos: telhado da aérea, parede sem referência
    def f(p): L, D = p.L, p.D; corpo(p, 0, L, -D, 0, h, c, fs, *[[v | dict(t='s', cq=0xd4d2ca) for v in ls]] * 2, suj=.7); duas_aguas(p, 0, L, -D, 0, h, inc, b, tel, mt, c, fr, 0x5a4a3e); solido(p, 0, L, -D, 0, -1, h)
    return f
def pedras(p, x0, x1, y0, y1, z, sem=3, n=.49, c=(0xa3846a, 0xb09478, 0x8f735c, 0xa88b70, 0x9b7c62, 0x86705c)): # pedra irregular com junta funda (de q_tromb.py)
    r = np.random.default_rng(sem); p.mat('concreto', 0x7a6350); p.quad((x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)); nx, ny = max(2, round((x1 - x0) / n)), max(2, round((y1 - y0) / (n * .8))); g = np.zeros((nx + 1, ny + 1, 2))
    for i in range(nx + 1):
        for j in range(ny + 1): g[i, j] = (x0 + (x1 - x0) * i / nx + (r.uniform(-.14, .14) if 0 < i < nx else 0), y0 + (y1 - y0) * j / ny + (r.uniform(-.09, .09) if 0 < j < ny else 0))
    for i in range(nx):
        for j in range(ny):
            q = np.array([g[i, j], g[i + 1, j], g[i + 1, j + 1], g[i, j + 1]]); m = q.mean(0); a = m + (q - m) * .985; b = m + (q - m) * .86; d = z + float(r.uniform(.025, .05)); p.mat('pedra' if r.random() < .4 else 'granito', c[int(r.integers(0, len(c)))], float(r.integers(0, 90))); p.quad(*((u, v, d) for u, v in b)); [p.quad((*a[k], z + .004), (*a[(k + 1) % 4], z + .004), (*b[(k + 1) % 4], d), (*b[k], d)) for k in range(4)]
def dupla(p, *P): # folha fina vista dos dois lados
    a, b, c, d = (np.array(v, float) for v in P); m = nz(np.cross(b - a, d - a)); w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); U = [(0, 0), (w, 0), (w, h), (0, h)]; g = m * .015; p._p([v + g for v in (a, b, c, d)], [m] * 4, U, [(0, 1, 2), (0, 2, 3)]); p._p([v - g for v in (a, b, c, d)], [m] * 4, U, [(0, 2, 1), (0, 3, 2)])
def vol(p, x0, x1, z0, z1, y0, y1, c, f=(), d=(), e=(), t=(), suj=.6, mat='reboco', topo=1): # caixa fechada em cima e embaixo, com vãos
    corpo(p, x0, x1, z0, z1, y1, c, f, d, e, t, y0=y0, mat=mat, suj=suj); p.mat(mat, c)
    if y0 > .5: p.quad((x0, y0, z0), (x1, y0, z0), (x1, y0, z1), (x0, y0, z1))
    if topo: p.quad((x0, y1, z1), (x1, y1, z1), (x1, y1, z0), (x0, y1, z0))
def piso(p, x0, x1, z0, z1, y, c=0xb0aba1, mt='concreto'): p.mat(mt, c); p.cx(x0, x1, -1.4, y, z0, z1, 0, 'b')
def coluna(p, x, z, y0, y1, r=.13, c=0xe6e3da): p.mat('reboco', c); p.tubo([(x, y0, z), (x, y1, z)], r, 10); [p.cx(x - r - .05, x + r + .05, a, b, z - r - .05, z + r + .05, 0, 'b') for a, b in ((y0, y0 + .14), (y1 - .12, y1))]; solido(p, x - r, x + r, z - r, z + r, y0 - 1, y1)
def lanca(p, x0, x1, h, c, base, cb, mt='casca', onda=0, capa=None): # gradil de varas com ponta de lança sobre mureta; onda = pano que sobe em arco
    mureta(p, x0, x1, base, cb, mt, e=.18, capa=capa, passo=2.5); n = max(1, round((x1 - x0) / 2.3)); w = (x1 - x0) / n
    def f():
        p.mat('liso', c); p.cx(-.04, .04, base, h + .12, -.04, .04, 0, 'b'); p.cx(.04, w - .04, base + .1, base + .14, -.016, .016, 0, 'ed'); m = max(3, round(w / .135)); X = np.linspace(0, w, m + 1)[1:-1]; H = lambda x: h - .1 + onda * math.sin(math.pi * x / w)
        for a, b in zip(np.linspace(.04, w - .04, 7), np.linspace(.04, w - .04, 7)[1:]) if onda else ((.04, w - .04),): p.tubo([(a, H(a) - .1, 0), (b, H(b) - .1, 0)], .022, 4)
        for x in X: p.tubo([(x, base + .04, 0), (x, H(x), 0)], .013, 3); y = H(x); p._p([(x - .028, y, .001), (x + .028, y, .001), (x, y + .13, .001)] + [(x - .028, y, -.001), (x + .028, y, -.001), (x, y + .13, -.001)], [(0, 0, 1)] * 3 + [(0, 0, -1)] * 3, [(0, 0)] * 6, [(0, 1, 2), (3, 5, 4)])
    for i in range(n): p.peca(('lc', round(w, 3), h, c, base, onda), x0 + i * w, 0, -.09, f)
    p.mat('liso', c); p.cx(x1 - .04, x1 + .04, base, h + .12, -.13, -.05, 0, 'b'); solido(p, x0, x1, -.18, .02, -1, h)
def chapa_(p, x0, x1, h, c, folhas=1, z=-.06, y0=.05): # portão cheio de chapa
    w = (x1 - x0) / folhas
    def f(): p.mat('enrolar', c, 1, w, h); [p.quad(*(q if s else q[::-1])) for s, z_ in ((1, .012), (0, -.012)) for q in ([(.05, y0 + .05, z_), (w - .05, y0 + .05, z_), (w - .05, h - .05, z_), (.05, h - .05, z_)],)]; p.mat('liso', c); [p.cx(*q, -.03, .03, 0, '') for q in ((.01, .06, y0, h), (w - .06, w - .01, y0, h), (.06, w - .06, y0, y0 + .06), (.06, w - .06, h - .06, h))]
    for i in range(folhas): p.peca(('chp', round(w, 3), h, c), x0 + i * w, 0, z, f)
    solido(p, x0, x1, z - .05, z + .05, -1, h)
def blocos_(p, x0, x1, h, c, passo=2.4): # muro de bloco de cimento sem reboco, junta riscada nas duas faces
    mureta(p, x0, x1, h, c, 'concreto', e=.15, capa=esc(c, .85), passo=passo); n = max(1, round((x1 - x0) / passo)); W = (x1 - x0) / n; m = round(h / .2); solido(p, x0, x1, -.17, .02, -1, h)
    def f():
        p.mat('liso', esc(c, .7))
        for z, s in ((.005, 1), (-.155, 0)):
            q4 = lambda a, b, u, v: p.quad(*([(a, u, z), (b, u, z), (b, v, z), (a, v, z)][::1 if s else -1])); [q4(0, W, y - .008, y + .008) for y in np.arange(1, m) * h / m]; s and [q4(x - .008, x + .008, r * h / m, (r + 1) * h / m) for r in range(m) for x in np.arange(.2 + .2 * (r % 2), W, .4)]
    for i in range(n): p.peca(('blq', round(W, 3), h, c), x0 + i * W, 0, 0, f)
def muroliso(p, x0, x1, h, c, capa=None, frisos=0, e=.16): # muro rebocado, com frisos em relevo opcionais
    mureta(p, x0, x1, h, c, e=e, capa=capa or c, passo=2.5); solido(p, x0, x1, -e - .02, .02, -1, h)
    if frisos: n = max(1, round((x1 - x0) / 2.6)); w = (x1 - x0) / n; f = lambda: (p.mat('reboco', esc(c, .93)), [p.cx(*q, 0, .025, 0, 't') for q in ((.2, w - .2, .45, .53), (.2, w - .2, h - .4, h - .32), (.2, .28, .53, h - .4), (w - .28, w - .2, .53, h - .4))]); [p.peca(('fr', round(w, 2), h, c), x0 + i * w, 0, 0, f) for i in range(n)]
def vaso(p, x, z, r, h, c, t, s, y=0): # vaso redondo bojudo com planta
    def f(): p.mat('reboco', c); p.tubo([(0, 0, 0), (0, h * .25, 0), (0, h * .7, 0), (0, h * .92, 0), (0, h, 0)], [r * .6, r * .85, r, r * .85, r * .97], 12); p.mat('casca', 0x5a4a3a); p.tubo([(0, h * .9, 0), (0, h * .93, 0)], [r * .84, .02], 12)
    p.peca(('vs', r, h, c), x, y, z, f); planta(p, t, x, z, s); solido(p, x - r * .7, x + r * .7, z - r * .7, z + r * .7, -1, h)
def cobogo(p, x, y, z=.0, s=.42): # um elemento vazado: aro saliente, fundo escuro e cruz
    def f(): p.mat('borracha', 0x2b2e30); p.quad((0, 0, .008), (s, 0, .008), (s, s, .008), (0, s, .008)); p.mat('reboco', 0xdad8d1); [p.cx(*q, 0, .05, 0, 't') for q in ((-.04, 0, -.04, s + .04), (s, s + .04, -.04, s + .04), (0, s, -.04, 0), (0, s, s, s + .04))]; [p.cx(*q, .008, .035, 0, 't') for q in ((s / 2 - .025, s / 2 + .025, 0, s), (0, s / 2 - .025, s / 2 - .025, s / 2 + .025), (s / 2 + .025, s, s / 2 - .025, s / 2 + .025))]
    p.peca(('cbg', s), x, y, z, f)
def sacadinha(p, x0, x1, z0, z1, y, c=BC): # grade branca de sacada nos lados abertos
    grade(p, x0, x1, y + 1.0, c, z1 - .05, y + .08, .13, 1.6)
JB = lambda xs, y, w, h, n=2, c=0xdcdcd8, **k: jan(xs, y, w, h, n, c, **k)
CZ = 0xd6d4cd
# ---------- lado e ----------
def torre(p): # e8: sobrado branco da esquina, telha vermelho-escura, torre lisa da caixa-d'água com cobogós espalhados, sacada à esquerda
    L, D = p.L, p.D; c = 0xdcdcd8; H = 6.0; zf = -2.3; t0, t1 = 4.7, 7.2; vb = 0x6a4a38
    piso(p, -.05, L + .05, zf - .1, .15, .16, 0xa89a8a, 'ladrilho'); corpo(p, 0, L, -D, zf, H, c, [J(.7, 1.05, 2.0, 1.35, n=2, cq=0xe0e0dc, fino=1), P_(3.2, 1.0, 2.2, pc=vb) | dict(y=.16), J(8.0, 1.05, 2.0, 1.35, n=2, cq=0xe0e0dc, fino=1), J(.5, 3.12, 1.7, 2.15, n=2, cq=0xe0e0dc, ps=0, fino=1), J(2.9, 4.0, 1.2, 1.2, n=2, cq=0xe0e0dc, fino=1)],
        [J(2.4, 1, 1.3, 1.1, n=2), J(7.6, 1, 1.3, 1.1, n=2), J(2.4, 4, 1.3, 1.2, n=2), J(7.6, 4, 1.3, 1.2, n=2)], lados(JB((1.6, 6.0, 9.6), 1.0, 1.4, 1.15) + JB((1.6, 5.6, 9.2), 4.0, 1.4, 1.2)), lados(JB((1.5, 7.6), 1, 1.4, 1.1) + JB((1.5, 5, 8.2), 4, 1.3, 1.2)), suj=.7)
    vol(p, t1, L, zf, 0, 2.85, H, c, [J(.9, 1.1 + 2.85, 2.0, 1.25, n=2, cq=0xe0e0dc, fino=1)], topo=0) # quarto da direita avança sobre a varanda
    fx(p, c, -.05, t0, 2.8, 3.02, zf, .05, mt='reboco'); sacadinha(p, .02, t0, zf, .02, 3.02)
    with p.lado('e', 0, L, zf, 0): grade(p, 0, 2.2, 4.02, BC, -.05, 3.1, .13, 1.6)
    p.mat('reboco', 0xe2ded4); p.quad((0, H - .02, zf), (t0, H - .02, zf), (t0, H - .02, 0), (0, H - .02, 0)); coluna(p, .16, -.12, .16, 2.8); coluna(p, 4.4, -.12, .16, 2.8); coluna(p, L - .18, -.12, .16, 2.85); coluna(p, .16, -.12, 3.02, H - .02, .1)
    HT = 8.9; vol(p, t0, t1, -2.5, .55, p.low, HT, 0xe2e1dc, suj=.6); fx(p, 0xd2d0c9, t0 - .1, t1 + .1, HT, HT + .16, -2.6, .65, mt='reboco')
    with p.em(mv(0, 0, .55)): [cobogo(p, t0 + x, y) for x, y in ((.35, 1.5), (1.55, 2.5), (.7, 3.7), (1.7, 4.7), (.35, 5.6), (1.35, 6.6), (.55, 7.7))]
    with p.lado('e', t0, t1, -2.5, .55): cobogo(p, 1.2, 7.5); cobogo(p, 1.9, 6.6)
    with p.lado('d', t0, t1, -2.5, .55): cobogo(p, .6, 7.2)
    quatro_aguas(p, 0, L, -D, 0, H, 2.0, .6, 0x7a463c, 'telha', 0xe2ded4); solido(p, 0, L, -D, zf, -1, H + 1); solido(p, t0, t1, -2.5, .55, -1, HT)
def frentetorre(p): # gradil branco de lanças, portal com o portãozinho, dois vasos grandes
    L = p.L; pb = 0xe4e2dc; cb = 0xd4d2cc; a, b = 8.3, 9.9
    lanca(p, 0, a - .3, 1.55, BC, .35, cb); lanca(p, b + .3, L, 1.55, BC, .35, cb); p.mat('reboco', pb); [p.cx(x - .3, x, -.5, 2.55, -.42, .06, 0, 'b') for x in (a, b + .3)]; p.cx(a - .5, b + .5, 2.55, 2.8, -.55, .18); p.cx(a - .38, b + .38, 2.8, 2.9, -.45, .08, 0, 'b'); portao(p, a, b, 2.1, BC); [solido(p, x - .3, x, -.42, .06, -1, 2.6) for x in (a, b + .3)]
    tapete(p, 0, L, -7.6, -.2, 'ladrilho', 0xa79d92, .035, 3); tapete(p, 0, L, -30, -7.6, 'concreto', 0x9e988c, .03, 4); tapete(p, .3, a - .8, -2.0, -.3, 'grama', 0xffffff, .07, 3)
    for x in (a - 1.0, b + 1.0): vaso(p, x, -1.2, .42, .85, 0xe2e0da, 'palm', .24)
    [planta(p, t, x, z, s) for t, x, z, s in (('buxinho', 1.2, -1.1, .8), ('azaleia', 3.1, -1.2, .9), ('buxinho', 5.0, -1.1, .8), ('hortensia', 12.6, -1.2, .9))]
def ladotorre(p): L = p.L; muroliso(p, 0, L, 1.15, 0xdcdad4); planta(p, 'azaleia', 3.2, -.9, .9); planta(p, 'ligustro', 9.5, -1.0, .5) # muro branco baixo da travessa
def muroreinaldo(p): # muro branco com frisos em relevo, portão de garagem e portão de grade da casa dos fundos (ficha da Reinaldo)
    L = p.L; c = 0xdedcd6; muroliso(p, 0, 7.6, 2.0, c, frisos=1); chapa_(p, 7.7, 11.2, 2.05, 0xdfdfdb, 2); muroliso(p, 11.3, 12.6, 2.0, c); portao(p, 12.7, 13.8, 1.95, BC); muroliso(p, 13.9, L, 2.0, c)
def anexo(p): # casa baixa de telha escura no fundo do lote (aérea)
    L, D = p.L, p.D; c = 0xd8d5cc; corpo(p, 0, L, -D, 0, 2.7, c, [J(1.2, 1, 1.4, 1.1, n=2, fino=1), P_(4.2, pc=0x6a4a35), J(7, 1, 1.5, 1.1, n=2, fino=1)], suj=.8); duas_aguas(p, 0, L, -D, 0, 2.7, 1.1, .4, 0x84493f, parede_=c, frente=0, beira=0x4a3a30); solido(p, 0, L, -D, 0, -1, 3)
def semarvore(p, x, z): planta(p, 'azaleia', x, z, .03) # o jogo não sorteia árvore a menos de 2,2 m de planta fixa: muda mínima escondida dentro da casa, senão nasce palmeira furando o telhado
def ocre(p): # e9: térrea ocre, pano de pedra irregular à esquerda e porta em arco
    L, D = p.L, p.D; c = 0xd2b06e; H = 2.85; xp = 3.4; mb = 0x5e3c28; r = .62; xa = 5.0; ya = 1.75
    piso(p, -.1, L + .1, -1.6, .5, .12, 0xa4775c, 'ladrilho'); corpo(p, xp, L, -D, -1.5, H, c, [dict(t='h', x=xa - r - xp, y=.12, w=2 * r, h=ya + r - .12, d=.22), J(7.2 - xp, .95, 2.0, 1.25, n=2, cq=mb, fino=1), J(10.0 - xp, .95, .7, 1.25, n=1, cq=mb, fino=1)], [J(1.6, 1, 1.3, 1.1, n=2, cq=mb, fino=1), J(6, 1, 1.3, 1.1, n=2, cq=mb, fino=1), J(11, 1.2, .8, .8, n=1, cq=mb, fino=1)], suj=.7)
    corpo(p, 0, xp, -D, 0, H, c, [J(.85, .95, 1.7, 1.25, n=2, cq=mb, fino=1)], [], [J(3, 1, 1.3, 1.1, n=2, cq=mb, fino=1), J(8, 1, 1.3, 1.1, n=2, cq=mb, fino=1)], suj=.7)
    pe = (0x8d7f70, 0xa08f7c, 0x7a6e62, 0xb0a08a, 0x94806c); pedras(p, 0, .8, -.3, H - .05, .005, 3, .42, pe); pedras(p, 2.6, xp, -.3, H - .05, .005, 5, .42, pe); pedras(p, .8, 2.6, -.3, .88, .005, 7, .42, pe)
    with p.lado('d', 0, xp, -1.5, 0): pedras(p, 0, 1.5, -.3, H - .05, .005, 9, .42, pe)
    with p.em(mv(xa, 0, -1.5)): # cantos do arco, aduela e folha de madeira
        t = np.linspace(0, math.pi / 2, 7); p.mat('reboco', c)
        for s in (1, -1):
            Q = [(s * r, ya + r, .0)] + [(s * r * math.cos(a), ya + r * math.sin(a), .0) for a in t]; p._p(Q, [(0, 0, 1)] * len(Q), [q[:2] for q in Q], [(0, i + 1, i) if s > 0 else (0, i, i + 1) for i in range(1, len(Q) - 1)])
        p.mat('madeira', mb); p.quad((-r, .12, -.12), (r, .12, -.12), (r, ya + r, -.12), (-r, ya + r, -.12)); p.mat('madeira', esc(mb, 1.35)); [p.cx(x - .19, x + .19, y, y + h, -.12, -.09, 0, 't') for x in (-.3, .3) for y, h in ((.35, .6), (1.1, .75))]; p.mat('madeira', esc(mb, .7)); p.cx(-.012, .012, .12, ya + r - .02, -.12, -.085, 0, 't'); p.mat('zinco', 0xc4b070); p.cx(.05, .08, 1.0, 1.2, -.09, -.05, 0, 't')
        p.mat('concreto', 0xb8a080); t = np.linspace(0, math.pi, 11); A = np.array([[(q * math.cos(a), ya + q * math.sin(a), .03) for q in (r + .14, r)] for a in t]); p.fita(A, t, [0, .14], inv=0)
    p.mat('madeira', 0xe2dccb); p.quad((xp, H - .03, -1.5), (L, H - .03, -1.5), (L, H - .03, 0), (xp, H - .03, 0)); [coluna(p, x, -.15, .12, H - .03, .1, 0xe2d8c0) for x in (6.6, L - .2)]; quatro_aguas(p, 0, L, -D, 0, H, 1.9, .6, 0x9a5638, 'telha', 0xe2dccb); arandela(p, xa + 1.0, 1.95, -1.5)
    solido(p, 0, xp, -D, 0, -1, H); solido(p, xp, L, -D, -1.5, -1, H); semarvore(p, 10.7, -2.1)
def frenteocre(p): # gradil branco e o muro claro que divide do sobrado
    L = p.L; cerca(p, .2, 5.2, 1.35, BC, .3, 0xd2c4a4); portao(p, 5.3, 6.4, 1.35, BC); cerca(p, 6.5, 10.4, 1.35, BC, .3, 0xd2c4a4); portao(p, 10.5, L, 1.35, BC, 2); tapete(p, 0, L, -30, -5.4, 'concreto', 0xa39b8c, .03, 4); tapete(p, .2, 5.1, -5.4, -.2, 'grama', 0xffffff, .05, 3); tapete(p, 5.1, L, -5.4, -.1, 'concreto', 0xb0a48f, .04, 3); tapete(p, 6.6, 10.2, -3.0, -.3, 'grama', 0xffffff, .06, 3)
    p.mat('reboco', 0xd9cbb0)
    with p.em(mv(.17, 0, 0, -math.pi / 2)): mureta(p, -19.5, 0, 1.5, 0xd6c9ae, e=.15); solido(p, -19.5, 0, -.15, 0, -1, 1.5)
    planta(p, 'palm', 2.0, -2.6, .5, 1); [planta(p, t, x, z, s) for t, x, z, s in (('azaleia', .9, -.9, .9), ('azaleia', 3.8, -1.0, .8), ('ligustro', 8.6, -1.5, .5), ('hortensia', 7.3, -1.0, .8))]
def quero(p): # e10: depósito de tijolo laranja entre pilares e vigas de concreto, portão de duas alturas no meio
    L, D = p.L, p.D; t = 0xc9a78a; k = 0xa3a49f; H = 5.3; g0, g1 = 3.5, 7.6; pc = 0xc3c6c7; h1 = 1.55
    fr = [dict(t='h', x=g0, y=.02, w=g1 - g0, h=4.0, d=.2), dict(t='h', x=8.45, y=.02, w=1.55, h=2.35, d=.16), dict(t='b', x=1.0, y=3.85, w=1.6, h=.75, cq=0x8f9390), dict(t='b', x=8.4, y=3.85, w=1.6, h=.75, cq=0x8f9390)]
    parede(p, 0, L, p.low, H, t, fr, mat='tijolo', suj=.6); p.mat('tijolo', t); p._p([(0, H, 0), (L, H, 0), (L / 2, H + h1, 0)], [(0, 0, 1)] * 3, [(0, H), (L, H), (L / 2, H + h1)], [(0, 1, 2)])
    for q, W in (('d', D), ('e', D), ('f', L)):
        with p.lado(q): parede(p, 0, W, p.low, H, t if q != 'f' else 0xb5b0a6, [dict(t='b', x=x, y=3.7, w=1.8, h=.8, cq=0x8f9390) for x in ((4, 10.5, 17, 22.5) if q != 'f' else (2, 7))], mat='tijolo' if q != 'f' else 'reboco', suj=.8)
        if q != 'f':
            with p.lado(q): p.mat('concreto', k); [p.cx(x - .15, x + .15, -1, H, 0, .06, 0, 'tb') for x in np.linspace(.15, W - .15, 6)]; p.cx(0, W, 2.95, 3.2, 0, .05, 0, 't')
    p.mat('concreto', k); [p.cx(a, b, -1, y, 0, .08, 0, 'tb') for a, b, y in ((0, .32, H), (L - .32, L, H), (g0 - .34, g0, H + .75), (g1, g1 + .34, H + .75))]; p.cx(.32, g0 - .34, 2.95, 3.2, 0, .07, 0, 't'); p.cx(g1 + .34, L - .32, 2.95, 3.2, 0, .07, 0, 't'); p.cx(.32, g0 - .34, H - .3, H, 0, .07, 0, 't'); p.cx(g1 + .34, L - .32, H - .3, H, 0, .07, 0, 't'); p.cx(g0, g1, 4.02, 4.3, 0, .08, 0, 't')
    w = (g1 - g0) / 2; z = -.15 # portão: quatro folhas, a de cima e a de baixo
    for i in range(2):
        for y, h in ((.05, 2.2), (2.3, 1.7)): p.mat('enrolar', pc, 1, w, h); p.quad((g0 + i * w + .05, y, z), (g0 + (i + 1) * w - .05, y, z), (g0 + (i + 1) * w - .05, y + h, z), (g0 + i * w + .05, y + h, z)); p.mat('liso', esc(pc, .82)); [p.cx(*q, z - .02, z + .05, 0, 't') for q in ((g0 + i * w, g0 + i * w + .06, y, y + h), (g0 + (i + 1) * w - .06, g0 + (i + 1) * w, y, y + h), (g0 + i * w, g0 + (i + 1) * w, y, y + .07), (g0 + i * w, g0 + (i + 1) * w, y + h - .07, y + h), (g0 + i * w, g0 + (i + 1) * w, y + h * .5 - .025, y + h * .5 + .025))]
    pw = 0xdfe0dc; p.mat('enrolar', pw, 1, 1.55, 2.35); p.quad((8.45, .04, -.12), (10.0, .04, -.12), (10.0, 2.37, -.12), (8.45, 2.37, -.12)); p.mat('liso', pw); [p.cx(*q, -.12, -.06, 0, 't') for q in ((8.45, 8.52, .04, 2.37), (9.93, 10.0, .04, 2.37), (8.52, 9.93, 2.3, 2.37), (9.2, 9.26, .04, 2.3))]
    lx = L / 2; fx(p, 0xe6e5df, lx - 1.75, lx + 1.75, 4.55, 5.55, .02, .1, t='t'); texto(p, 'Depósito', lx, 5.17, .24, .1, 0x2f7a45); texto(p, 'Quero-Quero', lx, 4.77, .3, .1, 0x2f7a45, grosso=.02, larg=2.9); fx(p, 0xd9b72e, lx - 1.45, lx + 1.45, 4.65, 4.7, .1, .112, t='t')
    duas_aguas(p, 0, L, -D, 0, H, h1, .5, 0x9da09b, 'fibro', t, 1, 0x3a3330, .55); medidor(p, 2.6, 1.2, .0, 1); solido(p, 0, L, -D, 0, -1, H + .6)
def patioquero(p): # pátio de cimento liso; de cada lado o muro cinza-azulado, com a porta branca na esquerda
    L = p.L; c = 0x99a2a8; tapete(p, 0, L, -4.6, .05, 'concreto', 0xa9a8a2, .04, 3); tapete(p, 0, 1.95, -30, -4.6, 'concreto', 0x97938a, .03, 4)
    with p.em(mv(0, 0, -4.7)): muroliso(p, 0, .5, 2.3, c); muroliso(p, 1.45, 1.95, 2.3, c); chapa_(p, .5, 1.45, 2.1, 0xdedfdb); fx(p, c, .5, 1.45, 2.1, 2.34, -.16, 0, mt='reboco')
    with p.em(mv(.0, 0, 0, -math.pi / 2)): muroliso(p, -4.7, 0, 1.9, c)
def ocremoderno(p): # e11: sobrado de platibandas bege-ocre, sacada larga de vidro e faixa de pedra clara
    L, D = p.L, p.D; c = 0xc2a274; H = 6.6; k = 0x3a332e; pd = (0xb9ae9c, 0xc9bfae, 0xa89d8c, 0xd2c8b6)
    f1 = JB((1.0,), .55, 2.4, 1.7, 3, k) + [P_(5.0, 1.3, 2.4, pc=0x5a3c2a)] + JB((8.6,), .55, 2.8, 1.7, 3, k); f2 = [J(1.0, 3.35, 3.2, 2.2, n=4, cq=k, ps=0, fino=1), J(5.4, 3.35, 2.0, 2.2, n=2, cq=k, ps=0, fino=1), J(9.6, 4.3, 2.2, 1.2, n=3, cq=k, fino=1)]
    corpo(p, 0, L, -D, 0, 3.1, c, f1, JB((2, 7), 1, 1.6, 1.1, 2, k), JB((2, 7), 1, 1.6, 1.1, 2, k), lados(JB((2, 6, 10), 1, 1.4, 1.1, 2, k)), suj=.6); corpo(p, 0, L, -D, -1.4, H, c, [v for v in f2[:2]] + [], JB((1.6, 6), 4.2, 1.6, 1.2, 2, k), JB((2, 7), 4.2, 1.6, 1.2, 2, k), lados(JB((2, 6, 10), 4.2, 1.4, 1.2, 2, k)), y0=3.1, suj=.6); vol(p, 8.6, L + .15, -1.5, .25, 2.95, H + .3, esc(c, 1.06), [J(1.0, 4.3, 2.2, 1.2, n=3, cq=k, fino=1)])
    p.mat('concreto', 0xa39b8c); p.quad((0, 3.1, 0), (8.6, 3.1, 0), (8.6, 3.1, -1.4), (0, 3.1, -1.4)); fx(p, esc(c, .9), -.25, 8.6, 2.85, 3.15, -1.4, .75, mt='reboco'); pedras(p, 4.25, 5.35, 3.15, H - .5, -1.395, 11, .4, pd); pedras(p, 6.5, 8.4, -.3, 2.8, .005, 12, .42, pd)
    n = 6; w = 8.6 / n
    for i in range(n): p.mat('verniz', 0xa3b3b6); dupla(p, (-.2 + i * w + .03, 3.25, .68), (-.2 + (i + 1) * w - .03, 3.25, .68), (-.2 + (i + 1) * w - .03, 4.15, .68), (-.2 + i * w + .03, 4.15, .68)); p.mat('alu', 0xc4c6c6); p.cx(-.2 + i * w - .02, -.2 + i * w + .02, 3.15, 4.2, .66, .7, 0, 'b')
    p.mat('alu', 0xc4c6c6); p.cx(-.22, 8.6, 4.17, 4.22, .655, .705); p.mat('verniz', 0xa3b3b6); dupla(p, (-.2, 3.25, -1.35), (-.2, 3.25, .64), (-.2, 4.15, .64), (-.2, 4.15, -1.35)); p.mat('alu', 0xc4c6c6); p.cx(-.22, -.18, 4.17, 4.22, -1.4, .66)
    platibanda(p, 0, L, -D, -1.4, H, .7, c); fx(p, esc(c, 1.06), -.3, 8.6, H - .25, H + .12, -1.5, .75, mt='reboco'); fx(p, esc(c, .9), 2, 5, H, H + 1.9, -8, -5.4, mt='reboco', t='b'); solido(p, 0, L, -D, 0, -1, 3.1); solido(p, 0, L, -D, -1.4, 3, H + .7); solido(p, 8.6, L + .15, -1.5, .25, 2.9, H + .3)
def frentemoderno(p): # muro bege liso, portão de chapa escura e portinha
    L = p.L; c = 0xb5a892; muroliso(p, 0, 2.6, 2.0, c); chapa_(p, 2.7, 6.9, 2.0, 0x4a4540, 2); muroliso(p, 7.0, 8.2, 2.0, c); chapa_(p, 8.3, 9.3, 2.0, 0x4a4540); muroliso(p, 9.4, L, 2.0, c); tapete(p, 0, L, -5.6, -.1, 'ladrilho', 0xaaa08f, .035, 3); tapete(p, 0, L, -30, -5.6, 'grama', 0xffffff, .03, 4); tapete(p, 10, L - .3, -5.0, -.3, 'grama', 0xffffff, .06, 3)
    planta(p, 'palm', 14.6, -3.4, .62, 1); [planta(p, t, x, z, s) for t, x, z, s in (('azaleia', 11.0, -1.0, 1.0), ('vasorafis', 12.6, -1.1, 1.0), ('azaleia', 1.2, -1.1, .9), ('figueira', 7.0, -23.6, .3), ('ligustro', 13.4, -24.4, .9))]
def muromoderno(p): muroliso(p, 0, p.L, 2.0, 0xb5a892)
# ---------- lado d (x cresce quando o s diminui) ----------
def varandavinho(p): # d5: térrea bege de telha vinho, varanda na frente e na lateral da Reinaldo, base de pedra escura
    L, D = p.L, p.D; c = 0xd8cdb6; H = 2.8; m = 0x5a3626; v = 2.3; pe = (0x6f675e, 0x82786c, 0x5f5850, 0x8f8474)
    piso(p, -.05, L + .05, -D, .05, .22, 0x9a6a58, 'ladrilho'); corpo(p, 0, L - v, -D, -v, H, c, [J(.8, 1.05, 1.7, 1.3, n=3, cq=m, fino=1), P_(3.5, 1.0, 2.15, pc=m) | dict(y=.22), J(5.5, 1.05, 1.5, 1.3, n=3, cq=m, fino=1)], [J(1.4, 1.05, 1.7, 1.3, n=3, cq=m, fino=1), P_(4.7, .9, 2.1, pc=m) | dict(y=.22), J(7.6, 1.05, 1.5, 1.3, n=3, cq=m, fino=1)], [J(2, 1.05, 1.3, 1.1, n=2, cq=m, fino=1), J(7, 1.05, 1.3, 1.1, n=2, cq=m, fino=1)], lados(JB((1.4, 5), 1.05, 1.3, 1.1, 2, m)), suj=.7)
    for a, b in ((0, .75), (2.6, 3.4), (4.6, 5.4), (7.1, L - v)): pedras(p, a, b, .22, 1.0, -v + .005, 3, .4, pe)
    [coluna(p, x, z, .22, H, .14, 0xe0d9c8) for x, z in ((.18, -.18), (3.4, -.18), (6.8, -.18), (L - .18, -.18), (L - .18, -4.6), (L - .18, -9.0), (L - .18, -D + .2))]; p.mat('reboco', 0xe0d9c8); p.cx(0, L, H - .28, H, -.3, -.06, 0, 'c'); p.cx(L - .3, L - .06, H - .28, H, -D, -.3, 0, 'c'); p.mat('madeira', 0xddd6c4); p.quad((0, H - .02, -v), (L, H - .02, -v), (L, H - .02, 0), (0, H - .02, 0)); p.quad((L - v, H - .02, -D), (L, H - .02, -D), (L, H - .02, -v), (L - v, H - .02, -v))
    quatro_aguas(p, 0, L, -D, 0, H, 2.0, .6, 0x6e3436, 'telha', 0xddd6c4); arandela(p, 4.95, 2.05, -v); solido(p, 0, L - v, -D, -v, -1, H + 1); solido(p, L - v, L, -D, 0, -1, .22); solido(p, 0, L - v, -v, 0, -1, .22)
def frentevinho(p): # gradil marrom de lanças que sobe em arco, mureta de pedra, palmeiras e bolas de buxo no gramado
    L = p.L; m = 0x54342a; pe = 0x7d7468; lanca(p, 0, 3.0, 1.35, m, .45, pe, 'pedra', .16, 0xa39a8c); portao(p, 3.1, 4.3, 1.45, m); lanca(p, 4.4, L, 1.35, m, .45, pe, 'pedra', .16, 0xa39a8c)
    tapete(p, 0, L, -4.2, -.2, 'grama', 0xffffff, .05, 3); tapete(p, 3.0, 4.4, -4.4, -.1, 'ladrilho', 0xa58a78, .07, 2); tapete(p, 0, L, -20, -4.2, 'concreto', 0xa09a8c, .03, 4)
    [planta(p, 'palm', x, z, s, 1) for x, z, s in ((7.4, -2.1, .6), (12.4, -2.4, .66))]; [planta(p, 'buxinho', x, z, s) for x, z, s in ((1.2, -1.2, 1.0), (2.4, -1.3, .8), (5.4, -1.1, .9), (9.3, -1.2, 1.0), (10.6, -1.1, .85))]; planta(p, 'azaleia', 6.4, -3.3, .8)
def ladovinho(p): L = p.L; lanca(p, 0, L, 1.35, 0x54342a, .45, 0x7d7468, 'pedra', .16, 0xa39a8c); tapete(p, 0, L - .3, -1.8, -.2, 'grama', 0xffffff, .05, 3); [planta(p, 'buxinho', x, -1.0, s) for x, s in ((2.5, .8), (6, .9), (9.5, .8))]; planta(p, 'palm', L - 4.6, -1.1, .4, 1)
def cinzareinaldo(p): simples(0xa9aaa8, 2.8, 1.2, 0x5f4a42, 0, [J(1.2, 1, 1.5, 1.1, n=2, fino=1), R_(4.2, 2.8, 2.35, pc=0x4a4a4a), J(8, 1, 1.2, 1.1, n=2, fino=1)], [J(1.6, 1, 1.2, 1.1, n=2)])(p) # ficha da Reinaldo, vista de lado
def murocinza(p): L = p.L; muroliso(p, 0, 3.4, 1.8, 0x96948d); portao(p, 3.5, 7.0, 1.75, 0x26282a, 2); muroliso(p, 7.1, L, 1.8, 0x96948d); tapete(p, 0, L, -2.4, -.1, 'concreto', 0x9a958a, .03, 3)
def branca2(p): # lote que a ficha não descreve: casa de cumeeira paralela à rua e coberta clara na frente, pela aérea
    L, D = p.L, p.D; c = 0xdedace; zf = -.0; corpo(p, 0, L, -D, 0, 2.9, c, [R_(.9, 3.0, 2.4, pc=0xd9d9d4), P_(5.2, .95, 2.1, pc=0x6a4a35), J(7.2, .95, 1.8, 1.2, n=2, fino=1), J(10.4, .95, 1.6, 1.2, n=2, fino=1)], lados(JB((3, 9), 1, 1.4, 1.1)), lados(JB((3, 9), 1, 1.4, 1.1)), lados(JB((2, 8), 1, 1.4, 1.1)), suj=.7); duas_aguas(p, 0, L, -D, 0, 2.9, 2.3, .55, 0x9a5c44, parede_=c, frente=0, beira=0xd8d2c4); solido(p, 0, L, -D, 0, -1, 3.2); semarvore(p, 1.2, -2.4)
def coberta2(p): L, D = p.L, p.D; cobertura(p, 0, L, -D, 0, 2.6, 0xdcdcd6, 0xc9cac6, 4, .3); [solido(p, x - .06, x + .06, z - .06, z + .06, -1, 2.6) for x in (.12 + (L - .24) * i / 3 for i in range(4)) for z in (-.1, -D + .1)]
def frente2(p): L = p.L; portao_(p, .1, 4.6, 1.3, 0xd6d6d1, 2, -.08, .12); solido(p, .1, 4.6, -.12, -.02, -1, 1.3); mureta(p, 4.7, L, .5, 0xd0ccc0, e=.14); grade_(p, 4.7, L, .55, 1.3, 0xd6d6d1, -.07, .13, 'v', 2.3); solido(p, 4.7, L, -.16, .02, -1, 1.3); tapete(p, 0, L, -30, -.1, 'concreto', 0xa8a294, .03, 4); planta(p, 'azaleia', 11.6, -3.4, .8); planta(p, 'vasocapim', 6.2, -3.5, 1.0)
def frontaobranco(p): # d6: oitão branco com beiral cinza, varanda à esquerda, janela com folhas cinza-azuladas à direita
    L, D = p.L, p.D; c = 0xdfddd6; az = 0x7c909a; H = 2.85; xb = 4.7; bc = 0x8c8f90
    piso(p, -.05, xb, -2.0, .1, .15, 0xa9a396, 'ladrilho'); corpo(p, 0, xb, -D, -1.9, H, c, [P_(.7, 1.0, 2.15, pc=0x868c90) | dict(y=.15), J(2.3, .9, .55, 1.4, n=1, cq=0xd4d6d6, fino=1), J(3.4, .9, .55, 1.4, n=1, cq=0xd4d6d6, fino=1)], [], [J(2, 1, 1.3, 1.1, n=2, fino=1), J(7, 1, 1.3, 1.1, n=2, fino=1)], suj=.6)
    corpo(p, xb, L, -D, 0, H, c, [J(1.9, .95, 1.5, 1.25, n=2, cq=0xd4d6d6, fino=1)], [J(2, 1, 1.4, 1.1, n=2, fino=1), J(7, 1, 1.4, 1.1, n=2, fino=1)], suj=.6); aberta(p, xb + 1.9, .95, 1.5, 1.25, az)
    with p.lado('e', xb, L, -1.9, 0): pass
    p.mat('reboco', c); p.cx(.0, .2, -.5, H, -.2, 0, 0, 'bc'); p.quad((xb, .1, -1.9), (xb, .1, 0), (xb, H, 0), (xb, H, -1.9)); p.mat('madeira', 0xe0ddd2); p.quad((0, H - .02, -1.9), (xb, H - .02, -1.9), (xb, H - .02, 0), (0, H - .02, 0)); fx(p, c, 0, xb, H - .25, H, -.16, 0, mt='reboco')
    duas_aguas(p, 0, L, -D, 0, H, 1.75, .6, 0x8a5a48, parede_=c, beira=bc, bf=.7); beiral(p, 0, L, H, 1.75, .72, .6, bc, .2); fx(p, 0xcfcdc6, 0, L, H - .04, H + .06, 0, .035, mt='reboco', t='t'); p.mat('borracha', 0x4a4d4e); [p.cx(L / 2 - .35, L / 2 + .35, y, y + .05, 0, .02, 0, 't') for y in (3.6, 3.7, 3.8, 3.9)]; arandela(p, 2.05, 2.1, -1.9)
    solido(p, 0, xb, -D, -1.9, -1, 3); solido(p, xb, L, -D, 0, -1, 3); solido(p, 0, .2, -.2, 0, -1, 3)
def beiral(p, x0, x1, y, h, z, b, c, w=.17): # tábua de beira do oitão, pintada
    xm = (x0 + x1) / 2; k = h / ((x1 - x0) / 2); p.mat(TB, c); pau(p, (x0 - b, y - k * b - .09), (xm, y + h - .09), w, z, .05); pau(p, (xm, y + h - .09), (x1 + b, y - k * b - .09), w, z, .05)
def frentebranco(p): # gradil cinza-azulado sobre mureta clara, pátio de brita e vasos
    L = p.L; az = 0x6f8a96; cb = 0xcfcdc5; cerca(p, 0, 8.4, 1.2, az, .3, cb); portao(p, 8.5, 9.6, 1.2, az); portao(p, 9.7, 13.6, 1.2, az, 2); cerca(p, 13.7, L, 1.2, az, .3, cb); tapete(p, 0, L, -5.6, -.1, 'casca', 0xa9a59b, .04, 3); tapete(p, 0, L, -20, -5.6, 'concreto', 0xa39d91, .03, 4); tapete(p, 9.6, 13.7, -5.6, -.1, 'concreto', 0xb3aea3, .06, 3)
    g = np.random.default_rng(3); p.mat('concreto', 0xc9c5ba); [p.cx(x, x + s, .03, .03 + s * .6, z, z + s, 0, 'b') for x, z, s in zip(g.uniform(.3, 9.2, 60), g.uniform(-5.3, -.4, 60), g.uniform(.05, .1, 60))]
    for x, z, t, s, c in ((1.0, -4.9, 'azaleia', .5, 0x9a5a40), (2.0, -5.0, 'vasocapim', .7, 0x8f9496), (3.2, -4.8, 'azaleia', .45, 0x9a5a40), (7.6, -5.0, 'vasorafis', .8, 0xb9b6ae)): vaso(p, x, z, .24, .45, c, t, s)
    planta(p, 'azaleia', .9, -1.1, .8); planta(p, 'buxinho', 6.8, -1.2, .8)
def galpaoclaro(p): # d7: galpãozinho creme de cobertura arredondada, visto só de lado na ficha
    L, D = p.L, p.D; c = 0xd8cfb4; H = 3.9; f = 1.1; corpo(p, 0, L, -D, 0, H, c, [R_(L / 2 - 1.8, 3.6, 3.0, pc=0xb4b8b8)], [dict(t='b', x=2.2, y=2.7, w=1.6, h=.7)], [dict(t='b', x=2.2, y=2.7, w=1.6, h=.7)], suj=.8); t = np.linspace(0, 1, 11); yy = lambda x: H + f * math.sin(math.pi * x); p.mat('fibro', 0xc9c8c0); b = .3
    A = np.array([[(-b + (L + 2 * b) * a, yy(a) + .03, z) for z in (.35, -D - .3)] for a in t]); p.fita(A, t * L, [0, D + .65]); p.mat('fibro', 0x9a9992); p.fita(A - [0, .06, 0], t * L, [0, D + .65], inv=1); p.mat('liso', 0xb9b8b0); B = np.array([[(-b + (L + 2 * b) * a, yy(a) + e, .35) for e in (-.03, .03)] for a in t]); p.fita(B, t * L, [0, .06]); 
    p.mat('reboco', c)
    for z, s in ((0, 1), (-D, -1)): Q = [(L / 2, H, z)] + [(L * a, H + f * math.sin(math.pi * a) - .02, z) for a in t]; p._p(Q, [(0, 0, s)] * len(Q), [q[:2] for q in Q], [(0, i + 1, i) if s > 0 else (0, i, i + 1) for i in range(1, len(Q) - 1)])
    solido(p, 0, L, -D, 0, -1, H + .5)
def baixavinho(p): # casa baixa de telha vinho atrás do galpão
    L, D = p.L, p.D; c = 0xd6cbb2; corpo(p, 0, L, -D, 0, 2.7, c, [J(1.2, 1, 1.4, 1.1, n=2, fino=1), P_(4, pc=0x5a3626), J(7.6, 1, 1.5, 1.1, n=2, fino=1)], [J(2, 1, 1.4, 1.1, n=2, fino=1), J(6.6, 1, 1.4, 1.1, n=2, fino=1)], lados(JB((3,), 1, 1.4, 1.1)), lados(JB((2, 7), 1, 1.4, 1.1)), suj=.8); duas_aguas(p, 0, L, -D, 0, 2.7, 1.6, .5, 0x74403c, parede_=c, frente=0, beira=0x5a4238); solido(p, 0, L, -D, 0, -1, 3)
def frenteblocos(p): # muro de blocos sem reboco com portão de chapa
    L = p.L; c = 0xa3a099; blocos_(p, 0, 6.4, 1.8, c); chapa_(p, 6.5, 10.2, 1.85, 0xa9adad, 2); blocos_(p, 10.3, L, 1.8, c); tapete(p, 0, L, -20.5, -.1, 'concreto', 0x9d9585, .03, 4); planta(p, 'ligustro', 1.4, -7.5, .7); planta(p, 'azaleia', 15.0, -1.2, .8)
def ladoblocos(p): blocos_(p, 0, p.L, 1.8, 0xa3a099)
# ---------- segunda fila: só a aérea ----------
def galpaofundo(p): simples(0xb9b7ae, 4.2, 1.3, 0x8f918d, 1, [R_(L_ := 2.6, 3.4, 3.2, pc=0x9ea2a3)], [dict(t='j', x=4, y=2.4, w=2, h=.8, n=2)], 'fibro', .35)(p)
def fundolaranja(p): simples(0xd3c9b4, 2.7, 1.0, 0xa06a44, 0, [J(1.2, 1, 1.4, 1.1, n=2, fino=1), P_(4.2), R_(7, 3, 2.3)], (), b=.35)(p)
def fundoescuro(p): simples(0xcac2b3, 2.8, 1.2, 0x64504a, 1, [J(.9, 1, 1.4, 1.1, n=2, fino=1), P_(3.6)], [J(3, 1, 1.3, 1.1, n=2)])(p)
def fundohip(p): L, D = p.L, p.D; c = 0xd8ceb8; corpo(p, 0, L, -D, 0, 2.8, c, [J(1.4, 1, 1.5, 1.1, n=2, fino=1), P_(4.6), J(7.4, 1, 1.5, 1.1, n=2, fino=1)], lados(JB((2, 7), 1, 1.4, 1.1)), lados(JB((2, 7), 1, 1.4, 1.1)), lados(JB((2, 7), 1, 1.4, 1.1)), suj=.8); quatro_aguas(p, 0, L, -D, 0, 2.8, 1.9, .55, 0x9c6240); solido(p, 0, L, -D, 0, -1, 3.2)
def edicula(p): simples(0xbfb8aa, 2.4, .6, 0x85807a, 0, [P_(1.0, .8, 1.95), J(2.6, 1.1, 1.0, .8, n=2)], (), 'fibro', .3)(p)
def lajefundo(p): L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 3, 0xd0ccc2, [R_(1, 2.8, 2.4)], suj=.8); platibanda(p, 0, L, -D, 0, 3, .35, 0xd0ccc2); solido(p, 0, L, -D, 0, -1, 3.3)
# ---------- calçadas ----------
def passeio(cor, faixas=(), tatil=(), mt='concreto'): # o quadro começa na beira da pista
    def f(p):
        L = p.L; tapete(p, 0, L, -p.D, -.1, mt, cor, .185, 2.5); [tapete(p, a, b, -p.D, -.1, m, c, .195, 2.5) for a, b, m, c in faixas]; [tapete(p, a, b, -z1, -z0, 'ladrilho', 0x9c5346, .205, 2.5) for a, b, z0, z1 in tatil]
    return f
# lado e: x cresce com s
P('torre', 'e', 150.8, 161.8, 14.2, 13.5, torre); P('frente torre', 'e', 148.9, 163.2, 6.4, 5, frentetorre, cola=1); P('anexo torre', 'e', 151.2, 162.2, 30.2, 5.8, anexo)
P('ocre', 'e', 165.0, 176.6, 10.6, 14.6, ocre); P('frente ocre', 'e', 163.3, 177.6, 6.4, 5, frenteocre, cola=1)
P('quero', 'e', 179.6, 190.7, 11.1, 25.5, quero); P('patio quero', 'e', 177.7, 191.0, 6.4, 5, patioquero, cola=1)
P('moderno', 'e', 193.8, 206.6, 12.4, 12, ocremoderno); P('frente moderno', 'e', 191.2, 209.9, 6.4, 5, frentemoderno, cola=1)
P('galpao fundo', 'e', 178.2, 188.2, 38.0, 9, galpaofundo); P('laje fundo', 'e', 200.4, 206.4, 37.6, 9, lajefundo); P('anexo ocre', 'e', 165.6, 176.4, 30.6, 5, edicula)
rua2('lado torre', (148.9, 22.5), (148.9, 6.4), 2, ladotorre, cola=1); rua2('muro reinaldo', (148.9, 37.5), (148.9, 22.6), 2, muroreinaldo, cola=1); rua2('muro moderno', (209.9, 6.4), (209.9, 36.5), 2, muromoderno, cola=1)
# lado d: x = s1 - s
P('varanda vinho', 'd', 150.6, 161.4, 10.9, 13.4, varandavinho); P('frente vinho', 'd', 148.8, 162.9, 6.4, 5, frentevinho, cola=1); P('cinza reinaldo', 'd', 151.0, 161.0, 25.6, 7, cinzareinaldo)
P('branca 2', 'd', 164.0, 177.0, 10.8, 15.6, branca2); P('coberta 2', 'd', 163.8, 177.2, 6.8, 2.8, coberta2); P('frente 2', 'd', 163.0, 177.6, 6.4, 5, frente2, cola=1); P('fundo laranja', 'd', 163.6, 176.2, 32.0, 5.6, fundolaranja)
P('frontao branco', 'd', 182.2, 192.4, 12.2, 11.4, frontaobranco); P('frente branco', 'd', 177.7, 193.2, 6.4, 5, frentebranco, cola=1); P('fundo escuro', 'd', 177.4, 184.2, 33.0, 9, fundoescuro)
P('galpao claro', 'd', 196.4, 206.6, 8.4, 5.8, galpaoclaro); P('baixa vinho', 'd', 194.0, 205.6, 15.4, 11, baixavinho); P('frente blocos', 'd', 193.3, 209.9, 6.4, 5, frenteblocos, cola=1); P('fundo hip', 'd', 192.6, 204.4, 33.6, 11, fundohip); P('edicula', 'd', 194.2, 198.8, 28.6, 3, edicula)
rua2('lado vinho', (148.8, -6.4), (148.8, -24.6), 2, ladovinho, cola=1); rua2('muro cinza', (148.8, -24.7), (148.8, -39.0), 2, murocinza, cola=1); rua2('lado blocos', (209.9, -27.0), (209.9, -6.4), 2, ladoblocos, cola=1)
VE = 0x9c5346
rua2('divisa moderno', (191.1, 11.0), (191.1, 6.5), 2, muromoderno, cola=1)
P('passeio e', 'e', 149.5, 209.4, 4.5, 1.85, passeio(0x9c9a94, ((13.7, 28.2, 'concreto', 0xa39f95), (28.2, 41.6, 'concreto', 0xb0aea7), (41.6, 59.9, 'concreto', 0xa09a8e))), cola=1)
P('passeio d', 'd', 149.5, 209.4, 4.5, 1.85, passeio(0xb4b0a6, ((0, 16.2, 'concreto', 0x9c968a),), ((16.2, 59.9, .8, 1.2),), 'ladrilho'), cola=1)
OBRAS = R.obras
