# Pombo doméstico (33 cm, 66 cm de asa a asa), modelado por seções no Blender e pintado por código. Frente em +Z, pé em y = 0.
# Uso: python pombo.py PASTA_TEMP saida.bin   (precisa de bpy, numpy e pillow, e de saida.py e leve.py, que ficam com os scripts da praça)
# Uma malha só com a asa fechada e a aberta: o jogo esconde a que não está em uso. Cor de vértice: R oclusão, G peso (pescoço, envergadura ou cauda), B peça / 8:
# 0 corpo, 1 cabeça e pescoço, 2 asa fechada, 3 asa aberta, 4 perna, 5 cauda, 6 bico e olho
import sys, os, math, subprocess, numpy as np
from PIL import Image, ImageFilter
tex, out = sys.argv[1:3]; os.makedirs(tex, exist_ok=True); SC = os.environ.get('SCRIPTS', '/mnt/project-files/gta-sao-ludgero/praca/scripts'); sys.path.insert(0, SC)
from saida import *
N = 1024; R = np.random.default_rng(5); TAU = 2 * math.pi
# ---------- atlas: cada peça tem um retângulo (u0,v0,u1,v1), v para baixo ----------
RC = dict(corpo=(0, 0, 1, .40), asa=(0, .41, .60, .66), cob=(.61, .41, 1, .66), rem=(0, .67, .50, .79), sec=(0, .80, .50, .90), cau=(.51, .67, 1, .79), pe=(.51, .80, .75, .90), bico=(.76, .80, .87, .90), olho=(.88, .80, 1, .90), cera=(0, .91, .2, 1))
def px(n): a, b, c, d = [int(round(q * N)) for q in RC[n]]; return a, b, c, d
def grade(n): a, b, c, d = px(n); y, x = np.mgrid[0:d - b, 0:c - a]; return (x + .5) / (c - a), (y + .5) / (d - b)
cor = np.zeros((N, N, 3)); alt = np.zeros((N, N)); rug = np.full((N, N), .75)
def poe(n, c, h, r=.75): a, b, e, d = px(n); cor[b:d, a:e] = np.clip(c, 0, 1); alt[b:d, a:e] = h; rug[b:d, a:e] = r
def ru(w, h, s, k=0): # ruído macio
    q = np.random.default_rng(k).random((max(2, int(h / s)) + 2, max(2, int(w / s)) + 2)); return np.asarray(Image.fromarray((q * 255).astype(np.uint8)).resize((w, h), Image.BICUBIC), float) / 255
mix = lambda a, b, t: np.asarray(a) * (1 - t[..., None]) + np.asarray(b) * t[..., None]; ss = lambda a, b, x: (lambda t: t * t * (3 - 2 * t))(np.clip((x - a) / (b - a), 0, 1))
CZ = (.56, .60, .66); ESC = (.25, .27, .32); BAR = (.10, .10, .125); CLA = (.76, .78, .82)
def escamas(u, v, nu, nv): # penas imbricadas apontando para v crescente: devolve altura e borda
    j = np.floor(v * nv); f = v * nv - j; H = np.zeros_like(u); B = np.zeros_like(u)
    for d in (1, 0): # a fiada da frente cobre a de trás
        J = j - d; ff = f + d; x = u * nu + (J % 2) * .5; fx = (x - np.floor(x)) - .5; e = 1.55 - (fx * 2) ** 2 * .75; dentro = ff < e; h = .35 + .65 * np.clip(ff / 1.55, 0, 1) * (1 - .35 * (fx * 2) ** 2); H = np.where(dentro, h, H); B = np.where(dentro, ss(.30, .0, e - ff), B)
    return H, B
# corpo: u em volta (0 barriga, .5 costas), v da cauda (0) à testa (1)
u, v = grade('corpo'); h_, w_ = u.shape; costas = .5 - .5 * np.cos(u * TAU); H, B = escamas(u, 1 - v, 34, 30); c = mix(CZ, (.60, .64, .70), ru(w_, h_, 60, 1)); c = mix(c, CLA, ss(.10, .30, v) * ss(.42, .2, v) * ss(.55, .9, costas)) # mancha clara do uropígio
c = mix(c, (.25, .275, .33), ss(.52, .66, v)); c = mix(c, (.36, .39, .46), ss(.88, .95, v)); c = c * (1 - .20 * B[..., None] * (1 - ss(.7, .85, v))[..., None]) * (.90 + .2 * ru(w_, h_, 9, 2))[..., None] * (.94 + .12 * ru(w_, h_, 2.5, 3))[..., None]; poe('corpo', c, H * (1 - .75 * ss(.62, .8, v)), .72)
# asa fechada: u do ombro (0) à ponta (1), v de cima (0) para baixo (1)
u, v = grade('asa'); h_, w_ = u.shape; H, B = escamas(v + .1 * u, u * 1.0, 13, 17); lo = u > .47 + .10 * np.sin(v * 3); n = 11; q = v * n + (u - .5) * 3.2; f = q - np.floor(q); hl = .35 + .6 * f; bl = ss(.85, 1, f) + ss(.10, .0, f) * .6; H = np.where(lo, hl, H); B = np.where(lo, bl, B); c = mix((.62, .65, .70), (.66, .69, .74), ru(w_, h_, 50, 4))
for a, b in ((.40, .47), (.56, .635)): t = u + .10 * (v - .5) ** 2 - .05 * v + .012 * (ru(w_, h_, 10, 5) - .5); c = mix(c, BAR, ss(a - .012, a + .012, t) * ss(b + .012, b - .012, t) * ss(.02, .12, v) * (.92))
c = mix(c, ESC, ss(.70, .80, u + .05 * v)); c = c * (1 - .30 * np.clip(B, 0, 1)[..., None]) * (.90 + .2 * ru(w_, h_, 8, 6))[..., None] * (.94 + .12 * ru(w_, h_, 2.5, 7))[..., None]; poe('asa', c, H, .7)
# coberteiras da asa aberta: u do ombro para a ponta, v do bordo de ataque para trás
u, v = grade('cob'); h_, w_ = u.shape; H, B = escamas(u, v, 22, 9); c = mix((.60, .63, .68), (.65, .68, .73), ru(w_, h_, 40, 8)); c = mix(c, (.42, .45, .51), ss(.55, .95, u)); c = mix(c, BAR, ss(.62, .66, v) * ss(.86, .82, v) * ss(.62, .52, u) * .9); c = c * (1 - .25 * B[..., None]) * (.9 + .2 * ru(w_, h_, 8, 9))[..., None]; poe('cob', c, H, .7)
def pena(n, base, ponta, faixa=None, s=0): # u da raiz (0) à ponta (1), v de lado a lado, raque no meio
    u, v = grade(n); h_, w_ = u.shape; d = v - .46; c = mix(base, ponta, ss(.25, .8, u)); c = c * (.93 + .14 * (np.sin((u * 90 + np.abs(d) * 34)) * .5 + .5) * .5 + .05 * ru(w_, h_, 3, s))[..., None] * (1 - .22 * ss(.30, .5, np.abs(d)))[..., None]
    if faixa: c = mix(c, faixa[2], ss(faixa[0] - .02, faixa[0] + .02, u) * ss(faixa[1] + .02, faixa[1] - .02, u))
    r = ss(.035, .012, np.abs(d)); c = mix(c, np.array(ponta) * 1.25 + .05, r * .6); poe(n, c, .4 + .35 * (1 - np.abs(d) * 2) + .5 * r + .06 * np.sin(u * 180 + np.abs(d) * 60), .62)
pena('rem', (.50, .53, .58), (.24, .255, .30), None, 11); pena('sec', (.60, .63, .68), (.52, .55, .60), (.62, .88, BAR), 12); pena('cau', (.44, .47, .53), (.40, .43, .49), (.74, .93, BAR), 13)
u, v = grade('pe'); an = np.sin(u * 70) * .5 + .5; poe('pe', mix((.46, .15, .15), (.60, .27, .25), an * .5 + .3 * ru(u.shape[1], u.shape[0], 6, 14)), an, .55)
u, v = grade('bico'); poe('bico', mix((.13, .13, .15), (.24, .23, .24), u), .5 + 0 * u, .4)
u, v = grade('olho'); r = v; c = np.where((r < .42)[..., None], (.015, .012, .012), np.where((r < .82)[..., None], (.80, .30, .06), (.34, .33, .36))); poe('olho', c, .5 + 0 * u, .12); a, b, e, d = px('olho'); rug[b:d, a:e] = np.where(r < .82, .08, .7)
u, v = grade('cera'); poe('cera', np.array((.86, .85, .84)) * (.85 + .15 * ru(u.shape[1], u.shape[0], 5, 15))[..., None], .5 + 0 * u, .8)
gx = np.roll(alt, -1, 1) - np.roll(alt, 1, 1); gy = np.roll(alt, -1, 0) - np.roll(alt, 1, 0); k = 1.6; nn = np.stack([-gx * k, gy * k, np.ones_like(gx)], -1); nn /= np.linalg.norm(nn, axis=-1, keepdims=True)
Image.fromarray((cor * 255).astype(np.uint8)).save(f'{tex}/pombo_cor.png'); Image.fromarray(((nn * .5 + .5) * 255).astype(np.uint8)).save(f'{tex}/pombo_nor.png'); oc = np.clip(.62 + .55 * alt, 0, 1); Image.fromarray((np.stack([oc, rug, 0 * oc], -1) * 255).astype(np.uint8)).save(f'{tex}/pombo_orm.png')
# ---------- malha ----------
def cr(P, n): # Catmull-Rom centrípeta simples
    P = np.array(P, float); P = np.vstack([2 * P[0] - P[1], P, 2 * P[-1] - P[-2]]); o = []
    for t in np.linspace(0, len(P) - 3, n): i = min(int(t), len(P) - 4); f = t - i; a, b, c, d = P[i:i + 4]; o.append(.5 * (2 * b + (c - a) * f + (2 * a - 5 * b + 4 * c - d) * f * f + (3 * b - a - 3 * c + d) * f ** 3))
    return np.array(o)
class M:
    def __init__(s): s.V, s.U, s.C, s.T = [], [], [], []
    def poe(s, V, U, C, F, r):
        a, b, c, d = RC[r]; e = 2.5 / N; k = sum(len(q) for q in s.V); U = np.clip(np.asarray(U, float), 0, 1); s.V.append(np.asarray(V, float)); s.U.append(np.stack([a + e + U[:, 0] * (c - a - 2 * e), 1 - (b + e + U[:, 1] * (d - b - 2 * e))], 1)); s.C.append(np.asarray(C, float)); s.T += [tuple(int(i) + k for i in f) for f in F]
    def tubo(s, P, n, r, peca, peso=lambda t: 0, oc=lambda a, t: 1, uv=None, achata=None): # P = [(x,y,z,rx,ry)]
        P = np.array(P, float); L = np.linalg.norm(np.diff(P[:, :3], axis=0), axis=1); t = np.concatenate([[0], np.cumsum(L)]) / L.sum(); V, U, C = [], [], []; ant = None
        for i, p in enumerate(P):
            g = P[min(i + 1, len(P) - 1), :3] - P[max(i - 1, 0), :3]; g /= np.linalg.norm(g); X = np.cross((0, 1, 0) if abs(g[1]) < .95 else (0, 0, 1), g); X /= np.linalg.norm(X); X = -X if (ant is not None and X @ ant < 0) else X; ant = X; Y = np.cross(g, X)
            for j in range(n + 1): a = j / n * TAU; cx, cy = math.sin(a), -math.cos(a); V.append(p[:3] + X * cx * p[3] + Y * cy * p[4]); U.append((j / n, t[i]) if uv is None else uv(j / n, t[i])); C.append((oc(a, t[i]), peso(t[i]), peca(t[i]) if callable(peca) else peca))
        m = n + 1; F = [(i * m + j, i * m + j + 1, (i + 1) * m + j + 1, (i + 1) * m + j) for i in range(len(P) - 1) for j in range(n)]; s.poe(V, U, C, F, r)
    def folha(s, G, U, C, r): # grade [a][b] de pontos
        G = np.array(G, float); a, b = G.shape[:2]; F = [(i * b + j, i * b + j + 1, (i + 1) * b + j + 1, (i + 1) * b + j) for i in range(a - 1) for j in range(b - 1)]; s.poe(G.reshape(-1, 3), np.array(U, float).reshape(-1, 2), np.array(C, float).reshape(-1, 3), F, r)
    def grava(s, nome, mat):
        V = np.vstack(s.V); U = np.vstack(s.U); C = np.vstack(s.C); C[:, 2] = C[:, 2] * 32 / 255; T = [t for f in s.T for t in ((f[0], f[1], f[2]), (f[0], f[2], f[3]))]; T = np.array([t for t in T if np.linalg.norm(np.cross(V[t[1]] - V[t[0]], V[t[2]] - V[t[0]])) > 1e-10])
        n = np.zeros_like(V); f = np.cross(V[T[:, 1]] - V[T[:, 0]], V[T[:, 2]] - V[T[:, 0]]); [np.add.at(n, T[:, i], f) for i in range(3)]; ch = {} # normal soldada por posição e peça, para não abrir emenda
        for i, (p, c) in enumerate(zip(np.round(V * 2e4).astype(int), C)): ch.setdefault((*p, round(c[2] * 99)), []).append(i)
        for L in ch.values(): n[L] = n[L].sum(0)
        n /= np.linalg.norm(n, axis=1, keepdims=True) + 1e-12; Z = lambda q: np.stack([q[:, 0], -q[:, 2], q[:, 1]], 1); malha(nome, Z(V), Z(n), U, C, T, mat); print(nome, len(T), len(V))
# seções do corpo, da cauda à testa: z, y, meia largura, meia altura
SE = [(-.108, .110, .004, .003), (-.098, .110, .015, .011), (-.078, .112, .027, .021), (-.050, .117, .040, .035), (-.018, .125, .0495, .0465), (.014, .133, .0535, .0525), (.042, .146, .0495, .0510), (.062, .166, .0365, .0400), (.071, .188, .0262, .0290), (.0755, .207, .0212, .0232), (.081, .222, .0198, .0208), (.091, .2335, .0188, .0188), (.102, .2375, .0155, .0158), (.111, .2365, .0105, .0115), (.1175, .2345, .0055, .0065), (.119, .2342, .001, .001)]
S_ = cr(SE, 200)
def secao(z): i = int(np.argmin(np.abs(S_[:130, 0] - z))); return S_[i]
def pombo(q):
    o = M(); nb, na = (34, 22) if q else (13, 9); P = [(0, p[1], p[0], p[2], p[3]) for p in cr(SE, nb)]
    pes = lambda t: float(ss(.46, .74, np.array(t))); o.tubo(P, na, 'corpo', lambda t: 1 if t > .52 else 0, pes, lambda a, t: .62 + .38 * (.5 - .5 * math.cos(a)) if t < .6 else .95 - .15 * math.cos(a))
    # bico em duas peças, cera e olho
    for dy, l, r in ((0, .027, .0042), (-.0032, .0245, .0032)): o.tubo([(0, .2352 + dy, .1125, r * 1.1, r), (0, .2335 + dy, .1125 + l * .45, r * .82, r * .8), (0, .2305 + dy, .1125 + l * .82, r * .5, r * .55), (0, .2275 + dy - (.0012 if dy == 0 else 0), .1125 + l, .0004, .0005)], 8 if q else 4, 'bico', 6, lambda t: 1)
    if q:
        for s in (-1, 1): o.tubo([(s * .0022, .2375, .1155, .0005, .0004), (s * .0026, .2392, .119, .0026, .0022), (s * .0024, .2382, .124, .0021, .0017), (s * .0014, .2362, .1275, .0003, .0003)], 7, 'cera', 6, lambda t: 1)
    for s in (-1, 1): # globo do olho encaixado na cabeça
        n, m = (12, 6) if q else (6, 2); r = .0052; c = np.array((s * .0146, .2392, .1025)); d = np.array((s * .93, .06, .36)); d /= np.linalg.norm(d); X = np.cross((0, 1, 0), d); X /= np.linalg.norm(X); Y = np.cross(d, X); o.folha([[c + r * (d * math.cos(b) * .8 + (X * math.cos(a) + Y * math.sin(a)) * math.sin(b)) for a in np.linspace(0, TAU, n + 1)] for b in np.linspace(.0, 1.5, m + 1)], [[(a, b) for a in np.linspace(0, 1, n + 1)] for b in np.linspace(0, 1, m + 1)], [[(1, 1, 6)] * (n + 1)] * (m + 1), 'olho')
    # asa fechada: concha encostada no corpo, com espessura na borda de baixo
    ns, nt = (18, 8) if q else (6, 3)
    for s in (-1, 1):
        G, U, C = [], [], []
        for i in range(ns + 1):
            a = i / ns; z = .060 - .232 * a; z0 = max(z, -.090); b = secao(z0); yc = b[1] + (.014 - .012 * a) - max(0, -.09 - z) * .16; al = .040 * math.sin(math.pi * min(1, a * 1.25 + .16)) ** .7 * (1 - a) ** .28 + .0035; l, u_, k = [], [], []
            for j in range(nt + 1):
                t = j / nt; y = yc + al * (1 - 2 * t); w = max(0, 1 - ((y - b[1]) / (b[3] + .004)) ** 2) ** .5; larg = b[2] * w * max(.20, 1 - max(0, -.05 - z) * 5.2) + .0055; bo = math.sin(math.pi * t) ** .5; x = max(larg, .010 + .010 * (1 - a) * bo) + .0045 * bo - (.006 if j in (0, nt) else 0) - (.012 * max(0, 1 - a * 9)); l.append((s * x, y, z)); u_.append((a, t)); k.append((.7 + .3 * bo, a, 2))
            G.append(l[::s]); U.append(u_[::s]); C.append(k[::s])
        o.folha(G, U, C, 'asa')
        for k in range(4 if q else 1): # pontas das primárias cruzando sobre a cauda
            z0, y0 = -.125 - k * .008, .1155 + k * .0022; pena(o, (s * (.021 - k * .002), y0, z0), (s * (.006 + k * .004), y0 - .012, z0 - .066 - .004 * k), .017, (0, 1, 0), 'rem', 2, lambda t: 1, 3 if q else 1, s)
    # cauda: doze penas em leque fechado
    nc = 12 if q else 5
    for i in range(nc): f = i / (nc - 1) * 2 - 1; pena(o, (f * .012, .111 - abs(f) * .004, -.088), (f * .026, .094 - abs(f) * .005 - (i % 2) * .0012, -.205 + abs(f) * .010), .030 if q else .034, (f * .25, 1, 0), 'cau', 5, lambda t: t, 5 if q else 1, 1)
    # asa aberta: coberteiras em chapa curva e 20 penas de voo
    if True:
        for s in (-1, 1):
            nx, nz = (14, 5) if q else (5, 2); fr = lambda a: .050 + .030 * math.sin(math.pi * min(1, a * 1.5)) - .075 * max(0, a - .55) ** 1.35 * 1.6; X = lambda a: .026 + a * .232; G, U, C = [], [], []
            for i in range(nx + 1):
                a = i / nx; cd = .072 * (1 - .62 * a ** 1.6); l, u_, k = [], [], []
                for j in range(nz + 1): t = j / nz; l.append((s * X(a), .150 + .009 * math.sin(math.pi * min(1, t * 1.25 + .05)) * (1 - .6 * a), fr(a) - cd * t)); u_.append((a, t)); k.append((1, X(a) / .34, 3))
                G.append(l[::-s]); U.append(u_[::-s]); C.append(k[::-s])
            o.folha(G, U, C, 'cob'); ps = lambda t: 0
            ne = 10 if q else 4
            for i in range(ne): # secundárias
                a = .02 + (i + .5) / ne * .50; x = X(a); w = .0225 * 10 / ne * .8; pena(o, (s * x, .1515 - i * .0002, fr(a) - .040), (s * (x + .010 + .012 * a), .147, fr(a) - .040 - .100 - .006 * math.sin(a * 9)), w, (0, 1, 0), 'sec', 3, None, 4 if q else 1, s)
            for i in range(ne): # primárias: a de fora quase segue o braço
                f = (i + .5) / ne; a = .54 + .46 * f; x = X(a); an = math.radians(8 + 66 * f ** 1.15); L = .118 + .022 * math.sin(math.pi * min(1, f * 1.1)); z = fr(a) - .020 * (1 - f) - .008; pena(o, (s * x, .1512 - i * .0003, z), (s * (x + math.sin(an) * L), .149 + .004 * f, z - math.cos(an) * L), .0235 * (1.6 if not q else 1) * (1 - .25 * f), (0, 1, 0), 'rem', 3, None, 4 if q else 1, s)
    # pernas: coxa emplumada, tarso e quatro dedos com unha
    for s in (-1, 1):
        n = 8 if q else 4; o.tubo([(s * .020, .100, -.004, .015, .018), (s * .021, .080, -.010, .0125, .0145), (s * .021, .062, -.016, .0070, .0080), (s * .021, .055, -.018, .0035, .0035)], n, 'corpo', 4, lambda t: 0, lambda a, t: .62, lambda a, t: (a * .3 + .35, .30 - t * .1)); o.tubo([(s * .021, .059, -.0175, .0034, .0036), (s * .0212, .035, -.0105, .0027, .0031), (s * .0215, .010, -.0035, .0029, .0033), (s * .0215, .003, -.001, .0026, .0022)], 7 if q else 3, 'pe', 4, lambda t: 0, lambda a, t: .85, lambda a, t: (t, a))
        for an, L in ((0, .031), (.62, .026), (-.55, .025), (math.pi, .017)):
            d = np.array((math.sin(an * s), 0, math.cos(an))); p = np.array((s * .0215, .0042, -.002)); o.tubo([(*(p + d * L * t + (0, h, 0)), r, r) for t, h, r in (((0, 0, .0026), (.35, .0006, .0023), (.7, -.0012, .0019), (.86, -.0010, .0013), (1.06, -.0036, .0003)) if q else ((0, 0, .0026), (1, -.003, .0008)))], 6 if q else 3, 'pe', 4, lambda t: 0, lambda a, t: .8, lambda a, t: (t * .8, a))
    return o
def pena(o, a, b, w, cima, r, peca, peso, n, s): # pena curva: raiz estreita, ponta redonda, leve calha
    a, b = np.array(a, float), np.array(b, float); d = b - a; L = np.linalg.norm(d); d /= L; X = np.cross(np.array(cima, float), d); X /= np.linalg.norm(X); Y = np.cross(d, X); G, U, C = [], [], []; T = list(np.linspace(0, .8, max(2, n))) + ([.93, 1.] if n > 2 else [1.])
    for t in T:
        e = w * .5 * min(1, .42 + t * 2.2) * (1 if t < .82 else math.sqrt(max(.02, 1 - ((t - .8) / .205) ** 2)) if n > 2 else .55); p = a + d * L * t + Y * (-.004 * t * t); l = [p + X * e * k * (.86 if k < 0 else 1) - Y * e * .16 * k * k for k in (-1, 0, 1)]; G.append(l); U.append([(t, .0), (t, .46), (t, 1.)]); C.append([(.82 + .18 * t, (abs(q[0]) / .34 if peso is None else peso(t)), peca) for q in l])
    o.folha(G, U, C, r)
bpy.ops.wm.read_factory_settings(use_empty=True); MA = material(tex, 'pombo', 'pombo_cor.png', 'pombo_nor.png', 'pombo_orm.png', 0)
for nome, q in (('pombo_perto', 1), ('pombo_medio', 0)): pombo(q).grava(nome, MA)
p = f'{tex}/pombo.glb'; exporta(p, 84); subprocess.run([sys.executable, f'{SC}/leve.py', p], check=True); os.replace(p, out); print(os.path.getsize(out))
