# Gera muitas quadras de bairro seguidas, sem ninguém olhando:  python3 onda.py REGISTRO.jsonl q_b_A1 q_b_A2 ...
# Para cada uma tenta algumas sementes e fica com a de menos aviso; o que ainda invade rua, calçada, vizinho ou quadra pronta sai (sem=) ou perde o muro (forca). Depois monta e anota uma linha no registro.
# Pode rodar em até três processos com ruas distantes: a gravação em game/arv/q é uma por vez.
import sys, io, re, os, json, time, fcntl, subprocess, importlib, contextlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import bairro
PESO = (('sólido na pista', 60), ('sobre a quadra', 12), ('boneco no ar', 8), ('passa do lote', 4), ('sólido na calçada', 6), ('vizinhos iguais', 1))
def olha(n):
    sys.modules.pop(n, None); s = io.StringIO()
    with contextlib.redirect_stdout(s): bairro.confere(n, 0, 0)
    A = [l.strip()[2:] for l in s.getvalue().split('\n') if l.strip().startswith('!')]; return A, sum(next((p for k, p in PESO if k in a), None) or (min(20, float(re.search(r'([\d.]+) m²', a)[1])) if 'm²' in a else 5) for a in A)
def troca(n, **k):
    s = open(n + '.py').read()
    for a, v in k.items(): s = re.sub(rf', {a}=[^\n]*?(?=, \w+=|\)\n)', '', s, count=1) if f', {a}=' in s else s; s = s.replace(')\nTIRA', f', {a}={v!r})\nTIRA', 1)
    open(n + '.py', 'w').write(s)
def faz(n):
    s0 = int(re.search(r'semente=(\d+)', open(n + '.py').read())[1]); R = []; A, c = olha(n); R.append((c, s0, A)); i = 0
    while min(R)[0] > 0 and i < 3 and any('iguais' in a or 'm²' in a or 'pesad' in a for a in min(R)[2]): i += 1; troca(n, semente=s0 + 1000 * i); A, c = olha(n); R.append((c, s0 + 1000 * i, A))
    if not sys.modules[n].OBRAS: os.remove(n + '.py'); return dict(q=n, vazia=1)
    c, s, A = min(R); troca(n, semente=s); sem, forca = set(), {}
    for _ in range(3): # conserto: tira o puxado ou a obra que não cabe
        ruim = [a for a in A if 'iguais' not in a and not ('m²' in a and float(re.search(r'([\d.]+) m²', a)[1]) < 4)]
        if not ruim: break
        for a in ruim:
            if 'sobrepostos' in a: q = re.search(r'sobrepostos: (\w+ \w+) (\w+ \w+)', a); sem.add(q[2] if not q[2].startswith('frente') else q[1]); continue
            q = re.search(r'((?:casa|fundos|frente) \w+)', a)
            if not q: continue
            if q[1].startswith('frente') and q[1].split()[1] in forca: sem.add(q[1])
            elif q[1].startswith('frente'): forca[q[1].split()[1]] = dict(muro='nenhum', portao='nenhum')
            else: sem.add(q[1])
        k = {}
        if sem: k['sem'] = sorted(sem)
        if forca: k['forca'] = {**forca}
        troca(n, **k); A, c = olha(n)
    with open('/tmp/onda.trava', 'w') as t:
        fcntl.flock(t, fcntl.LOCK_EX); olha(n); r = subprocess.run([sys.executable, 'monta.py', n], capture_output=True, text=True)
    if r.returncode: return dict(q=n, erro=r.stderr[-600:])
    Q = sys.modules[n]; return dict(q=n, avisos=A, tirei=sorted(sem), sem_muro=sorted(forca), **bairro.mede(n, Q, [Q.B]), casas=len(Q.B.tira), fic=sum(1 for l in Q.B.lotes if l.fonte == 'ficha' and l.e['tipo'] != 'vazio'), ded=sum(1 for l in Q.B.lotes if l.fonte != 'ficha' and l.e['tipo'] != 'vazio'), c=[round(float(v), 1) for v in Q.B.em(sum(Q.B.lim) / 2, 0)])
if __name__ == '__main__':
    for n in sys.argv[2:]:
        t = time.time()
        try: d = faz(n)
        except (Exception, SystemExit) as e: d = dict(q=n, erro=repr(e)[:600])
        d['s'] = round(time.time() - t); open(sys.argv[1], 'a').write(json.dumps(d, default=float, ensure_ascii=False) + '\n')
