# Z3: com todos parados, uma coisa da rua não fica trocando de dono. As distâncias saem de servidor/src/sala.js.
# Uso: uv run --with z3-solver==4.13.4.0 python provas/sala/troca.py
import re, sys, pathlib
from z3 import Real, Solver, If, unsat, sat
F = (pathlib.Path(__file__).parents[2] / 'servidor/src/sala.js').read_text()
n = lambda k: float(re.search(rf'\b{k} = ([\d.]+)', F)[1])
VISTA, LONGE, ENTRA, SAI = map(n, ('VISTA', 'LONGE', 'ENTRA', 'SAI'))
f = float(re.search(r'Math\.min\(VISTA, D \* (\.\d+)\)', F)[1]); assert 'if (D < LONGE) continue;' in F and 'd(e) < bd' in F
menor = lambda a, b: If(a < b, a, b)
def volta(fator):
    a, b, s = Real('a'), Real('b'), Solver()  # distância da coisa até o dono de agora e até o outro
    s.add(a >= 0, b >= 0, a >= LONGE, b < menor(VISTA, a * fator), b >= LONGE, a < menor(VISTA, b * fator)); return s.check()
certo = volta(f) == unsat; quebra = volta(1.5) == sat
folga = LONGE < VISTA < ENTRA < SAI
L = [('S-TROCA', certo and quebra, 'com todos parados, a coisa que mudou de dono não volta para o anterior (Z3, todas as distâncias; com fator 1,5 a prova falha)'),
     ('S-FAIXAS', folga, f'as distâncias seguem a ordem LONGE < VISTA < ENTRA < SAI ({LONGE:g} < {VISTA:g} < {ENTRA:g} < {SAI:g})')]
for i, ok, t in L: print('PROVED' if ok else 'REFUTED', i, t)
sys.exit(0 if all(x[1] for x in L) else 1)
