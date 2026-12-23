# Rua Antônio Phillippi da Cônego Bernardo até a João Schulz (s 144 a 372), pelo gerador de bairro e pela ficha antonio_phillippi.json (junho de 2025).
from bairro import *
AZ = 0x3f6f9e
B = Bairro(__name__, ficha='antonio_phillippi', lim=(144, 372), semente=3, forca={
    'e5': dict(jc=0x26282a, tel='cinza'), 'e10': dict(oitao=AZ, mc=0xe2dfd6, portao='c', jan='c', suj=1.5), 'd5': dict(garagem='porta2', gcor=0xe4e4e0), 'd6': dict(gc=0x26282a, bmat='pedra'), 'd8': dict(mc=0xa5a4a0), 'd9': dict(barra=0, garagem='porta2', gcor=0xe4e4e0, portao='v', pc=0xe4e4e0),
    'd11': dict(mc=0xa3bccc, gc=0xe4e4e0, pc=0xe4e4e0), 6555: None, 6556: None, 'd7': dict(jan='m', jc=0x3a4a58, volume='sobdois', prof=16, cor2=0xc9cbca), 'e11': dict(volume='sobrec'), 'd14': dict(x=['solar'])})
TIRA, OBRAS = B.faz()
def torre(p): # caixa-d'água amarela da escola (ficha, s 300 a 306): 12 m, duas bocas redondas azuis e escada
    x, z, r, h = p.L / 2, -2.6, 2.1, 12.; p.mat('reboco', 0xd9b24e, 5); p.tubo([(x, -.8, z), (x, h, z)], r, 18, 0, 1); p.mat('reboco', 0xc9a040, 5); p.tubo([(x, h - .5, z), (x, h + .12, z)], r + .12, 18, 0, 1); solido(p, x - 1.6, x + 1.6, z - 1.6, z + 1.6, -1, h)
    for y in (h - 2.2, h - 5.2): p.mat('liso', AZ); p.tubo([(x, y, z + r - .3), (x, y, z + r + .1)], .85, 14); p.mat('borracha', 0x1a2530); p.disco(x, y, z + r + .06, .74, 14)
    p.mat('zinco', 0x9a9d9f); [p.cx(x + 1.62 + q, x + 1.66 + q, .4, h, z + 1.52, z + 1.56, 0, 'b') for q in (0, .42)]; [p.cx(x + 1.66, x + 2.04, y, y + .03, z + 1.52, z + 1.55, 0, 'ed') for y in np.arange(.6, h, .35)]
OBRAS.append(B.poe('torre da escola', 'e', 300, 306, .4, 5.2, torre))
