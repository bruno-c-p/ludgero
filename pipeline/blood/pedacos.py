import gzip, json, os, struct
import numpy as np
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../..')
GAME, OUT = f'{ROOT}/game', f'{ROOT}/game/blood/chao'
A, M, Q, V, C = 128, 512, 32, 64, 256


def read_file(f):
    b = open(f, 'rb').read()
    return gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b


def zigzag(d):
    d = d.astype(np.int16).astype(np.int32)
    e = np.where(d < 0, -2 * d - 1, 2 * d).astype(np.uint16)
    return (e & 255).astype(np.uint8).tobytes() + (e >> 8).astype(np.uint8).tobytes()


def residual(h):
    h = np.pad(h.astype(np.int64), ((1, 0), (1, 0)))
    return h[1:, 1:] - h[:-1, 1:] - h[1:, :-1] + h[:-1, :-1]


def terrain(cx, cz):
    b = np.frombuffer(read_file(f'{GAME}/data/height.bin'), np.uint8).astype(np.int64)
    n = b.size // 2
    e = b[:n] | b[n:] << 8
    d = ((e >> 1) ^ -(e & 1)).reshape(cz * A + 1, cx * A + 1)
    return (d.cumsum(0).cumsum(1) & 65535).astype(np.uint16)


def paved():
    b = open(f'{GAME}/blood/pele.bin', 'rb').read()
    n = struct.unpack('<I', b[:4])[0]
    j = b[4:4 + n]
    j = json.loads(gzip.decompress(j) if j[:2] == b'\x1f\x8b' else j)
    r = {}
    for q in j['mapas']['chao']['l']:
        d = np.frombuffer(gzip.decompress(b[4 + n + q['at']:4 + n + q['at'] + q['t']]), np.uint8)
        k = d.size // 516
        t = d[k * 4:].reshape(k, 2, 256)
        for i, cell in enumerate(d[:k * 4].view('<u4')):
            r[int(cell)] = t[i]
    return r


def save_file(name, parts):
    b = b''.join(parts)
    f = f'{OUT}/{name}.bin'
    with open(f, 'wb') as s:
        s.write(gzip.compress(b, 9, mtime=0))
    return os.path.getsize(f)


def far(h, cx, cz):
    f = h.astype(np.float64) / 50
    a = (f[:-1, :-1] - f[:-1, 1:] + f[1:, :-1] - f[1:, 1:]) / 8
    b = (f[:-1, :-1] - f[1:, :-1] + f[:-1, 1:] - f[1:, 1:]) / 8
    l = 1 / np.sqrt(a * a + 1 + b * b)
    block_mean = lambda p: p.reshape(p.shape[0] // 4, 4, p.shape[1] // 4, 4).mean((1, 3))
    nx, nz = (np.clip(block_mean(p * l) * 127 + 128, 0, 255).astype(np.uint8) for p in (a, b))
    tiles = [[h[y * 16:y * 16 + 17, x * 16:x * 16 + 17] for x in range(cx * 8)] for y in range(cz * 8)]
    low, high = (np.array([[g(p) for p in y] for y in tiles], np.uint16) for g in (np.min, np.max))
    plane = lambda p: np.diff(p.astype(np.int16), axis=1, prepend=0).astype(np.uint8).tobytes()
    return save_file('longe', [struct.pack('<II', cx, cz), h[::8, ::8].astype('<u2').tobytes(), low.astype('<u2').tobytes(), high.astype('<u2').tobytes(), plane(nx), plane(nz)])


def main():
    os.makedirs(OUT, exist_ok=True)
    surf = np.frombuffer(read_file(f'{GAME}/data/surf.bin'), np.uint8)
    cx = 8192 // M
    surf = surf.reshape(-1, cx * M)
    cz = surf.shape[0] // M
    h = terrain(cx, cz)
    woods = np.asarray(Image.open(f'{GAME}/data/mask.webp').convert('RGB'))
    field = np.asarray(Image.open(f'{ROOT}/pipeline/raw/campo.webp').convert('RGB'))
    grass = np.asarray(Image.open(f'{GAME}/blood/quintal.webp').convert('RGB'))[..., 0]
    paved_tiles = paved()
    print('longe', far(h, cx, cz))
    sizes = []
    for k in range(cx * cz):
        i, j = k % cx, k // cx
        tile_index, raised_index, kinds, raised = np.zeros(Q * Q, '<u2'), np.zeros(Q * Q, '<u2'), [], []
        for q in range(Q * Q):
            u, v = i * Q + q % Q, j * Q + q // Q
            c = paved_tiles.get(v * cx * Q + u)
            t = c[0] if c is not None else surf[v * 16:v * 16 + 16, u * 16:u * 16 + 16].reshape(-1)
            if t[0] < 9 and (t == t[0]).all():
                tile_index[q] = t[0]
            else:
                tile_index[q] = 9 + len(kinds)
                kinds.append((t[::2] | t[1::2] << 4).tobytes())
            if c is not None and (c[1] != 128).any():
                raised.append(c[1].tobytes())
                raised_index[q] = len(raised)
        crop = lambda p, n: p[j * n:j * n + n, i * n:i * n + n]
        ground = np.dstack([crop(field, C)[..., :2], crop(grass, C)]).transpose(2, 0, 1)
        sizes.append(save_file(k, [
            struct.pack('<II', len(kinds), len(raised)), zigzag(residual(h[j * A:j * A + A + 1, i * A:i * A + A + 1])), tile_index.tobytes(), raised_index.tobytes(),
            crop(woods, V)[..., 0].tobytes(), crop(woods, V)[..., 1].tobytes(), *kinds, *raised,
            np.diff(ground.astype(np.int16), axis=2, prepend=0).astype(np.uint8).tobytes()]))
    print(len(sizes), 'chunks', sum(sizes), 'bytes, the largest has', max(sizes))


if __name__ == '__main__':
    main()
