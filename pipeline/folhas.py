# Monta o atlas da vegetação com fotos de folha e de capim (CC0, ver game/mat/LICENCAS.csv).
# Uso: python3 -I pipeline/folhas.py PASTA_MAT game/mat     (PASTA_MAT tem materiais/ e objetos/)
# Sai folhas.webp (cor + recorte, 2048) e folhasn.webp (normal x em cima, y embaixo, em cinza).
# Os ladrilhos seguem TL de pipeline/gerador/js/veg_atlas.js; os que não estão aqui (flores, bananeira) o jogo ainda pinta.
import sys, json
import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
src, out = sys.argv[1:3]; R = np.random.default_rng(41); SS = 2; TAU = 6.28318
rd = lambda a=0., b=1.: float(R.uniform(a, b))
def img(p, m='RGB'): return np.asarray(Image.open(f'{src}/{p}').convert(m), np.float32) / 255
class Sp:  # recorte com cor normalizada pela média, alfa, normal e versões menores
    def __init__(s, c, a, n, piv=None):
        lum = c @ np.array([.3, .59, .11], np.float32); m = a > .6; med = c[m].mean(0); s.med = med
        for _ in range(6):  # puxa a cor para fora do recorte
            g = nd.uniform_filter(a, 5); 
            for k in range(3): c[..., k] = np.where(a > .5, c[..., k], nd.uniform_filter(c[..., k] * (a > .5), 9) / np.maximum(nd.uniform_filter((a > .5).astype(np.float32), 9), 1e-3) + (nd.uniform_filter((a > .5).astype(np.float32), 9) < .01) * med[k])
            break
        s.L = [np.dstack([c / med, a, n[..., 0] * 2 - 1, n[..., 1] * 2 - 1])]; s.piv = piv or (.5, 1.)
        while min(s.L[-1].shape[:2]) > 12:
            q = s.L[-1]; h, w = q.shape[0] // 2 * 2, q.shape[1] // 2 * 2; q = q[:h, :w]; s.L.append((q[::2, ::2] + q[1::2, ::2] + q[::2, 1::2] + q[1::2, 1::2]) / 4)
def recortes(cor, op, nor, minimo=4000):
    c, a, n = img(cor).copy(), img(op, 'L').copy(), img(nor); lb, k = nd.label(a > .5); o = []
    for i, sl in enumerate(nd.find_objects(lb)):
        m = lb[sl] == i + 1
        if m.sum() < minimo: continue
        m2 = nd.binary_dilation(m, iterations=2); al = a[sl] * m2; b = np.nonzero(m[-6:].any(0))[0]; o.append(Sp(c[sl].copy(), al, n[sl], (b.mean() / m.shape[1], 1.)))
    return o
F24 = recortes(*[f'materiais/folhas_1__LeafSet024/LeafSet024_1K-JPG_{k}.jpg' for k in ('Color', 'Opacity', 'NormalGL')])
F04 = recortes(*[f'materiais/folhas_2__LeafSet004/LeafSet004_1K-JPG_{k}.jpg' for k in ('Color', 'Opacity', 'NormalGL')])
def mascara(nome, n=1024):  # recorte pela uv da malha
    g = json.load(open(f'{src}/objetos/{nome}/{nome}.gltf')); b = open(f'{src}/objetos/{nome}/{nome}.bin', 'rb').read(); im = Image.new('L', (n * 2, n * 2)); d = ImageDraw.Draw(im)
    def ac(i):
        a = g['accessors'][i]; v = g['bufferViews'][a['bufferView']]; t = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[a['componentType']]; k = {'SCALAR': 1, 'VEC2': 2}[a['type']]; return np.frombuffer(b, t, a['count'] * k, v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(-1, k)
    for m in g['meshes']:
        for p in m['primitives']:
            uv = ac(p['attributes']['TEXCOORD_0']) * n * 2; ix = ac(p['indices']).reshape(-1, 3)
            for t in ix: d.polygon([tuple(uv[q]) for q in t], fill=255)
    return np.asarray(im.resize((n, n), Image.BOX), np.float32) / 255
def objeto(nome): return img(f'objetos/{nome}/textures/{nome}_diff_1k.jpg').copy(), mascara(nome), img(f'objetos/{nome}/textures/{nome}_nor_gl_1k.jpg')
def corta(o, x0, y0, x1, y1, piv=(.5, 1.), preto=0):
    c, a, n = [q[y0:y1, x0:x1].copy() for q in o]
    if preto: a = np.clip((c.max(-1) - .10) / .12, 0, 1)
    return Sp(c, a, n, piv)
def hsl(h, s, l):
    h = (h % 360) / 60; s /= 100; l /= 100; c = (1 - abs(2 * l - 1)) * s; x = c * (1 - abs(h % 2 - 1)); m = l - c / 2
    return np.array([[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][int(h)], np.float32) + m
class Tela:
    def __init__(s, w, h): s.w, s.h = w, h; s.C = np.zeros((h * SS, w * SS, 3), np.float32); s.A = np.zeros((h * SS, w * SS), np.float32); s.N = np.zeros((h * SS, w * SS, 2), np.float32)
    # carimba sp com a base em (x,y), ponta na direção a (y desce), comprimento L e largura W; tom = cor média; som = sombra que joga embaixo
    def poe(s, sp, x, y, a, L, W, tom, som=.45, incl=(0, 0), det=1., verso=0, vira=0):
        x, y, L, W = x * SS, y * SS, L * SS, W * SS; ca, sa = np.cos(a), np.sin(a); up = np.array([ca, sa]); rt = np.array([-sa, ca]) * (-1 if vira else 1); px, py = sp.piv
        cs = np.array([np.array([x, y]) + rt * (u - px) * W + up * v * L for u in (0, 1) for v in (0, 1)]); e = 6 * SS
        x0, y0 = np.floor(cs.min(0) - e).astype(int); x1, y1 = np.ceil(cs.max(0) + e).astype(int); x0, y0 = max(x0, 0), max(y0, 0); x1, y1 = min(x1, s.w * SS), min(y1, s.h * SS)
        if x1 <= x0 or y1 <= y0: return
        lv = int(np.clip(np.log2(max(1, sp.L[0].shape[0] / max(L, 1))) + .2, 0, len(sp.L) - 1)); T = sp.L[lv]; H_, W_ = T.shape[:2]
        Y, X = np.mgrid[y0:y1, x0:x1].astype(np.float32); dx, dy = X + .5 - x, Y + .5 - y; u = (dx * rt[0] + dy * rt[1]) / W + px; v = 1 - (dx * up[0] + dy * up[1]) / L
        q = np.stack([v * H_ - .5, u * W_ - .5]); al = nd.map_coordinates(T[..., 3], q, order=1, cval=0); sl = (slice(y0, y1), slice(x0, x1))
        if som > 0:
            d = 2.2 * SS; sh = nd.gaussian_filter(np.pad(al, 2), 2.0 * SS)[2:-2, 2:-2]; sh = nd.shift(sh, (d, d * .4), order=0); s.C[sl] *= (1 - som * np.clip(sh, 0, 1))[..., None]
        c = np.stack([nd.map_coordinates(T[..., k], q, order=1, mode='nearest') for k in range(3)], -1); nx, ny = [nd.map_coordinates(T[..., k], q, order=1, cval=0) for k in (4, 5)]
        if vira: nx = -nx
        if verso: nx, ny = -nx * .6, -ny * .6
        c = (1 + (c - 1) * det) * tom; Rt = np.array([-sa, -ca]) * (-1 if vira else 1) * (-1 if vira else 1); Up = np.array([ca, -sa]); fx = nx * Rt[0] + ny * Up[0] + incl[0]; fy = nx * Rt[1] + ny * Up[1] + incl[1]
        k = al[..., None]; s.C[sl] = s.C[sl] * (1 - k) + c * k; s.N[sl] = s.N[sl] * (1 - k) + np.stack([fx, fy], -1) * k; s.A[sl] = np.maximum(s.A[sl], al)
    def galho(s, pts, w0, w1, cor):
        im = Image.new('L', (s.w * SS, s.h * SS)); d = ImageDraw.Draw(im); n = len(pts)
        for i in range(1, n):
            w = (w0 + (w1 - w0) * i / n) * SS; p, q = pts[i - 1], pts[i]; d.line([p[0] * SS, p[1] * SS, q[0] * SS, q[1] * SS], fill=255, width=max(1, round(w))); d.ellipse([q[0] * SS - w / 2, q[1] * SS - w / 2, q[0] * SS + w / 2, q[1] * SS + w / 2], fill=255)
        a = np.asarray(im, np.float32)[..., None] / 255; g = nd.gaussian_filter(a[..., 0], w0 * SS * .3); s.C = s.C * (1 - a) + np.array(cor, np.float32) * (.55 + .7 * g[..., None] ** 2) * a; s.N *= 1 - a; s.A = np.maximum(s.A, a[..., 0])
    def fim(s):
        f = lambda q: (q[::2, ::2] + q[1::2, ::2] + q[::2, 1::2] + q[1::2, 1::2]) / 4; A = f(s.A); C = f(s.C * s.A[..., None]) / np.maximum(A, 1e-3)[..., None]; N = f(s.N * s.A[..., None]) / np.maximum(A, 1e-3)[..., None]; return C, A, N
def curva(x, y, a, L, n, cv):
    p = [(x, y, a)]
    for _ in range(n): x += np.cos(a) * L / n; y += np.sin(a) * L / n; a += cv / n; p.append((x, y, a))
    return p
G1 = (.30, .25, .18)
def folha(T, sps, x, y, a, L, prop, h, s, l, k=1., som=.45, verso=.12, det=1.):
    sp = sps[int(rd(0, len(sps)))]; t1, t2 = rd(-.55, .55), rd(-.35, .35); asp = sp.L[0].shape[1] / sp.L[0].shape[0]; vs = rd() < verso; tom = hsl(h, s * (.62 if vs else 1), l * (1.22 if vs else 1)) * k
    T.poe(sp, x, y, a, L * np.cos(t2), L * asp * prop * np.cos(t1 * 1.3), tom, som, (-np.sin(a) * np.sin(t1) + np.cos(a) * np.sin(t2) * .6, -np.cos(a) * np.sin(t1) - np.sin(a) * np.sin(t2) * .6), det * (.5 if vs else 1), vs, rd() < .5)
def ramo(sps, L, prop, h, s, l, lat=8, ll=215, la=.85, ab=.85, n=1, falha=.06, velha=.02, passo=1, cg=G1, ht=9, dentro=.15):
    T = Tela(512, 512); pr = curva(256, 506, -1.57 + rd(-.06, .06), 405, 18, rd(-.2, .2)); lt = []
    for i in range(lat):
        f = .06 + i / lat * .76; p = pr[int(f * 18)]; sg = 1 if i % 2 else -1; lt.append(curva(p[0], p[1], p[2] + sg * la * rd(.8, 1.2), ll * (1 - max(0, f - .35) * .85) * rd(.78, 1.12), 10, -sg * rd(.3, .8)))
        if rd() < .8: q = lt[-1][int(rd(3, 6))]; z = -sg if rd() < .5 else sg; lt.append(curva(q[0], q[1], q[2] + z * rd(.6, .9), ll * rd(.35, .5), 6, -z * .4))
    F = []
    for i in range(int(46 * dentro)): p = lt[int(rd(0, len(lt)))][int(rd(1, 6))]; F.append((p[0] + rd(-20, 20), p[1] + rd(-20, 20), rd(0, TAU), 1., -5 + rd()))  # miolo escuro
    for g, e0 in [(q, .92) for q in lt] + [(pr, 1.)]:
        for i in range(2 if e0 < 1 else 5, len(g), passo):
            for sg in (-1, 1):
                for _ in range(n):
                    if rd() < falha: continue
                    x, y, a = g[i]; q = g[i - 1]; t = rd(); F.append((x + (q[0] - x) * t, y + (q[1] - y) * t, a + sg * (ab + rd(-.4, .4)) * (1 - .4 * i / len(g)), e0 * rd(.62, 1.18), i + rd(0, 7)))
        x, y, a = g[-1]; F.append((x, y, a + rd(-.2, .2), e0 * .9, 99))
    for g in lt: T.galho(g, 4.2, 1.6, cg)
    T.galho(pr, 7, 2.4, cg); F.sort(key=lambda q: q[4]); N = len(F)
    for i, (x, y, a, e, o) in enumerate(F):
        k = i / N; nova = max(0, k - .82) * 5; LL = L * e * (1 - nova * .25)
        if x + np.cos(a) * LL < 8 or x + np.cos(a) * LL > 504 or y + np.sin(a) * LL < 8: LL *= .55
        hv = (48, 34, 34) if rd() < velha else (h + rd(-ht, ht) - nova * 7, s * rd(.8, 1.2), l * rd(.8, 1.24) * (1 + nova * .22)); folha(T, sps, x, y, a, LL, prop, *hv, k=.46 if o < 0 else .66 + .36 * k)
    return T
def bipinada():  # sibipiruna: folhas de folhinhas miúdas, um galho inteiro por ladrilho
    T = Tela(512, 512); pr = curva(256, 506, -1.57, 330, 14, .2); RQ = []
    for i in range(8):
        p = pr[1 + int(i * 1.6)]; sg = 1 if i % 2 else -1; RQ.append(curva(p[0], p[1], p[2] + sg * rd(.75, 1.15), 205 * rd(.6, 1.15) * (1 - i / 24), 8, -sg * .5))
    for g in RQ: T.galho(g, 4, 1.6, G1)
    T.galho(pr, 7, 2.5, G1); P = []
    for g in RQ + [pr]:
        for i in range(3, len(g)):
            for z in (-1, 1):
                if rd() < .42: P.append((g[i][0], g[i][1], g[i][2] + z * rd(.3, 1.3), 92 * rd(.7, 1.2), i + rd(0, 6)))
        P.append((*g[-1][:2], g[-1][2], 86, 20))
    P.sort(key=lambda q: q[4])
    for j, (x, y, a, L, _) in enumerate(P):
        k = .5 + .56 * j / len(P); dx = x + np.cos(a) * L
        if dx < 10 or dx > 502 or y + np.sin(a) * L < 10: L *= .6
        rq = curva(x, y, a, L, 7, rd(-.7, .7)); h0, l0 = 88 + rd(-7, 8), 25 * rd(.82, 1.2); T.galho(rq, 1.8, 1, (.30, .32, .15))
        for i in range(1, 8):
            for sg in (-1, 1):
                cc = curva(rq[i][0], rq[i][1], rq[i][2] + sg * 1.12, 27 * (1 - (i / 8) ** 2 * .5), 6, -sg * .25); t = rd(-.4, .4)
                for q in range(1, 7):
                    for z in (-1, 1): T.poe(F24[q % 3], cc[q][0], cc[q][1], cc[q][2] + z * 1.25, 7.4, 4.2, hsl(h0 + rd(-3, 3), 31, l0 * rd(.88, 1.12)) * k, .12, (t * .6 * sg, rd(-.15, .25)), .6)
    return T
def palma(lam):  # fronde: ráquis na horizontal, folíolos finos caindo
    T = Tela(1024, 512); m = 256; F = []
    for i in range(118):
        u = i / 118; x = 22 + u * 965; l = 238 * np.sin(min(1, .3 + u * 2.6) * 1.57) * (1 - u ** 5 * .75)
        for sg in (1, -1): F.append((x + rd(-3, 3), m + sg * 3, sg * (1.18 - u * .85) + rd(-.13, .13), l * rd(.82, 1.03), sg, u))
    R.shuffle(F)
    for j, (x, y, a, l, sg, u) in enumerate(F):
        p = curva(x, y, a, l, 5, sg * rd(-.1, .55)); t = (rd(-.3, .3), sg * .45 + rd(-.2, .2)); tom = hsl(rd(84, 98), rd(24, 33), rd(17, 27)) * (.72 + .3 * j / len(F))
        T.poe(lam[j % len(lam)], x, y, (a + p[-1][2]) / 2, l, 12.5 * rd(.8, 1.1), tom, .3, t, .8, 0, sg > 0)
    T.galho([(0, m), (340, m), (700, m), (1012, m)], 11, 2.5, (.42, .42, .24)); return T
def colado(T, sp, x, y, a, L, W, h, s, l, **k): T.poe(sp, x, y, a, L, W, hsl(h, s, l), **k)
med, ber = objeto('grass_medium_01'), objeto('grass_bermuda_01')
TU = [corta(med, *b, preto=1) for b in [(30, 885, 200, 1008), (200, 765, 505, 905), (250, 905, 500, 1008), (590, 885, 790, 1008), (595, 765, 800, 875)]]
BE = [corta(ber, *b, preto=1) for b in [(370, 25, 480, 322), (50, 420, 190, 556), (290, 410, 430, 552), (535, 360, 735, 556), (790, 325, 965, 562), (30, 690, 170, 1012), (440, 690, 620, 1015), (690, 680, 880, 1015)]]
LAM = [corta(ber, 935, 595, 952, 1010), corta(ber, 962, 595, 980, 1010)]
def capim():
    T = Tela(512, 512)
    for j in range(17): t = TU[j % 5]; h = rd(150, 230); T.poe(t, 256 + rd(-120, 120), 514, -1.57 + rd(-.12, .12), h, h * t.L[0].shape[1] / t.L[0].shape[0] * .8, hsl(rd(76, 88), 30, rd(20, 30)), .25, (rd(-.3, .3), .2))
    for j in range(34): t = BE[[0, 3, 4, 5, 6, 7][j % 6]]; k = rd(.45, 1); L = 470 * k; x = 256 + rd(-90, 90); T.poe(t, x, 512, -1.57 + (x - 256) / 420 + rd(-.14, .14), L, L * t.L[0].shape[1] / t.L[0].shape[0] * .75, hsl(rd(72, 88) - (6 if k > .85 else 0), 30, rd(22, 36)), .25, (rd(-.4, .4), .25))
    return T
def sama():
    T = Tela(1024, 256); rq = [(8, 128), (340, 126), (700, 131), (1010, 128)]; F = []
    for i in range(52):
        u = i / 52; L = 116 * np.sin(min(1, u * 3.4 + .3) * 1.57) * (1 - u ** 1.8 * .9)
        for sg in (-1, 1): F.append((14 + u * 980, 128, sg * (1.38 - u * .4) + rd(-.08, .08), L * rd(.9, 1.06), sg))
    R.shuffle(F)
    for j, (x, y, a, L, sg) in enumerate(F): folha(T, F24, x, y, a, L, .27, rd(86, 98), 34, rd(21, 29), .72 + .3 * j / len(F), .3, .04)
    T.galho(rq, 5, 2, (.33, .30, .15)); return T
def acicula():  # araucária
    T = Tela(512, 512); p0 = curva(256, 506, -1.57, 430, 26, .1); RR = [p0]
    for i in range(13): p = p0[2 + int(i * 1.7)]; sg = 1 if i % 2 else -1; RR.append(curva(p[0], p[1], p[2] + sg * .95, 220 * (1 - i / 22), 20, -sg * .6))
    for g in RR[::-1]:
        T.galho(g, 8, 4, (.2, .17, .12))
        for i, (x, y, a) in enumerate(g):
            for sg in (-1, 1):
                for _ in range(3): T.poe(LAM[0], x, y, a + sg * rd(.5, 1.3), 32, 5.5, hsl(rd(96, 112), 24, rd(15, 25)), .25, (rd(-.4, .4), rd(-.2, .4)), .5)
    return T
def euc():
    T = Tela(512, 512); c0 = curva(256, 500, -1.57, 420, 14, .3); RR = [c0]
    for i in range(10): p = c0[2 + i]; sg = 1 if i % 2 else -1; RR.append(curva(p[0], p[1], p[2] + sg * .8, 190 * rd(.7, 1.2), 8, sg * .7))
    for g in RR: T.galho(g, 3.5, 1.4, (.5, .36, .26))
    F = [p for g in RR for i, p in enumerate(g) if i for _ in range(3)]; R.shuffle(F)
    for i, (x, y, a) in enumerate(F):
        A = a + rd(-1, 1); L = 74 * rd(.7, 1.2)
        if not 10 < x + np.cos(A) * L < 502 or y + np.sin(A) * L < 10: L *= .5
        folha(T, F24, x, y, A, L, .3, rd(94, 112), 17, rd(24, 33), .65 + .4 * i / len(F))
    return T
TILES = [
    ((0, 0), lambda: ramo(F24, 62, .6, 92, 33, 23, lat=8, falha=.2)), ((1, 0), lambda: ramo(F04, 92, .85, 84, 33, 26, lat=6, falha=.38)), ((2, 0), lambda: ramo(F04, 46, .66, 96, 32, 21, lat=11, n=2, passo=1, ht=6)),
    ((3, 0), bipinada), ((0, 1), euc), ((1, 1), acicula), ((2, 1), lambda: palma(LAM)), ((0, 2.5), sama), ((3, 2), lambda: ramo(F24, 48, .75, 90, 32, 25, lat=8, ll=190)), ((1, 3), lambda: ramo(F24, 34, .68, 94, 32, 23, lat=13, ll=225, n=2)), ((2, 3), capim)]
C = np.zeros((2048, 2048, 4), np.float32); N = np.full((2048, 2048, 2), .5, np.float32)
for (x, y), f in TILES:
    c, a, n = f().fim(); h, w = a.shape; b = 3; a[:, :b] = 0; a[:, -b:] = 0; a[:b] = 0; X, Y = int(x * 512), int(y * 512); l = 1 / np.sqrt((n ** 2).sum(-1) + 1)
    C[Y:Y + h, X:X + w] = np.dstack([c, a]); N[Y:Y + h, X:X + w] = np.where(a[..., None] > .02, n * l[..., None] * .5 + .5, .5); print((x, y), 'cobertura %.2f' % (a > .5).mean(), 'cor', (c[a > .5].mean(0) * 255).round(), flush=True)
u8 = lambda q: np.clip(q * 255 + .5, 0, 255).astype(np.uint8)
Image.fromarray(u8(C), 'RGBA').save(f'{out}/folhas.webp', quality=82, alpha_quality=80, method=6); Image.fromarray(u8(np.vstack([N[..., 0], N[..., 1]])), 'L').resize((1024, 2048), Image.BOX).save(f'{out}/folhasn.webp', quality=80, method=6)
