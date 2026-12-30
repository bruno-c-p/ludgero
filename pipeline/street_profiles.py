import gzip, json, os, numpy as np
from scipy.sparse import coo_matrix, diags
from scipy.sparse.linalg import spsolve
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../game/data/')
CURVE = {'primary': 60., 'secondary': 54., 'tertiary': 50., 'residential': 38., 'unclassified': 46., 'service': 26.}; DEFAULT_CURVE = 38.
STEP, APPROACH, EMBANKMENT = 2., 36., 8.
EXCLUDED = ('footway', 'path', 'steps', 'pedestrian', 'track')

def read_world():
    w = json.load(open(D + 'world.json')); N = w['N']; h = np.frombuffer(gzip.open(D + 'height.bin').read(), np.uint8).astype(np.int64)
    e = h[:N * N] | h[N * N:] << 8; d = (e >> 1) ^ -(e & 1); return w, (np.cumsum(np.cumsum(d.reshape(N, N), 1), 0) & 0xffff) / 50.
def save_heights(A):
    q = np.clip(np.round(A * 50), 0, 65535).astype(np.int32); e = np.diff(np.diff(q, axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32)
    b = np.where(e < 0, -2 * e - 1, 2 * e).astype('<u2').reshape(-1).view(np.uint8).reshape(-1, 2); open(D + 'height.bin', 'wb').write(gzip.compress(b[:, 0].tobytes() + b[:, 1].tobytes(), 9, mtime=0))

def river_mask(w):
    a = np.frombuffer(gzip.open(D + 'surf.bin').read(), np.uint8).reshape(8192, 8192) == 6; N = w['N']; o = np.zeros((N, N), bool); o[:-1, :-1] = a[::4, ::4]; return o
def relax_roads(w, A, water):
    X0, Z0, N = w['X0'], w['Z0'], w['N']
    def H(x, z):
        u = (x - X0) / 4; v = (z - Z0) / 4; i = np.clip(u.astype(int), 0, N - 2); j = np.clip(v.astype(int), 0, N - 2); a = u - i; c = v - j
        h00, h10, h01, h11 = A[j, i], A[j, i + 1], A[j + 1, i], A[j + 1, i + 1]; return np.where(a + c < 1, h00 + (h10 - h00) * a + (h01 - h00) * c, h11 + (h01 - h11) * (1 - a) + (h10 - h11) * (1 - c))
    nodes, xs, zs, R = {}, [], [], []
    def node(x, z, k=None):
        if k in nodes: return nodes[k]
        xs.append(x); zs.append(z)
        if k: nodes[k] = len(xs) - 1
        return len(xs) - 1
    for r in w['roads']:
        if r[0] in EXCLUDED: continue
        p = np.array(r[6], float).reshape(-1, 2); s = np.r_[0, np.cumsum(np.hypot(*np.diff(p, axis=0).T))]; L = s[-1]
        if L < 1: continue
        t = np.linspace(0, L, max(2, int(round(L / STEP)) + 1)); x, z = np.interp(t, s, p[:, 0]), np.interp(t, s, p[:, 1]); ch = lambda q: (int(np.floor(q[0] + .5)), int(np.floor(q[1] + .5)))
        R.append(dict(r=r, t=t, x=x, z=z, L=L, i=[node(a, b, ch(p[0]) if k == 0 else ch(p[-1]) if k == len(t) - 1 else None) for k, (a, b) in enumerate(zip(x, z))]))
    xs, zs = np.array(xs), np.array(zs); n = len(xs); y0 = H(xs, zs); weight = np.ones(n); I, J, V = [], [], []; q = 0
    def second_difference(a, b, c, l, m, f=1.):
        nonlocal q; k = f * f * 2 / (l + m); I.extend((q, q, q)); J.extend((a, b, c)); V.extend((k / l, -k / l - k / m, k / m)); q += 1
    links = {}
    for o in R:
        i, h = o['i'], o['L'] / (len(o['i']) - 1); o['h'] = h; f = o['f'] = CURVE.get(o['r'][0], DEFAULT_CURVE) / DEFAULT_CURVE
        for k in range(1, len(i) - 1): second_difference(i[k - 1], i[k], i[k + 1], h, h, f)
        for a, b, s in ((i[0], i[1], 1), (i[-1], i[-2], -1)): d = np.array([xs[b] - xs[a], zs[b] - zs[a]]); links.setdefault(a, []).append((b, d / (np.hypot(*d) or 1), h, o))
    for a, l in links.items():
        for u in range(len(l)):
            for v in range(u):
                if l[u][1] @ l[v][1] < -.8: second_difference(l[u][0], a, l[v][0], l[u][2], l[v][2], (l[u][3]['f'] + l[v][3]['f']) / 2)
        for u in range(len(l)):
            for v in range(len(l)):
                c = l[u][1] @ l[v][1]
                if u == v or c < -.8 or abs(c) > .8 or l[v][3]['r'][1] < l[u][3]['r'][1]: continue
                I.extend((q, q, q)); J.extend((l[u][0], a, l[v][0])); k = .22; V.extend((k / l[u][2], -k / l[u][2] + k * c / l[v][2], -k * c / l[v][2])); q += 1
    for o in R:
        if not o['r'][4]: continue
        weight[o['i']] = 0
        for e in (0, -1):
            queue = [(o['i'][e], 0.)]; seen = {}
            while queue:
                a, d = queue.pop()
                if d > APPROACH or seen.get(a, 1e9) <= d: continue
                seen[a] = d; weight[a] = min(weight[a], max(0, d / APPROACH - .4) ** 2)
                for b, _, _, p in links.get(a, []):
                    if p['r'][4] or o['r'][1] > p['r'][1] + 2.5: continue
                    k = p['i'] if p['i'][0] == a else p['i'][::-1]
                    for m, c in enumerate(k): 
                        if m * p['h'] + d < APPROACH: seen[c] = min(seen.get(c, 1e9), d + m * p['h']); weight[c] = min(weight[c], max(0, seen[c] / APPROACH - .4) ** 2)
                    if p['L'] + d < APPROACH: seen.pop(k[-1], None); queue.append((k[-1], d + p['L']))
    lam = (DEFAULT_CURVE / 2 / np.pi) ** 4; B = coo_matrix((V, (I, J)), shape=(q, n)).tocsr(); y = spsolve((diags(weight + 1e-7) + lam * B.T @ B).tocsc(), weight * y0 + 1e-7 * y0)
    total = np.zeros((N, N)); weights = np.zeros((N, N)); maxw = np.zeros((N, N)); near = np.full((N, N), 99.); bridges = [o for o in R if o['r'][4]]
    bridge_ends = [(xs[o['i'][e]], zs[o['i'][e]], xs[o['i'][f]] - xs[o['i'][e]], zs[o['i'][f]] - zs[o['i'][e]], y[o['i'][e]], y[o['i'][f]], o['L'], o['r'][1] / 2) for o in bridges for e, f in ((0, -1), (-1, 0))]
    for o in R:
        if o['r'][4]: continue
        hw = o['r'][1] / 2; full_width = hw + 3.4; R_ = full_width + EMBANKMENT; Y = y[o['i']]; Y0 = H(o['x'], o['z'])
        a0, a1 = int((o['x'].min() - R_ - X0) // 4), int((o['x'].max() + R_ - X0) // 4 + 2); b0, b1 = int((o['z'].min() - R_ - Z0) // 4), int((o['z'].max() + R_ - Z0) // 4 + 2); a0, b0 = max(a0, 0), max(b0, 0); a1, b1 = min(a1, N), min(b1, N)
        gx, gz = np.meshgrid(X0 + np.arange(a0, a1) * 4., Z0 + np.arange(b0, b1) * 4.); D2 = np.full(gx.shape, 1e9); T = np.zeros(gx.shape); T0 = np.zeros(gx.shape)
        for k in range(len(Y) - 1):
            dx, dz = o['x'][k + 1] - o['x'][k], o['z'][k + 1] - o['z'][k]; l2 = dx * dx + dz * dz or 1; t = np.clip(((gx - o['x'][k]) * dx + (gz - o['z'][k]) * dz) / l2, 0, 1); d2 = (gx - o['x'][k] - dx * t) ** 2 + (gz - o['z'][k] - dz * t) ** 2; m = d2 < D2
            D2[m] = d2[m]; T[m] = (Y[k] + (Y[k + 1] - Y[k]) * t)[m]; T0[m] = (Y0[k] + (Y0[k + 1] - Y0[k]) * t)[m]
        d = np.sqrt(D2); at = A[b0:b1, a0:a1]; limit = .035 * np.maximum(d, 1) + .02; g = np.clip((d - hw - 2.6) / 3.4, 0, 1); target = T + np.clip(at - T0, -limit, limit) * (1 - g) + (at - T0) * g;
        f = np.clip((R_ - d) / EMBANKMENT, 0, 1); f = f * f * (3 - 2 * f); k = f / (1 + d) ** 3; near[b0:b1, a0:a1] = np.minimum(near[b0:b1, a0:a1], d - hw)
        total[b0:b1, a0:a1] += k * target; weights[b0:b1, a0:a1] += k; maxw[b0:b1, a0:a1] = np.maximum(maxw[b0:b1, a0:a1], f)
    N_ = A.copy(); m = weights > 0; blended = total[m] / weights[m]; maxw[water & (near > 4.4)] = 0; N_[m] = A[m] + (blended - A[m]) * maxw[m]
    for x, z, dx, dz, ya, yb, L, hw in bridge_ends:
        dx, dz = dx / L, dz / L; i0, j0 = int((x - X0) // 4), int((z - Z0) // 4)
        for j in range(j0 - 8, j0 + 10):
            for i in range(i0 - 8, i0 + 10):
                X, Z = X0 + i * 4 - x, Z0 + j * 4 - z; u, v = X * dx + Z * dz, abs(X * dz - Z * dx)
                if u <= 0 or u > L / 2 or v > hw + 14: continue
                N_[j, i] = min(max(A[j, i], ya + (yb - ya) * u / L - .02 * u - max(0, u - 5.7) * .8 - max(0, v - hw - 4.5) * .7), max(A[j, i], ya + (yb - ya) * u / L - .02 * u - .02 if u < 5.7 else A[j, i], ya + (yb - ya) * u / L - 1.6 - max(0, u - 5.7) * .8 if u >= 5.7 else -99))
    return N_

if __name__ == '__main__':
    w, A = read_world(); a = river_mask(w); B = A
    for _ in range(3): B = relax_roads(w, B, a)
    d = B - A; print('points changed by more than 2 cm:', int((abs(d) > .02).sum()), ' more than 30 cm:', int((abs(d) > .3).sum()), ' max rise/drop:', round(d.max(), 2), round(d.min(), 2)); save_heights(B)
