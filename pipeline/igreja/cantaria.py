# Desenho da cantaria: pedras retangulares de vários tamanhos num ladrilho de 4 x 4 m que emenda nos quatro lados. A textura e a malha usam o mesmo desenho.
import numpy as np
L = 4.; N = 32
def pedras(sem=5):
    R = np.random.default_rng(sem); g = np.zeros((N, N), int) - 1; out = []
    for i in range(N * N):
        y, x = divmod(i, N)
        if g[y, x] >= 0: continue
        w = int(R.choice([2, 3, 4, 5], p=[.22, .36, .27, .15])); h = int(R.choice([1, 2, 3], p=[.10, .60, .30])); 
        while any(g[y, (x + k) % N] >= 0 for k in range(w)): w -= 1
        livre = 0
        while livre < 2 and g[y, (x + w + livre) % N] < 0 and w + livre < N: livre += 1
        if livre == 1 and w < 5: w += 1  # não deixa lasca de uma casa
        while any(g[(y + j) % N, (x + k) % N] >= 0 for j in range(h) for k in range(w)): h -= 1
        for j in range(h):
            for k in range(w): g[(y + j) % N, (x + k) % N] = len(out)
        out.append((x * L / N, y * L / N, w * L / N, h * L / N))
    return out  # x, y, largura, altura em metros (pode passar de 4: dá a volta)
