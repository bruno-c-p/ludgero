import gzip, json, struct
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree

PEOPLE = Path(__file__).resolve().parent.parent / 'game/gente'
REACH = .1
STRENGTH = 2.6
raw = gzip.decompress((PEOPLE / 'gente.bin').read_bytes())
nj = struct.unpack('<I', raw[:4])[0]
J, B = json.loads(raw[4:4 + nj]), raw[4 + nj:]


def unpack_curve(o, n, c):
    k = n * c
    z = np.frombuffer(B, 'u1', k, o).astype(int) | np.frombuffer(B, 'u1', k, o + k).astype(int) << 8
    return np.cumsum(((z >> 1) ^ -(z & 1)).reshape(c, n), 1).T


def rotate(q, v):
    u = q[:3]
    return v + 2 * np.cross(u, np.cross(u, v) + q[3] * v)


def compose(a, b):
    return np.append(a[3] * b[:3] + b[3] * a[:3] + np.cross(a[:3], b[:3]), a[3] * b[3] - a[:3] @ b[:3])


def rest_pose(a):
    Q, T, q, p = np.frombuffer(B, '<f4', 4 * len(J['pai']), a['Q']).reshape(-1, 4), np.array(a['T'], float), [], []
    for i, m in enumerate(J['pai']):
        q.append(Q[i] if m < 0 else compose(q[m], Q[i]))
        p.append(T[i] if m < 0 else p[m] + rotate(q[m], T[i]))
    return np.array(p)


bell = lambda x, c, s: np.exp(-((x - c) / s) ** 2)
def smoothstep(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def muscles(p, nr, weight, O, male):
    d = np.zeros_like(p)
    torso = weight[:, [0, 1, 2, 3, 4, 5, 7, 11]].sum(1)
    chest, back, shoulder = (1., 1., .017) if male else (.30, .6, .012)
    for s, (upper_arm, forearm, hand, thigh, calf, foot) in ((1, (8, 9, 10, 15, 16, 17)), (-1, (12, 13, 14, 19, 20, 21))):
        def limb(a, b):
            bone_axis = O[b] - O[a]; L = np.linalg.norm(bone_axis); e = bone_axis / L
            t = (p - O[a]) @ e / L
            r = p - O[a] - np.outer(t * L, e)
            r /= np.maximum(np.linalg.norm(r, axis=1), .012)[:, None]
            return t, r
        t, r = limb(upper_arm, forearm); w = weight[:, upper_arm]
        fr, tr, outward = np.maximum(r[:, 2], 0) ** 1.5, np.maximum(-r[:, 2], 0) ** 1.5, np.maximum(r[:, 0] * s * .7 + r[:, 1] * .7, 0)
        d += r * (w * (.013 * bell(t, .5, .36) + .021 * fr * bell(t, .56, .26) + .020 * tr * bell(t, .48, .28)))[:, None]
        near = bell(np.linalg.norm(p - O[upper_arm] - np.array([s * .028, -.028, 0]), axis=1), .045, .065)
        side = p - O[upper_arm] + np.array([s * .03, .035, 0]); side /= np.maximum(np.linalg.norm(side, axis=1), .02)[:, None]
        d += side * (shoulder * near * (.35 + .65 * outward))[:, None]
        t, r = limb(forearm, hand); w = weight[:, forearm]
        d += r * (w * .008 * bell(t, .30, .30) * (1 - smoothstep(.6, .9, t)))[:, None]
        t, r = limb(thigh, calf); w = weight[:, thigh]
        d += r * (w * (.011 + .013 * np.maximum(r[:, 2], 0) + .010 * np.maximum(-r[:, 2], 0) + .008 * np.maximum(r[:, 0] * s, 0)) * bell(t, .42, .30) * (1 - .8 * np.maximum(-r[:, 0] * s, 0)))[:, None]
        t, r = limb(calf, foot); w = weight[:, calf]
        d += r * (w * (.004 + .017 * np.maximum(-r[:, 2], 0)) * bell(t, .28, .22))[:, None]
        x, y, z = p[:, 0] * s, p[:, 1] - O[upper_arm][1], p[:, 2] - O[4][2]
        fr = smoothstep(.0, .6, nr[:, 2]) * torso
        height = np.where(y > -.115, bell(y, -.115, .085), bell(y, -.115, .038))
        d += np.outer(chest * .030 * fr * height * bell(x, .088, .062), [s * .25, .05, 1])
        lat = smoothstep(-.33, -.13, y) * (1 - smoothstep(-.09, .0, y)) * torso * smoothstep(.05, .14, x)
        d += np.outer(back * .017 * lat, [s, 0, -.25])
        d += np.outer(back * .013 * smoothstep(-.30, -.16, y) * (1 - smoothstep(-.05, .03, y)) * smoothstep(.0, .6, -nr[:, 2]) * torso * bell(x, .085, .06), [0, 0, -1])
        d += np.outer(back * .020 * bell(x, .088, .045) * bell(y, .045, .05) * smoothstep(-.1, .5, nr[:, 1]), [0, 1, -.15])
    return d * (STRENGTH if male else STRENGTH * .72)


(PEOPLE / 'musculo').mkdir(exist_ok=True)
for k, a in enumerate(J['av']):
    n = a['n']
    p, nr = unpack_curve(a['p'], n, 3) / 16000, unpack_curve(a['nr'], n, 3) / 127
    si, sw, tp = unpack_curve(a['si'], n, 4), unpack_curve(a['sw'], n, 4), unpack_curve(a['tp'], n, 1)[:, 0]
    ix = unpack_curve(a['ix'][0], a['t'][0], 1).reshape(-1, 3)
    weight = np.zeros((n, len(J['pai'])))
    for c in range(4): np.add.at(weight, (np.arange(n), si[:, c]), sw[:, c])
    weight /= weight.sum(1)[:, None]
    d = muscles(p, nr, weight, rest_pose(a), a['s'] == 'm')
    head = tp <= 1
    d *= smoothstep(.004, .055, cKDTree(p[head]).query(p)[0])[:, None]
    _, merged = np.unique(np.round(p * 4000).astype(int), axis=0, return_inverse=True); merged = merged.ravel(); m = merged.max() + 1
    average = lambda v: np.stack([np.bincount(merged, v[:, c], m) for c in range(3)], 1) / np.bincount(merged, minlength=m)[:, None]
    P, D, F = average(p), average(d), merged[ix]
    i, j = F[:, [0, 1, 2]].ravel(), F[:, [1, 2, 0]].ravel()
    neighbors = ((coo_matrix((np.ones(len(i) * 2), (np.r_[i, j], np.r_[j, i])), (m, m)).tocsr()) > 0).astype(float)
    degree = np.maximum(np.asarray(neighbors.sum(1)), 1)
    fixed = np.zeros(m, bool); fixed[merged[head]] = True
    for _ in range(2):
        D = .5 * D + .5 * (neighbors @ D) / degree
        D[fixed] = 0
    def normals(V):
        f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        N = np.stack([np.bincount(F.ravel(), np.repeat(f[:, c], 3), m) for c in range(3)], 1)
        return N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    dn = (normals(P + D) - normals(P))[merged]
    dn[head] = 0
    d = D[merged]
    out = np.zeros((n, 16), 'i1')
    assert np.abs(d).max() < REACH, (a['nome'], np.abs(d).max())
    out[:, :3], out[:, 4:7] = np.round(d / REACH * 127), np.clip(np.round(dn * 127), -127, 127)
    body = np.flatnonzero(np.diff(np.r_[0, (tp >= 2) & (tp <= 4), 0]))
    runs = np.stack([body[::2], body[1::2] - body[::2]], 1)
    packed = gzip.compress(struct.pack('<I', len(runs)) + runs.astype('<u4').tobytes() + b''.join(out[i:i + m].tobytes() for i, m in runs), 9, mtime=0)
    (PEOPLE / f'musculo/{k}.bin').write_bytes(packed)
    print(k, a['nome'], len(packed), 'bytes, up to', round(np.linalg.norm(d, axis=1).max() * 100, 1), 'cm')
