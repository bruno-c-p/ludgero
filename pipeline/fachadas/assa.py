# Monta, assa a oclusão e a sujeira no Blender e grava game/arv/fachadas.bin (GLB com outro nome). Uso: python assa.py SAIDA.bin [predio...] ; T=512 deixa rápido para teste
import sys, os, json, struct, io, math, numpy as np, bpy
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *; from predios import PREDIOS
out = sys.argv[1]; quais = sys.argv[2:] or list(PREDIOS); T = int(os.environ.get('T', 1024)); AM = int(os.environ.get('AM', 48)); from scipy.ndimage import gaussian_filter, zoom
def arruma(it): # prateleiras: acha a maior densidade em que tudo cabe
    P = 3
    def tenta(k):
        S = [(max(2, min(T - 2 * P, math.ceil(i['w'] * k * i['dens']))), max(2, min(T - 2 * P, math.ceil(i['h'] * k * i['dens'])))) for i in it]; o = sorted(range(len(it)), key=lambda i: -S[i][1]); x = y = l = 0; R = [None] * len(it)
        for i in o:
            w, h = S[i]
            if x + w + 2 * P > T: x = 0; y += l; l = 0
            if y + h + 2 * P > T: return None
            R[i] = (x + P, y + P, w, h); x += w + 2 * P; l = max(l, h + 2 * P)
        return R
    a, b = 1., 120.
    for _ in range(24): m = (a + b) / 2; a, b = (m, b) if tenta(m) else (a, m)
    return tenta(a), a
def ruido(h, w, e, s): r = np.random.default_rng(s); a = gaussian_filter(r.random((h + 8, w + 8)), e if np.ndim(e) else (e, e), mode='wrap')[4:-4, 4:-4]; return (a - a.mean()) / (a.std() + 1e-9)
def pinta(it, R): # G = escorrido, B = encardido, em metros de cada parede (v sobe)
    G = np.zeros((T, T), np.float32); B = np.zeros((T, T), np.float32)
    for n, (i, r) in enumerate(zip(it, R)):
        if not i['tinta']: continue
        x0, y0, w, h = r; kx, ky = w / i['w'], h / i['h']; X = (np.arange(w) + .5) / kx; Y = (np.arange(h) + .5) / ky; g = np.zeros((h, w)); b = np.zeros((h, w)); col = ruido(1, w, (.01, max(.6, kx * .05)), n)[0]; col2 = ruido(1, w, (.01, max(1, kx * .5)), n + 7)[0]; ru = ruido(h, w, (max(.6, ky * .10), max(.6, kx * .10)), n + 3); gr = ruido(h, w, (max(1, ky * .7), max(1, kx * .7)), n + 5); X2, Y2 = X[None], Y[:, None]
        for t in i['tinta']:
            k = t[0]
            if k == 'base': # respingo de chuva e barro no pé da parede
                d = Y2 - t[1]; q = np.clip(1 - (d - .06 * ru - .12 * gr) / .55, 0, 1) ** 1.6; b = np.maximum(b, q * (.75 + .2 * ru).clip(0, 1) * t[2]); b = np.maximum(b, (np.clip(1 - d / 1.5, 0, 1) * (.22 + .13 * gr).clip(0, 1)) * t[2])
            elif k == 'topo': # chuva que passa pelo rufo e desce
                d = t[1] - Y2; c = (.65 + .75 * col[None] + .45 * col2[None]).clip(0, 1.6); g = np.maximum(g, np.exp(-d.clip(0) / (.35 + 1.1 * c)) * c.clip(.12, 1) * .85 * t[2]); b = np.maximum(b, np.clip(1 - d / .22, 0, 1) * (.4 + .2 * ru).clip(0, 1) * t[2])
            elif k == 'peitoril': # duas línguas nas pontas do peitoril e um véu no meio
                a, e, y, s = t[1:]; d = y - .05 - Y2; m = (d > 0)
                for q in (a - .05, e + .05): L = .55 + .5 * abs(math.sin(q * 37 + n)); g = np.maximum(g, m * np.exp(-((X2 - q) / (.045 + .02 * d.clip(0))) ** 2) * np.exp(-d.clip(0) / L) * .95 * s)
                g = np.maximum(g, m * (X2 > a) * (X2 < e) * np.exp(-d.clip(0) / (.18 + .22 * (1 + col[None]).clip(0, 2))) * (.35 + .3 * col[None]).clip(0, .8) * s)
            elif k == 'desce': g = np.maximum(g, np.exp(-((X2 - t[1]) / .16) ** 2) * (.45 + .2 * ru).clip(0, 1) * t[2])
            elif k == 'chao': b = np.maximum(b, (.55 + .25 * gr + .15 * ru).clip(.1, 1) * t[1])
            elif k == 'cima': b = np.maximum(b, (np.clip((Y2 / i['h'] - .55) / .4, 0, 1) * (.65 + .25 * ru + .15 * gr)).clip(0, 1) * t[1]); g = np.maximum(g, (.28 + .4 * col[None]).clip(0, .8) * t[1] * np.clip(Y2 / i['h'], 0, 1))
            elif k == 'marquise': # forro manchado, testa preta de fungo, laje suja
                H = i['h']; f = 1.66; b = np.maximum(b, np.where(Y2 < f, (.18 + .22 * gr + .08 * ru).clip(0, .7) + .5 * np.exp(-(f - Y2) / .12), np.where(Y2 < f + .36, (.72 + .22 * ru + .2 * col[None]).clip(.3, 1), (.6 + .2 * gr).clip(0, 1)))); g = np.maximum(g, np.where((Y2 > f) & (Y2 < f + .36), (.5 + .4 * col[None]).clip(0, 1), 0))
            elif k == 'telha': b = np.maximum(b, (.30 + .28 * gr + .14 * ru).clip(0, 1) * t[1])
        G[y0 - 2:y0 + h + 2, x0 - 2:x0 + w + 2] = np.pad(g, 2, mode='edge'); B[y0 - 2:y0 + h + 2, x0 - 2:x0 + w + 2] = np.pad(b, 2, mode='edge')
    return G.clip(0, 1), B.clip(0, 1)
def uvl(L, it, R): # item e metros -> 0..1 (v da imagem desce no jogo; aqui guarda a linha certa da imagem)
    o = np.full((len(L), 2), -1.); 
    for i in np.unique(L[:, 0][L[:, 0] >= 0]).astype(int): m = L[:, 0] == i; x, y, w, h = R[i]; o[m] = np.stack([(x + L[m, 1] / it[i]['w'] * w), (y + L[m, 2] / it[i]['h'] * h)], 1) / T
    return o
def assa(p1, R): # cena de perto inteira, com chão e vidraças; devolve oclusão em imagem e por vértice
    bpy.ops.wm.read_factory_settings(use_empty=True); sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = AM; sc.cycles.device = 'CPU'; sc.render.threads_mode = 'FIXED'; sc.render.threads = 3
    w = bpy.data.worlds.new('w'); sc.world = w; w.light_settings.distance = 1.8; q = [p1.casca.junta()]; dono = [('casca', None)]
    for k, us in p1.usos.items():
        g = p1.pecas[k].junta()
        for n, m in enumerate(us): q.append([g[0] @ m[:3, :3].T + m[:3, 3], g[1] @ m[:3, :3].T, g[2], np.full((len(g[0]), 3), -1.), g[4], g[5], g[6]]); dono.append((k, n))
    V = np.concatenate([x[0] for x in q]); N = np.concatenate([x[1] for x in q]); L = np.concatenate([x[3] for x in q]); of = np.cumsum([0] + [len(x[0]) for x in q]); F = np.concatenate([x[6] + o for x, o in zip(q, of)]); a = V[F]; ok = np.linalg.norm(np.cross(a[:, 1] - a[:, 0], a[:, 2] - a[:, 0]), axis=1) > 1e-9; F = F[ok]
    me = bpy.data.meshes.new('p'); g = lambda V: np.stack([V[:, 0], -V[:, 2], V[:, 1]], 1); me.from_pydata(g(V).tolist(), [], F.tolist()); me.shade_smooth(); me.normals_split_custom_set_from_vertices(g(N).tolist()); uv = uvl(L, p1.it, R); u = me.uv_layers.new(name='lm'); li = np.zeros(len(me.loops), int); me.loops.foreach_get('vertex_index', li); fora = np.repeat((uv[F] < 0).any((1, 2)), 3); W = uv[li].astype(np.float32); W[fora] = [-.5, -.5]; u.data.foreach_set('uv', W.ravel()); at = me.color_attributes.new('ao', 'FLOAT_COLOR', 'POINT'); me.color_attributes.active_color = at
    ob = bpy.data.objects.new('p', me); sc.collection.objects.link(ob); mt = bpy.data.materials.new('m'); mt.use_nodes = True; im = bpy.data.images.new('ao', T, T, float_buffer=True); tn = mt.node_tree.nodes.new('ShaderNodeTexImage'); tn.image = im; mt.node_tree.nodes.active = tn; me.materials.append(mt)
    G = [v[1] for v in p1.vidros if v[0] != 'fio']; e = [np.array(v) for v in G] or [np.zeros((4, 3))]; vv = np.concatenate(e); m2 = bpy.data.meshes.new('v'); m2.from_pydata(g(vv).tolist(), [], [(i * 4, i * 4 + 1, i * 4 + 2, i * 4 + 3) for i in range(len(e))]); sc.collection.objects.link(bpy.data.objects.new('v', m2)); b = 60; m3 = bpy.data.meshes.new('c'); m3.from_pydata([(-b, b, -.2), (-b, -b, -.2), (p1.L + b, -b, -.2), (p1.L + b, b, -.2)], [], [(0, 1, 2, 3)]); sc.collection.objects.link(bpy.data.objects.new('c', m3))
    bpy.context.view_layer.objects.active = ob; ob.select_set(True); sc.render.bake.margin = 3; sc.render.bake.use_clear = True; bpy.ops.object.bake(type='AO', target='IMAGE_TEXTURES'); A = np.array(im.pixels[:], np.float32).reshape(T, T, 4)[..., 0]; sc.cycles.samples = 24; bpy.ops.object.bake(type='AO', target='VERTEX_COLORS'); c = np.zeros(len(me.vertices) * 4, np.float32); me.color_attributes['ao'].data.foreach_get('color', c); c = c.reshape(-1, 4)[:, 0]
    e2 = V[F]; gr = np.max(np.linalg.norm(e2 - np.roll(e2, 1, 1), axis=2), 1) > .55; so = np.linalg.norm(np.cross(e2[:, 1] - e2[:, 0], e2[:, 2] - e2[:, 0]), axis=1) > .05; m = np.unique(F[gr & so]); c[m] = np.maximum(c[m], .8); z = np.concatenate([x[5] for x in q]) == MT['zinco']; c[z] = np.maximum(c[z], .72); av = {} # face grande sem mapa: a sombra do canto não pode escorrer por ela
    for (k, n), a0, a1 in zip(dono, of, of[1:]): av.setdefault(k, []).append(c[a0:a1])
    return A, {k: np.max(v, 0) if len(v) > 1 else v[0] for k, v in av.items()}
bv, acc, nos, malhas, blob = [], [], [], [], bytearray(); info = {}; imgs = []
def guarda(a, ct, tp, norm=False, st=None):
    a = np.ascontiguousarray(a); blob.extend(b'\0' * (-len(blob) % 4)); bv.append(dict(buffer=0, byteOffset=len(blob), byteLength=a.nbytes, **({'byteStride': st} if st else {}))); blob.extend(a.tobytes()); acc.append(dict(bufferView=len(bv) - 1, componentType=ct, count=len(a), type=tp, **({'normalized': True} if norm else {}))); return len(acc) - 1
def no(nome, g, uv, ao): # compacta: posição 16 bits, normal 8, coordenada em 1/512 m, cor e oclusão 8
    P, N, U, _, C, K, F = g; mi, ma = P.min(0), P.max(0); e = np.maximum(ma - mi, 1e-4); f = np.where(U < 0, np.ceil(-U / 1.), 0) * 0; Q = np.zeros((len(P), 4), np.uint16); Q[:, :3] = np.round((P - mi) / e * 65535); n = np.zeros((len(P), 4), np.int8); n[:, :3] = np.round(N * 127); n[:, 3] = K; c = np.zeros((len(P), 4), np.uint8); c[:, :3] = np.round(C * 255); c[:, 3] = np.round(np.clip(ao, 0, 1) * 255); l = np.round(np.clip(uv, 0, 1) * 65535).astype(np.uint16); l[uv[:, 0] < 0] = 0
    P0 = P[F]; F = F[np.linalg.norm(np.cross(P0[:, 1] - P0[:, 0], P0[:, 2] - P0[:, 0]), axis=1) > 1e-9]
    t = dict(POSITION=guarda(Q, 5123, 'VEC4', True), NORMAL=guarda(n, 5120, 'VEC4', True), TEXCOORD_0=guarda(np.round(np.clip(U, -63.9, 63.9) * 512).astype(np.int16), 5122, 'VEC2'), TEXCOORD_1=guarda(l, 5123, 'VEC2', True), COLOR_0=guarda(c, 5121, 'VEC4', True)); ix = guarda(F.astype(np.uint16 if len(P) < 65536 else np.uint32).ravel(), 5123 if len(P) < 65536 else 5125, 'SCALAR'); malhas.append(dict(primitives=[dict(attributes=t, indices=ix)])); nos.append(dict(name=nome, mesh=len(malhas) - 1)); return [round(float(v), 5) for v in (*mi, *e)]
for nome in quais:
    fn, L, D, low = PREDIOS[nome]; p1 = Predio(nome, L, D, low, 1); fn(p1); p0 = Predio(nome, L, D, low, 0, p1.it); fn(p0); assert p0.ki == p1.ki, (p0.ki, p1.ki); R, k = arruma(p1.it); A, av = assa(p1, R); G, B = pinta(p1.it, R)
    im = np.stack([A, G, B], 2); im = Image.fromarray(np.round(im.clip(0, 1) * 255).astype(np.uint8)); f = io.BytesIO(); im.save(f, 'WEBP', quality=88, method=6); imgs.append((nome, f.getvalue())); d = dict(L=L, D=D, nivel={})
    if os.environ.get('VER'): im.save(f'{os.environ["VER"]}/{nome}.png')
    for q, p in ((1, p1), (0, p0)):
        us, cx = {}, {}; g = p.casca.junta(); uv = uvl(g[3], p.it, R)
        # oclusão por vértice só onde não há retângulo no mapa; no médio, pega o vizinho mais perto do modelo de perto
        if q: ao = np.where(uv[:, 0] < 0, av['casca'], 1.); ref = (g[0], ao, uv[:, 0] < 0)
        else:
            from scipy.spatial import cKDTree; ao = np.ones(len(g[0])); m = uv[:, 0] < 0
            if m.any() and ref[2].any(): ao[m] = ref[1][ref[2]][cKDTree(ref[0][ref[2]]).query(g[0][m])[1]]
        cx['casca'] = no(f'{nome}{q}_casca', g, uv, ao); tri = len(g[6])
        for i, (c, m) in enumerate(p.pecas.items()):
            h = m.junta()
            if q: a = .45 + .55 * av[c]
            else: a = np.full(len(h[0]), .8); a = av[c][cKDTree(p1.pecas[c].junta()[0]).query(h[0])[1]] if c in av else a; a = np.maximum(a, .8)
            cx[str(i)] = no(f'{nome}{q}_{i}', h, np.full((len(h[0]), 2), -1.), a); us[str(i)] = [[round(float(v), 4) for v in M[:3, :4].T.ravel()] for M in p.usos[c]]; tri += len(h[6]) * len(us[str(i)])
        d['nivel'][q] = dict(caixas=cx, usos=us); print(nome, 'perto' if q else 'medio', tri, 'triângulos', len(p.pecas), 'peças; mapa', round(k, 1), 'pontos por metro', flush=True)
    d['vidros'] = [[v[0], [round(float(x), 4) for x in v[1].ravel()], [round(float(x), 4) for x in v[2]], round(float(v[3]), 4), round(float(v[4]), 4), v[5]] for v in p1.vidros]; info[nome] = d
J = dict(asset=dict(version='2.0', generator='fachadas'), scene=0, scenes=[dict(nodes=list(range(len(nos))))], nodes=nos, meshes=malhas, images=[], extras=info, extensionsUsed=['KHR_mesh_quantization'], extensionsRequired=['KHR_mesh_quantization'])
for n, b in imgs: blob.extend(b'\0' * (-len(blob) % 4)); bv.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(b))); blob.extend(b); J['images'].append(dict(name=n, mimeType='image/webp', bufferView=len(bv) - 1))
blob.extend(b'\0' * (-len(blob) % 4)); J.update(accessors=acc, bufferViews=bv, buffers=[dict(byteLength=len(blob))]); j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); import gzip; tudo = (struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(blob)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(blob), 0x004E4942) + bytes(blob)); z = gzip.compress(tudo, 9, mtime=0); open(out, 'wb').write(z); import subprocess; subprocess.run(['node', os.path.join(os.path.dirname(os.path.abspath(__file__)), '../aperta.mjs'), out], check=True); z = open(out, 'rb').read(); print(out, len(z), 'comprimido de', len(tudo), 'json', len(j), 'mapas', [len(b) for _, b in imgs])
