from district import *
AZ = 0x1c4fd0
B = District(__name__, ficha='antonio_phillippi', limits=(384, 606), seed=5, overrides={
    'd16': dict(geminadas=4, volume='sobtotal', garagem='porta', gcor=0xe4e4e0, gc=0xe4e4e0, pc=0xe4e4e0, mc=0xb4b4b0, portao='v', sacada='vidro', x=['caixa', 'ac'], sd=5, muro='gradil', plantas=[]),
    'e18': dict(geminadas=4, muro='nenhum', portao='nenhum', fl=1, alt=8, telhado='plat', gcor=AZ, tel='metal', lateral='reboco', cada=dict(cor2=(AZ, AZ, AZ, 0x4f9a98))),
    'e17': dict(gcor=0x35363a, gpt=1, jc=0x26282a, jan='c'), 'e15': dict(mc=0xb5714f), 'e12': dict(gc=0x26282a, grade='l', portao='h', pc=0x26282a), 'd14': dict(mh=3., portao='c', pc=0xe4e4e0, x=['solar', 'caixa'])})
REMOVED, WORKS = B.build()
