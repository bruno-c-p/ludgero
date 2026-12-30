from district import *
from highlight5_pieces import *
def becker(p):
    L, D = p.L, p.D; H = 7.; vm = 0xb52e2a; b = 0xe2e2dd; F = [dict(k='W', ramo=0, x=12.2, y=.02, w=6.4, h=3., c=0x55585a)]
    par(p, L, p.low, H, vm, F)
    for q in 'def':
        with p.lado(q): par(p, L if q == 'f' else D, p.low, H, b)
    platform(p, 0, L, -D, 0, H, 1., b, capa=0xb9bcbb, forro=0); p.mat('liso', vm); p.cx(-.04, L + .04, H - .3, H + 1.05, 0, .12, 0, 't'); solid(p, 0, L, -D, 0, -1, H + .5); p.cx(11, 19.8, 3.2, 3.5, 0, 1.8, 0, 't'); solid(p, 11, 19.8, 0, 1.8, 3.2, 3.5)
    nome(p, 'BECKER', L / 2, 5.1, 1.7, .13, 0xf0eee6, 9.5, .06)
    for x, c in ((1.6, (0x7fa05a, 0xd9b049, 0xb8573a)), (6.6, (0xd8c9a4, 0xa8683f, 0xe0d6bc)), (20.4, (0xc9583f, 0x86a85f, 0xe4c25a)), (25.4, (0x9fb7c4, 0xe4e2da, 0x5f86a0))):
        p.mat('liso', b); p.cx(x, x + 4., .9, 3.9, 0, .08, 0, 't')
        for i, k in enumerate(c): p.mat('liso', k); qd(p, x + .12 + i * 1.26, x + 1.36 + i * 1.26, 1.02, 3.78, .09)
def lawn_(p):
    L = p.L; n, w, k = fits(L, 2.6)
    def f(): p.mat('madeira', 0x7d6d5a); p.cx(-.055, .055, -.4, 1.25, -.055, .055, 0, 'b'); p.mat('zinco', 0x8b8e8c); two_(lambda: [ruler(p, .05, 2.6, y - .008, y + .008) for y in (.35, .7, 1.05)])
    [p.piece(('cmd5',), i * w, 0, -.1, f, thickness(k)) for i in range(n)]; solid(p, 0, L, -.16, -.04, -.6, 1.2)
    for x in (4., 70.):
        p.mat('madeira', 0x6e5a46); [p.cx(x + a - .09, x + a + .09, -.6, 4.9, -3.2, -3.02, 0, 'b') for a in (.5, 3.5, 6.5)]; p.mat('liso', 0x8d9296); p.cx(x - .08, x + 7.08, 1.9, 5., -3.02, -2.94); p.mat('liso', 0xd9d8d1); p.cx(x, x + 7, 2, 4.9, -2.94, -2.9, 0, 't'); p.mat('liso', 0x4b7f5a if x < 9 else 0x3f6ea8); qd(p, x, x + 7, 2, 2.8, -2.89); solid(p, x + .3, x + 6.7, -3.2, -2.9, -1, 4.9)
B = District(__name__, ficha='jaco_buss', limits=(140, 309), seed=894, skip_list=['casa e6', 'frente e6', 'frente e7', 'frente e276'])
REMOVED, WORKS = B.build()
REMOVED.append([round(v, 1) for v in world_().b[7609][3]])
WORKS += [on_map('mercado Becker', (575.5, -353.5), (606.4, -354.7), 21, becker), on_map('gramado à venda', (609, -326.9), (697, -333.1), 10, lawn_, 1)]
