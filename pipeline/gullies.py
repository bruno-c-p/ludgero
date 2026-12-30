import sys, gzip, json
import numpy as np
from PIL import Image
D = sys.argv[1]; w = json.load(open(f'{D}/world.json')); N = w['N']; X0, Z0 = w['X0'], w['Z0']
b = open(f'{D}/height.bin', 'rb').read(); b = np.frombuffer(gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b, np.uint8)
e = b[:N * N].astype(np.int32) | b[N * N:2 * N * N].astype(np.int32) << 8; H = (np.cumsum(np.cumsum(((e >> 1) ^ -(e & 1)).reshape(N, N), 1), 0) & 65535) / 50.
h = H[:-1, :-1].reshape(1024, 2, 1024, 2).mean((1, 3))
def box_mean(a, r):
    for _ in range(2):
        p = np.pad(a, r + 1, mode='edge').cumsum(0).cumsum(1); n = 2 * r + 1; a = (p[n:, n:] - p[:-n, n:] - p[n:, :-n] + p[:-n, :-n])[:a.shape[0], :a.shape[1]] / n ** 2
    return a
r = np.random.default_rng(5); noise = lambda p: np.asarray(Image.fromarray(r.random((p, p)).astype(np.float32)).resize((1024, 1024), Image.BICUBIC))
hollow = box_mean(h, 5) - h; smooth = box_mean(h, 2); gz, gx = np.gradient(smooth, 8.); slope = box_mean(np.hypot(gx, gz), 3)
m = np.asarray(Image.open(f'{D}/mask.webp').convert('RGB')).copy(); R = m[..., 0] / 255.
u = np.zeros((128, 128), int)
for q in w['bld']: u[min(127, max(0, int((q[3][1] - Z0) / 64))), min(127, max(0, int((q[3][0] - X0) / 64)))] += 1
town = box_mean((u >= 3).astype(float).repeat(8, 0).repeat(8, 1), 5)
g = np.clip((hollow - .55 - 1.1 * noise(90)) / .9, 0, 1) * np.clip((slope - .10) / .08, 0, 1) * np.clip(1 - town * 4, 0, 1) * np.clip((noise(24) - .22) * 6, 0, 1) * (m[..., 1] < 150)
updated = np.maximum(R, g); print('woods before %.3f, after %.3f' % (R.mean(), updated.mean()))
if len(sys.argv) > 2:
    s = np.clip(.55 + (gx * .7 + gz * .7) * 1.2, 0, 1); P = np.stack([s * (1 - updated * .6), s * (1 - updated * .1) + .0, s * (1 - updated * .7)], -1); P[..., 0] += .5 * np.clip(updated - R, 0, 1); Image.fromarray((P.clip(0, 1) * 255).astype(np.uint8)).save(sys.argv[2])
else: m[..., 0] = np.round(updated * 255); Image.fromarray(m).save(f'{D}/mask.webp', lossless=True, quality=100, method=6)
