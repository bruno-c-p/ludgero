# O que se vê de cima: cor, material e forma do telhado e altura de cada construção, para as casas que não têm ficha da rua.
# Fontes: Governo de Santa Catarina, SDE/SIGSC, levantamento de 2010 a 2012; e Google Open Buildings 2.5D Temporal, CC BY 4.0, com valores ajustados.
# Lê ../aereo.json: {índice em world.json/bld: {cor, material, aguas, cumeeira, altura, existe, conf, conf_altura}}. Sem o arquivo, nada muda.
import json, math, os
import numpy as np
from bairro_pecas import TEL
ARQ = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'aereo.json'); D = json.load(open(ARQ)) if os.path.isfile(ARQ) else {}
COR, FORMA = .3, .6 # confiança mínima para usar a cor e a forma do telhado; abaixo disso vale o sorteio
def _cobertura(cor, mat): # uma cobertura com a cor vista; em degraus de 8 para casas iguais dividirem material
    c = [min(232, max(56, round(int(cor[i:i + 2], 16) / 8) * 8)) for i in (1, 3, 5)]; k = f"visto{c[0]:02x}{c[1]:02x}{c[2]:02x}{mat[:1]}"; TEL.setdefault(k, (c[0] << 16 | c[1] << 8 | c[2], 'telha' if mat == 'ceramica' else 'fibro')); return k
def andares(q): # do chão ao alto do telhado. A do Estado separa térrea de sobrado; a do Open Buildings só serve para dizer que é térrea (contra 342 casas com ficha: abaixo de 5,2 m, 93% são térreas; acima, a maioria também é)
    h = q['altura']
    if q.get('altura_fonte') == 'estado': return 1 if h < 6 else 2 if h < 9 else max(3, round((h - 1.2) / 3))
    return 1 if h < 5.2 else None
def dica(i, u, tipo=None): # u: direção da frente da casa. Devolve o que mandar no sorteio (fz)
    q = D.get(str(i)) or {}; f = {}
    if q.get('altura'):
        if tipo == 'galpao' and q.get('altura_fonte') == 'estado': f['alt'] = round(min(14., max(3.6, q['altura'])), 1)
        elif tipo != 'galpao' and andares(q): f['fl'] = andares(q)
    if q.get('existe') is False or q.get('conf', 1) < COR: return f
    forma = q.get('conf', 1) >= FORMA
    if q.get('material') == 'laje' or forma and q.get('aguas') == 0: f['telhado'] = 'plat'; return f
    if q.get('cor') and q.get('material'): f['tel'] = _cobertura(q['cor'], q['material'])
    a = q.get('aguas') if forma else None
    if a == 1: f['telhado'] = 'meia'
    elif a == 4: f['telhado'] = '4a'
    elif a == 2 and q.get('cumeeira') is not None: g = math.radians(q['cumeeira']); f['telhado'] = 'l2' if abs(math.cos(g) * u[0] + math.sin(g) * u[1]) > .707 else 'f2' # cumeeira ao longo da frente: a água cai para a rua
    return f
def ajusta(l, i, sorteia): # depois do sorteio, para as casas vizinhas não mudarem junto. Só a casa com número de andares errado é sorteada de novo
    f = {k: v for k, v in dica(i, l.u, l.e['tipo']).items() if k == 'alt' or k not in l.fz or l.f is None}; fl = f.pop('fl', None)
    if fl and fl != l.e['fl'] and l.e['tipo'] not in ('obra', 'vazio'):
        guarda = {k: l.e[k] for k in ('muro', 'portao', 'calc', 'entrada', 'jardim', 'lateral', 'letreiro') if k in l.e}; l.fz = {**l.fz, 'fl': fl}; r = lambda: np.random.default_rng([7, int(i)])
        if fl < 2 and l.fz.get('tipo') in ('sobrado', 'predio') or fl > 1 and l.fz.get('tipo') == 'madeira': l.fz.pop('tipo')
        try: e = sorteia(r())
        except ValueError: l.fz['tipo'] = 'alvenaria' if fl < 2 else 'sobrado' if fl < 3 else 'predio'; e = sorteia(r()) # nenhum tipo do lugar tem esse número de andares
        l.e = {**e, **guarda}
    l.e.update(f); return f
