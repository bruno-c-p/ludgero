import glob, gzip, json, math, os, re, sys
import numpy as np
from scipy.cluster.hierarchy import fcluster, linkage
from shapely.geometry import Polygon
from shapely.ops import unary_union
from shapely.strtree import STRtree
import aerial
from district import GAME, HERE, inside, original_id, world_

SMALLEST, COVERED, REACH, HAND_MADE, FARM = 20, .25, {True: 300, False: 700}, re.compile(r'(?!b_|z_gap)'), re.compile(r'b_(sitio|resto)')


def block_works(name):
    b = gzip.decompress(open(f'{GAME}arv/q/{name}.bin', 'rb').read())
    b = b[8 + int.from_bytes(b[4:8], 'little'):] if b[:4] == b'PLN1' else b
    return json.loads(b[4:4 + int.from_bytes(b[:4], 'little')])


def corners(o, x0, x1, z0, z1):
    (x, z), (X, Z) = o['a'], o['b']
    L = math.hypot(X - x, Z - z) or 1
    e, s = (X - x) / L, (Z - z) / L
    return [(x + e * u - s * v, z + s * u + e * v) for u, v in ((x0, z0), (x1, z0), (x1, z1), (x0, z1))]


def script_choices(name):
    text = open(f'{HERE}/q_{name}.py').read()
    skipped = re.search(r'skip_list=\[(.*?)\]', text)
    return {int(i) for i in re.findall(r'[{ ](\d+): None', text)}, set(re.findall(r"'([^']+)'", skipped[1])) if skipped else set()


def on_a_surveyed_lot(name, works, dropped, q):
    for o in works:
        if o['nome'].startswith('frente ') and 'casa ' + o['nome'].split()[1] not in dropped:
            L = math.dist(o['a'], o['b'])
            if inside(q, np.array(corners(o, -.5, L + .5, -o['D'] - .5, .5))):
                return True
    return False


def confirmed(i):
    q = aerial.record(i)
    return q.get('altura') is not None or q.get('cor') is not None


def uncovered():
    W = world_()
    owner, bodies, blocks = {}, [], {}
    for f in sorted(glob.glob(f'{GAME}arv/q/*.bin')):
        name = os.path.basename(f)[:-4]
        if name.startswith('z_'):
            continue
        J = blocks[name] = block_works(name)
        for t in J['tira']:
            owner[tuple(t)] = name
        for o in J['obras']:
            if not o['cola'] and o['solidos']:
                S = [Polygon(corners(o, *s[:4])).buffer(0) for s in o['solidos']]
                bodies.append(unary_union(S).minimum_rotated_rectangle)
    tree, found = STRtree(bodies), []
    for i, b in enumerate(W.b):
        name = owner.get(tuple(round(v, 1) for v in b[3]))
        if b[0] == 6 or name is None or HAND_MADE.match(name):
            continue
        P = Polygon(W.plan(b)).buffer(0)
        if P.area < SMALLEST or sum(P.intersection(bodies[k]).area for k in tree.query(P)) > COVERED * P.area:
            continue
        removed, dropped = script_choices(name)
        if original_id(i) in removed or aerial.record(i).get('existe') is False:
            continue
        if not FARM.match(name) and not confirmed(i) and on_a_surveyed_lot(name, blocks[name]['obras'], dropped, b[3]):
            continue
        found.append((i, FARM.match(name) is None))
    return found


def write_blocks():
    W = world_()
    for f in glob.glob(f'{HERE}/q_z_gap*.py') + glob.glob(f'{GAME}arv/q/z_gap*.bin'):
        os.remove(f)
    count = 0
    for town in (True, False):
        I = np.array([i for i, t in uncovered() if t == town])
        C = np.array([W.b[i][3] for i in I], float)
        groups = fcluster(linkage(C, 'complete'), REACH[town], 'distance')
        for g in sorted(np.unique(groups), key=lambda g: float(np.hypot(*C[groups == g].mean(0)))):
            count += 1
            points = [[round(float(v), 1) for v in W.b[i][3]] for i in I[groups == g]]
            open(f'{HERE}/q_z_gap{count}.py', 'w').write(f'from rural import *\nS = Farm(__name__, {points}, seed={count + 1000}, squeeze=True, yards=False, town={town})\nREMOVED, WORKS = S.build()\n')
        print('town' if town else 'farm', len(I), 'buildings')
    print(count, 'blocks')


if __name__ == '__main__':
    write_blocks()
