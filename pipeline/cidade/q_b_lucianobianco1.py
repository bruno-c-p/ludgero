from bairro import *
B = Bairro(__name__, ficha='luciano_bianco', lim=(0, 102), semente=119, sem=['casa e1', 'casa e2', 'frente e2'], # e2, a ilha com plátanos, é obra de q_b_conegobernardofuchter1
    forca={2773: dict(tipo='loja', fl=2, volume='reto', cor=0xe8e6e0, telhado='4a', tel='cinza', jc=0x26282a, gcor=0x3a3d40, sacada='grade', gc=0x26282a, letreiro=dict(t='BARBEARIA', f=0x222426, l=0xc9a24a))})
TIRA, OBRAS = B.faz()
