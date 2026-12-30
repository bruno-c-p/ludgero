import sys, io, re, os, json, time, fcntl, subprocess, importlib, contextlib
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import district
WEIGHT = (('solid on the road', 60), ('over the block', 12), ('character in the air', 8), ('past the lot', 4), ('solid on the sidewalk', 6), ('equal neighbors', 1))
def look(n):
    sys.modules.pop(n, None); s = io.StringIO()
    with contextlib.redirect_stdout(s): district.check_block(n, 0, 0)
    A = [l.strip()[2:] for l in s.getvalue().split('\n') if l.strip().startswith('!')]; return A, sum(next((p for k, p in WEIGHT if k in a), None) or (min(20, float(re.search(r'([\d.]+) m²', a)[1])) if 'm²' in a else 5) for a in A)
def swap(n, **k):
    s = open(n + '.py').read()
    for a, v in k.items(): s = re.sub(rf', {a}=[^\n]*?(?=, \w+=|\)\n)', '', s, count=1) if f', {a}=' in s else s; s = s.replace(')\nREMOVED', f', {a}={v!r})\nREMOVED', 1)
    open(n + '.py', 'w').write(s)
def build(n):
    s0 = int(re.search(r'seed=(\d+)', open(n + '.py').read())[1]); R = []; A, c = look(n); R.append((c, s0, A)); i = 0
    while min(R)[0] > 0 and i < 3 and any('equal' in a or 'm²' in a or 'heavy' in a for a in min(R)[2]): i += 1; swap(n, seed=s0 + 1000 * i); A, c = look(n); R.append((c, s0 + 1000 * i, A))
    if not sys.modules[n].WORKS: os.remove(n + '.py'); return dict(q=n, vazia=1)
    c, s, A = min(R); swap(n, seed=s); skip_list, overrides = set(), {}
    for _ in range(3):
        bad = [a for a in A if 'equal' not in a and not ('m²' in a and float(re.search(r'([\d.]+) m²', a)[1]) < 4)]
        if not bad: break
        for a in bad:
            if 'overlapping' in a: q = re.search(r'overlapping: (\w+ \w+) (\w+ \w+)', a); skip_list.add(q[2] if not q[2].startswith('frente') else q[1]); continue
            q = re.search(r'((?:casa|fundos|frente) \w+)', a)
            if not q: continue
            if q[1].startswith('frente') and q[1].split()[1] in overrides: skip_list.add(q[1])
            elif q[1].startswith('frente'): overrides[q[1].split()[1]] = dict(muro='nenhum', portao='nenhum')
            else: skip_list.add(q[1])
        k = {}
        if skip_list: k['skip_list'] = sorted(skip_list)
        if overrides: k['overrides'] = {**overrides}
        swap(n, **k); A, c = look(n)
    with open('/tmp/onda.trava', 'w') as t:
        fcntl.flock(t, fcntl.LOCK_EX); look(n); r = subprocess.run([sys.executable, 'assemble.py', n], capture_output=True, text=True)
    if r.returncode: return dict(q=n, erro=r.stderr[-600:])
    Q = sys.modules[n]; return dict(q=n, avisos=A, tirei=sorted(skip_list), sem_muro=sorted(overrides), **district.measure(n, Q, [Q.B]), casas=len(Q.B.tira), fic=sum(1 for l in Q.B.lotes if l.fonte == 'ficha' and l.e['tipo'] != 'vazio'), ded=sum(1 for l in Q.B.lotes if l.fonte != 'ficha' and l.e['tipo'] != 'vazio'), c=[round(float(v), 1) for v in Q.B.at(sum(Q.B.limits) / 2, 0)])
if __name__ == '__main__':
    for n in sys.argv[2:]:
        t = time.time()
        try: d = build(n)
        except (Exception, SystemExit) as e: d = dict(q=n, erro=repr(e)[:600])
        d['s'] = round(time.time() - t); open(sys.argv[1], 'a').write(json.dumps(d, default=float, ensure_ascii=False) + '\n')
