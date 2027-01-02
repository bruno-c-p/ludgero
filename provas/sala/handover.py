import re, sys, pathlib
from z3 import Real, Solver, If, unsat, sat
F = (pathlib.Path(__file__).parents[2] / 'blood/server/street.blood').read_text()
n = lambda k: float(re.search(rf'\b{k}: f64 = ([\d.]+)', F)[1])
VISTA, LONGE, ENTRA, SAI = map(n, ('SIGHT', 'FAR_OWNER', 'ENTERS', 'EXITS'))
f = float(re.search(r'min\(SIGHT, d \* ([\d.]+)\)', F)[1]); assert 'if d < FAR_OWNER { continue }' in F and 'if e < nearest {' in F
smaller = lambda a, b: If(a < b, a, b)
def goes_back(factor):
    a, b, s = Real('a'), Real('b'), Solver()
    s.add(a >= 0, b >= 0, a >= LONGE, b < smaller(VISTA, a * factor), b >= LONGE, a < smaller(VISTA, b * factor)); return s.check()
holds = goes_back(f) == unsat; breaks = goes_back(1.5) == sat
ordered = LONGE < VISTA < ENTRA < SAI
L = [('S-TROCA', holds and breaks, 'with everyone standing still, the thing that changed owner does not go back to the previous one (Z3, all distances; with factor 1.5 the proof fails)'),
     ('S-FAIXAS', ordered, f'the distances follow the order FAR_OWNER < SIGHT < ENTERS < EXITS ({LONGE:g} < {VISTA:g} < {ENTRA:g} < {SAI:g})')]
for i, ok, t in L: print('PROVED' if ok else 'REFUTED', i, t)
sys.exit(0 if all(x[1] for x in L) else 1)
