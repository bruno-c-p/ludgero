"""Faz game/gente/musculo/<corpo>.bin: para onde cada ponto do corpo vai quando a pessoa ganha músculo.

Começa com quantos trechos da malha de gente.bin são corpo e, de cada um, o primeiro ponto e quantos são. Depois vêm 16 bytes por ponto,
que tomam o lugar das expressões do rosto, que no corpo não existem: o quanto ele anda (x, y, z, de -127 a 127, em ALCANCE metros) e um
zero, quanto a normal dele muda (x, y, z) e outro zero, e oito zeros. O jogo multiplica tudo pela forma de quem treina
(blood/jogo/treino.blood): 1 é o mais forte, e abaixo de zero a mesma conta afina o corpo. Cabeça, mãos e pés não mudam.

Uso: python3 pipeline/musculo.py   (precisa de numpy e scipy; depois, node pipeline/blood/versao.mjs)
"""
import gzip, json, struct
from pathlib import Path
import numpy as np
from scipy.sparse import coo_matrix
from scipy.spatial import cKDTree

GENTE = Path(__file__).resolve().parent.parent / 'game/gente'
ALCANCE = .1  # o mesmo número está em VS_GENTE (blood/jogo/sombreado.blood)
FORCA = 2.6    # o tamanho do músculo de quem chegou ao máximo
cru = gzip.decompress((GENTE / 'gente.bin').read_bytes())
nj = struct.unpack('<I', cru[:4])[0]
J, B = json.loads(cru[4:4 + nj]), cru[4 + nj:]


def solta(o, n, c):
    k = n * c
    z = np.frombuffer(B, 'u1', k, o).astype(int) | np.frombuffer(B, 'u1', k, o + k).astype(int) << 8
    return np.cumsum(((z >> 1) ^ -(z & 1)).reshape(c, n), 1).T


def gira(q, v):
    u = q[:3]
    return v + 2 * np.cross(u, np.cross(u, v) + q[3] * v)


def junta(a, b):
    return np.append(a[3] * b[:3] + b[3] * a[:3] + np.cross(a[:3], b[:3]), a[3] * b[3] - a[:3] @ b[:3])


def repouso(a):
    """Lugar de cada osso com o corpo parado, de braços abertos."""
    Q, T, q, p = np.frombuffer(B, '<f4', 4 * len(J['pai']), a['Q']).reshape(-1, 4), np.array(a['T'], float), [], []
    for i, m in enumerate(J['pai']):
        q.append(Q[i] if m < 0 else junta(q[m], Q[i]))
        p.append(T[i] if m < 0 else p[m] + gira(q[m], T[i]))
    return np.array(p)


sino = lambda x, c, s: np.exp(-((x - c) / s) ** 2)
def degrau(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def musculos(p, nr, peso, O, homem):
    """Quanto cada ponto anda, em metros."""
    d = np.zeros_like(p)
    tronco = peso[:, [0, 1, 2, 3, 4, 5, 7, 11]].sum(1)
    peito, costas, ombro = (1., 1., .017) if homem else (.30, .6, .012)
    for s, (om, co, mao, coxa, joe, pe) in ((1, (8, 9, 10, 15, 16, 17)), (-1, (12, 13, 14, 19, 20, 21))):
        def membro(a, b):
            eixo = O[b] - O[a]; L = np.linalg.norm(eixo); e = eixo / L
            t = (p - O[a]) @ e / L
            r = p - O[a] - np.outer(t * L, e)
            r /= np.maximum(np.linalg.norm(r, axis=1), .012)[:, None]
            return t, r
        # braço: o cotovelo dobra para a frente (+z), então o bíceps é a frente e o tríceps é atrás
        t, r = membro(om, co); w = peso[:, om]
        fr, tr, fora = np.maximum(r[:, 2], 0) ** 1.5, np.maximum(-r[:, 2], 0) ** 1.5, np.maximum(r[:, 0] * s * .7 + r[:, 1] * .7, 0)
        d += r * (w * (.013 * sino(t, .5, .36) + .021 * fr * sino(t, .56, .26) + .020 * tr * sino(t, .48, .28)))[:, None]
        # ombro: uma bola por cima da junta, no peso do braço e do peito
        perto = sino(np.linalg.norm(p - O[om] - np.array([s * .028, -.028, 0]), axis=1), .045, .065)
        lado = p - O[om] + np.array([s * .03, .035, 0]); lado /= np.maximum(np.linalg.norm(lado, axis=1), .02)[:, None]
        d += lado * (ombro * perto * (.35 + .65 * fora))[:, None]
        # antebraço, sem mexer no pulso
        t, r = membro(co, mao); w = peso[:, co]
        d += r * (w * .008 * sino(t, .30, .30) * (1 - degrau(.6, .9, t)))[:, None]
        # coxa e panturrilha
        t, r = membro(coxa, joe); w = peso[:, coxa]
        d += r * (w * (.011 + .013 * np.maximum(r[:, 2], 0) + .010 * np.maximum(-r[:, 2], 0) + .008 * np.maximum(r[:, 0] * s, 0)) * sino(t, .42, .30) * (1 - .8 * np.maximum(-r[:, 0] * s, 0)))[:, None]
        t, r = membro(joe, pe); w = peso[:, joe]
        d += r * (w * (.004 + .017 * np.maximum(-r[:, 2], 0)) * sino(t, .28, .22))[:, None]
        # peitoral: cheio em cima, com a dobra embaixo
        x, y, z = p[:, 0] * s, p[:, 1] - O[om][1], p[:, 2] - O[4][2]
        fr = degrau(.0, .6, nr[:, 2]) * tronco
        alto = np.where(y > -.115, sino(y, -.115, .085), sino(y, -.115, .038))
        d += np.outer(peito * .030 * fr * alto * sino(x, .088, .062), [s * .25, .05, 1])
        # costas largas em cima e cintura no lugar
        asa = degrau(-.33, -.13, y) * (1 - degrau(-.09, .0, y)) * tronco * degrau(.05, .14, x)
        d += np.outer(costas * .017 * asa, [s, 0, -.25])
        d += np.outer(costas * .013 * degrau(-.30, -.16, y) * (1 - degrau(-.05, .03, y)) * degrau(.0, .6, -nr[:, 2]) * tronco * sino(x, .085, .06), [0, 0, -1])
        # trapézio
        d += np.outer(costas * .020 * sino(x, .088, .045) * sino(y, .045, .05) * degrau(-.1, .5, nr[:, 1]), [0, 1, -.15])
    return d * (FORCA if homem else FORCA * .72)


(GENTE / 'musculo').mkdir(exist_ok=True)
for k, a in enumerate(J['av']):
    n = a['n']
    p, nr = solta(a['p'], n, 3) / 16000, solta(a['nr'], n, 3) / 127
    si, sw, tp = solta(a['si'], n, 4), solta(a['sw'], n, 4), solta(a['tp'], n, 1)[:, 0]
    ix = solta(a['ix'][0], a['t'][0], 1).reshape(-1, 3)
    peso = np.zeros((n, len(J['pai'])))
    for c in range(4): np.add.at(peso, (np.arange(n), si[:, c]), sw[:, c])
    peso /= peso.sum(1)[:, None]
    d = musculos(p, nr, peso, repouso(a), a['s'] == 'm')
    cabeca = tp <= 1
    d *= degrau(.004, .055, cKDTree(p[cabeca]).query(p)[0])[:, None]
    # pontos no mesmo lugar são um só: sem isso a emenda da roupa abre
    _, um = np.unique(np.round(p * 4000).astype(int), axis=0, return_inverse=True); um = um.ravel(); m = um.max() + 1
    media = lambda v: np.stack([np.bincount(um, v[:, c], m) for c in range(3)], 1) / np.bincount(um, minlength=m)[:, None]
    P, D, F = media(p), media(d), um[ix]
    i, j = F[:, [0, 1, 2]].ravel(), F[:, [1, 2, 0]].ravel()
    viz = ((coo_matrix((np.ones(len(i) * 2), (np.r_[i, j], np.r_[j, i])), (m, m)).tocsr()) > 0).astype(float)
    grau = np.maximum(np.asarray(viz.sum(1)), 1)
    fixo = np.zeros(m, bool); fixo[um[cabeca]] = True
    for _ in range(2):
        D = .5 * D + .5 * (viz @ D) / grau
        D[fixo] = 0
    def normais(V):
        f = np.cross(V[F[:, 1]] - V[F[:, 0]], V[F[:, 2]] - V[F[:, 0]])
        N = np.stack([np.bincount(F.ravel(), np.repeat(f[:, c], 3), m) for c in range(3)], 1)
        return N / np.maximum(np.linalg.norm(N, axis=1), 1e-9)[:, None]
    dn = (normais(P + D) - normais(P))[um]
    dn[cabeca] = 0
    d = D[um]
    sai = np.zeros((n, 16), 'i1')
    assert np.abs(d).max() < ALCANCE, (a['nome'], np.abs(d).max())
    sai[:, :3], sai[:, 4:7] = np.round(d / ALCANCE * 127), np.clip(np.round(dn * 127), -127, 127)
    corpo = np.flatnonzero(np.diff(np.r_[0, (tp >= 2) & (tp <= 4), 0]))
    trechos = np.stack([corpo[::2], corpo[1::2] - corpo[::2]], 1)
    arq = gzip.compress(struct.pack('<I', len(trechos)) + trechos.astype('<u4').tobytes() + b''.join(sai[i:i + m].tobytes() for i, m in trechos), 9, mtime=0)
    (GENTE / f'musculo/{k}.bin').write_bytes(arq)
    print(k, a['nome'], len(arq), 'bytes, até', round(np.linalg.norm(d, axis=1).max() * 100, 1), 'cm')
