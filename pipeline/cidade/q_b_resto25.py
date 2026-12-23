from rural import *
S = Sitio(__name__, [[-56.0, 1025.2], [-133.7, 1170.1], [-40.8, 1170.8], [-0.3, 1022.5]], semente=525, aperta=True)
TIRA, OBRAS = S.faz()
TIRA += [[59.5, 1021.8], [163.7, 1021.9], [102.5, 1163.5], [68.2, 1202.1], [263.7, 1193.3]]  # caixas antigas que já têm construção nova por cima
TIRA += [[15.7, 1348.9], [44.5, 1381.4], [145.0, 1371.4]]  # caixas antigas que já têm construção nova por cima
