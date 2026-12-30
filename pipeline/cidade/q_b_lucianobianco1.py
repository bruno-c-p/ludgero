from district import *
B = District(__name__, ficha='luciano_bianco', limits=(0, 102), seed=119, skip_list=['casa e1', 'casa e2', 'frente e2'],
    overrides={2773: dict(tipo='loja', fl=2, volume='reto', cor=0xe8e6e0, telhado='4a', tel='cinza', jc=0x26282a, gcor=0x3a3d40, sacada='grade', gc=0x26282a, letreiro=dict(t='BARBEARIA', f=0x222426, l=0xc9a24a))})
REMOVED, WORKS = B.build()
