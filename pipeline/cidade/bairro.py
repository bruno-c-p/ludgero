# Gerador de bairro: refaz os lotes comuns de uma rua a partir do mapa (game/data/world.json) e da ficha de fachadas. Guia de uso: BAIRRO.md.
#   no q_NOME.py:  from bairro import *; B = Bairro(__name__, ficha='antonio_phillippi', lim=(144, 372)); TIRA, OBRAS = B.faz()
#   python3 bairro.py confere q_NOME        acusa vizinhos iguais, sólido na pista, casas sobrepostas, obra que passa do lote e peso acima do limite
#   python3 bairro.py lote q_A q_B ...      confere e monta várias em sequência e imprime a tabela de peso por lote
# Cada lote vira duas obras: a casa (nível do piso) e a frente (segue o chão: muro, portão, pisos, jardim). As peças são divididas entre todos os lotes (COMUM em monta.py).
import sys, json, gzip, re
from shapely.geometry import Polygon
from leve import *
from bairro_pecas import *
import aereo
from bairro_casas import TIPOS, monta_casa, escolhe, assina
COMUM = 1; AQUI = os.path.dirname(os.path.abspath(__file__)); JOGO = os.path.join(AQUI, '../../game/'); FICHAS = os.environ.get('FICHAS', '/mnt/project-files/gta-sao-ludgero/referencias/ruas/')
# ---------- o mapa do jogo ----------
class Mundo:
    def __init__(m):
        w = m.w = json.load(open(JOGO + 'data/world.json')); m.N, m.X0, m.Z0 = w['N'], w['X0'], w['Z0']; N = m.N; h = m._le('height.bin').astype(int); e = h[:N * N] | h[N * N:] << 8; e = (e >> 1) ^ -(e & 1); m.h = np.cumsum(np.cumsum(e.reshape(N, N), 1), 0) % 65536 / 50; m.s = m._le('surf.bin').reshape(8192, 8192)
        m.vias = [dict(c=r[0], w=r[1], n=r[5], cal=(r[7] if len(r) > 7 else 2.3, r[8] if len(r) > 8 else 2.3), P=np.array(r[6], float).reshape(-1, 2)) for r in w['roads']]; m.b = w['bld']
    def _le(m, f): b = open(JOGO + 'data/' + f, 'rb').read(); return np.frombuffer(gzip.decompress(b) if b[:2] == b'\x1f\x8b' else b, np.uint8)
    def H(m, x, z): # a mesma conta de H() em world.js
        u, v = (x - m.X0) / 4, (z - m.Z0) / 4; i, j = int(u), int(v); a, b = u - i, v - j; h = m.h; p, q, r, t = h[j, i], h[j, i + 1], h[j + 1, i], h[j + 1, i + 1]; return float(p + (q - p) * a + (r - p) * b if a + b < 1 else t + (r - t) * (1 - a) + (q - t) * (1 - b))
    def surf(m, x, z): return int(m.s[int(math.floor(z - m.Z0)), int(math.floor(x - m.X0))])
    def planta(m, b): # contorno do prédio no mapa
        (x, z), a, u, v = b[3], b[4], b[5], b[6]
        if not b[7]: return np.array(b[8], float).reshape(-1, 2)
        c, s = math.cos(a), math.sin(a); return np.array([(x + p * c - q * s, z + p * s + q * c) for p, q in ((-u, -v), (u, -v), (u, v), (-u, v))])
_M = []
def mundo(): _M or _M.append(Mundo()); return _M[0]
def dseg(q, P): # menor distância de um ponto a uma linha
    A, B = P[:-1], P[1:]; d = B - A; t = np.clip(((q - A) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9), 0, 1); return float(np.min(np.linalg.norm(A + d * t[:, None] - q, axis=1)))
def dentro(q, P): # ponto dentro do contorno
    x, z = float(q[0]), float(q[1]); r = False; L = P.tolist() if hasattr(P, 'tolist') else P; a, b = L[-1]
    for c, d in L:
        if (b > z) != (d > z) and x < (c - a) * (z - b) / (d - b) + a: r = not r
        a, b = c, d
    return r
def gravada(nome): # as outras quadras já prontas: prédios que tiraram e o chão que ocupam
    irma = lambda n: re.sub(r'\d+[a-z]?$', '', n) == re.sub(r'\d+[a-z]?$', '', nome[2:] if nome.startswith('q_') else nome); T, R, S = [], [], []
    for q in json.load(open(JOGO + 'arv/q/lista.json')):
        if not q or irma(q['nome']): continue
        T += q['tira']
        for o in q['obras']:
            (x, z), (X, Z) = o['a'], o['b']; L = math.hypot(X - x, Z - z)
            if L < .01: continue
            a, b = (X - x) / L, (Z - z) / L; f = lambda u, v: (x + a * u - b * v, z + b * u + a * v); D = o['D']
            if D > 2.5: R.append(np.array([f(0, 0), f(L, 0), f(L, -D), f(0, -D)]))
            for s in o['solidos']: S.append((q['nome'], np.array([f(s[0], s[2]), f(s[1], s[2]), f(s[1], s[3]), f(s[0], s[3])]), s[4], s[5]))
    return T, R, S
# ---------- ler a ficha ----------
CORES = [('amarel', 0xd9b765), ('laranja', 0xc98a55), ('verde', 0x9db08c), ('azul', 0x9fb8cc), ('rosa', 0xd8b0a4), ('vermelh', 0xa8503f), ('salm', 0xd9a88c), ('marrom', 0x7d6350), ('bege', 0xd0c2a6), ('creme', 0xe3d9c0), ('tijolo', 0xb5714f), ('chumbo', 0x5a5d61), ('grafite', 0x5a5d61), ('cinza', 0xb4b4b0), ('bege', 0xd0c2a6), ('preto', 0x35373a), ('branc', 0xe8e6e0)]
def cor_de(t): # primeira cor escrita: #rrggbb ou o nome
    m = re.search(r'#([0-9a-fA-F]{6})', t or ''); 
    if m: return min(int(m[1], 16), 0xe8e8e4) if m[1].lower().startswith('ff') else int(m[1], 16)
    l = [(t.lower().find(n), c) for n, c in CORES if t and n in t.lower()]; return min(l)[1] if l else None
def tinta(c): # tinta de parede ao sol: a cor da foto sai viva demais no jogo
    import colorsys; h, q, v = colorsys.rgb_to_hsv(*[(c >> k & 255) / 255 for k in (16, 8, 0)]); m = .55 if v > .45 else .7
    if q <= m: return c
    r = colorsys.hsv_to_rgb(h, m + (q - m) * .2, min(1, v + (.08 if v < .75 else 0))); return sum(round(x * 255) << k for x, k in zip(r, (16, 8, 0)))
tem = lambda t, *k: any(q in (t or '').lower() for q in k)
def telhado_de(t):
    if not t: return None
    if tem(t, 'platib', 'reta', 'laje'): return 'plat'
    if tem(t, '4 agua', 'quatro'): return '4a'
    if tem(t, 'front', 'duas agua', '2 agua', 'oit'): return 'f2'
    if tem(t, 'inclin', 'agua so', 'uma agua'): return 'meia'
    return 'l2' if tem(t, 'telha', 'chapa', 'fibro', 'agua') else None
def cobertura_de(t): return None if not t else 'cinza' if tem(t, 'cinza', 'chumbo') and not tem(t, 'chapa') else 'metal' if tem(t, 'chapa', 'metal', 'zinco') else 'fibro' if tem(t, 'fibro') else 'escura' if tem(t, 'marrom', 'escur') else 'bege' if tem(t, 'bege') else 'nova' if tem(t, 'laranja', 'verm') else 'velha' if tem(t, 'telha') else None
def muro_de(t):
    if t is None: return 'nenhum'
    for k, v in (('sem muro', 'nenhum'), ('nenhum', 'nenhum'), ('abert', 'nenhum'), ('pre-mold', 'pre'), ('pré-mold', 'pre'), ('bloco', 'bloco'), ('mureta com vidro', 'vidro'), ('vidro com', 'vidro'), ('cerca viva e tela', 'sebetela'), ('gradil', 'gradil'), ('grade', 'gradil'), ('alto', 'liso'), ('liso', 'liso'), ('cerca viva', 'sebe'), ('tela', 'tela'), ('ripa', 'ripas'), ('pedra', 'pedra'), ('estaca', 'estaca'), ('vidro', 'vidro'), ('chapisc', 'chapisco'), ('mureta', 'gradil')):
        if tem(t, k): return v
    return 'liso'
def tipo_de(l): # tipo de casa pelo texto do lote
    t = ' '.join(str(l.get(k) or '') for k in ('volume', 'casa')).lower(); fl = l.get('andares') or 1
    if l.get('andares') == 0 or tem(t, 'terreno', 'vazio', 'quintal murado', 'praca', 'estufa', 'subesta', 'cemiterio', 'parquinho', 'estacionamento') and not tem(t, 'igreja'): return 'vazio' # pasto, mata, campo, pátio: a ficha põe 0 andares
    if tem(t, 'galp', 'oficina de', 'pavilh', 'industrial', 'ginasio', 'fabrica', 'deposito', 'garagem de onibus', 'telheiro de'): return 'galpao'
    if tem(t, 'em obra', 'constru'): return 'obra'
    if fl >= 3 or tem(t, 'apartament'): return 'predio'
    if tem(t, 'loja', 'comerc', 'estudio', 'mercado'): return 'loja'
    if tem(t, 'madeira'): return 'madeira'
    if tem(t, 'escola', 'colegio', 'pousada', 'igreja', 'capela', 'sede', 'camara', 'publico', 'publica', 'delegacia', 'educacao', 'creche', 'aquatico'): return 'publico'
    if tem(t, 'modern') or tem(l.get('telhado'), 'platib'): return 'moderna'
    return 'sobrado' if fl > 1 or 'sobrado' in t else 'alvenaria'
LETREIROS = {'faixas PADARIA e ACOUGUE': 'PADARIA E AÇOUGUE', 'PRA... (cortado); embaixo': 'LANCHONETE', 'TITE Chapeacao': 'TITE CHAPEAÇÃO E PINTURA', 'CONSULTORIO ODONTOLOGICO': 'CONSULTÓRIO ODONTOLÓGICO', 'PRECO BAIXO': 'PREÇO BAIXO É AQUI', 'GRANO BISTRO': 'GRANO BISTRÔ', 'CH Automacao': 'CH AUTOMAÇÃO', 'BAR DO SALEZIO': 'BAR DO SALÉZIO', 'Farmacia Sao Pedro': 'FARMÁCIA SÃO PEDRO', 'FARMACIA': 'FARMÁCIA', 'Rodrigues Casa': 'RODRIGUES CASA & CONSTRUÇÃO', 'J. ALVES': None, 'TIDAO': None, 'VENDA TERRENO': None, 'Construcao Unidade': None, 'JW.ORG': None, 'Rota Caminhos': 'ROTA CAMINHOS E SABORES'}
def nome_de(t): # o que vai pintado na fachada: só o nome lido inteiro, sem os comentários de quem fez a ficha
    if not t: return None
    for k, v in LETREIROS.items():
        if t.startswith(k): return v
    if tem(t, 'ilegiv', 'legivel', 'tirado do mapa', 'placa', 'letras', 'faixa', 'nome pint', 'parte de um', 'nao lid') and not re.match(r'[A-ZÀ-Ú]{4}', t): return None
    t = re.split(r'[;|]| / ', re.sub(r'\(.*?\)', '', t))[0]; t = ' '.join(p for p in t.split() if '...' not in p and '…' not in p).strip(' -,'); return t if len(t) > 3 else None
def forca_de(l): # o que a ficha manda no lote de destaque
    f = dict(tipo=tipo_de(l)); P = l.get('parede') or ''; M = l.get('muro'); X = ' '.join(str(l.get(k) or '') for k in ('extras', 'terreo', 'muro')); T = l.get('terreo') or ''
    if f['tipo'] != 'vazio' and l.get('andares'): f['fl'] = l['andares']
    if l.get('altura_m') and f['tipo'] in ('galpao', 'loja', 'publico'): f['alt'] = l['altura_m']
    for k, v in (('cor', cor_de(P)), ('cor2', cor_de(P.split(' e ', 1)[1]) if ' e ' in P else cor_de(P.split(' com ', 1)[1]) if ' com ' in P else None), ('telhado', telhado_de(l.get('telhado'))), ('tel', cobertura_de(l.get('telhado'))), ('mc', cor_de(M)), ('recuo', l.get('recuo'))):
        if v is not None: f[k] = tinta(v) if k in ('cor', 'cor2', 'mc') else v
    f['muro'] = muro_de(M) if l.get('certeza') != 'visto de lado' or M else None
    if f['muro'] is None: del f['muro']
    h = re.search(r'(\d(?:[.,]\d)?)(?: a \d(?:[.,]\d)?)? m\b', M or ''); 
    if f['tipo'] == 'vazio' and f.get('muro') == 'liso' and not tem(M, 'muro', 'alto', 'liso', 'reboco'): f['muro'] = 'cerca' # texto sem muro nenhum: barranco, capim
    if h: f['mh'] = float(h[1].replace(',', '.'))
    if tem(X, 'garagem', 'portao', 'portoes'): f['garagem'] = 'porta2' if tem(X, '2 port') else 'porta'
    if tem(X, 'enrolar'): f['portaria'] = 'enrolar'
    if tem(M, 'gradil branco', 'tela branca'): f['gc'] = 0xe4e4e0
    if tem(M, 'gradil preto'): f['gc'] = 0x26282a
    if tem(l.get('cima'), 'sacada'): f['sacada'] = 'vidro' if tem(l.get('cima'), 'vidro') else 'grade'
    f['plantas'] = [(n, q) for k, n, q in (('palmeira-imper', 'jeriva', 3), ('jeriva', 'jeriva', 4), ('palmeira', 'jeriva', 2), ('areca', 'touceira', 2), ('arvore de flor', 'extremosa', 1), ('mangueira', 'mata2', 2), ('amendoeira', 'rua', 1), ('dracena', 'touceira', 1), ('conifer', 'tuia', 2), ('arbusto', 'buxinho', 2)) if tem(X, k)][:2]
    if f['tipo'] == 'vazio' and l.get('s'): # o que cresce no terreno
        if not M: f['muro'] = 'cerca' if tem(l.get('volume'), 'pasto', 'roca', 'horta', 'planta', 'lavoura', 'milharal') else 'nenhum'
        V = str(l.get('volume')); n = max(1, round((l['s'][1] - l['s'][0]) / 14)); f['plantas'] = next(([(q, min(8, round(n * m) + 1)) for q, m in P] for k, P in ((('mata', 'bosque'), (('mata2', 1), ('touceira', .5))), (('palmeir',), (('jeriva', 1),)), (('capoeira', 'mato', 'bananal', 'bambu', 'cana', 'margem'), (('touceira', 1), ('mata2', .4))), (('arvore', 'platano', 'pomar'), (('mata2', .7),))) if tem(V, *k)), f['plantas'])
    t = l.get('letreiro'); t = dict(texto=t.split(', ')[0] if re.match(r'[A-ZÀ-Ú.]{3}', t) else 'ilegivel') if isinstance(t, str) and t else t; n = nome_de(t and t.get('texto'))
    if n: f['letreiro'] = dict(t=n, f=cor_de(t.get('fundo')) or 0xe4e3de, l=cor_de(t.get('letra')) or 0x2c2f33)
    return f
def tipos_de(T): # as proporções da ficha: [(peso, tipo, dicas)]
    r = []
    for t in T:
        t = dict(t); v = t.get('parte'); c = t.get('cores') or [] # tem ficha que escreve por extenso
        if not isinstance(v, (int, float)): m = re.search(r'(\d+)\s*%', str(v)); q = re.search(r'(\d)/(\d)', str(v)); t['parte'] = float(m[1]) / 100 if m else int(q[1]) / int(q[2]) if q else .5 if 'metade' in str(v) else 1 / len(T)
        t['cores'] = ['%06x' % k for k in map(cor_de, re.split(r',| e |;|/', c)) if k is not None] if isinstance(c, str) else [k if re.match(r'#?[0-9a-fA-F]{6}', str(k)) else '%06x' % (cor_de(str(k)) or 0xe8e6e0) for k in c]
        k = tipo_de(dict(volume=t.get('casa'), telhado=t.get('telhado'), andares=1)); d = dict(cores=[tinta(int(c.strip('#')[:6], 16)) for c in t.get('cores', []) if re.match(r'#?[0-9a-fA-F]{6}', c)])
        for a, b in (('telhado', telhado_de(t.get('telhado'))), ('tel', cobertura_de(t.get('telhado'))), ('muro', muro_de(t['muro']) if t.get('muro') else None)):
            if b: d[a] = b
        if tem(t.get('casa'), 'sobrado') and k == 'alvenaria': r += [(t['parte'] / 2, 'alvenaria', d), (t['parte'] / 2, 'sobrado', d)]
        else: r.append((t['parte'], k, d))
    return r
COMUNS = [(.34, 'alvenaria', {}), (.2, 'madeira', {}), (.17, 'moderna', {}), (.15, 'sobrado', {}), (.05, 'loja', {}), (.04, 'galpao', {}), (.02, 'obra', {}), (.03, 'predio', {})] # rua sem ficha
# ---------- a rua ----------
class Lote: pass
class Bairro:
    # nome = __name__; ficha = nome do arquivo da ficha (eixo, tipos e lotes vêm dela); eixo = nome da rua no mapa ou lista de pontos; lim = trecho em s; forca = {id do lote ou nº do prédio: dict ou None}; especiais = {id: função(p) da casa}; lados = 'ed'
    def __init__(b, nome, ficha=None, eixo=None, tipos=None, lotes=(), lim=None, semente=1, forca=None, especiais=None, lados='ed', fundo=35, vagos=1, mistura=.35, sem=()):
        b.nome = nome; b.sem_ = set(sem); F = json.load(open(ficha if os.path.isfile(str(ficha)) else FICHAS + ficha + '.json')) if ficha else {}; F = F.get('ficha', F); b.W = W = mundo(); b.sem = semente; b.forca = forca or {}; b.esp = especiais or {}; b.lados = lados; b.fundo = fundo; b.vagos = vagos; b.mist = mistura
        E = eixo if eixo is not None else F.get('eixo') or [F['A'], F['B']]; b.P = np.array(b._emenda(E) if isinstance(E, str) else E, float); d = np.diff(b.P, axis=0); b.l = np.linalg.norm(d, axis=1); b.d = d / b.l[:, None]; b.S = np.concatenate([[0], np.cumsum(b.l)]); b.lim = lim or (0, float(b.S[-1]))
        b.tipos = tipos_de(b._trecho(tipos or F.get('tipos') or [])) or COMUNS; b.tipos = [t for t in b.tipos if t[1] != 'vazio'] or COMUNS; b.fichas = [*F.get('lotes', []), *lotes]; b.nossas = b._nossas(); isinstance(E, str) or b._assenta(); ids = {id(v) for v in b.nossas}; x0, z0 = b.P.min(0) - 160; x1, z1 = b.P.max(0) + 160
        b.outras = [v for v in W.vias if id(v) not in ids and v['c'] not in ('footway', 'path', 'service', 'track', 'steps', 'unknown', 'cycleway') and len(v['P']) > 1 and v['P'][:, 0].max() > x0 and v['P'][:, 0].min() < x1 and v['P'][:, 1].max() > z0 and v['P'][:, 1].min() < z1]
        b.T, b.R, b.sol = gravada(nome); b.R = [r for r in b.R if x0 < r[0][0] < x1 and z0 < r[0][1] < z1]; b.Rb = np.array([[*r.min(0), *r.max(0)] for r in b.R]).reshape(-1, 4); s = open(os.path.join(AQUI, '../gerador/js/centro.js')).read(); b.T = b.T + [m[:2] for m in eval(re.search(r'const MEUS = (\[\[.*?\]\]);', s, re.S)[1])]; b.lotes = []; b.tira = []
    def _trecho(b, T): # ficha que reparte os tipos por trecho ('s 370-750'): só os que valem aqui
        q = lambda t: re.search(r's (\d+)\D+(\d+)', str(t.get('parte'))); V = [t for t in T if not q(t) or min(int(q(t)[2]), b.lim[1]) - max(int(q(t)[1]), b.lim[0]) > .3 * (b.lim[1] - b.lim[0])]; return V or T
    def _pontos(b, passo=3.): # pontos ao longo do eixo
        s = np.linspace(0, b.S[-1], max(2, int(b.S[-1] / passo) + 1)); return s, np.array([b.em(v, 0) for v in s])
    def _nossas(b): # trechos do mapa por onde o eixo passa
        q = b._pontos()[1]; x0, z0 = b.P.min(0) - 5; x1, z1 = b.P.max(0) + 5; R = []
        for v in b.W.vias:
            P = v['P']
            if len(P) < 2 or v['c'] in ('service', 'footway', 'path') or P[:, 0].max() < x0 or P[:, 0].min() > x1 or P[:, 1].max() < z0 or P[:, 1].min() > z1: continue
            if max(dseg(P[0], b.P), dseg(P[-1], b.P)) < 3 or sum(dseg(t, P) < 3.5 for t in q) >= 5: R.append(v)
        return R
    def _assenta(b): # eixo da ficha desenhado a olho: encosta no eixo do mapa
        if not b.nossas: return
        s, q = b._pontos(4.); N = []
        for t in q:
            m = min(b.nossas, key=lambda v: dseg(t, v['P'])); A, B = m['P'][:-1], m['P'][1:]; d = B - A; k = np.clip(((t - A) * d).sum(1) / np.maximum((d * d).sum(1), 1e-9), 0, 1); c = A + d * k[:, None]; i = int(np.argmin(np.linalg.norm(c - t, axis=1))); N.append(c[i] if np.linalg.norm(c[i] - t) < 6 else t)
        L = [N[0]] # tira os pontos em linha reta
        for i in range(1, len(N) - 1):
            u, v = N[i] - L[-1], N[i + 1] - N[i]
            if np.linalg.norm(u) > 1 and np.linalg.norm(v) > .5 and abs(u[0] * v[1] - u[1] * v[0]) > .015 * np.linalg.norm(u) * np.linalg.norm(v): L.append(N[i])
        if np.linalg.norm(N[-1] - L[-1]) > .5: L.append(N[-1])
        P = np.array(L); d = np.diff(P, axis=0); l = np.linalg.norm(d, axis=1)
        if len(P) > 1 and l.min() > .3: b.P, b.l, b.d = P, l, d / l[:, None]; b.S = np.concatenate([[0], np.cumsum(l)])
    def _emenda(b, n): # junta os trechos do mapa com este nome numa linha só
        V = [v['P'] for v in b.W.vias if v['n'] == n]
        if not V: raise SystemExit('rua não está no mapa: ' + n)
        L = V.pop(0)
        while V:
            k, i, f = min(((float(np.linalg.norm(p - q)), i, f) for i, v in enumerate(V) for f, (p, q) in enumerate(((L[-1], v[0]), (L[-1], v[-1]), (L[0], v[-1]), (L[0], v[0])))), key=lambda t: t[0]); v = V.pop(i)
            if k > 25: continue
            L = np.concatenate([L, v[1:]]) if f == 0 else np.concatenate([L, v[::-1][1:]]) if f == 1 else np.concatenate([v[:-1], L]) if f == 2 else np.concatenate([v[::-1][:-1], L])
        return L
    def pronta(b, q): return any(dentro(q, b.R[i]) for i in np.where((b.Rb[:, 0] <= q[0]) & (b.Rb[:, 1] <= q[1]) & (b.Rb[:, 2] >= q[0]) & (b.Rb[:, 3] >= q[1]))[0]) # chão de quadra já gravada
    def em(b, s, o): # ponto a s metros do começo e o metros para o lado 'e'
        i = int(np.clip(np.searchsorted(b.S, s) - 1, 0, len(b.d) - 1)); d = b.d[i]; return b.P[i] + d * (s - b.S[i]) + np.array([d[1], -d[0]]) * o
    def so(b, q): # o contrário: ponto do mapa em (s, o)
        q = np.asarray(q, float); A = b.P[:-1]; t = np.clip(((q - A) * b.d).sum(1), 0, b.l); r = np.linalg.norm(A + b.d * t[:, None] - q, axis=1); i = int(np.argmin(r)); d = b.d[i]; v = q - A[i]
        if i in (0, len(b.d) - 1): return float(b.S[i] + v @ d), float(v @ [d[1], -d[0]])
        return float(b.S[i] + t[i]), float(math.copysign(r[i], v @ [d[1], -d[0]]))
    def divisa(b, s, lado): # do eixo até o fim da calçada
        q = b.em(s, 0); v = min(b.nossas or [dict(w=8, cal=(2, 2), P=b.P)], key=lambda v: dseg(q, v['P'])); i = int(np.clip(np.searchsorted(b.S, s) - 1, 0, len(b.d) - 1)); f = (v['P'][-1] - v['P'][0]) @ b.d[i] > 0; k = (0 if lado == 'e' else 1) if f else (1 if lado == 'e' else 0); return v['w'] / 2 + v['cal'][k] + .1
    def livre(b, s, k, lado): # ponto da frente que não é rua, esquina nem quadra pronta
        o = b.divisa(s, lado)
        for u in (.5, 3.5, 8):
            q = b.em(s, (o + u) * k)
            if b.pronta(q): return False
            if u < 5 and any(dseg(q, v['P']) < v['w'] / 2 + max(v['cal']) + .3 for v in b.outras): return False
        return b.W.surf(*b.em(s, (o + 2) * k)) not in (1, 2, 6)
    def faz(b):
        W = b.W; n = []; feitos = []
        for i, x in enumerate(W.b): # prédios que dão frente para esta rua
            c = np.array(x[3]); 
            if not (b.P[:, 0].min() - 70 < c[0] < b.P[:, 0].max() + 70 and b.P[:, 1].min() - 70 < c[1] < b.P[:, 1].max() + 70): continue
            P = W.planta(x); q = [b.so(v) for v in P]; s0, s1 = min(v[0] for v in q), max(v[0] for v in q); o = np.mean([v[1] for v in q]); k = 1 if o > 0 else -1; u = min(v[1] * k for v in q); U = max(v[1] * k for v in q)
            if u > 60 or s1 < b.lim[0] - 5 or s0 > b.lim[1] + 5: continue
            r = dict(i=i, P=P, s0=s0, s1=s1, u=u, U=U, k=k, lado='e' if k > 0 else 'd', fl=x[1], tipo=x[0], nome=x[9], rect=x[7])
            if any(math.hypot(t[0] - c[0], t[1] - c[1]) < 2.5 for t in b.T): feitos.append(r); continue
            if len(P) > 2 and any(abs(g[0][0] - c[0]) < 60 and abs(g[0][1] - c[1]) < 60 and y1 > 1.5 and Polygon(P).buffer(0).intersection(Polygon(g).buffer(0)).area > 2 for _, g, y0, y1 in b.sol): feitos.append(r); continue
            outra = min((dseg(v, w['P']) - w['w'] / 2 for w in b.outras for v in P), default=99); r['nosso'] = u - b.divisa((s0 + s1) / 2, r['lado']) < min(b.fundo, outra + 1.5); n.append(r)
        b.todos = n + feitos
        for lado in b.lados: b._lado(lado, [r for r in n if r['lado'] == lado])
        b.lotes.sort(key=lambda l: (l.s0, l.lado)); b._sorteia(); O = []
        for l in b.lotes: O += b._obras(l)
        b.tira = sorted({r['i'] for r in b.usados}); return [[round(v, 1) for v in W.b[i][3]] for i in b.tira], O
    usados = ()
    def poe(b, nome, lado, s0, s1, recuo, D, fn, cola=1, **k): # obra avulsa, feita à mão: x = 0 na esquerda de quem olha da rua, z = 0 a recuo metros da divisa
        q = lambda s: b.em(s, (b.divisa(s, lado) + recuo) * (1 if lado == 'e' else -1)); A, B = q(s0), q(s1); A, B = (A, B) if lado == 'e' else (B, A); return dict(nome=nome, a=[round(float(v), 3) for v in A], b=[round(float(v), 3) for v in B], L=float(np.linalg.norm(B - A)), D=D, fn=fn, cola=cola, fonte='ficha', **k)
    def _lado(b, lado, n):
        k = 1 if lado == 'e' else -1; b.usados = list(b.usados); s = np.arange(b.lim[0], b.lim[1] + .01, .5); L = [b.livre(v, k, lado) for v in s]; vaos = []; a = None
        for v, q in zip([*s, s[-1] + .5], [*L, False]):
            if q and a is None: a = v
            if not q and a is not None: vaos.append((a, v - .5)); a = None
        fora = [r for r in n if b.forca.get(r['i'], 1) is None]; b.usados += fora; n = [r for r in n if r['nosso'] and not any(r is o for o in fora)]; frente = [r for r in n if not any(o is not r and o['u'] < r['u'] - 2 and o['U'] < r['u'] + 3 and min(o['s1'], r['s1']) - max(o['s0'], r['s0']) > .5 * (r['s1'] - r['s0']) for o in n)]; atras = [r for r in n if not any(r is o for o in frente)]
        F = [dict(f) for f in b.fichas if str(f['id']).startswith(lado)]
        for v0, v1 in vaos:
            if v1 - v0 < 4: continue
            it = []; C = [r for r in frente if v0 - 1 < (r['s0'] + r['s1']) / 2 < v1 + 1]
            for f in F: # lotes da ficha
                a, z = max(f['s'][0], v0), min(f['s'][1], v1)
                if z - a < min(4, .5 * (f['s'][1] - f['s'][0])): continue
                it.append(dict(s0=a, s1=z, f=f, r=[]))
            for r in C:
                m = max(it, key=lambda q: min(q['s1'], r['s1']) - max(q['s0'], r['s0']), default=None); c = m and min(m['s1'], r['s1']) - max(m['s0'], r['s0'])
                if m and 'f' in m and c > .4 * min(r['s1'] - r['s0'], m['s1'] - m['s0']): m['r'].append(r)
                else: it.append(dict(s0=r['s0'], s1=r['s1'], r=[r]))
            q = []
            for t in it: # um lote da ficha com vários prédios lado a lado vira vários
                fz = b._forca(t); fl = t.get('f'); ok = [r for r in t['r'] if min(r['s1'] - r['s0'], r['U'] - r['u']) > 2.6]; b.usados += t['r']
                if fl and fz.get('tipo') == 'vazio': ok = []
                elif fl and sum(r['s1'] - r['s0'] for r in ok) < .3 * (t['s1'] - t['s0']): ok = []
                g = fz.get('geminadas', 0); ok.sort(key=lambda r: r['s0'])
                if fl and not g and len(ok) > 1 and all(x['s1'] < y['s0'] + 1.5 for x, y in zip(ok, ok[1:])): c = [t['s0']] + [(x['s1'] + y['s0']) / 2 for x, y in zip(ok, ok[1:])] + [t['s1']]; q += [dict(t, s0=x, s1=y, r=[r], fz=fz, n=i, g=0) for i, (r, x, y) in enumerate(zip(ok, c, c[1:]))]
                elif g: q += [dict(t, s0=t['s0'] + (t['s1'] - t['s0']) * i / g, s1=t['s0'] + (t['s1'] - t['s0']) * (i + 1) / g, r=[], fz=fz, n=i, g=g) for i in range(g)]
                else: q.append(dict(t, r=ok, fz=fz))
            it = sorted(q, key=lambda t: t['s0'] + t['s1']); lim = lambda t, e: min([t['s0']] + [r['s0'] - .2 for r in t['r']]) if e else max([t['s1']] + [r['s1'] + .2 for r in t['r']]); pre = lambda t, e: ([r['s0'] - .2 for r in t['r']] and (min(r['s0'] for r in t['r']) - .2 if e else max(r['s1'] for r in t['r']) + .2)) or None; cheio = []; ant = v0
            for i, t in enumerate(it): # divisas: no meio do vão entre dois vizinhos; vão grande vira terreno
                a = lim(t, 1); z = lim(t, 0); 
                if a - ant > 10 and b.vagos: a2 = a - (0 if 'f' in t else 2.5); cheio.append(dict(s0=ant, s1=a2, r=[], fz=dict(tipo='vazio'))); t['s0'] = a2
                elif i:
                    m = (a + ant) / 2; u, v = pre(cheio[-1], 0), pre(t, 1); m = max(m, u) if u and not v else min(m, v) if v and not u else float(np.clip(m, min(u, v), max(u, v))) if u and v and u <= v else (u + v) / 2 if u and v else m
                    cheio[-1]['s1'] = m; t['s0'] = m
                else: t['s0'] = ant
                t['s1'] = z; cheio.append(t); ant = max(ant, z)
            if cheio:
                if v1 - ant > 10 and b.vagos: x = ant + (0 if 'f' in it[-1] else 2.5); cheio[-1]['s1'] = x; cheio.append(dict(s0=x, s1=v1, r=[], fz=dict(tipo='vazio')))
                else: cheio[-1]['s1'] = max(cheio[-1]['s1'], v1) if v1 >= cheio[-1]['s1'] - 1 else v1
            elif b.vagos and v1 - v0 > 6: cheio = [dict(s0=v0, s1=v1, r=[], fz=dict(tipo='vazio'))]
            cheio = [t for t in cheio if t['s1'] - t['s0'] > 3]
            for t in cheio: # vão grande sem nada no mapa é campo, não quintal murado
                if 'f' not in t and t['fz'].get('tipo') == 'vazio' and t['s1'] - t['s0'] > 28: t['fz'] = dict(t['fz'], muro='cerca' if int(t['s0']) % 3 else 'nenhum', portao='nenhum')
            for i, t in enumerate(cheio):
                l = Lote(); l.lado, l.k, l.s0, l.s1, l.f, l.fz, l.n, l.g = lado, k, max(v0, t['s0']), min(v1, t['s1']), t.get('f'), t['fz'], t.get('n', 0), t.get('g', 0); l.r = t['r']; l.id = f"{l.f['id'] if l.f else lado + str(round((l.s0 + l.s1) / 2))}{'abcdefgh'[l.n] if l.g or (l.f and l.n) else ''}"; l.fz = dict(l.fz, muro='nenhum') if l.s1 - l.s0 < 6 and l.fz.get('tipo') == 'vazio' else l.fz; l.maior = not (l.f and any(o is not t and o.get('f') is l.f and o['s1'] - o['s0'] > t['s1'] - t['s0'] for o in cheio)); l.pri, l.ult = i == 0, i == len(cheio) - 1; l.fundos = [r for r in atras if l.s0 <= (r['s0'] + r['s1']) / 2 < l.s1]; b.usados += l.r + l.fundos; b._geo(l); b.lotes.append(l)
    def _forca(b, t):
        f = t.get('f'); fz = forca_de(f) if f else {}
        for c in ([f['id']] if f else []) + [r['i'] for r in t['r']]: fz.update(b.forca.get(c) or {})
        return fz
    def _geo(b, l): # quadro do lote: x da esquerda para a direita de quem olha da rua, z = 0 na divisa, negativo para o fundo
        f = lambda s: b.em(s, b.divisa(s, l.lado) * l.k); A, B = f(l.s0), f(l.s1); A, B = (A, B) if l.lado == 'e' else (B, A); u = (B - A) / np.linalg.norm(B - A); v = np.array([-u[1], u[0]]); fora = min((f(s) - A) @ v for s in np.linspace(l.s0, l.s1, 9)); A = A + v * min(0, fora); l.a, l.b, l.u, l.v, l.L = A, A + u * ((B - A) @ u), u, v, float((B - A) @ u); l.w = lambda x, z: l.a + l.u * x + l.v * z; l.H = lambda x, z: b.W.H(*l.w(x, z)); l.lo = lambda q: (float((np.asarray(q) - l.a) @ l.u), float((np.asarray(q) - l.a) @ l.v)); l.cal = b.divisa((l.s0 + l.s1) / 2, l.lado) - .1 - next(iter(sorted((v['w'] / 2 for v in b.nossas), key=lambda w: abs(w - 4.5))), 4)
        v_ = min(b.nossas or [dict(cal=(2, 2), w=8, P=b.P)], key=lambda v: dseg(b.em((l.s0 + l.s1) / 2, 0), v['P'])); l.cal = b.divisa((l.s0 + l.s1) / 2, l.lado) - .1 - v_['w'] / 2; l.casas = []
        for r in l.r: l.casas.append(b._casa(l, r['P'], r))
        fz = l.fz; tp = fz.get('tipo')
        if not l.r and tp not in (None, 'vazio'): # lote da ficha sem prédio no mapa: planta comum no recuo da ficha
            rc = max(fz.get('recuo') or 0, .3 if tp in ('loja', 'predio', 'galpao') else 2.5); f = fz.get('folga', 0 if l.g else 1.2); w = l.L - 2 * f; m = dict(alvenaria=14, madeira=11, moderna=16, sobrado=13, obra=14, predio=26, loja=26, publico=32).get(tp, 45); f, w = (f, w) if w <= m or l.g else (f + (w - m) / 2, m); d = fz.get('prof', min(14, max(8, w * .8)) if tp != 'galpao' else 16); P = [l.w(x, z) for x, z in ((f, -rc - d), (l.L - f, -rc - d), (l.L - f, -rc), (f, -rc))]; l.casas = [b._casa(l, np.array(P), dict(fl=fz.get('fl', 1), tipo=0, i=-1, rect=1))]
        fim = min([z for c in l.casas for _, z in c['lp']], default=-14 if tp == 'vazio' else -10); alem = -6.; D = -fim
        for t in np.arange(1, 24 if tp == 'vazio' and not l.casas else 7, 1.): # o quintal vai até o vizinho de trás, outra rua ou 6 m
            z = fim - t if l.casas else -5 - t; pts = [l.w(x, z - .6) for x in np.linspace(.5, l.L - .5, 5)]
            if any(dentro(q, r['P']) for r in b.todos if not any(r is y for y in l.r + l.fundos) for q in pts) or any(b.pronta(q) for q in pts) or any(dseg(q, v['P']) < v['w'] / 2 + max(v['cal']) + .3 for v in b.outras for q in pts): break
            D = -z
        l.D = D; l.rua = lambda x, z: any(dseg(l.w(x, z), v['P']) < v['w'] / 2 + max(v['cal']) + .15 for v in b.outras); l.ocupa = [np.array(c['lp']) for c in l.casas] + [np.array([l.lo(q) for q in r['P']]) for r in b.todos if not any(r is y for y in l.r)]
    def _casa(b, l, P, r): # planta real -> retângulo virado para a rua e, se for recortada, até três corpos
        P = np.array(P, float); a = sum(P[i][0] * P[(i + 1) % len(P)][1] - P[(i + 1) % len(P)][0] * P[i][1] for i in range(len(P))); E = [P[(i + 1) % len(P)] - P[i] for i in range(len(P))]; e = max(E, key=np.linalg.norm); g = math.atan2(e[1], e[0]); t = math.atan2(l.u[1], l.u[0]); g += round((t - g) / (math.pi / 2)) * math.pi / 2; u = np.array([math.cos(g), math.sin(g)]); v = np.array([-u[1], u[0]]); X, Z = P @ u, P @ v; o = u * X.min() + v * Z.max(); w, d = float(np.ptp(X)), float(np.ptp(Z)); c = dict(a=o, b=o + u * w, w=w, d=d, u=u, v=v, fl=r['fl'], tp=r['tipo'], i=r['i'], area=abs(a) / 2, corpos=None)
        if len(P) > 4 and abs(a) / 2 < .93 * w * d: c['corpos'] = decompoe([((q - o) @ u, (q - o) @ v) for q in P], w, d)
        K = np.array([l.lo(c['a'] + u * x + v * z) for q in (c['corpos'] or [(0, w, -d, 0)]) for x in q[:2] for z in q[2:]]); x0, x1 = K[:, 0].min(), K[:, 0].max() # cabe no lote: encolhe só se for mais larga que ele e anda o mínimo
        if x1 - x0 > l.L - .3 and u @ l.u > .97: # quase paralela e não cabe: endireita pela divisa
            m = (K[:, 0].min() + K[:, 0].max()) / 2; u, v = l.u, l.v; d = min(d, max(14, 3 * w)); c.update(u=u, v=v, d=d, corpos=None if d < c['d'] else c['corpos']); o = l.w(m - w / 2, K[:, 1].max()); c['a'] = o; K = np.array([l.lo(o + u * x + v * z) for q in (c['corpos'] or [(0, w, -d, 0)]) for x in q[:2] for z in q[2:]]); x0, x1 = K[:, 0].min(), K[:, 0].max()
        for _ in range(8): # torta em relação à rua: encolhe nos dois sentidos
            if x1 - x0 <= l.L - .3 or abs(u @ l.u) > .985: break
            w *= .92; d *= .92; c['w'], c['d'] = w, d; c['corpos'] = c['corpos'] and [tuple(t * .92 for t in q) for q in c['corpos']]; K = np.array([l.lo(c['a'] + u * x + v * z) for q in (c['corpos'] or [(0, w, -d, 0)]) for x in q[:2] for z in q[2:]]); x0, x1 = K[:, 0].min(), K[:, 0].max()
        if x1 - x0 > l.L - .3: k = max(.3, (l.L - .3) / (x1 - x0)); w *= k; c['w'] = w; c['corpos'] = c['corpos'] and [(q[0] * k, q[1] * k, q[2], q[3]) for q in c['corpos']]; K = np.array([l.lo(c['a'] + u * x + v * z) for q in (c['corpos'] or [(0, w, -d, 0)]) for x in q[:2] for z in q[2:]]); x0, x1 = K[:, 0].min(), K[:, 0].max()
        dx = max(0, .15 - x0) - max(0, x1 - l.L + .15); dz = -max(0, K[:, 1].max() + .15); o = o + l.u * dx + l.v * dz; c['a'], c['b'] = o, o + u * w
        c['lp'] = [l.lo(q) for q in ([o, o + u * w, o + u * w - v * d, o - v * d])]
        if c['corpos']: c['lps'] = [[l.lo(o + u * x + v * z) for x, z in ((q[0], q[3]), (q[1], q[3]), (q[1], q[2]), (q[0], q[2]))] for q in c['corpos']]
        hs = [b.W.H(*(o + u * x + v * z)) for x, z in ((0, 0), (w, 0), (0, -d), (w, -d), (w / 2, 0))]; lo, hi = min(hs), max(hs); y = max(hs[4] + .19, lo + (hi - lo) * .7 + .12); quer = max(hs[4] + .19, lo + (hi - lo) * .5 + .1); c['alt'] = round(quer - y, 3); c['y0'] = quer; c['low'] = round(min(-.5, lo - quer - .35), 2); return c
    def _sorteia(b): # escolhe cada casa sem repetir os vizinhos
        for i, l in enumerate(b.lotes):
            perto = [o for o in b.lotes[:i] if o.lado != l.lado and min(o.s1, l.s1) - max(o.s0, l.s0) > -6] + [o for o in b.lotes[:i] if o.lado == l.lado][-3:]; lado = [o for o in b.lotes[:i] if o.lado == l.lado][-1:]; l.fonte = 'ficha' if l.f or any(b.forca.get(q['i']) for q in l.r) else 'deduzida'; r = np.random.default_rng([b.sem, int(l.s0 * 10) + 99999, l.k + 1]); l.e = None; gem = l.g and l.n and next((o for o in b.lotes[:i] if o.f is l.f and o.g), None)
            if gem: l.e = dict(gem.e, espelho=l.n % 2) | {k: v[l.n] for k, v in l.fz.get('cada', {}).items()}; continue
            for t in range(90):
                e = escolhe(r, l, b.tipos, b.mist, t)
                if t < 80 and any(assina(o.e) == assina(e) for o in perto) or t < 60 and any(o.e['fam'] == e['fam'] and e['tipo'] != 'vazio' for o in lado) or t < 40 and any((o.e['muro'], o.e['portao']) == (e['muro'], e['portao']) for o in lado) or t < 30 and any(o.e['volume'] == e['volume'] and o.e['telhado'] == e['telhado'] for o in lado): continue
                break
            if l.g: e.update({k: v[0] for k, v in l.fz.get('cada', {}).items()})
            l.e = e
        for l in b.lotes:
            if l.fonte == 'deduzida' and l.casas and l.r and not l.g: aereo.ajusta(l, max(l.r, key=lambda q: Polygon(q['P']).buffer(0).area)['i'], lambda r, l=l: escolhe(r, l, b.tipos, b.mist, 0))
            if not (l.g and l.n) and l.e['tipo'] in ('obra', 'loja', 'predio', 'galpao'): b._separa(l)
    def _separa(b, l): # nestes tipos cada pedaço da planta recortada é um prédio à parte
        N = []
        for c in l.casas:
            for q in sorted(c['corpos'] or [(0, c['w'], -c['d'], 0)], key=lambda q: -(q[1] - q[0]) * (q[3] - q[2])):
                u, v = c['u'], c['v']; f = lambda x, z: c['a'] + u * x + v * z; P = [f(q[0], q[3]), f(q[1], q[3]), f(q[1], q[2]), f(q[0], q[2])]; N.append(c | dict(a=P[0], b=P[1], w=float(q[1] - q[0]), d=float(q[3] - q[2]), corpos=None, area=float((q[1] - q[0]) * (q[3] - q[2])), lp=[l.lo(t) for t in P], lps=None))
        N.sort(key=lambda c: -c['area']); l.ocupa = [np.array(c['lp']) for c in N] + l.ocupa[len(l.casas):]; l.casas = N
    def _obras(b, l):
        O = []; r2 = lambda q: [round(float(v), 3) for v in q]; l.s_ = int(l.s0 * 10); l.b_ = b
        for i, c in enumerate(l.casas): fn = b.esp.get(l.id); O.append(dict(nome=f'casa {l.id}' + ('' if not i else str(i)), a=r2(c['a']), b=r2(c['b']), L=c['w'], D=c['d'], low=c['low'], alt=c['alt'], fn=(lambda p, l=l, c=c, fn=fn: fn(p, l, c)) if fn else (lambda p, l=l, c=c, i=i: monta_casa(p, l, c, i))))
        for i, r in enumerate(l.fundos): c = b._casa(l, r['P'], r); l.casas_fundo = 1; O.append(dict(nome=f'fundos {l.id}{i}', a=r2(c['a']), b=r2(c['b']), L=c['w'], D=c['d'], low=c['low'], alt=c['alt'], fn=lambda p, l=l, c=c, i=i: monta_casa(p, l, c, i + 1, fundo=1)))
        from bairro_frente import frente
        O.append(dict(nome=f'frente {l.id}', a=r2(l.a), b=r2(l.b), L=l.L, D=l.D, cola=1, fn=lambda p, l=l: frente(p, l))); O = [o for o in O if o['nome'] not in b.sem_]; l.obras = O # sem: obras que não cabem no lugar
        for o in O: o['fonte'] = 'deduzida' if o['nome'].startswith('fundos') else l.fonte # só no pipeline: monta.py não grava
        return O
def decompoe(P, w, d, q=.5): # contorno recortado -> até três retângulos (x0, x1, z0, z1)
    n, m = max(1, round(w / q)), max(1, round(d / q)); G = np.array([[dentro(((i + .5) * w / n, -(j + .5) * d / m), np.array(P)) for j in range(m)] for i in range(n)]); R = []
    for _ in range(3):
        best = (0, None); alt = np.zeros(m, int)
        for i in range(n):
            alt = np.where(G[i], alt + 1, 0)
            for j in range(m):
                h = 10 ** 9
                for t in range(j, m):
                    h = min(h, alt[t]); 
                    if h * m * n and h * (t - j + 1) > best[0] and h * w / n > 2.2 and (t - j + 1) * d / m > 2.2: best = (h * (t - j + 1), (i - h + 1, i + 1, j, t + 1))
        if not best[1] or (R and best[0] * w * d / n / m < 7): break
        i0, i1, j0, j1 = best[1]; G[i0:i1, j0:j1] = False; R.append((i0 * w / n, i1 * w / n, -j1 * d / m, -j0 * d / m))
    return R or None
# ---------- conferência ----------
LIM = dict(tri=1200, vert=1700, kb=3.5, triLonge=150, kbLonge=1.2, solidos=5, plantas=2); RAIO = 110 # média por lote e metros
def arquivo(nome, longe=0): # triângulos, vértices e KB do que foi gravado; com COMUM a obra só aponta para a peça
    c = os.path.join(JOGO, 'arv/q', 'longe' if longe else '', nome[2:] + '.bin')
    if not os.path.isfile(c): return None
    z = open(c, 'rb').read(); b = gzip.decompress(z); b = b[8 + int.from_bytes(b[4:8], 'little'):] if b[:4] == b'PLN1' else b; J = json.loads(b[4:4 + int.from_bytes(b[:4], 'little')]); G = J.get('comum'); t = v = 0
    for o in J['obras']:
        for g in o['malhas']: h = G[g['de']] if 'de' in g else g; k = len(g.get('M') or [1]); t += h['t'] / 3 * k; v += h['n'] * k
    return t, v, len(z) / 1024
def mede(nome, Q, Bs): # a linha da tabela, a partir dos arquivos gravados
    a, l = arquivo(nome), arquivo(nome, 1); L = [q for B in Bs for q in B.lotes]; n = max(1, len(L)); f = sum(q.fonte == 'ficha' for q in L); q = next((q for q in json.load(open(JOGO + 'arv/q/lista.json')) if q and q['nome'] == nome[2:]), None)
    if not a or not l or not q: return None
    return dict(lotes=len(L), ficha=f, deduzidos=len(L) - f, tri=a[0] / n, vert=a[1] / n, kb=a[2] / n, triLonge=l[0] / n, kbLonge=l[2] / n, solidos=sum(len(o['solidos']) for o in q['obras']) / n, plantas=sum(len(o['plantas']) for o in q['obras']) / n, raio=q['r'])
def flutua(p, folga=.12): # sólido cujo topo passa do que está desenhado: quem subir ali fica no ar
    T = [(m.junta(), p.usos[k]) for k, m in p.pecas.items() if m.P] + ([(p.casca.junta(), [np.eye(4)])] if p.casca.P else []); V = [(g[0] @ M[:3, :3].T + M[:3, 3])[g[6].astype(int)] for g, Ms in T for M in Ms]; V = np.concatenate(V) if V else np.zeros((0, 3, 3)); a, u, v = V[:, 0], V[:, 1] - V[:, 0], V[:, 2] - V[:, 0]; d = u[:, 0] * v[:, 2] - u[:, 2] * v[:, 0]; ok = abs(d) > 1e-4; a, u, v, d = a[ok], u[ok], v[ok], d[ok]; R = []
    for s in p.solidos:
        if min(s[1] - s[0], s[3] - s[2]) < 1.2 or s[5] < 1.5: continue
        for x in (.04, .2, .5, .8, .96):
            for z in (.04, .2, .5, .8, .97):
                q = np.array([s[0] + (s[1] - s[0]) * x, s[2] + (s[3] - s[2]) * z]) - a[:, [0, 2]]; m = (q[:, 0] * v[:, 2] - q[:, 1] * v[:, 0]) / d; n = (u[:, 0] * q[:, 1] - u[:, 2] * q[:, 0]) / d; k = (m >= 0) & (n >= 0) & (m + n <= 1); y = (a[:, 1] + m * u[:, 1] + n * v[:, 1])[k]
                if not len(y) or y.max() < s[5] - folga: R.append(round(float(s[5] - (y.max() if len(y) else 0)), 2))
    return max(R, default=0)
def confere(nome, peso=1, lista=1):
    import importlib; Q = importlib.import_module(nome); ruim = 0; Bs = [v for v in vars(Q).values() if isinstance(v, Bairro)]; W = mundo()
    def diz(*a): nonlocal ruim; ruim += 1; print('  !', *a)
    for B in Bs:
        L = B.lotes; print(f"{nome}: {len(L)} lotes, {len(B.tira)} prédios do mapa trocados"); rep = 0
        for l in L if lista else (): print(f"  {l.id:7} s {l.s0:5.0f}-{l.s1:<5.0f}{l.lado} {l.e['tipo']:9} {l.e['fl']} and. {l.e['volume']:9} {l.e['telhado']:5}{l.e['tel']:7} cor {l.e['cor']:06x} muro {l.e['muro']:8} portão {l.e['portao']:6} {l.fonte}")
        for i, l in enumerate(L):
            for o in L[i + 1:]:
                if l.g and l.f is o.f: continue
                viz = (o.lado == l.lado and sum(1 for t in L if t.lado == l.lado and l.s0 < t.s0 < o.s0) < 3) or (o.lado != l.lado and min(o.s1, l.s1) - max(o.s0, l.s0) > -6)
                if viz and l.e['tipo'] != 'vazio' and assina(l.e) == assina(o.e): diz('vizinhos iguais:', l.id, o.id, assina(l.e))
        C = []; pista = [v for v in W.vias if v['c'] not in ('footway', 'path', 'service', 'track', 'steps') and dseg(v['P'].mean(0), B.P) < 900]
        for l in L:
            for o in l.obras:
                p = Predio(o['nome'], o['L'], o['D'], o.get('low', -1.8), 1); o['fn'](p); a = np.array(o['a']); u = (np.array(o['b']) - a) / o['L']; v = np.array([-u[1], u[0]]); o['tri'] = len(np.concatenate(p.casca.F)) if p.casca.F else 0; o['tri'] += sum(len(np.concatenate(m.F)) * len(p.usos[k]) for k, m in p.pecas.items()); o['vert'] = sum(map(len, p.casca.P)) + sum(sum(map(len, m.P)) * len(p.usos[k]) for k, m in p.pecas.items()); o['sol'], o['pla'] = len(p.solidos), len(p.plantas); y = flutua(p); y and diz('sólido acima do telhado, boneco no ar:', o['nome'], y, 'm')
                for s in p.solidos:
                    q = np.array([a + u * x + v * z for x, z in ((s[0], s[2]), (s[1], s[2]), (s[1], s[3]), (s[0], s[3]))]); g = Polygon(q)
                    if s[5] > .3:
                        for t in [*q, q.mean(0)]:
                            for w in pista:
                                d_ = dseg(t, w['P'])
                                if d_ < w['w'] / 2 + .05: diz('sólido na pista:', o['nome'], w['n'], [round(float(x), 1) for x in t]); break
                                if d_ < w['w'] / 2 + min(w['cal']) - .15: diz('sólido na calçada:', o['nome'], w['n'], [round(float(x), 1) for x in t]); break
                            else: continue
                            break
                    z = [l.lo(t) for t in q]; x0, x1 = min(t[0] for t in z), max(t[0] for t in z); z1 = max(t[1] for t in z)
                    if x0 < -.35 or x1 > l.L + .35 or z1 > .3: diz('passa do lote:', o['nome'], 'x %.1f..%.1f z %.1f, lote 0..%.1f' % (x0, x1, z1, l.L))
                    if g.area > 2 and s[5] > 1.5: C.append((l.id, o['nome'], g))
        for i, a in enumerate(C):
            for c in C[i + 1:]:
                if a[1] != c[1] and a[2].intersection(c[2]).area > 1: diz('sobrepostos:', a[1], c[1], '%.1f m²' % a[2].intersection(c[2]).area)
            for n, q, y0, y1 in B.sol:
                if abs(q[0] - a[2].centroid.coords[0]).max() < 60 and y1 > 1 and a[2].intersection(Polygon(q)).area > 1: diz('sobre a quadra', n + ':', a[1])
        t = [o['tri'] for l in L for o in l.obras] or [0]; print(f"  {sum(t)} triângulos, {sum(t) / max(1, len(L)):.0f} por lote; o mais pesado {max(t)}")
        N = [l.e for l in L if l.e['tipo'] != 'vazio']; print('  combinações diferentes de volume, telhado e cor:', len({assina(e) for e in N}), 'em', len(N), 'casas')
        n = max(1, len(L)); s = lambda k: sum(o.get(k, 0) for l in L for o in l.obras) / n; M = dict(tri=s('tri'), vert=s('vert'), solidos=s('sol'), plantas=s('pla')); print('  por lote:', '  '.join(f'{k} {v:.1f}' for k, v in M.items()), ' de ficha', sum(l.fonte == 'ficha' for l in L), 'deduzidos', sum(l.fonte != 'ficha' for l in L))
        for k, v in M.items(): peso and v > LIM[k] and diz('pesado:', k, f'{v:.1f} por lote, limite', LIM[k])
    if peso:
        m = mede(nome, Q, Bs)
        if not m: print('  ainda sem arquivo: KB, peso de longe e raio saem depois de montar')
        else: ruim += passou(m, diz)
    print('tudo certo' if not ruim else f'{ruim} avisos'); return ruim
def passou(m, diz): # KB, de longe e raio, que só o arquivo gravado diz
    for k in ('kb', 'triLonge', 'kbLonge'): m[k] > LIM[k] and diz('pesado:', k, f'{m[k]:.2f} por lote, limite', LIM[k])
    m['raio'] > RAIO and diz('raio de', m['raio'], 'm, limite', RAIO); return 0
def lote(nomes): # confere e monta uma por uma; a que tem defeito de lugar não é montada
    import importlib, subprocess, time; R = []; ruim = 0
    for n in nomes:
        n = n if n.startswith('q_') else 'q_' + n; t = time.time(); e = confere(n, 0, 0); R.append((n, None, e))
        if e: ruim = 1; continue
        r = subprocess.run([sys.executable, 'monta.py', n], cwd=AQUI, capture_output=True, text=True)
        if r.returncode: print(r.stderr[-1500:]); ruim = 1; continue
        Q = sys.modules[n]; m = mede(n, Q, [v for v in vars(Q).values() if isinstance(v, Bairro)]); m['s'] = time.time() - t; R[-1] = (n, m, 0)
    C = ('lotes', 'ficha', 'deduzidos', 'tri', 'vert', 'kb', 'triLonge', 'kbLonge', 'solidos', 'plantas', 'raio'); print('\n' + f"{'por lote':14}" + ''.join(f'{c:>10}' for c in C) + '         s')
    for n, m, e in R: print(f'{n[2:]:14}' + (''.join(f"{('%.2f' if 'kb' in c else '%.1f' if c in ('solidos', 'plantas') else '%.0f') % m[c]:>10}" for c in C) + f"{m['s']:10.0f}" if m else f'  não montada: {e} avisos acima' if e else '  erro ao montar'))
    B = [m for _, m, _ in R if m]
    if len(B) > 1: n = sum(m['lotes'] for m in B); print(f"{'média':14}" + ''.join(f"{('%.2f' if 'kb' in c else '%.1f' if c in ('solidos', 'plantas') else '%.0f') % (sum(m[c] * m['lotes'] for m in B) / n) if c in LIM else '':>10}" for c in C)); print(f"{'limite':14}" + ''.join(f"{LIM.get(c, RAIO if c == 'raio' else ''):>10}" for c in C))
    for n, m, _ in R:
        if m: P = [f'{c} {m[c]:.2f}' for c in LIM if m[c] > LIM[c]] + ([f"raio {m['raio']}"] if m['raio'] > RAIO else []); P and print('  PASSOU', n[2:], ', '.join(P)); ruim |= bool(P)
    return ruim
if __name__ == '__main__' and len(sys.argv) > 2: sys.path.insert(0, AQUI); import bairro; sys.exit(int(bool(bairro.lote(sys.argv[2:]) if sys.argv[1] == 'lote' else bairro.confere(sys.argv[2]))))
