# Sources: Governo de Santa Catarina, SDE/SIGSC, survey of 2010 to 2012; and Google Open Buildings 2.5D Temporal, CC BY 4.0, with adjusted values.
import json, math, os
import numpy as np
from district_pieces import TEL
FILE_PATH = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'aerial.json'); D = json.load(open(FILE_PATH)) if os.path.isfile(FILE_PATH) else {}
COLOR_CONF, SHAPE = .3, .6
def _cover(cor, mat):
    c = [min(232, max(56, round(int(cor[i:i + 2], 16) / 8) * 8)) for i in (1, 3, 5)]; k = f"visto{c[0]:02x}{c[1]:02x}{c[2]:02x}{mat[:1]}"; TEL.setdefault(k, (c[0] << 16 | c[1] << 8 | c[2], 'telha' if mat == 'ceramica' else 'fibro')); return k
def andares(q):
    h = q['altura']
    if q.get('altura_fonte') == 'estado': return 1 if h < 6 else 2 if h < 9 else max(3, round((h - 1.2) / 3))
    return 1 if h < 5.2 else None
def hint(i, u, tipo=None):
    q = D.get(str(i)) or {}; f = {}
    if q.get('altura'):
        if tipo == 'galpao' and q.get('altura_fonte') == 'estado': f['alt'] = round(min(14., max(3.6, q['altura'])), 1)
        elif tipo != 'galpao' and andares(q): f['fl'] = andares(q)
    if q.get('existe') is False or q.get('conf', 1) < COLOR_CONF: return f
    shape_ = q.get('conf', 1) >= SHAPE
    if q.get('material') == 'laje' or shape_ and q.get('aguas') == 0: f['telhado'] = 'plat'; return f
    if q.get('cor') and q.get('material'): f['tel'] = _cover(q['cor'], q['material'])
    a = q.get('aguas') if shape_ else None
    if a == 1: f['telhado'] = 'meia'
    elif a == 4: f['telhado'] = '4a'
    elif a == 2 and q.get('cumeeira') is not None: g = math.radians(q['cumeeira']); f['telhado'] = 'l2' if abs(math.cos(g) * u[0] + math.sin(g) * u[1]) > .707 else 'f2'
    return f
def adjust(l, i, draw_lots):
    f = {k: v for k, v in hint(i, l.u, l.e['tipo']).items() if k == 'alt' or k not in l.fz or l.f is None}; fl = f.pop('fl', None)
    if fl and fl != l.e['fl'] and l.e['tipo'] not in ('obra', 'vazio'):
        guard_rail = {k: l.e[k] for k in ('muro', 'portao', 'calc', 'entrada', 'jardim', 'lateral', 'letreiro') if k in l.e}; l.fz = {**l.fz, 'fl': fl}; r = lambda: np.random.default_rng([7, int(i)])
        if fl < 2 and l.fz.get('tipo') in ('sobrado', 'predio') or fl > 1 and l.fz.get('tipo') == 'madeira': l.fz.pop('tipo')
        try: e = draw_lots(r())
        except ValueError: l.fz['tipo'] = 'alvenaria' if fl < 2 else 'sobrado' if fl < 3 else 'predio'; e = draw_lots(r())
        l.e = {**e, **guard_rail}
    l.e.update(f); return f
