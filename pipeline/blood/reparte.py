"""Separa o que a abertura usa do que só aparece longe da praça. Rode depois de detalhe.mjs e de pele.mjs; pode rodar de novo sem estragar nada.

detalhe.bin fica com os blocos que se veem de onde o jogo começa e detalhe2.bin com os outros, que o jogo pede depois de abrir.
Os quadrados do chão (piso/N.bin) são agrupados de novo: primeiro os que a abertura espera, depois os outros por vizinhança. Nenhum quadrado muda.
Os índices dos dois arquivos passam a vir comprimidos.
Uso: python3 pipeline/blood/reparte.py   (depois: node pipeline/blood/versao.mjs)
"""
import glob, gzip, json, math, os, re, struct

AQUI = os.path.dirname(os.path.abspath(__file__))
B = os.path.join(AQUI, '../../game/blood/')
X, Z = 41.2, -27.8  # onde o jogo começa
FOLGA = 1.1         # sobra na distância, para uma mudança pequena no jogo não deixar nada de fora
PARTE = 200_000     # bytes de cada pedaço do chão


def blood(nome):
    return open(os.path.join(AQUI, '../../blood/jogo', nome)).read()


def le(f):
    d = open(B + f, 'rb').read()
    n = struct.unpack('<I', d[:4])[0]
    t = d[4:4 + n]
    return json.loads(gzip.decompress(t) if t[:2] == b'\x1f\x8b' else t), d[4 + n:]


def grava(f, j, corpo):
    t = gzip.compress(json.dumps(j, separators=(',', ':'), ensure_ascii=False).encode(), 9, mtime=0)
    open(B + f, 'wb').write(struct.pack('<I', len(t)) + t + corpo)


def longe(c):
    return math.hypot(max(c[0] - X, X - c[1], 0), max(c[4] - Z, Z - c[5], 0))


def detalhe():
    j, corpo = le('detalhe.bin')
    outro = open(B + 'detalhe2.bin', 'rb').read() if os.path.exists(B + 'detalhe2.bin') else b''
    ate = [float(x) for x in re.search(r'const ATE: \[f32; \d+\] = \[(.*?)\]', blood('detalhe.blood'))[1].split(',')]
    perto, resto = bytearray(), bytearray()

    def muda(q):
        """Tudo o que tem lugar no arquivo e não é bloco vai para o de perto."""
        if isinstance(q, dict):
            if 'at' in q and 't' in q:
                d = corpo[q['at']:q['at'] + q['t']]
                q['at'] = len(perto)
                perto.extend(d)
            else:
                for v in q.values():
                    muda(v)
        elif isinstance(q, list):
            for v in q:
                muda(v)

    for k, v in j.items():
        if k != 'blocos':
            muda(v)
    for q in j['blocos']:
        d = (outro if q.pop('l', 0) else corpo)[q['at']:q['at'] + q['t']]
        fora = longe(q['c']) > (ate[q['k']] + 40) * FOLGA
        para = resto if fora else perto
        q['at'] = len(para)
        para.extend(d)
        if fora:
            q['l'] = 1
    grava('detalhe.bin', j, bytes(perto))
    open(B + 'detalhe2.bin', 'wb').write(resto)
    print('detalhe', os.path.getsize(B + 'detalhe.bin'), 'e', len(resto))


def piso():
    j, corpo = le('pele.bin')
    partes = [open(f'{B}piso/{k}.bin', 'rb').read() for k in range(j['partes'])]
    ate = [float(x) for x in re.findall(r'=> Couro \{ ate: ([\d.]+)', blood('pele.blood'))]
    abre = float(re.search(r'const PISO_ABRINDO: f32 = ([\d.]+)', blood('piso.blood'))[1])
    dados = [partes[q['p']][q['at']:q['at'] + q['t']] for q in j['blocos']]
    assert all(len(d) == q['t'] for d, q in zip(dados, j['blocos']))

    def ordem(i):
        q = j['blocos'][i]
        c = q['c']
        d = longe(c)
        if d <= (min(ate[q['k']], abre) + 40) * FOLGA:
            return 0, 0, 0, d
        return 1, (c[0] + c[1]) // 768, (c[4] + c[5]) // 768, d

    novas, antes = [], None
    for i in sorted(range(len(dados)), key=ordem):
        o = ordem(i)[:3]
        if o != antes or len(novas[-1]) + len(dados[i]) > PARTE:
            novas.append(bytearray())
            antes = o
        q = j['blocos'][i]
        q['p'], q['at'] = len(novas) - 1, len(novas[-1])
        novas[-1].extend(dados[i])
    for f in glob.glob(B + 'piso/*.bin'):
        os.remove(f)
    for k, d in enumerate(novas):
        open(f'{B}piso/{k}.bin', 'wb').write(d)
    j['partes'] = len(novas)
    grava('pele.bin', j, corpo)
    n = 1 + max(q['p'] for i, q in enumerate(j['blocos']) if ordem(i)[0] == 0)
    print('piso', len(novas), 'pedaços; a abertura pede', n, 'com', sum(map(len, novas[:n])), 'bytes; pele.bin', os.path.getsize(B + 'pele.bin'))


if __name__ == '__main__':
    detalhe()
    piso()
