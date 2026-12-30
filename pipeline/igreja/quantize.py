# Shrinks a GLB with no visible loss: normals in 8 bits, vertex color in 8, UV in 16 when it fits in 0..1. Uses only KHR_mesh_quantization, which GLTFLoader reads without a decoder. Usage: python quantize.py file.glb [more...]
import sys, json, struct, numpy as np
TI = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8, 5120: np.int8}; NC = dict(SCALAR=1, VEC2=2, VEC3=3, VEC4=4)
for file_path in sys.argv[1:]:
    d = open(file_path, 'rb').read(); n = struct.unpack('<I', d[12:16])[0]; J = json.loads(d[20:20 + n]); B = d[28 + n:]
    if 'KHR_mesh_quantization' in J.get('extensionsUsed', []): continue
    A = J['accessors']; V = J['bufferViews']; assert not any('byteStride' in v for v in V)
    def read_accessor(i): a = A[i]; v = V[a['bufferView']]; return np.frombuffer(B, TI[a['componentType']], a['count'] * NC[a['type']], v.get('byteOffset', 0) + a.get('byteOffset', 0)).reshape(a['count'], -1)
    converted = {}
    for m in J['meshes']:
        for p in m['primitives']:
            T = p['attributes']
            if A[T['NORMAL']]['componentType'] == 5126: x = read_accessor(T['NORMAL']); converted[T['NORMAL']] = (np.concatenate([np.round(x * 127), 0 * x[:, :1]], 1).astype(np.int8), 5120)
            if 'COLOR_0' in T and A[T['COLOR_0']]['componentType'] != 5121: x = read_accessor(T['COLOR_0']); x = x / 65535. if x.dtype == np.uint16 else x; converted[T['COLOR_0']] = (np.round(np.clip(np.concatenate([x[:, :3], 0 * x[:, :1] + 1], 1), 0, 1) * 255).astype(np.uint8), 5121)
            u = T['TEXCOORD_0']
            if A[u]['componentType'] == 5126 and read_accessor(u).min() >= 0 and read_accessor(u).max() <= 1: converted[u] = (np.round(read_accessor(u) * 65535.).astype(np.uint16), 5123)
    if not converted: continue
    o = bytearray(); owner = {A[i]['bufferView']: i for i in range(len(A))}
    for k, v in enumerate(V):
        i = owner.get(k); q = converted[i][0].tobytes() if i in converted else B[v.get('byteOffset', 0):v.get('byteOffset', 0) + v['byteLength']]
        if i in converted: a = A[i]; a['componentType'] = converted[i][1]; a['normalized'] = True; a.pop('min', 0); a.pop('max', 0); a['type'] = 'VEC4' if len(converted[i][0][0]) == 4 and a['type'] != 'VEC3' else a['type']
        if i in converted and converted[i][1] == 5120: v['byteStride'] = 4
        o += b'\0' * (-len(o) % 4); v['byteOffset'] = len(o); v['byteLength'] = len(q); o += q
    o += b'\0' * (-len(o) % 4); J['buffers'][0]['byteLength'] = len(o)
    for c in ('extensionsUsed', 'extensionsRequired'): J[c] = sorted(set(J.get(c, [])) | {'KHR_mesh_quantization'})
    j = json.dumps(J, separators=(',', ':')).encode(); j += b' ' * (-len(j) % 4); open(file_path, 'wb').write(struct.pack('<III', 0x46546C67, 2, 28 + len(j) + len(o)) + struct.pack('<II', len(j), 0x4E4F534A) + j + struct.pack('<II', len(o), 0x004E4942) + bytes(o)); print(file_path.split('/')[-1], len(d), '->', 28 + len(j) + len(o))
