# Rua Padre Auling entre a Cônego Bernardo Phillippi (s=0) e a Turíbio Schmidt (s=151). A Álvaro Becker chega em s=75.
# Fontes: Street View de junho de 2025 em s=115 (o que se vê dali está marcado "foto") e vista aérea de hoje para o resto (planta, telhado e piso; fachada discreta).
# Lado 'e' = sudoeste (rio), x local cresce com s. Lado 'd' = nordeste, x local = s1 - s. Meio-fio em o=5; o lote começa em o=7,1.
from casas import *
import pecas, casas
R = Rua((-196, -118), (-314, -214))
TIRA = [[-204.4, -149.3], [-209.2, -114.1], [-223.7, -172.7], [-222.8, -151.9], [-234.7, -164.8], [-217.6, -186.7], [-250.8, -192.7], [-236.2, -121.1], [-253.1, -133.9], [-258, -139.5], [-270, -198], [-315, -182.9], [-327.2, -203.9], [-306.1, -185.9], [-301.8, -180.1], [-291.1, -215], [-281.5, -205.2], [-281.5, -157.6], [-223.2, -109.3], [-212.9, -99.3]]
PR, BR, CIN, PAU = 0x25282b, 0xe9e8e3, 0xc9cbca, 0x5b3a28
# ---------- peças que faltavam ----------
def P_(x, w=.9, h=2.15, **k): return dict(t='p', x=x, y=.02, w=w, h=h, al=k.pop('al', (1, 2)), n=k.pop('n', 1), **k) # porta com poucas almofadas, para o arquivo ficar pequeno
def jv(x, y, w=1.7, h=1.02, c=0xe6e4dc, f=.29, **k): # janela de abrir: veneziana aberta dos dois lados e vidro escuro no meio (foto, casa azul)
    a = w * f; return [dict(t='h', x=x, y=y, w=w, h=h, d=.12, ven=(a, c))]
def ven(p, x, y, a, h, c): # folha de veneziana leve
    def f():
        p.mat('madeira', c); l = .04; [p.cx(*q, 0, .045, 0, 'tcb' if q[3] - q[2] > .5 else 'ted') for q in ((0, l, 0, h), (a - l, a, 0, h), (l, a - l, 0, l), (l, a - l, h - l, h))]; n = max(5, round(h / .085)); g = (h - 2 * l) / n
        [p.quad((l, l + k * g, .036), (a - l, l + k * g, .036), (a - l, l + (k + 1.1) * g, .008), (l, l + (k + 1.1) * g, .008)) for k in range(n)]
    p.peca(('vn', round(a, 3), h, c), x, y, 0, f)
def peitoril(p, x, X, y, z, d, c): # soleira leve, uma peça por largura
    w = round(X - x + .1, 3)
    def f(): p.mat('granito', c); a, b = z + .072, z - d + .05; p.quad((0, -.05, a), (w, -.05, a), (w, -.01, a), (0, -.01, a)); p.quad((0, -.01, a), (w, -.01, a), (w, .012, b), (0, .012, b)); p.quad((0, -.05, z), (w, -.05, z), (w, -.05, a), (0, -.05, a)); [p.quad((u, -.05, a if s > 0 else z), (u, -.05, z if s > 0 else a), (u, -.01, z if s > 0 else a), (u, -.01, a if s > 0 else z)) for u, s in ((0, -1), (w, 1))]
    p.peca(('pei', w, round(d, 2), round(z, 2), c), x - .05, y, 0, f)
def porta(p, v, x, y, Z, w, h): # porta de tábua com dois rebaixos por folha, batente, soleira e maçaneta
    c = v.get('pc', 0xa9bcc8); n = v.get('n') or 1; e = (w - .1) / n
    def f():
        p.mat('madeira', c); [p.cx(*q, 0, .1, 0, 'tcb') for q in ((0, .05, 0, h), (w - .05, w, 0, h))]; p.cx(.05, w - .05, h - .05, h, 0, .1, 0, 'tedc')
        for i in range(n):
            a, b = .053 + i * e, .047 + (i + 1) * e; m = .11; Y = [.01, .16, .92, 1.06, h - .17, h - .05]; [p.quad((q[0], q[2], .045), (q[1], q[2], .045), (q[1], q[3], .045), (q[0], q[3], .045)) for q in ((a, a + m, Y[0], Y[5]), (b - m, b, Y[0], Y[5]), (a + m, b - m, Y[0], Y[1]), (a + m, b - m, Y[2], Y[3]), (a + m, b - m, Y[4], Y[5]))]
            for y0, y1 in ((Y[1], Y[2]), (Y[3], Y[4])): g = .02; O = [(a + m, y0), (b - m, y0), (b - m, y1), (a + m, y1)]; I = [(a + m + g, y0 + g), (b - m - g, y0 + g), (b - m - g, y1 - g), (a + m + g, y1 - g)]; p.quad(*((*q, .028) for q in I)); [p.quad((*O[k], .045), (*O[(k + 1) % 4], .045), (*I[(k + 1) % 4], .028), (*I[k], .028)) for k in range(4)]
        p.mat('zinco', 0xb9bbbd); q = w - .12 if n == 1 else w / 2 + .06; p.cx(q - .02, q + .02, .93, 1.12, .045, .055, 0, 't'); p.cx(q - .1, q + .01, 1.02, 1.045, .055, .09, 0, 't'); p.mat('granito', 0x8d8982); p.cx(-.03, w + .03, -.03, .012, 0, .24, 0, 'tb')
    p.peca(('por', round(w, 3), h, n, c), x, y, Z, f)
def cumeeira(p, a, b, cor=0xffffff): # a do kit, com duas telhas por peça
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); n = max(1, round(L / .8)); d = nz(b - a); s = nz(np.cross(d, [0, 1, 0])); u = np.cross(s, d); t = np.linspace(-.15, math.pi + .15, 6); e = L / n; R_ = np.eye(4); R_[:3, 0], R_[:3, 1], R_[:3, 2] = d, u, s; p.mat('telha', cor)
    def f():
        for k in (0, 1): p.fita(np.array([[(k * e / 2 + x, r * math.sin(i) - .02, r * math.cos(i)) for i in t] for x, r in ((0, .125), (e * .56, .105))]), [0, e / 2], t * .12)
    for i in range(n): p.peca(('cum', round(e, 2)), *(a + d * e * i), f, R_)
def calha(p, x0, x1, y, z, c=0x8f9496, r=.065):
    p.mat('zinco', c); t = np.linspace(0, math.pi, 6); A = np.array([[(x, y - r * math.sin(i), z + r - r * math.cos(i)) for i in t] for x in (x0, x1)]); p.fita(A, [0, x1 - x0], t * r, inv=0); p.fita(A + [0, .003, 0], [0, x1 - x0], t * r, inv=1)
    for x, s in ((x0, -1), (x1, 1)): p._p([(x, y, z + r)] + [(x, y - r * math.sin(i), z + r - r * math.cos(i)) for i in t], [(s, 0, 0)] * 7, [(0, 0)] * 7, [(0, i, i + 1) if s > 0 else (0, i + 1, i) for i in range(1, 6)])
pecas.peitoril, pecas.porta, casas.cumeeira, casas.calha = peitoril, porta, cumeeira, calha
_vao = pecas.vao
def vao(p, v, cor, z, mat, suj):
    _vao(p, v, cor, z, mat, suj)
    if 'ven' in v: a, c = v['ven']; x, y, w, h = v['x'], v['y'], v['w'], v['h']; peitoril(p, x, x + w, y, z, .1, c); janela(p, dict(n=2, cq=c, fino=2), x + a, y, z - .11, w - 2 * a, h); ven(p, x, y, a, h, c); ven(p, x + w - a, y, a, h, c)
pecas.vao = vao
def texto(p, s, x, y, h, z, c, larg): # letra chapada do Blender, só a face da frente
    cu = bpy.data.curves.new('t', 'FONT'); cu.body = s; cu.resolution_u = 1; ob = bpy.data.objects.new('t', cu); bpy.context.scene.collection.objects.link(ob); me = ob.evaluated_get(bpy.context.evaluated_depsgraph_get()).to_mesh(); me.calc_loop_triangles(); V = np.array([v.co[:] for v in me.vertices]); F = [tuple(t.vertices) for t in me.loop_triangles]; bpy.data.objects.remove(ob); V = V * [larg / np.ptp(V[:, 0]), h / V[:, 1].max(), 0]; V += [x - (V[:, 0].min() + V[:, 0].max()) / 2, y, z + .012]
    F = [(a, b, c_) if np.cross(V[b] - V[a], V[c_] - V[a])[2] > 0 else (a, c_, b) for a, b, c_ in F]; p.mat('liso', c); p._p(V, [(0, 0, 1)] * len(V), V[:, :2], F)
def fechada(x, y, w, h, c): return dict(t='l', x=x, y=y, w=w, h=h, cq=c)
def sebe(p, x0, x1, h=1.4, z=-.9, passo=.8, cor=0x26301a): # cerca-viva: miolo fechado e folhagem do jogo por fora
    n = max(1, round((x1 - x0) / 2)); r = np.random.default_rng(int(x0 * 7 + 3)); p.mat('liso', cor)
    for i in range(n): a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; p.cx(a + (.25 if i == 0 else 0), b - (.25 if i == n - 1 else 0), -.4, h * (.72 + .05 * float(r.random())), z - .2, z + .2, 0, 'b')
    m = max(1, round((x1 - x0 - h * .7) / passo))
    for i in range(m + 1): planta(p, 'sebe', x0 + h * .4 + (x1 - x0 - h * .8) * i / m, z + float(r.uniform(-.06, .06)), round(h * float(r.uniform(.94, 1.04)), 2))
    solido(p, x0, x1, z - .4, z + .4, -1, h)
def saia(p, x, z, y0, y1, r=.24): # folhas secas penduradas embaixo da copa da palmeira (foto)
    g = np.random.default_rng(int(abs(x) * 10 + 1)); n = 15; t = np.linspace(0, 2 * math.pi, n); w = g.uniform(.0, .5, n); w[-1] = w[0]; k = g.uniform(.85, 1.2, n); k[-1] = k[0]
    A = np.array([[(x + math.cos(a) * q * k[i], y, z - math.sin(a) * q * k[i]) for q, y in ((r * .8, y0 + w[i] * .7), (r * 1.95, y0 + .25 + w[i]), (r * 2.1, y1 - .5), (r * 1.1, y1))] for i, a in enumerate(t)]); p.mat('madeira', 0x8a6a4c); p.fita(A, t, [0, .4, 1, 1.5], lisoi=0, lisoj=0)
    for i in range(11): a = i * 2.4; q = r * 1.75; c, s = math.cos(a), math.sin(a); y = y0 + .5 + float(g.uniform(-.3, .3)); L = float(g.uniform(.5, .95)); p.mat('madeira', [0x7a5c42, 0x9a7b58, 0x6a5039][i % 3]); p.quad((x + c * q - s * .07, y - L, z - s * q - c * .07), (x + c * q + s * .07, y - L, z - s * q + c * .07), (x + c * q * .9 + s * .05, y + .3, z - s * q * .9 + c * .05), (x + c * q * .9 - s * .05, y + .3, z - s * q * .9 - c * .05))
def antena(p, x, y, z, r=.42): # parabólica pequena de parede (foto, casa branca)
    n = 13; t = np.linspace(0, 2 * math.pi, n); f = [(0, 0), (.55, .035), (1, .12)]; A = np.array([[(x + math.cos(a) * r * q * 1.25, y + math.sin(a) * r * q * .8, z + .22 + d) for q, d in f] for a in t]); p.mat('liso', 0xa9adad); p.fita(A, t * r, [0, r * .5, r], inv=1, lisoj=1); p.fita(A - [0, 0, .012], t * r, [0, r * .5, r], lisoj=1)
    p.mat('zinco', 0x8e9395); p.tubo([(x, y - .3, z), (x, y - .1, z + .2)], .02, 6); p.tubo([(x, y - .3, z + .3), (x, y - .02, z + .55)], .012, 5)
def cerca(p, x0, x1, z=-.1, h=1.28, c=0x474a42, base=0x8f897d): # gradil escuro de varas chatas com pontas soltas, pilaretes quadrados e pé de concreto (foto)
    n = max(1, round((x1 - x0) / 2.35)); w = (x1 - x0) / n; mureta(p, x0, x1, .24, base, 'concreto', e=.16, z=z + .08, passo=2.4)
    def f():
        p.mat('liso', c); p.cx(-.055, .055, .1, h + .02, -.055, .055, 0, 'b'); [p.cx(.05, w - .05, q - .02, q + .02, -.03, -.006, 0, 'ed') for q in (.42, h - .24)]
        [p.cx(q - .017, q + .017, .3, h + .06, -.006, .012, 0, 'b') for q in np.arange(.14, w - .08, .135)]
    for i in range(n): p.peca(('cerca', round(w, 3), h, c), x0 + i * w, 0, z, f)
    p.mat('liso', c); p.cx(x1 - .055, x1 + .055, .1, h + .02, z - .055, z + .055, 0, 'b'); solido(p, x0, x1, z - .1, z + .1, -1, h)
def moirao(p, x0, x1, z=-.2, c=0x7d6d5a): # cerca de moirão e arame em volta do terreno
    n = max(1, round((x1 - x0) / 2.6)); r = np.random.default_rng(4); p.mat('madeira', c)
    for i in range(n + 1): x = x0 + (x1 - x0) * i / n; k = float(r.uniform(-.05, .05)); p.tubo([(x, -.4, z), (x + k, 1.2 + k, z)], .055, 6, 0, 1)
    p.mat('zinco', 0x8d8f8c)
    for i in range(n): a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n; [p.tubo([(a, y, z + .05), (b, y, z + .05)], .006, 4) for y in (.3, .6, .9, 1.12)]
    solido(p, x0, x1, z - .08, z + .08, -1, 1.2)
def garagem(p, x0, x1, z0, y, cor=0xddd8cb): # laje fina sobre dois pilares brancos na frente
    p.mat('reboco', cor); p.cx(x0, x1, y, y + .16, z0, .2, .01, ''); [p.cx(x, x + .2, -.7, y, -.15, .05, .008, 'b') for x in (x0 + .12, x1 - .32)]
def patas(p, L, D, y, c=0xa79f90, avanco=.25): p.mat('concreto', c); p.cx(-avanco, L + avanco, -1.6, y, -D - avanco, avanco, 0, 'b') # base de pedra e calçadinha
# ---------- lado do rio (e) ----------
def salao(p): # sem foto: corpo comprido de oitão com telha de fibrocimento cinza
    L, D = p.L, p.D; c = 0xdcd9cf; corpo(p, 0, L, -D, 0, 3.3, c, [P_(1.0, 1.0, 2.2, pc=0x7f8488), J(3.2, 1.1, 1.8, 1.1, n=2, fino=1), J(6.2, 1.1, 1.8, 1.1, n=2, fino=1)], [J(k, 1.3, 1.5, 1.0, n=2, fino=1) for k in (3, 9, 15)], [J(k, 1.3, 1.5, 1.0, n=2, fino=1) for k in (4, 11)]); duas_aguas(p, 0, L, -D, 0, 3.3, 1.35, .45, 0x8b8d8c, 'fibro', c, beira=0x8e8c86); solido(p, 0, L, -D, 0, -1, 3.4)
def patiosalao(p): L = p.L; tapete(p, 0, L, -6.9, 0, 'concreto', 0xa39d91, .03, 3); mureta(p, 0, L - 3.6, .75, 0xd6d2c6); planta(p, 'azaleia', 1.4, -1.1, 1.0); planta(p, 'ligustro', 3.6, -3.4, .55, 1); planta(p, 'hortensia', 4.3, -.9, 1.1); solido(p, 0, L - 3.6, -.2, 0, -1, .75)
def rede(p): # Rede Feminina: telhado novo cinza, pátio claro na frente
    L, D = p.L, p.D; c = 0xe4ded8; rs = 0xb98f98
    corpo(p, 0, L, -D, 0, 3.15, c, [J(1.0, 1.0, 2.0, 1.2, n=3, fino=1), dict(t='o', x=4.2, y=.02, w=6.4, h=2.55, d=1.9, fc=c, piso=0xa79b8e, vs=[P_(5.0, 1.5, 2.15, pc=0xd9d8d2, n=2), J(7.6, .95, 2.0, 1.2, n=3, fino=1)]), J(12.2, 1.0, 2.2, 1.2, n=3, fino=1)], [J(k, 1.1, 1.5, 1.1, n=2, fino=1) for k in (3, 8, 13, 18)], [J(k, 1.1, 1.5, 1.1, n=2, fino=1) for k in (4, 10, 16)])
    p.mat('reboco', c); p.cx(7.2, 7.45, -.5, 2.57, -.27, -.02, .01, 'b'); quatro_aguas(p, 0, L, -D, 0, 3.2, 1.7, .6, 0x8f9292, 'fibro', 0xe6e4de); p.mat('zinco', 0xa3a6a6); g = L / 2 + .6; p.tubo([(L / 2, 4.93, -g + .6), (L / 2, 4.93, -D + g - .6)], .07, 5); texto(p, 'REDE FEMININA', 7.4, 2.68, .26, .01, rs, larg=3.6); solido(p, 0, L, -D, -1.9, -1, 3.3); solido(p, 0, 4.2, -2, 0, -1, 3.2); solido(p, 10.6, L, -2, 0, -1, 3.2)
def patiorede(p): # cimento claro, mureta baixa dos lados e boca livre para os carros
    L = p.L; tapete(p, 0, L, -4.2, 0, 'concreto', 0xc2b8a6, .035, 3); mureta(p, 0, 3.6, .55, 0xe0dcd2); mureta(p, L - 3.0, L, .55, 0xe0dcd2); solido(p, 0, 3.6, -.2, 0, -1, .6); solido(p, L - 3, L, -.2, 0, -1, .6); planta(p, 'azaleia', .9, -.8, .9); planta(p, 'vasorafis', L - .8, -3.3, 1.1); planta(p, 'buxinho', 2.4, -.8, 1.1); planta(p, 'buxinho', L - 1.6, -.8, 1.1)
def casarao(p): # casa grande de quatro águas quase em pirâmide, com ala avançada à direita
    L, D = p.L, p.D; c = 0xe3d6bd; t = 0x6f8078; m = PAU; patas(p, L, D, .02); corpo(p, 0, L, -D, 0, 3.1, c, [*jv(1.1, .95, 1.9, 1.1, m, .28), P_(4.0, 1.1, 2.15, pc=m)], [J(k, 1.0, 1.4, 1.1, n=2, cq=m, fino=1) for k in (4, 8, 13)], [J(k, 1.0, 1.4, 1.1, n=2, cq=m, fino=1) for k in (3, 8, 13)], [J(4, 1, 1.4, 1.1, n=2, fino=1)])
    corpo(p, 6.0, L - .6, -.2, 2.3, 3.1, c, [*jv(1.0, .95, 1.9, 1.1, m, .28), *jv(5.2, .95, 1.9, 1.1, m, .28)], [J(.6, 1, 1.0, 1.1, n=1, cq=m, fino=1)], []); quatro_aguas(p, 0, L, -D, 0, 3.15, 3.0, .75, t, calhas=0); quatro_aguas(p, 6.0, L - .6, -6, 2.3, 3.2, 1.75, .7, t)
    p.mat('reboco', c); [p.cx(x, x + .22, -.4, 3.0, 1.9, 2.12, .01, 'b') for x in (.2, 3.0)]; p.mat('ladrilho', 0xa0705a); p.cx(-.1, 6.0, -.4, .06, 0, 2.2, 0, 'b'); telha(p, (-.6, 3.0, 2.9), (6.0, 3.0, 2.9), (6.0, 3.75, 0), (-.6, 3.75, 0), t); p.mat('madeira', 0xe4dfd2); p.cx(.1, 6.0, 2.82, 3.0, 1.92, 2.08, 0, ''); arandela(p, 3.5, 1.9); solido(p, 0, L, -D, 0, -1, 3.4); solido(p, 6, L - .6, -.2, 2.3, -1, 3.4)
def frentecasarao(p): # entrada larga de cimento claro à direita, jardim à esquerda
    L = p.L; tapete(p, 6.2, 13.6, -4.4, 0, 'concreto', 0xcbc3b6, .035, 3); tapete(p, 0, 6.2, -4.4, -.16, 'grama', 0xffffff, .05, 3); mureta(p, 0, 6.0, .8, 0xd9cfba); grade_(p, 0, 6.0, .84, 1.35, 0xe7e5df, -.07, .3, 'h', 2.0); mureta(p, 13.8, L, .8, 0xd9cfba); solido(p, 0, 6, -.2, 0, -1, 1.3); solido(p, 13.8, L, -.2, 0, -1, .9); canteiro(p, .3, 5.6, -1.5, -.7, 5, 21); planta(p, 'ligustro', 2.0, -2.7, .62, 1); planta(p, 'arb', 4.6, -2.7, .7); planta(p, 'vasorafis', 14.2, -1.4, 1.2)
def gramado(p): # lote de grama aberto com mureta clara, arvoretas e mata no fundo
    L = p.L; tapete(p, 0, L, -23.5, -.15, 'grama', 0xffffff, .05, 4); mureta(p, 0, L, .42, 0xcfc9ba, 'reboco', e=.2); solido(p, 0, L, -.2, 0, -1, .45)
    for t, x, z, s in (('ligustro', 7.4, -8.6, .95), ('buxinho', 2.2, -1.9, 2.0), ('ligustro', 12.3, -1.3, .9), ('mata2', 3.5, -24, .95), ('rua', 10.5, -22, 1.15), ('mata', 7, -28, .9), ('bana', 1.2, -20, 1.1), ('azaleia', 5.4, -14, 1.1), ('mata2', 13, -29, 1.0)): planta(p, t, x, z, s, 1 if t not in ('buxinho', 'azaleia', 'bana') else 0)
def acesso(p): L = p.L; tapete(p, 0, L, -20.5, 0, 'concreto', 0xc3bba9, .035, 3); portao_(p, .1, L - .1, 1.55, 0xdedcd5, 2, -.12, .12)
def rancho(p): # abrigo no fim da entrada
    cobertura(p, 0, p.L, -7.5, 0, 2.6, 0x9b8f82, 0x6b5a48, 2, .3); p.mat('tijolo', 0xb98c74); p.cx(0, p.L, -.8, 2.7, -7.6, -7.45); solido(p, 0, p.L, -7.7, -7.4, -1, 2.7)
def comprida(p): # casa estreita e funda, telhado marrom com espigão para a rua
    L, D = p.L, p.D; c = 0xcfd6c9; m = 0xe5e3dc; patas(p, L, D, .02); corpo(p, 0, L, -D, 0, 3.0, c, [*jv(.9, .95, 2.0, 1.15, m), P_(4.1, 1.0, 2.15, pc=0x5a4538), *jv(6.5, .95, 2.0, 1.15, m)], [J(k, 1.0, 1.4, 1.1, n=2, fino=1) for k in (3, 8, 13)], [J(k, 1.0, 1.4, 1.1, n=2, fino=1) for k in (3, 9, 14)], [J(4, 1, 1.4, 1.1, n=2, fino=1)]); quatro_aguas(p, 0, L, -D, 0, 3.05, 1.85, .7, 0x75837a); p.mat('concreto', 0xb3aa9a); p.cx(3.7, 5.5, -.6, .06, 0, 1.3); arandela(p, 3.75, 1.95); solido(p, 0, L, -D, 0, -1, 3.2)
def frentecomprida(p): # dois canteiros de sebe baixa e passeio no meio
    L = p.L; tapete(p, 0, L, -2.9, -.05, 'concreto', 0xb5ad9d, .03, 3); mureta(p, 0, 3.9, .35, 0xc8c2b4); mureta(p, 5.6, L, .35, 0xc8c2b4)
    for a, b in ((.1, 3.8), (5.7, L - .1)): sebe(p, a, b, .8, -.75, .62)
    planta(p, 'hortensia', 1.6, -2.0, 1.0); planta(p, 'azaleia', 8.0, -2.0, 1.1); planta(p, 'hortrosa', 9.3, -2.0, 1.0)
def estradinha(p): # chão batido que continua a Álvaro Becker rumo ao rio
    L = p.L; tapete(p, 0, 4.2, -26, -.1, 'grama', 0xffffff, .1, 2); tapete(p, 4.2, 11.4, -29, 0, 'concreto', 0xb09368, .09, 1.9, 4); tapete(p, 7.3, 8.1, -26, -2, 'grama', 0xd8d8b8, .11, 2); tapete(p, 11.4, L, -26, -.1, 'grama', 0xffffff, .1, 2); moirao(p, 0, 4.0); moirao(p, 11.6, L)
    for t, x, z, s in (('mata2', 1.6, -8, .75), ('ligustro', 2.6, -3.4, .8), ('mata2', 1.4, -17, .9), ('bana', 3.2, -12.5, 1.1), ('rua', 14.8, -5.2, 1.1), ('mata2', 16.2, -13, .85), ('ligustro', 13.4, -10.5, .9), ('mata', 9, -32, .85), ('mata2', 15, -21, .95), ('mata', 2, -27, .9)): planta(p, t, x, z, s, t != 'bana')
def recuada(p): # casa de quatro águas atrás do jardim de floreiras redondas
    L, D = p.L, p.D; c = 0xe6dfd0; m = 0x5a4538; corpo(p, 0, L, -D, 0, 3.0, c, [*jv(.7, .95, 1.8, 1.1, 0xe5e3dc), dict(t='o', x=3.4, y=.02, w=L - 3.7, h=2.5, d=1.6, fc=c, piso=0x9a6a55, vs=[P_(4.0, .95, 2.12, pc=m), J(5.6, .95, 1.5, 1.15, n=2, cq=0xe5e3dc, fino=1)])], [J(k, 1.0, 1.4, 1.1, n=2, fino=1) for k in (4, 9, 13)], [J(k, 1.0, 1.4, 1.1, n=2, fino=1) for k in (4, 10)]); quatro_aguas(p, 0, L, -D, 0, 3.05, 1.6, .75, 0x7a857c); p.mat('reboco', 0xf0eee7); p.tubo([(L - .35, -.5, -.2), (L - .35, 2.5, -.2)], .12, 9); solido(p, 0, 3.4, -D, 0, -1, 3.1); solido(p, 3.4, L, -D, -1.6, -1, 3.1)
def frenterecuada(p): # floreiras de borda branca redonda (vistas de cima) e pátio amarelado do lado
    L = p.L; tapete(p, 0, 8.6, -2.3, -.05, 'concreto', 0x9d9080, .03, 3); tapete(p, 8.6, L, -7, 0, 'concreto', 0xd2bf93, .035, 3); mureta(p, 0, 1.6, .5, 0xe2ddd0); mureta(p, 7.4, 8.6, .5, 0xe2ddd0)
    for cx_ in (3.0, 5.9):
        t = np.linspace(0, math.pi, 11); C = [(cx_ - 1.05 * math.cos(a), -1.25 + 1.0 * math.sin(a)) for a in t]; p.mat('reboco', 0xeae7de); p.corre([(-.09, .5), (-.09, -.3), (.09, -.3), (.09, .5), (-.09, .5)], C, 1, 0); p.mat('concreto', 0x5d4a38); P = [(cx_, .38, -1.25)] + [(x, .38, z) for x, z in C]; p._p(P, [(0, 1, 0)] * len(P), [(q[0], q[2]) for q in P], [(0, i, i + 1) for i in range(1, len(P) - 1)]); p.mat('reboco', 0xeae7de); p.cx(cx_ - 1.14, cx_ + 1.14, -.3, .5, -1.34, -1.2)
        for i in range(4): planta(p, ('azaleia', 'hortrosa', 'azaleia', 'vasocapim')[i], cx_ - .6 + i * .4, -.85, .75)
    solido(p, 1.9, 7.0, -1.4, -.1, -1, .5)
def terreno(p): # lote limpo de terra avermelhada e capim ralo, cercado de arame, mata atrás
    L = p.L; tapete(p, 0, L, -20, -.1, 'concreto', 0x94775c, .09, 2, 7); [tapete(p, *q, 'grama', c, y, 2) for q, c, y in (((0, 5, -11, -.6), 0xd9d6ae, .115), ((6.5, 10.5, -7, -2.4), 0xc9c596, .115), ((8, L, -20, -12), 0xffffff, .12), ((12.5, L, -9, -.5), 0xe0ddb8, .115), ((3, 8, -20, -15), 0xe8e6c8, .125))]; moirao(p, 0, L)
    for t, x, z, s in (('ligustro', 13.0, -1.2, .95), ('touceira', 2.2, -5, 1.0), ('touceira', 9.1, -3.6, 1.1), ('touceira', 6, -10.4, .9), ('azaleia', 4.2, -7.4, .9), ('touceira', 11.6, -7.8, 1.1), ('ligustro', 1.6, -3.0, .6), ('mata2', 3, -22, 1.0), ('mata', 9, -24, .95), ('mata2', 15, -23.5, .9), ('mata', 1, -30, 1.0), ('mata2', 11, -31, 1.0)): planta(p, t, x, z, s, t not in ('touceira', 'azaleia'))
def tabuas(p): # foto: casa clara de tábuas em pé, telha avermelhada, beiral largo e calha branca
    L, D = p.L, p.D; y = .4; c = 0xcdc3b2; m = 0xe8e4d9; p.mat('concreto', 0x9a9386); p.cx(-.12, L + .12, -1.6, y, -D - .1, .12)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 2.75, c, [*jv(.8, .9, 1.7, 1.05, m), P_(3.7, .9, 2.1, pc=0x5a4538), *jv(6.0, .9, 1.7, 1.05, m)], [J(2, .9, 1.2, 1.05, n=2, cq=m, fino=1), J(6.5, .9, 1.2, 1.05, n=2, cq=m, fino=1)], [J(3, .9, 1.2, 1.05, n=2, cq=m, fino=1), J(7, .9, 1.2, 1.05, n=2, cq=m, fino=1)], y0=0, mat='madeira', suj=.4)
        p.mat('madeira', 0xd8cfbf) # mata-juntas
        for x in np.arange(.2, L, .4):
            if not(.75 < x < 2.55 or 3.65 < x < 4.65 or 5.95 < x < 7.75): p.cx(x - .022, x + .022, 0, 2.72, 0, .018, 0, 'tcb')
        with p.lado('d', 0, L, -D, 0): [p.cx(x - .022, x + .022, 0, 2.72, 0, .018, 0, 'tcb') for x in np.arange(.2, D, .4) if not(1.95 < x < 3.25 or 6.45 < x < 7.75)]
        quatro_aguas(p, 0, L, -D, 0, 2.8, 1.7, .95, 0x8a8c80, forro=0xebe7dd, calhas=0); calha(p, -.95, L + .95, 2.79, .95, 0xe4e2dc)
        with p.lado('d', 0, L, -D, 0): calha(p, -.95, D + .95, 2.79, .95, 0xe4e2dc); medidor(p, .3, 1.2)
    p.mat('concreto', 0xa39b8c); p.cx(3.4, 4.9, -.6, .2, 0, 1.0); solido(p, 0, L, -D, 0, -1, 3.2)
def anexos(p): # puxados do fundo: telha clara atrás da casa e galpão de barro comprido ao lado
    p.mat('reboco', 0xc9c2b3); corpo(p, 0, 7.6, -3.6, 0, 2.3, 0xc9c2b3, [J(1.5, 1, 1.2, .9, n=2, fino=1)], [], [J(1, 1, 1.0, .9, n=2, fino=1)]); telha(p, (-.3, 2.35, .1), (7.9, 2.35, .1), (7.9, 2.75, -3.9), (-.3, 2.75, -3.9), 0xb9bab4, 'fibro'); telha(p, (7.9, 2.35, -3.9), (-.3, 2.35, -3.9), (-.3, 2.75, -3.88), (7.9, 2.75, -3.88), 0xb9bab4, 'fibro')
    corpo(p, 8.6, p.L, -5, .6, 2.5, 0xb9a083, [R_(.6, 2.9, 2.2, pc=0x8d7b66), P_(5.0, .9, 2.1, pc=0x5a4538)], mat='madeira'); duas_aguas(p, 8.6, p.L, -5, .6, 2.5, 1.15, .5, 0x8f8272, parede_=0xb9a083, frente=0); solido(p, 0, 7.6, -3.6, 0, -1, 2.5); solido(p, 8.6, p.L, -5, .6, -1, 2.7)
def sebecasa(p): # foto: cerca-viva alta em cima de um barranco baixo, com folhagem caindo até a rua
    L = p.L; p.mat('grama', 0x55623e); n = 6
    for i in range(n): a, b = L * i / n, L * (i + 1) / n; p.quad((a, .1, .42), (b, .1, .42), (b, .28, -.35), (a, .28, -.35)); p.quad((a, .28, -.35), (b, .28, -.35), (b, .22, -1.6), (a, .22, -1.6))
    sebe(p, 0, L, 1.75, -.95, .85)
    r = np.random.default_rng(8)
    for i in range(12): planta(p, ('samambaia', 'tufo', 'touceira')[i % 3], .4 + (L - .8) * i / 11, float(r.uniform(-.05, .25)), (.75, 1.5, .5)[i % 3])
def quintal(p): # foto: portão aberto no gramado, árvore enorme na divisa, duas palmeiras, sebe com gradil e o quintal sombreado
    L = p.L; tapete(p, 1.9, 4.6, -12, 0, 'concreto', 0x8b7a68, .03, 3, 2); tapete(p, 4.6, L, -22, -.2, 'grama', 0xffffff, .05, 4); tapete(p, 0, 7, -12.4, -6.2, 'concreto', 0xa09585, .055, 3, 2); p.mat('madeira', 0x4b4238); [p.cx(x - .09, x + .09, -.4, 1.75, -.55, -.37) for x in (2.05, 4.55)]
    sebe(p, 4.75, 14.2, 1.5, -.98, 1.0); cerca(p, 4.7, 14.3, -.12, 1.3, 0x33372f, 0x7b766a); cerca(p, 14.3, L - .1, -.12, 1.1, 0x33372f, 0x7b766a)
    saia(p, 3.0, -4.2, 4.45, 6.1, .23); saia(p, 7.6, -4.6, 3.9, 5.4, .21); p.mat('madeira', 0x8c6a50); p.tubo([(3.0, -.3, -4.2), (3.0, .5, -4.2), (3.0, 1.1, -4.2)], [.42, .34, .25], 9)
    for t, x, z, s, q in (('rua', 1.35, .45, 1.8, 1), ('palm', 3.0, -4.2, .85, 1), ('palm', 7.6, -4.6, .75, 1), ('rua', 11.6, -2.4, 1.65, 1), ('rua', 21.0, -1.7, 1.55, 1), ('jeriva', 14.5, -8, .85, 1), ('platano', 5.5, -13.5, 1.05, 1), ('mata2', 12, -15.5, 1.0, 1), ('figueira', 18.5, -13.5, .85, 1), ('mata', 1, -21, 1.0, 1), ('mata2', 8, -23, 1.05, 1), ('mata', 15, -25, 1.05, 1), ('mata2', 21, -22, .95, 1), ('mata', 5, -31, 1.05, 1), ('mata', 13, -34, 1.1, 1), ('mata2', 20, -31, 1.0, 1), ('hortensia', 4.2, -5.6, 1.3, 0), ('azaleia', 5.8, -3.6, 1.2, 0), ('arb', 2.4, -6.6, .7, 0), ('samambaia', 3.4, -5.2, 1.2, 0), ('bana', 9.4, -10.6, .9, 0), ('extremosa', 17.0, -4.4, .8, 1), ('azaleia', 15.6, -1.4, 1.2, 0), ('azaleia', 17.4, -1.2, 1.1, 0), ('hortrosa', 19, -1.3, 1.2, 0)): planta(p, t, x, z, s, q)
def pilares(p): # foto, ao longe: casa baixa de telha escura com varanda de pilares brancos
    L, D = p.L, p.D; c = 0xe9e2d2; m = 0x5c3b2a; patas(p, L, D, .03); corpo(p, 0, L, -D, -2.0, 2.95, c, [J(1.0, .9, 1.8, 1.2, n=2, cq=m, fino=1), P_(4.0, 1.4, 2.15, pc=m, n=2), J(6.6, .9, 1.8, 1.2, n=2, cq=m, fino=1), J(10.2, .9, 1.8, 1.2, n=2, cq=m, fino=1)], [J(3, 1, 1.3, 1.1, n=2, fino=1)], [J(3, 1, 1.3, 1.1, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)]); p.mat('reboco', 0xefeee9)
    for x in np.linspace(.15, L - .15, 6): p.cx(x - .12, x + .12, -.6, 2.75, -.16, .08, .01, 'b')
    p.cx(0, L, 2.7, 2.98, -.16, .08); quatro_aguas(p, 0, L, -D, 0, 3.0, 1.9, .7, 0x6c7a73); solido(p, 0, L, -D, -2, -1, 3.1); solido(p, 0, L, -.2, .1, 2, 3.1)
def frentepilares(p): # jardim da casa de pilares, já na esquina seguinte
    L = p.L; tapete(p, 0, L, -4.1, -.15, 'grama', 0xffffff, .05, 3); tapete(p, 5.0, 8.2, -4.1, 0, 'concreto', 0xa89d8c, .06, 2.5); mureta(p, 0, 4.9, .6, 0xe5e1d6); grade_(p, 0, 4.9, .64, 1.2, 0xe9e8e3, -.07, .13, 'v', 2.4); mureta(p, 8.3, L, .6, 0xe5e1d6); grade_(p, 8.3, L, .64, 1.2, 0xe9e8e3, -.07, .13, 'v', 2.4); solido(p, 0, 4.9, -.2, 0, -1, 1.2); solido(p, 8.3, L, -.2, 0, -1, 1.2)
    canteiro(p, .3, 4.6, -1.7, -.6, 5, 31, .2); canteiro(p, 8.6, L - .4, -1.7, -.6, 5, 32, .2); planta(p, 'rua', 10.6, -1.5, 1.35, 1); planta(p, 'jeriva', 2.2, -2.6, .8, 1)
def beira(p): # lado do rio sem calçada feita: terra batida, capim e lascas de cimento
    L = p.L; tapete(p, 0, L, -1.95, -.2, 'concreto', 0x8a7563, .19, 3, 3); r = np.random.default_rng(6)
    for i in range(9): a = L * i / 9 + float(r.uniform(0, 1.5)); tapete(p, a, a + float(r.uniform(1.4, 3.2)), -1.95, -1.25 + float(r.uniform(-.2, .3)), 'grama', 0xd6d8b4, .205, 2)
    for i in range(16): planta(p, 'tufo', float(r.uniform(.5, L - .5)), float(r.uniform(-1.9, -1.4)), float(r.uniform(.8, 1.4)))
# ---------- lado da cidade (d) ----------
def saude(p): # Unidade Básica de Saúde: bloco comprido de telha de fibrocimento remendada; fachada sem foto, neutra
    L, D = p.L, p.D; c = 0xe3e4e0; f = 0x9fb0b4; corpo(p, 0, L, -D, 0, 3.7, c, [J(.9, 1.2, 2.0, 1.2, n=3, fino=1), J(3.6, 1.2, 2.0, 1.2, n=3, fino=1), V_(6.6, .05, 2.6, 2.4, n=2, pf=1, cq=CIN, ramo=3), J(10.2, 1.2, 2.0, 1.2, n=3, fino=1)], [J(k, 1.2, 1.6, 1.1, n=2, fino=1) for k in (3, 7, 11, 15, 19)], [J(k, 1.2, 1.6, 1.1, n=2, fino=1) for k in (12, 16, 20)], [J(4, 1.2, 1.6, 1.1, n=2, fino=1)]); p.mat('reboco', f); p.cx(0, L, -1.2, .55, 0, .025, 0, 't')
    p.mat('reboco', c); p.cx(5.8, 10.0, 2.62, 2.78, 0, 1.5, .01, 't'); p.mat('zinco', CIN); [p.tubo([(x, -.5, 1.35), (x, 2.62, 1.35)], .045, 7) for x in (6.0, 9.8)]; texto(p, 'UNIDADE BÁSICA DE SAÚDE', 7.9, 3.0, .27, .01, 0x2f5d73, larg=5.6)
    for x0, x1, y0, y1 in ((-.5, L / 2, 3.65, 4.75), (L / 2, L + .5, 4.75, 3.65)): # panos com remendos mais claros
        r = np.random.default_rng(int(x1)); K = 5
        for i in range(K): z1, z0 = .5 - (D + 1) * i / K, .5 - (D + 1) * (i + 1) / K; telha(p, *(((x0, y0, z0), (x0, y0, z1), (x1, y1, z1), (x1, y1, z0)) if x0 < 0 else ((x1, y1, z1), (x1, y1, z0), (x0, y0, z0), (x0, y0, z1))), [0x9b9a94, 0x8c8b86, 0xa8a59b, 0x7f7f7b][int(r.integers(0, 4))], 'fibro')
    for z, s in ((0, 1), (-D, -1)): p.mat('reboco', c); p._p([(0, 3.7, z), (L, 3.7, z), (L / 2, 4.7, z)], [(0, 0, s)] * 3, [(0, 0), (L, 0), (L / 2, 1)], [(0, 1, 2) if s > 0 else (0, 2, 1)])
    p.mat('madeira', 0xd9d6cc); [p.quad((x0, y0 - .17, z), (x1, y1 - .17, z), (x1, y1 + .02, z), (x0, y0 + .02, z)) for x0, x1, y0, y1 in ((-.5, L / 2, 3.65, 4.75), (L / 2, L + .5, 4.75, 3.65)) for z in (.51,)]; [p.quad((x0, y0 - .17, .5), (x0, y0 - .17, 0), (x1, y1 - .17, 0), (x1, y1 - .17, .5)) for x0, x1, y0, y1 in ((-.5, L / 2, 3.65, 4.75), (L / 2, L + .5, 4.75, 3.65))]; solido(p, 0, L, -D, 0, -1, 3.8)
def ligacao(p): # corpo baixo entre a unidade e a farmácia, com cobertura escura de embarque
    L, D = p.L, p.D; c = 0xdfe0dc; corpo(p, 0, L, -D, 0, 3.1, c, [P_(.8, 1.6, 2.3, pc=0xdfe2e2, n=2), J(3.2, 1.0, 1.6, 1.2, n=2, fino=1)]); telha(p, (0, 3.15, .4), (L, 3.15, .4), (L, 3.6, -D), (0, 3.6, -D), 0x86878a, 'fibro'); cobertura(p, .2, L - .2, .15, 4.4, 2.75, 0x6d7072, 0x55595c, 2, .2); caixadagua(p, 3.2, 3.3, -9); split(p, .5, 2.4, 0, longe=1); solido(p, 0, L, -D, 0, -1, 3.2)
def farmacia(p): # Farmácia Municipal: ala de duas águas ao lado
    L, D = p.L, p.D; c = 0xe5e2d8; corpo(p, 0, L, -D, 0, 3.2, c, [V_(.8, .05, 2.4, 2.4, n=2, pf=1, cq=CIN, ramo=2), J(4.0, 1.05, 1.7, 1.2, n=2, fino=1)], [J(k, 1.1, 1.4, 1.1, n=2, fino=1) for k in (3, 8, 13)], [J(k, 1.1, 1.4, 1.1, n=2, fino=1) for k in (3, 8, 13)]); duas_aguas(p, 0, L, -D, 0, 3.2, 1.25, .5, 0x93918a, 'fibro', c, beira=0xb9b6ac); texto(p, 'FARMÁCIA MUNICIPAL', L / 2, 2.72, .24, .01, 0x3c6b4c, larg=3.6); solido(p, 0, L, -D, 0, -1, 3.3)
def recuosaude(p): # estacionamento de frente e canteiro arredondado da esquina
    L = p.L; tapete(p, 0, 25.6, -2.1, .3, 'concreto', 0xa7a196, .2, 3); tapete(p, 5.6, 11.8, -5.4, -2.1, 'concreto', 0x9d988d, .2, 3); p.mat('liso', 0xdcdcd4); [p.cx(x - .05, x + .05, .2, .225, -2.0, -.1, 0, 'b') for x in np.arange(12.6, 25, 2.45)]
    tapete(p, 25.6, L, -9, -.2, 'concreto', 0x968f84, .19, 3); a, b = 26.4, L - .3; t = np.linspace(0, math.pi / 2, 7); C = [(a, -3.2), (a, -.35)] + [(b - 2.4 + 2.4 * math.sin(q), -2.75 + 2.4 * math.cos(q)) for q in t] + [(b, -5.2), (a, -5.2), (a, -3.2)]; p.mat('concreto', 0xc9c3b4); p.corre([(-.12, -.2), (0, -.2), (0, .42), (-.12, .42), (-.12, .1)], C, 0, 0); p.mat('grama', 0xffffff); P = [((a + b) / 2, .3, -2.6)] + [(x, .3, z) for x, z in C]; p._p(P, [(0, 1, 0)] * len(P), [(q[0], q[2]) for q in P], [(0, i, i + 1) for i in range(1, len(P) - 1)])
    planta(p, 'arb', (a + b) / 2, -2.2, 1.15); planta(p, 'ligustro', b - 1.2, -3.8, .7, 1); planta(p, 'azaleia', a + .9, -1.3, .9); planta(p, 'azaleia', a + 1.0, -4.2, 1.0); planta(p, 'vasorafis', 6.6, -4.2, 1.3)
def latsaude(p): L, D = p.L, p.D; corpo(p, 0, L, -D, 0, 2.7, 0xdddcd6, [P_(.8, 1.1, 2.1, pc=0xcfd2d2)], [J(2, 1.1, 1.4, .9, n=2, fino=1)]); platibanda(p, 0, L, -D, 0, 2.6, .35, 0xdddcd6); solido(p, 0, L, -D, 0, -1, 2.9)
def garagens(p): # telheiro de telha encardida rente à calçada, dois portões
    L, D = p.L, p.D; c = 0xc9bda8; corpo(p, 0, L, -D, 0, 2.75, c, [R_(.5, 3.0, 2.3, pc=0x8c8e8c), R_(4.2, 3.0, 2.3, pc=0xb3b0a6)], suj=1.1); telha(p, (-.3, 2.8, .4), (L + .3, 2.8, .4), (L + .3, 3.35, -D - .2), (-.3, 3.35, -D - .2), 0xa08d76, 'fibro'); p.mat('reboco', c); [p._p([(x, 2.75, 0), (x, 2.75, -D), (x, 3.3, -D)], [(s, 0, 0)] * 3, [(0, 0), (D, 0), (D, .5)], [(0, 1, 2) if s > 0 else (0, 2, 1)]) for x, s in ((L, 1), (0, -1))]; p.quad((L, 2.7, -D), (0, 2.7, -D), (0, 3.3, -D), (L, 3.3, -D)); medidor(p, 3.7, 1.2); solido(p, 0, L, -D, 0, -1, 3)
def cinza(p): # casa de telha escura atrás das garagens
    L, D = p.L, p.D; c = 0xd5d2c9; corpo(p, 0, L, -D, 0, 3.0, c, [J(1.2, 1, 1.5, 1.1, n=2, fino=1), J(5, 1, 1.5, 1.1, n=2, fino=1)], [J(3, 1, 1.4, 1.1, n=2, fino=1), J(8, 1, 1.4, 1.1, n=2, fino=1)], [J(3, 1, 1.4, 1.1, n=2, fino=1), J(8, 1, 1.4, 1.1, n=2, fino=1)]); quatro_aguas(p, 0, L, -D, 0, 3.05, 1.5, .6, 0x5c6a68, calhas=0); solido(p, 0, L, -D, 0, -1, 3)
def puxado(p): # corpo baixo de telha clara entre as garagens e a casa vermelha
    L, D = p.L, p.D; c = 0xbfb7a6; corpo(p, 0, L, -D, 0, 2.6, c, [P_(.5, .9, 2.1, pc=0x6f4a34), J(2.4, 1.05, 1.6, 1.0, n=2, fino=1)]); telha(p, (-.2, 2.65, .4), (L + .2, 2.65, .4), (L + .2, 3.05, -D), (-.2, 3.05, -D), 0xab9a83, 'fibro'); p.mat('reboco', c); p.quad((L, 2.55, -D), (0, 2.55, -D), (0, 3.02, -D), (L, 3.02, -D)); solido(p, 0, L, -D, 0, -1, 2.8)
def vermelha(p): # casa baixa de esquina rente à calçada, telha marrom-avermelhada
    L, D = p.L, p.D; c = 0xe2d3b4; m = 0x6d4a35; corpo(p, 0, L, -D, 0, 3.0, c, [*jv(.9, 1.0, 1.8, 1.1, 0xd9d3c4), P_(4.2, 1.0, 2.15, pc=m), *jv(6.8, 1.0, 1.8, 1.1, 0xd9d3c4)], [*jv(1.4, 1.0, 1.7, 1.1, 0xd9d3c4), *jv(5.2, 1.0, 1.7, 1.1, 0xd9d3c4)], [J(3, 1, 1.4, 1.1, n=2, fino=1)], [J(3, 1, 1.4, 1.1, n=2, fino=1)]); quatro_aguas(p, 0, L, -D, 0, 3.05, 1.7, .55, 0x917d70, calhas=1); p.mat('reboco', 0x9c7e64); p.cx(-.02, L + .02, -1.4, .5, -D, .02, 0, 'tb'); medidor(p, 5.7, 1.15); solido(p, 0, L, -D, 0, -1, 3.1)
def fundosA(p): L, D = p.L, p.D; c = 0xd2cbbb; corpo(p, 0, L, -D, 0, 3.0, c, [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (1.5, 6, 10.5)], [*jv(1.6, 1, 1.7, 1.1, 0x8b8f90), P_(5.0, 1.0, 2.1, pc=0x74503a), J(8, 1, 1.6, 1.1, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)], [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (2, 8)]); duas_aguas(p, 0, L, -D, 0, 3.0, 1.9, .6, 0x56625f, parede_=c, frente=0); solido(p, 0, L, -D, 0, -1, 3.1)
def fundosB(p): L, D = p.L, p.D; c = 0xe0dccf; corpo(p, 0, L, -D, 0, 3.0, c, [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (1.2, 5.6)], [P_(1.2, 1.0, 2.1, pc=0x74503a), *jv(4.4, 1, 1.8, 1.1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)]); quatro_aguas(p, 0, L, -D, 0, 3.05, 1.3, .55, 0xb5a78c, 'fibro'); solido(p, 0, L, -D, 0, -1, 3.1)
def murobecker(p): # muro lateral claro da esquina, virado para a Álvaro Becker, com jardim atrás
    L = p.L; mureta(p, 0, L, 1.5, 0xd8d2c4); solido(p, 0, L, -.2, 0, -1, 1.5); tapete(p, 0, L, -4.2, -.2, 'grama', 0xffffff, .05, 3); canteiro(p, 1, L - 1, -2.4, -.9, 8, 41, .5)
def bosque(p): # esquina fechada de árvores grandes, gradil escuro na divisa
    L = p.L; tapete(p, 0, L, -15.4, -.2, 'grama', 0xc9cfa4, .05, 4); cerca(p, 0, L, -.12, 1.25, 0x3a3e36)
    with p.lado('d', 0, L, -30, -.12): cerca(p, .1, 29, 0, 1.25, 0x3a3e36)
    for t, x, z, s, q in (('figueira', 11.6, -3.4, .72, 1), ('rua', 5.6, -4.6, 1.35, 1), ('mata2', 10.8, -10.5, .95, 1), ('ligustro', 2.0, -3.2, .95, 1), ('mata2', 4.6, -11.6, .85, 1), ('platano', 12.6, -14.2, .9, 1), ('jeriva', 8.2, -7.4, .85, 1), ('bana', 2.4, -9.2, 1.0, 0), ('azaleia', 1.3, -1.1, 1.1, 0), ('hortensia', 3.4, -1.0, 1.2, 0), ('arb', 7.6, -1.6, .75, 0), ('azaleia', 9.4, -1.0, 1.0, 0), ('samambaia', 11.8, -1.4, 1.4, 0), ('samambaia', 6.3, -2.6, 1.4, 0)): planta(p, t, x, z, s, q)
def fundosC(p): # casa da Álvaro Becker, telhado marrom de quatro águas
    L, D = p.L, p.D; c = 0xe6dcc6; corpo(p, 0, L, -D, 0, 3.0, c, [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (1.5, 5.6, 9.6)], [*jv(1.6, 1, 1.9, 1.1), P_(5.2, 1.0, 2.1, pc=PAU), *jv(8.6, 1, 1.9, 1.1)], [J(4, 1, 1.4, 1.1, n=2, fino=1), J(10, 1, 1.4, 1.1, n=2, fino=1)]); quatro_aguas(p, 0, L, -D, 0, 3.05, 2.1, .7, 0x7b867c); solido(p, 0, L, -D, 0, -1, 3.1)
def entradaA(p): L = p.L; tapete(p, 0, L, -28, 0, 'concreto', 0xa99f90, .035, 4); portao_(p, .08, L - .08, 1.45, 0x474a42, 2, -.12, .13)
def espigoes(p): # casa grande de vários espigões, telha acinzentada, varanda e laje clara na frente
    L, D = p.L, p.D; c = 0xe2dac8; m = 0xdedcd4; t = 0x7d8f8a; patas(p, L, D, .02); corpo(p, 0, L, -D, 0, 3.1, c, [], [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (3, 7, 12)], [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (3, 8, 13)], [J(k, 1, 1.4, 1.1, n=2, fino=1) for k in (2, 8)]); corpo(p, .8, 9.2, -.2, 1.9, 3.1, c, [*jv(.9, .95, 2.0, 1.15, m), *jv(5.4, .95, 2.0, 1.15, m)], [], []); quatro_aguas(p, 0, L, -D, 0, 3.15, 2.6, .7, t, calhas=0); quatro_aguas(p, .8, 9.2, -6.4, 1.9, 3.2, 1.9, .65, t); quatro_aguas(p, 5.4, L + .5, -14.2, -7.8, 3.25, 1.75, .55, t, calhas=0)
    with p.em(mv(9.2, 0, 0)): parede(p, 0, L - 9.2, 0, 3.0, c, [P_(1.2, 1.0, 2.15, pc=PAU)], .012, base=0)
    garagem(p, 10.2, L + .1, .1, 2.6, 0xd9d4c6)
    with p.em(mv(0, 0, 3.4)): p.mat('reboco', 0xd9d4c6); [p.cx(x, x + .2, -.7, 2.6, -.2, 0, .008, 'b') for x in (10.3, L - .2)]
    p.mat('reboco', 0xd9d4c6); p.cx(10.2, L + .1, 2.6, 2.76, .2, 3.5, .01, ''); solido(p, 0, L, -D, 0, -1, 3.3); solido(p, .8, 9.2, -.2, 1.9, -1, 3.3)
def frenteA(p): # gradil escuro com folhagem atrás, na casa dos espigões
    L = p.L; cerca(p, 0, L, -.12, 1.28); tapete(p, 0, L - 3.6, -2.6, -.2, 'grama', 0xffffff, .05, 3); tapete(p, L - 3.6, L, -2.9, -.2, 'concreto', 0xb3aa9b, .035, 3); r = np.random.default_rng(12)
    for i in range(9): planta(p, ('arb', 'azaleia', 'arb', 'hortensia', 'vasocapim')[i % 5], .8 + i * 1.02, -.95 - .3 * (i % 2), (.62, 1.0, .5, 1.1, 1.0)[i % 5])
    planta(p, 'ligustro', 1.6, -1.6, .5, 1)
def azul(p): # foto: casa azul-clara, janela de veneziana branca, telha velha e beiral largo sem calha
    L, D = p.L, p.D; y = .3; c = 0xc3d6e1; m = 0xe6e4dc; p.mat('concreto', 0x9a958a); p.cx(-.2, L + .2, -1.6, y, -D - .2, .2)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 3.05, c, [*jv(1.75, 1.02, 1.75, 1.05, m), *jv(5.4, 1.02, 1.75, 1.05, m), dict(t='b', x=8.6, y=1.45, w=.8, h=.6, n=3, cq=m)], [P_(1.6, .95, 2.12, pc=0x7b7f80), *jv(4.4, 1.02, 1.75, 1.05, m), J(9, 1.02, 1.3, 1.05, n=2, fino=1)], [J(3, 1.02, 1.3, 1.05, n=2, fino=1), J(8, 1.02, 1.3, 1.05, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)], y0=0, suj=.35); quatro_aguas(p, 0, L, -D, 0, 3.1, 1.95, .8, 0x7e8b82, forro=0xd9dad4, calhas=0)
    # churrasqueira de chapa encostada na parede, embaixo da janela
    p.mat('liso', 0x3a332c); p.cx(2.3, 3.2, .75, 1.0, .35, .8, .01, ''); p.cx(2.25, 3.25, 1.0, 1.05, .3, .85); [p.tubo([(x, .0, z), (x, .75, z)], .02, 5) for x in (2.36, 3.14) for z in (.42, .74)]; solido(p, 0, L, -D, 0, -1, 3.4)
def frenteB(p): # foto: gradil escuro, faixa de brita, canteiro de capim alto junto à divisa e mureta bege
    L = p.L; cerca(p, 0, L); tapete(p, 0, L, -2.6, -.2, 'concreto', 0x9a917f, .03, 3, 5); tapete(p, 6.4, L, -1.7, -.2, 'grama', 0xe2e4c4, .05, 3); planta(p, 'touceira', 2.0, -1.7, 1.7); planta(p, 'touceira', 1.4, -2.3, 1.5); planta(p, 'samambaia', 5.4, -1.0, 1.0); planta(p, 'azaleia', 8.6, -1.0, .8); planta(p, 'hortensia', 10.2, -1.1, .9); planta(p, 'touceira', 6.8, -1.0, .6)
def divisa(p): # foto: mureta bege entre as duas casas e a palmeira alta do corredor
    L = p.L; mureta(p, 0, L, .95, 0xb5a48a, e=.14); solido(p, 0, L, -.15, 0, -1, .95); planta(p, 'jeriva', 5.4, -.1, 1.0, 1)
def branca(p): # foto: casa branca de espigões baixos, parabólica e calha branca na parede do lado, ar-condicionado na frente
    L, D = p.L, p.D; y = .3; c = BR; m = 0x74665a; p.mat('concreto', 0x9f998d); p.cx(-.2, L + .2, -1.6, y, -D - .2, .2)
    with p.em(mv(0, y, 0)):
        corpo(p, 0, L, -D, 0, 2.95, c, [J(1.0, .95, 1.7, 1.15, n=2, cq=m, fino=1), dict(t='o', x=3.6, y=.02, w=3.4, h=2.45, d=1.5, fc=c, piso=0x9b6b56, vs=[P_(4.4, 1.0, 2.12, pc=PAU)]), J(7.6, .95, 1.6, 1.15, n=2, cq=m, fino=1)], [J(7.5, 1.1, 1.2, 1.0, n=2, cq=m, fino=1), J(11, 1.1, 1.2, 1.0, n=2, cq=m, fino=1)], [*jv(1.6, 1, 1.8, 1.1), J(6, 1, 1.4, 1.1, n=2, fino=1), J(10, 1, 1.4, 1.1, n=2, fino=1)], [J(4, 1, 1.4, 1.1, n=2, fino=1)], y0=0, suj=.35); quatro_aguas(p, 0, L, -D, 0, 3.0, 2.0, .95, 0x84908a, forro=0xeceae3, calhas=0); quatro_aguas(p, 2.2, L - .1, -6.4, .6, 3.05, 1.35, .75, 0x84908a, forro=0xeceae3)
        with p.lado('d', 0, L, -D, 0): calha(p, -.6, D, 2.98, .95, 0xe9e8e3); descida(p, .55, .1, 2.9, .95); antena(p, 2.3, 1.75, 0)
        split(p, 10.6, 1.75, 0, longe=1)
    solido(p, 0, L, -D, 0, -1, 3.3)
def frenteC(p): # foto: gradil até a árvore, depois muro branco baixo e a sebe amarelada da esquina
    L = p.L; a = L - 6.4; cerca(p, a, L); mureta(p, 3.6, a, 1.12, 0xdedcd5); solido(p, 3.6, a, -.2, 0, -1, 1.1); sebe(p, .2, 3.5, 1.15, -.75, .8); tapete(p, 0, L, -2.8, -.2, 'grama', 0xffffff, .05, 3); planta(p, 'tuia', L - 4.9, -.95, .66, 1); planta(p, 'samambaia', L - .4, -1.9, 1.5); planta(p, 'samambaia', L - 2.9, -1.4, 1.3); planta(p, 'azaleia', L - 3.7, -1.2, 1.0); planta(p, 'arb', 7.4, -1.1, .6); planta(p, 'azaleia', 5.2, -1.0, 1.1); planta(p, 'hortensia', 9, -1.2, 1.0)
def lateral(p): # quintal da esquina com a Turíbio Schmidt: mureta clara, palmeira e arvoretas
    L = p.L; tapete(p, 0, 4.0, -15, -.2, 'grama', 0xffffff, .05, 3); planta(p, 'jeriva', 1.5, -9.5, .82, 1); planta(p, 'ligustro', 1.7, -4.4, .8, 1); planta(p, 'extremosa', 1.6, -13.4, .8, 1)
    with p.lado('e', 0, 4, -16, 0): mureta(p, 0, 15.2, 1.12, 0xdedcd5)
    solido(p, 0, .2, -16, -.8, -1, 1.1)
P = R.poe
P('salao', 'e', -3.3, 5.9, 14.3, 20, salao); P('patio salao', 'e', -3.3, 7.4, 7.2, 7, patiosalao, cola=1); P('rede', 'e', 8.5, 24.6, 11.6, 21.5, rede); P('patio rede', 'e', 7.6, 25.0, 7.2, 4.2, patiorede, cola=1)
P('casarao', 'e', 25.8, 40.4, 13.0, 15.5, casarao); P('frente casarao', 'e', 25.2, 40.8, 7.2, 4.4, frentecasarao, cola=1); P('gramado', 'e', 40.9, 54.2, 7.2, 24, gramado, cola=1); P('acesso', 'e', 54.3, 57.0, 7.2, 21, acesso, cola=1); P('rancho', 'e', 53.2, 56.4, 21, 7.5, rancho)
P('comprida', 'e', 57.6, 67.1, 10.6, 17.5, comprida); P('frente comprida', 'e', 57.1, 67.6, 7.2, 3, frentecomprida, cola=1); P('estradinha', 'e', 67.8, 85.2, 7.2, 29, estradinha, cola=1)
P('recuada', 'e', 86.0, 93.6, 10.0, 16, recuada); P('frente recuada', 'e', 85.4, 97.6, 7.2, 7, frenterecuada, cola=1); P('terreno', 'e', 97.8, 114.4, 7.2, 20, terreno, cola=1)
P('tabuas', 'e', 116.6, 125.4, 9.5, 10.6, tabuas); P('anexos', 'e', 116.6, 133.0, 21.6, 5, anexos); P('sebe casa', 'e', 115.2, 126.2, 7.35, 2, sebecasa, cola=1); P('quintal', 'e', 125.7, 148.6, 7.2, 22, quintal, cola=1)
P('pilares', 'e', 149.4, 162.4, 11.4, 10, pilares); P('frente pilares', 'e', 148.8, 163.0, 7.2, 4, frentepilares, cola=1); P('beira', 'e', 98, 148, 5.0, 2, beira, cola=1)
P('saude', 'd', 14.2, 27.3, 9.4, 22.5, saude); P('ligacao', 'd', 27.4, 33.0, 13.4, 18, ligacao); P('farmacia', 'd', 33.1, 39.6, 11.2, 19.5, farmacia); P('lateral saude', 'd', 11.0, 14.1, 13.6, 7, latsaude); P('recuo saude', 'd', 7.2, 39.7, 7.1, 9, recuosaude, cola=1)
P('garagens', 'd', 40.7, 48.4, 7.6, 5.4, garagens); P('cinza', 'd', 40.6, 48.0, 14.4, 11, cinza); P('puxado', 'd', 49.0, 55.4, 7.6, 4.2, puxado); P('vermelha', 'd', 56.2, 66.4, 7.75, 8.6, vermelha); P('fundos a', 'd', 49.0, 62.6, 20.6, 11.6, fundosA); P('fundos b', 'd', 55.6, 64.4, 34.6, 10, fundosB)
R.obras.append(dict(nome='muro becker', b=[round(float(v), 3) for v in R.A + R.d * 67.1 - R.n * 17.6], a=[round(float(v), 3) for v in R.A + R.d * 66.4 - R.n * 33.4], L=15.81, D=4, fn=murobecker, cola=1))
P('bosque', 'd', 82.6, 97.0, 7.1, 15, bosque, cola=1); P('fundos c', 'd', 84.4, 96.8, 23.6, 14, fundosC); P('entrada a', 'd', 97.2, 99.8, 7.1, 28, entradaA, cola=1); P('espigoes', 'd', 100.4, 113.6, 11.8, 15.6, espigoes); P('frente a', 'd', 99.9, 113.8, 7.0, 3, frenteA, cola=1); P('entrada b', 'd', 113.9, 116.4, 7.1, 22, entradaA, cola=1)
P('azul', 'd', 116.6, 127.4, 9.6, 12, azul); P('frente b', 'd', 116.5, 128.7, 7.0, 3, frenteB, cola=1); P('branca', 'd', 130.2, 141.2, 9.9, 14.5, branca); P('frente c', 'd', 128.7, 144.0, 7.0, 3, frenteC, cola=1)
R.obras.append(dict(nome='divisa', a=[round(float(v), 3) for v in R.A + R.d * 128.75 - R.n * 7.3], b=[round(float(v), 3) for v in R.A + R.d * 128.75 - R.n * 21], L=13.7, D=1, fn=divisa, cola=1))
P('lateral', 'd', 141.4, 144.0, 9.8, 15, lateral, cola=1)
OBRAS = R.obras
