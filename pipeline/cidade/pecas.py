# Peças das fachadas, feitas com as formas de kit.py.
import numpy as np, math
from kit import *
PEDRA, ALU, PRETO = 0xb5b0a6, 0xcfd2d2, 0x26282a
def arco(x0, x1, b, k=.75, n=18, mn=0, z0=0): # caminho curvo das sacadas (o mesmo de curva() em centro.js)
    t = np.linspace(0, 1, n + 1); return [(x0 + (x1 - x0) * a, z0 + mn + b * math.sin(math.pi * min(1, max(0, a))) ** k) for a in t]
# ---------- parede com vãos ----------
# vão: dict(t, x, y, w, h, d...) t: j janela de correr, i janela de caixilho com quadrinhos, b basculante de lâminas, l veneziana técnica, p porta de almofadas, r portão, v vitrine, o recuo, h furo simples
def parede(p, x0, x1, y0, y1, cor, vs=(), z=0, mat='reboco', suj=1., base=1, topo=1, tinta=()):
    X = sorted({x0, x1, *(v['x'] for v in vs), *(v['x'] + v['w'] for v in vs)}); X = [x for x in X if x0 - 1e-6 <= x <= x1 + 1e-6]; ti = [*tinta]
    if base and y0 < .1: ti.append(('base', -y0, suj))
    if topo: ti.append(('topo', y1 - y0, suj))
    for v in vs:
        if v['t'] in 'jibl' and v['y'] > .3: ti.append(('peitoril', v['x'] - x0, v['x'] + v['w'] - x0, v['y'] - y0, suj))
    it = p.item(x1 - x0, y1 - y0, ti); p.mat(mat, cor, int(p.R.integers(0, 90)) if mat in ('reboco', 'casca') else None, x1 - x0, y1 if suj > 1.2 else 99); P, U, Lm, F = [], [], [], []
    def cel(a, b, ya, yb):
        if yb - ya < .004 or b - a < .002: return
        k = len(P)
        for x, y in ((a, ya), (b, ya), (b, yb), (a, yb)): P.append((x, y, z)); U.append((x, y)); Lm.append((it if it is not None else -1, x - x0, y - y0))
        F.extend([(k, k + 1, k + 2), (k, k + 2, k + 3)])
    for a, b in zip(X, X[1:]):
        m = (a + b) / 2; y = y0
        for v in sorted((v for v in vs if v['x'] < m < v['x'] + v['w']), key=lambda v: v['y']): cel(a, b, y, v['y']); y = v['y'] + v['h']
        cel(a, b, y, y1)
    p._p(P, [(0, 0, 1)] * len(P), U, F, np.array(Lm, float) if it is not None else None)
    for v in vs: vao(p, v, cor, z, mat, suj)
def vao(p, v, cor, z, mat, suj):
    t, x, y, w, h = (v[k] for k in 'txywh'); d = v.get('d', dict(j=.15, i=.13, b=.12, l=.10, p=.2, r=.2, v=.3, o=1.2, h=.25)[t]); X, Y, Z = x + w, y + h, z - d; p.mat(mat, v.get('rc', cor)); q = d > .35
    p.quad((x, y, z), (x, y, Z), (x, Y, Z), (x, Y, z), lm=1); p.quad((X, y, Z), (X, y, z), (X, Y, z), (X, Y, Z), lm=1); p.quad((x, Y, Z), (X, Y, Z), (X, Y, z), (x, Y, z), lm=1)
    if y > .02 or t == 'o': p.mat('concreto' if t != 'o' else v.get('pm', 'concreto'), v.get('piso', PEDRA)); p.quad((x, y, z), (X, y, z), (X, y, Z), (x, y, Z), lm=1, tinta=[('chao', .8)] if t != 'o' else None)
    if v.get('mold'): # moldura saliente em volta
        p.mat('reboco', v['mold']); m = .12
        for a, b, c, e in ((x - m, x, y, Y), (X, X + m, y, Y), (x - m, X + m, Y, Y + m)): p.cx(a, b, c, e, z, z + .045, .008, 't')
        p.perfil([(z, Y + m), (z + .05, Y + m), (z + .085, Y + m + .035), (z + .085, Y + m + .06), (z, Y + m + .07)], x - m - .04, X + m + .04)
    if t in 'jib' and v.get('ps', 1): peitoril(p, x, X, y, z, d, v.get('psc', PEDRA))
    f = dict(j=janela, i=caixilho, b=basculante, l=veneziana, p=porta, r=portao, v=vitrine).get(t)
    if f: f(p, v, x, y, Z, w, h)
    if t == 'o': parede(p, x, X, y, Y, v.get('fc', cor), v.get('vs', ()), Z, v.get('fm', mat), suj * .5, 0, 0)
def peitoril(p, x, X, y, z, d, c): # pedra com caimento, pingadeira e friso
    p.mat('granito', c); s = .05
    if p.q: p.perfil([(z + .002, y - .05), (z + .045, y - .05), (z + .045, y - .042), (z + .055, y - .042), (z + .055, y - .05), (z + .068, y - .05), (z + .072, y - .044), (z + .072, y - .014), (z + .066, y - .008), (z - d + .05, y + .012)], x - s, X + s)
    else: p.perfil([(z, y - .05), (z + .072, y - .05), (z + .072, y - .010), (z - d + .05, y + .012)], x - s, X + s)
def vidro(p, a, b, y0, y1, z, W, H, sd, u0=0, v0=0, tipo='j'): c = p.tp, p.cor; p.mat('vidro', 0xffffff, sd, W, H); p.quad((a, y0, z), (b, y0, z), (b, y1, z), (a, y1, z), [(u0, v0), (u0 + b - a, v0), (u0 + b - a, v0 + y1 - y0), (u0, v0 + y1 - y0)]); p.tp, p.cor = c
def sem(p): return int(p.R.integers(1, 900)) + .5
def folha(p, a, b, c, e, z, l=.042, g=.03, ch=.006): # quatro perfis com borracha
    for q in ((a, a + l, c, e), (b - l, b, c, e), (a + l, b - l, c, c + l * 1.15), (a + l, b - l, e - l, e)): p.cx(*q, z, z + g, ch, 't')
def janela(p, v, x, y, Z, w, h): # correr, em dois trilhos
    n = v.get('n') or max(1, round(w / .75)); cq = v.get('cq', ALU); l = .032; sd = v.get('sd') or sem(p); fino = v.get('fino', 0); tr = .034
    def f():
        p.mat('alu', cq); ch = 0 if fino else .005
        for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, 0, l), (l, w - l, h - l, h)): p.cx(*q, 0, .085, ch, 't' if p.q else 'tedcb')
        e = (w - 2 * l) / n
        if p.q and fino == 2: # folhas de verdade, sem borracha nem chanfro
            for i in range(n): a = l + i * e; folha(p, a - (.014 if i else 0), a + e + (.014 if i < n - 1 else 0), l, h - l, .008 + (i % 2) * tr, ch=0)
        elif p.q and not fino:
            for i in range(n): z = .008 + (i % 2) * tr if n > 1 else .012; a = l + i * e; folha(p, a - (.014 if i else 0), a + e + (.014 if i < n - 1 else 0), l, h - l, z)
            p.mat('borracha', 0x101112)
            for i in range(n): z = .008 + (i % 2) * tr if n > 1 else .012; a = l + i * e; [p.cx(*q, z + .006, z + .012, 0, 't') for q in ((a + .028, a + .036, l + .04, h - l - .036), (a + e - .036, a + e - .028, l + .04, h - l - .036))]
            p.mat('alu', 0x7d8184)
            if n > 1:
                for i in range(1, n, 2): p.cx(l + i * e - .022, l + i * e + .006, h * .46, h * .46 + .11, .07, .083, .003, 't')
        else:
            for i in range(1, n): p.cx(l + i * e - .026, l + i * e + .026, l, h - l, 0, .05, 0, 'tcb' if p.q else 'tcbed')
            p.cx(l, w - l, l, l + .045, 0, .035, 0, 'tbed'); p.cx(l, w - l, h - l - .04, h - l, 0, .035, 0, 'tced')
        if v.get('grade'): grade(p, w, h, v['grade'])
    p.peca(('jan', round(w, 3), round(h, 3), n, cq, fino, v.get('grade')), x, y, Z, f)
    vidro(p, x + l * .5, x + w - l * .5, y + l * .5, y + h - l * .5, Z + .016, w, h, sd, l * .5, l * .5)
def grade(p, w, h, c): # ferro chato na frente do vão
    p.mat('alu', c)
    for k in np.arange(.07, w, .125): p.tubo([(k, .01, .12), (k, h - .01, .12)], .0075, 5)
    for q in (.1, .5, .9): p.cx(0, w, h * q - .013, h * q + .013, .112, .128)
def caixilho(p, v, x, y, Z, w, h): # folhas com quadrinhos: n folhas, mh travessas, mv montantes por folha
    n, mh, mv, cq = v.get('n', 2), v.get('mh', 3), v.get('mv', 1), v['cq']; l = .05
    def f():
        p.mat('madeira', cq)
        for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, 0, l), (l, w - l, h - l, h)): p.cx(*q, 0, .10, 0, 't' if p.q else 'tedcb')
        e = (w - 2 * l) / n
        if not p.q:
            for i in range(n): a = l + i * e; [p.cx(*u, .02, .058, 0, 'tedcb') for u in ((a, a + .045, l, h - l), (a + e - .045, a + e, l, h - l), (a, a + e, l, l + .05), (a, a + e, h - l - .05, h - l), *((a, a + e, l + (h - 2 * l) * k / (mh + 1) - .012, l + (h - 2 * l) * k / (mh + 1) + .012) for k in range(1, mh + 1)))]
            return
        for i in range(n):
            a = l + i * e; z = .02; folha(p, a + .002, a + e - .002, l, h - l, z, .045, .038, .007)
            for k in range(1, mh + 1): c = l + .045 + (h - 2 * l - .09) * k / (mh + 1); p.cx(a + .045, a + e - .045, c - .012, c + .012, z + .004, z + .03, .006 if p.q else 0, 'ted' if p.q else 'tedcb')
            for k in range(1, mv + 1): c = a + .045 + (e - .09) * k / (mv + 1); p.cx(c - .012, c + .012, l + .045, h - l - .045, z + .003, z + .029, .006 if p.q else 0, 'tcb' if p.q else 'tcbed')
        if p.q and n > 1: p.mat('alu', 0x8b8d8c); p.cx(w / 2 - .012, w / 2 + .012, h * .45, h * .45 + .12, .058, .07, .004, 't')
    p.peca(('cax', round(w, 3), round(h, 3), n, mh, mv, cq), x, y, Z, f); vidro(p, x + .03, x + w - .03, y + .03, y + h - .03, Z + .034, w, h, v.get('sd') or sem(p), .03, .03)
def basculante(p, v, x, y, Z, w, h): # lâminas de vidro inclinadas em quadro de alumínio
    n = v.get('n') or max(3, round(h / .2)); cq = v.get('cq', ALU); l = .035
    def f():
        p.mat('alu', cq)
        for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, 0, l), (l, w - l, h - l, h)): p.cx(*q, 0, .08, .005 if h > 1.55 else 0, 't' if p.q else 'tedcb')
        for k in range(n):
            if not p.q: c = l + (h - 2 * l) * k / n; p.cx(l, w - l, c - .012, c + .012, .03, .06, 0, 'tedcb'); continue
            c = l + (h - 2 * l) * (k + .5) / n; g = (h - 2 * l) / n
            p.cx(l, w - l, c - g / 2 - .008, c - g / 2 + .01, .03, .06, 0, 'ted'); p.mat('tijovidro', 0x5c6a6c); p.quad((l, c - g * .46, .075), (w - l, c - g * .46, .075), (w - l, c + g * .46, .03), (l, c + g * .46, .03)); p.mat('alu', cq)
    p.peca(('bas', round(w, 3), round(h, 3), n, cq), x, y, Z, f); vidro(p, x, x + w, y, y + h, Z + .012, w, h, v.get('sd') or sem(p))
def veneziana(p, v, x, y, Z, w, h): # veneziana técnica
    c = v.get('cq', 0xa9acae); l = .045; n = max(4, round(h / .085))
    def f():
        p.mat('alu', c)
        for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, 0, l), (l, w - l, h - l, h)): p.cx(*q, 0, .09, .005, 't')
        for a in np.arange(1, round(w / 1.2)) * w / max(1, round(w / 1.2)): p.cx(a - .02, a + .02, l, h - l, 0, .085, 0, 't')
        g = (h - 2 * l) / n
        for k in range(n):
            b = l + k * g
            if p.q: p.quad((l, b, .078), (w - l, b, .078), (w - l, b + g * 1.25, .015), (l, b + g * 1.25, .015)); p.quad((l, b - .012, .074), (w - l, b - .012, .074), (w - l, b, .078), (l, b, .078))
        if not p.q:
            for k in range(0, n, 3): b = l + k * g; p.quad((l, b, .078), (w - l, b, .078), (w - l, b + g * 3, .02), (l, b + g * 3, .02))
        p.mat('borracha', 0x0c0d0e); p.quad((0, 0, .004), (w, 0, .004), (w, h, .004), (0, h, .004))
    p.peca(('ven', round(w, 3), round(h, 3), c), x, y, Z, f)
def porta(p, v, x, y, Z, w, h): # almofadas; n folhas; al = (colunas, linhas)
    c, n = v.get('pc', 0xa9bcc8), v.get('n') or (2 if w > 1.25 else 1); A = v.get('al', (2, 5)); b = .055
    def f():
        p.mat('madeira', c)
        for q in ((0, b, 0, h), (w - b, w, 0, h), (b, w - b, h - b, h)): p.cx(*q, 0, .11, .008, 't')
        e = (w - 2 * b) / n; H = h - b
        for i in range(n):
            a, r = b + i * e + .003, b + (i + 1) * e - .003; z = .03; p.quad((a, .01, z), (r, .01, z), (r, H, z), (a, H, z)); m = .09; W = (r - a - m) / A[0]; G = (H - .01 - m - .06) / A[1]
            for k in range(A[0] + 1): p.cx(a + k * W, a + k * W + m, .01, H, z, z + .02, .006, 't')
            for k in range(A[1] + 1): yy = .01 + (.06 if k else 0) + k * G; [p.cx(a + j * W + m, a + (j + 1) * W, yy if k else .01, yy + m if k else .01 + m + .06, z, z + .0195, .006, 'ted') for j in range(A[0])]
            if p.q:
                for j in range(A[0]):
                    for k in range(A[1]):
                        g = .03; x0, x1, y0, y1 = a + j * W + m + .012, a + (j + 1) * W - .012, .07 + k * G + m + .012, .07 + (k + 1) * G - .012
                        if y1 - y0 < .08: continue
                        V = [(x0, y0, z), (x1, y0, z), (x1, y1, z), (x0, y1, z)]; T = [(x0 + g, y0 + g, z + .016), (x1 - g, y0 + g, z + .016), (x1 - g, y1 - g, z + .016), (x0 + g, y1 - g, z + .016)]; p.quad(*T); [p.quad(V[i_], V[(i_ + 1) % 4], T[(i_ + 1) % 4], T[i_]) for i_ in range(4)]
        p.mat('zinco', 0xb9bbbd); q = w - b - .06 if n == 1 else w / 2 + .05; s = -1 if n == 1 else 1
        if p.q: p.cx(q - .021, q + .021, .92, 1.14, .05, .058, .003, 't'); p.tubo([(q, 1.05, .055), (q, 1.05, .105), (q + s * .115, 1.05, .105)], .0105, 7, .02, 1)
        p.mat('granito', 0x8d8982); p.cx(-.03, w + .03, -.03, .012, 0, .24, .006, 't')
    p.peca(('por', round(w, 3), round(h, 3), n, c, A), x, y, Z, f)
def portao(p, v, x, y, Z, w, h): # chapa ondulada (vertical ou deitada), guia lateral, soleira e puxador
    c, dt = v.get('pc', 0xe4e5e4), v.get('deitado', 0); g = v.get('passo', .1)
    def f():
        p.mat('alu', c); S, T = (h, w) if dt else (w, h); n = max(4, round(S / g)); e = S / n; q = [(i * e + a * e, b) for i in range(n) for a, b in ((0, .012), (.12, .034), (.5, .034), (.62, .012))] + [(S, .012)] if p.q else [(0, .03), (S, .03)]
        A = np.array([[(s, t, z) if not dt else (t, s, z) for t in (0, T)] for s, z in q]); p.fita(A, [s for s, _ in q], [0, T], lisoi=0, inv=dt)
        p.cx(0, .06, 0, h, 0, .075, .006, 't'); p.cx(w - .06, w, 0, h, 0, .075, .006, 't'); p.cx(.06, w - .06, h - .07, h, 0, .075, .006, 't'); p.cx(.06, w - .06, 0, .09, .01, .05, .006, 't'); p.mat('borracha', 0x17181a); p.cx(.06, w - .06, -.012, .012, .01, .055, 0, 't')
        if p.q: p.mat('zinco', 0x9a9da0); p.cx(w / 2 - .07, w / 2 + .07, 1.0, 1.035, .045, .075, .006, 't')
    p.peca(('ptg', round(w, 3), round(h, 3), c, dt, g), x, y, Z, f)
def vitrine(p, v, x, y, Z, w, h): # montantes; porta de duas folhas em pf (nº do montante do meio); o vidro e o cômodo ficam no jogo
    n, cq, pf, bd = v.get('n') or max(1, round(w / 1.75)), v.get('cq', PRETO), v.get('pf', 0), v.get('bd', 0); l = .05
    def f():
        p.mat('alu', cq)
        for q in ((0, l, 0, h), (w - l, w, 0, h), (l, w - l, h - l, h), (l, w - l, 0, l)): p.cx(*q, 0, .085, .006, 't')
        if bd: p.cx(l, w - l, h - bd - .05, h - bd, 0, .075, .006, 't')
        for i in range(1, n):
            a = w * i / n
            if i != pf: p.cx(a - .025, a + .025, l, h - l, 0, .07, .006, 'tcb')
        if pf:
            e = w / n; a = w * pf / n
            for q in ((a - e + .03, a - .004), (a + .004, a + e - .03)): folha(p, *q, l * .3, h - l - bd - (.05 if bd else 0), .012, .055, .04)
            p.mat('zinco', 0xc4c6c8)
            for s in (-1, 1):
                if v.get('bola'): p.tubo([(a + s * .1, 1.02, .05), (a + s * .1, 1.02, .11)], .045, 14, 0, 1)
                else: p.tubo([(a + s * .085, .75, .12), (a + s * .085, 1.45, .12)], .016, 8, 0, 1); [p.tubo([(a + s * .085, k, .045), (a + s * .085, k, .12)], .011, 6) for k in (.83, 1.37)]
    p.peca(('vit', round(w, 3), round(h, 3), n, cq, pf, bd, v.get('bola')), x, y, Z, f); s = v.get('sd') or int(p.R.integers(0, 200)); p.mat('vitrine', 0xffffff, s * 4 + v.get('ramo', s % 4), w, h); p.quad((x, y, Z + .012), (x + w, y, Z + .012), (x + w, y + h, Z + .012), (x, y + h, Z + .012), [(0, 0), (w, 0), (w, h), (0, h)])
# ---------- coberturas ----------
def platibanda(p, x0, x1, z0, z1, y, h, c, laje=0x9b9890, rufo=0xaeb2b3, e=.18, fora=1): # mureta nos quatro lados com rufo de chapa
    p.mat('concreto', laje); p.quad((x0, y, z1), (x1, y, z1), (x1, y, z0), (x0, y, z0), lm=1, tinta=[('chao', .8)]); p.mat('reboco', c)
    for a, b, k in (((x0 + e, z1 - e), (x1 - e, z1 - e), 'f'), ((x1 - e, z1 - e), (x1 - e, z0 + e), 'd'), ((x1 - e, z0 + e), (x0 + e, z0 + e), 't'), ((x0 + e, z0 + e), (x0 + e, z1 - e), 'e')): p.quad((b[0], y, b[1]), (a[0], y, a[1]), (a[0], y + h, a[1]), (b[0], y + h, b[1]), lm=1, tinta=[('topo', h, 1.3), ('base', 0, 1)])
    if fora: [p.quad((a[0], y, a[1]), (b[0], y, b[1]), (b[0], y + h, b[1]), (a[0], y + h, a[1]), lm=1, tinta=[('topo', h, 1)]) for a, b in (((x0, z1), (x1, z1)), ((x1, z1), (x1, z0)), ((x1, z0), (x0, z0)), ((x0, z0), (x0, z1)))]
    p.mat('zinco', rufo); p.corre([(-e - .02, y + h - .04), (-e - .035, y + h - .04), (-e - .035, y + h + .03), (.045, y + h + .045), (.045, y + h - .03), (.052, y + h - .045), (.035, y + h - .045), (.035, y + h)][::-1], [(x0, z1), (x1, z1), (x1, z0), (x0, z0)], 0, fecha=1)
def cimalha(p, cam, y, pf, c, fecha=0, mat='reboco', suj=1., liso=0): p.mat(mat, c); p.corre([(a, y + b) for a, b in pf], cam, 1, 0, 1, [('cima', suj)], liso, fecha)
ONDA = .2; AMP = .034
def telhado(p, a, b, c, d, cor=0xffffff, beiral=1, kn=5): # pano de telha capa e canal: a,b no beiral, c,d em cima (c sobre b, d sobre a; podem coincidir). A onda bate com a foto da telha.
    a, b, c, d = (np.array(v, float) for v in (a, b, c, d)); ux = nz(b - a); W = np.linalg.norm(b - a); up = nz((d - a) - ux * ((d - a) @ ux)) if np.linalg.norm((d - a) - ux * ((d - a) @ ux)) > .01 else nz((c - a) - ux * ((c - a) @ ux)); no = nz(np.cross(ux, up)); T = (d - a) @ up; uD, uC = (d - a) @ ux, (c - a) @ ux
    k = kn if p.q else 0; n = max(1, round(W / ONDA)); u = np.unique(np.concatenate([np.linspace(0, W, n * k + 1) if k else np.linspace(0, W, 9), [np.clip(uD, 0, W), np.clip(uC, 0, W)]])); f0 = .45 * ONDA
    topo = np.minimum(1, np.minimum(np.where(uD > 1e-6, u / max(uD, 1e-6), 1), np.where(W - uC > 1e-6, (W - u) / max(W - uC, 1e-6), 1))) * T; on = (lambda u: AMP * (np.abs(np.cos(math.pi * (u - f0) / ONDA)) ** .8 * 2 - 1)) if k else (lambda u: 0 * u)
    S = [0, .34, .3401, .70, .7001] if k else [0]; A, V = [], []
    for i, s in enumerate(S): q = np.minimum(s, topo); A.append(a + ux * u[:, None] + up * q[:, None] + no * ((on(u) + (.020 if i in (0, 2, 4) and k else 0)))[:, None]); V.append(q)
    A.append(a + ux * u[:, None] + up * topo[:, None] + no * on(u)[:, None]); V.append(topo); A = np.stack(A).transpose(1, 0, 2); V = np.stack(V).T; p.mat('telha', cor); p.fita(A, u[:, None], V, lm=1, tinta=[('telha', 1)])
    if k and beiral: # boca das telhas: espessura da capa e canal escuro atrás
        q = on(u) + .020; A0 = a + ux * u[:, None] + no * q[:, None]; A1 = A0 - no * .016; A2 = A1 + up * .14; p.fita(np.stack([A1, A0]).transpose(1, 0, 2), u, [0, .016], lisoj=0); p.mat('borracha', 0x2a1710); p.fita(np.stack([A2, A1]).transpose(1, 0, 2), u, [0, .14])
def cumeeira(p, a, b, cor=0xffffff): # telhas de cumeeira emendadas
    a, b = np.array(a, float), np.array(b, float); L = np.linalg.norm(b - a); n = max(1, round(L / .36)) if p.q else 1; d = nz(b - a); s = nz(np.cross(d, [0, 1, 0])); u = np.cross(s, d); t = np.linspace(-.15, math.pi + .15, 7 if p.q else 5); p.mat('telha', cor)
    if p.q:
        e = L / n; R = np.eye(4); R[:3, 0], R[:3, 1], R[:3, 2] = d, u, s
        def f(): A = np.array([[(x, r * math.sin(i) - .02, r * math.cos(i)) for i in t] for x, r in ((0, .125), (e * 1.12, .105))]); p.fita(A, [0, e], t * .12); A = np.array([[(0, r * math.sin(i) - .02, r * math.cos(i)) for i in t] for r in (.105, .125)]); p.fita(A, [0, .02], t * .12, lisoi=0)
        for i in range(n): p.peca(('cum', round(e, 3)), *(a + d * e * i), f, R)
        p.mat('concreto', 0xb9ab98); [p.tubo([a + s * k * .1 - u * .02, b + s * k * .1 - u * .02], .03, 5) for k in (-1, 1)]
    else: A = np.array([[q + u * (.115 * math.sin(i) - .02) + s * .115 * math.cos(i) for i in t] for q in (a, b)]); p.fita(A, [0, L], t * .12)
def calha(p, x0, x1, y, z, c=0x8f9496, r=.065): # meia-cana com lábio e suportes
    p.mat('zinco', c); t = np.linspace(0, math.pi, 9 if p.q else 5); A = np.array([[(x, y - r * math.sin(i), z + r - r * math.cos(i)) for i in t] for x in (x0, x1)]); p.fita(A, [0, x1 - x0], t * r, inv=0); p.fita(A * [1, 1, 1] + [0, .003, 0], [0, x1 - x0], t * r, inv=1)
    if p.q:
        p.tubo([(x0, y + .002, z + 2 * r), (x1, y + .002, z + 2 * r)], .007, 6)
        def f(): p.cx(-.012, .012, -r - .006, .01, -.004, 2 * r + .006, .002, 'cb'); 
        for x in np.arange(x0 + .4, x1, .95): p.peca(('sup', r), x, y, z, lambda: (p.mat('zinco', c), p.tubo([(0, .012, -.02), (0, -r - .004, .02), (0, -r - .004, 2 * r - .02), (0, .012, 2 * r + .004)], .006, 3)))
        for x, s in ((x0, -1), (x1, 1)): p._p([(x, y, z + r)] + [(x, y - r * math.sin(i), z + r - r * math.cos(i)) for i in t], [(s, 0, 0)] * (len(t) + 1), [(0, 0)] * (len(t) + 1), [(0, i, i + 1) if s > 0 else (0, i + 1, i) for i in range(1, len(t))])
def descida(p, x, y0, y1, zt, z=.055, c=0xe4e2dc, r=.042): # tubo que sai da calha, volta para a parede e desce até o cotovelo do pé
    p.mat('liso', c); pts = [(x, y1, zt), (x, y1 - .12, zt), (x, y1 - .12 - (zt - z) * .55, z), (x, y0 + .16, z), (x, y0 + .05, z + .14)] if zt > .15 else [(x, y1, z), (x, y0 + .16, z), (x, y0 + .05, z + .14)]; p.tubo(pts, r, 10, .09)
    def f(): p.mat('alu', 0xa3a7a8); p.tubo([(0, -.018, 0), (0, .018, 0)], r + .006, 10); p.cx(-.012, .012, -.018, .018, -z, 0)
    def g(): p.mat('liso', c); p.tubo([(0, -.045, 0), (0, .045, 0)], r + .007, 10, 0, 1)
    if p.q:
        for y in np.arange(y0 + .7, y1 - .9, 1.5): p.peca(('abr', r), x, y, z, f)
        for y in np.arange(y0 + 1.4, y1 - 1, 3.): p.peca(('luv', r, c), x, y, z, g)
# ---------- aparelhos ----------
def split(p, x, y, z, sup=1, longe=0): # condensadora com grade, pés de mão-francesa e linha isolada
    def f():
        p.mat('liso', 0xdfe0dc); p.cx(-.4, .4, 0, .55, .12, .42, .025, ''); p.mat('borracha', 0x1a1c1d); p.disco(-.1, .28, .422, .225, 18)
        if p.q and not longe:
            p.mat('alu', 0xc6c8c6); [p.tubo([(-.1 + r * math.cos(a), .28 + r * math.sin(a), .432) for a in np.linspace(0, 2 * math.pi, 15)], .004, 4) for r in (.08, .16, .235)]
            for a in np.arange(5) * math.pi / 5: c, s = math.cos(a) * .235, math.sin(a) * .235; p.tubo([(-.1 - c, .28 - s, .43), (-.1 + c, .28 + s, .43)], .004, 4)
            p.mat('liso', 0x3c4144); p.disco(-.1, .28, .425, .05, 12); p.mat('borracha', 0x55585a); [p.cx(.19, .36, k, k + .008, .419, .424, 0, 't') for k in np.arange(.1, .46, .03)]
            p.mat('liso', 0xe7e6e0); p.tubo([(.39, .14, .25), (.46, .14, .24), (.46, .14, .05), (.46, .5, .03), (.46, .62, -.02)], .022, 7, .05)
        if sup:
            p.mat('alu', 0xe2e2de)
            for s in (-.28, .28): p.cx(s - .018, s + .018, -.035, 0, 0, .44, .003); p.cx(s - .018, s + .018, -.33, -.035, 0, .02, 0, 't'); p.tubo([(s, -.31, .015), (s, -.03, .40)], .012, 5)
    p.peca(('split', sup, longe), x, y, z, f)
def medidor(p, x, y, z=0, n=1): # caixa de medição com visor e eletroduto
    def f():
        w = .4 * n; p.mat('alu', 0xb3b7b6); p.cx(0, w, 0, .55, -.02, .11, .012, 't')
        for i in range(n):
            a = .4 * i + .03; p.mat('alu', 0x9fa4a3); p.cx(a, a + .34, .03, .52, .11, .118, .004, 't'); p.mat('tijovidro', 0x2b3436); p.cx(a + .07, a + .27, .25, .45, .118, .121, 0, 't'); p.mat('liso', 0xd8d9d4); p.cx(a + .11, a + .23, .34, .41, .121, .124, 0, 't'); p.mat('borracha', 0x202224); p.cx(a + .15, a + .19, .12, .16, .118, .128, 0, 't')
    p.peca(('med', n), x, y, z, f)
def eletroduto(p, x, y0, y1, z=.03, c=0xb9bcbb): p.mat('zinco', c); p.tubo([(x, y0, z), (x, y1, z)], .02, 7)
def suporte(p, x, y, z=0): # armação com roldana onde chega o ramal da rua
    def f():
        p.mat('zinco', 0x8e9395); p.cx(-.02, .02, -.16, .16, 0, .012, .002, 't'); p.tubo([(0, .12, .01), (0, .12, .1), (0, -.12, .1), (0, -.12, .01)], .009, 6, .02); p.mat('liso', 0x7c4a2e); p.tubo([(0, -.05, .1), (0, -.02, .1), (0, .02, .1), (0, .05, .1)], [.036, .024, .024, .036], 10, 0, 1)
    p.peca(('rol',), x, y, z, f); q = p.M @ np.array([x, y, z + .1, 1]); p.vidros.append(('fio', np.array([q[:3]]), [0, 0, 0, 0], 0, 0, 0))
def arandela(p, x, y, z=0): 
    def f(): p.mat('alu', 0x2a2c2e); p.cx(-.055, .055, -.12, .12, 0, .1, .01, 't'); p.mat('luz', 0xffd9a0); p.quad((-.04, .121, .02), (-.04, .121, .085), (.04, .121, .085), (.04, .121, .02)); p.quad((-.04, -.121, .085), (-.04, -.121, .02), (.04, -.121, .02), (.04, -.121, .085))
    p.peca(('aran',), x, y, z, f)
def refletor(p, x, y, z, a=.95, h=.5): # braço curvo com refletor, por cima da placa
    def f(): p.mat('liso', 0x1f2123); p.tubo([(0, 0, 0), (0, h * .8, a * .25), (0, h, a * .75), (0, h * .8, a)], .013, 6, .25); p.cx(-.09, .09, h * .8 - .11, h * .8 - .0, a - .07, a + .08, .012); p.mat('luz', 0xfff0d0); p.quad((-.075, h * .8 - .112, a + .065), (-.075, h * .8 - .112, a - .055), (.075, h * .8 - .112, a - .055), (.075, h * .8 - .112, a + .065))
    p.peca(('refl', a, h), x, y, z, f)
def placa(p, x0, x1, y0, y1, z, c, borda=0xe8e8e6, e=.12): # caixa do letreiro; as letras em relevo ficam no jogo
    p.mat('alu', c); p.cx(x0, x1, y0, y1, z - e, z, .006, '', 1, [('topo', y1 - y0, .5)]); p.mat('zinco', borda)
    for q in ((x0 - .03, x0, y0 - .03, y1 + .03), (x1, x1 + .03, y0 - .03, y1 + .03), (x0, x1, y1, y1 + .03), (x0, x1, y0 - .03, y0)): p.cx(*q, z - e, z + .014, .005)
def caixadagua(p, x, y, z, r=.7, h=1.1):
    p.mat('liso', 0x2f6fb0); n = 20 if p.q else 10; a = np.linspace(0, 2 * math.pi, n + 1); pf = [(r * .86, 0), (r * .92, h * .4), (r * .94, h * .42), (r, h * .86), (r * 1.06, h * .86), (r * 1.06, h * .92), (r * .9, h * 1.0), (r * .3, h * 1.1), (0.01, h * 1.1)]; A = np.array([[(x + q * math.cos(t), y + k, z - q * math.sin(t)) for q, k in pf] for t in a]); p.fita(A, a * r, np.cumsum([0] + [math.dist(s, t) for s, t in zip(pf, pf[1:])]), lisoj=0)
# ---------- faixas curvas e sacadas ----------
def faixa(p, a, q, b, pf, mn=0, k=.75, n=22, lm=1, tinta=None, forro=1, z=0): # perfil [(fora,y)] corrido pela curva, com as pontas voltando à parede, tampo e forro
    n = n if p.q else 8; C = arco(a, q, b, k, n, mn, z)
    if not p.q: o = max(v[0] for v in pf); ys = [v[1] for v in pf if v[0] > o - .03]; pf = [(o, min(pf[0][1], min(ys))), (o, max(ys)), pf[-1]]
    p.corre(pf, C, 0, 0, lm, tinta, 1)
    if mn: p.corre(pf, [(a, z), (a, z + mn)], 0); p.corre(pf, [(q, z + mn), (q, z)], 0)
    for (o, y), s in ((pf[-1], 1), (pf[0], -1)):
        if s < 0 and not forro: continue
        A = np.array([[(x, y, z), (x, y, w + max(o, -mn))] for x, w in C]); p.fita(A if s > 0 else A, [x - a for x, _ in C], [0, 1], inv=s > 0, lisoi=1)
def sacada(p, a, q, y, b, mn, fume=.62, np_=8, dep=0x2a2d30, laje=0xcfcac0): # laje de borda grossa, chumbadores, vidro fumê em folhas com montantes e corrimão
    p.mat('reboco', laje); faixa(p, a, q, b, [(-.05, y - .17), (0, y - .15), (0, y + .02), (.02, y + .03), (.02, y + .075), (0, y + .085), (-.12, y + .085)], mn, tinta=[('topo', .3, 1)])
    C = arco(a + .02, q - .02, b, .75, np_ if p.q else np_, mn - .05); C = [(a + .02, .04)] + C + [(q - .02, .04)]; r = .021
    for (x0, z0), (x1, z1) in zip(C, C[1:]):
        w = math.dist((x0, z0), (x1, z1)); ux, uz = (x1 - x0) / w, (z1 - z0) / w; e = .035; A, B = (x0 + ux * e, z0 + uz * e), (x1 - ux * e, z1 - uz * e)
        p.vidros.append(('v', (p.M @ np.array([[A[0], y + .17, A[1], 1], [B[0], y + .17, B[1], 1], [B[0], y + 1.0, B[1], 1], [A[0], y + 1.0, A[1], 1]]).T).T[:, :3], [0, 0, w - 2 * e, .83], 9, fume, 0))
    p.mat('alu', dep)
    def f():
        if not p.q: return p.quad((-r, .085, r), (r, .085, r), (r, 1.05, r), (-r, 1.05, r))
        p.tubo([(0, .085, 0), (0, 1.05, 0)], r, 6); p.cx(-.05, .05, .085, .1, -.05, .05, .003); p.cx(-.03, .03, .3, .33, -.012, .012); p.cx(-.03, .03, .85, .88, -.012, .012)
    for x, z in C[1:-1]: p.peca(('mont', dep), x, y, z, lambda: (p.mat('alu', dep), f()))
    p.mat('alu', dep); p.tubo([(x, y + 1.06, z) for x, z in C], .03, 8, .05); p.q and p.tubo([(x, y + .15, z) for x, z in C], .012, 5)
def acm(p, x0, x1, y0, y1, z, c, nx, ny=1, e=.05, junta=.012): # chapas de ACM com junta aberta
    p.mat('borracha', 0x1a0c0a); p.quad((x0, y0, z - e), (x1, y0, z - e), (x1, y1, z - e), (x0, y1, z - e)); p.mat('alu', c); w, h = (x1 - x0) / nx, (y1 - y0) / ny
    for i in range(nx):
        for j in range(ny): p.cx(x0 + i * w + junta / 2, x0 + (i + 1) * w - junta / 2, y0 + j * h + junta / 2, y0 + (j + 1) * h - junta / 2, z - e, z, .005, 't', 1, [('topo', h, .45), ('base', 0, .8)] if j == 0 and y0 < .5 else [('topo', h, .45)])
def coluna(p, x, z, y0, y1, r, c, mt='liso'):
    p.mat(mt, c); p.tubo([(x, y0, z), (x, y1, z)], r, 20); p.mat('zinco', 0x9a9da0); p.tubo([(x, max(y0, 0), z), (x, .12, z)], r + .018, 20, 0, 1); p.mat('liso', c); p.tubo([(x, y1 - .1, z), (x, y1 - .06, z), (x, y1, z)], [r, r + .05, r + .06], 20)
def embutida(p, x, y, z, s=.09): p.mat('alu', 0xe9e9e6); p.cx(x - s - .02, x + s + .02, y - .012, y, z - s - .02, z + s + .02, .003, 'c'); p.mat('luz', 0xfff0d0); p.quad((x - s, y - .014, z - s), (x + s, y - .014, z - s), (x + s, y - .014, z + s), (x - s, y - .014, z + s))
def quatro(p, x0, x1, z0, z1, y, h, b, m, cor, calhas='fd', kf=4): # telhado de quatro águas com forro de tábuas, testeira, cumeeiras e calha (as mesmas medidas do antigo)
    X0, X1, Z0, Z1, zm = x0 - b, x1 + b, z0 - b, z1 + b, (z0 + z1) / 2; A, B = (X0 + m, y + h, zm), (X1 - m, y + h, zm); q = [(X0, y, Z1), (X1, y, Z1), (X1, y, Z0), (X0, y, Z0)]
    telhado(p, q[0], q[1], B, A, cor, 1, kf); telhado(p, q[1], q[2], B, B, cor, 1, kf); telhado(p, q[2], q[3], A, B, cor, 0, 0); telhado(p, q[3], q[0], A, A, cor, 1, kf)
    for a, c in ((A, B), (q[0], A), (q[1], B), (q[2], B), (q[3], A)): cumeeira(p, a, c, cor)
    s = y - .14; e = .03; p.mat('madeira', 0xeceae3); f = [((X0, Z1), (X1, Z1), (x1, z1), (x0, z1)), ((X1, Z1), (X1, Z0), (x1, z0), (x1, z1)), ((X1, Z0), (X0, Z0), (x0, z0), (x1, z0)), ((X0, Z0), (X0, Z1), (x0, z1), (x0, z0))]
    for c in f:
        c = [np.array((u, s, w), float) for u, w in c]; p.quad(c[0], c[3], c[2], c[1])
        if p.q:
            p.mat('borracha', 0x4a453d); n = max(2, round(b / .11))
            for i in range(1, n): t = i / n; g = .004 / b; P = [c[0] + (c[3] - c[0]) * (t - g), c[0] + (c[3] - c[0]) * (t + g), c[1] + (c[2] - c[1]) * (t + g), c[1] + (c[2] - c[1]) * (t - g)]; p.quad(*(v - [0, .002, 0] for v in P))
            p.mat('madeira', 0xeceae3)
    p.corre([(-.03, s - .02), (0, s - .02), (0, y - .01), (-.03, y - .01)], [(X0, Z1), (X1, Z1), (X1, Z0), (X0, Z0)], 0, fecha=1)
    for k in calhas:
        o = dict(f=(X0, X1, Z1, 0), d=(-Z1, -Z0, X1, 1), e=(Z0, Z1, -X0, 2))[k]
        with p.em(mv(0, 0, 0, [0, math.pi / 2, -math.pi / 2][o[3]])): calha(p, o[0], o[1], y + .005, o[2] - .0, 0x6b7174)
