# Divide uma rua inteira em quadras de bairro e escreve os q_b_NOME1.py, q_b_NOME2.py ... que o gerador monta.
#   python3 planeja.py ficha NOME ...            ruas com ficha em referencias/ruas
#   python3 planeja.py falta URBANAS.npy MINIMO "Rua a pular" ...      o que ainda não tem quadra: tudo deduzido (- no lugar do .npy: todas as construções)
#   python3 planeja.py rua APELIDO "Nome da rua no mapa" [semente]     rua sem ficha: tudo deduzido
# Corta onde menos casa e lote ficam partidos, de preferência na esquina, em pedaços de até 170 m. Não mexe em arquivo que já existe: apague para refazer.
import sys, os, re, zlib
import numpy as np
from bairro import Bairro, dseg
MAX, MIN = 170, 95
def cortes(b):
    fim = float(b.S[-1]); s = np.arange(0, fim + .01, 1.); custo = np.zeros(len(s)); x = [tuple(f['s'][:2]) for f in b.fichas if f.get('s')]
    for q in b.W.b: # casas perto do eixo
        c = np.array(q[3])
        if b.P[:, 0].min() - 45 < c[0] < b.P[:, 0].max() + 45 and b.P[:, 1].min() - 45 < c[1] < b.P[:, 1].max() + 45 and dseg(c, b.P) < 40: v = [b.so(p)[0] for p in b.W.planta(q)]; x.append((min(v), max(v)))
    for a, z in x: m = (s > a + .3) & (s < z - .3); custo[m] += np.minimum(s[m] - a, z - s[m]) + 1
    for v in b.outras: # na esquina, melhor
        for p in (v['P'][0], v['P'][-1]):
            if dseg(p, b.P) < 9: custo[np.abs(s - b.so(p)[0]) < v['w'] / 2 + 1] -= 6
    r = [0.]
    while fim - r[-1] > MAX:
        n = int(np.ceil((fim - r[-1]) / MAX)); alvo = (fim - r[-1]) / n; m = np.where((s >= r[-1] + min(MIN, alvo * .7)) & (s <= r[-1] + MAX))[0]; r.append(float(s[m[np.argmin(custo[m] + np.abs(s[m] - r[-1] - alvo) * .06)]]))
    return r + [round(fim, 1)]
def faltam(pula=(), urbanas=None, minimo=3, longe=30.): # pedaços de rua com prédio do mapa que nenhuma quadra trocou ainda: [(apelido, pontos, quantos)]
    import json, unicodedata, collections
    from bairro import mundo, JOGO
    W = mundo(); T = np.array([t[:2] for q in json.load(open(JOGO + 'arv/q/lista.json')) if q for t in q['tira']]); B = np.array([b[3] for b in W.b], float)
    I = [i for i, p in enumerate(B) if (urbanas is None or urbanas[i]) and np.hypot(*(T - p).T).min() > 2.5]; V = [(v['n'] or '', v['P']) for v in W.vias]
    G = collections.defaultdict(list); [G[n].append(P) for n, P in V if n]; L = [('', P) for n, P in V if not n]
    for n, Q in G.items(): # emenda os pedaços da mesma rua que se tocam
        while Q:
            P = Q.pop(0); mexeu = 1
            while mexeu:
                mexeu = 0
                for k, R in enumerate(Q):
                    for R_ in (R, R[::-1]):
                        for a, b in ((P, R_), (R_, P)):
                            u, v = a[-1] - a[-2], b[1] - b[0]
                            if np.hypot(*(a[-1] - b[0])) < 1 and u @ v > .5 * np.hypot(*u) * np.hypot(*v): P = np.vstack([a, b[1:]]); mexeu = 1; break
                        if mexeu: break
                    if mexeu: Q.pop(k); break
            L.append((n, P))
    A = np.array([(j, *a, *b) for j, (n, P) in enumerate(L) for a, b in zip(P, P[1:])]); ac = [np.concatenate([[0], np.cumsum(np.hypot(*np.diff(P, axis=0).T))]) for n, P in L]; C = collections.defaultdict(list); k0 = {}
    for i, l in enumerate(A): k0.setdefault(int(l[0]), i)
    for i in I:
        a = A[:, 1:3]; v = A[:, 3:5] - a; l2 = np.maximum((v * v).sum(1), 1e-9); t = np.clip(((B[i] - a) * v).sum(1) / l2, 0, 1); d = np.hypot(*(a + v * t[:, None] - B[i]).T); q = d.argmin(); j = int(A[q, 0])
        if d[q] < longe: C[j].append(ac[j][q - k0[j]] + t[q] * l2[q] ** .5)
    R = []; usados = collections.Counter()
    for j, x in C.items():
        n, P = L[j]; x = sorted(x)
        if n in pula: continue
        for g in np.split(x, np.where(np.diff(x) > 70)[0] + 1):
            if len(g) < minimo: continue
            a, z = max(0, g[0] - 14), min(ac[j][-1], g[-1] + 14)
            if z - a < 24: continue
            p = lambda s: [round(float(np.interp(s, ac[j], P[:, k])), 1) for k in (0, 1)]
            nome = 'd' + (re.sub('[^a-z]', '', unicodedata.normalize('NFD', n.lower().replace('rua ', '').replace('avenida ', '')).encode('ascii', 'ignore').decode()) or 'semnome'); i = usados[nome]; usados[nome] += 1; nome += 'x' + 'abcdefghijklmnopqrstuvwxyz'[i // 26] + 'abcdefghijklmnopqrstuvwxyz'[i % 26]
            R.append((nome, [p(a)] + [[round(float(q[0]), 1), round(float(q[1]), 1)] for q, s in zip(P, ac[j]) if a + 1 < s < z - 1] + [p(z)], len(g)))
    return R
def apelido(n): return 'b_' + re.sub(r'\d+', lambda m: 'abcdefghij'[int(m[0]) % 10], n.replace('_', '')) # sem número no fim: o número diz qual pedaço da mesma rua
def escreve(n, abre, arg):
    b = Bairro('q_' + n, **arg); r = cortes(b); nomes = []
    for i, (a, z) in enumerate(zip(r, r[1:]), 1):
        f = f'q_{n}{i}'; nomes.append(f)
        if not os.path.exists(f + '.py'): open(f + '.py', 'w').write(f'from bairro import *\nB = Bairro(__name__, {abre}, lim=({a:g}, {z:g}), semente={zlib.crc32(f.encode()) % 900 + 1})\nTIRA, OBRAS = B.faz()\n')
    return nomes
if __name__ == '__main__':
    if sys.argv[1] == 'ficha': [print(*escreve(apelido(k), f'ficha={k!r}', dict(ficha=k))) for k in sys.argv[2:]]
    elif sys.argv[1] == 'falta': # falta URBANAS.npy MINIMO "Rua a pular" ...
        for n, P, k in sorted(faltam(sys.argv[4:], np.load(sys.argv[2])[0] if sys.argv[2] != '-' else None, int(sys.argv[3])), key=lambda a: -a[2]): print(*escreve(apelido(n), f'eixo={P!r}', dict(eixo=P)))
    else: print(*escreve(apelido(sys.argv[2]), f'eixo={sys.argv[3]!r}', dict(eixo=sys.argv[3])))
