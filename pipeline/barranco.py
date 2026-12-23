# Abranda o barranco da beira das ruas em game/data/height.bin: build.py volta ao morro em 18 m, seja qual for o corte, e sobrava paredão.
# Só mexe onde o terreno perto da rua é bem mais íngreme que o morro medido. Rua com a sua beira, construção e margem do rio ficam como estão e a encosta sai delas. Roda uma vez, depois de perfil_ruas.py: cada repetição abranda mais um pouco.
import json, math, os, numpy as np
from pyproj import Transformer
from scipy.ndimage import gaussian_filter, map_coordinates
from scipy.spatial import cKDTree
from perfil_ruas import le, grava, rio, D
MINIMA, MAXIMA, SOBRA, BEIRA, ALCANCE, OBRA, RIO = .5, .7, .15, 5., 48., 5., 40.  # subida por metro da encosta: a do morro de verdade mais SOBRA, entre MINIMA e MAXIMA; faixa da rua que não muda; até onde a encosta vai; folga em volta de construção; folga da água
FORA = ('footway', 'path', 'steps', 'pedestrian')

def rampa(w): # inclinação do morro no levantamento do Estado, sem os cortes pequenos
    N = w['N']; R = np.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'raw/relevo.npz')); A = np.cumsum(R['longe'].astype(np.int32), axis=1) / 20.; o = R['lo']
    x, z = np.meshgrid(w['X0'] + np.arange(N) * 4., w['Z0'] + np.arange(N) * 4.); LAT = -28.3266 # a mesma projeção de dem.py
    e, n = Transformer.from_crs(4326, 31982, always_xy=True).transform(-49.1761 + x / (111320 * math.cos(math.radians(LAT)) * 1.0011), LAT - z / 110860)
    h = gaussian_filter(map_coordinates(A, [(o[1] - n) / o[2] - .5, (e - o[0]) / o[2] - .5], order=1, mode='nearest'), 3); return np.clip(np.hypot(*np.gradient(h, 4)) + SOBRA, MINIMA, MAXIMA)
def distancias(w, agua): # de cada ponto da malha até a beira da rua, e quais pontos são de construção ou de rio
    N = w['N']; eu, ev = w['X0'], w['Z0']; gx, gz = np.meshgrid(eu + np.arange(N) * 4., ev + np.arange(N) * 4.); G = np.c_[gx.ravel(), gz.ravel()]; beira = np.full(N * N, 99.)
    por = {}
    for r in w['roads']:
        if r[0] in FORA: continue
        p = np.array(r[6], float).reshape(-1, 2)
        por.setdefault(r[1] / 2, []).extend(a + (b - a) * t for a, b in zip(p, p[1:]) for t in np.linspace(0, 1, max(2, int(np.hypot(*(b - a))) + 1)))
    for hw, p in por.items(): beira = np.minimum(beira, cKDTree(np.array(p)).query(G, distance_upper_bound=ALCANCE + 12, workers=-1)[0] - hw)
    obra = np.zeros((N, N), bool)
    def ret(x, z, c, s, hx, hz): # retângulo com folga
        R = np.hypot(hx, hz) + OBRA; i0, i1 = int((x - R - eu) // 4), int((x + R - eu) // 4) + 2; j0, j1 = int((z - R - ev) // 4), int((z + R - ev) // 4) + 2; q = np.s_[max(j0, 0):max(j1, 0), max(i0, 0):max(i1, 0)]
        u, v = gx[q] - x, gz[q] - z; obra[q] |= (abs(u * c + v * s) < hx + OBRA) & (abs(-u * s + v * c) < hz + OBRA)
    for b in w['bld']:
        (x, z), a, hx, hz = b[3], b[4], b[5], b[6]; ret(x, z, np.cos(a), np.sin(a), hx, hz)
    for q in json.load(open(D + '../arv/q/lista.json')):
        for o in (q or {}).get('obras', []):
            a, b = np.array(o['a']), np.array(o['b']); L = np.hypot(*(b - a)); u = (b - a) / L; c = (a + b) / 2 + np.array([u[1], -u[0]]) * o['D'] / 2; ret(*c, *u, L / 2, o['D'] / 2)
    molhado = cKDTree(G[agua.ravel()]).query(G, distance_upper_bound=RIO, workers=-1)[0] < RIO
    return beira.reshape(N, N), obra, molhado.reshape(N, N)

def abranda(A, inc, beira, obra, molhado):
    borda = np.ones(A.shape, bool); borda[2:-2, 2:-2] = False; preso = ((beira <= BEIRA) | obra | molhado) & ~borda; livre = ~preso & ~borda & (beira < ALCANCE); alto = np.where(preso & (beira < ALCANCE), A, 1e9); baixo = np.where(alto < 1e8, A, -1e9); viz = [(a, b, 4 * np.hypot(a, b)) for a in (-1, 0, 1) for b in (-1, 0, 1) if a or b] + [(a, b, 4 * np.hypot(a, b)) for a, b in ((1, 2), (2, 1), (-1, 2), (-2, 1), (1, -2), (2, -1), (-1, -2), (-2, -1))]
    for _ in range(int(ALCANCE / 4) + 2): # teto e piso que cada ponto preso deixa em volta de si
        a0, b0 = alto, baixo
        for j, i, d in viz: alto = np.minimum(alto, np.roll(a0, (j, i), (0, 1)) + d * inc); baixo = np.maximum(baixo, np.roll(b0, (j, i), (0, 1)) - d * inc)
        alto[borda] = 1e9; baixo[borda] = -1e9 # np.roll dá a volta no mapa
    alvo = np.where(alto >= baixo, np.clip(A, baixo, alto), (alto + baixo) / 2); some = np.clip((ALCANCE - beira) / 12, 0, 1)
    B = np.where(livre, A + (alvo - A) * some, A); m = livre & (abs(B - A) > .05); perto = m.copy() # arredonda a quina em cima e embaixo da encosta
    for j, i, _ in viz[:8]: perto |= np.roll(m, (j, i), (0, 1))
    perto &= livre
    for _ in range(3): B = np.where(perto, B * .5 + (np.roll(B, 1, 0) + np.roll(B, -1, 0) + np.roll(B, 1, 1) + np.roll(B, -1, 1)) * .125, B)
    return B

if __name__ == '__main__':
    w, A = le(); B = abranda(A, rampa(w), *distancias(w, rio(w))); d = B - A
    print('pontos mudados mais de 10 cm:', int((abs(d) > .1).sum()), ' mais de 1 m:', int((abs(d) > 1).sum()), ' sobe/desce no máximo:', round(d.max(), 2), round(d.min(), 2)); grava(B)
