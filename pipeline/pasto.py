# Pasto visto de cima, desenhado lâmina a lâmina: touceiras, grama rapada pelo gado e palha. O ladrilho emenda nos quatro lados.
# Uso: python3 -I pipeline/pasto.py PASTA_DOS_MATERIAIS SAÍDA   -> SAÍDA/pasto_aereo__proprio/pasto_{Color,NormalGL,Displacement,Roughness,AmbientOcclusion}.jpg
import sys, glob, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
src, out = sys.argv[1:3]; d = f'{out}/pasto_aereo__proprio'; os.makedirs(d, exist_ok=True)
S, LADO = 2048, 6.0; K = S / LADO; r = np.random.default_rng(11)
def ruido(p, oit=4):  # soma de senos aleatórios em grade periódica
    o = np.zeros((S, S), np.float32); a = 1.
    for _ in range(oit):
        g = Image.fromarray(np.pad(r.random((p, p)).astype(np.float32), 3, mode='wrap')).resize(((p + 6) * S // p,) * 2, Image.BICUBIC); m = 3 * S // p
        o += a * np.asarray(g)[m:m + S, m:m + S]; p *= 2; a *= .5
    o -= o.min(); return o / o.max()
cob = ruido(5); tom = ruido(4); sec = ruido(7)
foto = lambda nome, v, c: np.tile(np.asarray(Image.open(glob.glob(f'{src}/{nome}__*/*_Color.jpg')[0]).convert('RGB').resize((S // v + 1,) * 2, Image.LANCZOS)), (v, v, 1))[:S, :S] * np.array(c)
m = np.clip((cob - .02) * 7, 0, 1)[..., None]; fundo = foto('terra_com_folhas', 3, [.86, .80, .66]) * (1 - m) + foto('grama_aparada', 4, [.78, .74, .70]) * m  # terra onde o gado pisa, grama rapada no resto
cor = Image.fromarray(fundo.clip(0, 255).astype(np.uint8)); alt = Image.new('L', (S, S), 26); dc, da = ImageDraw.Draw(cor), ImageDraw.Draw(alt)
VERDE, CLARO, PALHA = np.array([58, 72, 26.]), np.array([124, 134, 58.]), np.array([176, 156, 98.])
def lamina(x, y, a, L, h, w, c0, c1):  # três trechos que clareiam e sobem da base para a ponta
    c = r.normal(0, .35); pts = [(x, y)]
    for k in range(3): a += c * .5; pts.append((pts[-1][0] + np.cos(a) * L / 3, pts[-1][1] + np.sin(a) * L / 3))
    xs, ys = [p[0] for p in pts], [p[1] for p in pts]; ox = [0] + [S] * int(min(xs) < 2) + [-S] * int(max(xs) > S - 2); oy = [0] + [S] * int(min(ys) < 2) + [-S] * int(max(ys) > S - 2)
    for k in range(3):
        f = (k + .6) / 3; q = tuple(int(v) for v in np.clip(c0 + (c1 - c0) * f, 0, 255)); z = int(np.clip(h * (.45 + .55 * np.sin(f * 2.2)), 0, 255)); e = max(1, round(w * (1.25 - f * .6)))
        for X in ox:
            for Y in oy: s = [(pts[k][0] + X, pts[k][1] + Y), (pts[k + 1][0] + X, pts[k + 1][1] + Y)]; dc.line(s, q, e); da.line(s, z, e)
at = lambda m, x, y: m[int(y) % S, int(x) % S]
def tinta(x, y, seca): t = np.clip(at(tom, x, y) + r.normal(0, .13), 0, 1); b = VERDE * (.75 + .5 * t); p = CLARO * (.72 + .5 * t); q = np.clip(seca, 0, 1); return b * (1 - q * .5) + PALHA * .45 * q * .5, p * (1 - q) + PALHA * q
for _ in range(70000):  # grama rapada
    x, y = r.random(2) * S
    if at(cob, x, y) < .04 + r.random() * .12: continue
    c0, c1 = tinta(x, y, at(sec, x, y) * 1.1 - .45 + (r.random() < .12) * .8); lamina(x, y, r.random() * 6.283, K * r.uniform(.025, .06), r.uniform(45, 95), 2, c0, c1)
T = [(x, y, R) for x, y, R in zip(*(r.random((2, 620)) * S), r.gamma(3., .042, 620).clip(.06, .34)) if at(cob, x, y) > .10]
for x, y, R in sorted(T, key=lambda t: t[2]):  # touceiras, das baixas para as altas: a saia escura por baixo, o miolo claro e alto por cima
    seca = at(sec, x, y) * 1.2 - .55 + r.normal(0, .22); h = 80 + R * 430; pende = r.random() * 6.283; torto = r.uniform(.2, .75); ex = r.uniform(.6, 1.); ei = r.random() * 6.283; n = int(80 + R * 900)
    for i in range(n):
        f = i / n; a = r.random() * 6.283; q = (1 - f) * .75 * np.sqrt(r.uniform(.5, 1)); u, v = np.cos(a) * q * R * K, np.sin(a) * q * R * K * ex; c0, c1 = tinta(x, y, seca + (r.random() < .12) * .5); luz = .50 + .62 * f
        a = np.arctan2(np.sin(a) + np.sin(pende) * torto, np.cos(a) + np.cos(pende) * torto) + r.normal(0, .7)
        lamina(x + u * np.cos(ei) - v * np.sin(ei), y + u * np.sin(ei) + v * np.cos(ei), a, R * K * r.uniform(.22, .55), h * (.45 + .55 * f) * r.uniform(.85, 1.05), 2.4, c0 * luz, c1 * luz)
n = 1024; alt = alt.filter(ImageFilter.GaussianBlur(1.1)); red = lambda im: im.resize((n, n), Image.LANCZOS)
volta = lambda a, s: np.asarray(Image.fromarray(np.pad(a, 128, mode='wrap')).filter(ImageFilter.GaussianBlur(s)))[128:-128, 128:-128].astype(np.int16)
A = np.asarray(red(alt)); ao = np.clip(255 - (volta(A, 9) - A).clip(0) * 1.9 - (volta(A, 26) - A).clip(0) * .9, 40, 255).astype(np.uint8)
h = A.astype(np.float32) / 255 * .30 / (LADO / n); nx, ny = (np.roll(h, 1, 1) - np.roll(h, -1, 1)) * .5, (np.roll(h, 1, 0) - np.roll(h, -1, 0)) * .5; l = 1 / np.sqrt(nx * nx * .16 + ny * ny * .16 + 1)
N = np.stack([nx * .4 * l, -ny * .4 * l, l], -1); f = lambda im, k: im.save(f'{d}/pasto_{k}.jpg', quality=94)
f(red(cor), 'Color'); f(Image.fromarray((N * 127.5 + 127.5).clip(0, 255).astype(np.uint8)), 'NormalGL'); f(Image.fromarray(A), 'Displacement'); f(Image.fromarray(ao), 'AmbientOcclusion'); f(Image.fromarray(np.clip(235 - A // 6, 0, 255).astype(np.uint8)), 'Roughness')
