# Mata de grota: em pasto de morro, o fundo de cada sulco por onde a água desce tem uma fita de mata. A foto de satélite, com 10 m por ponto, perde quase todas.
# Lê o relevo e acrescenta essas fitas ao canal da mata (vermelho) de game/data/mask.webp. Rode uma vez só, em cima da máscara que sai de build.py.
# Uso: python3 -I pipeline/grotas.py game/data [previa.png]
import sys, gzip, json
import numpy as np
from PIL import Image
D = sys.argv[1]; w = json.load(open(f'{D}/world.json')); N = w['N']; X0, Z0 = w['X0'], w['Z0']
b = open(f'{D}/height.bin', 'rb').read(); b = np.frombuffer(gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b, np.uint8)
e = b[:N * N].astype(np.int32) | b[N * N:2 * N * N].astype(np.int32) << 8; H = (np.cumsum(np.cumsum(((e >> 1) ^ -(e & 1)).reshape(N, N), 1), 0) & 65535) / 50.
h = H[:-1, :-1].reshape(1024, 2, 1024, 2).mean((1, 3))  # 8 m por ponto, como a máscara
def media(a, r):  # média em quadrado de 2r+1, duas vezes: quase redonda
    for _ in range(2):
        p = np.pad(a, r + 1, mode='edge').cumsum(0).cumsum(1); n = 2 * r + 1; a = (p[n:, n:] - p[:-n, n:] - p[n:, :-n] + p[:-n, :-n])[:a.shape[0], :a.shape[1]] / n ** 2
    return a
r = np.random.default_rng(5); ruido = lambda p: np.asarray(Image.fromarray(r.random((p, p)).astype(np.float32)).resize((1024, 1024), Image.BICUBIC))
fundo = media(h, 5) - h; liso = media(h, 2); gz, gx = np.gradient(liso, 8.); decl = media(np.hypot(gx, gz), 3)
m = np.asarray(Image.open(f'{D}/mask.webp').convert('RGB')).copy(); R = m[..., 0] / 255.
u = np.zeros((128, 128), int)
for q in w['bld']: u[min(127, max(0, int((q[3][1] - Z0) / 64))), min(127, max(0, int((q[3][0] - X0) / 64)))] += 1
cid = media((u >= 3).astype(float).repeat(8, 0).repeat(8, 1), 5)
g = np.clip((fundo - .55 - 1.1 * ruido(90)) / .9, 0, 1) * np.clip((decl - .10) / .08, 0, 1) * np.clip(1 - cid * 4, 0, 1) * np.clip((ruido(24) - .22) * 6, 0, 1) * (m[..., 1] < 150)
novo = np.maximum(R, g); print('mata antes %.3f, depois %.3f' % (R.mean(), novo.mean()))
if len(sys.argv) > 2:
    s = np.clip(.55 + (gx * .7 + gz * .7) * 1.2, 0, 1); P = np.stack([s * (1 - novo * .6), s * (1 - novo * .1) + .0, s * (1 - novo * .7)], -1); P[..., 0] += .5 * np.clip(novo - R, 0, 1); Image.fromarray((P.clip(0, 1) * 255).astype(np.uint8)).save(sys.argv[2])
else: m[..., 0] = np.round(novo * 255); Image.fromarray(m).save(f'{D}/mask.webp', lossless=True, quality=100, method=6)
