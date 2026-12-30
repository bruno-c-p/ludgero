import gzip, json, sys
import numpy as np
from PIL import Image
NORTH, SOUTH, OUTPUT, WINDOW = (sys.argv[1:] + [None])[:4]
X0, Z0, N, NZ, C, BORDER, SHIFT = -4296, -3196, 2049, 2561, 4, 4228, 2048
CUT, BLEND = (BORDER - Z0) // C, 32


def read_height(p):
    b = np.frombuffer(gzip.decompress(open(p + '/height.bin', 'rb').read()), np.uint8).astype(np.int64)
    n = b.size // 2
    e = b[:n] | b[n:] << 8
    return (((e >> 1) ^ -(e & 1)).reshape(-1, N).cumsum(0).cumsum(1) & 65535)


def save_height(p, H):
    e = np.diff(np.diff(H.astype(np.int32), axis=0, prepend=0), axis=1, prepend=0).astype(np.int16).astype(np.int32)
    b = np.where(e < 0, -2 * e - 1, 2 * e).astype('<u2').tobytes()
    b = np.frombuffer(b, np.uint8).reshape(-1, 2)
    open(p + '/height.bin', 'wb').write(gzip.compress(b[:, 0].tobytes() + b[:, 1].tobytes(), 9))


def flatten_peak(H, px, pz):
    gz, gx = np.mgrid[0:H.shape[0], 0:N].astype(np.float32) * C
    dx, dz = gx + X0, gz + Z0 + (NZ - H.shape[0]) * C
    f = np.hypot(np.maximum(np.maximum(px - 10.5 - dx, dx - px - .8), 0), np.maximum(np.maximum(pz - 4.5 - dz, dz - pz - 7.5), 0))
    f = np.clip((10 - f) / 7, 0, 1)
    f = f * f * (3 - 2 * f)
    j, i = round((pz - Z0) / C) - (NZ - H.shape[0]), round((px - 5 - X0) / C)
    return np.round(H * (1 - f) + H[j, i] * f).astype(np.int64)


def read_surface(p):
    return np.frombuffer(gzip.decompress(open(p + '/surf.bin', 'rb').read()), np.uint8).reshape(-1, 8192)


def read_photo(p, f):
    return np.asarray(Image.open(f'{p}/{f}').convert('RGB'))


def join_photo(f):
    a, b = read_photo(NORTH, f), read_photo(SOUTH, f)
    m = 8192 // a.shape[1]
    c, d = (BORDER - Z0) // m, SHIFT // m
    s = b[c - d:].astype(np.float32)
    k = 128 // m
    t = ((np.arange(k) + .5) / k)[:, None, None]
    s[:k] = a[c:c + k] * (1 - t) + s[:k] * t
    return np.vstack([a[:c], np.round(s).astype(np.uint8)])


def save_photo(p, f, a):
    i = Image.fromarray(a)
    i.save(f'{p}/{f}', quality=88) if f.endswith('.jpg') else i.save(f'{p}/{f}', lossless=True, quality=100, method=6)


def join_meshes(v, w, a, b):
    blob, idx = bytearray(), {}
    for name in v:
        l = []
        for entries, data, south in ((v[name], a, 0), (w[name], b, 1)):
            for q in entries:
                j = q[1] + south * (SHIFT // 256)
                if (j >= (BORDER - Z0) // 256) != bool(south):
                    continue
                while len(blob) % 4:
                    blob.append(0)
                r = [q[0], j, len(blob), *q[3:]]
                if name == 'curb':
                    blob.extend(data[q[2]:q[2] + q[3] * 8])
                else:
                    blob.extend(data[q[2]:q[2] + q[3] * 4])
                    while len(blob) % 4:
                        blob.append(0)
                    r[4] = len(blob)
                    blob.extend(data[q[4]:q[4] + q[5] * (4 if q[6] else 2)])
                l.append(r)
        idx[name] = l
    return idx, bytes(blob)


def save_world(p, w, blob):
    json.dump(w, open(p + '/world.json', 'w'), ensure_ascii=False, separators=(',', ':'))
    open(p + '/roads.bin', 'wb').write(gzip.compress(blob, 9))


a, b = read_height(NORTH), read_height(SOUTH)
d = SHIFT // C
s = b[CUT - d:].astype(np.float64)
t = np.arange(BLEND + 1) / BLEND
t = (t * t * (3 - 2 * t))[:, None]
s[:BLEND + 1] = a[CUT:CUT + BLEND + 1] * (1 - t) + s[:BLEND + 1] * t
H = flatten_peak(np.vstack([a[:CUT], np.round(s).astype(np.int64)]), *json.load(open(SOUTH + '/world.json'))['peak'])
assert H.shape == (NZ, N)
S = np.vstack([read_surface(NORTH)[:BORDER - Z0], read_surface(SOUTH)[BORDER - Z0 - SHIFT:]])
v, w = (json.load(open(p + '/world.json')) for p in (NORTH, SOUTH))
z = lambda l: l[1::2]
mean_z = lambda l: sum(z(l)) / len(z(l))
world = dict(v, NZ=NZ, peak=w['peak'], longe=w['longe'])
world['roads'] = [r for r in v['roads'] if max(z(r[6])) <= BORDER] + [r for r in w['roads'] if max(z(r[6])) > BORDER]
world['bld'] = [q for q in v['bld'] if q[3][1] < BORDER] + [q for q in w['bld'] if q[3][1] >= BORDER]
world['river'] = [p for p in v['river'] if p[1] < BORDER] + [p for p in w['river'] if p[1] >= BORDER]
world['lakes'] = [l for l in v['lakes'] if mean_z(l) < BORDER] + [l for l in w['lakes'] if mean_z(l) >= BORDER]
world['parks'] = [l for l in v['parks'] if mean_z(l[2]) < BORDER] + [l for l in w['parks'] if mean_z(l[2]) >= BORDER]
def split_banks(banks, south):
    r = []
    for m in banks:
        current = []
        for k in range(0, len(m), 2):
            if (m[k + 1] >= BORDER) == south:
                current += m[k:k + 2]
            else:
                if len(current) > 2:
                    r.append(current)
                current = []
        if len(current) > 2:
            r.append(current)
    return r
world['margem'] = split_banks(v['margem'], False) + split_banks(w['margem'], True)
data = [gzip.decompress(open(p + '/roads.bin', 'rb').read()) for p in (NORTH, SOUTH)]
world['mesh'], blob = join_meshes(v['mesh'], w['mesh'], *data)
save_world(OUTPUT, world, blob)
save_height(OUTPUT, H)
open(OUTPUT + '/surf.bin', 'wb').write(gzip.compress(S.tobytes(), 9))
photos = {f: join_photo(f) for f in ('mask.webp', 'ground.jpg')}
for f, i in photos.items():
    save_photo(OUTPUT, f, i)
print('roads', len(v['roads']), '->', len(world['roads']), 'buildings', len(v['bld']), '->', len(world['bld']), 'height at the border', np.abs(H[CUT] - H[CUT - 1]).max() / 50)
if WINDOW:
    j = dict(world, Z0=Z0 + SHIFT)
    j.pop('NZ')
    j['mesh'] = {n: [[q[0], q[1] - SHIFT // 256, *q[2:]] for q in l if q[1] >= SHIFT // 256] for n, l in world['mesh'].items()}
    n = Z0 + SHIFT
    j['roads'] = [r for r in j['roads'] if min(z(r[6])) > n + 8]
    j['bld'] = [q for q in j['bld'] if q[3][1] > n + 40]
    j['lakes'] = [l for l in j['lakes'] if min(z(l)) > n + 8]
    j['parks'] = [l for l in j['parks'] if min(z(l[2])) > n + 8]
    save_world(WINDOW, j, blob)
    save_height(WINDOW, H[d:])
    open(WINDOW + '/surf.bin', 'wb').write(gzip.compress(S[SHIFT:].tobytes(), 9))
    for f, i in photos.items():
        save_photo(WINDOW, f, i[SHIFT // (8192 // i.shape[1]):])
