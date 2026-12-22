# Ruído e relevo que emendam nos quatro lados, para as texturas de superfície.
import numpy as np
from scipy import ndimage as nd
from PIL import Image
class Tela:
    def __init__(s, N): s.N = N; s.v, s.u = np.meshgrid((np.arange(N) + .5) / N, (np.arange(N) + .5) / N, indexing='ij')
    def ruido(s, fu, fv, o=4, k=0):
        N = s.N; r = np.random.default_rng(k); t = np.zeros((N, N)); a = 1; q = 0
        for i in range(o):
            g = r.normal(size=(fv << i, fu << i)); z = nd.zoom(np.pad(g, 3, mode='wrap'), (N / (fv << i), N / (fu << i)), order=3, mode='nearest', grid_mode=True); c = [int(round(3 * N / (f << i))) for f in (fv, fu)]; t += a * z[c[0]:c[0] + N, c[1]:c[1] + N]; q += a * a; a *= .5
        return t / np.sqrt(q)
    def borra(s, a, k): return nd.gaussian_filter(a, k, mode='wrap')
    def normal(s, Hm):  # Hm em metros, ladrilho de 1 m
        px = 1. / s.N; nx = -(np.roll(Hm, -1, 1) - np.roll(Hm, 1, 1)) / (2 * px); ny = (np.roll(Hm, -1, 0) - np.roll(Hm, 1, 0)) / (2 * px); l = 1 / np.sqrt(nx * nx + ny * ny + 1); return np.stack([nx * l, ny * l, l], -1)
    def oclusao(s, H, ks=((2, 1.6), (5, 2.2), (12, 2.4), (28, 1.6))):
        ao = np.ones_like(H)
        for q, k in ks: ao *= np.clip(1 - k * np.clip(s.borra(H, q) - H, 0, 1), .25, 1)
        return ao
ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
srgb = lambda c: np.where(c < .0031308, c * 12.92, 1.055 * np.clip(c, 1e-6, None) ** (1 / 2.4) - .055)
def grava(a, p): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(p)
