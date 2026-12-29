import numpy as np
L = 4.; N = 32
def stones(seed=5):
    R = np.random.default_rng(seed); g = np.zeros((N, N), int) - 1; out = []
    for i in range(N * N):
        y, x = divmod(i, N)
        if g[y, x] >= 0: continue
        w = int(R.choice([2, 3, 4, 5], p=[.22, .36, .27, .15])); h = int(R.choice([1, 2, 3], p=[.10, .60, .30])); 
        while any(g[y, (x + k) % N] >= 0 for k in range(w)): w -= 1
        free = 0
        while free < 2 and g[y, (x + w + free) % N] < 0 and w + free < N: free += 1
        if free == 1 and w < 5: w += 1
        while any(g[(y + j) % N, (x + k) % N] >= 0 for j in range(h) for k in range(w)): h -= 1
        for j in range(h):
            for k in range(w): g[(y + j) % N, (x + k) % N] = len(out)
        out.append((x * L / N, y * L / N, w * L / N, h * L / N))
    return out
