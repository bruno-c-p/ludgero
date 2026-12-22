# Encolhe um GLB sem perda visível: normal em 8 bits, cor de vértice em 8, UV em 16 quando cabe em 0..1. Só usa KHR_mesh_quantization, que o GLTFLoader lê sem decodificador. Uso: python leve.py arquivo.glb [mais...]
import sys, json, struct, numpy as np
TI = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8, 5120: np.int8}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
for arq in sys.argv[1:]:
    d = open(arq, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + n]); B = d[28 + n:]
    if 'KHR_mesh_quantization' in J.get('extensionsUsed', []): continue  # já está leve
    A = J['accessors']; V = J['bufferViews']; assert not any('byteStride' in v for v in V)
    def le(i): a = A[i]; v = V[a['bufferView']]; return np.frombuffer(B, TI[a['componentType']], a['count'] * NC[a['type']], v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], -1)
    novo = {}
    for m in J['meshes']:
        for p in m['primitives']:
            T = p['attributes']
            if A[T['NORMAL']]['componentType'] == 5126: x = le(T['NORMAL']); novo[T['NORMAL']] = (np.concatenate([np.round(x * 127), 0 * x[:, :1]], 1).astype(np.int8), 5120)
            if 'COLOR_0' in T and A[T['COLOR_0']]['componentType'] != 5121: x = le(T['COLOR_0']); x = x / 65535. if x.dtype == np.uint16 else x; novo[T['COLOR_0']] = (np.round(np.clip(np.concatenate([x[:, :3], 0 * x[:, :1] + 1], 1), 0, 1) * 255).astype(np.uint8), 5121)
            u = T['TEXCOORD_0']
            if A[u]['componentType'] == 5126 and le(u).min() >= 0 and le(u).max() <= 1: novo[u] = (np.round(le(u) * 65535.).astype(np.uint16), 5123)
    if not novo: continue
    o = bytearray(); por = {A[i]['bufferView']: i for i in range(len(A))}
    for k, v in enumerate(V):
        i = por.get(k); q = novo[i][0].tobytes() if i in novo else B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        if i in novo: a = A[i]; a['componentType'] = novo[i][1]; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0); a['type'] = 'VEC4' if len(novo[i][0][0]) == 4 and a['type'] != 'VEC3' else a['type']
        if i in novo and novo[i][1] == 5120: v['byteStride'] = 4
        o += b'\0' * (-len(o) % 4); v['byteOffset'] = len(o); v['byteLength'] = len(q); o += q
    o += b'\0' * (-len(o) % 4); J['buffers'][0]['byteLength'] = len(o)
    for c in ('extensionsUsed', 'extensionsRequired'): J[c] = sorted(set(J.get(c, [])) | {'KHR_mesh_quantization'})
    j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(arq, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(o)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(o), 0x004E4942) + bytes(o)); print(arq.split('/')[-1], len(d), '->', 28 + len(j) + len(o))
