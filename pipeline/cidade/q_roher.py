# Rua Padre Roher (SC-108, "Rod. Daniel Bruning" no Street View) entre a 12 de Junho e a Avenida Trombock: fachadas vistas de frente em junho de 2025, medidas nas próprias
# fotos (duas câmeras por prédio) e conferidas com a aérea. s = metros a partir da 12 de Junho; o = distância do eixo; 'e' = sudeste, 'd' = noroeste.
# O quarteirão seguinte está em q_roher2.py e usa as peças daqui.
from leve import *
import leve, inspect
R = Rua((10, -214), (-52, -151)); TIRA = [[-20.2, -214.5], [-33.5, -204.2], [-42.9, -194.8], [-3.1, -176.1], [-11.2, -161.3], [8.0, -161.9]]
J = lambda x, y, w, h, **k: dict(t='j', x=x, y=y, w=w, h=h, **{'fino': 1, **k}) # janela leve: quatro perfis e o montante
MR = 0x6a4632; CR = 0xe3d9c6; CZ = 0x9fa1a2; CH = 0x44474d; BC = 0xe5e4e0
lados = lambda l: [dict(n=2, cq=CI) | v | dict(t='s') if v['t'] == 'j' else v for v in l] # janelas dos lados e fundos: rentes
PF = lambda x, w=.9, c=0xb9bcbe: J(x, .04, w, 2.1, n=1, cq=c, ps=0) # porta de fundos simples
O_ = lambda x, y, w, h, d, vs=(), **k: dict(t='o', x=x, y=y, w=w, h=h, d=d, vs=list(vs), **k) # varanda ou recuo com vãos no fundo
FN = {k: '/usr/share/fonts/' + v for k, v in dict(serif='truetype/crosextra/Caladea-Bold.ttf', gorda='opentype/inter/Inter-Black.otf', ital='opentype/inter/Inter-ExtraBoldItalic.otf', fina='opentype/inter/Inter-Medium.otf', reta='opentype/inter/Inter-Bold.otf').items()}
leve.FONTE_ = ''; exec(inspect.getsource(leve.texto).replace('def texto', 'def texto_').replace('2 if h > .5 else 1', '4 if h > .5 else 3 if h > .25 else 2 if h > .14 else 1').replace('cu.body = s;', 'cu.body = s; cu.font = casas.bpy.data.fonts.load(FONTE_, check_existing=True);'), leve.__dict__)
def texto(p, s, x, y, h, z, c, f='reta', **k): leve.FONTE_ = FN[f]; leve.texto_(p, s, x, y, h, z, c, **k) # letra com a fonte parecida com a da fachada
def balaus(p, x0, x1, y, h, z, c, passo=.17): # guarda-corpo de balaústres
    p.mat('reboco', c); p.cx(x0, x1, y + h - .1, y + h, z - .08, z + .08, 0, ''); p.cx(x0, x1, y, y + .07, z - .07, z + .07, 0, 'b'); n = max(2, round((x1 - x0) / passo)); H = h - .17
    def f(): p.mat('reboco', c); p.tubo([(0, 0, 0), (0, H * .3, 0), (0, H * .72, 0), (0, H, 0)], [.04, .062, .03, .045], 5)
    for i in range(n): p.peca(('bal', round(H, 2), c), x0 + (x1 - x0) * (i + .5) / n, y + .07, z, f)
def guarda(p, x0, x1, y, h, z, c, n=3, tipo='h', post=1.6): # guarda-corpo de réguas deitadas ('h') ou de barras em pé ('v')
    p.mat('liso', c); m = max(1, round((x1 - x0) / post)); [p.cx(a - .03, a + .03, y, y + h, z - .03, z + .03, 0, 'b') for a in np.linspace(x0 + .03, x1 - .03, m + 1)]
    if tipo == 'h': [p.cx(x0, x1, y + h * (i + .75) / n - .06, y + h * (i + .75) / n + .06, z + .03, z + .055, 0, '') for i in range(n)]
    else: p.cx(x0, x1, y + h - .04, y + h, z - .03, z + .03, 0, ''); p.cx(x0, x1, y + .08, y + .11, z - .02, z + .02, 0, ''); p.peca(('gv', round(x1 - x0, 2), c), x0, y, z, lambda: (p.mat('liso', c), [p.cx(q - .008, q + .008, .1, h - .03, -.008, .008, 0, 'bc') for q in np.arange(.12, x1 - x0 - .05, .12)]))
def cartaz(p, x0, x1, y0, y1, z, c, faixas=()): # adesivo ou cartaz de parede: fundo e faixas (x, y em fração)
    p.mat('liso', c); p.cx(x0, x1, y0, y1, z, z + .02, 0, 't'); w, h = x1 - x0, y1 - y0
    for a, b, e, f, k in faixas: p.mat('liso', k); p.cx(x0 + a * w, x0 + b * w, y0 + e * h, y0 + f * h, z + .02, z + .027, 0, 't')
def refl(p, xs, y, z): [pecas.refletor(p, x, y, z, .8, .45) for x in xs] # luminárias de braço por cima do letreiro
def vaso(p, x, z, t, s, c=0xe3e2de, r=.24, h=.5, y=0): # vaso quadrado com planta
    p.mat('reboco', c); p.cx(x - r, x + r, y, y + h, z - r, z + r, 0, 'b'); buxo(p, x, y + h + r * .75, z, r * 1.15) if t == 'buxinho' else planta(p, t, x, z, s); solido(p, x - r, x + r, z - r, z + r, y - 1, y + h)
def limpo(s): return (6.5, 20.5, 28.5, 32.5, 46.5, 54.5, 61.5)[int(s) % 7] # números de folha de vidro que saíram lisos na foto, sem cortina nem persiana
def tufo(p, r, n, w, h, k0, k1, z0, z1, cai=.0): # folhinhas de quatro pontas, viradas para a frente e para cima
    for i in range(n):
        x, y, k = float(r.uniform(0, w)), float(r.uniform(0, h)), float(r.uniform(k0, k1)); a = float(r.uniform(0, 6.3)) if not cai else -math.pi / 2 + float(r.uniform(-1.1, 1.1)) * cai; z = float(r.uniform(z0, z1)); u, v = np.array([math.cos(a), math.sin(a), .35]), np.array([-math.sin(a), math.cos(a), float(r.uniform(-.5, .5))]); o = np.array([x, y, z]); p.mat('grama', VERDES[i % len(VERDES)]); p.quad(o - u * k * .5, o - v * k * .24, o + u * k * .5, o + v * k * .24)
VERDES = (0x6f8f45, 0x86a85a, 0x56743a, 0x9ab86a)
def folhas(p, x0, x1, y0, y1, z, dens=1., cheio=1): # trepadeira e samambaia de parede: placas repetidas de folha miúda sobre fundo verde escuro
    r = np.random.default_rng(round(x0 * 10)); e = .5; nx, ny = max(1, round((x1 - x0) / e)), max(1, round((y1 - y0) / e))
    if cheio: p.mat('grama', 0x3d5228); p.cx(x0 + .05, x1 - .05, y0 + .05, y1 - .05, z, z + .05, 0, 't')
    for i in range(nx):
        for j in range(ny):
            if r.random() < dens: k = int(r.integers(0, 2)); p.peca(('fol', k), x0 + (x1 - x0) * (i + .5) / nx - e / 2 + float(r.uniform(-.06, .06)), y0 + (y1 - y0) * (j + .5) / ny - e / 2, z + .05, lambda: tufo(p, np.random.default_rng(k), 34, e, e, .13, .26, .02, .16, .9))
def sebe(p, x0, x1, y, h, z0, z1): # cerca viva baixa e aparada
    p.mat('grama', 0x3f5529); p.cx(x0 + .04, x1 - .04, y, y + h - .05, z0 + .05, z1 - .05, 0, 'b'); n = max(1, round((x1 - x0) / .8)); d = z1 - z0
    def f():
        r = np.random.default_rng(3); tufo(p, r, 34, .8, h, .1, .17, d - .06, d + .02); b = p.M; p.M = b @ mv(0, h - .06, d) @ np.array([[1, 0, 0, 0], [0, 0, 1, 0], [0, -1, 0, 0], [0, 0, 0, 1.]]); tufo(p, r, 40, .8, d, .1, .17, -.01, .07); p.M = b
    for i in range(n): p.peca(('sebe', round(h, 2), round(d, 2)), x0 + (x1 - x0) * (i + .5) / n - .4, y, z0, f)
def buxo(p, x, y, z, r=.2): # bola de buxinho no vaso
    def f():
        casas.bola(p, 0, 0, 0, r * .86, 0x3d5228, 'grama', 8); q = np.random.default_rng(1)
        for i in range(70):
            a, b = float(q.uniform(0, 6.28)), math.asin(float(q.uniform(-.8, 1))); n = np.array([math.cos(a) * math.cos(b), math.sin(b), math.sin(a) * math.cos(b)]); u = nz(np.cross(n, [.3, 1, .2])); v = np.cross(n, u); o = n * r; p.mat('grama', VERDES[i % 4]); p.quad(o - u * .05, o - v * .03 + n * .02, o + u * .05, o + v * .03 + n * .02)
    p.peca(('buxo', r), x, y, z, f)
def pele(p, a, b, sd): # pano de vidro espelhado de três pisos, juntas finas e algumas folhas abertas para fora
    y0, y1, z = 5.3, 11.75, -.8; n = max(1, round((b - a) / 1.32)); w = (b - a) / n; m = 3; h = (y1 - y0) / m; ab = {(3, 1), (4, 1), (5, 1), (8, 0), (9, 0)} if sd else {(5, 0), (10, 1)}
    for i in range(0, n, 2):
        for j in range(m): q = min(n, i + 2); vidro(p, a + i * w, a + q * w, y0 + j * h, y0 + (j + 1) * h, z, 99, 99, limpo(sd * 37 + i * 5 + j * 3 + 1.5), 49.5 - w) # vão falso de 99 m: quase sem cortina, o vidro fica espelhado como na foto
    p.mat('alu', 0x2a2f36); [p.cx(a + i * w - .014, a + i * w + .014, y0, y1, z, z + .022, 0, 'tcb') for i in range(n + 1)]; [p.cx(a, b, y0 + k * h / 2 - .014, y0 + k * h / 2 + .014, z, z + .02, 0, 'ted') for k in range(2 * m + 1)]
    for i, j in ab: # maxim-ar abertas
        x, y = a + i * w + .03, y0 + j * h + .05; Y = y + h / 2 - .08; p.mat('alu', 0x20252b); A, B, C, D_ = (x, y, z + .42), (x + w - .06, y, z + .42), (x + w - .06, Y, z + .03), (x, Y, z + .03); p.quad(A, B, C, D_); p.quad(D_, C, B, A); 
def vidroso(p): # prédio de vidro da esquina: caixa espelhada com aba escura, embasamento com degraus e floreiras e três lojas de letreiro em balanço
    L, D = p.L, p.D; H = 13.4; T = 3.5; F = .42; xs = L - 2.2; zv = -2.2
    for q, W in (('f', L), ('e', D)):
        with p.lado(q): parede(p, 0, W, p.low if q == 'e' else T, H - .5, 0xa3a5a6, (), base=0, suj=.6)
    p.mat('reboco', CH); p.cx(-.02, L, 11.95, H, -.9, 0, 0, 't'); p.cx(L - .9, L, 11.95, H, -D - .02, -.9, 0, 'fe'); p.cx(-.02, .9, 12.6, H, -D, -.9, 0, 'f'); p.cx(.9, L - .9, 12.6, H, -D - .02, -D + .3, 0, 'ed')
    p.mat('liso', 0xc9cac8); p.cx(.36, L - .8, 11.75, 11.95, -.8, -.42, 0, 't'); p.cx(L - .8, L - .42, 11.75, 11.95, -D + .36, -.42, 0, 'e')
    p.mat('reboco', 0x5d6066); p.cx(-.03, .5, p.low, 11.95, -1.4, 0, 0, 't'); p.mat('reboco', 0xc3c5c4); p.cx(.5, 1.3, 5.3, 11.95, -.95, -.55, 0, 't'); p.mat('reboco', CH); p.cx(L - .9, L, T, 11.95, -D - .02, -D + .36, 0, 'e')
    pele(p, 1.3, L - .8, 0)
    with p.lado('d'): pele(p, .8, D - .36, 1)
    p.mat('reboco', 0xb1aea7); p.cx(.5, L, T, 5.3, -.95, -.5, 0, 't'); p.cx(L - .9, L - .3, T, 5.3, -D, -.95, 0, 'fte'); p.mat('concreto', 0x7f8081); p.quad((0, T, -D), (L - .3, T, -D), (L - .3, T, -.5), (0, T, -.5))
    p.mat('concreto', 0x9a978f); p.quad((.9, H - .5, -.9), (L - .9, H - .5, -.9), (L - .9, H - .5, -D + .3), (.9, H - .5, -D + .3)); p.mat('reboco', CH); p.quad((L - .9, H - .5, -.9), (.9, H - .5, -.9), (.9, H, -.9), (L - .9, H, -.9)); p.quad((L - .9, H - .5, -D), (L - .9, H - .5, -.9), (L - .9, H, -.9), (L - .9, H, -D))
    y = H - .28; p.mat('liso', 0x1c2532); p.cx(1.6, 13.8, y - .05, y, -23.4, -15.6, 0, 'b'); p.mat('alu', 0xb8bdc2); [p.cx(1.6 + i * 1.017 - .02, 1.6 + i * 1.017 + .02, y, y + .02, -23.4, -15.6, 0, 'bft') for i in range(13)]; [p.cx(1.6, 13.8, y, y + .022, -23.4 + i * 1.95 - .03, -23.4 + i * 1.95 + .03, 0, 'bed') for i in range(5)]
    p.mat('reboco', 0xd9d5c6); p.cx(14.2, L - 1.2, H - .5, 15.4, -15.6, -9.4, 0, 'b'); p.mat('zinco', 0xaeb2b3); p.cx(14.1, L - 1.1, 15.4, 15.46, -15.7, -9.3)
    # lojas
    c = 0xb5b2ab
    with p.em(mv(0, 0, zv)): parede(p, .5, xs, p.low, T, c, [V_(.8, F, 4.1, 2.75, n=3, pf=2, cq=PR, ramo=0), V_(5.45, F, 5.65, 2.75, n=4, pf=2, cq=0xb99c6a, ramo=1), V_(11.75, F, 4.55, 2.75, n=3, pf=2, cq=0xb9bcbe, ramo=3)], topo=0, base=0)
    with p.lado('d', .5, xs, -14, zv): parede(p, 0, 14 + zv, p.low, T, c, [V_(.6 + i * 3.75, F, 3.1, 2.75, n=2, cq=PR, ramo=(1, 3, 0)[i]) for i in range(3)], topo=0, base=0)
    with p.lado('f', .5, xs, -14, zv): parede(p, 0, xs - .5, p.low, T, CZ, [PF(1.2)], topo=0)
    for a, b in ((4.92, 5.42), (11.12, 11.62)): # quadros pretos com trama dourada ao lado da loja do meio
        p.mat('liso', 0x1d1c1e); p.cx(a, b, F, T, zv, zv + .06, 0, 't'); p.mat('liso', 0xb08a4e); [p.quad(*[(a + (b - a) * u, y0 + v, zv + .068) for u, v in q]) for y0 in np.arange(F + .1, 2.9, .5) for q in (((0, 0), (.06, 0), (1, .47), (.94, .47)), ((.94, 0), (1, 0), (.06, .47), (0, .47)))]
    p.mat('liso', 0xe9eef2); p.cx(11.8, 16.25, 1.42, 1.62, zv - .28, zv - .27, 0, 't'); [texto(p, 'Ateky', x, 1.47, .1, zv - .27, 0x2242a0, 'ital') for x in (12.5, 14.0, 15.6)]
    # letreiros em balanço
    y0, y1 = 3.32, 4.62
    for a, b, k in ((.06, 5.5, 0xdfddd9), (5.52, 11.24, 0x222022), (11.26, L + .1, 0x24439c)): p.mat('painel', k, 1); p.cx(a, b, y0 - (.06 if k == 0x24439c else 0), y1 + (.1 if k == 0x24439c else 0), -.32, 0, 0, '')
    p.mat('liso', 0xc23a72); [p.disco(1.0 + u, 4.0 + v, .012, r, 14, r * .72) for u, v, r in ((0, 0, .33), (-.2, .17, .16), (.21, .19, .15))]; texto(p, 'Giovanna', 3.2, 3.62, .5, 0, 0xc23a72, 'gorda', larg=3.2); texto(p, 'bijuterias', 4.15, 4.28, .15, 0, 0x3b3438, 'fina')
    p.mat('liso', 0xa98a55)
    for s, x in ((1, 5.6), (-1, 11.16)): [p.quad(*[(x + s * u, v, .01) for u, v in ((q, y0 + .03), (q + .035, y0 + .03), (.035, y0 + .03 + q * .95), (0, y0 + .03 + q * .95))][::s]) for q in (.35, .55, .75, .95, 1.15, 1.32)]
    texto(p, 'Adele', 8.38, 3.72, .68, 0, 0xd9bd86, 'serif', larg=1.95); texto(p, 'Moda e Acessórios', 8.38, 3.46, .12, 0, 0xc9ab72, 'fina', larg=1.6)
    texto(p, 'Ateky', 13.35, 3.8, .66, 0, 0xf2f3f5, 'ital', larg=2.2); p.mat('liso', 0xc8303a); p.quad((12.3, 3.66, .012), (14.3, 3.7, .012), (14.3, 3.76, .012), (12.3, 3.72, .012)); texto(p, 'internet', 13.9, 3.45, .17, 0, 0xe8eaf0, 'fina'); texto(p, 'CONECTANDO', 16.2, 4.12, .15, 0, 0xe8eaf0); texto(p, 'SUA VIDA', 16.6, 3.84, .15, 0, 0xe8eaf0)
    for a, b, k in ((-4.6, -.32, 0x24439c), (-9.6, -4.6, 0x2b2e35)): p.mat('painel', k, 1); p.cx(L - .2, L + .1, y0, y1, a, b, 0, 'e')
    p.mat('liso', 0xe2e5ea); p.cx(L + .1, L + .115, 3.8, 4.05, -3.9, -.9, 0, 'e'); p.cx(L + .1, L + .115, 3.85, 4.0, -8.8, -5.6, 0, 'e'); refl(p, (2.4, 7.5, 9.2), 4.66, -.3)
    # embasamento, degraus e floreiras
    p.mat('concreto', 0xb7b2a8); G = -1.1; p.cx(.5, xs, p.low, F, -14, G - .5, 0, 'tb'); p.cx(xs, L - .1, p.low, .02, -14, G, 0, 'tbe'); p.mat('granito', 0xcfc4b4)
    for i in range(2): [p.cx(a, b, p.low, F * (2 - i) / 3, G - .5, G - .2 + i * .3, 0, 'tb') for a, b in ((.5, 2.1), (7.3, 9.1))]; [solido(p, a, b, G - .5, G - .2 + i * .3, -1, F * (2 - i) / 3) for a, b in ((.5, 2.1), (7.3, 9.1))]
    for a, b in ((2.1, 7.3), (9.1, xs)):
        p.mat('reboco', 0xb3b1ac); p.cx(a, b, p.low, F + .02, G - .5, G + .2, 0, 'tb'); sebe(p, a + .06, b - .06, F + .02, .36, G - .44, G + .14); solido(p, a, b, G - .5, G + .2, -1, .8)
    # garagem aberta sob o prédio (fotos da 12 de Junho)
    p.mat('reboco', 0xb9b6ae); [p.cx(L - 1.0, L - .55, -1.4, T, z - .22, z + .22, 0, 'bc') for z in (-7.6, -14.2, -20.2)]; p.mat('concreto', 0x8e8a82); p.quad((xs - 8, .02, -14), (L, .02, -14), (L, .02, -D), (xs - 8, .02, -D)); p.mat('concreto', 0x8a857b); p.cx(L - .1, L - .08, -1.6, .02, -D, G, 0, 'ecb')
    with p.em(mv(xs - 8, 0, -14, math.pi / 2)): parede(p, 0, D - 14, 0, T, 0xb9b5ab, [], topo=0)
    with p.em(mv(0, 0, -D + .02)): parede(p, xs - 8, L - .36, 0, T, 0xb9b5ab, [], topo=0)
    p.mat('reboco', 0x6b6f73); p.cx(L - .35, L - .18, -1.4, 2.0, -D, -21.2, 0, 'b')
    for i in range(7): planta(p, ['azaleia', 'ligustro', 'vasocapim'][i % 3], L - 1.4, -4.2 - i * 1.3, [.9, .38, 1.1][i % 3])
    solido(p, .5, xs, -14, zv, -1, T); solido(p, .5, xs, zv, G - .5, -1, F); solido(p, 0, .5, -D, 0, -1, H); solido(p, .5, xs - 8, -D, -14, -1, T); solido(p, L - .4, L - .15, -D, -21.2, -1, 2); solido(p, xs - 8, L, -D, -D + .2, -1, T); solido(p, .5, L - .3, -D, -.5, T, H); solido(p, 0, L, -.5, 0, y0, y1); [solido(p, L - 1.0, L - .55, z - .22, z + .22, -1, T) for z in (-7.6, -14.2, -20.2)]
def jardimvidro(p): # canteiro de arbustos encostado na empena do prédio de vidro e entrada de bloquete sextavado
    L = p.L; tapete(p, 0, L, -26, 0, 'ladrilho', 0x857f76, .185, 3); tapete(p, L - 2.6, L - .2, -22, -2.2, 'grama', 0xffffff, .2, 3)
    for i, (x, z, s) in enumerate(((1.2, -3.4, .62), (1.5, -5.3, .7), (1.0, -7.3, .6), (1.6, -9.4, .74), (1.1, -11.8, .6), (1.4, -14.4, .7))): planta(p, 'ligustro', L - x, z, s, 1); planta(p, 'ligustro', L - x - .5, z - .8, s * .6, 1)
    p.mat('madeira', 0x5a4a3a); p.cx(L - 1.75, L - 1.5, -.3, .95, -2.7, -2.45, 0, 'b'); solido(p, L - 1.75, L - 1.5, -2.7, -2.45, -1, .95)
def salao(p): # sobrado branco com varanda corrida de balaústres, faixa de pedra cinza e a loja rosa embaixo; escada do lado esquerdo
    L, D = p.L, p.D; c = 0xe2e0da; z = -1.5; F = 3.5; sd = [J(3, 4.6, 1.3, 1.1, n=2), J(9, 4.6, 1.3, 1.1, n=2), J(14, 4.6, 1.3, 1.1, n=2)]
    corpo(p, 0, L, -D, z, F, c, [V_(1.75, .2, 1.75, 2.35, n=2, cq=0xdfe0df, ramo=3), V_(5.05, .06, 1.6, 2.5, n=2, pf=1, cq=0x3a3d40, ramo=3)], lados([J(4, 1.4, 1.3, 1, n=2), J(11, 1.4, 1.3, 1, n=2)]), (), [PF(4)]); corpo(p, 0, L, -D, z, 6.6, c, [dict(t='i', x=.95, y=F + .02, w=2, h=2.25, n=3, mh=3, mv=1, cq=0xe9e8e4, ps=0), J(5.1, 4.55, 1.6, 1.3, n=2, cq=0x55585c)], lados(sd), lados(sd), lados(sd[:1]), y0=F)
    cartaz(p, .1, 1.7, .25, 2.45, z, 0xe3dcd8, ((0, 1, .74, 1, 0xefeae6), (.45, 1, 0, .74, 0xc97f96), (.52, .72, .08, .56, 0xe0a9b8), (.76, .94, .08, .5, 0xe6bcc8), (0, .45, .12, .6, 0xb98a72))); cartaz(p, 3.52, 5.02, .1, 2.5, z, 0xd3949c); texto(p, 'Più Bella', 4.27, 1.35, .36, z + .02, 0xf3ecea, 'fina', larg=1.25)
    p.mat('pedra', 0x9aa3b0); p.cx(0, L, 2.72, F, z, 0, 0, 't'); p.mat('reboco', c); p.cx(0, L, F, F + .06, z, 0, 0, 'tb'); balaus(p, .2, L - .2, F + .06, .82, -.12, 0xe6e4df); p.mat('reboco', 0xe6e4df); [p.cx(x, x + .2, F, 6.6, -.22, -.02, 0, 'bc') for x in (0, L / 2 - .1, L - .2)]
    p.mat('reboco', 0xd5d3cc); p.cx(-.8, L + .85, 6.6, 7.35, -D - .3, .75, 0, ''); p.mat('zinco', 0x8f9294); p.cx(-.84, L + .89, 7.35, 7.4, -D - .34, .79, 0, 'b'); p.mat('reboco', 0xcfccc4); p.cx(1.5, L - .5, 7.4, 8.1, -D + 1, -4.5, 0, 'b')
    p.mat('concreto', 0xa9a49a); n = 12 # escada
    for i in range(n): p.cx(-1.35, -.02, -.6, F * (i + 1) / n, -2.2 - (i + 1) * .3, -2.2 - i * .3, 0, 'tb')
    p.mat('liso', 0xe4e4e2); p.tubo([(-1.3, 1.1, -2.2), (-1.3, F + 1, -2.2 - n * .3)], .025, 4); [p.cx(-1.32, -1.28, F * k / n, F * k / n + 1, -2.24 - k * .3, -2.2 - k * .3, 0, 'b') for k in (0, 3, 6, 9)]
    with p.lado('d', 0, L, -D, z): split(p, 2.2, 5.2, 0)
    suporte(p, L - .35, 6.2, -.02); medidor(p, 7.2, 1.2, z, 1); solido(p, 0, L, -D, z, -1, 7.35); solido(p, 0, L, z, 0, 2.72, 7.35); solido(p, -1.35, 0, -2.2 - n * .3, -2.2, -1, F + 1)
def quatroaguas(p): # sobrado branco de duas varandas com régua de madeira branca, bloco do meio com duas frestas, loja de bebê e floricultura
    L, D = p.L, p.D; c = 0xe4e2dc; F = 3.95; z = -1.75; m0, m1 = 6.75, 9.1; VI = 0x8b8b88
    corpo(p, .5, L - .3, -D, z, F, c, [P_(1.0, .85, 2.25, pc=0xdedcd6), J(1.0, 2.75, .85, .32, n=1, cq=0xd4d6d6), V_(3.55, .16, 2.55, 2.45, n=2, pf=1, cq=PR, ramo=1), V_(8.95, .16, 1.95, 2.5, n=2, pf=1, cq=PR, ramo=2)], lados([J(k, 1.2, 1.3, 1, n=2) for k in (5, 11)]), (), [PF(3), PF(9)])
    q = [dict(t='i', x=2.3, y=F + .06, w=2.15, h=2.2, n=3, mh=3, mv=1, cq=0xeae9e5, ps=0), dict(t='i', x=9.65, y=F + .06, w=1.7, h=2.1, n=2, mh=3, mv=1, cq=0xeae9e5, ps=0)]; w = [J(k, 4.9, 1.3, 1.1, n=2, cq=0xe4e2dc) for k in (4, 10, 16)]
    corpo(p, .5, L - .1, -D, z, 6.9, c, q, lados(w), lados(w), lados(w[:2]), y0=F)
    p.mat('reboco', 0xe8e6e1); p.cx(0, L, F - .3, F + .02, z, 0, 0, 't'); [p.cx(a, b, F, 6.9, -.28, 0, 0, 'bc') for a, b in ((0, .3), (L - .25, L))]
    with p.em(mv(0, 0, .04)): parede(p, m0, m1, F - .3, 6.9, 0xe9e7e2, [J(m0 + .5, 5.2, .38, 1.2, n=1, cq=0x6b6e70), J(m0 + 1.45, 5.2, .38, 1.2, n=1, cq=0x6b6e70)], base=0)
    p.mat('reboco', 0xe4e2dc); [p.quad(*q) for q in (((m0, F, .04), (m0, 6.9, .04), (m0, 6.9, z), (m0, F, z)), ((m1, F, z), (m1, 6.9, z), (m1, 6.9, .04), (m1, F, .04)))]
    guarda(p, .3, m0, F, 1.0, -.08, 0xeceae5); guarda(p, m1, L - .25, F, 1.0, -.08, 0xeceae5)
    with p.em(mv(.12, 0, 0, -math.pi / 2)): guarda(p, z, -.1, F, 1.0, 0, 0xeceae5)
    p.mat('reboco', 0xd6d4cc); p.cx(-.8, L + .5, 6.9, 7.45, -D - .3, .85, 0, ''); p.mat('reboco', 0xc9c6bd); p.cx(-.9, L + .6, 7.45, 7.95, -D - .4, .95, 0, 'c'); quatro_aguas(p, 0, L, -D, 0, 7.97, 1.7, .9, 0x7b7069, 'fibro', 0xc9c6bd, 0)
    # loja de bebê: empena preta, faixa cobre, painel branco com coroa de folhas (o nome não dá para ler por inteiro)
    a, b = 2.35, 6.2; p.mat('liso', 0x26272a); [p.quad(*q) for q in (((a - .08, 3.28, z + .09), (a + .02, 3.2, z + .09), ((a + b) / 2, 3.78, z + .09), ((a + b) / 2, 3.9, z + .09)), (((a + b) / 2, 3.78, z + .09), (b - .02, 3.2, z + .09), (b + .08, 3.28, z + .09), ((a + b) / 2, 3.9, z + .09)))]; [p.cx(x, x + .09, .1, 3.26, z, z + .1, 0, 't') for x in (a - .05, b - .05)]
    p.mat('painel', 0x96583f, 1); p.cx(a + .04, b - .05, 2.66, 3.24, z, z + .07, 0, 't'); recado(p, a + 1.5, b - .1, 2.78, 2.98, z + .07, 0xe2c9a8, 1); p.mat('liso', 0xefedea); p.cx(a + .04, 3.55, .16, 2.66, z, z + .05, 0, 't'); p.mat('liso', 0x35443a); p.disco(a + .62, 1.72, z + .055, .42, 16, .36); p.mat('liso', 0xc98a92); p.disco(a + .52, 1.76, z + .056, .2, 10, .15); p.disco(a + .72, 1.66, z + .056, .17, 10, .12)
    p.mat('granito', 0xbdb7ac); p.cx(a, b, -.6, .15, z, z + .7, 0, 'tb'); solido(p, a, b, z, z + .7, -1, .15); [vaso(p, x, z + .45, 'buxinho', .45, 0xb79a80, .17, .5, .15) for x in (a + .35, a + .8)]
    p.mat('reboco', 0xe9e7e2); [p.cx(x, x + .28, 0, F - .3, z, z + .1, 0, 'tbc') for x in (6.35, 7.05, 8.5)]
    p.mat('madeira', 0x8a5632); [p.cx(6.95, 8.5, y, y + .09, z + .1, z + .14, 0, 't') for y in np.arange(.75, 2.75, .13)]; p.cx(6.9, 8.55, .6, .68, z + .1, z + .5, 0, 't'); folhas(p, 7.0, 8.45, .75, 2.6, z + .12, .55, 0); [planta(p, t, x, z + .4, s) for t, x, s in (('azaleia', 7.2, .5), ('samambaia', 7.8, .6), ('azaleia', 8.3, .5), ('jeriva', 6.55, .16))]
    cartaz(p, 9.35, 11.4, 2.8, 3.62, z, 0xe6e4df); texto(p, 'San Flores', 10.38, 2.98, .36, z + .02, 0x2f2c2c, 'serif', larg=1.7); p.mat('liso', 0xa8324a); p.disco(9.62, 3.42, z + .03, .1, 10)
    folhas(p, 11.5, 12.6, .2, 3.6, z); folhas(p, 11.3, 12.95, 1.3, 3.75, z + .04, .6, 0); folhas(p, 11.2, 12.4, 3.0, 3.85, z + .06, .7, 0); [planta(p, t, x, z + .5, s) for t, x, s in (('touceira', 11.7, .5), ('azaleia', 12.2, .9), ('samambaia', 11.2, .7))]; vaso(p, 12.75, z + .75, 'touceira', .4); vaso(p, 9.1, z + .45, 'azaleia', .6, 0x4a4540, .16, .3)
    split(p, 12.0, 6.0, z); suporte(p, L - .4, 6.6, .0); refl(p, (4.3,), 3.3, z + .05); solido(p, .5, L - .1, -D, z, -1, 7.9); solido(p, 0, L, z, 0, F - .3, 7.9)
def patiolojas(p): # vagas de bloquete sextavado na frente das duas lojas
    L = p.L; tapete(p, 0, L, -6.2, 0, 'ladrilho', 0x857f76, .185, 3); tapete(p, .4, 3.2, -1.3, -.2, 'grama', 0xffffff, .2, 3); [planta(p, 'azaleia', x, -.7, s) for x, s in ((14.6, .7), (15.2, .5))]
def paineled(p): # canto do lote vizinho: painel de propaganda num poste preto, armário de telefonia, caixas de luz e muro branco
    L = p.L; tapete(p, 0, L, -26, 0, 'ladrilho', 0x857f76, .185, 3); p.mat('concreto', 0xa9a49a); p.cx(L - 1.6, L - .4, -.4, .3, -3.5, -2.3, 0, 'b'); p.mat('liso', 0x1d1f22); p.cx(L - 1.1, L - .9, .2, 2.5, -3, -2.8, 0, 'b'); p.cx(L - 2.35, L + .15, 2.45, 4.6, -3.1, -2.75, 0, '')
    p.mat('liso', 0x14352a); p.quad((L - 2.22, 2.58, -2.74), (L + .02, 2.58, -2.74), (L + .02, 4.47, -2.74), (L - 2.22, 4.47, -2.74)); p.mat('liso', 0x3f7d86); p.quad((L - 2.0, 3.45, -2.735), (L - 1.0, 3.45, -2.735), (L - 1.0, 4.0, -2.735), (L - 2.0, 4.0, -2.735)); p.mat('liso', 0xb7a6c8); p.quad((L - 2.0, 2.8, -2.735), (L - .2, 2.8, -2.735), (L - .2, 3.25, -2.735), (L - 2.0, 3.25, -2.735)); p.mat('liso', 0xd8dcd6); p.quad((L - 1.7, 4.15, -2.735), (L - .5, 4.15, -2.735), (L - .5, 4.28, -2.735), (L - 1.7, 4.28, -2.735))
    with p.em(mv(.16, 0, 0, math.pi / 2)): mureta(p, .4, 22, 2.0, 0xe2dfd8, e=.16)
    p.mat('reboco', 0xd9d6cd); p.cx(.5, 2.0, -.3, 1.45, -2.0, -1.2, 0, 'b'); p.cx(.4, 2.1, 1.45, 1.53, -2.1, -1.1, 0, ''); p.mat('liso', 0xc4c2ba); p.cx(.6, 1.22, .35, 1.35, -1.2, -1.18, 0, 't'); p.cx(1.28, 1.9, .35, 1.35, -1.2, -1.18, 0, 't')
    with p.em(mv(.2, 0, -5.6, math.pi / 2)): medidor(p, 0, .9, 0, 3)
    solido(p, 0, .2, -22, -.4, -1, 2); solido(p, .5, 2, -2, -1.2, -1, 1.5); solido(p, L - 1.6, L - .4, -3.5, -2.3, -1, .3); solido(p, L - 1.1, L - .9, -3, -2.8, 0, 4.6); solido(p, L - 2.35, L + .15, -3.1, -2.75, 2.45, 4.6)
# ---------- sudeste ----------
def sol(p): # sobrado creme de duas varandas de balaústre, laje grossa corrida e quatro vãos de loja
    L, D = p.L, p.D; H = 7.35; c = CR; z = 0; dl = lambda x, w: J(x, 4.18, w, 1.75, n=3, cq=0xa9adae, ps=0); f = lambda k, y, w=1.7, h=1.25: J(k - w / 2, y, w, h, n=2, cq=MR)
    corpo(p, 0, L, -D, 0, H, c, [V_(1.7, .06, 1.95, 2.55, n=2, pf=1, cq=0x3f4244, ramo=0), V_(4.7, .06, 1.95, 2.55, n=2, cq=0x3f4244, ramo=3), P_(8.0, .92, 2.5, pc=0x6b3f2a), V_(11.05, .06, 1.7, 2.55, n=2, pf=1, cq=0x2f4038, ramo=3), O_(.5, 4.15, 3.65, 2.1, 1.4, [dl(1.75, 1.7)], fc=0xd9cdb6), J(5.7, 5.0, 1.85, 1.2, n=4, cq=0xc9ccca), J(10.75, 5.0, 1.85, 1.2, n=4, cq=0xc9ccca), O_(14.2, 4.15, L - 14.5, 2.1, 1.4, [dl(14.6, 1.7)], fc=0xd9cdb6)],
        lados([f(4, 1.1), f(8, 1.1), f(5, 4.9), f(9, 4.9)]), lados([f(3.7, 1.0), f(8.0, 1.0), f(3.7, 4.7), f(8.0, 4.7)]), lados([f(13, 4.7), f(16.5, 4.7)]))
    p.mat('reboco', 0xe6dcc8); p.cx(0, L + .25, 2.75, 4.15, 0, .5, 0, 't'); p.mat('concreto', 0x8f8a80); p.cx(1.6, L + .7, 2.67, 2.75, 0, .8, 0, 't'); balaus(p, .5, 4.15, 4.15, .78, .3, 0xc9ad84); balaus(p, 14.2, L - .3, 4.15, .78, .3, 0xc9ad84)
    p.mat('reboco', 0xe9e0ce); p.cx(-1.0, L + 1.0, H, 7.95, -D - .95, 1.0, 0, 'c'); p.mat('concreto', 0x9d978a); p.cx(-1.04, L + 1.04, 7.95, 8.05, -D - .99, 1.04, 0, ''); quatro_aguas(p, 0, L, -D, 0, 8.06, 2.0, .95, 0xa1978c, 'fibro', 0x9d978a, 0)
    p.mat('painel', 0x2438a6, 1); p.cx(1.1, 5.5, 2.85, 3.98, .5, .62, 0, 't'); texto(p, 'JÁ VIROU MANIA', 3.3, 3.42, .33, .62, 0xf2f3f6, 'ital', larg=3.9, deita=.15); recado(p, 3.8, 5.3, 3.0, 3.16, .62, 0xd9def0, 1)
    p.mat('painel', 0xb98873, 1); p.cx(11.5, 15.15, 2.72, 3.85, .5, .62, 0, 't'); texto(p, 'SOL', 12.65, 3.16, .5, .62, 0xf4eee8, 'serif', larg=1.15); texto(p, 'Aviamentos', 14.2, 3.42, .2, .62, 0xf4eee8, 'fina', larg=1.35); texto(p, 'e Decorações', 14.2, 3.14, .17, .62, 0xf4eee8, 'fina', larg=1.45)
    cartaz(p, 15.05, 16.8, .4, 2.6, 0, 0xcf929a); texto(p, 'SOL', 15.9, 1.72, .42, .02, 0xf6ecec, 'serif', larg=1.0); texto(p, 'Aviamentos', 15.9, 1.38, .17, .02, 0xf6ecec, 'fina', larg=1.1); texto(p, 'e Decorações', 15.9, 1.12, .15, .02, 0xf6ecec, 'fina', larg=1.15)
    p.mat('liso', 0x5e4a3c); p.cx(18.0, 18.4, 1.7, 2.05, 0, .06, 0, 't'); p.mat('concreto', 0xb3ab9d); p.cx(0, L, -.8, .05, 0, .35, 0, 'tb'); solido(p, 0, L, 0, .35, -1, .05); medidor(p, .5, 1.2, 0, 1); suporte(p, .3, 6.9, 0); solido(p, 0, L, -D, 0, -1, 8); solido(p, 0, L, 0, .5, 2.75, 4.2)
def patiosol(p): # vagas de paralelepípedo na frente da loja creme
    L = p.L; tapete(p, 0, L, -2.5, 0, 'ladrilho', 0x7f766b, .185, 3); portao_(p, L - 1.15, L - .1, 2.1, 0x7d776d, 1, -2.8, .12, 1); solido(p, L - 1.2, L, -2.9, -2.7, -1, 2.1)
def total(p): # torre bege da escada, pano de vidro espelhado de quatro pisos e a loja de letreiro laranja
    L, D = p.L, p.D; t = 2.6; zg = -3.7; zs = -3.1; bg = 0xc9c4b8; cz = 0xa5a9ae; T = 4.15; Hv = 13.2; Ht = 14.7; HT = 17.3
    corpo(p, 0, t, -9, 0, HT, bg, [J(1.15, 13.1, .75, .62, n=1, cq=0x9a9c9c)], (), (), (), suj=.4); laje(p, 0, t, -9, 0, HT - .02, 0x9b978d); p.mat('liso', 0xb4afa3); [p.cx(.0, t, y, y + .015, 0, .006, 0, 'tb') for y in np.arange(.9, HT, .9)]; p.mat('zinco', 0x9da0a1); p.cx(-.05, t + .05, HT, HT + .06, -9.05, .05, 0, 'b')
    w = [J(k, y, 1.5, 1.1, n=2, cq=PR) for k in (10, 17, 23) for y in (5.6, 8.6, 11.6)]
    corpo(p, 0, L, -D, zg - .05, Ht - .6, cz, (), lados(w), (), lados([J(k, y, 1.5, 1.1, n=2, cq=PR) for k in (2, 7.5) for y in (5.6, 8.6, 11.6)]), suj=.4)
    laje(p, 0, L, -D, -9, Ht - .62); laje(p, t, L, -9, zg, Ht - .62)
    # vidro: sete panos por oito fiadas, dobrando na lateral da torre
    n, m = 7, 8; e = (L - t) / n; h = (Hv - T) / m
    for i in range(0, n, 2): [vidro(p, t + i * e, t + min(n, i + 2) * e, T + j * h, T + (j + 2) * h, zg, 99, 99, limpo(31.5 + i * 5 + j * 3), 49.5 - e) for j in range(0, m, 2)]
    p.mat('alu', 0x2a2f36); [p.cx(t + i * e - .015, t + i * e + .015, T, Hv, zg, zg + .025, 0, 'tcb') for i in range(1, n + 1)]; [p.cx(t, L, T + j * h - .015, T + j * h + .015, zg, zg + .022, 0, 'ted') for j in range(m + 1)]
    with p.lado('d', 0, t, -9, 0): 
        for j in range(0, m, 2): vidro(p, 1.7, 3.7, T + j * h, T + (j + 2) * h, .03, 99, 99, limpo(77.5 + j * 4), 49.5)
        p.mat('alu', 0x2a2f36); [p.cx(1.7, 3.7, T + j * h - .015, T + j * h + .015, .03, .05, 0, 'ted') for j in range(m + 1)]; [p.cx(x - .015, x + .015, T, Hv, .03, .05, 0, 'tcb') for x in (1.7, 2.7)]
    p.mat('alu', 0x74787c); p.cx(t, L + .02, Hv, Ht, zg - .3, zg + .45, 0, 't'); p.cx(L - .2, L + .02, Ht - .7, Ht, -D, zg - .3, 0, 'f'); p.mat('zinco', 0x9da0a1); p.cx(t, L + .04, Ht, Ht + .05, zg - .32, zg + .48, 0, 'b')
    # loja
    with p.em(mv(0, 0, zs)): parede(p, t, L, p.low, T, 0xb7b4ad, [V_(2.75, .12, 2.75, 2.6, n=2, cq=PR, ramo=1), V_(5.85, .06, 2.65, 2.66, n=2, pf=1, cq=PR, ramo=1), V_(8.85, .12, 2.0, 2.6, n=2, cq=PR, ramo=1)], base=0, topo=0)
    p.mat('painel', 0xd9683c, 1); p.cx(t + .05, 11.55, 2.72, 4.12, zs, 0, 0, 't'); p.mat('concreto', 0xb9b6ae); p.quad((t, 4.13, 0), (11.55, 4.13, 0), (11.55, 4.13, zg), (t, 4.13, zg))
    texto(p, 'TOTAL', 7.05, 3.34, .66, .0, 0xf0eef2, 'gorda', larg=3.5, grosso=.035); texto(p, 'TOTAL', 7.05, 3.34, .66, .035, 0x3a2f9c, 'gorda', larg=3.4); texto(p, 'mais', 8.0, 2.82, .48, .0, 0xf4f1ee, 'gorda', larg=1.75)
    p.mat('liso', 0xf0eef0); p.cx(9.3, 9.72, 3.4, 3.78, 0, .02, 0, 't'); p.tubo([(9.4, 3.78, .015), (9.42, 3.95, .015), (9.6, 3.95, .015), (9.62, 3.78, .015)], .02, 4); p.mat('liso', 0x3a2f9c); p.disco(9.51, 3.58, .025, .09, 8); recado(p, 9.7, 11.4, 2.84, 3.0, 0, 0xf0cdbd, 1)
    
    for i, (x, h, k) in enumerate(((3.25, .62, 0x2f4672), (4.75, .55, 0x4a6492), (3.65, .82, 0x3d5580), (4.35, .78, 0x24385e), (4.0, .6, 0xd5dbe4))): # turma do cartaz, só em mancha
        q = .012 + i * .004; p.mat('liso', k); p.quad((x - .2, 2.76, q), (x + .2, 2.76, q), (x + .19, 2.76 + h * .8, q), (x - .19, 2.76 + h * .8, q)); p.quad((x - .19, 2.76 + h * .8, q), (x + .19, 2.76 + h * .8, q), (x + .06, 2.76 + h, q), (x - .06, 2.76 + h, q)); p.mat('liso', 0xc79878); p.disco(x, 2.85 + h, q, .1, 10); p.mat('liso', 0x3a2a22); p.disco(x, 2.89 + h, q + .002, .1, 10, .055)
    cartaz(p, 10.95, 11.35, .1, 2.6, zs, 0xd9683c, ((.15, .85, .7, .85, 0xe9e4e0), (.1, .9, .45, .6, 0x4a5c9a), (.15, .85, .15, .3, 0xe0b04a)))
    with p.em(mv(0, 0, -.9)): cartaz(p, 11.3, 11.75, .5, 3.5, 0, 0xd9683c, ((.15, .85, .86, .94, 0x5a4a9a), (.1, .9, .6, .75, 0xc9d3dc), (.15, .8, .35, .5, 0xc23a3a), (.2, .9, .1, .25, 0xe0b04a))); p.mat('concreto', 0xb7b2a8); p.cx(11.25, 11.8, -.6, .5, -.15, .05, 0, 'b')
    texto(p, 'PREÇO', 6.9, .84, .07, -.33, 0xf2f2f0, 'gorda'); texto(p, 'MÁXIMO', 6.9, .73, .07, -.33, 0xf2f2f0, 'gorda'); texto(p, '25', 6.9, .42, .2, -.24, 0xf2f2f0, 'gorda'); tapete(p, t, L, zs, 0, 'ladrilho', 0xa7a29a, .06, 3)
    p.mat('madeira', 0xd9683c); [p.quad(*q) for q in (((6.6, .07, -.2), (7.2, .07, -.2), (7.1, 1.1, -.5), (6.7, 1.1, -.5)), ((7.2, .07, -.8), (6.6, .07, -.8), (6.7, 1.1, -.5), (7.1, 1.1, -.5)))]; p.cx(6.68, 7.12, .2, .32, -.24, -.2, 0, 't'); [planta(p, 'touceira', x, zz, s) for x, zz, s in ((2.0, .5, .5), (.9, .45, .4), (11.55, -.35, .55))]
    solido(p, 6.6, 7.2, -.8, -.2, -1, 1.1); solido(p, 0, t, -9, 0, -1, HT); solido(p, 0, L, -D, zs, -1, Ht); solido(p, t, 11.55, zs, 0, 2.72, 4.15); solido(p, 11.25, 11.8, -1.05, -.85, -1, 3.5)
def sparta(p): # barbearia de fachada preta: letreiro em balanço, cercas de ripa, deque escuro com mesas e a sala no fundo
    L, D = p.L, p.D; k = 0x24262a; z = -4.6; T = 3.5
    corpo(p, 0, L, -D, z, T, 0x34373b, [V_(.5, .06, 1.6, 2.4, n=2, cq=PR, ramo=3), V_(2.5, .06, 1.6, 2.4, n=2, pf=1, cq=PR, ramo=3)], (), (), [PF(1.5)], suj=.4); telha(p, (L, T + .02, -D - .2), (0, T + .02, -D - .2), (0, T + .45, z), (L, T + .45, z), 0x7d7f80, 'fibro'); p.mat('reboco', 0x34373b); p.cx(0, L, T, T + .5, z - .02, z + .12, 0, '')
    p.mat('reboco', 0x2f3236); p.cx(0, .12, p.low, T, z, -1.6, 0, 'b'); p.cx(L - .12, L, p.low, T, z, -1.0, 0, 'b'); p.mat('liso', k); [p.cx(x, x + .1, p.low, 2.45, -.12, -.02, 0, 'bc') for x in (.55, L - .15)]; [p.cx(x, x + .1, 2.35, 2.45, z, -.1, 0, 'tf') for x in (.55, L / 2, L - .15)]
    telha(p, (.3, 2.5, -.2), (L, 2.5, -.2), (L, 2.75, z), (.3, 2.75, z), 0x55585a, 'fibro'); p.mat('painel', 0x26262a, 1); p.cx(0, L - .05, 2.28, 3.42, -.14, 0, 0, ''); p.mat('zinco', 0xb9b6ac); [p.cx(*q, 0, .012, 0, 't') for q in ((0, L - .05, 3.39, 3.42), (0, L - .05, 2.28, 2.31))]
    ouro = 0xcdbd94; texto(p, 'SPARTA', L / 2, 2.78, .36, 0, ouro, 'serif', larg=1.95); texto(p, 'BARBEARIA', L / 2, 2.52, .12, 0, ouro, 'serif', larg=.75)
    p.mat('liso', ouro)
    def busto(): # perfil de guerreiro: elmo com crista, rosto e ombro
        p.mat('liso', ouro); q = lambda P: p._p([(x, y, 0) for x, y in P], [(0, 0, 1)] * 4, [(0, 0)] * 4, [(0, 1, 2), (0, 2, 3)])
        fo = [(-.03, .47), (.0, .36), (.07, .33), (.115, .22), (.1, .1), (.03, 0)]; de = [(-.05, .47), (-.04, .34), (-.075, .27), (-.02, .2), (.0, .1), (-.03, .03)]
        for a, b, c, e in zip(de, de[1:], fo, fo[1:]): q([a, b, e, c])
        q([(-.13, .2), (-.12, .175), (-.07, .19), (-.07, .21)]); q([(-.075, .27), (-.08, .12), (-.055, .1), (-.045, .25)])
    for x in (.62, L - .68): p.peca(('busto',), x, 2.5, .012, busto)
    p.mat('painel', 0x26262a, 1); p.cx(-.04, .06, 2.28, 3.35, -2.0, -.14, 0, '')
    with p.em(mv(-.04, 0, -2.0, -math.pi / 2)): texto(p, 'SPARTA', .95, 2.76, .24, 0, ouro, 'serif', larg=1.1)
    p.mat('liso', 0xe3e2dc); a = np.linspace(0, math.pi, 9); [p.tubo([(L * .66 + r * math.cos(t), 3.42 + r * .5 * math.sin(t), -1.4) for t in a], .02, 4) for r in (.6, .95)]; [p.cx(L * .66 + .78 * math.cos(t) - .015, L * .66 + .78 * math.cos(t) + .015, 3.42 + .3 * math.sin(t), 3.42 + .47 * math.sin(t), -1.42, -1.38, 0, '') for t in a[1:-1]]
    p.mat('madeira', 0x5b4a3c); p.cx(.6, L - .1, -.5, .1, z, -.02, 0, 'tb')
    for a, b in ((.7, 2.15), (3.05, L - .15)): p.mat('madeira', 0x6b5442); [p.cx(a, b, y, y + .13, -.1, -.06, 0, '') for y in (.2, .42, .64, .84)]; [p.cx(x, x + .08, .1, .97, -.14, -.1, 0, 'b') for x in (a, b - .08)]; solido(p, a, b, -.15, -.05, -1, 1)
    def mesa(): p.mat('madeira', 0x9a5f34); p.cx(-.3, .3, .72, .76, -.3, .3, 0, ''); [p.cx(x - .02, x + .02, 0, .72, y - .02, y + .02, 0, 'bc') for x in (-.25, .25) for y in (-.25, .25)]; [(p.cx(s * .62 - .19, s * .62 + .19, .43, .46, -.19, .19, 0, ''), p.cx(s * .8 - .02, s * .8 + .02, .46, .88, -.19, .19, 0, ''), [p.cx(s * .62 + u - .018, s * .62 + u + .018, 0, .43, v - .018, v + .018, 0, 'bc') for u in (-.16, .16) for v in (-.16, .16)]) for s in (-1, 1)]
    for x in (1.45, 3.65): p.peca(('mesa',), x, .1, -1.2, mesa); solido(p, x - .8, x + .8, -1.5, -.9, -1, .86)
    p.mat('liso', 0xe6e6e4); p.tubo([(L - .02, 1.3, -.35), (L - .02, 1.95, -.35)], .07, 6, 0, 1); p.mat('liso', 0xb8323a); [p.cx(L - .1, L + .06, y, y + .07, -.42, -.27, 0, '') for y in (1.4, 1.75)]; p.mat('liso', 0x2f55a8); p.cx(L - .1, L + .06, 1.57, 1.65, -.42, -.27, 0, '')
    solido(p, .6, L - .1, z, -.02, -1, .1); solido(p, 0, L, -D, z, -1, T); solido(p, 0, .12, z, -1.6, -1, T); solido(p, L - .12, L, z, -1, -1, T); solido(p, 0, L, -.14, 0, 2.28, 3.42); solido(p, 0, L, z, -.14, 2.3, 2.75); [solido(p, x, x + .1, -.12, -.02, -1, 2.4) for x in (.55, L - .15)]
def fresta2(p): # nesga entre a barbearia e o prédio seguinte, fechada por chapa
    L = p.L; tapete(p, 0, L, -20, .4, 'concreto', 0x8b867d, .19, 3); portao_(p, .03, L - .03, 2.2, 0x3d4145, 1, -.6, .11, 1); solido(p, 0, L, -.7, -.5, -1, 2.3)
def revenda(p): # cobertura metálica da revenda de carros: testeira verde na frente e branca na lateral
    L, D = p.L, p.D; vd = 0x1d3a2f; cobertura(p, 0, L, -D, -.05, 2.85, 0x8f9496, 0x25282a, 3, .12); p.mat('painel', vd, 1); p.cx(-.02, L + .02, 2.6, 3.45, -.06, .06, 0, ''); texto(p, 'MULTIMARCAS', 2.35, 2.9, .36, .06, 0xeef0ec, 'reta', larg=3.3)
    recado(p, 4.5, 5.9, 2.8, 3.2, .06, 0xd3dcd2, 2); texto(p, 'PROSUL', 6.9, 2.72, .22, .06, 0xe58a3c, 'gorda', larg=1.05); p.mat('liso', 0xc23f3a); p.cx(6.6, 6.85, 3.0, 3.25, .06, .07, 0, 't'); p.mat('liso', 0x4f9a55); p.cx(6.88, 7.15, 3.0, 3.32, .06, .07, 0, 't')
    with p.lado('d'): p.mat('painel', 0xdcdcd8, 1); p.cx(.06, D, 2.6, 3.4, 0, .08, 0, 't'); recado(p, .5, 2.6, 2.75, 3.15, .08, 0x3a3c40, 2); recado(p, 3.1, 4.4, 2.8, 3.1, .08, 0x55704f, 1)
    p.mat('concreto', 0x99948a); p.quad((0, .02, 0), (L, .02, 0), (L, .02, -D), (0, .02, -D)); p.cx(0, L, -1.4, .02, -.03, 0, 0, 'tcb'); [vaso(p, x, -.3, 'azaleia', .55, 0x4d4a45, .16, .3) for x in (2.3, 5.4)]
    [solido(p, x - .06, x + .06, z - .06, z + .06, -1, 2.8) for x in (.12, L / 2, L - .12) for z in (-.15, -D + .1)]; solido(p, 0, L, -D, 0, 2.6, 3.45)
def patiocarros(p): # pátio de bloquete atrás, com a mangueira que passa por cima da cobertura das vagas (aérea)
    L = p.L; tapete(p, 0, L, -20.5, 0, 'concreto', 0x948e84, .06, 3); tapete(p, .2, 3.0, -20.4, -13.6, 'grama', 0xffffff, .1, 3); planta(p, 'figueira', 1.8, -16.6, .62, 1); planta(p, 'azaleia', 1.2, -19, .9); mureta(p, 0, L, 1.9, 0xc9c3b4, 'casca', z=-20.4); solido(p, 0, L, -20.6, -20.4, -1, 1.9); p.mat('liso', 0xdcdbd4); [p.cx(L - 4.4, L - .4, .064, .075, z - .05, z + .05, 0, 'b') for z in (-1.2, -3.9, -6.6, -9.3, -12)]
def anexos(p): # atrás da loja: ala creme de platibanda, galpãozinho de telha branca e edícula bege (aérea)
    corpo(p, 0, 9.3, -4.0, 0, 7.3, CR, (), [J(1.2, 4.4, 1.4, 1.1, n=2, cq=MR)], [J(1.8, 1.0, 1.7, 1.25, n=2, cq=MR), J(1.8, 4.4, 1.7, 1.25, n=2, cq=MR)], [J(2, 4.4, 1.7, 1.25, n=2, cq=MR), PF(5.5, .9, MR), J(7, 4.4, 1.4, 1.2, n=2, cq=MR)]); platibanda(p, 0, 9.3, -4.0, 0, 7.2, .55, CR, 0x8a847b)
    corpo(p, 9.6, 19.1, -5.9, 0, 3.4, 0xcfcabd, (), [R_(1.2, 3.4, 2.6, passo=.3)], (), [J(2, 1.6, 1.6, .8, n=2), J(6, 1.6, 1.6, .8, n=2)]); telha(p, (19.4, 3.45, -6.2), (9.4, 3.45, -6.2), (9.4, 4.1, .1), (19.4, 4.1, .1), 0xe9e9e6, 'zinco')
    corpo(p, 11.4, 18.9, -14.6, -8.0, 3.0, 0xd9cdb4, [PF(1.0, .9, 0x7a5a40), J(3.2, 1, 1.5, 1.1, n=2)], [J(2.5, 1, 1.4, 1.1, n=2)], [J(2.5, 1, 1.4, 1.1, n=2)]); platibanda(p, 11.4, 18.9, -14.6, -8.0, 2.95, .35, 0xd9cdb4, 0xc4b594); caixadagua(p, 13.2, 3.3, -12.6, .6, 1.0)
    solido(p, 0, 9.3, -4, 0, -1, 7.7); solido(p, 9.6, 19.1, -5.9, 0, -1, 4); solido(p, 11.4, 18.9, -14.6, -8, -1, 3.3)
def cabine(p): # casinha bege da subestação encostada no prédio de vidro, com porta de veneziana branca (captura 196)
    L, D = p.L, p.D; c = 0xb3a08c; corpo(p, 0, L, -D, 0, 2.7, c, (), [dict(t='l', x=1.5, y=.35, w=1.15, h=1.9, cq=0xe8e8e5)], (), (), mat='reboco'); p.mat('concreto', 0x9a8874); p.cx(-.12, L + .12, 2.7, 2.86, -D - .12, .12, .01, ''); p.mat('liso', 0xe3c63a)
    with p.lado('d'): p.cx(1.0, 1.32, 1.6, 1.9, 0, .012, 0, 't'); p.mat('liso', 0x5b5148); [p.cx(x, x + .14, y, y + .14, 0, .02, 0, 't') for x in (.35, 3.3) for y in (.35, 2.4)]
    solido(p, 0, L, -D, 0, -1, 2.8)
def piso(cor, larg, faixas=()):
    def f(p):
        tapete(p, 0, p.L, -larg, -.16, 'ladrilho', cor, .207, 1.1); [tapete(p, a, b, -larg, -.16, 'concreto', c, .212, 1.1) for a, b, c in faixas]
    return f
def pedestre(p): # faixa de pedestres do meio da quadra (aérea): barras gastas
    p.mat('liso', 0xc9c8c2)
    for i, z in enumerate((-.9, -1.95, -3.0, -4.3, -6.5, -7.8, -8.9, -9.95)): n = 3; [p.quad((a, .068, z), (b, .068, z), (b, .068, z - .42), (a, .068, z - .42)) for a, b in zip(np.linspace(0, p.L, n + 1)[:-1], np.linspace(0, p.L, n + 1)[1:] - (.05 if i % 3 else .0))]
P = R.poe
P('vidro da esquina', 'd', 8.4, 27.3, 10.4, 24.7, vidroso); P('jardim vidro', 'd', 27.35, 31.1, 7.85, 26, jardimvidro, cola=1); P('salao', 'd', 32.6, 40.7, 13.6, 20.4, salao); P('quatro aguas', 'd', 42.4, 55.5, 13.2, 20.8, quatroaguas); P('patio lojas', 'd', 31.1, 56.4, 7.85, 7.7, patiolojas, cola=1); P('painel', 'd', 56.4, 62, 7.85, 26, paineled, cola=1)
P('cabine', 'd', 8.7, 11.7, 35.15, 3.9, cabine); P('revenda', 'e', 13.6, 21.4, 7.9, 4.9, revenda); P('patio carros', 'e', 16.9, 21.9, 12.9, 21, patiocarros, cola=1); P('sol', 'e', 22.3, 41.3, 10.2, 12.9, sol); P('patio sol', 'e', 21.6, 42.4, 7.9, 3, patiosol, cola=1); P('anexos', 'e', 22.4, 42.0, 23.3, 15, anexos)
P('total', 'e', 42.45, 54.25, 8.1, 28, total); P('sparta', 'e', 54.4, 59.0, 6.35, 20, sparta, alt=-.08); P('vao', 'e', 59.0, 59.9, 8.7, 24, fresta2, cola=1)
P('calcada se', 'e', 17, 54.3, 5.6, 2.45, None, cola=1); P('calcada no', 'd', 12, 58, 5.6, 2.25, None, cola=1); P('pedestres', 'e', 37.4, 43.6, -5.4, 11, pedestre, cola=1)
OBRAS = R.obras; F = {o['nome']: o for o in OBRAS}
F['calcada se']['fn'] = piso(0x8d877e, 2.4, ((4.4, 24.6, 0x857d72), (24.6, 37.2, 0x9b968d))); F['calcada no']['fn'] = piso(0x8a847b, 2.2, ((1.6, 26.9, 0x8a847b),)) # começa no meio-fio e cresce para dentro do lote
