import numpy as np, math
I4 = np.eye(4)
MT = dict(reboco=4, concreto=12, telha=10, alu=27, granito=37, liso=24, madeira=13, pastilha=29, pedra=30, fibro=11, zinco=22, luz=23, tijovidro=24, borracha=24, ladrilho=29, caiado=4,
    tijolo=6, bloco=5, vidro=34, vitrine=2, enrolar=17, painel=31, letra=36, grama=32, casca=7)
SEM = dict(ladrilho=3.05)
def hx(c): c = np.array([(c >> 16) & 255, (c >> 8) & 255, c & 255]) / 255.; return np.sqrt(np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4))
def mv(x=0, y=0, z=0, ry=0):
    c, s = math.cos(ry), math.sin(ry); return np.array([[c, 0, s, x], [0, 1, 0, y], [-s, 0, c, z], [0, 0, 0, 1.]])
def nz(v): v = np.asarray(v, float); return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-9)
class Mesh:
    def __init__(s): s.P, s.N, s.U, s.L, s.C, s.T, s.F, s.k = [], [], [], [], [], [], [], 0
    def put(s, P, N, U, F, cor, tipo, lm=None):
        P = np.asarray(P, float).reshape(-1, 3); n = len(P); s.P.append(P); s.N.append(np.asarray(N, float).reshape(-1, 3)); s.U.append(np.asarray(U, float).reshape(-1, 2)); s.C.append(np.broadcast_to(cor, (n, 3))); s.T.append(np.broadcast_to(np.asarray(tipo, float), (n, 4))); s.L.append(np.full((n, 3), -1.) if lm is None else lm); s.F.append(np.asarray(F, int).reshape(-1, 3) + s.k); s.k += n
    def merge(s): return [np.concatenate(x) if x else np.zeros((0, d)) for x, d in ((s.P, 3), (s.N, 3), (s.U, 2), (s.L, 3), (s.C, 3), (s.T, 4), (s.F, 3))]
class Building:
    def __init__(p, nome, L, D, low, q, items_=None): p.nome, p.L, p.D, p.low, p.q = nome, L, D, low, q; p.m = p.casca = Mesh(); p.M = I4; p.cor, p.tp = hx(0xffffff), (4, 0, 9, 99); p.plantas = []; p.solidos = []; p.luzes = []; p.pieces = {}; p.uses = {}; p.panes = []; p.it = items_ if items_ is not None else []; p.is_new = items_ is None; p.ki = 0; p.inside = 0; p.dens = 1.; p.R = np.random.default_rng(5)
    def mat(p, t, c, sd=None, w=9, h=99): p.tp = (MT[t], SEM.get(t, 0) if sd is None else sd, w, h); p.cor = hx(c); return p
    def at(p, m):
        class E:
            def __enter__(s): s.v = p.M; p.M = p.M @ m
            def __exit__(s, *a): p.M = s.v
        return E()
    def lado(p, q, x0=0, x1=None, z0=None, z1=0):
        x1 = p.L if x1 is None else x1; z0 = -p.D if z0 is None else z0; o = dict(d=(x1, z1, math.pi / 2), f=(x1, z0, math.pi), e=(x0, z0, -math.pi / 2), a=(x0, z1, 0))[q]; return p.at(mv(o[0], 0, o[1], o[2]))
    def piece(p, part_key, x, y, z, fn, rot=None):
        m = p.M @ mv(x, y, z) if rot is None else p.M @ mv(x, y, z) @ rot; k = part_key
        if p.inside: 
            b = p.M; p.M = m; fn(); p.M = b; return
        if k not in p.pieces: a, b = p.m, p.M; p.m = p.pieces[k] = Mesh(); p.M = I4; p.inside = 1; fn(); p.inside = 0; p.m, p.M = a, b; p.uses[k] = []
        p.uses[k].append(m)
    def item(p, w, h, tinta=None, dens=None):
        if p.inside: return None
        i = p.ki; p.ki += 1
        if p.is_new: p.it.append(dict(w=w, h=h, tinta=list(tinta or []), dens=(p.dens if dens is None else dens)))
        return i
    def _p(p, P, N, U, F, lm=None):
        M = p.M; p.m.put(np.asarray(P, float) @ M[:3, :3].T + M[:3, 3], np.asarray(N, float) @ M[:3, :3].T, U, F, p.cor, p.tp, lm)
    def quad(p, a, b, c, d, uv=None, lm=0, tinta=None, du=0):
        a, b, c, d = (np.array(v, float) for v in (a, b, c, d)); n = nz(np.cross(b - a, d - a)); w, h = np.linalg.norm(b - a), np.linalg.norm(d - a); u = uv or [(0, 0), (w, 0), (w, h), (0, h)]; L = None
        if lm and w * h > .05 and not p.inside:
            i = p.item(w, h, tinta); wd = (c - a) @ nz(b - a), (d - a) @ nz(b - a); L = np.array([[i, 0, 0], [i, w, 0], [i, min(w, wd[0]), h], [i, max(0, wd[1]), h]], float)
        p._p([a, b, c, d], [n] * 4, np.array(u) + du, [(0, 1, 2), (0, 2, 3)], L)
    def cx(p, x0, x1, y0, y1, z0, z1, ch=0, tira='', lm=0, tinta=None):
        X, Y, Z = (x0, x1), (y0, y1), (z0, z1); ch = min(ch, (x1 - x0) * .45, (y1 - y0) * .45, (z1 - z0) * .45) if p.q else 0
        FA = dict(f=(2, 1), t=(2, 0), d=(0, 1), e=(0, 0), c=(1, 1), b=(1, 0)); limits = np.array([X, Y, Z], float); c0 = limits.mean(1); hf = (limits[:, 1] - limits[:, 0]) / 2
        if not ch:
            for k, (e, s) in FA.items():
                if k in tira: continue
                a = [i for i in range(3) if i != e]; sg = 1 if s else -1; n = np.zeros(3); n[e] = sg; T = np.array(dict(f=(1, 0, 0), t=(-1, 0, 0), d=(0, 0, -1), e=(0, 0, 1), c=(1, 0, 0), b=(1, 0, 0))[k], float); B = np.cross(n, T); q = c0 + n * hf[e]; ht, hb = abs(T) @ hf, abs(B) @ hf; p.quad(q - T * ht - B * hb, q + T * ht - B * hb, q + T * ht + B * hb, q - T * ht + B * hb, lm=lm, tinta=tinta if k in 'fed' else ([('chao', 1)] if tinta and k == 'c' else None))
            return
        V, N, U, id_, Lm = [], [], [], {}, []; with_ = lm and not p.inside
        for k, (e, s) in FA.items():
            if k in tira: continue
            a = [i for i in range(3) if i != e]; n = np.zeros(3); n[e] = 1 if s else -1
            if with_:
                T = np.array(dict(f=(1, 0, 0), t=(-1, 0, 0), d=(0, 0, -1), e=(0, 0, 1), c=(1, 0, 0), b=(1, 0, 0))[k], float); B = np.cross(n, T); q = c0 + n * hf[e]; ht, hb = abs(T) @ hf, abs(B) @ hf; tf = tinta if k in 'fed' else ([('chao', 1)] if tinta and k == 'c' else None); it = p.item(2 * ht, 2 * hb, tf) if 4 * ht * hb > .05 else None
                E_ = [q + T * (ht - ch) * i + B * (hb - ch) * j for i, j in ((-1, -1), (1, -1), (1, 1), (-1, 1))]; ll = None if it is None else np.array([[it, (v - q) @ T + ht, (v - q) @ B + hb] for v in E_]); p._p(E_, [n] * 4, [(v[a[0]], v[a[1]]) if e else (v[2], v[1]) for v in E_], [(0, 1, 2), (0, 2, 3)], ll)
            for i in (0, 1):
                for j in (0, 1): v = np.zeros(3); v[e] = limits[e, s]; v[a[0]] = limits[a[0], i] + (ch if i == 0 else -ch); v[a[1]] = limits[a[1], j] + (ch if j == 0 else -ch); id_[e, s, a[0], i, a[1], j] = id_[e, s, a[1], j, a[0], i] = len(V); V.append(v); N.append(n); U.append((v[a[0]], v[a[1]]) if e else (v[2], v[1]))
        F = []; V = np.array(V); N = np.array(N)
        def tri(i, j, k): n = np.cross(V[j] - V[i], V[k] - V[i]); F.append((i, j, k) if n @ (N[i] + N[j] + N[k]) > 0 else (i, k, j))
        def q4(a, b, c, d): tri(a, b, c); tri(a, c, d)
        for k, (e, s) in FA.items():
            if k in tira: continue
            if with_: continue
            a = [i for i in range(3) if i != e]; q4(*(id_[e, s, a[0], i, a[1], j] for i, j in ((0, 0), (1, 0), (1, 1), (0, 1))))
        for e, g in ((0, 1), (0, 2), (1, 2)):
            r = 3 - e - g
            for s in (0, 1):
                for t in (0, 1):
                    f = [id_.get(k) for k in ((e, s, g, t, r, 0), (e, s, g, t, r, 1), (g, t, e, s, r, 1), (g, t, e, s, r, 0))]
                    if None not in f: q4(*f)
        for i in (0, 1):
            for j in (0, 1):
                for k in (0, 1):
                    f = [id_.get(t) for t in ((0, i, 1, j, 2, k), (1, j, 0, i, 2, k), (2, k, 0, i, 1, j))]
                    if None not in f: tri(*f)
        p._p(V, N, U, F)
    def strip_of(p, A, U, V, smooth_i=1, smooth_j=1, lm=0, tinta=None, inverse=0, dens=None):
        A = np.asarray(A, float); n, m = A.shape[:2]; U = np.broadcast_to(np.asarray(U, float).reshape(n, -1), (n, m)); V = np.broadcast_to(np.asarray(V, float).reshape(-1, m), (n, m)); it = p.item(np.ptp(U), np.ptp(V), tinta, dens) if lm else None; sg = -1 if inverse else 1
        FN = nz(np.cross(A[1:, :-1] - A[:-1, :-1] + A[1:, 1:] - A[:-1, 1:], A[:-1, 1:] - A[:-1, :-1] + A[1:, 1:] - A[1:, :-1])) * sg
        def standard(i, j):
            return FN[i, j]
        P_, N_, U_, L_, F_ = [], [], [], [], []; k = 0
        IS = [(0, n - 1)] if smooth_i else [(i, i + 1) for i in range(n - 1)]; JS = [(0, m - 1)] if smooth_j else [(j, j + 1) for j in range(m - 1)]
        for i0, i1 in IS:
            for j0, j1 in JS:
                f = FN[i0:i1, j0:j1]; g = np.zeros((i1 - i0 + 1, j1 - j0 + 1, 3)); g[:-1, :-1] += f; g[1:, :-1] += f; g[:-1, 1:] += f; g[1:, 1:] += f; h = g.shape
                P_.append(A[i0:i1 + 1, j0:j1 + 1].reshape(-1, 3)); N_.append(nz(g).reshape(-1, 3)); u, v = U[i0:i1 + 1, j0:j1 + 1].ravel(), V[i0:i1 + 1, j0:j1 + 1].ravel(); U_.append(np.stack([u, v], 1)); L_.append(np.stack([np.full(len(u), it if it is not None else -1.), u - U.min(), v - V.min()], 1))
                q = (np.arange(h[0] - 1)[:, None] * h[1] + np.arange(h[1] - 1)).ravel() + k; a, b, c, d = q, q + h[1], q + h[1] + 1, q + 1; F_ += [np.stack([a, b, c], 1), np.stack([a, c, d], 1)] if not inverse else [np.stack([a, c, b], 1), np.stack([a, d, c], 1)]; k += h[0] * h[1]
        p._p(np.concatenate(P_), np.concatenate(N_), np.concatenate(U_), np.concatenate(F_), np.concatenate(L_) if it is not None else None)
    def tube(p, pts, r, n=8, liso=0, lid=0, half=0):
        n = n if p.q else max(4, n // 2); P = [np.array(v, float) for v in pts]
        if liso and len(P) > 2:
            Q = [P[0]]; k = 3 if p.q else 1
            for a, b, c in zip(P, P[1:], P[2:]):
                r1 = min(liso, np.linalg.norm(b - a) * .45, np.linalg.norm(c - b) * .45); s, e = b + nz(a - b) * r1, b + nz(c - b) * r1; Q += [(1 - t) ** 2 * s + 2 * t * (1 - t) * b + t * t * e for t in np.linspace(0, 1, k + 1)]
            P = Q + [P[-1]]
        P = np.array(P); R = np.broadcast_to(r, len(P)); t = nz(np.gradient(P, axis=0)); u = nz(np.cross(t[0], [.13, .31, .94] if abs(t[0][2]) < .9 else [1, .1, 0])); a = np.linspace(0, 2 * math.pi, n + 1); A = []
        for i in range(len(P)): u = nz(u - t[i] * (u @ t[i])); w = np.cross(t[i], u); A.append(P[i] + R[i] * (np.outer(np.cos(a), u) + np.outer(np.sin(a), w)))
        l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(P, axis=0), axis=1))]); V, N, F = np.concatenate(A), [], []
        for i in range(len(P)): N.append(nz(A[i] - P[i]))
        q = (np.arange(len(P) - 1)[:, None] * (n + 1) + np.arange(n)).ravel(); F = np.concatenate([np.stack([q, q + 1, q + n + 2], 1), np.stack([q, q + n + 2, q + n + 1], 1)]); p._p(V, np.concatenate(N), np.stack([np.tile(a * float(np.max(R)), len(P)), np.repeat(l, n + 1)], 1), F)
        if lid:
            for i, s in ((0, -1), (-1, 1)): c = P[i]; p._p(np.concatenate([[c], A[i]]), [t[i] * s] * (n + 2), [(0, 0)] * (n + 2), [(0, j + 1, j + 2) if s > 0 else (0, j + 2, j + 1) for j in range(n)])
    def disc(p, x, y, z, r, n=20, r0=0):
        n = n if p.q else 10; a = np.linspace(0, 2 * math.pi, n + 1); c, s = np.cos(a), np.sin(a); A = np.stack([np.stack([x + r * c, y + r * s, 0 * c + z], 1), np.stack([x + r0 * c, y + r0 * s, 0 * c + z], 1)]); p.strip_of(A.transpose(1, 0, 2), a * r, [0, r - r0])
    def profile(p, pf, x0, x1, lids=1, liso=0, lm=0, tinta=None):
        p.handrail_run(pf, [(x0, 0), (x1, 0)], lids, liso, lm, tinta)
    def handrail_run(p, pf, truck_, lids=1, liso=0, lm=0, tinta=None, lisocam=0, fecha=0, dens=None):
        C = np.array(truck_, float); n = len(C); d = nz(np.diff(C, axis=0)); 
        if fecha: C = np.concatenate([C, C[:1]]); n += 1; d = nz(np.diff(C, axis=0))
        no = np.stack([-d[:, 1], d[:, 0]], 1); no = np.where(True, no, no); O = np.zeros((n, 2))
        for i in range(n):
            a, b = no[(i - 1) % (n - 1)] if (i or fecha) else no[0], no[i % (n - 1)] if (i < n - 1 or fecha) else no[-1]; m = a + b; O[i] = m / max(.3, (m @ a))
        pf = np.array(pf, float); A = np.zeros((n, len(pf), 3)); A[:, :, 0] = C[:, None, 0] + O[:, None, 0] * pf[None, :, 0]; A[:, :, 2] = C[:, None, 1] + O[:, None, 1] * pf[None, :, 0]; A[:, :, 1] = pf[None, :, 1]
        l = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(C, axis=0), axis=1))]); v = np.concatenate([[0], np.cumsum(np.linalg.norm(np.diff(pf, axis=0), axis=1))]); p.strip_of(A, l, v, smooth_i=lisocam, smooth_j=liso, lm=lm, tinta=tinta, dens=dens)
        if lids and not fecha:
            for i, s in ((0, -1), (n - 1, 1)): Q = A[i]; t = np.array([d[0 if i == 0 else -1][0], 0, d[0 if i == 0 else -1][1]]) * s; F = ears(pf); F = [(a, c, b) if s < 0 else (a, b, c) for a, b, c in F]; nn = np.cross(Q[F[0][1]] - Q[F[0][0]], Q[F[0][2]] - Q[F[0][0]]) if F else t; F = [(a, c, b) for a, b, c in F] if nn @ t < 0 else F; p._p(Q, [t] * len(Q), pf, F)
def ears(P):
    P = np.asarray(P, float); n = len(P); S = sum(P[i][0] * P[(i + 1) % n][1] - P[(i + 1) % n][0] * P[i][1] for i in range(n)); ix = list(range(n)) if S > 0 else list(range(n))[::-1]; F = []; cr = lambda a, b, c: (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); g = 0
    while len(ix) > 3 and g < 999:
        g += 1
        for k in range(len(ix)):
            i, j, l = ix[k - 1], ix[k], ix[(k + 1) % len(ix)]
            if cr(P[i], P[j], P[l]) <= 1e-12: 
                if abs(cr(P[i], P[j], P[l])) < 1e-12: ix.pop(k); break
                continue
            if any(cr(P[i], P[j], P[m]) > 1e-12 and cr(P[j], P[l], P[m]) > 1e-12 and cr(P[l], P[i], P[m]) > 1e-12 for m in ix if m not in (i, j, l)): continue
            F.append((i, j, l)); ix.pop(k); break
        else: break
    return F + ([tuple(ix)] if len(ix) == 3 else [])
