# Converte os HDRI (CC0, Poly Haven) para o jogo. Uso: python3 -I pipeline/ceus.py PASTA_DOS_HDR game/ceu
# Só a metade de cima do céu entra, em duas imagens por céu:
#   nome.webp   2048 x 512, cor sem o brilho geral (raiz 2.2), zênite na linha 0
#   nome_g.webp 512 x 128 sem perda, o brilho geral em log2 (0..255 = lo..hi)
# Luz de verdade = cor^2.2 * 2 * 2^(lo + g*(hi-lo)). ceu.json guarda onde está o sol e as cores médias que a névoa usa.
import sys, json, os, math
import numpy as np
from PIL import Image
CEUS = [('dia', 'kloofendal_48d_partly_cloudy_puresky'), ('tarde', 'kloppenheim_06_puresky'), ('poente', 'wasteland_clouds_puresky')]
TETO = {'dia': 14, 'tarde': 26, 'poente': 14}  # o disco do sol sai daqui (o jogo desenha o dele); fica o clarão em volta

def le(p):
    b = open(p, 'rb').read(); i = b.index(b'\n\n') + 2; j = b.index(b'\n', i); t = b[i:j].split(); h, w = int(t[1]), int(t[3]); k = j + 1; o = np.zeros((h, 4, w), np.uint8)
    for y in range(h):
        k += 4
        for c in range(4):
            r = bytearray()
            while len(r) < w:
                n = b[k]
                if n > 128: r += b[k + 1:k + 2] * (n - 128); k += 2
                else: r += b[k + 1:k + 1 + n]; k += 1 + n
            o[y, c] = np.frombuffer(bytes(r), np.uint8)
    return o[:, :3].transpose(0, 2, 1).astype(np.float32) * np.exp2(o[:, 3].astype(np.float32) - 136)[..., None]

def borra(a, s):  # gaussiana que dá a volta no horizonte e espelha em cima e embaixo
    r = int(s * 3); g = np.exp(-.5 * (np.arange(-r, r + 1) / s) ** 2); g /= g.sum()
    a = np.apply_along_axis(np.convolve, 1, np.pad(a, ((0, 0), (r, r)), 'wrap'), g, 'valid')
    return np.apply_along_axis(np.convolve, 0, np.pad(a, ((r, r), (0, 0)), 'reflect'), g, 'valid')

def amplia(g, k):  # a mesma interpolação linear da placa de vídeo, para o erro do mapa de brilho se cancelar na cor
    h, w = g.shape; x = (np.arange(w * k) + .5) / k - .5; y = np.clip((np.arange(h * k) + .5) / k - .5, 0, h - 1)
    x0 = np.floor(x).astype(int); fx = x - x0; y0 = np.minimum(np.floor(y).astype(int), h - 2); fy = (y - y0)[:, None]
    l = lambda r: r[:, x0 % w] * (1 - fx) + r[:, (x0 + 1) % w] * fx
    return l(g[y0]) * (1 - fy) + l(g[y0 + 1]) * fy

src, out = sys.argv[1:3]; os.makedirs(out, exist_ok=True); meta = {}; Y = np.array([.2126, .7152, .0722]); rnd = np.random.default_rng(1)
for nome, arq in CEUS:
    a = le(f'{src}/{arq}_2k.hdr'); h, w = a.shape[:2]; L = a @ Y; sy, sx = np.unravel_index(L.argmax(), L.shape); a = a[:h // 2].astype(np.float64); h //= 2
    e = math.pi / 2 - (np.arange(h) + .5) / h * math.pi / 2; dw = (np.cos(e) * (math.pi / 2 / h) * (2 * math.pi / w))[:, None]
    az = (np.arange(w) + .5 - sx) / w * 2 * math.pi
    if nome == 'dia':  # o azul da foto é fundo demais para o céu claro e úmido daqui: abre e tira um terço da cor
        m = (a @ Y)[..., None]; k = np.median(m); a = (m + (a - m) * .64) * [.97, 1.03, .98] * (np.maximum(m, 1e-4) / k) ** -.22
    a *= {'dia': .50}.get(nome, .40) / np.median(a @ Y); m = (a @ Y); a *= np.minimum(1, TETO[nome] / np.maximum(a.max(2), 1e-6))[..., None]  # brilho típico igual nos três
    G = borra(np.log2(np.maximum(a.max(2), 1e-4)), 10); g = G.reshape(h // 4, 4, w // 4, 4).mean((1, 3)); lo, hi = float(g.min()), float(g.max())
    q = np.round((g - lo) / (hi - lo) * 255); up = np.exp2(lo + amplia(q, 4) / 255 * (hi - lo)); c = np.clip(a / up[..., None] / 2, 0, 1) ** (1 / 2.2)
    if nome == 'dia':  # um furo claro no meio de uma nuvem parecia um segundo sol: enche com a cor da nuvem em volta
        yy, xx = np.mgrid[:h, :w]; d = np.hypot((xx - 1319) / 11, (yy - 372) / 13); k = np.clip((1.45 - d) / .45, 0, 1); k = (k * k * (3 - 2 * k))[..., None]; an = (d > 1.4) & (d < 1.8)
        F = np.stack([np.ones_like(xx), xx - 1319, yy - 372], 2); c = c * (1 - k) + F @ np.linalg.lstsq(F[an], c[an], rcond=None)[0] * k
    est = float((a / up[..., None] / 2 > 1).any(2).mean())
    Image.fromarray(np.clip(c * 255 + rnd.random(c.shape), 0, 255).astype(np.uint8)).save(f'{out}/{nome}.webp', quality=99, method=6)
    Image.fromarray(q.astype(np.uint8)).save(f'{out}/{nome}_g.webp', lossless=True)
    faixa = lambda e0, e1, lado: [round(float(v), 4) for v in np.median(a[(e > math.radians(e0)) & (e < math.radians(e1))][:, lado], (0, 1))]
    perto = np.abs((az + math.pi) % (2 * math.pi) - math.pi) < .35; E = (a * (dw * np.sin(e)[:, None])[..., None]).sum((0, 1)) / math.pi
    meta[nome] = dict(solU=round(float(sx + .5) / w, 5), solE=round(float(90 - (sy + .5) / w * 360), 2), lo=round(lo, 5), hi=round(hi, 5), hor=faixa(1.5, 7, ~perto), horSol=faixa(2, 9, perto), alto=faixa(35, 85, slice(None)), media=[round(float(v), 4) for v in E])
    print(nome, os.path.getsize(f'{out}/{nome}.webp') // 1024, 'KB +', os.path.getsize(f'{out}/{nome}_g.webp') // 1024, 'KB', 'estouro', round(est, 5), meta[nome])
json.dump(meta, open(f'{out}/ceu.json', 'w'))
