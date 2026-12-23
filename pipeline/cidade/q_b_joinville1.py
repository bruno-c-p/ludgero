from bairro import *
from dest4_pecas import *
B = Bairro(__name__, ficha='joinville', lim=(0, 127), semente=171, sem=['frente e1', 'frente d3'], forca={'e1': {'tipo': 'vazio', 'muro': 'nenhum', 'portao': 'nenhum'}, 'd3': {'tipo': 'vazio', 'muro': 'nenhum', 'portao': 'nenhum'}})
TIRA, OBRAS = B.faz()
# o prédio da esquina e o da clínica já estavam no mapa de outras quadras (q_sc108.py 'feira', q_joseeing.py 'fundo 3') só pela aérea; aqui entram as fachadas da ficha, por fora daqueles volumes
OBRAS.append(no_mapa('oliveira', B.em(6.9, 5.76), B.em(37, 5.34), 13.4, oliveira, low=-1.6))
OBRAS.append(B.poe('vagas oliveira', 'e', 37.2, 46, 0, 11, vagas))
OBRAS.append(B.poe('odonto', 'd', 82.3, 97.5, 2.7, 22.3, odonto, cola=0, low=-1.6)); OBRAS.append(B.poe('vagas odonto', 'd', 81.4, 98.4, 0, 3, odontopatio))
