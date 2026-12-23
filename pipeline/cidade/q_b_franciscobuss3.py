from bairro import *
from dest2_pecas import *
def terreno(p): # e18: grama na frente, pátio de terra atrás até o galpão, outdoor e banheiro químico; a borda da direita acompanha a Princesa Isabel. x = s - 387
    lim = lambda z: 50.8 - (-z + 5 - 6.2) * .652 if z < -1.2 else 50.8
    for i in range(9): z = -i * 4.; g = i < 3; tapete(p, .3 if i < 8 else 14, lim(z - 4), z - 4, z, 'grama' if g else 'concreto', 0x8b9a5e if g else 0xa8906c, .12 if g else .1, 5)
    r = np.random.default_rng(4); [capim(p, float(r.uniform(1, lim(z) - 2)), float(z), .9, i) for i, z in enumerate(r.uniform(-13.5, -.8, 14))]; [moita(p, x, z, .8, None, i) for i, (x, z) in enumerate(((1.4, -17), (2., -24), (36, -10.5), (29, -12.6)))]
    x0, y0 = 39.4, 1.9 # outdoor
    [tabua(p, x0 + k - .09, x0 + k + .09, -.6, 4.9, -2.3, -2.12, 0x6e5a46, 'b') for k in (.5, 3., 5.5)]; p.mat('liso', 0x8d9296); p.cx(x0 - .08, x0 + 6.08, y0 - .08, y0 + 3.08, -2.12, -2.04); p.mat('liso', 0x1f4f8f); p.cx(x0, x0 + 6, y0, y0 + 3, -2.04, -1.98, 0, 't'); p.mat('liso', 0x3b78bb); p.cx(x0, x0 + 6, y0, y0 + .5, -1.98, -1.97, 0, 't')
    nome(p, 'GRUPO', x0 + 3, y0 + 1.95, .5, -1.97, 0xf0eee6, 2.4); nome(p, 'SUSTENTARE', x0 + 3, y0 + 1.05, .62, -1.97, 0xf0eee6, 5.); solido(p, x0 + .3, x0 + 5.7, -2.3, -2., -1, 4.9)
    p.mat('liso', 0x2f6fae); p.cx(9., 10.1, .05, 2.2, -29.1, -28); p.mat('liso', 0xd9dbd8); p.cx(8.95, 10.15, 2.2, 2.4, -29.15, -27.95, 0, 'b'); p.mat('liso', 0x3f86c6); p.cx(9.15, 9.95, .15, 2.05, -28, -27.96, 0, 't'); solido(p, 9, 10.1, -29.1, -28, -1, 2.4)
    [carro(p, x, z, a, c) for x, z, a, c in ((15, -27, 1.5, 0xd5d6d4), (18.4, -26.6, 1.62, 0x43474c), (25, -28, 1.57, 0x8c2f2c))]
B = Bairro(__name__, ficha='francisco_buss', lim=(293, 452.5), semente=852, sem=['frente e18'])
TIRA, OBRAS = B.faz()
OBRAS.append(B.poe('terreno da esquina', 'e', 387, 438, 0, 2.4, terreno))
