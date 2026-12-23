# Terraplenagem: aplaina em game/data/height.bin o chão das construções rurais que ficavam com um canto enterrado no morro, e acerta a altura do piso delas nas quadras.
# Rua, rio e construção que não precisa ficam como estão; a encosta sai delas com INC de subida por metro. Roda depois de barranco.py e das quadras prontas; depois dele, node pipeline/quadras.mjs. Repetir não muda quase nada, porque o chão já está plano.
import json, subprocess, os, numpy as np
from shapely import STRtree
from shapely.geometry import Point, Polygon
from scipy.ndimage import distance_transform_edt, grey_opening
from perfil_ruas import le, grava, rio, D
from barranco import distancias, BEIRA
ENTERRA, FOLGA, INC, ALC, PASSA, PERTO = 1., 3., .6, 44., .12, 12. # canto enterrado a partir do qual aplaina; sobra plana em volta; subida da encosta; até onde ela vai; mudança de chão a partir da qual o piso é acertado; vizinha que entra junto
AQUI = os.path.dirname(os.path.abspath(__file__))

def altura(A, w, x, z): # a mesma conta de H() em world.js
    u, v = (np.asarray(x) - w['X0']) / 4, (np.asarray(z) - w['Z0']) / 4; i, j = np.floor(u).astype(int), np.floor(v).astype(int); a, b = u - i, v - j; p, q, r, t = A[j, i], A[j, i + 1], A[j + 1, i], A[j + 1, i + 1]
    return np.where(a + b < 1, p + (q - p) * a + (r - p) * b, t + (r - t) * (1 - a) + (q - t) * (1 - b))
def piso(hs): # altura da base que o jogo usa e a que a casa quer, como em bairro.py: a diferença é o alt da obra
    lo, hi = min(hs), max(hs); y = max(hs[4] + .19, lo + (hi - lo) * .7 + .12); return y, max(hs[4] + .19, lo + (hi - lo) * .5 + .1)
def rural(nome): return nome.replace('q_', '', 1).startswith(('b_sitio', 'b_resto')) # nos bairros a casa segue o nível da rua: aplainar afundava casa abaixo da calçada
def obras():
    for q in json.load(open(D + '../arv/q/lista.json')):
        if q and rural(q['nome']):
            for n, o in enumerate(q['obras']):
                if not o.get('cola') and o.get('solidos'):
                    a, b = np.array(o['a']), np.array(o['b']); L = np.hypot(*(b - a)); u = (b - a) / L; yield dict(q=q['nome'].replace('q_', '', 1), n=n, a=a, u=u, v=np.array([-u[1], u[0]]), L=L, D=o['D'], alt=o.get('alt') or 0)
def fixas(w): # o que não pode sair do lugar: tudo das quadras de rua, pátio inclusive, e o prédio do mapa que ainda não foi refeito
    feito = []
    for q in json.load(open(D + '../arv/q/lista.json')):
        if not q: continue
        feito += [t[:2] for t in q['tira']]
        if rural(q['nome']): continue
        for o in q['obras']: a, b = np.array(o['a']), np.array(o['b']); L = np.hypot(*(b - a)); u = (b - a) / L; yield dict(a=a, u=u, v=np.array([-u[1], u[0]]), L=L, D=o['D'])
    T = STRtree([Point(t) for t in feito])
    for b in w['bld']:
        if len(T.query(Point(b[3]).buffer(.5))): continue
        c, u = np.array(b[3]), np.array([np.cos(b[4]), np.sin(b[4])]); v = np.array([-u[1], u[0]]); yield dict(a=c - u * b[5] + v * b[6], u=u, v=v, L=2 * b[5], D=2 * b[6])
def cantos(A, w, o): P = np.array([o['a'] + o['u'] * x + o['v'] * z for x, z in ((0, 0), (o['L'], 0), (0, -o['D']), (o['L'], -o['D']), (o['L'] / 2, 0))]); return altura(A, w, P[:, 0], P[:, 1])

def alisa(B, A, preso): # acabamento do que sobrou solto em volta dos platôs: tira morrinho com menos de uns 20 m entre dois pisos e deita o degrau onde a encosta acabava de repente
    solto = ~preso & (distance_transform_edt(abs(B - A) < .1) > 0); solto = ~preso & (distance_transform_edt(~solto) <= 3); solto[:4] = solto[-4:] = solto[:, :4] = solto[:, -4:] = False; O = grey_opening(B, 5); B = np.where(solto & (B - O > .8), O, B); viz = [(1, 0), (-1, 0), (0, 1), (0, -1)]; era = np.maximum(3.4, np.max([abs(np.roll(A, k, (0, 1)) - A) for k in viz], 0) + .4) # morro que já era íngreme continua
    for _ in range(400):
        V = [np.roll(B, k, (0, 1)) for k in viz]; ingreme = solto & (np.max([abs(v - B) for v in V], 0) > era)
        if not ingreme.any(): break
        B = np.where(ingreme, B * .4 + sum(V) * .15, B)
    for _ in range(2): B = np.where(solto & (abs(B - A) > .1), B * .5 + sum(np.roll(B, k, (0, 1)) for k in viz) * .125, B)
    return B
def aplaina(A, w):
    N = w['N']; gx, gz = np.meshgrid(w['X0'] + np.arange(N) * 4., w['Z0'] + np.arange(N) * 4.); beira, _, _ = distancias(w, rio(w)); O = list(obras())
    agua = distance_transform_edt(~rio(w)) * 4 < 8
    def longe(o, q): # distância de cada ponto da malha até a planta da obra
        x, z = gx[q] - o['a'][0], gz[q] - o['a'][1]; s, t = x * o['u'][0] + z * o['u'][1], x * o['v'][0] + z * o['v'][1]; return np.hypot(np.maximum(np.maximum(-s, s - o['L']), 0), np.maximum(np.maximum(t, -o['D'] - t), 0))
    def janela(o, r): c = o['a'] + o['u'] * o['L'] / 2 - o['v'] * o['D'] / 2; R = np.hypot(o['L'], o['D']) / 2 + r; i, j = (c[0] - w['X0']) / 4, (c[1] - w['Z0']) / 4; k = R / 4; return np.s_[max(0, int(j - k)):int(j + k) + 2, max(0, int(i - k)):int(i + k) + 2]
    M = []; preso = (beira <= BEIRA) | agua
    for o in O:
        hs = cantos(A, w, o); o['hs'] = hs; (M if max(hs) - piso(hs)[0] - o['alt'] > ENTERRA else []).append(o)
    planta = {id(o): Polygon([o['a'] + o['u'] * x + o['v'] * z for x, z in ((0, 0), (o['L'], 0), (o['L'], -o['D']), (0, -o['D']))]) for o in O}; T = STRtree([planta[id(o)] for o in O]); n0 = len(M); K = {id(o) for o in M}
    for o in list(M): # a vizinha encostada entra junto, para não sobrar dente entre os dois pisos
        for i in T.query(planta[id(o)].buffer(PERTO)):
            if id(O[i]) not in K: K.add(id(O[i])); M.append(O[i])
    for o in O:
        if id(o) not in K: q = janela(o, 6); preso[q] |= longe(o, q) < 4.5
    for o in fixas(w): q = janela(o, 6); preso[q] |= longe(o, q) < 4.5
    dono = np.full((N, N), 1e9); nivel = np.zeros((N, N)); teto, chao = np.full((N, N), 1e9), np.full((N, N), -1e9); far = np.full((N, N), 1e9)
    for o in M:
        q = janela(o, ALC); d = longe(o, q); dentro = d < .1; s = A[q]; L = float(s[dentro].mean()) if dentro.any() else float(o['hs'][:4].mean()); p = preso[q] & (d < 30); o['lo'], o['hi'] = (s[p] - .7 * d[p]).max(initial=-1e9), (s[p] + .7 * d[p]).min(initial=1e9); o['nivel'] = L
    pares = [(M[i], M[j], planta[id(M[i])].distance(planta[id(M[j])])) for T2 in [STRtree([planta[id(o)] for o in M])] for i in range(len(M)) for j in T2.query(planta[id(M[i])].buffer(20)) if j > i]
    for _ in range(60): # vizinhas perto demais para uma encosta normal aproximam os níveis; a rua manda por último
        for a, b, d in pares:
            e = b['nivel'] - a['nivel']; x = abs(e) - INC * max(0, d - 2) - .3
            if x > 0: p, q = a['L'] * a['D'], b['L'] * b['D']; x = np.sign(e) * x * .7; a['nivel'] += x * q / (p + q); b['nivel'] -= x * p / (p + q)
        for o in M: o['nivel'] = float(np.clip(o['nivel'], o['lo'], o['hi'])) if o['lo'] < o['hi'] else (o['lo'] + o['hi']) / 2
    for o in M:
        q = janela(o, ALC); d = longe(o, q); m = d < dono[q]; m &= d < FOLGA + 1.5; nivel[q] = np.where(m, o['nivel'], nivel[q]); dono[q] = np.where(m, d, dono[q]); e = np.maximum(0, d - FOLGA) * INC; m = d < ALC; teto[q] = np.where(m, np.minimum(teto[q], o['nivel'] + e), teto[q]); chao[q] = np.where(m, np.maximum(chao[q], o['nivel'] - e), chao[q])
    B = np.where(teto >= chao, np.clip(A, chao, teto), (teto + chao) / 2); B = np.where(dono < 1e8, nivel, B); B = np.where(preso, A, B); firme = preso.copy()
    for o in O: q = janela(o, 8); firme[q] |= longe(o, q) < 5.7 # o canto do quadrado de 4 m embaixo da obra também não mexe
    return alisa(B, A, firme), O, n0

if __name__ == '__main__':
    w, A = le(); B, O, M = aplaina(A, w); d = B - A; muda = {}; antes, depois = [], []
    for o in O:
        h = cantos(B, w, o); y, quer = piso(h)
        if abs(h - o['hs']).max() > PASSA: muda.setdefault(o['q'], {})[o['n']] = round(quer - y, 3)
        antes.append(max(o['hs']) - piso(o['hs'])[0] - o['alt']); depois.append(max(h) - y - muda.get(o['q'], {}).get(o['n'], o['alt']))
    antes, depois = np.array(antes), np.array(depois)
    print('aplainadas:', M, ' canto enterrado acima de 1,5 / 2,5 / 4 m:', [int((antes > k).sum()) for k in (1.5, 2.5, 4)], '->', [int((depois > k).sum()) for k in (1.5, 2.5, 4)])
    print('chão mudado mais de 10 cm:', int((abs(d) > .1).sum()), 'pontos; sobe/desce no máximo', round(d.max(), 1), round(d.min(), 1), '; piso acertado em', sum(map(len, muda.values())), 'obras de', len(muda), 'quadras')
    if not os.environ.get('SO_VER'): grava(B); subprocess.run(['node', os.path.join(AQUI, 'piso_quadras.mjs')], input=json.dumps(muda), text=True, check=True)
