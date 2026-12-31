from district_pieces import *
from district_houses import flat, stair_opening, um, WOODS
FLOORS = dict(cimento=('concreto', 0xa8a49a), bloquete=('ladrilho', 0x8f8a82), ladrilho=('ladrilho', 0xa98673), brita=('concreto', 0x8b8780), trilho=('concreto', 0xaaa69b))
def frente(p, l): front_(p, l); NEAR[0] = 0; trim_(p, l.H)
def front_(p, l):
    e = l.e; L, D = l.L, l.D; r = np.random.default_rng(e['sd'] + 77); p.ground = l.H; p.world_ = l.w; tp = e['tipo']; c = l.casas[0] if l.casas else None; G = flat(l, c) if c else None; hollow = tp == 'vazio'; m = e['muro']; branch_g = tp in ('galpao', 'loja', 'predio')
    loc = lambda x, z: l.lo(c['a'] + c['u'] * x + c['v'] * z); zf = min(0, max(q[1] for q in c['lp'])) if c else -min(D, 9.); zf_ = max(min(loc(*q)[1] for q in ((G['porta']['x'], G['porta']['z']),)), -40) if c else zf
    ab = []; car = plinth = None; ga = G and G['gar']
    if c and tp != 'loja' and not (tp == 'galpao'):
        if ga: x, z = loc(ga['x'], ga['z']); w = min(3.4 if ga.get('n', 1) < 2 else 6.4, L - 1.2); x += (w - 3.4) / 2 * (1 if e['espelho'] else -1) if ga.get('n', 1) > 1 else 0; car = [x - w / 2, x + w / 2, z, 1]
        elif e['garagem'] != 'nao':
            x0, x1 = min(q[0] for q in c['lp']), max(q[0] for q in c['lp']); a, b = x0, L - x1; w = 3.2
            if max(a, b) > 2.9: x = a / 2 + .05 if a > b else L - b / 2 - .05; car = [x - 1.45, x + 1.45, min(zf - 5, -6), 0]
            elif e['garagem'] == 'lado' and zf < -4.5 and L > 7: car = [L - .4 - w, L - .4, zf + .3, 0] if e['espelho'] else [.4, .4 + w, zf + .3, 0]
        if car: d = max(0, .3 - car[0]) - max(0, car[1] - (L - .3)); car[0] += d; car[1] += d; car[0] = max(.2, car[0])
        x = loc(G['porta']['x'], 0)[0]; w = 1.1 if tp != 'predio' else 1.8
        for x in (x, x - 2.5, x + 2.5, L - 1., 1.):
            x = float(np.clip(x, .3 + w / 2, L - .3 - w / 2))
            if not car or x + w / 2 < car[0] - .3 or x - w / 2 > car[1] + .3: plinth = [x - w / 2, x + w / 2]; break
        ab = sorted(q for q in (car and car[:2], plinth) if q)
    elif hollow and m not in ('nenhum',) and L > 6: ab = [[L * .5 - 1.6, L * .5 + 1.6]]; car = [*ab[0], -4, 0] if m != 'cerca' else None
    stairs = stair_opening(l, c, G) if c and not branch_g else None; ab = [q for q in ab if not stairs or q[1] < stairs[0] or q[0] > stairs[1]]; segs = []; a = 0
    for q in sorted([*ab, stairs] if stairs else ab): segs.append((a, q[0])); a = q[1]
    segs.append((a, L)); segs = [q for q in segs if q[1] - q[0] > .12]
    NEAR[0] = 1
    if e['calc'] != 'jogo' and l.cal > 1.1:
        mt, cc = dict(cimento=('concreto', 0xa39f95), bloquete=('ladrilho', 0x8c877e), ladrilho=('ladrilho', um(r, (0x9a8f80, 0x8f8f8c, 0x9b7a68))), verde=('concreto', 0x9d998f))[e['calc']]; g = l.cal * (.42 if e['calc'] == 'verde' else 0); S = [q for q in (segs if car else [(0, L)])]
        if car: S = [(0, car[0]), (car[1], L)]
        for a, b in S:
            if b - a < .3: continue
            piso(p, a, b, .02, l.cal - .32 - g, mt, cc, .188, passo=5)
            if g: piso(p, a, b, l.cal - .32 - g, l.cal - .32, 'grama', 0x8a9a62, .186, passo=5)
    if 'lixeira' in e['x'] and not hollow and plinth: p.H = None; trash_can(p, float(np.clip(plinth[1] + .5, .4, L - .4)) if plinth[1] + .8 < (car[0] if car and car[0] > plinth[1] else L) else max(.4, plinth[0] - .5), .3)
    NEAR[0] = 0
    dl = max(6., D); gr = 0x8b9a5e if not hollow else 0x7f9a4a; y0c = c['y0'] if c else 0
    if branch_g and c: piso(p, 0, L, min(zf - .5, -1), .02, 'concreto' if e['sd'] % 2 else 'ladrilho', um(r, (0xa09c93, 0x96928a, 0x8d8a84)), .165); zf < -D + 3 or piso(p, 0, L, -dl, min(zf - .5, -1), 'grama' if e['sd'] % 3 else 'concreto', gr if e['sd'] % 3 else 0x8d887c, .08)
    elif not hollow: piso(p, 0, L, -dl, .02, 'grama', gr, .11, passo=6, tol=.07)
    def alvo(z1, ali):
        def f(x, z): t = min(1, max(0, -z / max(.5, -z1))); h = l.H(x, z); return max(.115, (l.H(x, 0) + .165) * (1 - t) + ((y0c - .03) if ali else l.H(x, z1) + .12) * t - h)
        return f
    NEAR[0] = 1
    if car and not branch_g:
        k = e['entrada']; mt, cc = FLOORS[k]; z1 = car[2] - (.25 if car[3] else 0); f = alvo(car[2], car[3]); T = [(car[0] + .25, car[1] - .25)] if k != 'trilho' or car[3] and car[2] > -3 else [((car[0] + car[1]) / 2 + s - .32, (car[0] + car[1]) / 2 + s + .32) for s in (-.75, .75)]; [piso(p, a, b, z1, .02, mt, cc, alvo=f, passo=2.5) for a, b in T]
    if plinth and c and not branch_g: x = loc(G['porta']['x'], 0)[0]; z1 = min(-.4, max(zf_, zf - 6)); mt, cc = FLOORS[um(r, ('cimento', 'ladrilho', 'bloquete'))]; m_ = sum(plinth) / 2; f = lambda x_, z_: max(.13, .165 + z_ * .01); piso(p, m_ - .5, m_ + .5, z1 if abs(x - m_) < .9 else max(z1, zf + .1), .02, mt, cc, alvo=f, passo=3); abs(x - m_) >= .9 and zf < -1.6 and piso(p, min(x, m_) - .45, max(x, m_) + .45, zf + .05, zf + 1.05, mt, cc, .14)
    NEAR[0] = 0
    h = e['mh']; mb = e['mbase']; mc = e['mc']; gc = e['gc']; gh = round(mb + e['gh'], 1); hp = h
    def pil(x, h, c=mc, t=.13):
        with near(): h = round(h, 1); p.piece(('pilm', h, c), x, 0, 0, lambda: (p.mat('reboco', c, 5), p.cx(-t, t, -.5, h, -.27, .01, 0, 'bc'), p.mat('concreto', 0xa9a59b), p.cx(-t - .03, t + .03, h, h + .06, -.3, .04, 0, 'bt')))
    light_f = lambda c: (c >> 16 & 255) + (c >> 8 & 255) + (c & 255) > 330; dd = int(L < 19 and light_f(gc)); dp = int(L < 19 and light_f(e['pc']))
    if m in ('gradil', 'pedra', 'vidro'): hp = gh
    elif m in ('sebe', 'sebetela', 'tela', 'estaca', 'cerca'): hp = 1.3
    if m != 'nenhum':
        for a, b in segs:
            if m in ('liso', 'chapisco', 'bloco', 'tijolo'):
                muro(p, a, b, h, dict(bloco=0xa9adb2, tijolo=0x9b7565).get(m, mc), dict(liso='reboco', chapisco='casca').get(m, 'tijolo'), capa=0xa9a59b if m in ('liso', 'chapisco') else None)
                if m == 'liso' and e['sd'] % 4 == 0 and b - a > 2:
                    with p.at(mv(a, 0, .012)): X = cuts(p, b - a); p.mat('reboco', e['cor2'], 4); NEAR[0] = 1; p.strip_of(np.array([[(x, -.3, 0), (x, h * .3, 0)] for x in X]), X, [0, 1]); NEAR[0] = 0
                if m == 'liso' and e['sd'] % 4 == 1 and b - a > 3.5: railing2(p, a, b, h, h + .45, gc, 'l' if e['grade'] in 'vlxa' else 'h', dd=dd); hp = h
            elif m in ('gradil', 'pedra', 'vidro'):
                muro(p, a, b, mb, mc if m != 'pedra' else 0x8f8679, 'reboco' if m != 'pedra' else 'pedra', capa=0xa9a59b, sol=0); railing2(p, a, b, mb + .06, gh, gc if m != 'vidro' else e['jc'], e['grade'] if m != 'vidro' else 'w', dd=dd); solid(p, a, b, -.14, 0, -.5, gh)
                if e['sd'] % 3 == 0 and b - a > 4.5: [pil(x, gh + .05) for x in np.linspace(a, b, max(1, round((b - a) / 5)) + 1)[1:-1]]
            elif m == 'ripas': muro(p, a, b, .25, e['cor2'], sol=0); railing2(p, a, b, .3, h, e['gc'] if e['gc'] != VD else PT, 'r'); solid(p, a, b, -.14, 0, -.5, h)
            elif m == 'pre': precast(p, a, b, h)
            elif m in ('sebe', 'sebetela'):
                b - a > .9 and hedge2(p, a + .1, b - .1, 1.25 if m == 'sebe' else 1.5, -.55)
                if m == 'sebetela': railing2(p, a, b, .1, 1.3, gc, 't', -.06); b - a > .9 or solid(p, a, b, -.12, 0, -.5, 1.3)
            elif m == 'tela': railing2(p, a, b, .1, 1.5, gc, 't', -.06); solid(p, a, b, -.12, 0, -.5, 1.5)
            elif m == 'estaca': railing2(p, a, b, .12, 1.15, um(np.random.default_rng(e['sd']), (BR, 0x8f7a62, 0xd8d0b8)), 'e', -.06, dd=int(L < 19)); solid(p, a, b, -.12, 0, -.5, 1.15)
            elif m == 'cerca': post_fence(p, a, b)
            elif m == 'tapume': railing2(p, a, b, .05, 2., 0x857866, 'r', -.06); solid(p, a, b, -.12, 0, -.5, 2.)
        if e['portao'] != 'nenhum' or m == 'tapume':
            t = e['portao'] if m != 'tapume' else 'r'; pc = e['pc'] if m != 'tapume' else 0x7a6d5c; alv = m not in ('tela', 'estaca', 'cerca', 'tapume')
            if alv: [pil(x, hp + .08, mc if m not in ('sebe', 'sebetela', 'bloco', 'tijolo', 'pre') else 0xc9c4b8) for q in ab for x, s in ((q[0] - .02, 1), (q[1] + .02, -1)) if .1 < x < L - .1]
            for q in ab: g = q is not plinth and q != plinth; f = (1 if q[1] - q[0] < 1.6 else 2 if q[1] - q[0] < 4 else 3) if not (t in 'rcm' and q[1] - q[0] > 3) else 1; gate2(p, q[0] + (.12 if alv else 0), q[1] - (.12 if alv else 0), max(1.2, hp - .02), pc, t, -.12, f, e['aberto'] and f == 2 and g and zf < -2.5, dp)
        if 'medidor' in e['x'] and m in ('liso', 'chapisco', 'bloco', 'tijolo', 'pre') and segs and not hollow: q = max(segs, key=lambda q: q[1] - q[0]); q[1] - q[0] > 1 and meter2(p, q[1] - .5, 1.3, .0)
    lt = e['lateral']; neighbors = [o for o in l.b_.lotes if o.lado == l.lado]; i = neighbors.index(l); esq = neighbors[i + 1] if l.lado == 'd' and i + 1 < len(neighbors) else neighbors[i - 1] if l.lado == 'e' and i else None; dire = neighbors[i - 1] if l.lado == 'd' and i else neighbors[i + 1] if l.lado == 'e' and i + 1 < len(neighbors) else None; adjoining = lambda o: o and min(abs(o.s0 - l.s1), abs(l.s0 - o.s1)) < .6
    ab_ = lambda t: t.e['tipo'] in ('vazio', 'galpao', 'loja', 'predio') and t.e['muro'] == 'nenhum'; low_f = 1.1 if (m in ('gradil', 'nenhum', 'sebe', 'tela', 'estaca', 'vidro', 'pedra') and not hollow) else None
    def side_(x, D_, s, neighbors_):
        pts = np.arange(0, D_ + .01, .5); f = [any(q[:, 0].min() - .3 < x < q[:, 0].max() + .3 and q[:, 1].min() - .3 < -t < q[:, 1].max() + .3 for q in (np.array(o) for o in l.occupies)) or l.street(x, -t) for t in pts]; a = None; T = []
        for t, q in zip([*pts, D_ + .5], [*f, True]):
            if not q and a is None: a = t
            if q and a is not None: t - .5 - a > .7 and T.append((a, t - .5)); a = None
        for a, b in T:
            for a, b, h_ in ((a, min(b, -zf), 1), (max(a, -zf), b, 0)) if low_f and a < -zf < b else ((a, b, low_f and b <= -zf + .1),):
                if b - a < .4: continue
                with p.at(mv(x + (.07 if s < 0 else -.07), 0, -a, math.pi / 2)): divider(p, b - a, lt if not hollow or lt in ('tela', 'cerca', 'nada') else 'cerca', low_f if h_ else 1.8, e)
    if not (hollow and m == 'nenhum' and (not esq or ab_(esq))) and not (branch_g and esq and adjoining(esq) and ab_(esq)): side_(.08, min(D, 32), 1, esq)
    if not (dire and adjoining(dire)) and not (hollow and m == 'nenhum') and not branch_g or (dire and adjoining(dire) and dire.e['tipo'] == 'vazio' and dire.e['muro'] == 'nenhum' and not hollow and not branch_g and False): side_(L - .08, min(D, 32), -1, dire)
    if c and D + zf > 3 and lt != 'nada' and tp != 'galpao':
        X = np.arange(0, L + .01, .5); f = [any(q[:, 0].min() - .3 < x < q[:, 0].max() + .3 and q[:, 1].min() - .3 < -D < q[:, 1].max() + .3 for q in (np.array(o) for o in l.occupies)) or l.street(x, -D) for x in X]
        if not any(f): 
            with p.at(mv(.1, 0, -D + .16)): divider(p, L - .2, lt, 1.8, e)
    occupancy = [np.array(o) for o in l.occupies]; free = lambda x, z, g=.6: g < x < L - g and -D + g < z < -.3 and not any(q[:, 0].min() - g < x < q[:, 0].max() + g and q[:, 1].min() - g < z < q[:, 1].max() + g for q in occupancy) and not (car and car[0] - g < x < car[1] + g and z > car[2] - 5) and not (plinth and plinth[0] - .3 < x < plinth[1] + .3 and z > zf)
    LEVE = dict(azaleia=(1, 0xc9607c), hortensia=(1, 0x8f9fc4), buxinho=(0, None), samambaia=(2, None), tufo=(2, None), touceira=(0, None), tuia=(0, None)); nv = [e['sd']]
    def pl(t, x, z, s, g=.35, loosen=0):
        if not free(x, z, g): return
        nv[0] += 1; vs_ = t.startswith('vaso')
        mod_ = sum(q[0] != 'sebe' for q in p.plantas)
        if mod_ < 2 and not vs_ and (t != 'tufo' or not mod_): return plan(p, t, x, z, s, loosen)
        k = LEVE.get(t)
        if vs_: vase(p, x, z, nv[0] % 4)
        elif k: grass(p, x, z, s, nv[0]) if k[0] == 2 else bush(p, x, z, s * .9, k[1], nv[0])
    J = e['jardim']; frontD = -zf
    for t, n in e['plantas']: [pl(t, x, -min(1.6, max(.7, frontD * .4)), round(float(r.uniform(.8, 1.05)), 2), .45) for x in np.linspace(.9, L - .9, n + 2)[1:-1]]
    if hollow:
        n = min(6, max(3, int(L * min(D, 20) / 60))); [pl(um(r, ('tufo', 'tufo', 'touceira', 'samambaia', 'tufo')), float(r.uniform(.6, L - .6)), float(r.uniform(-min(D, 18), -.8)), round(float(r.uniform(.6, 1.2)), 2), .3) for _ in range(n)]; r.random() < .4 and pl(um(r, ('mata2', 'rua', 'ligustro')), float(r.uniform(1, L - 1)), -min(D, 14) * .8, round(float(r.uniform(.6, .9)), 2), .8, 1)
        if e['letreiro']: sign_(p, e['letreiro']['t'], L * .35, -1.2)
        return
    if branch_g: 
        if J in ('vasos', 'palmeira', 'arbustos') and frontD > 1.6: [pl('vasobuxo', x, -.7, .9, .4) for x in (.8, L - .8)]
        return
    if frontD > 1.4:
        if J in ('canteiro', 'arbustos') or e['plantas']: n = min(5, max(2, int(L / 3))); T = um(r, (('azaleia', 'hortensia'), ('buxinho', 'azaleia'), ('hortensia', 'samambaia'), ('buxinho', 'touceira'), ('azaleia', 'tuia'))); zz = -.75 if J == 'canteiro' else zf + .7; [pl(T[i % 2], float(x + r.uniform(-.3, .3)), zz, round(float(r.uniform(.7, 1.05)), 2)) for i, x in enumerate(np.linspace(.8, L - .8, n))]
        if J == 'palmeira': pl(um(r, ('jeriva', 'palm')), um(r, (1.3, L - 1.3)), -min(1.7, frontD * .5), round(float(r.uniform(.6, .9)), 2), .5); pl('touceira', L / 2, zf + .7, .7)
        if J == 'arvore': pl(um(r, ('extremosa', 'ligustro', 'rua', 'tuia')), um(r, (1.6, L - 1.6)), -min(2., frontD * .5), round(float(r.uniform(.45, .7)), 2), .6); pl('azaleia', L / 2, zf + .7, .8)
        if J == 'sebinho': [pl('buxinho', float(x), -.7, .8) for x in np.arange(.7, L - .5, 1.6)[:6]]
        if J == 'vasos': [pl(um(r, ('vasoflor', 'vasobuxo', 'vasorafis')), x, zf + .55, .9) for x in (1., L - 1.)]
    q0 = min(q[1] for q in c['lp']); Q = -D - q0
    if Q < -2.6:
        zq = (q0 - D) / 2; F = e['fundo']
        if 'telheiro' in F and Q < -3.4 and all(free(x, z, .1) for x in (L - 3.4, L - .5) for z in (-D + .4, -D + 2.6)): shelter(p, L - 3.4, L - .4, -D + .4, -D + 2.8)
        if 'varal' in F and free(1.3, zq, .3) and free(4.6, zq, .3): clothesline(p, 1.3, zq)
        if 'arvore' in F: pl(um(r, ('mata2', 'ligustro', 'rua', 'arb')), L * .6, -D + 1.6, round(float(r.uniform(.5, .8)), 2), .8)
        if 'horta' in F and L > 6 and free(1.2, -D + 1.6, .3) and free(3.6, -D + 1.6, .3): p.mat('concreto', 0x6d5540); p.cx(.8, 3.8, -.2, .2, -D + .9, -D + 1.9, 0, 'bt'); [bush(p, x, -D + 1.4, .6, None, i) for i, x in enumerate((1.3, 2.3, 3.3))]
        if 'churras' in F and free(L - 1.2, -D + 1, .4): p.mat('tijolo', 0xb07a5c); p.cx(L - 1.7, L - .7, -.3, 1.3, -D + .5, -D + 1.2, 0, 'b'); p.cx(L - 1.45, L - .95, 1.3, 2.7, -D + .5, -D + .95, 0, 'b'); None
def divider(p, L, t, h, e):
    if t == 'nada' or L < .5: return
    if t in ('bloco', 'reboco', 'chapisco', 'tijolo'): muro(p, 0, L, h, dict(bloco=0xa5a9ae, tijolo=0x97705f, reboco=e['mc'], chapisco=0xa8a499)[t], dict(bloco='tijolo', tijolo='tijolo', reboco='reboco', chapisco='casca')[t], capa=None, e=.12, fim=0)
    elif t == 'pre': muro(p, 0, L, h, 0xaaa69c, 'concreto', capa=None, e=.08, fim=0)
    elif t == 'tela': railing2(p, 0, L, .1, 1.4, 0x858a86, 't', 0, 4.); solidos(p, L, -.05, .05, 1.4)
    else: post_fence(p, 0, L, 0)
def post_fence(p, a, b, z=-.08):
    n, w, k = fits(b - a, 2.6)
    def f(): p.mat('madeira', 0x7d6d5a); p.cx(-.055, .055, -.4, 1.25, -.055, .055, 0, 'bt'); p.mat('zinco', 0x8b8e8c); [qd(p, .05, 2.6, y - .007, y + .007) for y in (.35, .7, 1.05)]
    for i in range(n): p.piece(('cmo',), a + i * w, 0, z, f, thickness(k))
    p.mat('madeira', 0x7d6d5a); p.cx(b - .055, b + .0, -.4, 1.25, z - .055, z + .055, 0, 'bt')
    with p.at(mv(a, 0, z)): solidos(p, b - a, -.05, .05, 1.2)
def sign_(p, s, x, z): p.mat('madeira', 0x8a7258); [p.cx(q - .04, q + .04, -.4, 1.9, z - .04, z + .04, 0, 'b') for q in (x - .8, x + .8)]; p.mat('liso', 0xe6e4dc); p.cx(x - .95, x + .95, 1., 1.9, z + .04, z + .07, 0); texto(p, s, x, 1.32, .24, z + .07, 0xa8322c, larg=1.6, grosso=.01)
