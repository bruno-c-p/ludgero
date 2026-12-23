from bairro import *
B = Bairro(__name__, ficha='tancredo_neves', lim=(0, 134), semente=1630, sem=['frente d4', 'frente d48', 'fundos e10'], forca={'d3': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd48': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd4': {'muro': 'nenhum', 'portao': 'nenhum'}, 'd5': {'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
