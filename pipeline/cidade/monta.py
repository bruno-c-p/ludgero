# Monta uma quadra da cidade no Blender e grava game/arv/q/NOME.bin. Uso: python monta.py q_12junho
# Cada obra é uma casca mais peças repetidas (janela, grade, telha de cumeeira); o jogo põe tudo no material comum dos prédios.
import sys, os, json, struct, gzip, importlib, numpy as np, bpy
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
nome = sys.argv[1]; Q = importlib.import_module(nome); AM = int(os.environ.get('AM', 12)); SO = os.environ.get('SO', '').split(',') if os.environ.get('SO') else None
def assa(p): # sombra de canto por vértice: a cena inteira da obra, com chão, no Cycles
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = AM; sc.cycles.device = 'CPU'; w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 1.6
    q = [p.casca.junta()]; dono = ['casca']
    for k, us in p.usos.items():
        g = p.pecas[k].junta()
        for m in us[:3]: q.append([g[0] @ m[:3, :3].T + m[:3, 3], g[1] @ m[:3, :3].T, *g[2:]]); dono.append(k)
    V = np.concatenate([x[0] for x in q]); N = np.concatenate([x[1] for x in q]); of = np.cumsum([0] + [len(x[0]) for x in q]); F = np.concatenate([x[6] + o for x, o in zip(q, of)]).astype(int); a = V[F]; ok = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-9; F = F[ok]
    g = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); me = bpy.data.meshes.new('p'); me.from_pydata(g(V).tolist(), [], F.tolist()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(g(N).tolist()); me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color_index = 0
    ob = bpy.data.objects.new('p', me); sc.collection.objects.link(ob); mt = bpy.data.materials.new('m'); me.materials.append(mt)
    if not p.cola: b = 40; m3 = bpy.data.meshes.new('c'); m3.from_pydata([(-b, b, -.25), (-b, -b, -.25), (b, -b, -.25), (b, b, -.25)], [], [(0, 1, 2, 3)]); sc.collection.objects.link(bpy.data.objects.new('c', m3))
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); c = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', c); c = c.reshape(-1, 4)[:, 0]
    e = V[F]; gr = np.max(np.linalg.norm(e - np.roll(e, 1, 1), axis=2), 1) > .6; so = np.linalg.norm(np.cross(e[:, 1] - e[:, 0], e[:, 2] - e[:, 0]), axis=1) > .06; m = np.unique(F[gr & so]); c[m] = np.maximum(c[m], .86); c = .4 + .6 * np.clip(c, 0, 1); av = {}
    for k, a0, a1 in zip(dono, of, of[1:]): av[k] = np.maximum(av[k], c[a0:a1]) if k in av else c[a0:a1]
    return av
blob = bytearray(); obras = []; tt = 0; COM = {} if getattr(Q, 'COMUM', 0) else None # COMUM = 1 no q_NOME.py: peça de mesma chave entra uma vez só no arquivo, para todas as obras (pipeline/gerador/js/comum.js lê)
def lugar(M): # quarto de volta e largura no lugar da matriz, quando dá
    v = [round(float(q), 2) for q in M[:3, 3]]; l = float(np.linalg.norm(M[:3, 0])); k = round(math.atan2(M[0, 2], M[2, 2]) / (math.pi / 2)) % 4; R = mv(0, 0, 0, k * math.pi / 2)[:3, :3] @ np.diag([l, 1, 1]); return v + [k] + ([round(l, 3)] if abs(l - 1) > 1e-3 else []) if abs(R - M[:3, :3]).max() < 1e-3 else [round(float(q), 4) for q in M[:3, :4].ravel()]
JA = {}; FILA = {k: bytearray() for k in 'pNcuki'}
def g_(a, q): # com COMUM cada tipo de dado vai para a sua fila: comprime melhor e a lista de trechos fica curta. Trecho igual a um já gravado não entra de novo
    if COM is None: return g_cru(a)
    k = (q, np.ascontiguousarray(a).tobytes())
    if k not in JA: f = FILA[q]; JA[k] = (q, len(f)); f.extend(k[1])
    return JA[k]
def assenta(L): # troca (fila, lugar) pelo lugar no arquivo
    ini = {}
    for q, f in FILA.items(): blob.extend(b'\0' * (-len(blob) % 4)); ini[q] = len(blob); blob.extend(f)
    for d in L: d.update({q: ini[q] + d[q][1] for q in FILA if isinstance(d.get(q), tuple)})
def g_cru(a): blob.extend(b'\0' * (-len(blob) % 4)); o = len(blob); blob.extend(np.ascontiguousarray(a).tobytes()); return o
def longe_(m): # triângulos que valem de longe; bairro_pecas.perto() marca os que ficam só na completa
    so = getattr(m, 'so', None); return ~np.repeat([q[1] > 0 for q in so], [q[0] for q in so]) if so and any(q[1] for q in so) else None
def malha(g, ao, vale=None, casca=0): # posição 16 bits, normal e cor 8, metros em 1/256, material por tabela
    P, N, U, _, C, T, F = g; P, U = (np.round(P * 200) / 200, np.round(U * 64) / 64) if casca and COM is not None else (P, U); a = P[F.astype(int)]; bom = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-8; F = F[bom].astype(int); vale = None if vale is None else vale[bom]; F = F if vale is None else F[np.argsort(~vale, kind='stable')]; mi, ma = P.min(0), P.max(0); e = np.maximum(ma - mi, 1e-4)
    if COM is not None and e.max() < 65: mi = np.floor(mi * 1000) / 1000; e = np.full(3, 65.535) # de milímetro em milímetro: comprime melhor
    T, k = np.unique(np.round(T, 3), axis=0, return_inverse=True); cor = np.round((C ** 2 * (ao if COM is None else np.round(ao * 12) / 12)[:, None]).clip(0, 1) ** .5 * 255)
    d = dict(n=len(P), t=len(F) * 3, m=[round(float(v), 4) for v in mi], e=[round(float(v), 5) for v in e], T=T.tolist(), p=g_(np.round((P - mi) / e * 65535).astype(np.uint16).T, 'p'), N=g_(np.round(N * 127).astype(np.int8).T, 'N'), c=g_(cor.astype(np.uint8).T, 'c'), u=g_(np.round(np.clip(U, -127, 127) * 256).astype(np.int16).T, 'u'), k=g_(k.ravel().astype(np.uint16), 'k'), i=g_(F.astype(np.uint16 if len(P) < 65536 else np.uint32).ravel(), 'i'))
    if vale is not None: d['l'] = int(vale.sum()) * 3 # l = quantos índices, do começo, vão para o arquivo de longe
    return d, len(F)
for o in Q.OBRAS:
    if SO and o['nome'] not in SO: continue
    p = Predio(o['nome'], o['L'], o['D'], o.get('low', -1.8), 1); p.cola = o.get('cola', 0); o['fn'](p); tem = p.casca.P or any(p.usos.values())
    if not tem and not p.plantas: continue # terreno aberto, sem cerca nem planta
    av = assa(p) if tem else {}; c, n = malha(p.casca.junta(), av['casca'], longe_(p.casca), 1) if p.casca.P else (None, 0); pc = []
    for k, m in p.pecas.items():
        h = m.junta()
        if COM is not None:
            q = COM.setdefault(k, dict(i=len(COM), h=h, ao=av[k], vale=longe_(m))); q['ao'] = np.maximum(q['ao'], av[k]); pc.append(dict(de=q['i'], M=[lugar(M) for M in p.usos[k]])); n += len(h[6]) * len(p.usos[k]); continue
        d, t = malha(h, av[k], longe_(m)); d['M'] = [[round(float(v), 4) for v in M[:3, :4].ravel()] for M in p.usos[k]]; pc.append(d); n += t * len(p.usos[k])
    tt += n; obras.append(dict(nome=o['nome'], a=o['a'], b=o['b'], D=o['D'], cola=p.cola, alt=o.get('alt', 0), malhas=([c] if c else []) + pc, plantas=p.plantas, solidos=p.solidos, luzes=p.luzes)); print(f"{o['nome']:16} {n:6} triângulos", flush=True)
comum = [malha(q['h'], q['ao'], q['vale'])[0] for q in COM.values()] if COM else []
COM is not None and assenta(comum + [d for o in obras for d in o['malhas']])
j = json.dumps(dict(nome=nome, tira=Q.TIRA, **(dict(comum=comum) if COM is not None else {}), obras=obras), separators=(',', ':'), default=float).encode(); j += b' ' * (-len(j) % 4); t = struct.pack('<I', len(j)) + j + bytes(blob); z = gzip.compress(t, 9, mtime=0); os.makedirs('../../game/arv/q', exist_ok=True); s = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../game/arv/q', nome[2:] + '.bin'); open(s, 'wb').write(z); import subprocess; os.environ.get('SEMLISTA') or subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../quadras.mjs'), nome[2:]], check=True); z = open(s, 'rb').read(); print('total', tt, 'triângulos;', len(z) // 1024, 'KB comprimido')
