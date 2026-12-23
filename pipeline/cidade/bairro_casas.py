# As casas do gerador: escolhe() sorteia (ou obedece a ficha), plano() resolve volumes, telhados, porta e garagem, monta_casa() desenha.
import re
from bairro_pecas import *
FAM = dict(branco=(0xe8e6e0, 0xe2e0d8), gelo=(0xd9dad6, 0xcfd2cf), creme=(0xe6dcc4, 0xdfd2b4), areia=(0xd0c0a2, 0xc9b796), palha=(0xe4d6a4, 0xdccb92), amarelo=(0xd8ba6c, 0xcfae5c), salmao=(0xd4b29c, 0xcaa68e), rosa=(0xd8c2bb, 0xcbb0a9), verde=(0xb3c4a2, 0x9fb58f), agua=(0xa8c5bb, 0x93b5ab), celeste=(0xaabfcf, 0x9ab3c7), azul=(0x7995af, 0x5f7fa0), cinza=(0xb3b3af, 0xa2a3a1), chumbo=(0x6f7275, 0x5d6063), lilas=(0xb9b0c0, 0xaba0b4), terra=(0xb08672, 0xa27763), marrom=(0x8a6e5a, 0x7a5f4d), vinho=(0x86463f, 0x743a35))
def fam_de(c): # nome da família de cor mais próxima
    v = lambda c: np.array([c >> 16 & 255, c >> 8 & 255, c & 255], float); return min(FAM, key=lambda k: min(np.linalg.norm(v(c) - v(q)) for q in FAM[k]))
PAL = dict(madeira='celeste agua verde palha amarelo rosa branco creme vinho marrom azul salmao', alvenaria='branco creme areia palha salmao verde celeste rosa gelo amarelo agua terra lilas', moderna='branco gelo cinza creme areia chumbo branco terra', sobrado='branco creme areia salmao gelo verde palha celeste cinza terra', predio='branco creme gelo areia cinza salmao', loja='branco creme gelo palha celeste verde cinza salmao', galpao='gelo cinza branco areia azul creme', obra='terra', publico='branco creme celeste', vazio='verde')
MADEIRAS = (0x7a5238, 0x5c3b28, 0x94683f, 0x6b4a36)
TIPOS = list(PAL); assina = lambda e: (e['volume'], e['telhado'], e['fam'])
def um(r, l, p=None): l = list(l); return l[int(r.choice(len(l), p=None if p is None else np.array(p, float) / sum(p)))]
def jeito(r, c, d=.05): k = r.uniform(.985, 1.015, 3) * r.uniform(1 - d * 1.6, 1 + d); return sum(min(232, max(0, int((c >> s & 255) * q))) << s for s, q in zip((16, 8, 0), k))
def escolhe(r, l, tipos, mist, t): # uma casa possível para o lote; fz (ficha ou forca) vence o sorteio
    fz = l.fz; c = l.casas[0] if l.casas else None; A = c['area'] if c else 0; W, D = (c['w'], c['d']) if c else (0, 0); fl = fz.get('fl') or (c['fl'] if c else 0) or 0; d = {}
    if fz.get('tipo'): tp = fz['tipo']
    elif not c: tp = 'vazio'
    else: # sorteio com os pesos da ficha, corrigido pelo tamanho real do prédio
        P = []
        for w, k, q in [(w * (1 - mist), k, q) for w, k, q in tipos] + [(w * mist, k, {}) for w, k in ((.36, 'alvenaria'), (.18, 'madeira'), (.18, 'moderna'), (.18, 'sobrado'), (.04, 'loja'), (.03, 'obra'))]:
            ok = dict(galpao=A > 190 and fl < 3, predio=fl >= 3 or (fl == 0 and A > 170 and c['tp'] == 2), madeira=fl < 2 and 34 < A < 170, obra=A < 260 and 34 < A, loja=W > 5.5, sobrado=fl != 1 and A > 45 and fl < 3, moderna=A > 55 and fl < 3).get(k, fl < 3)
            if ok: P.append((w * (3 if k == 'galpao' and A > 450 else 1) * (4 if k == 'predio' and fl >= 3 else 1) * (3 if k == 'loja' and c['tp'] == 3 else 1), k, q))
        P = P or [(1, 'predio' if fl > 2 else 'alvenaria', {})]; w, tp, d = P[int(r.choice(len(P), p=np.array([q[0] for q in P]) / sum(q[0] for q in P)))]
    if not fl: fl = 2 if tp == 'sobrado' or (tp in ('moderna', 'loja') and A > 70 and r.random() < .45) or (tp == 'obra' and r.random() < .5) else 3 if tp == 'predio' else 1
    if tp == 'sobrado': fl = max(2, fl)
    e = dict(tipo=tp, fl=fl, espelho=int(r.random() < .5), sd=int(r.integers(1, 9999)), area=A)
    fam = um(r, PAL[tp].split()); cor = um(r, FAM[fam])
    if d.get('cores') and r.random() < .6 and t < 50: cor = min(um(r, d['cores']), 0xe8e8e4); fam = fam_de(cor)
    if fz.get('cor') is not None: fam = fam_de(fz['cor']); cor = jeito(r, fz['cor'], .02)
    else: cor = jeito(r, cor)
    e.update(cor=cor, fam=fam); L = lambda *k: [q for q in k]
    # volume
    e['volume'] = fz.get('volume') or (dict(madeira=um(r, ('reto', 'alp', 'L', 'T', 'puxado'), (2, 4, 2, 2, 3)), obra='reto', vazio='vazio', galpao=um(r, ('reto', 'anexo'), (3, 2)), predio=um(r, ('reto', 'rasgo'), (2, 2)), loja=um(r, ('reto', 'meio'), (2, 1)) if fl < 2 else um(r, ('reto', 'recuado', 'balanco'), (2, 1, 1))).get(tp) or (um(r, ('reto', 'alp', 'L', 'T', 'dois', 'gar'), (1, 2, 4, 2, 3, 4)) if fl < 2 else um(r, ('sobtotal', 'sobrec', 'sobparc', 'sobdois', 'sobgar'), (2, 3, 4, 3, 2))))
    if c and c['corpos'] and len(c['corpos']) > 1 and tp not in ('galpao', 'predio', 'loja', 'obra') and 'volume' not in fz: e['volume'] = 'planta' + str(len(c['corpos']))
    if W < 6.2 and e['volume'] in ('L', 'T', 'dois', 'gar', 'sobdois', 'sobgar', 'sobparc'): e['volume'] = um(r, ('reto', 'alp') if fl < 2 else ('sobtotal', 'sobrec'))
    if W > 13.5 and e['volume'] in ('reto', 'alp', 'sobrec', 'sobtotal', 'gar', 'sobgar') and tp in ('madeira', 'alvenaria', 'moderna', 'sobrado') and 'volume' not in fz: e['volume'] = um(r, ('T', 'dois', 'L') if fl < 2 else ('sobdois', 'sobparc'))
    if W < 11 and e['volume'] == 'anexo': e['volume'] = 'reto'
    if D < 5.5 and e['volume'] in ('alp', 'L', 'T', 'puxado', 'sobrec', 'sobparc'): e['volume'] = 'reto' if fl < 2 else 'sobtotal'
    # telhado
    tel = dict(madeira=('f2', 'f2', 'l2', '4a'), alvenaria=('f2', 'l2', '4a', '4a', 'meia', 'laje'), moderna=('plat', 'plat', 'plat', 'meia'), sobrado=('4a', 'f2', 'l2', 'plat', '4a'), galpao=('f2', 'l2', 'plat'), predio=('plat',), loja=('plat', 'plat', 'l2', 'meia'), obra=('laje',), publico=('4a', 'l2'), vazio=('-',))[tp]; e['telhado'] = fz.get('telhado') or (d.get('telhado') if r.random() < .5 and d.get('telhado') in tel else None) or um(r, tel)
    if (W > 1.9 * D or W > 11.5) and e['telhado'] == 'f2' and tp not in ('galpao', 'loja') and 'telhado' not in fz: e['telhado'] = 'l2'
    e['tel'] = fz.get('tel') or (d.get('tel') if r.random() < .5 else None) or (um(r, ('metal', 'metal', 'fibro', 'metalazul', 'metalverde', 'fibrovelho', 'metalbranco')) if tp == 'galpao' else um(r, ('fibro', 'metal', 'fibrovelho', 'cinza')) if e['telhado'] == 'meia' or tp == 'loja' else um(r, ('nova', 'velha', 'escura', 'velha', 'fibro', 'fibrovelho', 'bege', 'cinza'), (3, 5, 3, 3, 2, 2 if tp in ('madeira', 'alvenaria') else 0, 1, 2 if tp != 'madeira' else 0)))
    # aberturas e acabamento
    mod = tp in ('moderna', 'predio') or (tp == 'sobrado' and e['telhado'] == 'plat'); e['jan'] = fz.get('jan') or um(r, dict(madeira='vvfqc', alvenaria='cccvfbqt', moderna='cmmtc', sobrado='cctvm', predio='ccmt', loja='ccbt', galpao='b', obra='O', publico='cb', vazio='c')[tp]); e['jw'] = um(r, (1., 1.2, 1.2) if tp == 'madeira' else (1.2, 1.5, 1.5, 1.8)); e['jh'] = um(r, (1., 1.1, 1.2)); e['jc'] = fz.get('jc') or (um(r, (0xe8e4d8, 0x5b3a28, 0x3f6a55, 0x46617a, 0x8a5a3a)) if e['jan'] in 'vfq' else um(r, (0x26282a, 0x3a3d40, 0xd4d6d6)) if mod else um(r, (0xd4d6d6, 0xd4d6d6, 0xe6e6e2, 0x4a3a30))); e['rc'] = um(r, (BR, 0xcfcac0, 0x8f8b82)) if tp != 'madeira' else BR
    e['jg'] = 0 if mod or tp == 'madeira' else um(r, (0, 0, 0, 1, 1, 2, 3)); e['porta'] = um(r, 'PPA') if not mod else um(r, 'PV'); e['pcor'] = um(r, MADEIRAS) if e['porta'] == 'P' else um(r, (0xe4e4e0, 0x3a3d40)); e['pe'] = um(r, (2.8, 2.9, 3.1)) if tp != 'madeira' else 2.7; e['suj'] = um(r, (.6, 1., 1.5)) if tp in ('madeira', 'alvenaria', 'loja', 'publico') else .6
    c2 = {'branco': 'cinza chumbo terra areia', 'chumbo': 'branco gelo', 'cinza': 'branco chumbo terra'}.get(fam, 'branco gelo ' + fam); e['cor2'] = fz['cor2'] if fz.get('cor2') is not None else um(r, FAM[um(r, c2.split())]); e['barra'] = um(r, (0, 0, .5, .8, 1.1, 2.6 if fl > 1 else 1.)) if tp in ('alvenaria', 'loja', 'publico', 'sobrado') and not mod else 0; e['bc'] = um(r, (esc(cor, .72), 0x7d7a74, 0x8b5a48, 0x5f6f7c)); e['pilar'] = 2 if tp == 'madeira' else um(r, (0, 0, 1, 2, 3)) if tp == 'alvenaria' else 0
    e['mold'] = um(r, (0, 1, 2, 3), (2, 2, 3, 2)) if tp in ('alvenaria', 'sobrado', 'publico', 'loja', 'predio') and not mod else 0; e['moc'] = um(r, (BR, BR, 0xcfcac0, 0x8f8b82, 0x6b5142)); e['bmat'] = um(r, ('reboco', 'reboco', 'pedra', 'ladrilho')); e['bc'] = e['bc'] if e['bmat'] == 'reboco' else um(r, (0x8f8679, 0x7a6a5c, 0x9b8d80)) if e['bmat'] == 'pedra' else um(r, (0x9b6f5a, 0x8c8f8c, 0x6f8391, 0xb7a98f)); e['pmat'] = um(r, ('enrolar', 'pedra', 'ladrilho')); e['friso'] = um(r, (0, 1, 1)); e['desc'] = um(r, (0, 1)); e['alp2'] = 0
    g = fz.get('garagem'); e['garagem'] = g if g is not None else um(r, ('porta', 'aberta', 'lado', 'nao'), (4, 3, 2, 1) if tp in ('moderna', 'sobrado') else (2, 4, 3, 2)); e['gpt'] = 1 if fz.get('portaria') == 'enrolar' else um(r, (0, 1, 2, 3)); e['gcor'] = fz.get('gcor') or (um(r, MADEIRAS) if e['gpt'] == 3 else um(r, (0xe4e4e0, 0xe4e4e0, 0x3a3d40, 0x8b8f91, 0x6b4a36))); e['sacada'] = fz.get('sacada') or um(r, ('grade', 'vidro', 'muro', 'grade')); e['painel'] = mod and r.random() < .55; e['pcm'] = um(r, MADEIRAS + (0x5d6063,)); e['alt'] = fz.get('alt')
    # frente do lote
    m = fz.get('muro') or (d.get('muro') if r.random() < .45 else None) or um(r, *dict(madeira=(('gradil', 'estaca', 'sebe', 'nenhum', 'tela', 'pre'), (3, 3, 2, 2, 2, 1)), alvenaria=(('gradil', 'liso', 'chapisco', 'bloco', 'tijolo', 'sebe', 'pre', 'pedra', 'nenhum', 'sebetela'), (6, 3, 2, 1, 1, 1, 1, 2, 1, 1)), moderna=(('liso', 'ripas', 'vidro', 'gradil', 'nenhum', 'pedra'), (4, 3, 2, 2, 2, 1)), sobrado=(('gradil', 'liso', 'vidro', 'ripas', 'pedra', 'nenhum', 'sebe'), (5, 3, 1, 2, 2, 1, 1)), predio=(('nenhum', 'gradil', 'vidro'), (3, 2, 1)), loja=(('nenhum',), (1,)), galpao=(('nenhum', 'tela', 'gradil', 'pre'), (4, 2, 1, 1)), obra=(('tapume', 'nenhum', 'tela'), (3, 1, 1)), publico=(('liso', 'gradil'), (1, 2)), vazio=(('nenhum', 'cerca', 'bloco', 'tela', 'pre', 'sebe'), (6, 2, 1, 1, 1, 1)))[tp]); m = 'liso' if m == 'alto' else m; e['muro'] = m; e['mc'] = fz['mc'] if fz.get('mc') is not None else um(r, (cor, cor, e['cor2'], 0xd9d6cc, 0xbdb9ae, 0x9b978d)); e['mh'] = fz.get('mh') or round(float(um(r, (1.8, 2., 2.2, 2.4))), 1); e['mbase'] = um(r, (.3, .5, .7, .9)); e['grade'] = fz.get('grade') or um(r, 'vvlhxad' if not mod else 'hhvd'); e['gc'] = fz.get('gc') or um(r, (BC, BC, PT, PT, CZ, MR, VD) if not mod else (PT, PT, 0x5a5d61, BC)); e['gh'] = um(r, (.9, 1.1, 1.3))
    e['portao'] = fz.get('portao') or ('nenhum' if m in ('nenhum',) else um(r, 'vvhcx') if m in ('gradil', 'pedra', 'estaca', 'sebe', 'sebetela', 'tela', 'cerca', 'pre') else um(r, 'rrcmh') if m != 'vazio' else 'v'); e['pc'] = fz.get('pc') or (um(r, MADEIRAS) if e['portao'] == 'm' else e['gc'] if m == 'gradil' else um(r, (BC, PT, 0x5a5d61, MR, CZ))); e['aberto'] = int(r.random() < .16)
    e['calc'] = um(r, ('jogo', 'cimento', 'bloquete', 'ladrilho', 'verde'), (4, 2, 2, 2, 2)) if 'calc' not in fz else fz['calc']; e['entrada'] = um(r, ('cimento', 'bloquete', 'trilho', 'ladrilho', 'brita')); e['jardim'] = um(r, ('canteiro', 'arbustos', 'palmeira', 'arvore', 'sebinho', 'limpo', 'vasos')) if 'jardim' not in fz else fz['jardim']; e['lateral'] = um(r, ('bloco', 'reboco', 'pre', 'chapisco', 'tijolo')) if tp not in ('madeira', 'vazio') else um(r, ('tela', 'cerca', 'pre', 'bloco', 'nada'), (3, 2, 1, 1, 2)); e['fundo'] = [k for k, q in (('varal', .5), ('telheiro', .3), ('horta', .25), ('arvore', .45), ('churras', .2)) if r.random() < q]; e['x'] = [k for k, q in (('caixa', .4), ('antena', .3), ('ac', .5), ('solar', .2), ('chamine', .4 if tp in ('madeira', 'alvenaria') else 0), ('lixeira', .4), ('medidor', .8), ('toldo', .15)) if r.random() < q]; e['plantas'] = fz.get('plantas', []); e['letreiro'] = fz.get('letreiro') if getattr(l, 'maior', 1) else None; e['oitao'] = None
    for k in fz: # qualquer escolha pode ser mandada pelo nome
        if k in e and k not in ('cor', 'letreiro', 'tipo', 'fl'): e[k] = fz[k]
    return e
# ---------- planta ----------
def plano(l, c, i=0, fundo=0): # tudo em coordenadas da casa: x 0..W, z -D..0, piso em y = 0
    k = (i, fundo)
    if not hasattr(l, 'planos'): l.planos = {}
    if k in l.planos: return l.planos[k]
    e = dict(l.e); W, D = c['w'], c['d']; r = np.random.default_rng([e['sd'], i, fundo]); G = dict(C=[], T=[], P=[], porta=None, gar=None, sac=[], piso=[], e=e, r=int(r.integers(1, 1 << 30)))
    if e['tipo'] == 'vazio': e.update(tipo='alvenaria', volume='reto', telhado='l2', tel='fibrovelho', cor=0xc9c3b4, fam='gelo')
    if i and not fundo and e['tipo'] == 'predio' and c['w'] > 4.5: e.update(fl=max(2, e['fl'] - int(r.integers(0, 2))), x=[]) # pedaço do mesmo prédio
    elif fundo or i: # construção de fundo: simples, baixa, com telhado diferente da casa da frente
        e.update(volume='planta' if c['corpos'] and len(c['corpos']) > 1 else 'reto', fl=1 if fundo or c['fl'] < 2 else min(3, c['fl']), telhado=um(r, [t for t in ('l2', 'f2', 'meia', 'plat') if t != l.e['telhado']]), tel=um(r, ('fibro', 'fibrovelho', 'velha', 'metal')), cor=um(r, (e['cor'], 0xd8d3c6, 0xb9b4a8)), x=[], painel=0, sacada='grade', garagem='nao', barra=0, letreiro=None)
        if e['tipo'] in ('loja', 'predio', 'galpao', 'madeira', 'obra', 'publico') or fundo: e['tipo'] = 'galpao' if c['area'] > 260 else 'alvenaria'; e['jan'] = 'c' if e['jan'] == 'O' else e['jan']
    pe, fl, V, tl = e['pe'], e['fl'], e['volume'], e['telhado']; h = pe * fl + .1; mir = lambda a, b: (W - b, W - a) if e['espelho'] else (a, b)
    def C(xa, xb, z0, z1, fl_, cor=None, m=1, **k): xa, xb = mir(xa, xb) if m else (xa, xb); G['C'].append(dict(q=(xa, xb, z0, z1), h=k.pop('h', pe * fl_ + .1), fl=fl_, cor=cor or e['cor'], **k)); return len(G['C']) - 1
    def T(t, xa, xb, z0, z1, y, m=1, **k): xa, xb = mir(xa, xb) if m else (xa, xb); G['T'].append((t, xa, xb, z0, z1, y, k))
    pl = lambda: float(um(r, (.35, .55, .8, 1.1))); PL = pl(); P2 = pl()
    def postes(a, b, z, y, n=None): a, b = mir(a, b); n = n or max(2, round((b - a) / 3) + 1); G['P'] += [(float(x), z, y) for x in np.linspace(a + .16, b - .16, n)]
    if V.startswith('planta'):
        Q = c['corpos']; Q = sorted(Q, key=lambda q: -(q[1] - q[0]) * (q[3] - q[2])); hs = [h] + [pe * (fl if fl == 1 or r.random() < .5 else fl - 1) + .1 - .25 * j for j in range(1, len(Q))]
        for j, q in enumerate(Q): f_ = max(1, round((hs[j] - .1) / pe)); C(*q, f_, e['cor'] if j == 0 or r.random() < .6 else e['cor2'], 0, h=hs[j]); T(tl if j == 0 or tl == 'plat' else um(r, (tl, 'f2' if tl in ('4a', 'l2') and q[1] - q[0] < 9 else tl)), *q, hs[j], 0, pl=PL if j == 0 else P2)
    elif V in ('alp',):
        rv = min(2.4, D * .24); C(0, W, -D, -rv, fl); s = r.random() < .5 and tl != 'plat'; x1 = W if r.random() < .55 or W < 6 else W * .6
        if s: T(tl, 0, W, -D, -rv, h); T('meiaf', 0, x1, -rv, 0, h - .75, b=.2, oit=0, h=.45)
        elif tl == 'plat': T('plat', 0, W, -D, 0, h, pl=PL)
        else: T(tl, 0, W, -D, 0, h)
        if s: postes(0, x1, -.16, h - .75)
        else: postes(0, W, -.16, h)
        G['piso'].append((*mir(0, x1 if s else W), -rv, 0)); G['rec'] = (*mir(0, x1 if s else W), -rv)
    elif V in ('L', 'T'):
        rd = min(3.6, max(1.6, D * .3)); g = e['garagem'] == 'aberta'; rx = max(3., W * .4) if V == 'L' else W * .27; a = rx if V == 'L' else rx; b = W if V == 'L' else W - rx; C(0, W, -D, -rd, fl); C(a, b, -rd, 0, fl, h=h - (.0 if tl == 'plat' or r.random() < .5 else .3)); j = tl in ('plat', '4a', 'laje', 'meia') or r.random() < .35
        if j: T(tl, 0, W, -D, 0, h, pl=PL); postes(0, a, -.16, h, 2) if V == 'L' else (postes(0, .32, -.16, h, 1), postes(W - .32, W, -.16, h, 1)); G['rec'] = (*mir(0, a), -rd); G['piso'].append((*mir(0, a), -rd, 0)); V == 'T' and G['piso'].append((*mir(b, W), -rd, 0))
        else: T('l2' if tl == 'f2' else tl, 0, W, -D, -rd, h); hw = G['C'][-1]['h']; T('f2', a, b, -rd - (D - rd) * .5, 0, hw, frente=1); G['rec'] = (*mir(0, a), -rd) if r.random() < .6 or g else None
        if not j and G['rec']: T('meiaf', 0, a, -rd, 0 if g else -.3, h - .7, b=.15, oit=0, h=.4); postes(0, a, -.2 if g else -.45, h - .7, 2); G['piso'].append((*mir(0, a), -rd, 0)); V == 'T' and None
        if V == 'L' and g and G.get('rec'): G['gar'] = dict(x=sum(mir(0, a)) / 2, z=0, w=min(3.4, a - .5), aberta=1)
    elif V in ('dois', 'sobdois'):
        s = W * float(um(r, (.42, .5, .58))); rd = min(2.6, D * .2); f2 = fl if V == 'dois' else fl - 1; h2 = pe * f2 + .1 - (.45 if V == 'dois' else 0); C(0, s, -D, 0, fl); C(s, W, -D * float(um(r, (1, .85))), -rd, f2, e['cor2'], h=h2); z0 = G['C'][-1]['q'][2]; T(tl, 0, s, -D, 0, h, pl=PL); T(tl if tl != 'f2' else 'l2', s, W, z0, -rd, h2, pl=P2)
        if e['garagem'] == 'aberta' and W - s > 3: G['rec'] = (*mir(s, W), -rd)
    elif V in ('gar', 'sobgar'):
        gw = min(3.8, W * .36); g0 = float(um(r, (0, 1.2))); gd = min(D, g0 + 6.); hg = 2.65; ab = e['garagem'] == 'aberta'; C(gw, W, -D, 0, fl)
        if ab: C(0, gw, -gd, -gd + .15, 1, h=hg, so='a'); postes(.0, gw, -g0 - .16, hg, 2); G['piso'].append((*mir(0, gw), -gd, -g0))
        else: C(0, gw, -gd, -g0, 1, e['cor2'], h=hg)
        t = um(r, ('plat', 'laje') if tl in ('plat', 'laje') else ('plat', 'meiaf', 'meia')); T(t, 0, gw, -gd, -g0, hg, pl=.35, b=.1, tel='fibro', h=.5, forro=ab); T(tl, gw, W, -D, 0, h, pl=PL); G['gar'] = dict(x=sum(mir(0, gw)) / 2, z=-g0, w=min(3., gw - .6), aberta=ab, c=None if ab else 1)
    elif V == 'puxado': d1 = D * .62; C(0, W, -d1, 0, fl); C(W * .15, W, -D, -d1, 1, 0xd6d1c4, h=h - .5, mat='reboco'); T(tl if tl != '4a' else 'l2', 0, W, -d1, 0, h); T('meia', W * .15, W, -D, -d1, h - .62, b=.15, tel='fibrovelho', h=.5)
    elif V == 'sobrec': rd = min(2., D * .18); C(0, W, -D, 0, 1); C(0, W, -D, -rd, fl, y0=pe); T(tl, 0, W, -D, -rd, h, pl=PL); G['sac'].append((*mir(0, W), -rd, 0, pe + .1, 1))
    elif V == 'sobparc':
        s = W * float(um(r, (.5, .6, .68))); C(0, W, -D, 0, 1); z = -D * float(um(r, (0, .12))); C(0, s, -D, z, fl, um(r, (e['cor'], e['cor2'])), y0=pe); T(tl, 0, s, -D, z, h, pl=PL); t = um(r, ('terraco', tl if tl in ('plat',) else 'meia2'))
        if t == 'terraco': G['sac'].append((*mir(s, W), -D * .6, 0, pe + .1, 1)); T('laje_', s, W, -D, 0, pe + .1)
        elif t == 'plat': T('plat', s, W, -D, 0, pe + .1, pl=.5)
        else: T('meial', s, W, -D, 0, pe + .1, b=.35)
    elif V == 'anexo': s = W * .72; C(0, s, -D, 0, 1, h=h); C(s, W, -D * .7, -.6, 1, e['cor2'], h=h); T(tl, 0, s, -D, 0, h); T('plat', s, W, -D * .7, -.6, h, pl=.5)
    elif V == 'meio': C(0, W, -D, 0, 1); T(tl, 0, W, -D, 0, h, pl=PL + .3)
    else: C(0, W, -D, 0, fl); T(tl, 0, W, -D, 0, h, pl=PL)
    # porta e garagem
    fr = max(range(len(G['C'])), key=lambda j: (G['C'][j]['q'][3] + min(3, G['C'][j]['q'][1] - G['C'][j]['q'][0]) * .3 - (9 if G['C'][j].get('y0') or G['C'][j].get('so') else 0))); q = G['C'][fr]['q']
    if G.get('rec') and not (G['gar'] and G['rec'][1] - G['rec'][0] < 5): x0, x1, z = G['rec']; b = next((j for j, k_ in enumerate(G['C']) if abs(k_['q'][3] - z) < .05 and k_['q'][0] < (x0 + x1) / 2 < k_['q'][1]), fr); G['porta'] = dict(c=b, x=float(np.clip((x0 + x1) / 2 + (x1 - x0) * .2 * (1 if e['espelho'] else -1), x0 + .6, x1 - .6)), z=z, w=.9)
    elif G.get('rec') and G['gar']: x0, x1, z = G['rec']; G['porta'] = dict(c=0, x=x0 + .75 if e['espelho'] == 0 else x1 - .75, z=z, w=.9)
    else: G['porta'] = dict(c=fr, x=q[0] + (q[1] - q[0]) * float(um(r, (.22, .5, .78))), z=q[3], w=.9 if e['tipo'] != 'predio' else 1.8)
    if not G['gar'] and e['garagem'].startswith('porta') and e['tipo'] not in ('loja', 'galpao', 'predio', 'obra', 'madeira') and not fundo and not i: # portão na própria fachada
        n = 2 if e['garagem'] == 'porta2' and q[1] - q[0] > 8 else 1
        if q[1] - q[0] > 6.4 or fr != G['porta']['c']: gx = q[0] + 2. if e['espelho'] else q[1] - 2.; G['gar'] = dict(x=gx, z=q[3], w=2.8, c=fr, n=n, aberta=0); G['porta'] = dict(c=fr, x=float(np.clip(q[0] + q[1] - gx, q[0] + .9, q[1] - .9)), z=q[3], w=.9) if fr == G['porta']['c'] else G['porta']
    if e['tipo'] == 'predio': w = 3.4; G['gar'] = dict(x=2.3 if e['espelho'] else W - 2.3, z=0, w=3., c=0, aberta=0) if W > 8 else None; G['porta'] = dict(c=0, x=W - 2 if e['espelho'] and W > 8 else min(2., W / 2), z=0, w=1.8)
    if e['tipo'] == 'galpao' and not fundo and not i: a, b = G['C'][0]['q'][:2]; w = b - a; n = max(1, round(w / 11)); G['gar'] = dict(x=a + w / (n * 2), z=G['C'][0]['q'][3], w=round(min(4.4, w / n - 2.2), 1), c=0, n=n, passo=w / n, aberta=0); G['porta'] = dict(c=0, x=a + w / (n * 2) + G['gar']['w'] / 2 + .9, z=G['C'][0]['q'][3], w=.9)
    l.planos[k] = G; return G
# ---------- vãos ----------
def exposto(G, j, f, u, y): # ponto da face f do corpo j fica ao ar livre?
    x0, x1, z0, z1 = G['C'][j]['q']; x, z = dict(a=(x0 + u, z1 + .4), d=(x1 + .4, z1 - u), f=(x1 - u, z0 - .4), e=(x0 - .4, z0 + u))[f]; return not any(i != j and k['q'][0] < x < k['q'][1] and k['q'][2] < z < k['q'][3] and k.get('y0', -9) <= y < k['h'] + .3 for i, k in enumerate(G['C']))
def vaos(G, j, e, r): # janelas, portas e portões de cada face do corpo
    K = G['C'][j]; x0, x1, z0, z1 = K['q']; W, D, pe = x1 - x0, z1 - z0, e['pe']; F = dict(a=[], d=[], f=[], e=[]); cheio = dict(a=[], d=[], f=[], e=[]); po, ga = G['porta'], G['gar']; gal = e['tipo'] == 'galpao'
    def poe(f, v, folga=.15): cheio[f].append((v['x'] - folga, v['x'] + v['w'] + folga, v['y'], v['y'] + v['h'])); F[f].append(v)
    livre = lambda f, a, b, y, Y: a > .12 and b < (W if f in 'af' else D) - .12 and not any(a < q[1] and b > q[0] and y < q[3] and Y > q[2] for q in cheio[f]) and all(exposto(G, j, f, u, y + .3) for u in (a, (a + b) / 2, b))
    if ga and ga.get('c') == j:
        for i in range(ga.get('n', 1)):
            h = 2.35 if not gal else min(4.4, K['h'] - 1.3); w = ga['w']; x = ga['x'] - x0 - w / 2 + (i * ga['passo'] if 'passo' in ga else i * (w + .5) * (1 if e['espelho'] else -1))
            if x > .2 and x + w < W - .2: poe('a', dict(k='G', x=x, y=.02, w=w, h=h, c=e['gcor'], pt=1 if gal else e['gpt'], rc=e['rc']), .2)
    if po and po['c'] == j and e['tipo'] != 'loja':
        w = po['w']; x = float(np.clip(po['x'] - x0 - w / 2, .2, W - w - .2))
        if livre('a', x, x + w, 0, 2) or not F['a']: poe('a', dict(k=e['porta'] if w < 1.5 else 'V', x=x, y=.02, w=w, h=2.1, c=e['pcor'] if w < 1.5 else e['jc'], rc=e['rc']), .3); po['ok'] = 1
    ab = e['jan'] == 'v'; mod = e['tipo'] == 'moderna'
    for n in range(K['fl'] if not gal else 1):
        y = n * pe
        if y < K.get('y0', -1) - .1: continue
        for f in 'adef':
            w_ = W if f in 'af' else D; m = max(1, int((w_ - .6) / (3. if f == 'a' else 3.8 if not gal else 5))); 
            if w_ < 1.4 or (K.get('so') and f != K['so']) or K.get('so'): continue
            for i in range(m):
                c = (i + .5) * w_ / m; jw, jh, yj, k = e['jw'], e['jh'], y + 2.1 - e['jh'] + .02, e['jan']
                if gal: jw, jh, yj, k = 2., .7, K['h'] - 1.2, 'b'
                elif f != 'a' and r.random() < .22: continue
                elif f == 'a' and w_ / m > 3.5 and (i + e['sd']) % 3 == 0 and k in 'ctm': jw = 2.2
                elif f != 'a' and r.random() < .3: jw, jh, yj, k = .6, .5, y + 1.6, 'b'
                elif f != 'a': jw, jh, yj, k = 1.2, 1.1, y + 1.02, 'f' if k in 'vfq' and r.random() < .5 else 'c' # de lado e no fundo, poucas medidas: a quadra inteira divide as mesmas peças
                elif mod and f == 'a': q = r.random(); jw, jh, yj, k = (.6, 2., y + .3, 'm') if q < .2 else (1.8, .6, y + 1.7, 'm') if q < .35 else (1.8, 1.6, y + .7, k) if q < .6 else (jw, jh, yj, k)
                elif n and f == 'a' and (any(q[0] - .1 <= x0 + c <= q[1] + .1 and abs(z1 - q[2]) < .1 for q in G['sac']) or any(q[0] < x0 + c < q[1] and abs(z1 - q[2]) < .1 for q in G.get('var', ()))): jw, jh, yj, k = 1.5, 2.1, y + .12, 'X'
                g = jw * .52 if k == 'v' else 0
                for dx in (0, .5, -.5, .9, -.9):
                    a = c - jw / 2 + dx
                    if livre(f, a - g, a + jw + g, yj, yj + jh): poe(f, dict(k=k, x=a, y=yj, w=jw, h=jh, c=e['jc'] if k not in 'bX' or e['jan'] in 'mt' else 0xd4d6d6, rc=e['rc'], r=0 if f == 'a' else 2 if f == 'f' else 1, g=e['jg'] if n == 0 and k in 'cqbt' and f == 'a' and jw > .7 else 0, gc=e['gc'] if e['gc'] in (BC, PT) else BC, mo=e['mold'] if f == 'a' and k != 'v' else 0, moc=e['moc']), .15 + g); break
    for n in range(K['fl'] if not K.get('so') else 0): # fachada larga: todo pano cego de mais de 3,6 m na frente ganha janela
        y = n * pe if not gal else K['h'] - 3.2
        if y < K.get('y0', -1) - .1 or gal and n: continue
        k = e['jan'] if e['jan'] not in 'O' else 'c'; jw, jh, yj = (e['jw'], e['jh'], y + 2.12 - e['jh']) if not gal else (2., .7, y + 2.); k = 'b' if gal else k
        for _ in range(12):
            B = sorted([(-9, .3), (W - .3, W + 9)] + [q[:2] for q in cheio['a'] if q[2] < yj + jh and q[3] > yj]); g = max(((b[0] - a, a, b[0]) for a, b in zip([(-9, .3)] + [(0, max(q[1] for q in B[:i + 1])) for i in range(1, len(B))], B[1:]) for a in (a[1],)), default=(0, 0, 0))
            if g[0] < (3.6 if not gal else 5.5): break
            m = max(1, round(g[0] / (3.4 if not gal else 5))); w = min(g[0] / m - .5, jw * (1.25 if g[0] / m > 3.2 and k in 'cmt' else 1)); f = jw * .52 if k == 'v' else 0; pos = 0
            for i in range(m):
                a = g[1] + (i + .5) * g[0] / m - w / 2
                if livre('a', a - f, a + w + f, yj, yj + jh): poe('a', dict(k=k, x=a, y=yj, w=round(w, 1), h=jh, c=e['jc'] if k != 'b' else 0xd4d6d6, rc=e['rc'], r=0, g=e['jg'] if n == 0 and k in 'cqbt' else 0, gc=e['gc'] if e['gc'] in (BC, PT) else BC, mo=e['mold'] if k != 'v' else 0, moc=e['moc']), .15 + f); pos = 1
                else: cheio['a'].append((a, a + w, yj, yj + jh))
    return F
def topo(G, k): # onde se pisa em cima do corpo: o miolo da platibanda, a laje ou o alto da parede
    q = k['q']; t = next((t for t in G['T'] if t[1] < (q[0] + q[1]) / 2 < t[2] and t[3] < (q[2] + q[3]) / 2 < t[4] and abs(t[5] - k['h']) < .6), None)
    return k['h'] if not t else t[5] + (chao_plat(t[6].get('pl', .6)) if t[0] == 'plat' else .14 if t[0] == 'laje' else .01 if t[0] == 'laje_' else 0)
# ---------- a casa ----------
def guarda(p, e, a, b, y, z, tipo=None): # guarda-corpo no plano da fachada
    t = tipo or e['sacada']
    with p.em(mv(0, 0, z)):
        if t == 'muro': p.mat('reboco', e['cor2'], 3); p.cx(a, b, y, y + .95, -.12, 0, 0, 'b')
        else: grade2(p, a, b, y + .06, y + 1.02, e['jc'] if t == 'vidro' else e['gc'], 'w' if t == 'vidro' else um(np.random.default_rng(e['sd']), 'vhd'), -.06)
def degrau(p, l, c, x, z, w, y=0): # degraus da porta até o chão do quintal
    q = c['a'] + c['u'] * x + c['v'] * (z + .5); d = c['y0'] + y - l.b_.W.H(*q) - .1; n = int(min(7, max(0, round(d / .18))))
    for i in range(n): p.mat('concreto', 0xb0aba0); p.cx(x - w / 2, x + w / 2, max(p.low, y - d - .35), y - (i + 1) * d / (n + 1), z + .05 + i * .28, z + .05 + (i + 1) * .28, 0, 'tb')
def monta_casa(p, l, c, i=0, fundo=0): MIUDO[0] = [MT[k] for k in ('concreto', 'ladrilho', 'granito')]; casa_(p, l, c, i, fundo); PERTO[0] = 0; MIUDO[0] = (); enxuga(p)
def casa_(p, l, c, i=0, fundo=0):
    G = plano(l, c, i, fundo); e = G['e']; r = np.random.default_rng(G['r']); W, D, pe, tp = c['w'], c['d'], e['pe'], e['tipo']; mad = tp == 'madeira'; b = um(r, (.4, .55, .7)); p.nv = int(r.integers(0, 3))
    if tp == 'galpao' or tp == 'publico' and e['alt']:
        H = e['alt'] or (float(um(r, (5., 5.8, 6.6))) if not fundo else 4.); dh = H - (.9 if e['telhado'] == 'plat' else 1.2) - G['C'][0]['h']
        if tp == 'galpao' and not G.get('alto'): G['alto'] = 1; [k.update(h=k['h'] + dh) for k in G['C']]; G['T'] = [(*t[:5], t[5] + dh, t[6]) for t in G['T']]
    if tp == 'predio': return predio(p, l, c, G, e, r, i)
    if tp == 'loja': return loja(p, l, c, G, e, r)
    if tp == 'obra': return obra(p, l, c, G, e, r)
    up = .4 if mad else 0
    if mad: # casa de tábua levantada do chão
        for k in G['C']:
            if k.get('mat'): continue
            x0, x1, z0, z1 = k['q']; p.mat('borracha', 0x211e1b); p.cx(x0 + .2, x1 - .2, p.low, up, z0 + .2, z1 - .2, 0, 'cb'); p.mat('concreto' if r.random() < .6 else 'tijolo', 0xa9a499); [p.cx(x - .16, x + .16, p.low, up, z - .16, z + .16, 0, 'cbt') for x, z in [(x, z1 - .17) for x in np.linspace(x0 + .17, x1 - .17, 3)] + [(x, z0 + .17) for x in (x0 + .17, x1 - .17)]]
    M0 = p.M; p.M = p.M @ mv(0, up, 0)
    if e['fl'] > 1 and not G['sac'] and not i and not fundo and e['sd'] % 4 and tp in ('sobrado', 'moderna'): # sacada em balanço na frente do andar de cima
        k = max((k for k in G['C'] if k['fl'] > 1), key=lambda k: k['q'][3]); x0, x1, z0, z1 = k['q']; n = max(1, int((x1 - x0 - .6) / 3.)); s = e['sd'] % n; w_ = (x1 - x0) / n; a, b_ = (max(x0, x0 + s * w_), min(x1, x0 + (s + 1) * w_)) if n > 1 else (x0, x1); G['var'] = [(a, b_, z1)] if min(1.3, -z1 + .9 + max(0, -max(l.lo(c['a'] + c['u'] * x)[1] for x in (0, W)) - .3)) > 1 else []
        for a, b_, z1 in G['var']: p.mat('reboco', e['cor2'], 3); p.cx(a, b_, pe - .06, pe + .1, z1, z1 + 1.05, 0, 't'); guarda(p, e, a, b_, pe + .08, z1 + 1.05); [guardal2(p, e, x, pe + .08, z1, 1.05) for x in (a, b_)]
    for j, k in enumerate(G['C']):
        m = k.get('mat') or (um(np.random.default_rng(e['sd']), ('tabua', 'tabua', 'tabuad')) if mad else 'reboco'); F = {} if k.get('so') else vaos(G, j, e, r); x0, x1, z0, z1 = k['q']; fs = ''.join(f for f in 'adef' if any(exposto(G, j, f, (x1 - x0 if f in 'af' else z1 - z0) * t, y) for t in (.03, .5, .97) for y in (max(.4, k.get('y0', 0)), k['h'] - .4)) and (not k.get('so') or f != 'x'))
        yb = k.get('y0') if k.get('y0') else (0 if mad and m != 'reboco' else None); caixa(p, (*k['q'], k['h']), k['cor'], F, m, e['suj'], (e['bc'], e['barra'], e['bmat']) if e['barra'] and not k.get('y0') and m == 'reboco' else None, fs, yb); k.get('y0') or solido(p, x0, x1, z0, z1, (yb or 0) - 1.5, topo(G, k) + up)
        if k['fl'] > 1 and e['friso'] and not k.get('y0') and tp in ('sobrado', 'publico'): p.mat('reboco', e['moc'], 3); [p.cx(x0 - .04, x1 + .04, n * pe - .12, n * pe + .02, z0 - .04, z1 + .04, 0, 'bt') for n in range(1, k['fl'])]
        if e['desc'] and m == 'reboco' and not k.get('so') and j < 2 and tp != 'galpao': descida2(p, x0 + .12, k['h'] - .05 if not k.get('y0') else k['h'] - .05, z1, BR if fam_de(k['cor']) != 'chumbo' else 0x5a5d61) if not k.get('y0') and exposto(G, j, 'a', .1, 1) and not any(v['x'] < .3 for v in F.get('a', ())) else None
        if 'toldo' in e['x'] and j == 0 and F.get('a'):
            with p.em(mv(x0, 0, z1)): [toldo2(p, v['x'] - .15, v['y'] + v['h'] + .1, v['w'] + .3, um(np.random.default_rng(e['sd']), (0x8a3a34, 0x3f5e4a, 0x35506e, 0xb7a98c))) for v in F['a'] if v['k'] in 'cbtmq' and v['y'] < pe and v['w'] > .9][:2]
        if mad and m != 'reboco': p.mat('liso', BR); [p.cx(x - .05, x + .05, 0, k['h'], z1 - .03, z1 + .025, 0, 'tb') for x in (x0 + .03, x1 - .03)]
        if tp == 'galpao' and j == 0 and not fundo: n = max(2, round((x1 - x0) / 5.5)); p.mat('reboco', e['cor2'], 3); [p.cx(x - .2, x + .2, p.low, k['h'], z1, z1 + .14, 0, 'tb') for x in np.linspace(x0 + .2, x1 - .2, n + 1) if not any(v['x'] - .1 < x - x0 < v['x'] + v['w'] + .1 for v in F.get('a', ()))]
    for t, x0, x1, z0, z1, y, k in G['T']:
        tel = k.get('tel', e['tel']); alto = y > pe * e['fl'] - .5
        if t == 'laje_': p.mat('caiado', 0xa8a39a, 7); p.quad((x0, y + .01, z1), (x1, y + .01, z1), (x1, y + .01, z0), (x0, y + .01, z0)); continue
        if t == 'meial': meia(p, x0, x1, z0, z1, y, .8, .3, *TEL[tel], e['cor'], 2 if x1 > W - .1 else -2); continue
        cobre(p, t, x0, x1, z0, z1, y, tel, (e['oitao'] if t in ('f2', 'l2') else None) or (e['cor'] if tp != 'galpao' else e['cor2']), b=k.get('b', b), h=k.get('h') if t.startswith('meia') else None, pl=k.get('pl', .6) if tp != 'galpao' else 1.1, tabua=e['cor'] if mad and t == 'f2' else None, forro=k.get('forro', 1), beira=BR if mad else um(np.random.default_rng(e['sd'] + 1), (0xdedbd2, 0x5b4638, e['cor2'])), capa=e['cor2'] if e['sd'] % 3 == 0 else None) if t not in ('meia', 'meiaf') or k.get('oit', 1) else meia(p, x0, x1, z0, z1, y, k.get('h', .5), k.get('b', .3), *TEL[tel], e['cor'], 1 if t == 'meia' else -1, 0)
    for x0, x1, z0, z1 in G['piso']: p.mat('ladrilho' if e['sd'] % 2 else 'concreto', um(np.random.default_rng(e['sd'] + 2), (0x9c6b58, 0xb9b2a4, 0x8d8a83))); p.cx(x0, x1, p.low - up, .0, z0, z1, 0, 'tb')
    for x, z, y in G['P']: pilar(p, x, z, p.low - up if not mad else -.4, y, (e['cor'] if e['sd'] % 2 else BR) if e['pilar'] in (0, 1) else um(np.random.default_rng(e['sd']), MADEIRAS) if e['pilar'] == 2 else e['gc'], e['pilar'])
    for x0, x1, z0, z1, y, cheio in G['sac']: # terraço sobre o térreo
        p.mat('ladrilho', 0xa79f90); p.quad((x0, y + .02, z1), (x1, y + .02, z1), (x1, y + .02, z0), (x0, y + .02, z0)); guarda(p, e, x0 + .05, x1 - .05, y, z1)
        for q, L_, xx in (('d', z1 - z0, x1), ('e', z1 - z0, x0)):
            with p.lado(q, x0, x1, z0, z1):
                if abs(xx - (W if q == 'd' else 0)) < .1: guarda(p, e, .05, L_, y, 0)
    po = G['porta']; ga = G['gar']
    if po and po.get('ok'): 
        rec = any(q[0] - .1 < po['x'] < q[1] + .1 and po['z'] < q[3] - .5 for q in G['piso']); degrau(p, l, c, po['x'], next((q[3] for q in G['piso'] if q[0] - .1 < po['x'] < q[1] + .1), po['z']) if rec else po['z'], 1.5, 0)
        if not rec and tp in ('moderna', 'alvenaria', 'sobrado', 'publico') and e['sd'] % 3: p.mat('concreto' if tp != 'moderna' else 'reboco', e['cor2'], 4); p.cx(max(0, po['x'] - .9), min(W, po['x'] + .9), 2.4, 2.54, po['z'], po['z'] + .9, 0, 't') # marquise da porta
        elif not rec and mad: meia(p, max(.1, po['x'] - .9), min(W - .1, po['x'] + .9), po['z'], po['z'] + 1., 2.3, .35, .05, *TEL['fibrovelho'], e['cor'], -1, 0)
    if e['painel'] and po and po['c'] < len(G['C']): # painel de ripa junto da porta, na altura toda do corpo
        k = G['C'][po['c']]; x = po['x'] + (.55 if po['x'] < sum(k['q'][:2]) / 2 + 1 else -1.55); hp = min(k['h'], pe) - .02; ok = x > k['q'][0] + .05 and x + 1 < k['q'][1] - .05 and not (ga and abs(ga['x'] - x - .5) < ga['w'] / 2 + .6)
        if ok: p.mat(e['pmat'], e['pcm'] if e['pmat'] == 'enrolar' else 0x8a7f72 if e['pmat'] == 'pedra' else 0x7b7f80, 0 if e['pmat'] == 'enrolar' else None, 1, 3); y0_ = 0; p.cx(x, x + .5, y0_, hp, po['z'], po['z'] + .05, 0, 'tb')
    # miudezas do telhado e das paredes
    X = e['x']; k = G['C'][0]; x0, x1, z0, z1 = k['q']; t0 = G['T'][0]; hx_ = k['h']; an = {'plat': 'topo', 'laje': 'topo'}.get(t0[0])
    if 'caixa' in X and an and min(x1 - x0, z1 - z0) > 4:
        yc = t0[5] + (max(.02, t0[6].get('pl', .6) - .45) if an and t0[0] == 'plat' else .14); xc = x0 + (x1 - x0) * .25; zc = z0 + (z1 - z0) * .4
        if e['sd'] % 2 and t0[0] == 'plat': plat(p, xc - .9, xc + .9, zc - .9, zc + .9, yc, 1.7, e['cor2'], forro=0) # torrinha
        else: caixadagua2(p, xc, yc, zc, e['sd'] % 4 == 2)
    if 'chamine' in X and t0[0] in ('f2', 'l2', '4a'): chamine(p, x0 + (x1 - x0) * .8, hx_ + .5, z0 + (z1 - z0) * .22, 1.3)
    if 'antena' in X: 
        if e['sd'] % 2 or t0[0] in ('4a', 'l2', 'f2'):
            with p.lado('d' if e['espelho'] else 'e', x0, x1, z0, z1): antena2(p, (z1 - z0) * (.15 if e['espelho'] else .85), hx_ - .55, 0)
        else: antena2(p, x0 + .8, hx_ + .3, z0 + 1., 1)
    if 'ac' in X and tp != 'galpao':
        with p.lado('e' if e['espelho'] else 'd', x0, x1, z0, z1): exposto(G, 0, 'e' if e['espelho'] else 'd', (z1 - z0) * .5, 2.4) and arcond(p, (z1 - z0) * .5, hx_ - .72, 0)
    if 'solar' in X and t0[0] == 'l2' and tp not in ('madeira', 'galpao'): inc = math.atan((.32 if TEL[e['tel']][1] == 'telha' else .18) * 1.1); q = (t0[4] - t0[3]) / 2; [solar(p, (t0[1] + t0[2]) / 2 + s, t0[5] + .06 + math.tan(inc) * q * .3, t0[4] - q * .3, inc) for s in (-1.05, 1.05)]
    if 'medidor' in X and e['muro'] == 'nenhum': medidor2(p, x0 + .35, 1.5, z1)
    if e['letreiro'] and not i and not fundo: letreiro(p, e, *G['C'][0]['q'][:2], min(G['C'][0]['h'] - .1, pe + .5), G['C'][0]['q'][3] + .02)
    p.M = M0
def letreiro(p, e, x0, x1, y, z, h=.75): # faixa com o nome lido na ficha
    t = e['letreiro']; s = t['t']; w = min(x1 - x0 - .4, max(2.4, len(s) * .3)); m = (x0 + x1) / 2; p.mat('liso', t['f']); p.cx(m - w / 2, m + w / 2, y - h / 2, y + h / 2, z, z + .1, 0, 't'); a = min(.36, (w - .4) / max(1, len(s)) * 1.45); texto(p, s, m, y - a * .4, a, z + .1, t['l'], larg=min(w - .3, a * .72 * len(s)))
def bandas(p, W, D, y, c, e=.05, h=.16): p.mat('reboco', c, 3); p.cx(-e, W + e, y - h / 2, y + h / 2, -D - e, e, 0, '')
def faixa(p, a, b, y0, y1, vs, cor, z=.015): # pintura de outra cor num pedaço da fachada, com os vãos recortados
    p.mat('reboco', cor, 5)
    with perto(): [qd(p, *q, z) for q in panos(a, b, y0, y1, [v for v in vs if v['x'] < b and v['x'] + v['w'] > a])]
def predio(p, l, c, G, e, r, i=0): # térreo de lojas, de garagens ou de apartamentos; em cima, prumadas de sacada e de janela
    W, D, pe, fl = c['w'], c['d'], e['pe'], e['fl']; h = pe * fl + .1; col = max(2, round(W / 3.5)); cw = W / col; F = dict(a=[], d=[], f=[], e=[]); po, ga = G['porta'], G['gar']; rs = e['volume'] == 'rasgo'; sd = e['sd']; est = (sd // 2) % 3; w_ = min(1.8, cw - .9)
    s = [q for q in ([0, col - 1], list(range(1, col, 2)), [col // 2 - 1, col // 2] if col > 3 else [col // 2], [q for q in range(col) if q % 3 != 1])[sd % 4] if 0 <= q < col] if e['sacada'] != 'nao' else []
    if len(s) == col: s = s[:1]
    ga = None if i else ga; pc = 0 if i else int(np.clip(po['x'] // cw, 0, col - 1)); gc = -1 if not ga else int(np.clip(ga['x'] // cw, 0, col - 1)); gc = gc if gc != pc else (pc + 1) % col
    J = lambda x, y, w=None, r_=0, k=None, h_=None, **q: dict(k=k or e['jan'], x=x, y=y, w=w or min(e['jw'], cw - .5), h=h_ or e['jh'], c=e['jc'], rc=e['rc'], r=r_) | q
    for q in range(col): # térreo
        x = (q + .5) * cw
        if q == pc and not i: F['a'].append(J(x - w_ / 2, .02, w_, 0, 'V', 2.3)); po.update(x=x, ok=1); G['pc'] = x
        elif q == gc or est == 1 and (q + sd) % 3: w = round(min(3., cw - .5), 1); F['a'].append(J(x - w / 2, .02, w, 0, 'G', 2.35, c=e['gcor'], pt=e['gpt']))
        elif est == 0: w = round(cw - .7, 1); F['a'].append(J(x - w / 2, .1 if (q + sd) % 3 else .02, w, 0, 'W' if (q + sd) % 3 else 'G', 2.35, c=e['jc'] if (q + sd) % 3 else 0x9a9da0, pt=1))
        else: F['a'].append(J(x - min(e['jw'], cw - .5) / 2, 2.12 - e['jh'], g=1 if e['jan'] in 'cqbt' else 0, gc=e['gc'] if e['gc'] in (BC, PT) else BC))
    for n in range(1, fl):
        for q in range(col):
            x = (q + .5) * cw
            if q in s: F['a'].append(J(x - w_ / 2, n * pe + .1, w_, 0, 'X', 2.1)); a, b = max(.05, x - 1.45), min(W - .05, x + 1.45); p.mat('reboco', e['cor2'], 3); p.cx(a, b, n * pe - .1, n * pe + .08, 0, 1.15, 0, 't'); guarda(p, e, a, b, n * pe + .06, 1.15); [guardal(p, e, x_, n * pe + .06, 1.15) for x_ in (a, b)]
            else: F['a'].append(J(x - min(e['jw'], cw - .5) / 2, n * pe + 2.12 - e['jh']))
    for f, w in (('d', D), ('e', D), ('f', W)):
        m = max(1, int(w / 4.2)); F[f] = [J((q + .5) * w / m - (.6 if q % 2 else 1.2) / 2, n * pe + (1.02 if q % 2 == 0 else 1.6), 1.2 if q % 2 == 0 else .6, 2 if f == 'f' else 1, 'c' if q % 2 == 0 else 'b', 1.1 if q % 2 == 0 else .5) for n in range(fl) for q in range(m)]
    caixa(p, (0, W, -D, 0, h), e['cor'], F, suj=.6); solido(p, 0, W, -D, 0, -1.5, h + chao_plat(.95)); pin = sd % 5
    if pin < 3: [faixa(p, q * cw + .02, (q + 1) * cw - .02, pe, h + (.93 if pin == 2 else 0), F['a'], e['cor2']) for q in s] # prumada das sacadas na segunda cor
    if est != 2 or pin > 2: faixa(p, 0, W, -.02, pe - .2, F['a'], e['bc'] if e['bmat'] != 'reboco' else e['cor2']) # térreo de outra cor
    if rs: q = next((q for q in range(col) if q not in s), None); x = (q or 0) * cw; q is not None and (p.mat('reboco', e['cor2'], 5), p.cx(x + .04, x + .3, pe, h + .9, 0, .1, 0, 'tb'), p.cx(x + cw - .3, x + cw - .04, pe, h + .9, 0, .1, 0, 'tb'))
    elif sd % 2: p.mat('reboco', e['cor2'], 3); [p.cx(-.04, W + .04, n * pe - .12, n * pe + .02, 0, .05, 0, 't') for n in range(2, fl)]
    p.mat('reboco', e['cor2'], 3); p.cx(-.04, W + .04, pe - .2, pe + .0, 0, .5, 0, 't'); plat(p, 0, W, -D, 0, h, .95, e['cor'] if sd % 3 else e['cor2'], capa=e['cor2'], forro=0); x = W * .5; min(W, D) > 7 and (plat(p, x - 1.7, x + 1.7, -D * .6 - 1.5, -D * .6 + 1.5, h + .4, 2.4, e['cor2'], forro=0), caixadagua2(p, x + 2.6, h + .5, -D * .6, 1)); i or degrau(p, l, c, po['x'], 0, 2.2)
    for n in range(1, fl):
        with p.lado('d' if e['espelho'] else 'e', 0, W, -D, 0): arcond(p, D * .5, n * pe + .3, 0)
    if e['letreiro'] and not i: T = ''.join('x' if q in s else 'o' for q in range(col)); m = max(re.finditer('o+', T), key=lambda m: m.end() - m.start(), default=None); letreiro(p, e, m.start() * cw if m else 0, m.end() * cw if m else W, pe - .1, .5, .6) # onde não há sacada por cima
def guardal(p, e, x, y, z): # lado da sacada
    with p.em(mv(x, 0, 0, -math.pi / 2)): guarda(p, e, .05, z, y, .03 if x > 1 else -.03)
def guardal2(p, e, x, y, z, w): # lado da sacada em balanço, a partir da parede
    with p.em(mv(x, 0, z + w, math.pi / 2)): guarda(p, e, .03, w, y, 0)
def loja(p, l, c, G, e, r):
    W, D, pe, fl = c['w'], c['d'], max(e['pe'], 3.1), e['fl']; H0 = (e['alt'] or 4.2) - 1. if fl < 2 else pe; h = H0 + (fl - 1) * e['pe'] + .1; n = max(1, round(W / 4.6)); w = W / n; nj = max(n, round(W / 3.3)); F = dict(a=[], d=[], f=[], e=[]); mo = r.permutation(n); rec = e['volume'] == 'recuado' and fl > 1 and D > 7; bal = .9 if e['volume'] == 'balanco' else 0; esc_ = int(r.integers(0, n)) if fl > 1 else -1
    for i in range(n):
        x = i * w; q = r.random()
        if i == esc_: F['a'].append(dict(k='A', x=x + .3, y=.02, w=.9, h=2.1, c=e['pcor'] if e['porta'] == 'A' else 0xe4e4e0, rc=e['rc'])); x += 1.3; g = w - 1.65
        else: x += .35; g = w - .7
        g = min(g, 4.2)
        if g < 1.2: continue
        if q < .5: F['a'].append(dict(k='G', x=x, y=.02, w=round(g, 1), h=2.6, c=e['gcor'] if e['gpt'] != 3 else 0x9a9da0, pt=1, rc=e['rc']))
        else: F['a'].append(dict(k='W', x=x, y=.1, w=round(g, 1), h=2.45, c=e['jc'], rc=e['rc']))
    J = lambda x, y, w_=1.2, r_=1, k='c', h_=1.1: dict(k=k, x=x, y=y, w=w_, h=h_, c=e['jc'], rc=e['rc'], r=r_)
    for f, L_ in (('d', D), ('e', D), ('f', W)): m = max(1, int(L_ / 4)); F[f] = [J((i + .5) * L_ / m - .6, H0 * k_ + (k_ - 1) * 0 + (k_ and (k_ - 1) * (e['pe'] - H0)) + 1.05) for k_ in range(fl) for i in range(m) if r.random() < .7]
    z = -1.6 if rec else 0; up = [J((i + .5) * W / nj - e['jw'] / 2, H0 + k_ * e['pe'] + (1. if (i + k_) % 3 else .12), e['jw'] if (i + k_) % 3 else 1.5, 0, e['jan'] if (i + k_) % 3 else 'X', e['jh'] if (i + k_) % 3 else 2.1) for k_ in range(fl - 1) for i in range(nj)]
    if not rec and not bal: F['a'] += up; caixa(p, (0, W, -D, 0, h), e['cor'], F, suj=e['suj'], barra=(e['bc'], min(.8, e['barra'] * .6), e['bmat']) if e['barra'] else None)
    else: caixa(p, (0, W, -D, 0, H0 + .1), e['cor'], {k: [v for v in q if v['y'] < H0 - .3] for k, q in F.items()}, suj=e['suj']); caixa(p, (0, W, -D, z + bal, h), e['cor2'] if bal else e['cor'], {'a': up} | {k: [dict(v) for v in F[k] if v['y'] > H0 and v['x'] + v['w'] < (D + z if k != 'f' else W) - .1] for k in 'def'}, suj=e['suj'], y0=H0); p.mat('ladrilho', 0xa79f90); p.quad((0, H0 + .11, 0), (W, H0 + .11, 0), (W, H0 + .11, z), (0, H0 + .11, z)) if rec else None; bal and (p.mat('reboco', e['cor2'], 3), p.quad((0, H0, 0), (W, H0, 0), (W, H0, bal), (0, H0, bal)))
    t_ = h + (chao_plat(.9) if fl < 2 or e['telhado'] == 'plat' else 0); solido(p, 0, W, -D, z, -1.5, t_); rec and solido(p, 0, W, z, 0, -1.5, H0 + .11)
    if rec: guarda(p, e, .1, W - .1, H0 + .1, 0)
    for v in F['a']:
        if v['k'] == 'X': guarda(p, e, v['x'] - .1, v['x'] + v['w'] + .1, v['y'] - .06, .08)
    m = e['sd'] % 3
    if not bal and m == 0: p.mat('reboco', e['cor2'], 3); p.cx(0, W, 2.82, 2.98, 0, 1., 0, 't') # marquise de laje
    if m == 1 and not bal: # toldo de lona
        p.mat('liso', um(r, (0x8a3a34, 0x3f5e4a, 0x35506e, 0xb7b2a4))); q = [(.2, 2.75, 1.1), (W - .2, 2.75, 1.1), (W - .2, 3.15, .02), (.2, 3.15, .02)]; p.quad(*q); p.quad(*[(a, b_ - .02, z_) for a, b_, z_ in q[::-1]]); p.quad((.2, 2.55, 1.1), (W - .2, 2.55, 1.1), (W - .2, 2.75, 1.1), (.2, 2.75, 1.1))
    if fl < 2 or m != 1:
        if e['letreiro']: letreiro(p, e, 0, W, 3.5 if fl > 1 or H0 < 3.4 else H0 + .1, .02 + bal, .8)
        elif fl < 2: a = um(r, (0xe2e0d8, 0x8b8f91, e['cor2'])); p.mat('liso', a); p.cx(W * .12, W * .88, 3.05, 3.05 + min(.8, h - 3.1 + .5), 0, .09, 0, 't') # testeira sem nome
    t = e['telhado']; cobre(p, 'plat' if fl < 2 else t, 0, W, -D, z + bal, h, e['tel'] if e['tel'] in TEL else 'fibro', e['cor'], pl=.9, forro=0, capa=e['cor2'] if e['sd'] % 2 else None)
    if 'caixa' in e['x'] and (t == 'plat' or fl < 2): caixadagua2(p, W * .3, h + .45, -D * .6, 0)
    if 'ac' in e['x']:
        with p.lado('d' if e['espelho'] else 'e', 0, W, -D, 0): arcond(p, D * .4, H0 - .4, 0)
def obra(p, l, c, G, e, r): # casa em construção: tijolo, pilares, laje e ferro à espera
    W, D, pe, fl = c['w'], c['d'], 2.8, e['fl']; n = max(2, round(W / 3)); up = .55 + .45 * float(r.random())
    O = lambda f, w: [dict(k='O', x=(i + .5) * w / m - .6, y=1.0 if (i or f != 'a') else 0, w=1.2, h=1.15 if (i or f != 'a') else 2.15, rc=0xa8704f) for m in (max(1, int(w / 3.2)),) for i in range(m)]
    caixa(p, (0, W, -D, 0, pe), 0xb9744f, dict(a=O('a', W), d=O('d', D), e=O('e', D), f=[]), 'tijolo'); p.mat('concreto', 0xa7a39a); p.cx(-.1, W + .1, pe, pe + .16, -D - .1, .1, 0); solido(p, 0, W, -D, 0, -1.5, pe)
    X = np.linspace(.12, W - .12, n + 1); p.mat('concreto', 0x9f9b92); [p.cx(x - .11, x + .11, p.low, pe, z - .11, z + .13 if z > -1 else z + .11, 0, 'cb') for x in X for z in (-.1, -D + .1)]; y = pe + .16
    if fl > 1: hp = round(2.6 * up, 2); caixa(p, (0, W, -D, 0, y + hp), 0xb9744f, dict(a=[dict(k='O', x=(i + .5) * W / m - .6, y=y + (.95 if i else 0), w=1.2, h=min(1.15 if i else 2.1, hp - (1.0 if i else .1)), rc=0xa8704f) for m in (max(1, round(W / 3.4)),) for i in range(m) if hp > 2.2 or not i]), 'tijolo', y0=y, faces='ade' if up < .8 else 'adef')
    else: hp = 0
    p.mat('concreto', 0x9f9b92); [p.cx(x - .1, x + .1, y, y + (2.7 if fl > 1 else .5), z - .1, z + .1, 0, 'b') for x in X[::max(1, n // 2)] for z in (-.12, -D + .12)]; p.mat('zinco', 0x7a4e3a); [p.cx(x + a - .008, x + a + .008, y, y + (3.4 if fl > 1 else 1.2), z + a - .008, z + a + .008, 0, 'b') for x in X[::max(1, n // 2)] for z in (-.12, -D + .12) for a in (-.06, .06)]
    p.mat('madeira', 0x9b7d58); [p.cx(x - .04, x + .04, p.low, pe, -1.2 - .04, -1.2 + .04, 0, 'cb') for x in X[:-1] + .8]
